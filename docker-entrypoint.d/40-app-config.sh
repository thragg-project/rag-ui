#!/bin/sh
set -eu

cat <<CONFIG >/usr/share/nginx/html/app-config.js
window.__APP_CONFIG__ = {
  ragManagerApiUrl: "${RAG_MANAGER_API_URL:-}",
  ragManagerApiPrefix: "${RAG_MANAGER_API_PREFIX:-/api/v1}",
  accessManagerApiUrl: "${ACCESS_MANAGER_API_URL:-}",
  accessManagerApiPrefix: "${ACCESS_MANAGER_API_PREFIX:-/api/v1}",
  userManagerApiUrl: "${USER_MANAGER_API_URL:-}",
  userManagerApiPrefix: "${USER_MANAGER_API_PREFIX:-/api/v1}"
};
CONFIG
