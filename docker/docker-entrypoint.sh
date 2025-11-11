#!/bin/sh
set -e

# Create runtime config for SPA to read from window.__APP_CONFIG__
cat > /usr/share/nginx/html/config.js <<EOF
window.__APP_CONFIG__ = {
  REACT_APP_API_URL: "${REACT_APP_API_URL:-http://backend:3001}",
  REACT_APP_WS_URL: "${REACT_APP_WS_URL:-ws://backend:3001}"
};
EOF

exec "$@"
