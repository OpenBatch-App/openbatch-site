# openbatch.app

Static website for OpenBatch, built with [Eleventy](https://github.com/11ty/eleventy) (MIT). There is no backend: the result is plain HTML, CSS and JavaScript on GitHub Pages.

## How it is built

- `src/pages/` holds one file per page. `src/_includes/` holds the shared page frame, header and footer, `src/css/` the styles and `src/js/` the scripts and records.
- `npm ci`, then `npm run build` writes the site to `_site/` and checks it. `npm start` serves it at http://localhost:8000 and rebuilds as you edit.
- Research questions, programs, binder profiles, opportunities and library records each get a page, made from `src/js/data.js` and `src/js/library-data.js`.
- `tools/prerender.js` runs the site's scripts once during the build, so tables and records are in the HTML for readers that don't run JavaScript.
- `sitemap.xml` and `robots.txt` are generated. Library records that a visitor can't open yet keep their page but are left out of search (`noindex`).
- Addresses from before December 2026, such as `/#/field/carbon`, are sent to the new ones by `src/_includes/old-links.js`. Keep that file: the old links are in emails, posts and slides.
- `.github/workflows/site.yml` builds every pull request, and publishes `main`. GitHub's Settings > Pages > Source must be "GitHub Actions".

## What each folder holds


- `src/_data/menu.json` is the one list behind the header menu, the phone menu and the footer. Links to sections that left the home page are forwarded by `src/_includes/old-links.js`.
- `home-scene/` holds the home page scripts: `scene.js` (the small animation) and `motion.js` (scroll and chart motion, off when the device asks for reduced motion).
- `start-scene/` holds the "Where to start" scene on `/start/`. It draws with the figures in `home-scene/scene.js` and animates with Anime.js 5 (MIT, unmodified in `start-scene/vendor/`, loaded only when the section is near the screen). The figures on its cards repeat ones published elsewhere on the site, so update both.
- `scene-fx/` adds sunlight, dust and flowing concrete over seven illustrated scenes: all three home page scenes, three on the Technology page and the one at the top of `/field-record-guide/`. Each scene script hands its state to `fx.js` after drawing a frame. `load.js` fetches it when a scene comes near. With reduced motion or no WebGL the scenes stay as drawn; a device that can't keep up gets a lighter version, then the plain drawing. `vendor/pixi.min.js` is PixiJS 8.24.0 (MIT, https://github.com/pixijs/pixijs), bundled with esbuild to only the parts named at the top of `fx.js`, plus `pixi.js/unsafe-eval` so it runs without eval.
- `talk-scene/` holds the pictures on the Speaking page. `art.js` draws one picture for each of the eight talks. `scene.js` runs the auditorium under "Who will be in the room?", where choosing an audience changes who is in the seats and which talks are on the screen, and puts the same pictures on the topic cards. Which talks suit which audience is set at the top of `src/pages/speaking.html`; the learning points and the inquiry form work without these scripts. Movement uses the Anime.js copy in `start-scene/vendor/`. The cards tilt with Atropos 2.0.2 (MIT, https://github.com/nolimits4web/atropos), unmodified in `talk-scene/vendor/` apart from the source map line, only where there is a mouse. A new talk needs a picture in `art.js`.
- `route-scene/scene.js` draws the five-step animation on the Technology page ("From open research to concrete anywhere").
- `capacity-scene/scene.js` plays the four points of "Dedicated capacity where supply runs thin" on `/in-development/`, once, with a replay button. It draws with the figures in `home-scene/scene.js` and uses the Anime.js copy in `start-scene/vendor/`. It shows a future direction, so its captions say "would" and its drawings carry no quantities.
- `explain-scene/scene.js` draws the play-once explainers: two production routes, stress and resistance, carbon boundaries, the crew timeline and the partner steps on About. It loads Anime.js from `start-scene/vendor/` when one comes near, and falls back to the finished picture.
- `glasses-scene/` holds the smart glasses concept on `/in-development/`. `scene.js` is the two-crew animation. `model.js` builds the 3D glasses in code, `viewer.js` turns them (by itself, by drag or with the arrow keys) and keeps the label lines attached, and `load.js` fetches both only when the glasses come near. `glasses.webp` is the same view as a still, shown until then and where 3D is unavailable: retake it if the model changes. It is a concept: keep the "not a product yet" caption.
- `products-3d/` holds the three 3D cards under "Products come after the proof" on `/in-development/`. `models.js` builds the models in code, `products.js` is the motion, and `scene.js` loads both only when the cards come near. They play one after another with the player in `explain-scene/scene.js`. The `.webp` stills are the finished pictures, shown when motion is reduced or 3D is unavailable: retake them if a model changes. `vendor/three.min.js` is three.js 0.188.0 (MIT, https://github.com/mrdoob/three.js), bundled with esbuild to only the parts named in `models.js`, `products.js`, `stages-scene/stages.js` `glasses-scene/model.js` and `viewer.js`, and `opening/search.js`.
- `opening/` holds the opening that plays when someone arrives at the front page: searches typed around the world stream in and become the logo, and the page opens through it. `src/_includes/opening-start.js` decides whether it plays (once per visit, front page only, never with reduced motion) and `opening.js` runs it. `search.js` draws every frame from the time alone, so HyperFrames (Apache-2.0, https://github.com/heygen-com/hyperframes) can render the same scene as a video. `cuts.js` holds the words and timings of each version: the 10-second one on the site (`WEBSITE_PLANT`), a shorter one and two 14-second films. The search phrases are examples, not search data, and the translations need a native reader's check. `land.js` is made from Natural Earth (public domain). `sound.mp3` is original, made to the timings in `cuts.js` by `tools/make-opening-sound.py` (one file per layer, plus the mix), and plays only after a click.
- `home-scene/finder.js` runs "What are you looking for?" on the home page. The topics, their links and the words they answer to are in `src/pages/home.html`. A link with `class="more"` shows only when a search matches it.
- `questions-scene/` holds the films for "Four questions we ask on every project" on the Methodology page (`/constructability/`), one per question, and `miss.mp4` for "What if it misses?". `scene.js` plays them once, in order, and lets visitors pick, pause and replay; its caption times follow the films. The motion was recorded with the Rapier physics engine (`tools/bake-questions.mjs`) and rendered with Blender (`tools/film-questions.py`). The `.webp` stills are the last frames, shown when motion is reduced. The four stay separate on purpose, with no combined score, and nothing shown is test data.
- `stages-scene/` holds the three scenes under "What's demonstrated, planned and possible" on the Technology page. How real a thing is decides how it is drawn: done is solid and works, planned is a line drawing on blueprint paper, and possible is loose dots that never close up. When Phase II has been poured, move its scene from lines to solid models. It uses three.js, the models in `products-3d/` and the player in `explain-scene/scene.js`; the `.webp` stills show when motion is reduced or 3D is unavailable.
- `status-scene/scene.js` draws the six cards under "What exists today, and what's planned" on `/in-development/`. Everything starts as a dashed plan; only what is real turns to full color and moves. When a planned item ships, give its drawing a color layer there and change its badge in `src/pages/products.html`. It draws with the figures in `home-scene/scene.js` and the plant and buggy in `capacity-scene/scene.js`, and uses the Anime.js copy in `start-scene/vendor/`.
- `cornerstone-scene/scene.js` draws "Cornerstone organizations" on the home page: one pour that passes through the four organizations in a 16 s loop, above four concrete stones that carry their logos. The logos are plain images on the stones and are never altered or animated by themselves. Order and verbs match the partner steps on About. It draws with the figures in `home-scene/scene.js` and the plant and buggy in `capacity-scene/scene.js`, and uses the Anime.js copy in `start-scene/vendor/` and the effects in `scene-fx/`.
- `packets/` holds the published evidence packets (PDF). Each has a record in `src/js/library-data.js`.
- `field-guide/` holds the scripts for `/field-record-guide/`, the step-by-step explainer for the Field Record app: `scene.js` (ten jobsite scenes in one landscape) and `guide.js` (the phone screens and the page). The step text lives in `src/pages/field-record-guide.html`; the screens repeat the fictional sample pour in `field-app/core/sample.js`.
- `img/` holds photographs and partner logos. `media/` holds the research graphics, and `media/film/` holds the introduction film, its captions and its cover picture. The film's details are in `src/_data/site.json`; if the film changes, give the files new names so visitors don't see the old copy, and update the script on `src/pages/film.html`.
- `cold-scene/scene.js` draws the 15-second loop beside "Help test concrete in cold weather" on the home page, with figures and colours from `home-scene/scene.js`. Snow starts only after the slab is covered, because fresh concrete is kept dry. It is an illustration: when Phase II is placed, update its caption and the section's "planned" label.
- `learn-scene/` holds the four pictures under "What we learned" on Field Research and the five small drawings under "What this supports next". They take turns with the player in `explain-scene/scene.js`. Figures and colours come from `home-scene/scene.js`. Strengths and shrinkage come from `OB` in `src/js/data.js`, and every asterisk is drawn from the first frame. In the five drawings, solid is what Phase I left and dashed is missing: change a drawing only when that evidence is in. When a record is settled, update the wording in `src/pages/field.html` and the labels in `scene.js`.
- `img/merch/` holds the pictures on `/merch/`, the "Coming soon" merch page. They are design mockups, not photographs of products, and nothing on the page can be ordered.
- `.nojekyll` tells GitHub Pages to serve the files as they are.

The Join and Speaking forms send through Web3Forms, using the access key in `src/_data/inquiry.json`. The key is an alias for the general inquiries inbox and is meant to be public. If the key is empty, or a send can't be confirmed, the forms offer an email draft instead. Contact addresses are assembled in the browser only when a visitor clicks an email button, so they never appear in the page source. The site has no server of its own.

## OpenBatch Platform (`/platform/`)

`platform/index.html` is the public build of the OpenBatch Platform, served at https://openbatch.app/platform/. It runs entirely from this repository: React 18 and React DOM (MIT), htm (Apache-2.0) and qrcode-generator (MIT) are vendored in `platform/vendor/`, and there is no build step, backend or Claude dependency. Its own routes use the hash (`/platform/#lab`, `/platform/#recon/RV-03`) and are independent of the site's own addresses.

Every figure the platform shows is read from `data/ob-ds-pe1.json`. If that file fails to load, the platform shows an error and no figures; there is no sample fallback. Drafts typed into the platform (bench trials, mix comparisons, contribution drafts) stay in the visitor's browser and are never sent anywhere.

The JSON is generated, not hand-edited:

- `src/js/data.js` (`OB`) and `src/js/library-data.js` (`OBLIB`) hold the website's records.
- `data/src/platform-records.json` holds the platform-only records: extra measurements, source and specimen details, review items, the December carbon model inputs and the history.
- `node tools/build-dataset.js` merges both, validates the references and writes `data/ob-ds-pe1.json`. `node tools/build-dataset.js --check` fails if the file is out of date. Run it after any change to the site's data or to `platform-records.json`.

Internal strategy, economics, fleet, advisor and risk modules are not part of this build and must not be added to it: anything in these files is public, whatever the page hides.

To remove the platform, delete `platform/`, `data/` and `tools/`, and the `/platform/` links in `src/` (desktop nav, mobile drawer, the homepage "Work with the Phase I data" band and the buttons on the Field Research and Research pages).

## Facts and sources (`/catalog/`)

`catalog/index.html` is a plain page of services, questions, pricing, credentials, reviews and call insights, served at https://openbatch.app/catalog/. `data/catalog.json` holds the same entries for software and AI assistants.

- Both are generated by `node tools/build-catalog.mjs`. Edit the wording in `data/src/catalog.json`, never in the output. `--check` fails if either file is out of date.
- Each entry quotes the published wording it rests on. The build fails when that wording is no longer on the site, so run it after changing the site's text and after `tools/build-dataset.js`. It reads the built pages, so run `npm run build` first.
- Test figures are written as `{measurement-id}` and read from `data/ob-ds-pe1.json` with their age and status. Withdrawn figures are refused and listed under "Figures not to use".
- A review needs the date the reviewer gave permission. A call insight needs an approval date. This repository is public, so call notes, callers' names and unapproved drafts must never be added to it.
- After checking the entries against the site, update `checked` and `recheckBy`.

## Washington map (`/map/`)

`map/index.html` is the low-carbon concrete map, served at https://openbatch.app/map/. It uses MapLibre GL JS and PMTiles (both BSD-3-Clause, vendored in `map/vendor/`) and runs entirely from this repository, with no map account, key or usage bill.

- `map/locations.csv` holds every location. Edit it in any spreadsheet: one row per place, with latitude, longitude, layer (`projects`, `cement`, `readymix`, `onsite` or `labs`), source name and source link. The map reads it directly.
- `map/basemap.pmtiles` is the base map, built from Overture Maps and OpenStreetMap data by `tools/build-basemap.py`. It covers all of Washington, with street detail for Puget Sound. The attribution shown on the map is required.
