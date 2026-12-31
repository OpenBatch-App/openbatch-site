/* The briefs behind /opennews/. OPENNEWS_FILE swaps in a private file of drafts for a preview; publishing never sets it. */
const path = require('path');
const { problems, view } = require('../../tools/opennews-lib.js');
const { projects } = require('../../tools/map-community.js');
const { chart } = require('../../tools/opennews-art.js');
module.exports = async () => {
  const file = process.env.OPENNEWS_FILE, drafts = !!file, places = projects(), list = require(file ? path.resolve(file) : './opennewsBriefs.json');
  const bad = problems(list, { drafts, places });
  if (bad.length) throw new Error(bad.join('\n'));
  const news = view(list, { drafts, places });
  for (const a of news.all) if (a.chart) a.chart = { ...a.chart, svg: await chart(a.chart) };
  return news;
};
