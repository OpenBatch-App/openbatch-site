# OpenBatch Field Record (`/field-app/`)

An installable, offline-capable field app served at https://openbatch.app/field-app/. Plain HTML, CSS and ES modules: no build step and no third-party runtime code except qrcode-generator (MIT, `vendor/qrcode.js`, the same file the platform uses).

It has two separate experiences:

- **Sample pour (demo).** Anyone can open it. Fictional records live only in the visitor's browser (IndexedDB database `obfr-demo-v1`), are never sent anywhere and can be reset from the Record tab. The demo role picker exists only here.
- **Pilot (real projects).** Crew sign-in appears only when `config.json` names a field service (`apiBase`). Each user's records sit in their own device database (`obfr-pilot-<user>-<project>`), their role comes from project membership on the service, and an entry shows **Synced** only after the service acknowledges it. On the public site `apiBase` is `null`, so visitors see **Request field access** instead.

Nothing private is stored in this folder or anywhere in GitHub Pages. The pilot service code is in `../field-server/`; its database and attachments live wherever it is deployed, never in this repository.

## Screens

Five bottom tabs, in order: **Clock, Specimens, Readings, Rate, Record**. The header always shows the project, pour, active load (with its status), placement area, role, demo or pilot, connectivity and the number of unsynced entries. Tapping any of them opens the context switcher. Switching loads with an unsaved reading or specimen asks whether to save it to its original load, keep it bound to that load, or discard it.

- **Clock.** One clock per load (truck trip or batch) from confirmed water contact, calculated from stored timestamps. Ticket, batch, truck and trip IDs are separate; a returning truck gets a new trip. Load events (arrival, discharge, placement) and area finishing events (screeding, bleeding ends, floating, edging, troweling, broom, joints, curing, protection). An in-transit load cannot stamp finishing. Out-of-sequence entries need a reason and are flagged; late entries (more than 10 minutes after the event) need a reason. Undo and time corrections are linked correction entries; the original stays.
- **Specimens.** Cylinders, beams and prisms with immutable opaque IDs, readable labels, QR labels (print or scan, with manual entry), explicit fiber choice (no fiber, fiber, or unknown, which blocks verification), custody from casting to disposition, duplicate-scan detection, lab tests with actual test time ("Nominal 56 d · Tested at 59 d") and repeated prism readings.
- **Readings.** Fresh properties with unit beside every input, source, method, sampling point and time. Differing values are kept and flagged, never averaged. Weather and evaporation (Uno 1998 / ACI 305R, only with valid inputs). Tickets with private photos (quantities stay "unchecked" until compared with the photo), material lots and EPD matching, volume reconciliation (ft² × in ÷ 324) and the carbon hold.
- **Rate.** OB-FCI-001 v0.1 categories and rules from the website scorecard. "Rate the material, never the crew." The score stays **pending** because v0.1 is a proposed pilot; see `RUBRIC` in `core/model.js`.
- **Record.** Review status (Draft → Submitted → Technical review → Approved → Released), open items by severity that open their source entry, photos (private by default; release needs scope, consent and a reviewer; public copies are re-encoded without metadata; revocation), the generated record, curing, productivity (private), defect mapping, joints, inspection and follow-up modules, and exports: CSV, internal JSON, public JSON preview and a printable PDF report.

## Files

| File | Purpose |
|---|---|
| `index.html`, `app.css`, `app.js` | App shell, styles and screens |
| `core/model.js` | Shared rules: permissions, transitions, event gates, volume, readings, FCI, open items, redaction. Also imported by the service. |
| `core/store.js` | IndexedDB: entries, sync queue, photo blobs and settings, one database per mode and user |
| `core/sync.js` | Pilot sync: idempotent operations, acknowledgements, conflicts, pull |
| `core/sample.js` | Fictional demo records |
| `sw.js`, `manifest.webmanifest`, `icons/` | Install and offline support, scoped to `/field-app/` |
| `config.json` | `apiBase` of the field service (`null` on the public site) |

## Running locally

Demo only: `python3 -m http.server` in the repository root, then open http://localhost:8000/field-app/.

Demo and pilot (Node 22 or later, no packages to install):

```
FIELD_PW='choose-a-local-password' node --no-warnings field-server/server.mjs seed-pilot
node --no-warnings field-server/server.mjs serve --port 8787
```

Open http://127.0.0.1:8787/field-app/ and sign in as `lead@pilot.test`, `tech@pilot.test`, `finisher@pilot.test`, `plant@pilot.test`, `lab@pilot.test`, `review@pilot.test` or `approve@pilot.test` with that password. These are fictional local accounts; `seed-pilot` is for testing only.

## Tests

```
node --no-warnings --test field-server/test/*.test.mjs   # rules and service: 21 tests
node --no-warnings field-server/test/e2e.cjs --shots out # browser acceptance: 15 scenarios, Chromium emulation
```

The browser run covers the T1/T2/T3 scenario, draft binding, shared area finishing, new trips, out-of-sequence and undo, fiber unknown and late breaks, differing readings and volume, blind ratings, the public preview, demo reset, 320 px layout and touch targets, website integration and service-worker scope, pilot sign-in, offline close and reopen with exactly-once sync, two-device conflicts and reviewer resolution, and project isolation.

## Install on a phone

Open https://openbatch.app/field-app/ once while online. iPhone: Share → Add to Home Screen. Android (Chrome): menu → Install app, or Menu → Install app inside Field Record. After that it opens offline.

## Data model

Every record is an **entry** with a stable opaque `id`, a `kind`, `projectId`, `pourId` (where it applies), `createdBy` (user, name, role), `eventAt` (when it happened), `enteredAt` (when it was typed), `deviceTz`, `deviceSkewMs` when the device clock was off by more than a minute, and on the device `_sync` and `_history`.

| Kind | Key fields | Links |
|---|---|---|
| `project` | name, tz, units | |
| `pour` | name, date, deliveryMode, mixRevision, referenceMix, state | project |
| `area` | name, areaFt2, thicknessIn, finishMethod | pour |
| `load` | truckId, tripNo, ticketId, batchId, yd3, water {at, source observed/ticket/estimated, tz} | pour |
| `event` | type, eventAt, override {reason}, backfilled, backfillReason | loadId (load events) or areaId + loadIds (finishing) |
| `correction` | targetId, action void/retime, newEventAt, reason | event |
| `reading` | type, value (raw text), unit, method, source, sourceLabel, samplingPoint | load, area |
| `env` | ambientF, rh, windMph, surfaceF, concF, rain, protection, instrument | pour |
| `ticket` | ticketNo, yd3, waterAddedGal, moisture, admixtures, fiber, binderLot, photoBlobId, ocr | load |
| `lot` | material, supplier, lotNo, epdId, epdMatch | pour |
| `volume` | delivered, returned, wasted, sampled, overEx, actualThk, measuredYield, density, explanation | pour |
| `specimen` | label, type, dims, castAt, nominalAgeDays, method, curing, storage, labDest, fiber | load, area |
| `custody` | step cast/transfer/lab_receipt/test/disposition, note | specimen |
| `labtest` | testedAt, results [{kind, value, unit, baseline}], reportId, attachmentRights, exception, destructive | specimen |
| `rating` | evaluatorId, referenceMix, role, scope, conditions, rubric, ratings {cat: {status, value, reason}}, submittedAt | pour |
| `media` | caption, takenAt, blobId, release {status, scope, consent, by, publicAttachmentId, revokedAt} | pour, area, load |
| `note` | subtype curing/productivity/defect/joint/inspection/followup, fields, planX/planY | pour, area |

Observations (`event`, `reading`, `env`, `labtest`, `custody`, `correction`) are immutable on the service: changes are new correction entries. Other kinds change by revision; each revision is kept.

## Service schema and migrations

`field-server/migrations/001_init.sql` creates users, sessions, projects, memberships, entries, revisions, ops (one row per client operation ID), conflicts, attachments, transitions, releases and audit. Triggers refuse UPDATE or DELETE on revisions, audit, transitions and releases. Migrations run in order at start-up and are recorded in `schema_migrations`; add `002_….sql` for the next change and never edit an applied file. The device database has its own version in `core/store.js` (`DB_VERSION`), upgraded in `onupgradeneeded` without dropping data.

## Deployment

The app shell deploys with the website: merging to `main` publishes `/field-app/` on GitHub Pages. With `apiBase: null` it serves the demo and **Request field access** only.

To turn on crew sign-in, after approval:

1. Run `field-server/server.mjs serve` on a controlled HTTPS host (for example `field.openbatch.app`) with `FIELD_DB`, `FIELD_FILES` on persistent storage and `FIELD_ALLOWED_ORIGINS=https://openbatch.app`. Bind it behind a TLS proxy.
2. Create real accounts with `add-user` (password from the `FIELD_PW` environment variable, never in a file), `add-project` and `add-member`. Do not run `seed-pilot` there.
3. Schedule `backup` to private off-site storage, and test `restore` into a separate database before real field use.
4. Change `config.json` to `{"mode":"pilot","apiBase":"https://field.openbatch.app/api","offlineAuthHours":72}`.

## Rollback

- App: revert the merge commit on `main`. Installed copies pick up the previous shell on the next online open; unsynced entries stay in IndexedDB, which the shell never deletes.
- Pilot only: set `apiBase` back to `null`. Devices keep their unsynced entries and sync when it returns.
- Service: stop it, restore the last backup into a new database with `restore`, check counts, then point the service at it. Never restore over the live file.
- Removing Field Record entirely: delete `field-app/` and `field-server/`, and the `field-app/` links in `index.html` (mobile menu, homepage `#field-record-entry` band, Field Research hero button, Phase II paragraph) and the **Open Field Record** button in `platform/app.js`.

## Status

| Capability | Status |
|---|---|
| Demo, all five tabs, exports, QR labels, install and offline shell | Verified in Chromium emulation |
| Durable device storage, queue, exactly-once sync, conflicts, roles, blind ratings, review workflow, public redaction, backup and restore | Verified against the local pilot service |
| Real phones (iOS Safari, Android Chrome), glare, gloves, camera scanning | Not yet tested on real devices |
| Production field service, accounts, HTTPS host, off-site backups | Blocked: needs approval and provisioning |
| Ticket OCR | Not built: quantities are typed and marked unchecked until compared with the photo |
| Production FCI rubric and score | Blocked: OB-FCI-001 v0.1 is a proposed pilot, so scores stay pending |
| Publishing released data to the site or platform | Not automatic: the service stores versioned releases; adding them to the site is a separate reviewed step |
