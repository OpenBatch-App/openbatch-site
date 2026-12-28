/* Writes into each page's HTML what the site's own scripts would draw from its records: tables, cards, research questions.
   Readers that don't run JavaScript, including many search and AI crawlers, then see the whole page.
   The same scripts run again in the browser, where they skip what is already filled in and wire up the controls. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { JSDOM, VirtualConsole } = require('jsdom');

const JS = path.join(__dirname, '..', 'src', 'js');
const creditPhotos = require('./photo-credit.js');
const files = require('../src/site-scripts.js');

module.exports = (html, url) => {
  if (html.includes('http-equiv="refresh"')) return html; /* a moved page only forwards */
  const console_ = new VirtualConsole();
  const dom = new JSDOM(html, { url: 'https://openbatch.app' + url, runScripts: 'outside-only', virtualConsole: console_, pretendToBeVisual: false });
  const { window } = dom, { document } = window;
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  window.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
  const ctx = dom.getInternalVMContext();
  for (const f of files) vm.runInContext(fs.readFileSync(path.join(JS, f), 'utf8'), ctx, { filename: f });

  /* mark this page in the menus */
  const inMenu = [...document.querySelectorAll('.links a, .nact .ddm a, .drawer a')], at = a => a.getAttribute('href');
  const best = inMenu.map(at).filter(h => h === url || (h !== '/' && url.startsWith(h))).sort((x, y) => y.length - x.length)[0];
  for (const a of inMenu) if (at(a) === best) a.setAttribute('aria-current', 'page');
  /* and the menu heading it sits under */
  for (const d of document.querySelectorAll('.links .dd')) if (d.querySelector('.ddm [aria-current]') && !d.firstElementChild.hasAttribute('aria-current')) d.firstElementChild.setAttribute('aria-current', 'true');
  /* keep the last few words of an intro together, so its last line is never one stray word */
  for (const p of document.querySelectorAll('main .lede')) {
    const end = p.lastChild, text = end?.nodeType === 3 && end.data.trim();
    if (!text) continue;
    const all = text.split(/\s+/), tail = [];
    while (all.length && tail.join(' ').length < 22) tail.unshift(all.pop());
    if (!all.length || tail.join(' ').length > 32) continue;
    const keep = document.createElement('span');
    keep.className = 'keep'; keep.textContent = tail.join(' ');
    end.data = (/^\s/.test(end.data) ? ' ' : '') + all.join(' ') + ' '; p.append(keep);
  }
  creditPhotos(document);
  document.documentElement.removeAttribute('style');
  document.documentElement.dataset.built = '';
  const out = dom.serialize();
  window.close();
  return out;
};
