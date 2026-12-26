/* Reads the site's own data files, so research pages are made from the same records the pages show. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const JS = path.join(__dirname, '..', 'js');

module.exports = () => {
  const ctx = vm.createContext({ window: {} });
  for (const f of ['data.js', 'library-data.js']) vm.runInContext(fs.readFileSync(path.join(JS, f), 'utf8'), ctx, { filename: f });
  const OB = vm.runInContext('OB', ctx), R = OB.research, lib = ctx.window.OBLIB, avail = ctx.window.OBavail;
  const short = t => { t = t.replace(/\s+/g, ' ').trim(); return t.length <= 158 ? t : t.slice(0, 157).replace(/\s+\S*$/, '').replace(/[,;:.]$/, '') + '…' };
  /* a figure under review carries an asterisk on the page; a description has no room for the note, so it uses other text */
  const plain = (...texts) => short(texts.find(t => t && !t.includes('*') && !t.includes('{')) || '');

  const pages = [
    ...R.programs.map(p => ({ path: `programs/${p.id}`, title: `${p.title}: Research Program`, description: plain(p.intro), image: '/img/pe-screeding.jpg' })),
    ...R.questions.map(q => ({ path: `questions/${q.id}`, title: q.title, description: plain(q.answer, q.why) })),
    ...R.binders.map(b => ({ path: `binders/${b.id}`, title: `${b.title}: Binder Profile`, description: plain('Identity, chemistry, reported strength by actual age, limitations and open questions for the sulfated slag cement placed at Point Edwards Place.') })),
    ...R.opportunities.map(o => ({ path: `opportunities/${o.id}`, title: o.title, description: plain('Proposed study: ' + o.question) }))
  ];
  /* every record keeps its page, but only those a reader can open or view go to search engines */
  const library = lib.map(r => ({
    id: r.id, title: r.t, description: plain(r.ab, r.vis && ctx.window.OBcaption(r.vis)),
    listed: ['dl', 'view'].includes(avail(r)[0]),
    image: r.vis ? ctx.window.OBfile(r.vis) : undefined
  }));
  return { pages, library };
};
