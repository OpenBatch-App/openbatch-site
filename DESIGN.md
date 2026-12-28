# OpenBatch design standard — draft

Status: **proposal for review**. It applies to one section only, "Phase I at a glance" on the home page. Nothing else on the site follows it yet. It extends to the hero and navigation, onboarding, or the illustrations and video only after Kevin's review.

## Review record

- **December 27, 2026 — layout approved (relayed).** Kevin reviewed the 1440 px and 390 px before/after comparisons and approved keeping this clean layout, with the five decorative card drawings left out. Their files (`results-scene/`) stay in the repository. The approval was relayed through the project's ChatGPT handoff; there is no separate written sign-off in this repository.
- The approval covers the layout of this section only. It is not a merge or deploy decision: this branch stays a draft until someone merges it on purpose. It does not approve any research value, status or claim, which are unchanged from `src/js/data.js`.

## What this section is for

Someone reading the evidence should see what was measured, the reported value, where it comes from and what is still under review, and they should see it at the first glance. It should read like a figure page in an engineering report, not a marketing tile.

## Rules

### Evidence is never animated

- Figures, asterisks, notes and status labels are in the HTML when the page is built (`tools/prerender.js`). They read the same with JavaScript off, with reduced motion and before any script runs.
- A figure never counts up from zero. A chart line never draws itself. Nothing in the section waits to fade or rise in on scroll.
- Motion elsewhere on the site keeps the existing reduced-motion handling. Motion on data is removed, not reduced. Emil Kowalski's "remove" gate (functional data → delete, unless it shows a real change in value) decides this.

### Data comes from one place, unchanged

- Every value, unit, age, note, link and status in the section comes from `OB.phase1.kpis` and `OB.tags` in `src/js/data.js`. The chart comes from `src/_includes/strength-chart.html`.
- Styling never changes those strings. `tools/check-glance.mjs` compares the rendered text with `data.js` character for character.
- `*` always renders as a superscript asterisk plus the screen-reader text "(under review)". The legend above the section explains it.
- Status distinctions stay visible as text, not colour alone. The labels are "Third-party test, reported", "Primary report" and "Reported".
- Withdrawn figures (for example 4,505 psi at 56 days) never appear in this section. The reported 4,050 psi at 59 days stays marked as under review.

### Palette

These are the site's existing tokens. No new colours.

| Use | Token | Light | Dark |
| --- | --- | --- | --- |
| Page | `--bg` | chalk #F7F7F2 | graphite #182523 |
| Panel and chart field | `--sf` | #FFFFFF | #1B2A27 |
| Hairlines, grid | `--line` | #D9D8CF | #2F4842 |
| Text, figures | `--ink` | graphite #182523 | #F1F3EE |
| Secondary text, axis labels | `--mut` | slate #52635D | #A9B7B1 |
| Data line, section rule | `--em` | forest #123B32 | lime #BDEB73 |
| Accent | `--lime` | data-point markers only | data-point markers only |

Lime is a restrained accent: the fill of the measured points, with a forest outline. Text never goes on lime unless it is graphite.

### Type

- Noto Sans throughout. Figures use `tabular-nums lining-nums`, weight 800, graphite. The age or unit qualifier is set smaller, in slate.
- Hierarchy: section title (24/800) above a 2 px forest rule. The asterisk legend sits on the same line, aligned right.
- Strength figures are 34–42 px. Row figures are 26 px (24 px on phones). Labels are 17–19/700. Notes are 15–15.5/1.5 in slate.

### Chart

- Neutral field (`--sf`) with light hairline grid lines.
- Axis labels and units are visible: "psi" on the y-axis, "Age, days" on the x-axis.
- The study target is a dashed graphite line with its own label.
- The measured line is forest and the shaded area is forest at 6%. The hollow marker means the 14-day result and is explained in the caption.
- The heading "Phase I compressive strength / Point Edwards Place · psi by age" is visible. It was already in the markup but hidden.
- Legibility floor: no chart label renders below 10 CSS px. On phones the SVG text is enlarged through CSS, so the coordinates are unchanged, and any label that would collide is nudged.

### Layout

- One bordered panel. On top: compressive strength (figures, label, note, test-record link, status), with the chart beside it on wide screens and below it at 900 px and under.
- Below that: compact rows, one per result. Each row has figure, label and note, and status. Rows are separated by 1 px hairlines. Each row is an `<li>` in a labelled list.
- At 620 px and under, a row stacks: figure and status on one line, then label and note.
- No horizontal overflow at 390 px.
- The drawings that used to sit on these cards are not shown. They are illustrations, not evidence. Kevin approved leaving them out on December 27, 2026 (see Review record); their files stay in `results-scene/`.

### Interaction

- The links ("Test record", "View the measurements and sources", "Explore the data") keep their addresses and the site's focus ring.
- Tab order follows reading order.
- There is no Replay control, because there is nothing left to replay.

## Sources consulted

These were read as guidance only. None of their scripts, hooks or CLIs were run, and nothing was installed. Pinned commits:

- Impeccable — `pbakaus/impeccable@4216d6b1d942f86182a098b63badabaff4019138`. The `critique` and `audit` reference pages, used for the critique and the accessibility and performance audit checklist. Its `impeccable detect` CLI and live overlay were **not** run.
- UI/UX Pro Max — `nextlevelbuilder/ui-ux-pro-max-skill@336a501bafa5d34c3d91f39b45d35636d410252b`. The quick-reference priorities (contrast, focus, no horizontal scroll, reduced motion, charts not relying on colour). Its Python search scripts were not run.
- Taste Skill — `leonxlnx/taste-skill@033b4aa63209158a6a8dd90c8a20bc2e782efbca`. Art direction only: use space, skip decorative badges and glow, and take colour from the material. Its hook and scripts were not run.
- Emil Kowalski skills — `emilkowalski/skills@3ee2f065beba5b627beba0217d79d17b9c2a8423`. `improve-animations/RULES.md` and `REMOVE.md`.

## Rollback

The change is one commit on `claude/glance-publication-pass`, and nothing is merged or deployed.

- **Not merged yet:** close the pull request. The live site is unchanged.
- **Merged, then unwanted:** `git revert <merge commit>` on `main`, or GitHub's "Revert" button on the PR, then let the normal Pages workflow redeploy.
- **Restore only the old motion and drawings:** revert the edits in `src/js/site.js`, `src/pages/home.html` (the `results-scene/scene.js` script and the Replay button), `home-scene/motion.js` and `src/css/site.css`. `results-scene/` is still in the repository, untouched.
- The research data (`src/js/data.js`, `data/`, the library and the catalog) is not touched by this change. A rollback never needs to touch it.
