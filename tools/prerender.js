/* Writes into each page's HTML what the site's own scripts would draw from its records: tables, cards, research questions.
   Readers that don't run JavaScript, including many search and AI crawlers, then see the whole page.
   The same scripts run again in the browser, where they skip what is already filled in and wire up the controls. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { JSDOM, VirtualConsole } = require('jsdom');

const JS = path.join(__dirname, '..', 'src', 'js');
const files = require('../src/site-scripts.js');
const RESEARCH = ['/research/'];

module.exports = (html, url) => {
  const console_ = new VirtualConsole();
  const dom = new JSDOM(html, { url: 'https://openbatch.app' + url, runScripts: 'outside-only', virtualConsole: console_, pretendToBeVisual: false });
  const { window } = dom, { document } = window;
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  window.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
  const ctx = dom.getInternalVMContext();
  for (const f of files) vm.runInContext(fs.readFileSync(path.join(JS, f), 'utf8'), ctx, { filename: f });

  /* mark this page in the menus */
  for (const a of document.querySelectorAll('.links a, .drawer a')) {
    const h = a.getAttribute('href');
    if (h === url || (RESEARCH.includes(h) && url.startsWith(h) && a.closest('.links')) || (h !== '/' && h !== '/research/' && url.startsWith(h) && a.closest('.drawer'))) a.setAttribute('aria-current', 'page');
  }
  /* and the menu heading it sits under */
  for (const d of document.querySelectorAll('.links .dd')) if (d.querySelector('.ddm [aria-current]') && !d.firstElementChild.hasAttribute('aria-current')) d.firstElementChild.setAttribute('aria-current', 'true');
  document.documentElement.removeAttribute('style');
  document.documentElement.dataset.built = '';
  const out = dom.serialize();
  window.close();
  return out;
};
