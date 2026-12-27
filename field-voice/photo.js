// Shrinks a photo, lets the person cover or circle parts of it, and saves a new JPEG.
// Drawing it again leaves out the location and camera details stored in the original, and covered parts are painted over for good.
const MAX = 1600;
async function read(file) {
  try { return await createImageBitmap(file, { imageOrientation: 'from-image' }); }
  catch {
    const url = URL.createObjectURL(file), img = new Image();
    try { img.src = url; await img.decode(); return img; } finally { URL.revokeObjectURL(url); }
  }
}
export async function editPhoto(file, dlg) {
  const src = await read(file), w0 = src.width, h0 = src.height, k = Math.min(1, MAX / Math.max(w0, h0)), W = Math.round(w0 * k), H = Math.round(h0 * k);
  dlg.innerHTML = `<h2 id="dlg-h" tabindex="-1">Cover anything private</h2>
   <p>Drag across faces, license plates, tickets, signatures and company names. What you cover is gone from the saved photo.</p>
   <div class="opts" role="group" aria-label="Drawing tool"><button type="button" data-tool="cover" aria-pressed="true">Cover</button><button type="button" data-tool="circle" aria-pressed="false">Circle a spot</button></div>
   <canvas width="${W}" height="${H}" tabindex="0" aria-label="Your photo. Drag to mark it. Or select Add in the middle, then use the arrow keys to move the shape and Shift with the arrow keys to resize it."></canvas>
   <div class="row"><button type="button" class="b" data-do="add">Add in the middle</button><button type="button" class="b" data-do="undo" disabled>Undo</button></div>
   <div class="row"><button type="button" class="b go" data-do="save">Use this photo</button><button type="button" class="b" data-do="cancel">Cancel</button></div>`;
  const cv = dlg.querySelector('canvas'), g = cv.getContext('2d'), undo = dlg.querySelector('[data-do=undo]'), shapes = [];
  let tool = 'cover', drag = null;
  const draw = () => {
    g.drawImage(src, 0, 0, W, H);
    for (const s of shapes) {
      const x = Math.min(s.x, s.x + s.w), y = Math.min(s.y, s.y + s.h), w = Math.abs(s.w), h = Math.abs(s.h);
      if (s.tool === 'cover') { g.fillStyle = '#182523'; g.fillRect(x, y, w, h); }
      else for (const [c, l] of [['#182523', 14], ['#BDEB73', 7]]) { g.strokeStyle = c; g.lineWidth = l * Math.max(W, H) / 1600; g.beginPath(); g.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, 7); g.stroke(); }
    }
    undo.disabled = !shapes.length;
  };
  const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); const [x, y] = at(e); drag = { tool, x, y, w: 0, h: 0 }; shapes.push(drag); };
  cv.onpointermove = e => { if (drag) { const [x, y] = at(e); drag.w = x - drag.x; drag.h = y - drag.y; draw(); } };
  cv.onpointerup = cv.onpointercancel = () => { if (drag && Math.abs(drag.w * drag.h) < 60) shapes.pop(); drag = null; draw(); };
  cv.onkeydown = e => {
    const s = shapes.at(-1), d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!s || !d) return;
    e.preventDefault(); const n = Math.max(W, H) / 60;
    if (e.shiftKey) { s.w = Math.max(n, s.w + d[0] * n); s.h = Math.max(n, s.h + d[1] * n); } else { s.x += d[0] * n; s.y += d[1] * n; }
    draw();
  };
  draw();
  return new Promise(ok => {
    const end = v => { dlg.onclick = dlg.oncancel = null; dlg.close(); dlg.innerHTML = ''; src.close?.(); ok(v); };
    dlg.oncancel = e => { e.preventDefault(); end(null); };
    dlg.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.tool) { tool = b.dataset.tool; dlg.querySelectorAll('[data-tool]').forEach(x => x.setAttribute('aria-pressed', x === b)); return; }
      const what = b.dataset.do;
      if (what === 'add') { shapes.push({ tool, x: W * .35, y: H * .35, w: W * .3, h: H * .3 }); draw(); cv.focus(); }
      if (what === 'undo') { shapes.pop(); draw(); }
      if (what === 'cancel') end(null);
      if (what === 'save') { b.disabled = true; cv.toBlob(blob => end(blob && { blob, width: W, height: H, covered: shapes.some(s => s.tool === 'cover') }), 'image/jpeg', .85); }
    };
    dlg.showModal(); dlg.querySelector('h2').focus();
  });
}
