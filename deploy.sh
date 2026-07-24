#!/usr/bin/env bash
# Builds frontend + backend locally, ships them to the Pi, restarts the backend
# service, and verifies the public Funnel URL is serving the new version.
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PI_HOST="rasppizero@192.168.178.74"
SSH_KEY="$HOME/.ssh/id_ed25519"
PUBLIC_URL="https://pihole.tailc684a8.ts.net"
SSH=(ssh -i "$SSH_KEY" -o BatchMode=yes "$PI_HOST")
SCP=(scp -i "$SSH_KEY")

echo "==> Building frontend"
(cd "$REPO_ROOT/frontend" && npm run build)

echo "==> Building backend"
(cd "$REPO_ROOT/backend" && ./gradlew.bat shadowJar)

JAR=$(ls "$REPO_ROOT"/backend/build/libs/*-all.jar | head -n1)
echo "==> Using jar: $(basename "$JAR")"

echo "==> Uploading backend jar"
"${SCP[@]}" "$JAR" "$PI_HOST:/tmp/backend.jar.new"

echo "==> Uploading frontend dist"
"${SSH[@]}" "rm -rf /tmp/wakesite-dist && mkdir -p /tmp/wakesite-dist"
"${SCP[@]}" -r "$REPO_ROOT"/frontend/dist/* "$PI_HOST:/tmp/wakesite-dist/"

echo "==> Installing on Pi + restarting backend"
"${SSH[@]}" bash -s <<'REMOTE'
set -e
sudo mv /tmp/backend.jar.new /opt/wakesite/backend.jar
sudo systemctl restart wakesite-backend
sudo rm -rf /var/www/wakesite/*
sudo cp -r /tmp/wakesite-dist/* /var/www/wakesite/
sudo chown -R www-data:www-data /var/www/wakesite
rm -rf /tmp/wakesite-dist
REMOTE

echo "==> Waiting for backend to come back up (slow hardware, can take ~40s)"
for i in $(seq 1 30); do
  if "${SSH[@]}" "systemctl is-active --quiet wakesite-backend && curl -sf -o /dev/null http://127.0.0.1:8081/api/prices"; then
    echo "Backend is up."
    break
  fi
  if [ "$i" -eq 30 ]; then
    echo "Backend did not come up in time. Check logs with:"
    echo "  ssh -i $SSH_KEY $PI_HOST 'sudo journalctl -u wakesite-backend -n 50 --no-pager'"
    exit 1
  fi
  sleep 3
done

echo "==> Verifying public URL"
curl -s -o /dev/null -w "Frontend: %{http_code}\n" "$PUBLIC_URL/"
curl -s -o /dev/null -w "API:      %{http_code}\n" "$PUBLIC_URL/api/prices"

echo "==> Deploy complete: $PUBLIC_URL/"
