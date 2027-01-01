/* OpenBatch SpecLens (/spec-lens/): why a concrete clause is often questioned, and what to ask. It uses the checks and sources in
   open-specs/rules.js, never rewrites the clause, and sends nothing. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id), S = window.OBSpecRules, form = $('wkForm'); if (!form) return; const { esc } = window.OBW;
  const WHO = { engineer: 'the engineer', architect: 'the architect', owner: 'the owner', producer: 'the producer' }, box = $('sl-text'), pick = $('slPick'), shown = S.CHECKS.filter(c => c.shown && c.old), olds = new Set(shown.map(c => c.old));
  pick.insertAdjacentHTML('beforeend', shown.map(c => `<option value="${c.id}">${esc(c.title)}</option>`).join(''));
  const render = v => {
    const text = v.text.trim(), list = $('slFound'), std = $('slStd'); if (!text) { list.innerHTML = ''; std.parentElement.hidden = true; return { kind: 'none', stale: true, head: 'Paste a clause', say: 'One sentence or a short paragraph is enough. You can also start from a common one.', lines: [] }; }
    const r = S.review(text), n = r.found.length; 
    list.innerHTML = r.found.map(f => `<li><h3>${esc(f.title)}</h3><p>${esc(f.why)}</p><dl><div><dt>Confirm first</dt><dd>${esc(f.first)}</dd></div><div><dt>Ask ${WHO[f.who] || 'the designer'}</dt><dd>${esc(f.next)}</dd></div></dl><p class="sl-src">From ${f.src.map(k => `<a href="${esc(S.SOURCES[k].url)}">${esc(S.SOURCES[k].title)}</a>`).join(', ')}</p></li>`).join('');
    std.parentElement.hidden = !r.standards.length; std.innerHTML = r.standards.map(s => `<li><b>${esc(s.name)}</b> ${s.editions.length ? `edition as written: ${esc(s.editions.join(', '))}` : 'no edition given'}</li>`).join('');
    const lines = ['The clause, unchanged:', text, '', ...r.found.flatMap(f => [f.title, `Why: ${f.why}`, `Confirm first: ${f.first}`, `Ask ${WHO[f.who] || 'the designer'}: ${f.next}`, `Source: ${f.src.map(k => S.SOURCES[k].title).join('; ')}`, '']), S.INDEPENDENT];
    return n ? { kind: 'none', head: n === 1 ? 'One thing to ask about' : `${n} things to ask about`, say: 'Being listed here doesn’t make the clause wrong. The responsible engineer or architect decides whether it changes.', lines } : { kind: 'none', head: 'Nothing we look for is in this clause', say: 'SpecLens knows a set of common concrete clauses. Ask the responsible engineer about anything you’re unsure of.', lines };
  };
  const tool = window.OBW.start({ form, render, priv: true, resume: true });
  pick.addEventListener('change', () => { const c = shown.find(x => x.id === pick.value); if (!c) return; if (box.value.trim() && !olds.has(box.value.trim())) { $('slSay').textContent = 'Clear your own clause first, so it isn’t lost.'; pick.value = ''; return; } $('slSay').textContent = ''; box.value = c.old; tool.draw(); });
  $('slClear').addEventListener('click', () => { box.value = ''; pick.value = ''; $('slSay').textContent = ''; tool.draw(); box.focus(); });
  box.addEventListener('input', () => { pick.value = ''; });
})();
