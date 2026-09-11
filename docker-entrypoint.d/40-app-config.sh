#!/bin/sh
set -eu

cat <<EOF >/usr/share/nginx/html/app-config.js
window.__APP_CONFIG__ = {
  ragManagerApiUrl: "${RAG_MANAGER_API_URL:-}",
  ragManagerApiPrefix: "${RAG_MANAGER_API_PREFIX:-/api/v1}"
};
EOF
