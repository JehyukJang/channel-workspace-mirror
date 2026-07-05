#!/usr/bin/env bash
set -euo pipefail

KEEP_COUNT="${KEEP_COUNT:-2}"
BACKUP_ROOT="${BACKUP_ROOT:-${HOME}/tokamak-private-channels/workspace-rebuild-backups/mainnet}"

if [[ ! "${KEEP_COUNT}" =~ ^[0-9]+$ ]]; then
  echo "KEEP_COUNT must be a non-negative integer." >&2
  exit 1
fi

if [[ ! -d "${BACKUP_ROOT}" ]]; then
  exit 0
fi

backups=()
while IFS= read -r backup; do
  backups+=("${backup}")
done < <(find "${BACKUP_ROOT}" -mindepth 1 -maxdepth 1 -type d -print | sort)
delete_count=$((${#backups[@]} - KEEP_COUNT))

if (( delete_count <= 0 )); then
  exit 0
fi

printf "%s\0" "${backups[@]:0:delete_count}" | xargs -0r rm -rf
