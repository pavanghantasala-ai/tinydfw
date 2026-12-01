// Airport registry and picker, shared by every airport page. Add an airport here; set `path` once its page exists.
(function () {
  const AIRPORTS = [
    { code: 'DFW', city: 'Dallas–Fort Worth', name: 'Dallas/Fort Worth International', st: 'TX', lat: 32.8998, lon: -97.0403, path: '/', color: '#1cb0f6', shade: '#1588c4' },
    { code: 'ATL', city: 'Atlanta', name: 'Hartsfield–Jackson Atlanta International', st: 'GA', lat: 33.6407, lon: -84.4277, path: '/atl', color: '#58cc02', shade: '#43a000' },
    { code: 'ORD', city: 'Chicago', name: "O'Hare International", st: 'IL', lat: 41.9786, lon: -87.9048 },
    { code: 'DEN', city: 'Denver', name: 'Denver International', st: 'CO', lat: 39.8561, lon: -104.6737 },
    { code: 'LAX', city: 'Los Angeles', name: 'Los Angeles International', st: 'CA', lat: 33.9416, lon: -118.4085 },
    { code: 'JFK', city: 'New York', name: 'John F. Kennedy International', st: 'NY', lat: 40.6413, lon: -73.7781 },
    { code: 'LAS', city: 'Las Vegas', name: 'Harry Reid International', st: 'NV', lat: 36.084, lon: -115.1537 },
    { code: 'CLT', city: 'Charlotte', name: 'Charlotte Douglas International', st: 'NC', lat: 35.2144, lon: -80.9473 },
    { code: 'MCO', city: 'Orlando', name: 'Orlando International', st: 'FL', lat: 28.4312, lon: -81.3081 },
    { code: 'MIA', city: 'Miami', name: 'Miami International', st: 'FL', lat: 25.7959, lon: -80.287 },
    { code: 'PHX', city: 'Phoenix', name: 'Phoenix Sky Harbor International', st: 'AZ', lat: 33.4352, lon: -112.0101 },
    { code: 'SEA', city: 'Seattle', name: 'Seattle–Tacoma International', st: 'WA', lat: 47.4502, lon: -122.3088 },
    { code: 'SFO', city: 'San Francisco', name: 'San Francisco International', st: 'CA', lat: 37.6213, lon: -122.379 },
    { code: 'EWR', city: 'Newark', name: 'Newark Liberty International', st: 'NJ', lat: 40.6895, lon: -74.1745 },
    { code: 'IAH', city: 'Houston', name: 'George Bush Intercontinental', st: 'TX', lat: 29.9902, lon: -95.3368 },
    { code: 'BOS', city: 'Boston', name: 'Logan International', st: 'MA', lat: 42.3656, lon: -71.0096 },
    { code: 'MSP', city: 'Minneapolis', name: 'Minneapolis–Saint Paul International', st: 'MN', lat: 44.8848, lon: -93.2223 },
    { code: 'DTW', city: 'Detroit', name: 'Detroit Metropolitan Wayne County', st: 'MI', lat: 42.2162, lon: -83.3554 },
    { code: 'PHL', city: 'Philadelphia', name: 'Philadelphia International', st: 'PA', lat: 39.8744, lon: -75.2424 },
    { code: 'DAL', city: 'Dallas', name: 'Dallas Love Field', st: 'TX', lat: 32.8471, lon: -96.8518 },
    { code: 'AUS', city: 'Austin', name: 'Austin–Bergstrom International', st: 'TX', lat: 30.1975, lon: -97.6664 },
  ];
  const KEY = 'tinydfw.airport';
  const REPO = 'https://github.com/pavanghantasala-ai/tinydfw';
  const PALETTE = [['#ce82ff', '#a560d8'], ['#ff9600', '#d77d00'], ['#ff4b4b', '#d33131']];
  const norm = (p) => p.replace(/\/+$/, '').replace(/\.html$/, '').replace(/\/index$/, '') || '/';
  const here = AIRPORTS.find((a) => a.path && norm(a.path) === norm(location.pathname)) || AIRPORTS[0];
  const qs = location.search;
  const store = { get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }, set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} } };

  // Returning visitor on the home page with another airport saved: go there (shared links with params are left alone).
  const saved = AIRPORTS.find((a) => a.code === store.get() && a.path);
  if (saved && saved !== here && here === AIRPORTS[0] && !qs && !/^https?:\/\/[^/]*tinydfw/.test(document.referrer)) { location.replace(saved.path); return; }
  const firstVisit = !store.get() && here === AIRPORTS[0] && !qs;
  if (!firstVisit && !store.get()) store.set(here.code);

  const css = `
#apt{position:fixed;top:calc(env(safe-area-inset-top,0px) + 12px);right:max(12px,env(safe-area-inset-right,0px));z-index:5;display:flex;align-items:center;gap:8px;padding:6px 10px 6px 6px;border-radius:999px;color:var(--ink);font:600 12px var(--display);cursor:pointer}
#apt .code{font:600 11px var(--mono);letter-spacing:.08em;background:var(--amber);color:var(--amber-ink);padding:5px 8px;border-radius:999px}
#apt .chev{opacity:.7;transition:transform .2s}
#apt:hover .chev{transform:translateY(1px)}
#apt:focus-visible{outline:2px solid var(--amber);outline-offset:2px}
@media (max-width:640px){#apt .city{display:none}#apt{padding-right:8px}}
#apk{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(6,9,14,.6);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);animation:apkFade .2s ease-out}
#apk[hidden]{display:none}
#apk .apk-sheet{position:relative;width:min(640px,100%);background:var(--panel-solid,#121925);border:1px solid var(--line);border-radius:28px;box-shadow:0 30px 80px rgba(0,0,0,.55);padding:26px 0 20px;outline:none;animation:apkUp .32s cubic-bezier(.2,.9,.3,1.15)}
#apk header{padding:0 26px;text-align:center}
#apk h2{margin:0;font:800 28px/1.1 var(--display);letter-spacing:-.02em}
#apk header p{margin:8px 0 0;color:var(--muted);font-size:14px}
#apk .x{position:absolute;top:14px;right:14px;width:34px;height:34px;border-radius:50%;border:0;background:rgba(255,255,255,.07);color:var(--ink);font-size:20px;line-height:1;cursor:pointer}
#apk .stage{position:relative}
#apk .rail{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-padding:0 26px;padding:22px 26px 26px;scrollbar-width:none;overscroll-behavior-x:contain}
#apk .rail::-webkit-scrollbar{display:none}
#apk .card{--c:#1cb0f6;--d:#1588c4;flex:0 0 min(250px,76%);scroll-snap-align:start;position:relative;display:flex;flex-direction:column;min-height:270px;padding:18px;border-radius:24px;background:var(--c);box-shadow:0 7px 0 var(--d);color:#fff;text-decoration:none;overflow:hidden;transition:transform .12s ease,box-shadow .12s ease;animation:apkPop .45s cubic-bezier(.2,1.5,.4,1) backwards;animation-delay:calc(var(--i,0) * 70ms)}
#apk a.card:hover{transform:translateY(-3px);box-shadow:0 10px 0 var(--d)}
#apk a.card:active{transform:translateY(7px);box-shadow:0 0 0 var(--d)}
#apk .card:focus-visible{outline:3px solid #fff;outline-offset:4px}
#apk .pill{align-self:flex-start;display:inline-flex;gap:6px;align-items:center;font:700 11px var(--mono);letter-spacing:.04em;background:rgba(0,0,0,.2);padding:6px 10px;border-radius:999px;position:relative}
#apk .pill i{width:7px;height:7px;border-radius:50%;background:#c6ffb8;box-shadow:0 0 0 3px rgba(198,255,184,.25)}
#apk .pill.warn i{background:#ffd84d;box-shadow:0 0 0 3px rgba(255,216,77,.3)}
#apk .art{position:absolute;right:-26px;top:30px;width:160px;height:160px;opacity:.2;transform:rotate(35deg);pointer-events:none}
#apk .code{margin-top:auto;font:900 60px/1 var(--display);letter-spacing:-.03em;position:relative}
#apk .city{font:800 18px var(--display);margin-top:4px;position:relative}
#apk .name{font-size:12px;opacity:.85;margin-top:2px;position:relative}
#apk .go{margin-top:16px;text-align:center;background:#fff;color:var(--d);font:800 14px var(--display);text-transform:uppercase;letter-spacing:.08em;padding:13px;border-radius:16px;box-shadow:0 4px 0 rgba(0,0,0,.2);position:relative}
#apk .ask{background:#1b2433;box-shadow:0 7px 0 #0b1018;border:2px dashed rgba(255,255,255,.16)}
#apk .ask .code{font-size:44px}
#apk .ask .pill{background:rgba(255,255,255,.08);color:var(--muted)}
#apk .ask form{margin-top:14px;display:flex;flex-direction:column;gap:10px;position:relative}
#apk .ask input{min-width:0;font:600 15px var(--display);color:var(--ink);background:rgba(255,255,255,.06);border:2px solid rgba(255,255,255,.12);border-radius:16px;padding:12px 14px;outline:none}
#apk .ask input:focus{border-color:var(--amber)}
#apk .ask button{border:0;cursor:pointer;background:var(--amber);color:var(--amber-ink);font:800 14px var(--display);text-transform:uppercase;letter-spacing:.08em;padding:13px;border-radius:16px;box-shadow:0 4px 0 #b9802a;transition:transform .1s,box-shadow .1s}
#apk .ask button:active{transform:translateY(4px);box-shadow:0 0 0 #b9802a}
#apk .ask .thanks{margin-top:14px;font:700 15px var(--display);color:var(--amber)}
#apk .dots{display:flex;justify-content:center;gap:8px}
#apk .dots button{width:9px;height:9px;padding:0;border:0;border-radius:999px;background:rgba(255,255,255,.2);cursor:pointer;transition:width .25s,background .25s}
#apk .dots button.on{width:26px;background:var(--amber)}
#apk .arw{position:absolute;top:calc(50% - 26px);z-index:1;width:42px;height:42px;display:grid;place-items:center;border-radius:50%;border:0;background:#fff;color:#121925;box-shadow:0 4px 0 rgba(0,0,0,.3);cursor:pointer;transition:opacity .2s}
#apk .arw.l{left:-21px}#apk .arw.r{right:-21px}
#apk .arw[disabled]{opacity:0;pointer-events:none}
@media (hover:none){#apk .arw{display:none}}
@media (max-width:640px){#apk{align-items:flex-end;padding:0}#apk .apk-sheet{border-radius:28px 28px 0 0;padding-bottom:calc(20px + env(safe-area-inset-bottom,0px))}#apk h2{font-size:25px}#apk .rail{padding-left:22px;padding-right:22px;scroll-padding:0 22px}}
@keyframes apkFade{from{opacity:0}}
@keyframes apkUp{from{opacity:0;transform:translateY(24px)}}
@keyframes apkPop{from{opacity:0;transform:translateY(18px) scale(.92)}}
@media (prefers-reduced-motion:reduce){#apk,#apk .apk-sheet,#apk .card{animation:none}#apk .rail{scroll-behavior:auto}}`;

  const PLANE = '<svg class="art" viewBox="0 0 64 64" aria-hidden="true"><path fill="#fff" d="M32 3c1.6 0 3 3 3 8v13l22 12v6l-22-6v13l7 5v4l-10-3-10 3v-4l7-5V36L7 42v-6l22-12V11c0-5 1.4-8 3-8z"/></svg>';
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const miles = (a, lat, lon) => { const r = Math.PI / 180, x = (a.lon - lon) * r * Math.cos(((a.lat + lat) / 2) * r), y = (a.lat - lat) * r; return Math.sqrt(x * x + y * y) * 3959; };
  const findAirport = (q) => { q = q.trim().toLowerCase(); return q && AIRPORTS.find((a) => a.code.toLowerCase() === q || a.city.toLowerCase() === q || (a.city + ' (' + a.code + ')').toLowerCase() === q); };
  const reqUrl = (text) => { const a = findAirport(text); const label = a ? a.code + ' (' + a.city + ')' : text.trim(); return REPO + '/issues/new?' + new URLSearchParams({ title: 'Add ' + label, body: 'I would use Tiny ' + (a ? a.code : label) + ' because...' }).toString(); };

  let faa = null, origin = null, built = false, dlg, rail, dots, sheet, lastFocus;
  function status(a) {
    const d = faa && (a === here ? faa.here[0] : faa.elsewhere.find((e) => e.apt === a.code));
    if (d) return `<span class="pill warn"><i></i>${esc(d.kind || 'Delays')}${d.avg ? ' · ' + esc(d.avg) : ''}</span>`;
    return `<span class="pill"><i></i>${faa ? 'Live · on time' : 'Live'}</span>`;
  }
  function render() {
    let live = AIRPORTS.filter((a) => a.path);
    if (origin) live = live.slice().sort((a, b) => miles(a, origin[0], origin[1]) - miles(b, origin[0], origin[1]));
    const soon = AIRPORTS.filter((a) => !a.path);
    rail.innerHTML = live.map((a, i) => {
      const [c, d] = a.color ? [a.color, a.shade] : PALETTE[i % PALETTE.length];
      const cur = a === here;
      return `<a class="card${cur ? ' cur' : ''}" href="${a.path}" data-code="${a.code}" style="--c:${c};--d:${d};--i:${i}"${cur ? ' aria-current="page"' : ''}>${status(a)}${PLANE}<b class="code">${a.code}</b><span class="city">${esc(a.city)}</span><span class="name">${esc(a.name)}${origin ? ' · ' + Math.round(miles(a, origin[0], origin[1])).toLocaleString() + ' mi' : ''}</span><span class="go">${cur ? 'You’re here ✓' : 'Let’s go'}</span></a>`;
    }).join('') + `<div class="card ask" style="--i:${live.length}"><span class="pill">Coming soon</span><b class="code">Your city?</b><span class="name">More airports are on the way. Tell us yours.</span><form><input name="city" list="apkSoon" placeholder="e.g. Chicago" aria-label="Your city or airport" autocomplete="off" required><datalist id="apkSoon">${soon.map((a) => `<option value="${esc(a.city)} (${a.code})">`).join('')}</datalist><button type="submit">Request</button></form></div>`;
    dots.innerHTML = [...rail.children].map((_, i) => `<button type="button" aria-label="Card ${i + 1}"></button>`).join('');
    rail.scrollLeft = 0; sync();
  }
  const step = () => { const c = rail.children; return c.length > 1 ? c[1].offsetLeft - c[0].offsetLeft : rail.clientWidth; };
  function sync() {
    const n = dots.children.length, max = rail.scrollWidth - rail.clientWidth - 2;
    const i = max > 0 && rail.scrollLeft >= max ? n - 1 : Math.min(Math.round(rail.scrollLeft / step()), n - 1);
    [...dots.children].forEach((b, j) => b.classList.toggle('on', j === i));
    dlg.querySelector('.arw.l').disabled = rail.scrollLeft <= 2;
    dlg.querySelector('.arw.r').disabled = rail.scrollLeft >= max;
  }
  function build() {
    built = true;
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    dlg = document.createElement('div'); dlg.id = 'apk'; dlg.hidden = true;
    dlg.innerHTML = `<div class="apk-sheet" role="dialog" aria-modal="true" aria-labelledby="apkT" tabindex="-1">
<header><h2 id="apkT">Where are you flying?</h2><p>Pick an airport to watch it live.</p></header><button class="x" aria-label="Close">×</button>
<div class="stage"><button class="arw l" type="button" aria-label="Previous"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M11 4L6 9l5 5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="rail"></div><button class="arw r" type="button" aria-label="Next"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M7 4l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
<div class="dots"></div></div>`;
    document.body.appendChild(dlg);
    sheet = dlg.querySelector('.apk-sheet'); rail = dlg.querySelector('.rail'); dots = dlg.querySelector('.dots');
    rail.addEventListener('scroll', sync, { passive: true });
    rail.addEventListener('wheel', (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && rail.scrollWidth > rail.clientWidth) { e.preventDefault(); rail.scrollLeft += e.deltaY; } }, { passive: false });
    dlg.querySelector('.arw.l').onclick = () => rail.scrollBy({ left: -step(), behavior: 'smooth' });
    dlg.querySelector('.arw.r').onclick = () => rail.scrollBy({ left: step(), behavior: 'smooth' });
    dots.addEventListener('click', (e) => { const i = [...dots.children].indexOf(e.target); if (i >= 0) rail.scrollTo({ left: i * step(), behavior: 'smooth' }); });
    dlg.querySelector('.x').onclick = close;
    dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); const c = e.target.closest('a.card'); if (!c) return; store.set(c.dataset.code); if (c.dataset.code === here.code) { e.preventDefault(); close(); } });
    dlg.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = e.target, v = f.city.value;
      if (!v.trim()) return;
      window.open(reqUrl(v), '_blank', 'noopener');
      f.outerHTML = `<p class="thanks">Thanks! ${esc((findAirport(v) || {}).code || v.trim())} is on the list ✓</p>`;
      sheet.focus({ preventScroll: true });
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !dlg.hidden) { e.stopPropagation(); close(); } }, true);
    dlg.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') { const f = [...dlg.querySelectorAll('button:not([disabled]),input,a[href]')].filter((el) => el.offsetParent); const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
    });
  }
  function open() {
    if (!built) build();
    lastFocus = document.activeElement;
    dlg.hidden = false; render(); sheet.focus({ preventScroll: true });
    if (!faa) fetch('/api/conditions?apt=' + here.code.toLowerCase()).then((r) => (r.ok ? r.json() : null)).then((d) => { if (d && d.faa) { faa = d.faa; if (!dlg.hidden) render(); } }).catch(() => {});
    // Sort by distance only if the visitor already allowed location; never prompt.
    if (!origin && navigator.permissions && navigator.geolocation) navigator.permissions.query({ name: 'geolocation' }).then((p) => { if (p.state === 'granted') navigator.geolocation.getCurrentPosition((pos) => { origin = [pos.coords.latitude, pos.coords.longitude]; if (!dlg.hidden) render(); }, () => {}, { maximumAge: 600000, timeout: 8000 }); }).catch(() => {});
  }
  function close() {
    dlg.hidden = true; store.set(store.get() || here.code);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  window.__airports = { list: AIRPORTS, here, open };

  document.addEventListener('DOMContentLoaded', () => {
    const b = document.getElementById('apt');
    if (b) {
      b.innerHTML = `<span class="code">${here.code}</span><span class="city">${esc(here.city)}</span><svg class="chev" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;
      b.setAttribute('aria-label', 'Airport: ' + here.name + '. Change airport');
      b.onclick = open;
    }
    if (!built) build();
    if (firstVisit) open();
  });
})();
