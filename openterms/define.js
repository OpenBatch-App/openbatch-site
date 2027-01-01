/* OpenTerms on other pages: a short definition beside the word, without leaving the page. Words are marked by the build or a page's own
   script as [data-term]; the definitions come with the page in #otTerms, so looking one up sends nothing anywhere.
   A mouse resting on a word shows its card. A click, a tap or Enter keeps it open and moves into it. Escape, Close or a press elsewhere
   puts it away. On a phone it is a sheet at the foot of the screen. Without this script each marked word is a plain link to its page. */
(() => {
  const data = document.getElementById('otTerms'); if (!data || window.OTterms) return;
  const { terms, rules = {} } = JSON.parse(data.textContent), away = data.hasAttribute('data-new-tab');
  const el = (tag, cls, t) => { const e = document.createElement(tag); if (cls) e.className = cls; if (t != null) e.textContent = t; return e; };
  const phone = matchMedia('(max-width:560px)');
  let card, from = null, kept = false, wait = 0;
  const ready = b => { if (b.dataset.otReady || !terms[b.dataset.term]) return b; b.dataset.otReady = 1; if (b.tagName === 'A') b.setAttribute('role', 'button'); b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-expanded', 'false'); return b; };
  const close = back => { clearTimeout(wait); if (!from) return; const b = from; from = null; kept = false; card.hidden = true; b.setAttribute('aria-expanded', 'false'); if (back && b.isConnected) b.focus({ preventScroll: true }); };
  const place = () => {
    card.style.left = card.style.top = ''; if (phone.matches) return;
    /* the word may wrap, so the card sits by its first line; above it when there is no room below */
    const r = from.getClientRects()[0] || from.getBoundingClientRect(), w = card.offsetWidth, h = card.offsetHeight, wide = document.documentElement.clientWidth;
    const below = from.getBoundingClientRect().bottom + 10, top = below + h > innerHeight - 8 && r.top - h - 10 > 8 ? r.top - h - 10 : below;
    card.style.left = `${Math.max(12, Math.min(r.left - 14, wide - w - 12)) + scrollX}px`; card.style.top = `${top + scrollY}px`;
  };
  const build = () => {
    card = el('div', 'otd-card'); card.id = 'otdCard'; card.hidden = true; card.tabIndex = -1; card.setAttribute('role', 'dialog'); card.setAttribute('aria-labelledby', 'otdT');
    card.addEventListener('pointerenter', () => clearTimeout(wait)); card.addEventListener('pointerleave', later);
    card.addEventListener('click', e => { if (e.target.closest('.otd-x')) close(true); else if (e.target.closest('[data-share]')) kept = true; });
    /* Tab past either end goes back to the word, so the keyboard never gets lost at the foot of the page */
    card.addEventListener('keydown', e => { if (e.key !== 'Tab') return; const all = [...card.querySelectorAll('a,button')], end = e.shiftKey ? all[0] : all.at(-1); if (document.activeElement === end || (e.shiftKey && document.activeElement === card)) { e.preventDefault(); close(true); } });
    document.body.append(card);
  };
  const show = (b, keep) => {
    const t = terms[b.dataset.term]; if (!t) return; clearTimeout(wait);
    if (from !== b) {
      close(); if (!card) build(); from = b;
      const head = el('p', 'otd-h'), name = el('b', '', t.term), more = el('a', '', 'Read more'), share = el('button', '', 'Share'), x = el('button', 'otd-x', 'Close'), acts = el('p', 'otd-a'); name.id = 'otdT'; head.append(name);
      for (const s of t.from || []) head.append(' ', el('i', 'ot-m src', s)); if (t.mark) head.append(' ', el('i', `ot-m ${t.mark}`, t.markName));
      /* a word only an onboarding lesson explains has no page of its own */
      if (t.url) more.href = t.url; if (away) { more.target = '_blank'; more.rel = 'noopener'; more.append(el('span', 'vh', ' (opens in a new tab)')); }
      more.setAttribute('aria-label', `Read more about ${t.term}${away ? ' (opens in a new tab)' : ''}`);
      share.type = x.type = 'button'; if (t.url) Object.assign(share.dataset, { share: '', url: new URL(t.url, location.origin).href, title: t.term, text: t.text, image: t.image, full: '' }); share.setAttribute('aria-haspopup', 'dialog');
      acts.append(...(t.url ? [more, share] : []), x); card.replaceChildren(head, ...(t.also ? [el('p', 'otd-w', `Also: ${t.also}`)] : []), el('p', 'otd-d', t.def), acts);
      card.hidden = false; b.setAttribute('aria-expanded', 'true'); place();
    }
    if (keep) { kept = true; card.focus({ preventScroll: true }); }
  };
  const later = () => { if (kept) return; clearTimeout(wait); wait = setTimeout(() => close(), 260); };
  const word = e => e.target.closest?.('[data-term]');
  document.addEventListener('pointerover', e => { const b = word(e); if (!b || e.pointerType !== 'mouse' || kept || phone.matches) return; clearTimeout(wait); if (b !== from) wait = setTimeout(() => show(b), 180); });
  document.addEventListener('pointerout', e => { if (word(e) && e.pointerType === 'mouse') later(); });
  document.addEventListener('click', e => { const b = word(e); if (!b || !terms[b.dataset.term] || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); if (from === b && kept) close(true); else show(b, true); });
  document.addEventListener('pointerdown', e => { if (from && !card.contains(e.target) && !word(e) && !e.target.closest?.('dialog')) close(); });
  document.addEventListener('keydown', e => {
    if (document.querySelector('dialog[open]')) return; /* the share panel closes first */
    if (e.key === 'Escape' && from) { e.preventDefault(); close(kept); }
    const b = word(e); if (e.key === ' ' && b?.tagName === 'A') { e.preventDefault(); show(b, true); }
  });
  addEventListener('resize', () => { if (from) place(); });
  document.querySelectorAll('[data-term]').forEach(ready);
  /* a row of words for something a page's script draws, such as an OpenSpecs finding. Null when there are none */
  window.OTterms = { row: (rule, label = 'Understand the terms') => {
    const mine = (Object.hasOwn(rules, rule) ? rules[rule] : []).filter(s => terms[s]); if (!mine.length) return null;
    const p = el('div', 'otd-row'); p.append(el('b', '', label)); for (const s of mine) { const b = el('button', 'otd', terms[s].term); b.type = 'button'; b.dataset.term = s; p.append(ready(b)); } return p;
  } };
})();
