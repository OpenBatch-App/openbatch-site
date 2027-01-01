/* What a page holds, shown beside it in the site search: a project result, an open question, a plan, a profile from published
   research, or an outside source. Research pages take theirs from the same records the pages show. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const JS = path.join(__dirname, '..', 'js');

const PAGES = {
  '/field/': 'Project results · Phase I, some under review', '/field/data/': 'Project results · Phase I, some under review', '/roadways/': 'Field projects', '/constructability/': 'Method', '/field-record-guide/': 'Guide',
  '/carbonlab/': 'Research guide and calculator', '/research/': 'Research', '/research/library/': 'Research', '/research/questions/': 'Research', '/research/programs/': 'Research', '/research/opportunities/': 'Research', '/research/publications/': 'Research',
  '/research/binders/': 'Material profiles', '/open-scm/': 'Material profiles', '/open-materials/': 'Materials and technology', '/products/': 'Technology', '/in-development/': 'In development',
  '/openvote/': 'Industry questions', '/opennews/': 'News', '/tools/': 'Tools', '/widgets/': 'Tools', '/site-reach/': 'Tool', '/pour-count/': 'Tool', '/joint-plan/': 'Tool', '/ticket-water/': 'Tool', '/surface-watch/': 'Tool', '/break-check/': 'Tool', '/yield-check/': 'Tool', '/waste-watch/': 'Tool', '/trial-ready/': 'Tool', '/mix-compare/': 'Tool', '/dose-convert/': 'Tool', '/workability-track/': 'Tool', '/cold-watch/': 'Tool', '/pour-pulse/': 'Tool', '/carbon-budget/': 'Tool', '/spec-lens/': 'Tool', '/slope-check/': 'Tool', '/test-clock/': 'Tool', '/maturity-track/': 'Tool', '/binder-balance/': 'Tool', '/mix-cost/': 'Tool', '/terms/': 'Tool', '/calendar/': 'Tool', '/calendar/past/': 'Tool', '/epd-assist/': 'Tool · sample EPDs', '/open-specs/': 'Tool · draft wording', '/washington-public-projects/': 'Guide',
  '/onboarding/': 'Course for new hires · coming soon', '/onboarding/words/': 'Course for new hires', '/onboarding/employers/': 'Employer resources', '/onboarding/record/': 'Course for new hires', '/speaking/': 'Talks', '/field-conversations/': 'Interviews', '/videos/': 'Video', '/film/': 'Video', '/get-involved/': 'Get involved', '/open-grants/': 'Get involved', '/start/': 'Get involved'
};
const LIBRARY = { Results: 'Project record', Plan: 'Plan', Reference: 'Outside source', Visual: 'Graphic', Editorial: 'Article' };
const STATUS = { planned: 'planned', review: 'in review', hold: 'not public yet' };

module.exports = async () => {
  const ctx = vm.createContext({ window: {} });
  for (const f of ['data.js', 'library-data.js']) vm.runInContext(fs.readFileSync(path.join(JS, f), 'utf8'), ctx, { filename: f });
  const R = vm.runInContext('OB', ctx).research, kinds = { ...PAGES };
  const data = f => { const d = require(f); return typeof d === 'function' ? d() : d };
  for (const q of R.questions) kinds[`/research/questions/${q.id}/`] = `Open question · ${R.stages[q.stage].toLowerCase()}`;
  for (const p of R.programs) kinds[`/research/programs/${p.id}/`] = 'Research program · proposed';
  for (const o of R.opportunities) kinds[`/research/opportunities/${o.id}/`] = 'Proposed study · no results';
  for (const b of data('./binders.js').pages) kinds[`/research/binders/${b.id}/`] = 'Material profile · published research';
  for (const m of data('./scm.js')) kinds[`/open-scm/${m.id}/`] = 'Material profile · published research';
  const course = data('./onboarding.js');
  for (const l of course.lessons) kinds[l.url] = `Lesson ${l.n} of ${course.count}`;
  for (const r of ctx.window.OBLIB) {
    const what = r.ev === 'epd' ? 'Supplier EPD' : LIBRARY[r.kind] || r.kind, state = r.ev === 'epd' ? 'one cement product, not a whole mix' : STATUS[r.st];
    kinds[`/research/library/${r.id}/`] = state ? `${what} · ${state}` : what;
  }
  for (const v of data('./shorts.js')) kinds[`/videos/${v.id}/`] = 'Video';
  for (const p of data('./openvote.js').all) kinds[p.url] = `Industry question · ${p.statusName.toLowerCase()}`;
  for (const a of (await data('./opennews.js')).all) kinds[a.url] = `News brief · ${a.day}`;
  /* the Point Edwards binder rests on this project's own placement */
  kinds['/research/binders/sulfated-slag/'] = 'Material profile · placed at Point Edwards';
  return kinds;
};
