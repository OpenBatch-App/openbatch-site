# Deploying the OpenBatch Field Record service

Everything here is ready to use once the host is approved. **Nothing has been purchased, created or switched on.** The app stays on GitHub Pages; only `/api/` runs on this server.

| File | Use |
|---|---|
| `field-server.service` | systemd unit: runs `server.mjs` as an unprivileged `fieldrec` user, bound to 127.0.0.1 |
| `Caddyfile` | HTTPS for `field.openbatch.app` with automatic certificates; proxies `/api/` only |
| `backup.sh` | Nightly backup, restore check and off-site copy (rclone), 14 local copies kept |
| `crew-template.csv` | Fill in and pass to `import-crew` |
| `config.pilot.json` | Replaces `field-app/config.json` to switch the app from demo to crew sign-in |

## Steps (about an hour, after approval)

1. **Server.** Ubuntu 24.04 on the approved host, about 1 GB RAM. Install Node 22 (NodeSource), Caddy and rclone. Allow only ports 22, 80 and 443 (`ufw allow OpenSSH; ufw allow 80,443/tcp; ufw enable`). Turn on automatic security updates.
2. **Code.** `git clone https://github.com/OpenBatch-App/openbatch-site /opt/openbatch-site`, then `useradd --system fieldrec` and `mkdir -p /var/lib/field-record && chown fieldrec /var/lib/field-record`.
3. **Service.** Copy `field-server.service` to `/etc/systemd/system/` and run `systemctl enable --now field-server`. Copy `Caddyfile` to `/etc/caddy/Caddyfile` and run `systemctl reload caddy`.
4. **DNS** (owner, at GoDaddy). Add one A record: `field` → the server's IPv4 address. Do not change the MX, SPF or Microsoft 365 records. Caddy issues the certificate within a minute. Check that `https://field.openbatch.app/api/me` returns 401.
5. **Project and crew.** Run these as fieldrec, with `FIELD_DB` set:
   - `node --no-warnings field-server/server.mjs add-project phase2 "Point Edwards Phase II" America/Los_Angeles`
   - `node --no-warnings field-server/server.mjs import-crew crew.csv phase2`. This prints a temporary password once for each new person. Hand them over in person, and have each person use **Menu → Change password**. Delete `crew.csv` afterwards.
   - Reset a password: `FIELD_PW='…' … set-password email`. Remove access: `disable-user email`.
6. **Backups.** As fieldrec, run `rclone config` and create a remote named `offsite` (for example an R2 bucket). Add the cron line from `backup.sh`, run the script once by hand, and confirm that "Backup restores cleanly" appears and that the off-site copy exists.
7. **Switch the app on.** In a branch, replace `field-app/config.json` with `config.pilot.json` and preview it. Then merge with the owner's approval.

## Rollback

Put `field-app/config.json` back to `{"mode":"static","apiBase":null,"offlineAuthHours":72}`; devices keep unsynced entries. To recover data, use `restore <backup.json> --db /var/lib/field-record/restored.db` (it never overwrites), check it with `verify-backup`, then point `FIELD_DB` at the restored file.
