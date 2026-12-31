/* The wording list and the choices on /open-specs/, from the same files the page's own tools use. */
const { RULES, SOURCES } = require('../../open-specs/rules.js');
const { OPTIONS } = require('../../open-specs/draft.js');
module.exports = { rules: RULES.filter(r => r.shown), sources: Object.values(SOURCES), options: OPTIONS };
