#!/usr/bin/env bash
# Copies homelab configs from a Proxmox host into the repo it sits in. Commits nothing.
# The output still holds addresses and hostnames, so run it only in a private repo.
# Usage: DOCKER_VM=user@host bash collect.sh
set -u
: "${DOCKER_VM:?set DOCKER_VM to user@host of the Docker VM}"
cd "$(dirname "$0")" || exit 1
mkdir -p ansible host guests caddy monitoring homepage vaultwarden

copy() { cp "$1" "$2" 2>/dev/null || echo "skipped: $1"; }
pull() { pct pull "$1" "$2" "$3" 2>/dev/null || echo "skipped: CT $1 $2"; }
vm() {
  if ssh "$DOCKER_VM" "sudo cat $1" > "$2.tmp" 2>/dev/null; then
    mv "$2.tmp" "$2"
  else
    rm -f "$2.tmp"
    echo "skipped: Docker VM $1"
  fi
}

copy /etc/network/interfaces host/interfaces
copy /etc/pve/storage.cfg host/storage.cfg
copy /etc/pve/jobs.cfg host/jobs.cfg
copy /etc/alloy/config.alloy host/config.alloy
for f in /etc/pve/lxc/*.conf /etc/pve/qemu-server/*.conf; do
  copy "$f" "guests/$(basename "$f")"
done

for f in ansible.cfg inventory.ini check.yml patch.yml report.yml; do pull 107 "/root/ansible/$f" "ansible/$f"; done
pull 107 /etc/cron.d/ansible-report ansible/cron
pull 101 /etc/caddy/Caddyfile caddy/Caddyfile
pull 105 /etc/prometheus/prometheus.yml monitoring/prometheus.yml
pull 105 /etc/loki/config.yml monitoring/loki.yml
pull 105 /etc/alloy/config.alloy monitoring/config.alloy

vm /opt/homepage/compose.yaml homepage/compose.yaml
for f in services settings widgets bookmarks; do
  vm "/opt/homepage/config/$f.yaml" "homepage/$f.yaml"
done

# Only the harmless settings; this file can also hold an admin token.
pct exec 102 -- grep -E '^export (DOMAIN|SIGNUPS_ALLOWED)=' /etc/conf.d/vaultwarden \
  > vaultwarden/settings.env || echo "skipped: Vaultwarden settings"

pattern="discord(app)?\.com/api/webhooks/[0-9]|cf(ut|at)_[A-Za-z0-9_-]{20}|PRIVATE KEY"
pattern="$pattern|dns[[:space:]]+cloudflare[[:space:]]+[A-Za-z0-9]"
names="[a-z_]*(password|passwd|secret|token|token_value|api_?key)|key"
pattern="$pattern|(^|[^a-z])($names)[\"']?[[:space:]]*[:=][[:space:]]*[\"']?[^[:space:]\"'{/][^[:space:]\"']{5}"
pattern="$pattern|(^|[^a-z])($names)[[:space:]]+[\"']?[A-Za-z0-9+/_-]{16}"
pattern="$pattern|[$]2[abxy][$][0-9]{2}[$]|://[^/:@[:space:]]+:[^/@[:space:]]+@|bearer[[:space:]]+[A-Za-z0-9]|tskey-"
pattern="$pattern|(^|[^a-z])(pass|pwd|credentials)[\"']?[[:space:]]*[:=][[:space:]]*[\"']?[^[:space:]\"'{/]"
found=$(grep -rIlEi "$pattern" ansible host guests caddy monitoring homepage vaultwarden)
if [ -n "$found" ]; then
  echo "STOP: possible secret in these files. Do not commit:"
  echo "$found"
  exit 1
fi
echo "Secret scan clean"
git status --short -uall
