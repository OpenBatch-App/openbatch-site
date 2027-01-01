# OpenTerms engine

Researches concrete terms, keeps every version of a definition, and lets people vote, comment and review. It has three parts:

1. **Research runner** (`cli.mjs`, `lib/`): asks a question per term, opens the pages the answer cites, and checks a draft definition against quotes found on those pages.
2. **Database rules** (`supabase/migrations/`): tables, accounts, votes, moderation and review for a Supabase project.
3. **Website screens** (`../openterms/community.js`, `../openterms/review.js`, `../src/pages/openterms*.njk`).

**What is switched on today: nothing live.** No Supabase project exists, no paid search has been run, and `src/_data/openTermsService.json` is empty, so the public site has no voting, sign-in or review desk. `src/_data/openTermsPublished.json` holds no definitions. Nothing in this folder is published with the site.

## Try it on your own computer

Needs Node 24. No accounts, keys or network searches.

```
npm ci                       # in the site folder
cd openterms-engine && npm ci
node dev-server.mjs          # http://localhost:8787/terms/ and /terms/review/
npm test
```

The practice copy uses the real database rules with made-up pages, votes and people, and says so at the top of every page. The sign-in code is always `000000`. `editor@example.com`, `moderator@example.com`, `reviewer@example.com` and `admin@example.com` open the review desk with different access.

## Settings

Copy these into your shell or the host's secret store. Never put them in the repository, a log or browser code.

| Name | Used for |
| --- | --- |
| `DATABASE_URL` | The Supabase database connection. Without it the commands use a private local database in `.local/`. |
| `SERPAPI_API_KEY` | Live searches only. Without it only practice runs work. |

The website needs only the project address and its **publishable** key, in `src/_data/openTermsService.json`. Both are public by design. The build fails if a secret or service-role key is put there.

## The 50-term pilot

`pilot/terms.json` lists the terms and why each was picked: common words, jargon with several meanings, look-alike acronyms, field slang, and terms likely to have few public sources.

```
node cli.mjs setup
node cli.mjs import                    # 4,315 names; safe to repeat
node cli.mjs estimate --price 0.015
node cli.mjs run --pilot --dry-run     # shows the question, searches nothing
node cli.mjs run --pilot               # practice, no network, no cost
node cli.mjs export RUN                # JSON and a review sheet
```

A live run starts only when every limit is given:

```
node cli.mjs run --pilot --live --approved-by "NAME" --budget 5 --price 0 --max-calls 150
```

`--price` is what one search costs on your plan (0 on the free plan). The run asks SerpApi what is left and stops before searching if the plan can't cover `--max-calls`. Each search is booked in the database before it is made, so a crash or restart can't spend twice. A term gets three tries at most. `pause`, `cancel` and `run --resume RUN --live` work at any time. The full list can't be started before a live pilot, and a live run covers 250 terms at most.

After a live run:

1. `node cli.mjs evidence RUN` writes the answers and page text to `out/`. Private: don't commit it.
2. A person or an assistant writes drafts in their own words from that evidence, each claim with a short quote.
3. `node cli.mjs draft FILE` checks each quote against the page that was opened. A draft that isn't supported is marked "needs a person" or "unresolved", never published.
4. An editor opens the sources, turns the draft into a version on the review desk and publishes it.
5. `node cli.mjs snapshot` writes published definitions into the site's data. Build, open a pull request, and the site shows them after it is merged.

Behind a proxy (`HTTPS_PROXY`), start the commands with `NODE_USE_ENV_PROXY=1`. If the network blocked some cited sites, `node cli.mjs pages RUN` opens them again after they are allowed, without new searches.

The search step never publishes anything, and there is no quiet switch to another search provider.

### AI definitions waiting for confirmation

The project owner asked for as many terms as possible to carry an AI definition, plainly labeled, so people in the industry can confirm or correct it. These are kept apart from published definitions:

```
node cli.mjs ai FILE              # lines such as CL-0243|How far fresh concrete settles…
node cli.mjs ai FILE --to PATH    # the same, somewhere else, for a private preview
```

It writes `src/_data/openTermsAi.json`: the lines in `FILE`, plus every checked draft with a credit and link to the sources that support it. It refuses wording that copies nine words in a row from the AI answer. `/terms/` puts the small "AI" mark beside each one, says it is not confirmed yet when the word is opened, and asks the reader to confirm or correct it. They get no page of their own, never count as reviewed, and disappear when an editor publishes a real definition for the term. To preview without touching the site's data, build with `OPENTERMS_AI=PATH`. 

### Industry lists

`"basis": ["aci"]` on an entry in `openTermsAi.json` means the definition follows ACI Concrete Terminology (ACI CT-25, 2025), and `"icri"` means ICRI Concrete Repair Terminology (June 2022). An entry can carry both. `"via"` names the document ICRI says a meaning comes from, such as ACI 562-21, and the credit line shows it. The names and links are in `LISTS` in `src/_data/openTermsSite.js`. The words are ours: never paste ACI's or ICRI's text, and keep the documents and anything extracted from them out of this repository, which is public. Opened words show a small "ACI" or "ICRI" mark and a credit line, the status menu can show only those words, and a note under the list credits both. ACI comes first, then ICRI, then anything found on the web; where ICRI adds a repair meaning, it follows ACI's. To take a list's entries down, delete the entries that carry only its basis and drop its key from the rest.

### Cost and limits (checked December 27, 2026)

| | Searches | Plan |
| --- | --- | --- |
| Pilot | 50 to 150 | SerpApi free plan: 250 a month, 50 an hour, so up to three hours |
| Full list | 3,028 to 9,084 | About one month of the $75 plan (5,000) at one search each; two at the most |

Prices: https://serpapi.com/pricing. Google's own terms don't allow automated access, and SerpApi works by doing exactly that, so using it is the project owner's decision.

ACI and ASTM pages are never opened by the runner. ACI's copyright page bars robots and AI analysis without written consent. A person can open them and cite them by hand. The runner obeys `robots.txt`, and pages that refuse robots aren't read either. It reads PDFs that contain text; scanned ones need a person.

## Turning on the community features

Each step needs the project owner's approval.

1. Create a Supabase project. The free plan pauses after a quiet week and has no backups; Pro starts at $25 a month (https://supabase.com/pricing).
2. Set `DATABASE_URL` and run `node cli.mjs setup`, then `import`.
3. Set up an email sender (custom SMTP). Supabase's built-in sender only reaches the project's own team. Edit the "Magic Link" and "Confirm signup" templates so they show `{{ .Token }}`.
4. In Auth settings, turn on Captcha protection only after the site can show it; it isn't built yet.
5. Add the address and publishable key to `src/_data/openTermsService.json`, build, and open a pull request.
6. Sign in once on any term, then run `node cli.mjs first-admin EMAIL`. Everyone else gets access from the People tab.

**Before opening it to the public** the site needs a privacy notice and community guidelines. Neither is written yet.

**Undo.** Empty the two values in `openTermsService.json` and merge: voting and sign-in vanish and the definitions stay readable. To take back a set of definitions, revert the snapshot commit. To take down one definition, use "Take off the site" and run `snapshot` again. "Voting and contributions are open" in the desk's settings stops new posts at once. Migrations only add things; take a backup before running a new one.

If the service is down, pages keep working and say "Feedback is temporarily unavailable."

## Who may do what

| Access | Can |
| --- | --- |
| Anyone | Read, search, see totals and published comments |
| Signed in | Vote once per version, change or take back a vote, contribute, suggest a term, report |
| Moderator | Publish, hold or answer contributions; handle reports; set aside suspicious votes |
| Editor | Write versions, publish, take down, accept suggestions, ask for research |
| Technical reviewer | Approve or decline a version, with reasons, scope and conflicts of interest. Not their own wording |
| Administrator | Give access, change limits, pause or cancel research |

The database checks this on every call; the browser never decides. A trade shown beside a comment is self-reported. A technical reviewer needs a qualification on record.

### Moderating

- Publish fair criticism as readily as praise. Hold spam, attacks, private details and text copied from paid standards.
- Every decision needs a reason, and the contributor sees it.
- "Unusual voting" flags many votes in an hour. That can be ordinary interest: look before setting votes aside.

### Reviewing a definition

Check the meaning and the field it belongs to, how the trade uses it, each claim against its source, whether the source is current, and that nothing goes beyond the evidence. Votes never make a definition "Technically reviewed." New wording starts with no votes and no approval; the old version keeps its own.

### Labels

A small mark beside each term says where its definition stands, and one key near the top of `/terms/` explains them. "First draft": AI wrote it and nobody has confirmed it; in the list this mark appears once the word is opened. "Discussed": AI wrote it and people have voted on it. "Community": a person wrote or corrected it. "Confirmed": a qualified reviewer checked it. `src/_data/openTermsSite.js` picks the mark. The review desk calls the same states "AI-researched", "Community-contributed" and "Technically reviewed". "Community supported" needs at least 10 votes, 80% agreement, two lines of work, and no open objection. "Under revision" shows an open problem.

## Private information

Email addresses stay in Supabase's sign-in tables and are never returned to a page, except to an administrator who searches for that exact address. People can delete their data: their profile, votes and unpublished contributions go, and published contributions stay without a name. Stored AI answers can be removed with `purge --days 30`. There are no trackers.

## Tests

`npm test` runs the community rules and the research engine against an in-process Postgres: permissions with separate accounts, one vote per person, version history, moderation, review limits, budgets, restarts, hostile pages and unsafe links. Set `DATABASE_URL` to an empty test database to run them on a real server. It never makes a search.

Not tested: a real Supabase project, a live SerpApi search, real email, Safari, a physical phone.

## Where this differs from the original specification

- A version's sources, meanings and related terms are kept inside the version, so a published version can't change piece by piece. The specification listed separate tables.
- One append-only `events` table holds publishing and moderation history.
- Runs start from the command line, where the budget is set. The desk can pause, resume and cancel them.

## Checklist

**First release**

| Feature | State |
| --- | --- |
| Import, job queue, practice research, retries, spending limits | Done |
| Live provider | Built, not run. Blocked: needs an approved account and key |
| 50-term pilot | Chosen and rehearsed with samples. Blocked: live run needs approval |
| Term pages with sources, field, status and earlier versions | Done |
| Search by name, abbreviation and definition; status filter; A to Z | Done |
| Vote, change, take back; optional reason | Done. Blocked for the public: needs Supabase |
| "Not familiar" choice beside the vote | Not built. It would count for nothing, so people can simply not vote |
| Corrections, other meanings, sources, comments, reports, new terms | Done. Blocked for the public as above |
| Moderator, editor, reviewer and administrator access | Done |
| Review desk with counts, spending and history | Done |
| Phone layout, and reading without the service | Done |
| Email-code sign-in | Built. Blocked: needs an email sender |
| Google or Microsoft sign-in | Deferred: needs an app registration with each |
| Robot check (captcha) | Deferred: needs an account; hourly limits are in place |
| Privacy notice and community guidelines | Planned, before opening |

**Phase 2**

| Feature | State |
| --- | --- |
| Term of the Day | Done |
| Trade choices, pseudonyms, related and look-alike terms | Done |
| Helpful votes, sorting by helpful, threaded replies | Planned, after real contributions arrive |
| Contributor pages, points and leaderboard | Planned. Points must never give review access |
| Notices and email digests | Planned: needs the email sender |
| Activity feed | Planned |
| Review order, quality by category, search statistics | Planned, after the pilot shows what is useful |
| Scheduled re-checks of sources | Planned: needs a standing budget |

**Phase 3**

| Feature | State |
| --- | --- |
| Word-by-word comparison of versions | Done |
| Assigning reviewers, appeals | Planned |
| Agreement by line of work | Planned. Each account can state its line of work already |
| Bulk import of new terms | Partly: `import` takes them from the glossary file |
| Links from OpenLibrary, Research and Field Record | Deferred until definitions exist |
| Public read-only data | Deferred: needs reuse terms first |
| Annotation tools | Deferred: no need shown |
