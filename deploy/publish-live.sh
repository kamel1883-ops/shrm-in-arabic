#!/usr/bin/env bash
# نشر آخر نسخة من GitHub (فرع main) على الموقع الحي لمنصة شرم بالعربي.
#
# الطريقة:
#   BASE44_TOKEN=... bash deploy/publish-live.sh
#
# الخيارات:
#   --no-pull   لا يسحب من GitHub (يُستخدم داخل GitHub Actions حيث الكود مسحوب مسبقاً)
#
# المتغيرات:
#   BASE44_TOKEN    رمز Base44 الشخصي (Personal access token) — مطلوب
#   BASE44_APP_ID   معرّف التطبيق (افتراضي: 6a6dcc665d711f7ab11f51c9)

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

APP_ID="${BASE44_APP_ID:-6a6dcc665d711f7ab11f51c9}"
if [ -z "${BASE44_TOKEN:-}" ]; then
  echo "خطأ: المتغير BASE44_TOKEN غير موجود." >&2
  echo "أنشئ رمز Base44 شخصياً (Workspace settings → API keys and tokens → Personal access tokens) ومرّره في BASE44_TOKEN." >&2
  exit 1
fi

if [ "${1:-}" != "--no-pull" ]; then
  echo "[publish] pulling latest main from GitHub..."
  git fetch origin main
  git reset --hard origin/main
fi

COMMIT="$(git rev-parse --short HEAD)"
echo "[publish] commit $COMMIT"

echo "[publish] installing dependencies..."
npm ci --include=dev

echo "[publish] building site..."
VITE_BASE44_APP_ID="$APP_ID" \
VITE_BASE44_APP_BASE_URL="${BASE44_APP_BASE_URL:-https://shrm-in-arabic.base44.app}" \
npm run build

printf '{"commit":"%s","deployed_at":"%s"}\n' "$COMMIT" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" > dist/version.json

TMP_DIR="$(mktemp -d)"
TAR_FILE="$TMP_DIR/site.tar.gz"
tar -czf "$TAR_FILE" -C dist .
trap 'rm -rf "$TMP_DIR"' EXIT

BASE44_APP_ID="$APP_ID" BASE44_TOKEN="$BASE44_TOKEN" node deploy/publish-live.mjs "$TAR_FILE" "$COMMIT"
