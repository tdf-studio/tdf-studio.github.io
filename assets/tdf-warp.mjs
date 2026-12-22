// TDF Studio: the logo's three petals are the way into Labs, Games and OpenLab.
// On the home page each petal becomes a button once the intro has played. A click starts a warp
// in that section's direction (Labs and OpenLab left to right, Games bottom to top), then opens
// the section's page, which plays the warp's tail (stars slowing down) as it slides in.
const S = {
  labs:    { dx: 1, dy: 0,  c: [46, 70, 255],   c2: [111, 134, 255], to: 'labs.html' },
  games:   { dx: 0, dy: -1, c: [224, 60, 255],  c2: [240, 168, 255], to: 'games.html' },
  openlab: { dx: 1, dy: 0,  c: [207, 213, 227], c2: [130, 64, 255],  to: 'openlab.html' },
};
const ids = Object.keys(S);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;

/* ---------- warp engine ---------- */
const cv = document.createElement('canvas'); cv.className = 'warp-canvas'; cv.setAttribute('aria-hidden', 'true');
const fl = document.createElement('div'); fl.className = 'warp-flash'; fl.setAttribute('aria-hidden', 'true');
document.body.append(cv, fl);
const cx = cv.getContext('2d');
let W = 0, H = 0;
function size() { const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); }

// tail = true starts at the peak (used on the page we land on)
function warp(s, mid, done, tail = false) {
  size(); cv.style.display = 'block';
  const N = Math.round(Math.min(700, W * H / 2400)), st = [];
  for (let i = 0; i < N; i++) st.push({ x: Math.random() * W, y: Math.random() * H, z: .15 + Math.random() * .85 });
  const PEAK = 1150, DUR = 2100, T0 = performance.now() - (tail ? PEAK : 0);
  let did = false;
  const [r, g, b] = s.c, [r2, g2, b2] = s.c2;
  fl.style.background = `radial-gradient(60% 60% at ${s.dx ? (s.dx > 0 ? '100%' : '0%') : '50%'} ${s.dy ? (s.dy < 0 ? '0%' : '100%') : '50%'},#fff,rgba(${r2},${g2},${b2},.85) 35%,rgba(${r},${g},${b},0) 80%)`;
  function frame(now) {
    const t = Math.max(0, now - T0);
    let sp;
    if (t < PEAK) sp = 3 + Math.pow(t / PEAK, 3.4) * 200;
    else sp = 203 * Math.pow(1 - Math.min(1, (t - PEAK) / (DUR - PEAK)), 2.6) + 2;
    const a = t < PEAK ? Math.min(1, t / 250) : Math.max(0, 1 - (t - PEAK) / (DUR - PEAK));
    cx.clearRect(0, 0, W, H);
    const gx = s.dx ? (s.dx > 0 ? W : 0) : W / 2, gy = s.dy ? (s.dy < 0 ? 0 : H) : H / 2;
    const gr = cx.createRadialGradient(gx, gy, 0, gx, gy, Math.max(W, H) * .9), gl = Math.min(1, sp / 200) * a * .55;
    gr.addColorStop(0, `rgba(${r2},${g2},${b2},${gl})`); gr.addColorStop(.5, `rgba(${r},${g},${b},${gl * .35})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
    cx.fillStyle = gr; cx.fillRect(0, 0, W, H);
    cx.globalCompositeOperation = 'lighter'; cx.lineCap = 'round';
    for (const p of st) {
      const v = sp / p.z * .96;
      p.x += s.dx * v; p.y += s.dy * v;
      if (p.x > W + 400) p.x -= W + 800; if (p.x < -400) p.x += W + 800; if (p.y < -400) p.y += H + 800; if (p.y > H + 400) p.y -= H + 800;
      const len = Math.min(Math.max(W, H) * .5, v * (1.5 + sp * .035)), w = (1.15 - p.z) * 1.8 + .35, al = a * (.35 + .65 * (1 - p.z));
      const x0 = p.x - s.dx * len, y0 = p.y - s.dy * len;
      const lg = cx.createLinearGradient(x0, y0, p.x, p.y);
      lg.addColorStop(0, `rgba(${r},${g},${b},0)`); lg.addColorStop(.7, `rgba(${r2},${g2},${b2},${al * .8})`); lg.addColorStop(1, `rgba(255,255,255,${al})`);
      cx.strokeStyle = lg; cx.lineWidth = w; cx.beginPath(); cx.moveTo(x0, y0); cx.lineTo(p.x, p.y); cx.stroke();
    }
    cx.globalCompositeOperation = 'source-over';
    fl.style.opacity = Math.max(0, 1 - Math.abs(t - PEAK) / 220).toFixed(3);
    if (!did && t >= PEAK) { did = true; mid(); }
    if (t < DUR) requestAnimationFrame(frame);
    else { cx.clearRect(0, 0, W, H); cv.style.display = 'none'; fl.style.opacity = 0; done(); }
  }
  requestAnimationFrame(frame);
}

/* ---------- landing after a warp ---------- */
{
  let k = null;
  try { k = sessionStorage.getItem('tdf-warp'); sessionStorage.removeItem('tdf-warp'); } catch { /* storage optional */ }
  root.classList.remove('warp-arrive');
  const main = document.querySelector('main');
  if (k && S[k] && main && !reduce) {
    main.classList.add(S[k].dy ? 'warp-in-y' : 'warp-in-x');
    setTimeout(() => main.classList.remove('warp-in-x', 'warp-in-y'), 1400);
    warp(S[k], () => {}, () => {}, true);
  }
}

/* ---------- the logo menu (home page) ---------- */
const stage = document.querySelector('.brand-stage');
const video = document.getElementById('tdfIntro');
if (stage && video) {
  const menu = stage.querySelector('.petals');
  const img = {}, lbl = {}, mask = {};
  const MW = 200, MH = Math.round(200 * 1237 / 1000);
  for (const k of ids) { img[k] = menu.querySelector('.petal-' + k); lbl[k] = stage.querySelector('.plabel.' + k); }
  for (const k of ids) {
    const i = img[k];
    const build = () => { const c = document.createElement('canvas'); c.width = MW; c.height = MH; const x = c.getContext('2d'); x.drawImage(i, 0, 0, MW, MH); try { mask[k] = x.getImageData(0, 0, MW, MH).data; } catch { /* no hit mask */ } };
    i.complete && i.naturalWidth ? build() : i.addEventListener('load', build, { once: true });
  }
  let ready = false, hov = null, busy = false;

  // The menu wakes up when the intro has ended. The intro plays once per visit:
  // coming back to the home page shows the finished logo and the buttons straight away.
  const wake = () => { ready = true; stage.classList.add('menu-on'); };
  const sleep = () => { ready = false; stage.classList.remove('menu-on'); setHover(null); };
  video.addEventListener('ended', wake);
  video.addEventListener('play', () => { if (video.currentTime < .5) sleep(); });
  if (reduce || video.ended || root.classList.contains('intro-seen')) wake();
  setTimeout(() => { if (!ready && (video.paused || video.ended)) wake(); }, 9000);

  // which petal is under the pointer (the menu box is the petals' own crop)
  function hit(e) {
    const r = menu.getBoundingClientRect();
    const u = (e.clientX - r.left) / r.width, v = (e.clientY - r.top) / r.height;
    if (u < 0 || v < 0 || u > 1 || v > 1) return null;
    const px = Math.floor(u * MW), py = Math.floor(v * MH);
    let best = null, bd = 1e9;
    for (const k of ids) {
      const m = mask[k]; if (!m) continue;
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
        const X = px + dx, Y = py + dy;
        if (X < 0 || Y < 0 || X >= MW || Y >= MH) continue;
        if (m[(Y * MW + X) * 4 + 3] > 40) { const d = dx * dx + dy * dy; if (d < bd) { bd = d; best = k; } }
      }
    }
    return best;
  }
  const OUT = { labs: [-1, .35], games: [0, -1], openlab: [1, .35] };
  function setHover(k) {
    if (k === hov) return; hov = k;
    stage.classList.toggle('pick', !!k); stage.style.cursor = k ? 'pointer' : '';
    for (const j of ids) {
      const on = j === k; img[j].classList.toggle('on', on); lbl[j].classList.toggle('on', on);
      img[j].style.transform = on ? `translate(${OUT[j][0] * 1.6}%,${OUT[j][1] * 1.6}%) scale(1.03)` : '';
    }
  }
  stage.addEventListener('pointermove', e => { if (ready && !busy) setHover(hit(e)); });
  stage.addEventListener('pointerleave', () => { if (!busy) setHover(null); });
  stage.addEventListener('click', e => {
    if (!ready || busy || e.target.closest('.replay, .plabel')) return;
    const k = hit(e); if (k) go(k);
  });
  for (const k of ids) {
    lbl[k].addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return; e.preventDefault(); if (!busy) go(k); });
    lbl[k].addEventListener('mouseenter', () => { if (ready && !busy) setHover(k); });
    lbl[k].addEventListener('focus', () => { if (ready && !busy) setHover(k); });
    lbl[k].addEventListener('blur', () => { if (!busy) setHover(null); });
  }

  function arrive(k) {
    try { sessionStorage.setItem('tdf-warp', k); } catch { /* storage optional */ }
    location.href = S[k].to;
  }
  function reset() {
    for (const j of ids) { img[j].style.transition = 'none'; img[j].style.transform = ''; img[j].style.opacity = ''; }
    stage.classList.remove('warping'); busy = false; setHover(null);
    requestAnimationFrame(() => ids.forEach(j => { img[j].style.transition = ''; }));
  }
  function go(k) {
    const s = S[k];
    if (reduce) { location.href = s.to; return; }
    busy = true; setHover(k); stage.classList.add('warping');
    img[k].style.transition = 'transform 1.1s cubic-bezier(.6,0,.9,.4), opacity 1.1s';
    img[k].style.transform = `translate(${s.dx * 160}%,${s.dy * 160}%)`;
    for (const j of ids) if (j !== k) { img[j].style.transition = 'opacity .5s'; img[j].style.opacity = '0'; }
    warp(s, () => arrive(k), reset);
  }
  // back button after a warp: the page comes back from the cache mid-warp
  addEventListener('pageshow', e => { if (e.persisted) { cv.style.display = 'none'; fl.style.opacity = 0; reset(); } });
}
