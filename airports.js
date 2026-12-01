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
  const STATES = { TX: 'Texas', GA: 'Georgia', IL: 'Illinois', CO: 'Colorado', CA: 'California', NY: 'New York', NV: 'Nevada', NC: 'North Carolina', FL: 'Florida', AZ: 'Arizona', WA: 'Washington', NJ: 'New Jersey', MA: 'Massachusetts', MN: 'Minnesota', MI: 'Michigan', PA: 'Pennsylvania' };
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
#apk{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(6,9,14,.55);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);animation:apkFade .2s ease-out}
#apk[hidden]{display:none}
#apk .apk-sheet{width:min(560px,100%);max-height:min(720px,calc(100dvh - 32px));display:flex;flex-direction:column;background:var(--panel-solid,#121925);border:1px solid var(--line);border-radius:18px;box-shadow:0 24px 60px rgba(0,0,0,.5);overflow:hidden;animation:apkUp .28s cubic-bezier(.2,.9,.3,1.1)}
#apk header{padding:18px 18px 10px;position:relative}
#apk h2{margin:0;font:800 22px var(--display);letter-spacing:-.01em}
#apk header p{margin:4px 0 0;color:var(--muted);font-size:13px}
#apk .x{position:absolute;top:12px;right:12px;width:32px;height:32px;border-radius:50%;border:0;background:rgba(255,255,255,.06);color:var(--ink);font-size:18px;cursor:pointer}
#apk .tools{display:flex;gap:8px;padding:4px 18px 12px}
#apk input{flex:1;min-width:0;font:500 15px var(--display);color:var(--ink);background:rgba(255,255,255,.06);border:1px solid var(--line);border-radius:12px;padding:11px 12px;outline:none}
#apk input:focus{border-color:var(--amber)}
#apk .loc{flex:none;font:600 12px var(--mono);color:var(--amber);background:transparent;border:1px solid rgba(255,181,71,.4);border-radius:12px;padding:0 12px;cursor:pointer}
#apk .list{overflow:auto;padding:0 10px 10px;overscroll-behavior:contain}
#apk h3{margin:10px 8px 6px;font:600 11px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
#apk .grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:0 8px}
#apk .card{display:flex;flex-direction:column;gap:3px;text-align:left;padding:12px;border-radius:14px;border:1px solid var(--line);background:rgba(255,255,255,.04);color:var(--ink);text-decoration:none;cursor:pointer;font:inherit;transition:border-color .15s,transform .15s}
#apk .card:hover,#apk .card:focus-visible{border-color:var(--amber);transform:translateY(-1px);outline:none}
#apk .card.cur{border-color:var(--amber);background:rgba(255,181,71,.08)}
#apk .card .top{display:flex;align-items:baseline;gap:8px}
#apk .card b{font:800 20px var(--display);letter-spacing:.01em}
#apk .card .c{font-weight:600}
#apk .card .n{font-size:12px;color:var(--muted)}
#apk .st{font:500 11px var(--mono);display:flex;align-items:center;gap:6px;margin-top:4px;color:var(--muted)}
#apk .st i{width:7px;height:7px;border-radius:50%;background:#3ddc84;box-shadow:0 0 0 3px rgba(61,220,132,.16)}
#apk .st.warn i{background:var(--amber);box-shadow:0 0 0 3px rgba(255,181,71,.18)}
#apk .st.warn{color:var(--amber)}
#apk .row{display:flex;align-items:center;gap:10px;padding:9px 8px;border-radius:10px;color:var(--ink);text-decoration:none}
#apk .row:hover,#apk .row:focus-visible{background:rgba(255,255,255,.05);outline:none}
#apk .row b{font:600 12px var(--mono);letter-spacing:.06em;width:34px}
#apk .row .c{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#apk .row .c span{color:var(--muted);font-size:12px}
#apk .row .d{font:500 11px var(--mono);color:var(--amber)}
#apk .row .r{font:600 11px var(--mono);color:var(--muted);white-space:nowrap}
#apk .row:hover .r{color:var(--amber)}
#apk .near{margin:0 8px 6px;font:500 12px var(--mono);color:var(--amber)}
#apk .empty{padding:14px 8px;color:var(--muted);font-size:13px}
#apk footer{padding:12px 18px;border-top:1px solid var(--line);display:flex;justify-content:space-between;gap:12px;align-items:center;font-size:12px;color:var(--muted)}
#apk footer a{color:var(--amber);text-decoration:none;font-weight:600}
@media (max-width:640px){#apk{align-items:flex-end;padding:0}#apk .apk-sheet{border-radius:18px 18px 0 0;max-height:88dvh;padding-bottom:env(safe-area-inset-bottom,0px)}#apk .grid{grid-template-columns:1fr}}
@keyframes apkFade{from{opacity:0}}
@keyframes apkUp{from{opacity:0;transform:translateY(16px)}}
@media (prefers-reduced-motion:reduce){#apk,#apk .apk-sheet{animation:none}}`;

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const miles = (a, lat, lon) => { const r = Math.PI / 180, x = (a.lon - lon) * r * Math.cos(((a.lat + lat) / 2) * r), y = (a.lat - lat) * r; return Math.sqrt(x * x + y * y) * 3959; };
  const reqUrl = (a) => REPO + '/issues/new?' + new URLSearchParams({ title: 'Add ' + (a ? a.code + ' (' + a.city + ')' : 'my airport'), body: 'I would use Tiny ' + (a ? a.code : '___') + ' because...' }).toString();

  let faa = null, origin = null, built = false, dlg, input, list, lastFocus;
  function status(a) {
    if (!faa) return '';
    const d = a === here ? faa.here[0] : faa.elsewhere.find((e) => e.apt === a.code);
    if (d) return `<span class="st warn"><i></i>${esc(d.kind || 'Delays')}${d.avg ? ' · ' + esc(d.avg) : ''}</span>`;
    return a.path ? '<span class="st"><i></i>Live · no FAA delays</span>' : '';
  }
  function render() {
    const q = input.value.trim().toLowerCase();
    const match = (a) => !q || (a.code + ' ' + a.city + ' ' + a.name + ' ' + a.st + ' ' + (STATES[a.st] || '')).toLowerCase().includes(q);
    let pool = AIRPORTS.filter(match);
    if (origin) pool = pool.slice().sort((a, b) => miles(a, origin[0], origin[1]) - miles(b, origin[0], origin[1]));
    const live = pool.filter((a) => a.path), soon = pool.filter((a) => !a.path);
    const dist = (a) => (origin ? Math.round(miles(a, origin[0], origin[1])).toLocaleString() + ' mi' : '');
    let h = '';
    if (origin && pool.length) h += `<p class="near">Nearest to you: ${esc(pool[0].code)} · ${esc(pool[0].city)}</p>`;
    if (live.length) h += '<h3>Live now</h3><div class="grid">' + live.map((a) => `<a class="card${a === here ? ' cur' : ''}" href="${a.path}" data-code="${a.code}"${a === here ? ' aria-current="page"' : ''}><span class="top"><b>${a.code}</b><span class="c">${esc(a.city)}</span></span><span class="n">${esc(a.name)}${origin ? ' · ' + dist(a) : ''}</span>${status(a)}</a>`).join('') + '</div>';
    if (soon.length) h += '<h3>Coming soon</h3>' + soon.map((a) => { const s = faa && faa.elsewhere.find((e) => e.apt === a.code); return `<a class="row" href="${reqUrl(a)}" target="_blank" rel="noopener"><b>${a.code}</b><span class="c">${esc(a.city)} <span>${esc(a.name)}</span></span>${s ? `<span class="d">${esc(s.kind)}</span>` : origin ? `<span class="d" style="color:var(--muted)">${dist(a)}</span>` : ''}<span class="r">Request</span></a>`; }).join('');
    if (!pool.length) h += `<p class="empty">No airport matches “${esc(input.value)}”. <a href="${reqUrl(null)}" target="_blank" rel="noopener" style="color:var(--amber)">Request it on GitHub</a>.</p>`;
    list.innerHTML = h;
  }
  function build() {
    built = true;
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    dlg = document.createElement('div'); dlg.id = 'apk'; dlg.hidden = true;
    dlg.innerHTML = `<div class="apk-sheet" role="dialog" aria-modal="true" aria-labelledby="apkT">
<header><h2 id="apkT">Where are you flying?</h2><p>Live planes, weather and FAA delays, airport by airport.</p><button class="x" aria-label="Close">×</button></header>
<div class="tools"><input type="search" placeholder="Search city or airport code" aria-label="Search airports" autocomplete="off"><button class="loc" type="button">Near me</button></div>
<div class="list"></div>
<footer><span>${AIRPORTS.filter((a) => a.path).length} airports live · more on the way</span><a href="${REPO}" target="_blank" rel="noopener">Help build it ↗</a></footer></div>`;
    document.body.appendChild(dlg);
    input = dlg.querySelector('input'); list = dlg.querySelector('.list');
    input.addEventListener('input', render);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const f = list.querySelector('a'); if (f) f.click(); } });
    dlg.querySelector('.x').onclick = close;
    dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); const c = e.target.closest('.card'); if (!c) return; store.set(c.dataset.code); if (c.dataset.code === here.code) { e.preventDefault(); close(); } });
    dlg.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); close(); }
      if (e.key === 'Tab') { const f = [...dlg.querySelectorAll('button,input,a[href]')]; const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
    });
    const loc = dlg.querySelector('.loc');
    if (!navigator.geolocation) loc.hidden = true;
    loc.onclick = () => {
      loc.textContent = 'Locating…';
      navigator.geolocation.getCurrentPosition((p) => { origin = [p.coords.latitude, p.coords.longitude]; loc.textContent = 'Near me ✓'; render(); },
        () => { loc.textContent = 'Location off'; }, { maximumAge: 600000, timeout: 8000 });
    };
  }
  function open() {
    if (!built) build();
    lastFocus = document.activeElement;
    dlg.hidden = false; input.value = ''; render();
    if (matchMedia('(pointer:fine)').matches) input.focus(); else dlg.querySelector('.x').focus();
    if (!faa) fetch('/api/conditions?apt=' + here.code.toLowerCase()).then((r) => (r.ok ? r.json() : null)).then((d) => { if (d && d.faa) { faa = d.faa; if (!dlg.hidden) render(); } }).catch(() => {});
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
