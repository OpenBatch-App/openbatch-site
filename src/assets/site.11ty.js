const fs = require('fs');
const path = require('path');
module.exports = {
  data: { permalink: '/assets/site.js', eleventyExcludeFromCollections: true },
  render: () => require('../site-scripts.js').map(f => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8')).join('\n')
};
