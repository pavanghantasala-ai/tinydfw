// Airport registry and picker, shared by every airport page. Add an airport here; set `path` once its page exists.
(function () {
  const AIRPORTS = [
    { code: 'DFW', city: 'Dallas–Fort Worth', name: 'Dallas/Fort Worth International', st: 'TX', lat: 32.8998, lon: -97.0403, path: '/' },
    { code: 'ATL', city: 'Atlanta', name: 'Hartsfield–Jackson Atlanta International', st: 'GA', lat: 33.6407, lon: -84.4277, path: '/atl' },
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
#apk{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(6,9,14,.62);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);animation:apkFade .2s ease-out}
#apk[hidden]{display:none}
#apk .apk-sheet{position:relative;width:min(580px,100%);background:var(--panel-solid,#121925);border:1px solid var(--line);border-radius:22px;box-shadow:0 30px 80px rgba(0,0,0,.55);padding:22px 0 16px;outline:none;animation:apkUp .3s cubic-bezier(.2,.9,.3,1.1)}
#apk header{padding:0 22px 16px}
#apk .eyebrow{font:600 11px var(--mono);letter-spacing:.16em;text-transform:uppercase;color:var(--amber)}
#apk h2{margin:6px 0 0;font:800 26px/1.1 var(--display);letter-spacing:-.02em}
#apk header p{margin:6px 0 0;color:var(--muted);font-size:14px}
#apk .x{position:absolute;top:14px;right:14px;width:34px;height:34px;border-radius:50%;border:0;background:rgba(255,255,255,.07);color:var(--ink);font-size:20px;line-height:1;cursor:pointer}
#apk .board{margin:0 14px;background:#0a0e15;border:1px solid rgba(255,255,255,.06);border-radius:14px;box-shadow:inset 0 2px 12px rgba(0,0,0,.5);overflow:hidden}
#apk .cols,#apk .row{display:grid;grid-template-columns:auto minmax(0,1fr) auto auto;align-items:center;gap:14px;padding:0 14px}
#apk .cols{padding-top:10px;padding-bottom:8px;font:600 10px var(--mono);letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.35);border-bottom:1px solid rgba(255,255,255,.06)}
#apk .cols span:nth-child(3){grid-column:3/5}
#apk .row{min-height:68px;color:var(--ink);text-decoration:none;border-bottom:1px solid rgba(255,255,255,.05);border-left:3px solid transparent;padding-left:11px;transition:background .15s}
#apk .row:last-child{border-bottom:0}
#apk a.row:hover,#apk a.row:focus-visible{background:rgba(255,181,71,.06);outline:none}
#apk .row.cur{border-left-color:var(--amber)}
#apk .flaps{display:flex;gap:3px;perspective:200px}
#apk .f{position:relative;display:grid;place-items:center;width:28px;height:38px;border-radius:4px;background:linear-gradient(#1d2431 50%,#171d28 50%);box-shadow:0 1px 0 rgba(255,255,255,.05) inset,0 2px 3px rgba(0,0,0,.5);font:700 21px var(--mono);color:#ffd99a;transform-origin:50% 50%}
#apk .f::after{content:"";position:absolute;left:0;right:0;top:50%;height:1px;background:rgba(0,0,0,.65)}
#apk .f.flip{animation:apkFlip .09s ease-out}
#apk .ask .f{color:rgba(255,255,255,.28)}
#apk .dest{min-width:0}
#apk .dest b{display:block;font:700 15px var(--display);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#apk .dest small{display:block;margin-top:2px;font-size:12px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#apk .st{font:700 11px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:#5fe39a;white-space:nowrap}
#apk .st.warn{color:var(--amber)}
#apk .st.here{color:var(--muted)}
#apk .go{font:700 12px var(--mono);letter-spacing:.06em;text-transform:uppercase;color:var(--amber);white-space:nowrap;transition:transform .15s}
#apk a.row:hover .go{transform:translateX(3px)}
#apk .ask form{display:flex;gap:8px;min-width:0;grid-column:2/5}
#apk .ask input{flex:1;min-width:0;font:600 14px var(--display);color:var(--ink);background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);border-radius:10px;padding:10px 12px;outline:none}
#apk .ask input:focus{border-color:var(--amber)}
#apk .ask button{border:0;cursor:pointer;background:var(--amber);color:var(--amber-ink);font:700 12px var(--mono);letter-spacing:.06em;text-transform:uppercase;padding:0 14px;border-radius:10px}
#apk .ask .dest{grid-column:2/5}
#apk footer{padding:12px 22px 0;font:500 11px var(--mono);letter-spacing:.06em;color:var(--muted)}
@media (max-width:640px){#apk{align-items:flex-end;padding:0}#apk .apk-sheet{border-radius:22px 22px 0 0;padding-bottom:calc(16px + env(safe-area-inset-bottom,0px))}#apk h2{font-size:24px}#apk .cols{display:none}#apk .row{grid-template-columns:auto minmax(0,1fr) auto;grid-template-areas:"f d g" "f s g";row-gap:2px;padding-top:12px;padding-bottom:12px}#apk .flaps{grid-area:f}#apk .dest{grid-area:d}#apk .st{grid-area:s}#apk .go{grid-area:g}#apk .ask{grid-template-areas:"f d d"}#apk .ask form,#apk .ask .dest{grid-area:d;grid-column:auto}#apk .f{width:24px;height:34px;font-size:18px}#apk .dest small{display:none}}
@keyframes apkFlip{from{transform:rotateX(-80deg);filter:brightness(1.6)}}
@keyframes apkFade{from{opacity:0}}
@keyframes apkUp{from{opacity:0;transform:translateY(24px)}}
@media (prefers-reduced-motion:reduce){#apk,#apk .apk-sheet,#apk .f.flip{animation:none}}`;

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const miles = (a, lat, lon) => { const r = Math.PI / 180, x = (a.lon - lon) * r * Math.cos(((a.lat + lat) / 2) * r), y = (a.lat - lat) * r; return Math.sqrt(x * x + y * y) * 3959; };
  const findAirport = (q) => { q = q.trim().toLowerCase(); return q && AIRPORTS.find((a) => a.code.toLowerCase() === q || a.city.toLowerCase() === q || (a.city + ' (' + a.code + ')').toLowerCase() === q); };
  const reqUrl = (text) => { const a = findAirport(text); const label = a ? a.code + ' (' + a.city + ')' : text.trim(); return REPO + '/issues/new?' + new URLSearchParams({ title: 'Add ' + label, body: 'I would use Tiny ' + (a ? a.code : label) + ' because...' }).toString(); };

  let faa = null, origin = null, built = false, dlg, board, sheet, lastFocus;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const flaps = (code) => '<span class="flaps" aria-hidden="true">' + [...code].map(() => '<span class="f"></span>').join('') + '</span>';
  function flip(row, code, wait) {
    [...row.querySelectorAll('.f')].forEach((f, j) => {
      if (still.matches) { f.textContent = code[j]; return; }
      let n = 4 + wait + j * 2;
      const t = setInterval(() => {
        f.textContent = n-- > 0 ? LETTERS[(Math.random() * 26) | 0] : code[j];
        f.classList.remove('flip'); void f.offsetWidth; f.classList.add('flip');
        if (n < 0) clearInterval(t);
      }, 60);
    });
  }
  function status(a) {
    if (a === here) return ['here', 'You’re here'];
    const d = faa && faa.elsewhere.find((e) => e.apt === a.code);
    if (d) return ['warn', (d.kind || 'Delays') + (d.avg ? ' · ' + d.avg : '')];
    return ['', faa ? 'On time' : 'Live'];
  }
  function paintStatus() {
    board.querySelectorAll('a.row').forEach((r) => {
      const a = AIRPORTS.find((x) => x.code === r.dataset.code), [k, t] = status(a), el = r.querySelector('.st');
      const d = a === here && faa && faa.here[0];
      el.className = 'st ' + (d ? 'warn' : k); el.textContent = d ? (d.kind || 'Delays') + (d.avg ? ' · ' + d.avg : '') : t;
    });
  }
  function render() {
    let live = AIRPORTS.filter((a) => a.path);
    if (origin) live = live.slice().sort((a, b) => miles(a, origin[0], origin[1]) - miles(b, origin[0], origin[1]));
    const soon = AIRPORTS.filter((a) => !a.path);
    board.innerHTML = '<div class="cols" aria-hidden="true"><span>Code</span><span>Airport</span><span>Status</span></div>' +
      live.map((a) => `<a class="row${a === here ? ' cur' : ''}" href="${a.path}" data-code="${a.code}"${a === here ? ' aria-current="page"' : ''} aria-label="${esc(a.code + ', ' + a.city)}">${flaps(a.code)}<span class="dest"><b>${esc(a.city)}</b><small>${esc(a.name)}${origin ? ' · ' + Math.round(miles(a, origin[0], origin[1])).toLocaleString() + ' mi' : ''}</small></span><span class="st"></span><span class="go">Board →</span></a>`).join('') +
      `<div class="row ask">${flaps('???')}<form><input name="city" list="apkSoon" placeholder="Your city?" aria-label="Request your city or airport" autocomplete="off" required><datalist id="apkSoon">${soon.map((a) => `<option value="${esc(a.city)} (${a.code})">`).join('')}</datalist><button type="submit">Request</button></form></div>`;
    board.querySelectorAll('a.row').forEach((r, i) => flip(r, r.dataset.code, i * 3));
    board.querySelectorAll('.ask .f').forEach((f) => (f.textContent = '?'));
    paintStatus();
  }
  function build() {
    built = true;
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    dlg = document.createElement('div'); dlg.id = 'apk'; dlg.hidden = true;
    dlg.innerHTML = `<div class="apk-sheet" role="dialog" aria-modal="true" aria-labelledby="apkT" tabindex="-1">
<header><div class="eyebrow">Departures</div><h2 id="apkT">Where are you flying?</h2><p>Pick an airport to watch it live.</p></header><button class="x" aria-label="Close">×</button>
<div class="board"></div>
<footer>${AIRPORTS.filter((a) => a.path).length} airports live · more boarding soon</footer></div>`;
    document.body.appendChild(dlg);
    sheet = dlg.querySelector('.apk-sheet'); board = dlg.querySelector('.board');
    dlg.querySelector('.x').onclick = close;
    dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); const c = e.target.closest('a.row'); if (!c) return; store.set(c.dataset.code); if (c.dataset.code === here.code) { e.preventDefault(); close(); } });
    dlg.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = e.target, v = f.city.value, a = findAirport(v);
      if (!v.trim()) return;
      window.open(reqUrl(v), '_blank', 'noopener');
      const row = f.closest('.row');
      f.outerHTML = `<span class="dest"><b>Thanks, ${esc(a ? a.city : v.trim())} is on the list</b><small>We’ll add more airports as people ask.</small></span>`;
      if (a) flip(row, a.code, 0);
      sheet.focus({ preventScroll: true });
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !dlg.hidden) { e.stopPropagation(); close(); } }, true);
    dlg.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') { const f = [...dlg.querySelectorAll('button,input,a[href]')].filter((el) => el.offsetParent); const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
    });
  }
  function open() {
    if (!built) build();
    lastFocus = document.activeElement;
    dlg.hidden = false; render(); sheet.focus({ preventScroll: true });
    if (!faa) fetch('/api/conditions?apt=' + here.code.toLowerCase()).then((r) => (r.ok ? r.json() : null)).then((d) => { if (d && d.faa) { faa = d.faa; if (!dlg.hidden) paintStatus(); } }).catch(() => {});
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
