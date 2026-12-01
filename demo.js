// Demo mode for recording a short video: /?demo=dfw&light=day or /atl?demo=atl&light=day.
// Loaded only when the address has ?demo=. It slows the page's clock (&slow=8 by default) so
// screenshots can be taken fast enough, plays a scripted tour, and draws the tour time as a
// thin barcode in the bottom-left corner so the frames can be put back in order.
(() => {
'use strict';
const q = new URLSearchParams(location.search);
const seg = q.get('demo'); if (!seg) return;
const S = Math.max(1, +q.get('slow') || 8);
try { localStorage.setItem('tinydfw.concierge', 'seen'); } catch (e) {}

// Slowed clock for the page's own animation.
const realNow = performance.now.bind(performance), r0 = realNow();
const vnow = () => r0 + (realNow() - r0) / S;
performance.now = vnow;
const raf = window.requestAnimationFrame.bind(window);
window.requestAnimationFrame = cb => raf(() => cb(vnow()));

const css = document.createElement('style');
css.textContent = '#toast{display:none!important}#cGreet{display:none!important}' +
  '#apt.demo-hi a[href="/atl"]{box-shadow:0 0 0 3px #f5a524,0 0 18px 4px rgba(245,165,36,.8);border-radius:999px}' +
  '#demoBar{position:fixed;left:0;bottom:0;width:120px;height:6px;z-index:99999;pointer-events:none}';
document.head.appendChild(css);

let T0 = null, done = false;
const t = () => T0 === null ? -1 : (vnow() - T0) / 1000;
const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const lerp = (a, b, k) => a + (b - a) * k;
function camAt(kf, tt) {
  if (tt <= kf[0][0]) return kf[0].slice(1);
  for (let i = 1; i < kf.length; i++) {
    const a = kf[i - 1], b = kf[i];
    if (tt <= b[0]) { const k = ease((tt - a[0]) / (b[0] - a[0])); return [lerp(a[1], b[1], k), lerp(a[2], b[2], k), Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), k))]; }
  }
  return kf[kf.length - 1].slice(1);
}

function bar() {
  let c = document.getElementById('demoBar');
  if (!c && document.body) { c = document.createElement('canvas'); c.id = 'demoBar'; c.width = 120; c.height = 6; document.body.appendChild(c); }
  if (c) {
    const g = c.getContext('2d'), tt = t();
    const v = done ? 0xFFFFFF : (tt < 0 ? 0 : Math.round(tt * 100) + 1);
    for (let i = 0; i < 24; i++) { g.fillStyle = (v >> (23 - i)) & 1 ? '#fff' : '#000'; g.fillRect(i * 5, 0, 5, 6); }
  }
}

const QUESTION = 'How do I get from Terminal A to E?';
let answer = null;
const steps = [];
const at = (time, fn) => steps.push({ time, fn, ran: false });

function setupDFW(T, C) {
  T.setSpeed(12); T.home();
  const s0 = T.cam.s;
  const kf = [[0, 0, -650, s0 * .9], [4.5, 0, -900, s0 * 1.1], [6.2, 0, -2350, .23], [10, 0, 700, .23]];
  let target = null, camOn = true;
  at(0, () => {});
  at(10.4, () => {
    const arr = T.planes.filter(p => p.dir === 'arr' && p.alt > 0).sort((a, b) => a.alt - b.alt);
    target = arr[0] || T.planes.find(p => p.dir === 'dep');
    camOn = false;
    if (target) { T.openStrip(target); T.setFollow(target); }
  });
  at(13.0, () => { T.closeStrip(); C.openPanel(true); });
  for (let i = 1; i <= QUESTION.length; i++) at(13.5 + i * 0.05, () => { C.inp.value = QUESTION.slice(0, i); });
  let wait = null;
  at(15.6, () => { C.inp.value = ''; C.chipsBox.hidden = true; C.add('u', QUESTION); wait = C.add('a', '…'); });
  at(17.0, () => { if (wait) wait.textContent = answer; });
  at(20.2, () => document.getElementById('apt').classList.add('demo-hi'));
  at(21.5, () => { done = true; });
  return tt => {
    if (camOn) { const [x, y, s] = camAt(kf, tt); T.cam.x = x; T.cam.y = y; T.cam.s = s; }
    else if (tt < 12.2) T.cam.s = Math.exp(lerp(Math.log(.23), Math.log(.15), ease((tt - 10.4) / 1.6)));
  };
}
function setupATL(T) {
  T.setSpeed(12); T.home();
  const x0 = T.cam.x, y0 = T.cam.y, s0 = T.cam.s;
  const kf = [[0, x0, y0, s0 * .92], [4.5, x0, y0, s0 * 1.18]];
  at(4.5, () => { done = true; });
  return tt => { const [x, y, s] = camAt(kf, tt); T.cam.x = x; T.cam.y = y; T.cam.s = s; };
}

let drive = null;
function tick() {
  bar();
  if (drive && !done) {
    const tt = t();
    for (const st of steps) if (!st.ran && tt >= st.time) { st.ran = true; try { st.fn(); } catch (e) { console.error(e); } }
    drive(tt);
  }
  raf(tick);
}
raf(tick);

addEventListener('load', async () => {
  const T = window.__tiny, C = window.__concierge;
  if (!T || !C) return;
  if (seg === 'dfw') {
    try {
      const r = await fetch('/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: [{ role: 'user', content: QUESTION }] }) });
      const j = await r.json(); answer = j.reply || null;
    } catch (e) {}
    if (!answer && q.get('answer') === 'test') answer = 'Test answer: ride Skylink, the free train inside security, about 9 minutes from A to E.';
    if (!answer) { document.title = 'demo: no answer'; return; }
    drive = setupDFW(T, C);
  } else drive = setupATL(T);
  setTimeout(() => { T0 = vnow(); }, 300 * S);
});
})();
