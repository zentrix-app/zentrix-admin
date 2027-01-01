#!/usr/bin/env bash
# Waits until the backend at $1 runs the commit in REQUIRED_BACKEND or a later one, and fails when it does not in time.
# This admin calls APIs of that commit, so going first would break pages for as long as the backend lags behind.
set -euo pipefail

api="${1:?usage: require_backend.sh API_URL}"
repo='zentrix-app/zentrix-backend-go'
attempts="${GATE_ATTEMPTS:-30}"
interval="${GATE_INTERVAL_SECONDS:-30}"
user_agent='zentrix-deploy-gate/1.0'

required="$(grep -v '^#' REQUIRED_BACKEND | tr -d '[:space:]')"
if ! [[ "$required" =~ ^[0-9a-f]{40}$ ]]; then
  echo '::error::REQUIRED_BACKEND must hold one full backend commit'
  exit 1
fi

for ((attempt = 1; attempt <= attempts; attempt++)); do
  deployed="$(curl -fsS -A "$user_agent" --max-time 15 "$api/health" | jq -r '.commit // empty')" || deployed=''
  if [[ "$deployed" =~ ^[0-9a-f]{40}$ ]]; then
    relation="$(gh api "repos/$repo/compare/$required...$deployed" --jq .status)" || relation='unknown'
  else
    relation='no commit reported'
  fi
  echo "Attempt $attempt/$attempts: $api runs ${deployed:-?}, needs $required ($relation)"
  case "$relation" in
    ahead | identical) exit 0 ;;
  esac
  if [ "$attempt" -lt "$attempts" ]; then sleep "$interval"; fi
done

echo "::error::$api does not run backend commit $required yet. Deploy the backend first, then run this workflow again."
exit 1
