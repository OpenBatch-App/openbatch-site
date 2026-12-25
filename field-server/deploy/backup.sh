#!/bin/sh
# Nightly backup for the OpenBatch Field Record service. Run from cron as the fieldrec user, for example:
#   15 3 * * *  /opt/openbatch-site/field-server/deploy/backup.sh
# 1. Writes a JSON backup with checksums.  2. Proves it restores (into a scratch database).
# 3. Copies it off the server with rclone to the remote named "offsite" (configured once, by the
#    owner, in ~/.config/rclone/rclone.conf, never in this repository).  4. Keeps 14 local copies.
set -eu
cd /opt/openbatch-site
DIR=/var/lib/field-record/backups
STAMP=$(date -u +%Y%m%dT%H%M%SZ)
FILE="$DIR/field-record-$STAMP.json"
mkdir -p "$DIR"
FIELD_DB=/var/lib/field-record/field.db FIELD_FILES=/var/lib/field-record/files \
  node --no-warnings field-server/server.mjs backup "$FILE"
node --no-warnings field-server/server.mjs verify-backup "$FILE" --db /var/lib/field-record/field.db
gzip -9 "$FILE"
if command -v rclone >/dev/null 2>&1 && rclone listremotes | grep -q '^offsite:'; then
  rclone copy "$FILE.gz" offsite:field-record-backups/
else
  echo "WARNING: no off-site copy made (rclone remote 'offsite' not configured)" >&2
fi
ls -1t "$DIR"/field-record-*.json.gz | tail -n +15 | xargs -r rm --
