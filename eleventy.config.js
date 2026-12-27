/* Builds openbatch.app: one HTML file per page, from src/, into _site/. See README.md. */
const prerender = require('./tools/prerender.js');

/* folders and files served exactly as they are in the repository */
const AS_IS = ['CNAME', '.nojekyll', 'favicon.ico', 'favicon.svg', 'apple-touch-icon.png', 'icon-512.png', 'data', 'img', 'media', 'catalog', 'map', 'platform', 'field-app', 'packets',
  'capacity-scene', 'cold-scene', 'cornerstone-scene', 'explain-scene', 'field-guide', 'glasses-scene', 'home-scene', 'learn-scene', 'merch-zoom', 'opening', 'products-3d',
  'questions-scene', 'openterms', 'opencalendar', 'film-theater', 'results-scene', 'route-scene', 'scene-fx', 'site-scene', 'stages-scene', 'start-scene', 'status-scene', 'talk-scene', 'field-photos'];

module.exports = config => {
  for (const f of AS_IS) config.addPassthroughCopy({ [f]: f });
  config.addPassthroughCopy({ 'src/css/site.css': 'assets/site.css', 'src/js/scorecard.js': 'assets/scorecard.js' });
  config.addWatchTarget('src/js');
  config.addFilter('clock', s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);
  config.addTransform('prerender', function (html) {
    return (this.page.outputPath || '').endsWith('.html') ? prerender(html, this.page.url) : html;
  });
  return { dir: { input: 'src', output: '_site' }, templateFormats: ['html', 'njk', '11ty.js'] };
};
