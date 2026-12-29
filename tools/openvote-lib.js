/* OpenVote: the rules every question record must meet, and the sums shown with a result. The build stops on a problem.
   Limits on length and choices are LinkedIn's (Poll API, learn.microsoft.com, read December 29, 2026). */
const FIELDS = ['id', 'title', 'question', 'why', 'options', 'status', 'poll', 'opens', 'closes', 'published', 'comments', 'themes', 'takeaway', 'next', 'disclosure', 'corrections', 'sample'];
const STATUS = { open: 'Open for votes', closed: 'Closed, votes being checked', published: 'Results published' };
const day = s => new Date(s).toLocaleDateString('en-US', { timeZone: 'America/Los_Angeles', month: 'long', day: 'numeric', year: 'numeric' });
const real = s => typeof s === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(Z|[+-]\d\d:\d\d)$/.test(s) && !isNaN(new Date(s));

function problems(list, { samples = false } = {}) {
  const bad = [], seen = new Set();
  for (const p of list) {
    const say = m => bad.push(`openvotePolls.json  ${p.id || 'a record'} ${m}`);
    for (const k of Object.keys(p)) if (!FIELDS.includes(k)) say(`has a field that isn't allowed: ${k}`);
    if (!/^OV-\d{4}-\d{3}$/.test(p.id || '')) say('needs an ID like OV-2027-001');
    if (seen.has(p.id)) say('repeats an ID'); seen.add(p.id);
    if (p.sample && !samples) say('is a sample and can never be published');
    if (!STATUS[p.status]) { say('needs the status open, closed or published. Drafts stay out of this public file'); continue }
    if (!p.title || !p.why) say('needs a title and why it is asked');
    if (!p.question || p.question.length > 140) say('needs a question of up to 140 characters');
    const o = Array.isArray(p.options) ? p.options : [];
    if (o.length < 2 || o.length > 4) say('needs two to four choices');
    for (const x of o) {
      if (!x.label || x.label.length > 30) say(`has a choice without a name, or longer than 30 characters: ${x.label}`);
      if (Object.keys(x).some(k => k !== 'label' && k !== 'votes')) say('has more than a name and a vote total on a choice. Never record who voted');
      if (p.status !== 'published' && x.votes != null) say('shows votes before its results are published');
      if (p.status === 'published' && !(Number.isInteger(x.votes) && x.votes >= 0)) say(`needs the exact vote total for "${x.label}"`);
    }
    if (!/^https:\/\/www\.linkedin\.com\/(feed\/update|posts)\/\S+$/.test(p.poll || '')) say('needs the address of its LinkedIn poll');
    if (!real(p.opens) || !real(p.closes) || new Date(p.closes) <= new Date(p.opens)) say('needs opening and closing times with a time zone');
    if (p.status === 'published') {
      if (!real(p.published) || new Date(p.published) < new Date(p.closes)) say('needs a publication time after it closed');
      if (!o.some(x => x.votes > 0)) say('has no votes to publish');
      if (p.comments != null && !(Number.isInteger(p.comments) && p.comments >= 0)) say('needs a whole number of comments read, or none');
      if (!p.takeaway || !p.next) say('needs what we take from it and what needs more research (next)');
      for (const c of p.corrections || []) if (!c.date || !c.what || !c.why) say('has a correction without a date, what changed or why');
    }
  }
  return bad;
}

/* what the pages show. A question past its closing time never offers a vote, whatever its record says */
function view(list, now = new Date()) {
  const all = list.map(p => {
    const status = p.status === 'open' && new Date(p.closes) <= now ? 'closed' : p.status, total = p.options.reduce((n, o) => n + (o.votes || 0), 0);
    const most = Math.max(...p.options.map(o => o.votes || 0));
    return { ...p, status, statusName: STATUS[status], url: `/openvote/${p.id.toLowerCase()}/`, opensDay: day(p.opens), closesDay: day(p.closes), publishedDay: p.published ? day(p.published) : '', total,
      options: p.options.map(o => ({ ...o, share: total ? (100 * o.votes / total).toFixed(1) : '', most: status === 'published' && o.votes === most })) };
  }).sort((a, b) => b.id.localeCompare(a.id));
  return { all, open: all.find(p => p.status === 'open') || null, past: all.filter(p => p.status !== 'open') };
}
module.exports = { problems, view, STATUS };
