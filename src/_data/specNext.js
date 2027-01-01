/* The three cards that end /open-specs/. The scenes are still pictures made with Nano Banana 3 (Google, through ElevenLabs), in open-specs/pictures/, with no words in them.
   The words are real text laid over them in units of 480 by 270, like specPictures.js, and follow the thing they are written on: round a jar, or along a sign seen from one side.
   Facts come from the pages the cards open: binders.js, epd-assist.html and washington-public-projects.html. Change them together. */
const binders = require('./binders.js');
const D = '#123B32', MUT = '#52635D', OK = '#1F7A4D', RED = '#B4430F', mid = 'text-anchor="middle"', b = 'font-weight="700"';
const t = (x, y, s, o = '') => `<text x="${x}" y="${y}" ${o}>${s}</text>`, ln = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
/* a line of writing bent the way the jar's label bends */
const round = (id, x, y, s) => `<path id="${id}" d="M${x - 46} ${y - 3.5}Q${x} ${y + 3.5} ${x + 46} ${y - 3.5}" fill="none"/><text ${mid} ${b} font-size="18" fill="${D}"><textPath href="#${id}" startOffset="50%">${s}</textPath></text>`;
const jar = (i, x, one, two) => round(`nx${i}a`, x, 139, one) + round(`nx${i}b`, x, 161, two);
const yes = (x, y) => `<circle cx="${x}" cy="${y}" r="8.5" fill="${OK}"/>` + ln(`M${x - 4} ${y + .4}l2.9 3.200l5.4 -6.5`, '#fff', 2.2);
const epd = (x, name, v) => t(x + 11, 92, name, `${b} font-size="18" fill="${D}"`) + ln(`M${x + 11} 102h105`, '#DDD5C0', 1.5) + yes(x + 19, 121) + t(x + 34, 127, '4,000 psi') + yes(x + 19, 151) + t(x + 34, 157, 'A1 to A3')
  + `<rect x="${x + 5}" y="171" width="117" height="31" rx="6" fill="#F9E3D5"/>` + ln(`M${x + 15} 182.500l8 8m0 -8l-8 8`, RED, 2.8) + t(x + 34, 192.5, v, `${b} fill="${RED}"`);
/* the sign is seen from its left: its top edge climbs to the right and its foot is nearly level */
const sign = (y, slope, s, o) => `<text transform="matrix(1 ${slope} 0 1 358 ${y})" ${mid} ${o}>${s}</text>`;

module.exports = [
  { img: 'next-binders', title: 'Learn about a newer binder', text: 'What’s in it, which standard it falls under and what has been tried so far.', note: `${binders.items.length} binder profiles`, url: '/research/binders/', link: 'Open OpenBinder',
    art: jar(0, 80, 'Slag', 'cement') + jar(1, 211.5, 'Calcined', 'clay') + jar(2, 342.5, 'Volcanic', 'ash') },
  { img: 'next-epds', title: 'Check a supplier’s EPD', text: 'See what to look for, and whether two of them can be compared.', note: 'What you type stays in your browser', url: '/epd-assist/', link: 'Open EPD Assist',
    art: epd(81, 'First EPD', 'Version 3') + epd(269, 'Second EPD', 'Version 2') },
  { img: 'next-state', mark: 1, title: 'Working for the State of Washington?', text: 'State law asks for performance-based concrete specifications where practicable.', note: 'Reporting widens July 1, 2027', url: '/washington-public-projects/', link: 'Read about the rules',
    art: sign(101, -.075, 'Buy Clean', `${b} font-size="23" fill="${D}"`) + sign(127, -.05, 'Buy Fair', `${b} font-size="23" fill="${D}"`) + sign(152, -.022, 'In effect', `fill="${MUT}"`) + sign(173, 0, 'July 1, 2025', `fill="${MUT}"`) }
];
