#!/usr/bin/env bash
# Runs one image of the admin console on the VPS: scripts/deploy.sh staging|production IMAGE
# Reads ADMIN_APP_ORIGIN and TUNNEL_TOKEN from .env. See docs/deploy.md.
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

export DEPLOY_ENV="${1:?usage: $0 staging|production IMAGE}"
IMAGE="${2:?usage: $0 staging|production IMAGE}"
case "${DEPLOY_ENV}" in
  staging)
    TAG_PREFIX=stag-
    export BACKEND_API_URL=http://server-staging:8080
    export BROKER_SERVICE_URL=http://host.docker.internal:8085
    export BACKEND_NETWORK=zentrix-staging_zentrix-staging-net
    ;;
  production)
    TAG_PREFIX=prod-
    # Through the gateway, which follows the blue/green switch
    export BACKEND_API_URL=http://zentrix-ingress:8000
    export BROKER_SERVICE_URL=http://host.docker.internal:8084
    export BACKEND_NETWORK=dev_zentrix-net
    ;;
  *)
    echo "unknown environment: ${DEPLOY_ENV}" >&2
    exit 1
    ;;
esac
CONTAINER="zentrix-admin-${DEPLOY_ENV}"
WAIT_SECONDS=120
# One page, the login and one API call: an Access policy can cover only part of a hostname
GUARDED_PATHS=(/ /login /api/auth/me)

ADMIN_APP_ORIGIN="$(sed -n 's/^ADMIN_APP_ORIGIN=//p' .env)"
if [[ ! "${ADMIN_APP_ORIGIN}" =~ ^https://[a-z0-9.-]+$ ]]; then
  echo "ADMIN_APP_ORIGIN in .env must look like https://admin.example.com" >&2
  exit 1
fi

compose() { docker compose -f docker-compose.deploy.yml "$@"; }

start_admin() { ADMIN_IMAGE="$1" compose up -d --wait --wait-timeout "${WAIT_SECONDS}" admin; }

# This console can approve withdrawals, so it must never be reachable without Cloudflare Access.
# Access answers before the tunnel does, which lets this run before anything is started.
require_access() {
  local path answer
  for path in "${GUARDED_PATHS[@]}"; do
    if ! answer="$(curl -s -m 15 --retry 3 --retry-all-errors -o /dev/null -w '%{http_code} %{redirect_url}' "${ADMIN_APP_ORIGIN}${path}")"; then
      echo "${ADMIN_APP_ORIGIN}${path} does not answer: check its DNS record and tunnel hostname." >&2
      exit 1
    fi
    if [[ ! "${answer}" =~ ^302\ https://[a-z0-9-]+\.cloudflareaccess\.com/ ]]; then
      echo "${ADMIN_APP_ORIGIN}${path} is not behind Cloudflare Access (HTTP ${answer%% *}): closing the tunnel." >&2
      docker stop "${CONTAINER}-tunnel" >/dev/null 2>&1 || true
      exit 1
    fi
  done
}

require_access

previous="$(docker inspect --format '{{.Config.Image}}' "${CONTAINER}" 2>/dev/null || true)"
if ! start_admin "${IMAGE}"; then
  docker logs --tail 50 "${CONTAINER}" >&2 || true
  if [[ -n "${previous}" && "${previous}" != "${IMAGE}" ]]; then
    echo "${IMAGE} did not become healthy, going back to ${previous}" >&2
    start_admin "${previous}"
  fi
  exit 1
fi

ADMIN_IMAGE="${IMAGE}" compose up -d --wait --wait-timeout "${WAIT_SECONDS}" --no-deps tunnel
require_access

# Keep this image and the one to go back to; the other environment shares this VPS
docker images "${IMAGE%:*}:${TAG_PREFIX}*" --format '{{.Repository}}:{{.Tag}}' | while read -r old; do
  [[ "${old}" == "${IMAGE}" || "${old}" == "${previous}" ]] || docker rmi "${old}" >/dev/null || true
done

echo "${IMAGE} is live at ${ADMIN_APP_ORIGIN}"
