/* The questions behind /openvote/. OPENVOTE_FILE swaps in the made-up examples for a private preview; publishing never sets it. */
const path = require('path');
const { problems, view } = require('../../tools/openvote-lib.js');
module.exports = () => {
  const file = process.env.OPENVOTE_FILE, list = require(file ? path.resolve(file) : './openvotePolls.json');
  const bad = problems(list, { samples: !!file });
  if (bad.length) throw new Error(bad.join('\n'));
  return view(list);
};
