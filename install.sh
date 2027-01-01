#!/usr/bin/env bash
# Installs or updates Ralph Castillo's website with Docker. Run the same command again to update.
# Optional settings: PORT (8097), DIR (~/docker/ralphcastillo-web), REF (main), SMTP_HOST, SMTP_USER, SMTP_PASS
set -euo pipefail

main() {
  local repo="rhinopctec/Ralph-Castillo-Website-2027" name="ralphcastillo-web"
  local dir="${DIR:-$HOME/docker/ralphcastillo-web}" ref="${REF:-main}" port tmp new=0 key="" ip
  die() { echo "ERROR: $*" >&2; exit 1; }
  command -v docker >/dev/null || die "Docker is not installed on this server."
  docker info >/dev/null 2>&1 || die "Docker is not running, or this user may not use it (try with sudo -E)."
  docker compose version >/dev/null 2>&1 || die "The Docker Compose plugin is missing."

  umask 077
  mkdir -p "$dir"; cd "$dir"
  if [ -f .env ]; then port="${PORT:-$(sed -n 's/^PORT=//p' .env)}"; else port="${PORT:-8097}"; fi
  [[ "$port" =~ ^[0-9]+$ ]] || die "PORT must be a number."

  echo "Downloading the website..."
  tmp="$(mktemp -d)"; trap "rm -rf '$tmp'" EXIT
  local auth=(); [ -n "${GH_TOKEN:-}" ] && auth=(-H "Authorization: Bearer $GH_TOKEN")   # only needed if the repo is private
  curl -fsSL ${auth[@]+"${auth[@]}"} "https://api.github.com/repos/$repo/tarball/$ref" -o "$tmp/site.tgz" \
    || die "Download failed. If the repo is private again, make it public or set GH_TOKEN to a token that can read it."
  mkdir "$tmp/src"; tar -xzf "$tmp/site.tgz" -C "$tmp/src" --strip-components=1
  [ -f "$tmp/src/site/index.php" ] || die "The download is incomplete."
  chmod -R u=rwX,go=rX "$tmp/src"

  echo "Building..."
  docker build -q --pull -t "$name:new" -f "$tmp/src/docker/Dockerfile" "$tmp/src" >/dev/null

  if [ ! -s config.php ]; then
    new=1; key="$(od -An -N20 -tx1 /dev/urandom | tr -d ' \n')"
    if [ -z "${SMTP_USER:-}" ] && { : >/dev/tty; } 2>/dev/null; then
      echo; echo "Email: enter your SMTP2GO user, or press Enter to set it up later."
      read -rp "SMTP user: " SMTP_USER </dev/tty
      if [ -n "$SMTP_USER" ]; then read -rsp "SMTP password (hidden): " SMTP_PASS </dev/tty; echo; fi
    fi
    SETUP_KEY="$key" SMTP_HOST="${SMTP_HOST:-mail.smtp2go.com}" SMTP_USER="${SMTP_USER:-}" SMTP_PASS="${SMTP_PASS:-}" \
      docker run --rm -e SETUP_KEY -e SMTP_HOST -e SMTP_USER -e SMTP_PASS "$name:new" php /opt/make-config.php > config.new
    docker run --rm -i "$name:new" php -l < config.new >/dev/null || die "The settings file could not be written."
    mv config.new config.php
  fi
  # the web server's group (33) may read the settings; nobody else
  docker run --rm -v "$dir/config.php:/c" "$name:new" sh -c 'chgrp 33 /c && chmod 640 /c'

  echo "PORT=$port" > .env
  cat > compose.yml <<YML
name: $name
services:
  web:
    image: $name:latest
    container_name: $name
    restart: unless-stopped
    ports: ["\${PORT}:80"]
    volumes:
      - ./config.php:/var/www/html/app/config.php:ro
      - data:/var/www/html/app/data
volumes:
  data:
YML
  docker image inspect "$name:latest" >/dev/null 2>&1 && docker tag "$name:latest" "$name:previous"
  docker tag "$name:new" "$name:latest"; docker rmi "$name:new" >/dev/null
  docker compose up -d --force-recreate || die "Could not start. If port $port is in use, run the command again with PORT=another number."

  echo "Checking..."
  local ok=0 i page
  for i in $(seq 1 20); do
    page="$(curl -fs -H 'X-Forwarded-Proto: https' "http://127.0.0.1:$port/helpdesk/" 2>/dev/null || true)"
    case "$page" in *"Ralph Castillo"*) ok=1; break ;; esac
    sleep 1
  done
  [ $ok = 1 ] || { docker logs --tail 30 "$name"; die "The website did not answer. See the log above."; }
  for i in app/config.php app/config.sample.php app/data/site.sqlite; do
    [ "$(curl -s -o /dev/null -w '%{http_code}' -H 'X-Forwarded-Proto: https' "http://127.0.0.1:$port/$i")" = 403 ] \
      || { docker compose stop; die "/$i is not blocked, so the site was stopped."; }
  done

  ip="$(hostname -I 2>/dev/null | awk '{print $1}')"
  echo; echo "The website is running on this server, port $port."
  if [ $new = 1 ]; then
    echo; echo "1. In Cloudflare, point the ralphcastillo.com tunnel route at:  http://${ip:-this-server}:$port"
    echo "2. Open https://ralphcastillo.com/admin/setup.php and create your admin account with this setup key:"
    echo "     $key"
    echo "3. Then clear 'setup_key' in $dir/config.php"
  fi
}
main "$@"
