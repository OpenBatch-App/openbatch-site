/* Builds openbatch.app: one HTML file per page, from src/, into _site/. See README.md. */
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const prerender = require('./tools/prerender.js');
const siteMenu = require('./tools/site-menu.js');
const sectionRow = require('./tools/section-row.js');

/* folders and files served exactly as they are in the repository */
const AS_IS = ['CNAME', '.nojekyll', 'favicon.ico', 'favicon.svg', 'apple-touch-icon.png', 'icon-512.png', 'data', 'epd-scene', 'scene-kit', 'img', 'media', 'catalog', 'map', 'material-lab', 'platform', 'field-app', 'packets', 'people-scene',
  'assist-scene', 'binder-lab', 'binder-scene', 'capacity-scene', 'carbonlab', 'cold-scene', 'cornerstone-scene', 'epd-assist', 'explain-scene', 'field-guide', 'field-voice', 'glasses-scene', 'grant-scene', 'home-scene', 'learn-scene', 'merch-zoom', 'onboarding', 'opening', 'products-3d',
  'questions-scene', 'openterms', 'opencalendar', 'film-theater', 'research-scene', 'results-scene', 'road-scene', 'route-scene', 'scene-fx', 'scm-lens', 'scm-scene', 'scm-story', 'site-reach', 'site-scene', 'site-search', 'stages-scene', 'start-scene', 'status-scene', 'talk-scene', 'trial-scene', 'widget-scene', 'yard', 'field-photos', 'footer-menu'];

module.exports = config => {
  for (const f of AS_IS) config.addPassthroughCopy({ [f]: f });
  config.addPassthroughCopy({ 'src/css/site.css': 'assets/site.css', 'src/js/scorecard.js': 'assets/scorecard.js' });
  config.addWatchTarget('src/js');
  config.addFilter('sectionRow', url => sectionRow(url));
  config.addFilter('clock', s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);
  config.addTransform('prerender', function (html) {
    return (this.page.outputPath || '').endsWith('.html') ? prerender(html, this.page.url) : html;
  });
  /* The map's script and data get an address that changes with their contents, so a browser never runs a saved old one with the new page. */
  config.on('eleventy.after', ({ dir }) => {
    const page = `${dir.output}/map/index.html`, hash = createHash('sha256');
    for (const f of ['map.js', 'locations.csv', 'directory.csv', 'reference.csv', 'basemap.pmtiles']) hash.update(fs.readFileSync(`map/${f}`));
    const html = fs.readFileSync('map/index.html', 'utf8'), tag = '<script src="map.js">';
    if (!html.includes(tag)) throw new Error('map/index.html no longer loads map.js the way the version stamp expects');
    fs.writeFileSync(page, html.replace(tag, `<script src="map.js?v=${hash.digest('hex').slice(0, 10)}">`));
    /* pages with a layout of their own still get the site's menu */
    for (const app of ['map', 'platform', 'catalog']) siteMenu(`${dir.output}/${app}/index.html`, `/${app}/`);
  });
  /* the practice copy of OpenTerms is built apart, so sample definitions never reach _site */
  return { dir: { input: 'src', output: process.env.OPENTERMS_PRACTICE ? 'openterms-engine/.local/site' : '_site' }, templateFormats: ['html', 'njk', '11ty.js'] };
};
