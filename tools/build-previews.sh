#!/bin/bash
# Rebuilds the two double-click previews from the site folder, with made-up data.
# Run in Git Bash:  tools/build-previews.sh /path/to/php.exe
# Needs PHP 8.1+ with pdo_sqlite, mbstring, openssl and curl. It works on a temporary copy; the site folder is not changed.
set -e
PHP="${1:-php}"; ROOT="$(cd "$(dirname "$0")/.." && pwd)"; T="$(mktemp -d)"; PORT=8151; U=http://127.0.0.1:$PORT
w(){ cygpath -m "$1" 2>/dev/null || echo "$1"; }
mkdir "$T/site" "$T/a" "$T/p"
(cd "$ROOT/site" && tar cf - --exclude=app/config.php .) | (cd "$T/site" && tar xf -)
sed -e "s#'https://ralphcastillo.com'#'$U'#" -e "s#'setup_key' => ''#'setup_key' => 'preview-only-key-000001'#" "$ROOT/site/app/config.sample.php" > "$T/site/app/config.php"
"$PHP" -S 127.0.0.1:$PORT -t "$(w "$T/site")" "$(w "$ROOT/tools/previews/router.php")" >/dev/null 2>&1 & SRV=$!
trap 'kill $SRV 2>/dev/null; sleep 1; rm -rf "$T"' EXIT
sleep 1.5; cd "$T"
g(){ curl -sf -b ck -c ck "$U$1" -o "$2.html" || { echo "failed: $1"; exit 1; }; }
g /admin/setup.php a/setup; rm -f ck
PW="$(openssl rand -hex 12)"; "$PHP" "$(w "$ROOT/tools/previews/sample-data.php")" "$(w "$T/site")" "$PW"
g /admin/ a/login; TOK=$(grep -o 'name="_csrf" value="[^"]*"' a/login.html | head -1 | sed 's/.*value="//;s/"//')
curl -s -b ck -c ck -o /dev/null --data-urlencode "_csrf=$TOK" -d username=demo --data-urlencode "password=$PW" "$U/admin/"
g "/admin/tickets.php?status=all" a/tickets; for i in 1 2 3 4 5 6 7 8; do g "/admin/ticket.php?id=$i" a/t$i; done
g "/admin/messages.php?all=1" a/messages; g /admin/account.php a/account; g /admin/health.php a/health; g /admin/dashboard.php a/dashboard
g "/admin/tool.php?t=ircc" a/ircc; g "/admin/tool.php?t=eha" a/eha; rm -f ck
for l in en es; do i=0; for p in '/?' '/contact.php?' '/support.php?' '/remote-support.php?' '/privacy.php?' '/helpdesk/?' '/helpdesk/status.php?' '/helpdesk/ticket.php?t=RC-DEM4K9&k=sample-link-only&'; do g "${p}lang=$l" p/$l$i; i=$((i+1)); done; done
B="$ROOT/tools/previews"
perl "$B/adm.pl" "$ROOT/site" a "$B/adm.js" "$ROOT/Ralph Castillo Admin.html"
perl "$B/pub.pl" "$ROOT/site" p "$B/pub.js" "$ROOT/Ralph Castillo Profile.html"
