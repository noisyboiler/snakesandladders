#!/usr/bin/env bash
# Deploy Snakes & Ladders World to AWS. deploy/aws/README.md has the full walkthrough.
#   ./deploy/aws/deploy.sh settings   upload deploy/aws/settings.secret.json to Secrets Manager
#   ./deploy/aws/deploy.sh deploy     build the image and create or update everything
#   ./deploy/aws/deploy.sh dns        point the domain at AWS (this is the go-live step)
set -euo pipefail

export AWS_REGION="${AWS_REGION:-eu-west-2}"
export AWS_PAGER=""
DOMAIN="${DOMAIN:-snakesandladders.world}"
STACK="snakes-ladders"
SECRET_NAME="$STACK/settings"
HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/../.." && pwd)"
SETTINGS_FILE="$HERE/settings.secret.json"

die() { echo "✖ $*" >&2; exit 1; }

secret_arn() {
  aws secretsmanager describe-secret --secret-id "$SECRET_NAME" --query ARN --output text 2>/dev/null
}

output() {
  aws cloudformation describe-stacks --stack-name "$STACK" \
    --query "Stacks[0].Outputs[?OutputKey=='$1'].OutputValue" --output text
}

upload_settings() {
  [ -f "$SETTINGS_FILE" ] || die "Copy settings.example.json to settings.secret.json and fill it in first."
  python3 - "$SETTINGS_FILE" <<'PY' || die "Fix settings.secret.json and try again."
import json, sys
settings = json.load(open(sys.argv[1]))
if not str(settings.get("MONGO_URL", "")).startswith("mongodb"):
    sys.exit("MONGO_URL must start with mongodb:// or mongodb+srv://")
if not all(isinstance(v, str) for v in settings.values()):
    sys.exit("Every value must be in quotes")
PY
  if secret_arn >/dev/null; then
    aws secretsmanager put-secret-value --secret-id "$SECRET_NAME" --secret-string "file://$SETTINGS_FILE" >/dev/null
  else
    aws secretsmanager create-secret --name "$SECRET_NAME" --secret-string "file://$SETTINGS_FILE" >/dev/null
  fi
  echo "✔ Settings uploaded. They take effect on the next deploy."
}

deploy() {
  command -v docker >/dev/null || die "Docker isn't installed."
  local account registry cert settings image
  account="$(aws sts get-caller-identity --query Account --output text)"
  registry="$account.dkr.ecr.$AWS_REGION.amazonaws.com"
  settings="$(secret_arn)" || die "No settings in AWS yet. Run: $0 settings"
  cert="$(aws acm list-certificates --certificate-statuses ISSUED \
    --query "CertificateSummaryList[?DomainName=='$DOMAIN'].CertificateArn | [0]" --output text)"
  [ "$cert" != "None" ] || die "No issued certificate for $DOMAIN in $AWS_REGION yet (README step 3)."

  aws ecr describe-repositories --repository-names "$STACK" >/dev/null 2>&1 ||
    aws ecr create-repository --repository-name "$STACK" >/dev/null

  image="$registry/$STACK:$(date +%Y%m%d-%H%M%S)"
  echo "▶ Building $image"
  docker build --platform linux/arm64 -f "$HERE/Dockerfile" -t "$image" "$ROOT"
  aws ecr get-login-password | docker login --username AWS --password-stdin "$registry"
  docker push "$image"

  echo "▶ Updating AWS (the first time takes several minutes)"
  aws cloudformation deploy --stack-name "$STACK" --template-file "$HERE/template.yaml" \
    --capabilities CAPABILITY_IAM \
    --parameter-overrides "DomainName=$DOMAIN" "CertificateArn=$cert" \
      "ImageUri=$image" "SettingsSecretArn=$settings"
  echo "✔ Deployed. Load balancer: $(output LoadBalancerDns)"
}

point_dns() {
  local zone lb_dns lb_zone answer changes
  zone="$(aws route53 list-hosted-zones-by-name --dns-name "$DOMAIN" \
    --query "HostedZones[?Name=='$DOMAIN.'].Id | [0]" --output text)"
  [ "$zone" != "None" ] || die "No Route 53 hosted zone for $DOMAIN (README step 6)."
  lb_dns="$(output LoadBalancerDns)"
  lb_zone="$(output LoadBalancerZoneId)"

  echo "Current records (keep a copy, in case you need to go back):"
  aws route53 list-resource-record-sets --hosted-zone-id "$zone" --output json \
    --query "ResourceRecordSets[?Name=='$DOMAIN.' || Name=='www.$DOMAIN.']"
  echo "This will send everyone visiting $DOMAIN and www.$DOMAIN to $lb_dns."
  read -r -p "Type yes to continue: " answer
  [ "$answer" = "yes" ] || die "Nothing changed."

  changes="$(python3 - "$DOMAIN" "$lb_dns" "$lb_zone" <<'PY'
import json, sys
domain, dns, zone = sys.argv[1:]
print(json.dumps({"Changes": [
    {"Action": "UPSERT", "ResourceRecordSet": {
        "Name": name, "Type": "A",
        "AliasTarget": {"HostedZoneId": zone, "DNSName": dns, "EvaluateTargetHealth": False}}}
    for name in (domain, "www." + domain)]}))
PY
)"
  aws route53 change-resource-record-sets --hosted-zone-id "$zone" --change-batch "$changes" >/dev/null
  echo "✔ Done. https://$DOMAIN now points at AWS."
}

case "${1:-}" in
  settings) upload_settings ;;
  deploy) deploy ;;
  dns) point_dns ;;
  *) sed -n '3,5p' "$0"; exit 1 ;;
esac
