"""File storage in the owner's Tigris bucket (Tigris speaks the S3 protocol)."""
import mimetypes
import os
from functools import lru_cache

import boto3
from botocore.config import Config
from botocore.exceptions import ClientError

APP_NAME = "snakes-ladders-world"
TIGRIS_ENDPOINT = "https://t3.storage.dev"


def _env(name: str) -> str:
    return os.environ.get(name, "").strip()


def storage_ready() -> bool:
    return bool(_env("TIGRIS_ACCESS_KEY_ID") and _env("TIGRIS_SECRET_ACCESS_KEY") and _env("TIGRIS_BUCKET"))


@lru_cache(maxsize=1)
def _client():
    endpoint = _env("TIGRIS_ENDPOINT").rstrip("/")
    return boto3.client(
        "s3",
        endpoint_url=endpoint if endpoint.startswith("http") else TIGRIS_ENDPOINT,
        aws_access_key_id=_env("TIGRIS_ACCESS_KEY_ID"),
        aws_secret_access_key=_env("TIGRIS_SECRET_ACCESS_KEY"),
        region_name="auto",
        config=Config(signature_version="s3v4"),
    )


def _client_and_bucket():
    if not storage_ready():
        raise RuntimeError("Tigris storage is not configured")
    return _client(), _env("TIGRIS_BUCKET")


def put_object(path: str, data: bytes, content_type: str) -> dict:
    client, bucket = _client_and_bucket()
    client.put_object(Bucket=bucket, Key=path, Body=data, ContentType=content_type)
    return {"path": path}


def get_object(path: str) -> tuple[bytes, str]:
    client, bucket = _client_and_bucket()
    obj = client.get_object(Bucket=bucket, Key=path)
    return obj["Body"].read(), obj.get("ContentType") or mimetypes.guess_type(path)[0] or "application/octet-stream"


def copy_local_photos(folders: dict[str, "os.PathLike | str"]) -> dict:
    """Copy the bundled photos into the bucket, skipping any already there."""
    if not storage_ready():
        return {"storage": "none", "uploaded": 0}
    client, bucket = _client_and_bucket()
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
            except ClientError as exc:
                if exc.response["Error"]["Code"] not in ("404", "NoSuchKey", "NotFound"):
                    raise
            ctype = mimetypes.guess_type(name)[0] or "application/octet-stream"
            with open(os.path.join(folder, name), "rb") as fh:
                client.put_object(Bucket=bucket, Key=key, Body=fh.read(), ContentType=ctype)
            uploaded += 1
    return {"storage": "tigris", "uploaded": uploaded, "already_there": skipped}
