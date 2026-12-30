/* Plays the Shorts on /videos/ inside the phone in the picture beside them. The picture has a hole where the phone's screen is;
   the video sits behind it, bent to the screen's four corners. Without this script each card plays its own video in place. */
(() => {
  const box = document.querySelector('[data-shorts]'); if (!box) return;
  const stage = box.querySelector('.sp-stage'), shot = box.querySelector('.sp-shot'), glass = box.querySelector('.sp-glass'), v = glass.querySelector('video');
  const big = box.querySelector('.sp-big'), name = box.querySelector('.sp-name'), go = box.querySelector('[data-go]'), mute = box.querySelector('[data-mute]'), full = box.querySelector('[data-full]'), bar = box.querySelector('.sp-bar');
  const corners = shot.dataset.corners.split(' ').map(Number); /* x y of the screen's corners as shares of the picture: top left, top right, bottom right, bottom left */
  const cards = [...box.querySelectorAll('.vd')].map(li => { const film = li.querySelector('video'), b = li.querySelector('.film-play'); return { li, b, src: film.querySelector('source').src, poster: film.poster, words: film.querySelector('track')?.getAttribute('src'), title: li.querySelector("h3").textContent, word: [...b.childNodes].find(n => n.nodeType === 3 && n.data.trim()), say: b.getAttribute('aria-label') } });
  if (!cards.length) return;
  const track = v.querySelector('track'), words = box.querySelector('.sp-words'), read = words.querySelector('p');
  let now = null;

  /* the matrix that carries a w by h rectangle onto four points */
  const bend = (w, h, [x0, y0, x1, y1, x2, y2, x3, y3]) => {
    const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3, d = dx1 * dy2 - dx2 * dy1;
    const g = (dx3 * dy2 - dx2 * dy3) / d, k = (dx1 * dy3 - dx3 * dy1) / d;
    return `matrix3d(${[(x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w, (x3 - x0 + k * x3) / h, (y3 - y0 + k * y3) / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].join()})`;
  };
  const fit = () => { const w = shot.clientWidth, h = shot.clientHeight; if (w) glass.style.transform = bend(glass.offsetWidth, glass.offsetHeight, corners.map((c, i) => c * (i % 2 ? h : w))) };

  const time = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const put = c => {
    if (now === c) return;
    now = c; v.poster = c.poster; v.src = c.src; v.setAttribute('aria-label', c.title); name.textContent = c.title; bar.value = 0;
    words.hidden = !c.words; if (c.words) track.src = c.words; else track.removeAttribute('src'); /* captions stay off until someone turns them on: these videos already show their words */
    write();
  };
  /* the whole narration as text, for reading at any speed */
  const write = async () => {
    const c = now; if (!words.open || !c.words) return;
    read.textContent = '';
    const file = await fetch(c.words).then(r => r.ok ? r.text() : '').catch(() => '');
    if (now === c) read.textContent = file.split(/\n\n/).slice(1).map(b => b.trim().split('\n').slice(1).join(' ')).join(' ') || 'The words didn’t load. Try again.';
  };
  words.addEventListener('toggle', write);
  const show = () => {
    const on = !v.paused && !v.ended;
    stage.classList.toggle('playing', on); go.setAttribute('aria-label', on ? 'Pause' : 'Play'); big.setAttribute('aria-label', `${on ? 'Pause' : 'Play'}: ${now.title}`);
    for (const c of cards) { const here = on && c === now; c.li.classList.toggle('on', here); c.b.querySelector('path').setAttribute('d', here ? 'M5 3h4v16H5zM13 3h4v16h-4z' : 'M5 2.5v17L19.5 11z'); c.word.data = here ? 'Pause ' : 'Play '; c.b.setAttribute('aria-label', here ? `Pause: ${c.title}` : c.say) }
  };
  const flip = () => { if (v.paused || v.ended) v.play().catch(() => {}); else v.pause() };

  stage.hidden = false; box.classList.add('live');
  for (const c of cards) {
    c.b.addEventListener('click', e => {
      e.stopImmediatePropagation();
      if (c === now && !v.paused) return v.pause();
      put(c); v.play().catch(() => {});
      const r = shot.getBoundingClientRect(), top = parseFloat(getComputedStyle(stage).scrollMarginTop) || 0;
      if (r.top < top - 8 || r.bottom > innerHeight + 8) stage.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
    }, true);
  }
  put(cards[0]); show();
  big.addEventListener('click', flip); go.addEventListener('click', flip);
  for (const e of ['play', 'pause', 'ended']) v.addEventListener(e, show);
  v.addEventListener('play', () => document.querySelectorAll('.film video').forEach(o => o.pause()));
  document.querySelectorAll('.film video').forEach(o => o.addEventListener('play', () => v.pause()));
  v.addEventListener('timeupdate', () => { if (v.duration) { bar.value = v.currentTime / v.duration * 100; bar.setAttribute('aria-valuetext', `${time(v.currentTime)} of ${time(v.duration)}`) } });
  bar.addEventListener('input', () => { if (v.duration) v.currentTime = bar.value / 100 * v.duration });
  mute.addEventListener('click', () => { v.muted = !v.muted });
  v.addEventListener('volumechange', () => { mute.setAttribute('aria-pressed', v.muted) });
  full.addEventListener('click', () => { if (v.requestFullscreen) v.requestFullscreen().catch(() => {}); else if (v.webkitEnterFullscreen) { v.play().catch(() => {}); v.webkitEnterFullscreen() } });
  document.addEventListener('fullscreenchange', () => { v.controls = document.fullscreenElement === v });
  new ResizeObserver(fit).observe(shot); fit();
})();
