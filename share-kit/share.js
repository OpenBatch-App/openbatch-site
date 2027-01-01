/* Sharing, on every page. Any <button data-share> opens the share panel for this page, or for the item named by its data-url,
   data-title, data-text and data-image. With data-full, a text message and the device's own share sheet carry data-text too, not only
   the title. Any [data-copy-link] copies an address, or any other words it holds. Nothing is loaded from LinkedIn, Facebook or
   anyone else, and nobody is counted or followed: each choice is a plain link the reader opens.
   The build uses the same addresses (links) and icons for the bar on each OpenNews brief, so that bar works without JavaScript. */
(() => {
  const svg = (inner, at) => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" ${at}>${inner}</svg>`;
  const line = p => svg(p, 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'), solid = p => svg(p, 'fill="currentColor"');
  /* Lucide (ISC License) and Simple Icons (CC0) */
  const ICONS = {
  share: line(`<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/>`),
  copy: line(`<path d="m11 6 1.5-1.5a5 5 0 0 1 8.415 3.51A5 5 0 0 1 19.5 11.5L18 13"/><path d="m13 18-1.5 1.5a5 5 0 0 1-8.415-3.51A5 5 0 0 1 4.5 12.5L6 11"/><path d="m9 15 6-6"/>`),
  email: line(`<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/><rect x="2" y="4" width="20" height="16" rx="2"/>`),
  text: line(`<path d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z"/>`),
  linkedin: solid(`<path transform="translate(2 2) scale(1.25)" d="M0 1.146C0 .513.526 0 1.175 0h13.65C15.474 0 16 .513 16 1.146v13.708c0 .633-.526 1.146-1.175 1.146H1.175C.526 16 0 15.487 0 14.854zm4.943 12.248V6.169H2.542v7.225zm-1.2-8.212c.837 0 1.358-.554 1.358-1.248-.015-.709-.52-1.248-1.342-1.248S2.4 3.226 2.4 3.934c0 .694.521 1.248 1.327 1.248zm4.908 8.212V9.359c0-.216.016-.432.08-.586.173-.431.568-.878 1.232-.878.869 0 1.216.662 1.216 1.634v3.865h2.401V9.25c0-2.22-1.184-3.252-2.764-3.252-1.274 0-1.845.7-2.165 1.193v.025h-.016l.016-.025V6.169h-2.4c.03.678 0 7.225 0 7.225z"/>`),
  teams: line(`<path d="M14 22v-1a3 3 0 0 0-3-3H5a3 3 0 0 0-3 3v1"/><path d="M22 16v-1a3 3 0 0 0-3-3h-4"/><circle cx="16" cy="5" r="3"/><circle cx="8" cy="11" r="3"/>`),
  whatsapp: solid(`<path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>`),
  facebook: solid(`<path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z"/>`),
  x: solid(`<path d="M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z"/>`),
  qr: line(`<rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/>`),
  more: line(`<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>`),
  close: line(`<path d="M18 6 6 18"/><path d="m6 6 12 12"/>`)
  };
  const message = it => [it.title, it.text, it.url].filter(Boolean).join('\n\n');
  const links = it => {
    const e = encodeURIComponent, u = e(it.url), line = e(it.full ? message(it) : `${it.title}\n${it.url}`);
    return {
      email: `mailto:?subject=${e(it.title)}&body=${e(message(it).replace(/\n/g, '\r\n'))}`,
      text: `sms:?&body=${line}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
      teams: `https://teams.microsoft.com/share?href=${u}&msgText=${e(it.title)}`,
      whatsapp: `https://wa.me/?text=${line}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
      x: `https://x.com/intent/post?text=${e(it.title)}&url=${u}`
    };
  };
  if (typeof module === 'object') { module.exports = { links, message, ICONS }; return }

  const here = new URL('.', document.currentScript.src), $ = (s, d = document) => d.querySelector(s), meta = n => $(`meta[property="og:${n}"]`)?.content || '';
  /* a page that isn't meant to be found, such as a private preview, still shares the address it is at */
  const page = () => ({ url: $('link[rel=canonical]')?.href || location.href.split('#')[0], title: meta('title') || document.title, text: $('meta[name=description]')?.content || '', image: meta('image') });
  const itemOf = b => b.dataset.url ? { url: new URL(b.dataset.url, location.href).href, title: b.dataset.title, text: b.dataset.text || '', image: b.dataset.image || meta('image'), full: 'full' in b.dataset } : page();
  const copy = async words => {
    try { await navigator.clipboard.writeText(words); return true } catch { /* older browsers, and pages without permission */ }
    const t = document.createElement('textarea'); t.value = words; t.style.cssText = 'position:fixed;opacity:0'; ($('dialog[open]') || document.body).append(t); t.select();
    let ok = false; try { ok = document.execCommand('copy') } catch { /* the address stays on show to copy by hand */ } t.remove(); return ok;
  };
  /* phones and Macs can start a text message from a link; on other computers the code carries the page to a phone */
  const texts = matchMedia('(pointer:coarse)').matches || /Mac/.test(navigator.platform);

  let box, item, opener, styles, reset;
  const build = () => {
    box = document.createElement('dialog'); box.className = 'shk'; box.setAttribute('aria-labelledby', 'shkT');
    const way = (k, name) => `<li><a data-way="${k}"${/email|text/.test(k) ? '' : ' target="_blank" rel="noopener"'}><i>${ICONS[k]}</i>${name}${/email|text/.test(k) ? '' : '<span class="shk-vh"> (opens in a new tab)</span>'}</a></li>`;
    box.innerHTML = `<div class="shk-in"><header><h2 id="shkT">Share</h2><button type="button" class="shk-x" aria-label="Close">${ICONS.close}</button></header>
<div class="shk-card"><img alt="" width="1200" height="630"><p><b></b><span></span></p></div>
<div class="shk-main"><ul class="shk-ways">${way('email', 'Email')}${way('text', 'Text')}${way('linkedin', 'LinkedIn')}${way('teams', 'Teams')}${way('whatsapp', 'WhatsApp')}${way('facebook', 'Facebook')}${way('x', 'X')}<li><button type="button" data-qr><i>${ICONS.qr}</i>QR code</button></li></ul>
<button type="button" class="shk-more" data-device hidden>${ICONS.more}More apps on this device</button></div>
<div class="shk-qr" hidden><div></div><p></p><p class="shk-acts"><button type="button" data-back>Back</button><a data-save download="openbatch-qr-code.svg">Save the code</a></p></div>
<div class="shk-copy"><label for="shkU">Link</label><input id="shkU" type="text" readonly><button type="button" data-copy>Copy link</button></div>
<p class="shk-say" role="status"></p></div>`;
    document.body.append(box);
    const say = (words, button) => { const p = $('.shk-say', box); p.textContent = words; if (button) p.append(' ', button) };
    const view = qr => { $('.shk-main', box).hidden = qr; $('.shk-qr', box).hidden = !qr };
    const code = async words => {
      try {
        const { renderSVG } = await import(new URL('vendor/uqr.js', here)), art = renderSVG(item.url, { border: 2, blackColor: '#123B32' });
        $('.shk-qr div', box).innerHTML = art; const s = $('.shk-qr svg', box); s.setAttribute('role', 'img'); s.setAttribute('aria-label', `QR code for ${item.url}`);
        $('[data-save]', box).href = 'data:image/svg+xml,' + encodeURIComponent(art);
        $('.shk-qr p', box).textContent = words; view(true); $('[data-back]', box).focus(); say('');
      } catch { say('The code didn’t load. Copy the link instead.') }
    };
    reset = () => { view(false); say('') };
    box.addEventListener('click', async e => {
      const t = e.target, on = s => t.closest(s);
      if (t === box || on('.shk-x')) return box.close();
      if (on('[data-copy]')) { const ok = await copy(item.url), b = $('[data-copy]', box); if (ok) { b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy link' }, 2200) } else $('#shkU').select(); return say(ok ? 'Link copied.' : 'Press Ctrl+C or Command+C to copy the link.') }
      if (on('[data-qr]')) return code('Point a phone’s camera at the code to open this page. It works on a printed sheet or a slide too.');
      if (on('[data-back]')) { reset(); return $('[data-qr]', box).focus() }
      if (on('[data-device]')) return navigator.share({ title: item.title, text: item.full ? `${item.title}\n\n${item.text}` : item.title, url: item.url }).then(() => box.close(), () => {});
      const way = on('[data-way]')?.dataset.way;
      if (way === 'text' && !texts) { e.preventDefault(); return code('Point your phone’s camera at the code to open this page, then text it from there.') }
      if (way === 'email') { const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Copy the message'; b.addEventListener('click', async () => say(await copy(message(item)) ? 'Message copied. Paste it into an email.' : 'Copying didn’t work. Copy the link above instead.')); say('No email opened?', b) }
    });
    $('#shkU', box).addEventListener('focus', e => e.target.select());
    box.addEventListener('close', () => { opener?.focus({ preventScroll: true }) });
  };
  const open = async b => {
    styles ||= new Promise(ok => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('share.css' + new URL(document.querySelector('script[src*="share-kit/share.js"]').src).search, here); l.onload = l.onerror = ok; document.head.append(l) });
    item = itemOf(b); opener = b; await styles; if (!box) build();
    const to = links(item); reset();
    for (const a of box.querySelectorAll('[data-way]')) a.href = to[a.dataset.way];
    const img = $('img', box), src = item.image && new URL(item.image, location.href); img.hidden = !src; if (src) img.src = src.pathname; /* the picture on this copy of the site */
    $('.shk-card b', box).textContent = item.title; $('.shk-card span', box).textContent = new URL(item.url).host;
    $('#shkU', box).value = item.url; $('[data-device]', box).hidden = !navigator.share;
    if (!box.open) box.showModal();
  };

  document.addEventListener('click', async e => {
    const b = e.target.closest?.('[data-share]'); if (b) { e.preventDefault(); return open(b) }
    const c = e.target.closest?.('[data-copy-link]'); if (c) {
      const name = $('span', c), was = c.dataset.was ||= name.textContent, ok = await copy(c.dataset.copyLink + ('cite' in c.dataset ? ` Accessed ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}.` : ''));
      if (!ok) return open(c.parentElement.querySelector('[data-share]')); name.textContent = 'Copied'; setTimeout(() => { name.textContent = was }, 2200);
    }
    /* on a computer that can't send texts, the bar's Text link opens the panel, which explains how */
    const t = e.target.closest?.('[data-text-link]'); if (t && !texts) { e.preventDefault(); await open(t.parentElement.querySelector('[data-share]')); box.querySelector('[data-way=text]').click() }
  });
})();
