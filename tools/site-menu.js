/* Puts the site's main tabs on the pages that have their own layout: OpenMap, the Platform, and Facts and sources.
   Each of those pages holds a marker, <!--site-menu--> in a dark header or <!--site-menu-bar--> for a whole bar. */
const fs = require('node:fs');
const menu = require('../src/_data/menu.json');
const sectionRow = require('./section-row.js');
const esc = s => s.replace(/&/g, '&amp;');
const CSS = `<style>nav.sm{display:flex;flex-wrap:nowrap;gap:2px;margin-left:auto;padding:0;font-size:15px}nav.sm a,.smm a{display:block;padding:9px 11px;border-radius:999px;color:#DDE6E2;text-decoration:none;white-space:nowrap}nav.sm a:hover,.smm a:hover{color:#BDEB73}nav.sm a[aria-current]{background:rgba(255,255,255,.1);color:#fff}.smm{display:none;position:relative;margin-left:auto;font-size:16px}.smm summary{padding:9px 14px;border:1px solid #4B7068;border-radius:999px;color:#fff;font-weight:600;cursor:pointer;list-style:none}.smm summary::-webkit-details-marker{display:none}.smm div{position:absolute;right:0;top:calc(100% + 8px);z-index:90;min-width:220px;padding:8px;border-radius:14px;background:#103029;box-shadow:0 24px 48px -16px rgba(0,0,0,.55)}.smm a[aria-current]{color:#BDEB73}.smb{display:flex;align-items:center;gap:20px;padding:8px 20px;background:#123B32}.smb>a img{display:block;width:140px;height:auto}.smb :focus-visible,nav.sm :focus-visible,.smm :focus-visible{outline:2px solid #BDEB73;outline-offset:2px}@media(max-width:940px){nav.sm{display:none}.smm{display:block}}.smk{position:fixed;left:-999px;top:8px;z-index:9999;padding:10px 16px;border-radius:6px;background:#BDEB73;color:#182523;font-weight:700}.smk:focus{left:8px}/* the section's row of pills */.smr{background:#123B32;border-top:1px solid rgba(255,255,255,.08);min-width:0}.smr .in{display:flex;gap:4px;max-width:none;margin:0;padding:8px 20px;overflow-x:auto;scrollbar-width:none}.smr a{flex:none;display:inline-flex;align-items:center;min-height:44px;padding:0 14px;border-radius:999px;color:#DDE6E2;font:600 14.5px/1.3 "Noto Sans",Arial,sans-serif;text-decoration:none}.smr a:hover{color:#fff;background:rgba(255,255,255,.07)}.smr a[aria-current]{color:#182523;background:#BDEB73}.smr :focus-visible{outline:2px solid #BDEB73;outline-offset:-2px}header:has(>.smr){flex-wrap:wrap;padding-bottom:0}div>.smr>.in{padding-inline:0}header>.smr{flex:1 0 100%;margin-inline:-20px;max-width:100vw}@media print{.smk,.smb,nav.sm,.smm,.smr{display:none!important}}</style>`;
module.exports = (file, url) => {
  const html = fs.readFileSync(file, 'utf8');
  const links = menu.filter(m => !m.action).map(m => `<a href="${m.url}"${m.links.some(l => l[1].split('#')[0] === url) ? ' aria-current="true"' : ''}>${esc(m.name)}</a>`).join('');
  const nav = `${CSS}<nav class="sm" aria-label="Main">${links}</nav><details class="smm"><summary>Menu</summary><div><a href="/">Home</a>${links}<a href="/get-involved/">Get Involved</a></div></details>`;
  const out = html.replace('<!--site-menu-bar-->', `<div class="smb"><a href="/" aria-label="OpenBatch home"><img src="/map/logo.svg" width="140" alt="OpenBatch"></a>${nav}</div>`).replace('<!--site-menu-->', nav);
  const row = sectionRow(url, 'smr') + '<script>{const r=document.querySelector(".smr .in"),a=r.querySelector("[aria-current]");r.scrollLeft=a.offsetLeft-(r.clientWidth-a.offsetWidth)/2}</script>';
  if (!html.includes('<!--site-row-->')) throw new Error(`${file} has no place for the section row`);
  if (out === html) throw new Error(`${file} has no place for the site menu`);
  /* the first stop for the Tab key, as on every other page */
  const main = out.match(/<main[^>]* id="([^"]+)"/)?.[1];
  if (!main) throw new Error(`${file} needs a <main> with an id for the skip link`);
  fs.writeFileSync(file, out.replace('<!--site-row-->', row).replace('<body>', `<body>\n<a class="smk" href="#${main}">Skip to content</a>`));
};
