/* "Know more about this story?" on each OpenNews brief: sends a correction, more information or a comment to the general inbox through src/js/form.js. Nothing is posted on the page. */
(() => {
  const form = document.getElementById('tellForm');
  if (!form || !window.OBform) return;
  const $ = id => document.getElementById(id), out = $('tellOut'), val = id => $(id).value.trim();
  const link = v => { if (!v) return ''; try { return /^https?:$/.test(new URL(v).protocol) ? '' : 'Enter a web address that starts with https://' } catch { return 'Enter a full web address, like https://example.com/page' } };
  const send = how => {
    if (!OBform.check([['t-msg', v => v ? '' : 'Please write your note.'], ['t-link', link], ['t-email', OBform.emailErr]], out)) return;
    const kind = val('t-kind'), { story, address } = form.dataset;
    OBform.general(how, form, `OpenNews / ${kind} / ${story.split(':')[0]}`, [`Kind: ${kind}`, `Story: ${story}`, `Page: ${address}`, `Link: ${val('t-link') || '—'}`, `Name: ${val('t-name') || '—'}`, `Email: ${val('t-email')}`, 'Message:', val('t-msg')], out);
  };
  form.addEventListener('submit', e => { e.preventDefault(); send('send') });
  $('tellCopy').addEventListener('click', () => send('copy'));
})();
