/* Builds openbatch.app: one HTML file per page, from src/, into _site/. See README.md. */
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const prerender = require('./tools/prerender.js');
const siteMenu = require('./tools/site-menu.js');
const sectionRow = require('./tools/section-row.js');
const { shareAll } = require('./tools/opennews-art.js');
const { onMap } = require('./tools/opennews-lib.js');
const { shareCard, drawCards } = require('./tools/share-cards.js');
const { links: shareLinks, ICONS } = require('./share-kit/share.js');
const { linkTerms, markPage } = require('./tools/term-links.js');
const inquiry = require('./src/_data/inquiry.json');
const pageTerms = require('./src/_data/pageTerms.json');

/* folders and files served exactly as they are in the repository */
const AS_IS = ['CNAME', '.nojekyll', 'favicon.ico', 'favicon.svg', 'apple-touch-icon.png', 'icon-512.png', 'data', 'epd-scene', 'scene-kit', 'img', 'media', 'catalog', 'map', 'material-lab', 'platform', 'presentations', 'field-app', 'packets', 'people-scene',
  'assist-scene', 'binder-lab', 'binder-scene', 'capacity-scene', 'carbonlab', 'cold-scene', 'cornerstone-scene', 'epd-assist', 'explain-scene', 'field-guide', 'field-voice', 'glasses-scene', 'grant-scene', 'home-scene', 'journey-scene', 'learn-scene', 'merch-models', 'merch-zoom', 'mission-art', 'onboarding', 'open-specs', 'opening', 'products-3d',
  'questions-scene', 'openterms', 'openvote', 'opennews', 'next-art', 'check-art', 'opencalendar', 'film-theater', 'research-scene', 'results-scene', 'review-scene', 'road-scene', 'route-scene', 'scene-fx', 'share-kit', 'scm-lens', 'scm-scene', 'scm-story', 'site-reach', 'site-scene', 'site-search', 'stages-scene', 'start-scene', 'status-scene', 'talk-scene', 'trial-scene', 'widget-scene', 'widget-kit', 'page-parts', 'pour-count', 'joint-plan', 'ticket-water', 'surface-watch', 'break-check', 'yield-check', 'waste-watch', 'trial-ready', 'mix-compare', 'dose-convert', 'workability-track', 'cold-watch', 'pour-pulse', 'carbon-budget', 'spec-lens', 'slope-check', 'test-clock', 'maturity-track', 'binder-balance', 'mix-cost', 'who-art', 'why-scene', 'yard', 'field-photos', 'footer-menu', 'shorts-phone'];

module.exports = config => {
  for (const f of AS_IS) config.addPassthroughCopy({ [f]: f });
  config.addPassthroughCopy({ 'src/css/site.css': 'assets/site.css', 'src/js/scorecard.js': 'assets/scorecard.js', 'src/js/form.js': 'assets/form.js' });
  config.addWatchTarget('src/js');
  /* the haul-distance chart as it stands before anyone moves the slider, so the page has it without JavaScript */
  config.addShortcode('haulChart', () => require('./why-scene/haul.js').chart({ w: 800, h: 448, miles: 15 }).svg);
  /* the steps of Architecture 2030's embodied carbon challenge on /open-specs/, drawn to scale */
  config.addAsyncShortcode('goalChart', () => require('./tools/goal-chart.js')());
  /* the small sample pictures on /widgets/, drawn from each widget's own sums */
  config.addShortcode('widgetPicture', id => require('./widget-kit/samples.js')(id));
  config.addFilter('specWord', n => ({ 10: 'Ten', 11: 'Eleven', 12: 'Twelve', 13: 'Thirteen', 14: 'Fourteen' })[n] || String(n));
  config.addFilter('sectionRow', url => sectionRow(url));
  config.addFilter('shareCard', shareCard);
  config.addFilter('shareLinks', (url, title, text) => shareLinks({ url, title, text }));
  config.addFilter('shareIcon', name => ICONS[name]);
  /* OpenTerms on other pages: a brief's text with its terms marked, the definitions it carries, and a description under 165 characters */
  config.addFilter('linkTerms', linkTerms);
  config.addFilter('termPack', terms => require('./src/_data/termRefs.js').pack(terms.map(t => t.slug)));
  config.addFilter('termLine', s => s.length <= 160 ? s : s.slice(0, 159).replace(/\s+\S*$/, '') + '…');
  config.addFilter('clock', s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);
  config.addTransform('prerender', function (html) {
    return (this.page.outputPath || '').endsWith('.html') ? prerender(html, this.page.url) : html;
  });
  /* marks the words listed for this page in pageTerms.json and adds their definitions */
  config.addTransform('pageTerms', function (html) {
    const mine = pageTerms[this.page.url]; if (!mine || !(this.page.outputPath || '').endsWith('.html')) return html;
    const { pack } = require('./src/_data/termRefs.js'), v = createHash('sha256').update(fs.readFileSync('openterms/define.js')).digest('hex').slice(0, 10);
    return markPage(html, mine.terms, this.page.url).replace(/<\/body>/, () => `<script type="application/json" id="otTerms">${pack(Object.keys(mine.terms))}</script>\n<script src="/openterms/define.js?v=${v}" defer></script>\n</body>`);
  });
  /* The map's script and data get an address that changes with their contents, so a browser never runs a saved old one with the new page. */
  config.on('eleventy.after', async ({ dir }) => {
    const page = `${dir.output}/map/index.html`, hash = createHash('sha256');
    for (const f of ['map.js', 'community.js', 'hiring.js', 'careers.csv', 'towns.json', 'locations.csv', 'directory.csv', 'reference.csv', 'community.csv', 'basemap.pmtiles']) hash.update(fs.readFileSync(`map/${f}`));
    for (const f of fs.readdirSync('map/aerial').sort()) hash.update(fs.readFileSync(`map/aerial/${f}`));
    hash.update(fs.readFileSync('src/js/form.js'));
    /* the OpenNews briefs about each project, so the map can link to them */
    const news = JSON.stringify(onMap((await require('./src/_data/opennews.js')()).all));
    fs.writeFileSync(`${dir.output}/map/news.json`, news);
    hash.update(news);
    let html = fs.readFileSync('map/index.html', 'utf8');
    const v = hash.digest('hex').slice(0, 10), swap = (tag, to) => { if (!html.includes(tag)) throw new Error(`map/index.html no longer has ${tag}, which the build fills in`); html = html.replace(tag, to) };
    for (const f of ['/assets/form.js', 'community.js', 'hiring.js', 'map.js']) swap(`<script src="${f}">`, `<script src="${f}?v=${v}">`);
    /* the map's forms use the same delivery service as the site's; with no key there, they build an email draft */
    swap(' data-inquiry>', inquiry.key ? ` data-key="${inquiry.key}" action="${inquiry.endpoint}">` : '>');
    fs.writeFileSync(page, html);
    /* pages with a layout of their own still get the site's menu */
    for (const app of ['map', 'platform', 'catalog']) siteMenu(`${dir.output}/${app}/index.html`, `/${app}/`);
    /* the picture shown when any page but a news brief is shared, now that every page has asked for its own */
    if (dir.output === '_site' || dir.output === './_site') await drawCards(dir.output);
  });
  /* The presentation gets the same treatment, so nobody opens a saved old PDF, or new slides with old styles. */
  config.on('eleventy.after', ({ dir }) => {
    const deck = 'presentations/why-on-site/', pdf = 'OpenBatch-Why-On-Site.pdf', v = f => createHash('sha256').update(fs.readFileSync(deck + f)).digest('hex').slice(0, 10);
    const swap = (page, files) => { const file = `${dir.output}/${page}`; if (!fs.existsSync(file)) return; let html = fs.readFileSync(file, 'utf8'); for (const f of files) { if (!html.includes(`${f}"`)) throw new Error(`${page} no longer links to ${f}`); html = html.replaceAll(`${f}"`, `${f}?v=${v(f)}"`) } fs.writeFileSync(file, html) };
    swap(`${deck}index.html`, ['deck.css', 'deck.js', pdf]);
    for (const page of ['why-openbatch', 'speaking']) swap(`${page}/index.html`, [pdf]);
  });
  /* the picture shown when a news brief is shared */
  config.on('eleventy.after', async ({ dir }) => { if (dir.output === '_site' || dir.output === './_site') await shareAll((await require('./src/_data/opennews.js')()).all, `${dir.output}/opennews/share`) });
  /* the practice copy of OpenTerms is built apart, so sample definitions never reach _site */
  return { dir: { input: 'src', output: process.env.OPENTERMS_PRACTICE ? 'openterms-engine/.local/site' : '_site' }, templateFormats: ['html', 'njk', '11ty.js'] };
};
