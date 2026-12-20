# Field Record backend options

Prices were checked on December 20, 2026, on the vendors' pages or on recent summaries of them, and are in US dollars before tax. Nothing here has been bought or turned on. Every option keeps the app on GitHub Pages and adds a separate HTTPS service, for example `field.openbatch.app`. The app calls that service with CORS from `https://openbatch.app`.

## What the pilot needs

- About 10 to 30 named users across crew, field technicians, plant, lab, reviewer and approver.
- A few pours a month. Each pour has a few hundred entries and 20 to 100 photos, so storage is under 10 GB a year.
- Offline-first devices. The app already keeps every entry in IndexedDB and sends idempotent operations. The server's job is to refuse what a role may not do, keep every revision and conflict, and give the reviewer the final say.
- Sign-in by role, an audit trail, backups held somewhere else, and nothing private in GitHub Pages.

## Comparison

| | Current service on a small VPS (built and tested) | Supabase | Firebase | Cloudflare Workers + D1 + R2 |
|---|---|---|---|---|
| **Monthly cost, pilot** | About $4 to $6 for a DigitalOcean droplet, or about €6 for a Hetzner CX23, plus about 20% for snapshot backups. Off-site copies on R2's free tier (10 GB). | Free plan: $0, but projects pause after 7 days of low activity and there are no automatic backups. Pro: from $25 a month, with daily backups kept 7 days and no pausing. | Spark: $0, but Cloud Storage for photos now needs Blaze. Blaze is pay as you go: likely $0 to $2 at pilot volume, with no spend cap by default. | Free plan, or Workers Paid at $5 a month. D1 includes 5 GB and R2 includes 10 GB on either plan. |
| **Cost as it grows** | Flat. A larger VPS costs $12 to $25. | $25 plus usage: 8 GB database, 100 GB files and 100k MAU included. Each extra project is about $10. | Per read and write ($0.03 per 100k reads, $0.09 per 100k writes) plus storage. A bug in a listener can run up a large bill. | Very low. D1 writes cost $1 per million rows after 50 million; R2 storage costs $0.015 to $0.0185 per GB; egress is free. |
| **Auth** | Built: passwords hashed with scrypt, bearer sessions, roles from project membership, rate limit. Microsoft 365 / Entra sign-in would need an OIDC library added. | Built in: email, magic link, and OAuth including Azure/Entra. SAML SSO costs $0.015 per MAU after 50 included. | Built in: 50k MAU free, and Microsoft OIDC. SAML/OIDC through Identity Platform has 50 MAU free. | Not included. Use Cloudflare Access (free for up to 50 users) or an OIDC library. |
| **Database** | SQLite (`node:sqlite`), with append-only revisions enforced by triggers. | Postgres with row-level security. | Firestore, a document store. Conflict and revision rules would have to be rebuilt in security rules and functions. | D1, which is SQLite, so the current schema and queries carry over almost unchanged. |
| **Photo storage** | Local disk, with types limited to jpeg, png, webp and pdf. | Storage buckets with policies, 1 GB free and 100 GB on Pro. | Cloud Storage, which requires Blaze. | R2, with free egress. |
| **Offline sync** | Built and tested: operation IDs, acknowledgements, conflicts, retry after an interrupted reply, pull. | Not built in. The app's own queue would post to an Edge Function or RPC. | Firestore's SDK has offline persistence, but its last-write-wins model doesn't fit "keep both values"; the app would still need its own queue and rules. | Not built in. The app's queue would post to a Worker, using the same protocol as now. |
| **Backup** | `backup` and `restore` commands are built and tested, including checksum and restore into a new database. Scheduling and off-site copies are still to set up. | Pro has daily backups. Point-in-time recovery is an add-on. | Scheduled export to Cloud Storage, at Google Cloud rates. | D1 Time Travel gives 30 days of restore points on Paid. Export to R2. |
| **Security work** | OS patches, a TLS proxy and a firewall. The service is small and has no dependencies. | Managed. SOC2 starts on the Team plan ($599). | Managed. | Managed, with no servers to patch. |
| **Scalability** | One machine. Fine to hundreds of users. | High. | High. | High, at the edge. |
| **Porting effort** | None | Medium: Edge Functions plus row-level security policies that replace `server.mjs` | High: a different data model | Low to medium: wrap the routes in a Worker, with D1 for SQLite and R2 for files |
| **Lock-in** | None | Low, since it is Postgres and can be self-hosted | High | Medium, since the Worker APIs are specific to Cloudflare |

## Recommendation

**Phase II pilot:** run the service that is already built and tested on one small VPS behind HTTPS at `field.openbatch.app`. Add nightly `backup` copies to a private R2 bucket. Expected cost is **about $6 to $8 a month**, which covers the droplet, snapshots and R2 within its free tier. Nothing needs to be rewritten, and the 30 tests and 26 browser scenarios cover this exact code.

**For commercialization:** move to **Cloudflare Workers + D1 + R2**, from $5 a month. D1 is SQLite, so the schema, migrations, append-only triggers and sync protocol move over with the least change. Costs stay close to zero until usage is large. If customers need SSO, compliance reports or a hosted Postgres, **Supabase Pro** at $25 a month and up is the alternative.

Firebase isn't recommended, for three reasons. Its document model and last-write-wins sync would mean rebuilding the conflict and revision rules. Photos now force the pay-as-you-go plan. It's also the hardest of the four to leave.

## What needs the project owner's approval before any of this

1. Choosing the host and adding a payment method. For the recommendation above, that is about $6 to $8 a month.
2. A DNS record for `field.openbatch.app`. It is added at GoDaddy; mail records are not touched.
3. The sign-in method: passwords now, or Microsoft 365 / Entra later.
4. Where off-site backups go, and who holds the keys.
5. Accounts for real users, and the rules for releasing photos and data.
