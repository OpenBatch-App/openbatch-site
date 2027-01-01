/* Short fingerprints, so browsers fetch a stylesheet or script again only when it changed, and the year the site was built (for the footer). */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const SRC = path.join(__dirname, '..');
const hash = files => { const h = crypto.createHash('sha256'); files.forEach(f => h.update(fs.readFileSync(path.join(SRC, f)))); return h.digest('hex').slice(0, 10) };
module.exports = () => ({ css: hash(['css/site.css']), js: hash(require('../site-scripts.js').map(f => 'js/' + f)), scorecard: hash(['js/scorecard.js']), define: hash(['../openterms/define.js']), share: hash(['../share-kit/share.js', '../share-kit/share.css']), year: new Date().getFullYear() });
