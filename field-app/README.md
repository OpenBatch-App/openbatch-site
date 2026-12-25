# OpenBatch Field Record (`/field-app/`)

An installable, offline-capable field app served at https://openbatch.app/field-app/. Plain HTML, CSS and ES modules: no build step and the only third-party runtime code is qrcode-generator (MIT, `vendor/qrcode.js`, the same file the platform uses) and Tesseract.js 7 for on-device ticket reading (Apache-2.0, `vendor/tesseract/`, about 15 MB, loaded only when someone taps **Scan ticket**).

It has two separate experiences:

- **Sample pour (demo).** Anyone can open it. Fictional records live only in the visitor's browser (IndexedDB database `obfr-demo-v1`), are never sent anywhere and can be reset from the Record tab. The demo role picker exists only here.
- **Pilot (real projects).** Crew sign-in appears only when `config.json` names a field service (`apiBase`). Each user's records sit in their own device database (`obfr-pilot-<user>-<project>`), their role comes from project membership on the service, and an entry shows **Synced** only after the service acknowledges it. On the public site `apiBase` is `null`, so visitors see **Request field access** instead.

Nothing private is stored in this folder or anywhere in GitHub Pages. The pilot service code is in `../field-server/`; its database and attachments live wherever it is deployed, never in this repository.

## Screens

Five bottom tabs, in order: **Clock, Specimens, Readings, Rate, Record**. The header always shows the project, pour, active load (with its status), placement area, role, demo or pilot, connectivity and the number of unsynced entries. Tapping any of them opens the context switcher. Switching loads with an unsaved reading or specimen asks whether to save it to its original load, keep it bound to that load, or discard it.

- **Clock.** One clock per load (truck trip or batch) from confirmed water contact, calculated from stored timestamps. Ticket, batch, truck and trip IDs are separate; a returning truck gets a new trip. Load events (arrival, discharge, placement) and area finishing events (screeding, bleeding ends, floating, edging, troweling, broom, joints, curing, protection). An in-transit load cannot stamp finishing. Out-of-sequence entries need a reason and are flagged; late entries (more than 10 minutes after the event) need a reason. Undo and time corrections are linked correction entries; the original stays.
- **Specimens.** Cylinders, beams and prisms with immutable opaque IDs, readable labels, QR labels (print or scan, with manual entry), explicit fiber choice (no fiber, fiber, or unknown, which blocks verification), custody from casting to disposition, duplicate-scan detection, lab tests with actual test time ("Nominal 56 d · Tested at 59 d") and repeated prism readings.
- **Readings.** Fresh properties with unit beside every input, source, method, sampling point and time. Differing values are kept and flagged, never averaged. Weather and evaporation (Uno 1998 / ACI 305R, only with valid inputs). **Scan ticket** reads a photographed batch ticket on the device: producer, plant, truck, ticket number, mix ID, batch date and time, cementitious materials, aggregates, mixing water, admixtures and dosages, fiber, batch volume and water added at the jobsite. Each proposed value shows the ticket line it came from (low-confidence lines are marked). The user corrects anything wrong and accepts. The original photo, the raw text, what was read and every correction are all kept. A hand-typed ticket stays "unchecked" until someone compares it with the photo. Also on this tab: material lots and EPD matching, and volume reconciliation (ft² × in ÷ 324). Reconciliation is shown only when every ticket and area is complete; a blank stays "not recorded", never zero. A figure needing verification carries an asterisk with the reason beside it, and quantities must be verified by a crew lead or reviewer before release. Then the carbon hold. Environment readings repeat through the day, each with its own evaporation rate.
- **Rate.** OB-FCI-001 v0.1 categories and rules from the website scorecard. "Rate the material, never the crew." The score stays **pending** because v0.1 is a proposed pilot; see `RUBRIC` in `core/model.js`.
- **Record.** Review status (Draft → Submitted → Technical review → Approved → Released), open items by severity that open their source entry, photos (private by default; release needs scope, consent and a reviewer; public copies are re-encoded without metadata; revocation), the generated record, **Where this record goes** (links into the Platform modules), the curing log (method, start and end, minimum and maximum temperature), productivity (private), defect mapping with follow-up inspections (no change, worse, improved, repaired, not found; the original observation is never edited), joints, inspection and follow-up modules, revision history for any entry, and exports: CSV, internal JSON, public JSON preview and a printable PDF report.

## Files

| File | Purpose |
|---|---|
| `index.html`, `app.css`, `app.js` | App shell, styles and screens |
| `core/model.js` | Shared rules: permissions, transitions, event gates, volume, readings, FCI, open items, redaction. Also imported by the service. |
| `core/store.js` | IndexedDB: entries, sync queue, photo blobs and settings, one database per mode and user |
| `core/sync.js` | Pilot sync: idempotent operations, acknowledgements, conflicts, pull |
| `core/sample.js` | Fictional demo records |
| `core/ticket.js` | Batch-ticket text parser (pure, unit-tested) and correction tracking |
| `vendor/tesseract/` | On-device OCR engine and English model, unmodified |
| `BACKEND.md` | Backend comparison, costs and recommendation |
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
node --no-warnings --test field-server/test/*.test.mjs             # rules, service, accounts, OCR parser, converter: 31 tests
node tools/check-links.mjs                                         # links, routes, service-worker and OCR files
node --no-warnings field-server/test/e2e.cjs --devices --shots out # browser acceptance: 27 scenarios
```

GitHub Actions runs all of these on every pull request (`.github/workflows/field-record.yml`), together with `tools/build-dataset.js --check`.

**What the device tests are.** `--devices` repeats the demo on Playwright's Chromium using the viewport, pixel ratio, touch and user agent of an iPhone 13, iPhone SE, iPad (portrait and landscape), Pixel 7, Galaxy S9+ and a 1440 px desktop. It checks for overflow, 44 px targets, five tabs, an installable manifest, service-worker control and an offline reload. **This is emulation, not a physical device, and not Safari/WebKit.** Things still to test on real phones before Phase II: iOS Safari storage eviction, camera capture and ticket reading under site light, glare, gloves, Add to Home Screen, and a real restart.

The browser run also covers ticket scanning with a real OCR pass on a generated ticket image, incomplete volume, verification and the release gate, the curing log, defect follow-ups, glove and sunlight mode, a sync whose reply is lost (retried with no duplicate), and a full browser restart while offline. It also covers the T1/T2/T3 scenario, draft binding, shared area finishing, new trips, out-of-sequence and undo, fiber unknown and late breaks, differing readings and volume, blind ratings, the public preview, demo reset, 320 px layout and touch targets, website integration and service-worker scope, pilot sign-in, offline close and reopen with exactly-once sync, two-device conflicts and reviewer resolution, and project isolation.

## Glove and sunlight mode

Menu → **Glove and sunlight mode** switches to a forced light, high-contrast scheme with 18 px type and targets of 56 px or more. The setting is remembered on the device.

## Integration with OpenBatch

One entry is made once in the field and used everywhere else:

| Module | What it receives |
|---|---|
| Platform · Field Results & Lab | Fresh readings, specimens, custody and lab results, with nominal and actual ages |
| Platform · Data Reconciliation | Differing readings, ticketed vs geometric volume and open items, with both values kept |
| Platform · Carbon Accounting | Verified ticket quantities and binder lots; held until every lot matches its EPD |
| Website · Constructability Index | OB-FCI-001 ratings; the score stays pending until the rubric is approved |
| Platform · Research Programs | Figures tagged with research questions (`RQ_LINKS`) |
| Platform · Research Library and Reports | The released record, its version and the public JSON and CSV |

The path is: a reviewer releases the pour on the service, which produces `GET /api/projects/:id/export?scope=public`. Then `node tools/field-release-to-platform.mjs release.json --write` turns it into `data/src/field-releases/<pour>-v<n>.json`, in the same shape as `platform-records.json`. The converter refuses demo data, unreleased records and any private field. Adding that file to `data/ob-ds-pe1.json` (in `tools/build-dataset.js`) and publishing it is a separate step that needs approval. It has not been done, so the live dataset is unchanged.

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
2. Create the project with `add-project`, then the crew with `import-crew crew.csv <project>` (see `field-server/deploy/crew-template.csv`). It prints a temporary password once per person; each person changes it in Menu → Change password. Single accounts: `add-user` (password from `FIELD_PW`, never in a file). `set-password`, `disable-user` and `enable-user` manage access. Do not run `seed-pilot` there.
3. Schedule `field-server/deploy/backup.sh` (backup, `verify-backup` restore check, off-site copy). The full server setup is in `field-server/deploy/README.md`.
4. Change `config.json` to `{"mode":"pilot","apiBase":"https://field.openbatch.app/api","offlineAuthHours":72}`.

## Phase II field deployment checklist

1. The project owner approves the host, DNS record, sign-in method, backup location and release rules (see `BACKEND.md`).
2. Provision the host. Install Node 22 and a TLS proxy, open only 443, and set `FIELD_DB`, `FIELD_FILES` and `FIELD_ALLOWED_ORIGINS=https://openbatch.app`.
3. Add the `field.openbatch.app` record at GoDaddy, leaving the mail records unchanged. Confirm HTTPS works.
4. Create real users, the project and memberships, with each person's role taken from the crew list.
5. Schedule nightly `backup` to the off-site bucket. Restore one backup into a scratch database and compare counts.
6. Change `config.json` `apiBase`, preview it on the branch, then merge with the project owner's approval.
7. Run a dry run on each crew phone (iPhone and Android) with a test pour. Install from the browser, go offline, record and restart the phone, scan a real ticket in site light, try glove mode, then sync and check that nothing is duplicated.
8. Brief the crew (crew quick-start), the lab (custody and break entry) and the reviewer (verification, conflicts, release).
9. On pour day: one person confirms water contact for each load. Verify volume before submitting. The reviewer handles open items before release.
10. After the pour, release it, run the converter, and review the Platform import before it goes onto the site.

## Remaining requirements

- Real-device testing on iOS Safari and Android Chrome. Nothing has been run on a physical device.
- A production host, DNS, accounts and backups. All need approval and have not been started.
- Microsoft 365 / Entra sign-in, if chosen.
- Production OB-FCI-001 rubric approval. Until then the score stays pending.
- OCR accuracy on real tickets. Producer layouts vary, so the parser rules should be tuned on 10 to 20 real ticket photos (kept private).
- Wiring released field records into `data/ob-ds-pe1.json`, with approval.
- Push notifications and maturity calculation: not built. Maturity needs a mix-specific calibration.

## Rollback

- OCR only: remove the **Scan ticket** button (`data-act="scanTicket"`) or delete `vendor/tesseract/`. Typed tickets keep working, and tickets already scanned keep their photo and values.
- App: revert the merge commit on `main`. Installed copies pick up the previous shell on the next online open; unsynced entries stay in IndexedDB, which the shell never deletes.
- Pilot only: set `apiBase` back to `null`. Devices keep their unsynced entries and sync when it returns.
- Service: stop it, restore the last backup into a new database with `restore`, check counts, then point the service at it. Never restore over the live file.
- Removing Field Record entirely: delete `field-app/` and `field-server/`, and the `field-app/` links in `index.html` (mobile menu, homepage `#field-record-entry` band, Field Research hero button, Phase II paragraph) the **Open Field Record** button in `platform/app.js`, `.github/workflows/field-record.yml`, `tools/check-links.mjs` and `tools/field-release-to-platform.mjs`.

## Status

| Capability | Status |
|---|---|
| Demo, all five tabs, exports, QR labels, install and offline shell | Verified in Chromium emulation |
| Durable device storage, queue, exactly-once sync, conflicts, roles, blind ratings, review workflow, public redaction, backup and restore | Verified against the local pilot service |
| Ticket OCR on device, review before accept, photo and corrections kept | Verified in Chromium with a generated ticket image; not yet on real tickets or real phones |
| Data integrity: blank vs zero, incomplete volume, verification, asterisks, history, release gate | Verified (unit, service and browser) |
| Emulated iPhone, iPad, Android and desktop | Verified in Chromium emulation only |
| Real phones (iOS Safari, Android Chrome), glare, gloves, camera capture, real tickets | Not yet tested on real devices |
| Production field service, accounts, HTTPS host, off-site backups | Blocked: needs approval and provisioning |
| Production FCI rubric and score | Blocked: OB-FCI-001 v0.1 is a proposed pilot, so scores stay pending |
| Publishing released data to the site or platform | Converter built and tested; adding a release to the public dataset is a separate approved step |
| Backend for Phase II | Recommended in `BACKEND.md` (about $6 to $8 a month); nothing purchased |
