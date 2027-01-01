/* The episodes behind /field-conversations/, newest first. The list is public, so an episode is added only once it is approved.
   INTERVIEWS_FILE swaps in the made-up example for a private preview; publishing never sets it. */
const path = require('path');
const NEED = ['n', 'slug', 'title', 'guest', 'role', 'about', 'summary', 'minutes', 'disclosure', 'transcript', 'published', 'approvedBy'];
module.exports = () => {
  const file = process.env.INTERVIEWS_FILE, list = require(file ? path.resolve(file) : './interviewEpisodes.json'), bad = [];
  for (const e of list) {
    for (const k of NEED) if (!e[k] || !String(e[k]).length) bad.push(`interview ${e.n || e.slug}: needs ${k}`);
    if (!file && e.sample) bad.push(`interview ${e.n}: a made-up example can't be published`);
    if (!e.sample) for (const k of ['video', 'audio', 'captions', 'poster']) if (!e[k]) bad.push(`interview ${e.n}: needs ${k}`);
  }
  if (bad.length) throw new Error(bad.join('\n'));
  return list.map(e => ({ ...e, url: `/field-conversations/${e.slug}/` })).sort((a, b) => b.n - a.n);
};
