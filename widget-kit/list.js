/* /widgets/: shows the widgets for one kind of work, and the last answers saved in this browser. */
(() => {
  'use strict';
  const list = document.getElementById('widgets'); if (!list) return;
  const picks = [...list.querySelectorAll('[data-role]')], rows = [...list.querySelectorAll('.wl>li')], say = document.getElementById('wlSay'), last = document.getElementById('wlLast');
  list.querySelector('.wl-pick').hidden = false;
  picks.forEach(b => b.addEventListener('click', () => {
    const r = b.dataset.role; picks.forEach(p => p.setAttribute('aria-pressed', String(p === b)));
    rows.forEach(li => { li.hidden = !!r && !li.dataset.roles.split(' ').includes(r); });
    list.querySelectorAll('.wl-stage').forEach(s => { s.hidden = !s.querySelector('.wl>li:not([hidden])'); });
    say.textContent = `${rows.filter(li => !li.hidden).length} widgets shown.`;
  }));
  const show = () => {
    let saved = {}; try { saved = JSON.parse(localStorage.getItem('obWidgets') || '{}') || {}; } catch { /* nothing saved */ }
    const had = rows.filter(li => typeof saved[li.id]?.head === 'string' && String(saved[li.id].hash).startsWith('#')).sort((a, b) => saved[b.id].at - saved[a.id].at).slice(0, 4);
    last.hidden = !had.length; last.querySelector('ul').replaceChildren(...had.map(li => { const i = document.createElement('li'), a = document.createElement('a'), n = document.createElement('span'); a.href = `/${li.id}/${saved[li.id].hash}`; n.textContent = saved[li.id].head; a.append(li.dataset.name, n); i.append(a); return i; }));
  };
  last.querySelector('button').addEventListener('click', () => { try { localStorage.removeItem('obWidgets'); } catch { /* nothing to clear */ } show(); document.getElementById('h-wg').focus(); });
  show(); addEventListener('pageshow', e => { if (e.persisted) show(); });
})();
