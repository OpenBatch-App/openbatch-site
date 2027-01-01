/* The Shorts on /videos/, each with a page of its own to share (src/pages/video.njk) and the two that follow it. */
const list = require('./videos.json').find(c => c.id === 'shorts').videos;
module.exports = list.map((v, i) => ({ ...v, next: [1, 2, 3].map(n => list[(i + n) % list.length]) }));
