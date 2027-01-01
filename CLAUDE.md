# Working on openbatch.app

The site is built with Eleventy. Edit `src/`; never edit `_site/`, which is generated and not committed. There is no `index.html` at the top of the repository any more.

- One page, one file: `src/pages/*.html`. The lines between `---` at the top hold its address, title, description, share picture and scene scripts.
- Header, footer and `<head>`: `src/_includes/`. Styles: `src/css/site.css`. Figures and records: `src/js/data.js` and `src/js/library-data.js`.
- Research questions, binder profiles, opportunities and library records get their own pages from those records. Adding a record adds the page and its sitemap entry.
- Links are real addresses with a trailing slash, such as `/field/` or `/field/#carbon`. Never write `#/` links. Old ones are redirected by `src/_includes/old-links.js`.
- Paths to pictures and scripts start with `/`, because pages sit at different depths.
- A script shared by every page (`src/js/site.js`) must not assume a section exists: use `put()` or check first.
- Text sizes: every page uses one shared scale. OpenMap and the Platform set the same small steps at the top of their own `index.html`; use those steps there, not pixel sizes. After adding styles to `src/css/site.css`, run `node tools/type-sizes.js`, which puts new sizes on the scale. The build stops on sizes that are off it.
- A new page needs its own title and a description of up to 165 characters, written for someone reading a search result.
- A new top-level folder that should be public must be added to `AS_IS` in `eleventy.config.js`.
- The build stops when OpenCalendar, OpenMap or OpenNews lists something twice. Look at both records, then remove one or settle the pair in `tools/duplicates-settled.json`. Never mark a pair `different` just to get past the build.
- When a page holds several parts a visitor would choose between, use the row of choices in `page-parts/pick.js` (see `/why-openbatch/`). Keep statuses and limits outside it, or in the label of the choice.
- One page answers one main question, and each section adds something new. Tell a project in detail once, on its own page; elsewhere name it and link to it. Before adding a section to the home page, try a card that links to the full page. Never fold away a status, a test age or a warning to make a page shorter.

Before committing: `npm ci` once, then `npm run build`. It fails on broken links, missing sections, skipped heading levels, repeated titles and pages missing from the sitemap. After changing data or wording also run `node tools/build-dataset.js`, then `npm run build` and `node tools/build-catalog.mjs`.

After a change to layout, menus or forms also run `npm run check` (set `CHROME` to a browser's path if Chrome isn't installed).

See `README.md` for what each folder holds.
