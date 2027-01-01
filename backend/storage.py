import mimetypes
import os

import requests

STORAGE_BASE = (os.environ.get("INTEGRATION_PROXY_URL") or "").strip() or "https://integrations.emergentagent.com"
STORAGE_URL = STORAGE_BASE.rstrip("/") + "/objstore/api/v1/storage"
APP_NAME = "snakes-ladders-world"


def _tigris():
    # Round 152: Tigris (S3-compatible) object storage, owned by the site owner.
    # Switches on only when ALL Tigris secrets exist AND look right; until then we
    # keep using Emergent object storage so the live site never breaks.
    key = os.environ.get("TIGRIS_ACCESS_KEY_ID", "").strip()
    secret = os.environ.get("TIGRIS_SECRET_ACCESS_KEY", "").strip()
    bucket = os.environ.get("TIGRIS_BUCKET", "").strip()
    endpoint = (os.environ.get("TIGRIS_ENDPOINT", "").strip() or "https://t3.storage.dev").rstrip("/")
    if not (key and secret and bucket):
        return None
    if not endpoint.startswith("http"):
        endpoint = "https://t3.storage.dev"  # mis-set endpoint — fall back to the default host
    import boto3
    from botocore.config import Config
    client = boto3.client(
        "s3",
        endpoint_url=endpoint,
        aws_access_key_id=key,
        aws_secret_access_key=secret,
        region_name="auto",
        config=Config(signature_version="s3v4"),
    )
    return client, bucket


def storage_ready() -> bool:
    return _tigris() is not None or bool(os.environ.get("EMERGENT_STORAGE_KEY"))


def put_object(path: str, data: bytes, content_type: str) -> dict:
    t = _tigris()
    if t:
        client, bucket = t
        client.put_object(Bucket=bucket, Key=path, Body=data, ContentType=content_type)
        return {"path": path}
    key = os.environ.get("EMERGENT_STORAGE_KEY")
    if not key:
        raise RuntimeError("No object storage is configured")
    resp = requests.put(f"{STORAGE_URL}/objects/{path}",
                        headers={"X-Storage-Key": key, "Content-Type": content_type},
                        data=data, timeout=120)
    resp.raise_for_status()
    return resp.json()


def get_object(path: str) -> tuple[bytes, str]:
    t = _tigris()
    if t:
        client, bucket = t
        obj = client.get_object(Bucket=bucket, Key=path)
        return obj["Body"].read(), obj.get("ContentType") or mimetypes.guess_type(path)[0] or "application/octet-stream"
    key = os.environ.get("EMERGENT_STORAGE_KEY")
    if not key:
        raise RuntimeError("No object storage is configured")
    resp = requests.get(f"{STORAGE_URL}/objects/{path}",
                        headers={"X-Storage-Key": key}, timeout=60)
    resp.raise_for_status()
    return resp.content, resp.headers.get("Content-Type", "application/octet-stream")


def migrate_local_photos(folders: dict[str, "os.PathLike | str"]) -> dict:
    # Round 152: one-time copy of every bundled photo into the Tigris bucket, so the
    # storage fallback keeps working on a fresh deploy disk. No-op until Tigris is on.
    t = _tigris()
    if not t:
        return {"tigris": "off", "uploaded": 0}
    client, bucket = t
    uploaded = 0
    skipped = 0
    for prefix, folder in folders.items():
        try:
            files = sorted(os.listdir(folder))
        except OSError:
            continue
        for name in files:
            if name.rsplit(".", 1)[-1].lower() not in ("jpg", "jpeg", "png", "webp"):
                continue
            key = f"{prefix}/{name}"
            try:
                client.head_object(Bucket=bucket, Key=key)
                skipped += 1
                continue
            except Exception:
                pass
            ctype = mimetypes.guess_type(name)[0] or "application/octet-stream"
            with open(os.path.join(folder, name), "rb") as fh:
                client.put_object(Bucket=bucket, Key=key, Body=fh.read(), ContentType=ctype)
            uploaded += 1
    return {"tigris": "on", "uploaded": uploaded, "already_there": skipped}
