#!/usr/bin/env bash
# Runs one image of the admin console on the VPS: scripts/deploy.sh staging|production IMAGE
# Reads ADMIN_APP_ORIGIN, TUNNEL_TOKEN and ADMIN_GATE_HTPASSWD from .env. See docs/deploy.md.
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
# One page, the login and one API call: each must ask for the gate password
GUARDED_PATHS=(/ /login /api/auth/me)

ADMIN_APP_ORIGIN="$(sed -n 's/^ADMIN_APP_ORIGIN=//p' .env)"
if [[ ! "${ADMIN_APP_ORIGIN}" =~ ^https://[a-z0-9.-]+$ ]]; then
  echo "ADMIN_APP_ORIGIN in .env must look like https://admin.example.com" >&2
  exit 1
fi

# name:hash, single-quoted in .env so compose leaves the $ signs of the hash alone
if ! grep -qE "^ADMIN_GATE_HTPASSWD='[^:']+:\\\$[^']+'$" .env; then
  echo "ADMIN_GATE_HTPASSWD in .env must be 'username:password-hash', see docs/deploy.md" >&2
  exit 1
fi

compose() { docker compose -f docker-compose.deploy.yml "$@"; }

start_admin() { ADMIN_IMAGE="$1" compose up -d --wait --wait-timeout "${WAIT_SECONDS}" admin; }

# This console can approve withdrawals, so it must never answer the internet without the gate password
require_password() {
  local path answer
  for path in "${GUARDED_PATHS[@]}"; do
    answer="$(curl -s -m 15 --retry 5 --retry-delay 3 --retry-all-errors -D - -o /dev/null "${ADMIN_APP_ORIGIN}${path}" | tr -d '\r')" || answer=''
    if ! grep -qE '^HTTP/[0-9.]+ 401' <<<"${answer}" || ! grep -qi '^www-authenticate: Basic realm="Zentrix Admin"' <<<"${answer}"; then
      echo "${ADMIN_APP_ORIGIN}${path} did not ask for the gate password: closing the tunnel." >&2
      echo "Check its DNS record and tunnel hostname (service http://gate:8080)." >&2
      docker stop "${CONTAINER}-tunnel" >/dev/null 2>&1 || true
      exit 1
    fi
  done
}

previous="$(docker inspect --format '{{.Config.Image}}' "${CONTAINER}" 2>/dev/null || true)"
if ! start_admin "${IMAGE}"; then
  docker logs --tail 50 "${CONTAINER}" >&2 || true
  if [[ -n "${previous}" && "${previous}" != "${IMAGE}" ]]; then
    echo "${IMAGE} did not become healthy, going back to ${previous}" >&2
    start_admin "${previous}"
  fi
  exit 1
fi

# Recreated each time: compose does not notice an edited nginx.conf
ADMIN_IMAGE="${IMAGE}" compose up -d --wait --wait-timeout "${WAIT_SECONDS}" --no-deps --force-recreate gate
ADMIN_IMAGE="${IMAGE}" compose up -d --wait --wait-timeout "${WAIT_SECONDS}" --no-deps tunnel
require_password

# Keep this image and the one to go back to; the other environment shares this VPS
docker images "${IMAGE%:*}:${TAG_PREFIX}*" --format '{{.Repository}}:{{.Tag}}' | while read -r old; do
  [[ "${old}" == "${IMAGE}" || "${old}" == "${previous}" ]] || docker rmi "${old}" >/dev/null || true
done

echo "${IMAGE} is live at ${ADMIN_APP_ORIGIN}"
