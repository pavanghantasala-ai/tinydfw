// Live layer for Tiny DFW / Tiny ATL: real ADS-B traffic on the map, real airport conditions,
// and a Travel panel. Talks only to this site's Worker (/api/*). Falls back to the simulation.
(() => {
'use strict';
const T = window.__tiny;
if (!T || !T.LIVE) return;
const LIVE = T.LIVE;
const APT = location.pathname.replace(/\/+$/, '').endsWith('/atl') ? 'atl' : 'dfw';

// Model coordinates (x east, y south, meters) come from piecewise-linear knots pinned to real runway
// centerlines, so live arrivals line up with the tiny runways even though the terminals are stretched.
const CFG = {
  dfw: {
    name: 'DFW', icao: 'KDFW', lat: 32.8998, lon: -97.0403, elev: 607, tz: 'America/Chicago',
    x: [[-97.0547, -2700], [-97.0508, -1900], [-97.0300, 1900], [-97.0261, 2700], [-97.0099, 4500]],
    y: [[32.8790, 1300], [32.9158, -2800]],
    flow: (d) => (d >= 90 && d <= 270 ? 'South flow' : 'North flow'),
    site: 'https://www.dfwairport.com/',
  },
  atl: {
    name: 'ATL', icao: 'KATL', lat: 33.6407, lon: -84.4277, elev: 1026, tz: 'America/New_York',
    x: [[-84.4480, -2450], [-84.40727, 1326]],
    y: [[33.6203, 2450], [33.6318, 1340], [33.6347, 1060], [33.6468, -1060], [33.6495, -1340]],
    flow: (d) => (d >= 180 || d === 0 ? 'West flow' : 'East flow'),
    site: 'https://www.atl.com/',
  },
}[APT];
const M_LAT = 110540, M_LON = 111320 * Math.cos((CFG.lat * Math.PI) / 180);
function pw(k, v, mpd) {
  const n = k.length - 1;
  if (v <= k[0][0]) return k[0][1] + (v - k[0][0]) * mpd;
  if (v >= k[n][0]) return k[n][1] + (v - k[n][0]) * mpd;
  for (let i = 0; i < n; i++) if (v <= k[i + 1][0]) return k[i][1] + ((v - k[i][0]) / (k[i + 1][0] - k[i][0])) * (k[i + 1][1] - k[i][1]);
  return k[n][1];
}
const geo = (lat, lon) => [pw(CFG.x, lon, M_LON), pw(CFG.y, lat, -M_LAT)];
const R2D = 180 / Math.PI, D2R = Math.PI / 180;
function nm(lat1, lon1, lat2, lon2) {
  const a = Math.sin(((lat2 - lat1) * D2R) / 2) ** 2 + Math.cos(lat1 * D2R) * Math.cos(lat2 * D2R) * Math.sin(((lon2 - lon1) * D2R) / 2) ** 2;
  return 3440.065 * 2 * Math.asin(Math.sqrt(a));
}
function bearing(lat1, lon1, lat2, lon2) {
  const y = Math.sin((lon2 - lon1) * D2R) * Math.cos(lat2 * D2R);
  const x = Math.cos(lat1 * D2R) * Math.sin(lat2 * D2R) - Math.sin(lat1 * D2R) * Math.cos(lat2 * D2R) * Math.cos((lon2 - lon1) * D2R);
  return ((Math.atan2(y, x) * R2D) + 360) % 360;
}
const angDiff = (a, b) => Math.abs((((a - b) % 360) + 540) % 360 - 180);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (id) => document.getElementById(id);
const fmtN = (n) => Math.round(n).toLocaleString('en-US');

// ---------- airlines & aircraft shapes for real traffic ----------
const EXTRA = {
  SWA: ['Southwest', '#304cb2', '#304cb2', '#f9b612'], JBU: ['JetBlue', '#f4f4f4', '#0033a0', '#0033a0'], SKW: ['SkyWest', '#f4f4f4', '#3b5b8c', '#8a94a6'],
  RPA: ['Republic', '#f4f4f4', '#2b4a7a', '#8a94a6'], EDV: ['Endeavor (Delta Connection)', '#f1f2f5', '#13284c', '#c41e3a'], PDT: ['Piedmont (American Eagle)', '#cdd2da', '#22509f', '#c8102e'],
  JIA: ['PSA (American Eagle)', '#cdd2da', '#22509f', '#c8102e'], ASH: ['Mesa', '#eef0f5', '#0d2b70', '#2f77d6'], GJS: ['GoJet', '#eef0f5', '#0d2b70', '#2f77d6'],
  AAY: ['Allegiant', '#f4f4f4', '#f7a800', '#1f3c88'], SCX: ['Sun Country', '#f4f4f4', '#f28c28', '#1d2d5c'], MXY: ['Breeze', '#f4f4f4', '#0e2a4f', '#36b2e3'],
  VOI: ['Volaris', '#f4f4f4', '#a1005d', '#a1005d'], WJA: ['WestJet', '#f4f4f4', '#00a5b5', '#1d2d5c'], FDX: ['FedEx', '#f4f4f4', '#4d148c', '#ff6600'],
  UPS: ['UPS', '#6b4a2f', '#4a2f1d', '#f5b400'], GTI: ['Atlas Air', '#f4f4f4', '#1d3c78', '#8a94a6'], ABX: ['ABX Air', '#f4f4f4', '#555c66', '#8a94a6'],
  ATN: ['ATI', '#f4f4f4', '#555c66', '#8a94a6'], EJA: ['NetJets', '#f4f4f4', '#30343c', '#8a94a6'], LXJ: ['Flexjet', '#f4f4f4', '#30343c', '#8a94a6'],
  AAL: ['American', '#cdd2da', '#22509f', '#c8102e'], DAL: ['Delta', '#f1f2f5', '#13284c', '#c41e3a'], UAL: ['United', '#eef0f5', '#0d2b70', '#2f77d6'],
  ENY: ['Envoy (American Eagle)', '#cdd2da', '#22509f', '#c8102e'], NKS: ['Spirit', '#f2d000', '#f2d000', '#1e1e1e'], FFT: ['Frontier', '#f4f4f4', '#1d7a46', '#1d7a46'],
  ASA: ['Alaska', '#f4f4f4', '#0e3a66', '#2bb3a0'],
};
const alCache = {};
function airlineFor(cs, rt) {
  const m = /^([A-Z]{3})\d/.exec(cs || '');
  const code = m ? m[1] : '';
  if (code && T.AL[code]) return T.AL[code];
  const key = code || 'GA';
  if (alCache[key]) return alCache[key];
  const e = EXTRA[code];
  const n = e ? e[0] : (rt && rt.airline) || (code ? code : 'General aviation');
  return (alCache[key] = { c: key, n, body: e ? e[1] : '#e6e8ec', tail: e ? e[2] : '#8a94a6', str: e ? e[3] : '#8a94a6', ext: 1 });
}
const SHAPES = [
  [/^(B73|B37|B38|B39|B3XM)/, 'B738'], [/^(A31|A32|A2\dN|A20N|A21N)/, 'A320'], [/^(E1|E7|E2)/, 'E175'], [/^CRJ/, 'CRJ9'], [/^BCS/, 'A320'],
  [/^B77/, 'B772'], [/^B78/, 'B789'], [/^(A33|A34|A35|A38)/, 'A359'],
];
const MISC = { B752: { L: 47, W: 38 }, B753: { L: 54, W: 38 }, B762: { L: 49, W: 48 }, B763: { L: 55, W: 48 }, B764: { L: 61, W: 52 }, B744: { L: 71, W: 64 }, B748: { L: 76, W: 68 }, MD11: { L: 61, W: 52, te: 1 }, A306: { L: 54, W: 45 } };
function shapeFor(t, cat) {
  if (t && T.TYPES[t]) return T.TYPES[t];
  if (t && MISC[t]) return MISC[t];
  for (const [re, k] of SHAPES) if (t && re.test(t) && T.TYPES[k]) return T.TYPES[k];
  if (cat === 'A1') return { L: 9, W: 11 };
  if (cat === 'A2') return { L: 15, W: 16 };
  if (cat === 'A7') return { L: 13, W: 12 };
  if (cat === 'A5') return { L: 64, W: 61 };
  return { L: 36, W: 34 };
}

// ---------- state ----------
const byHex = new Map();
const routes = new Map(); // callsign -> route | null
let uid = 900000, mode = 'live', feedOK = false, fails = 0, lastFeed = 0, cond = null;
try { const s = localStorage.getItem('tinydfw.traffic'); if (s === 'sim') mode = 'sim'; } catch (e) {}
const qm = new URLSearchParams(location.search).get('traffic');
if (qm === 'sim' || qm === 'live') mode = qm;

const AIRLINE_CS = /^[A-Z]{3}\d{1,4}[A-Z]?$/;
function routeFor(p) {
  const r = routes.get(p.cs);
  if (!r) return null;
  const ok = (r.o && r.o.iata === CFG.name) || (r.d && r.d.iata === CFG.name);
  // Route databases go stale; near the airport and low, only trust a route that involves this airport.
  if (!ok && p.altAgl < 10000 && p.dist < 25) return null;
  return r;
}
function classify(p) {
  const r = routeFor(p);
  p.route = r;
  const toApt = bearing(p.lat, p.lon, CFG.lat, CFG.lon);
  const closing = angDiff(p.trk, toApt) < 70;
  if (p.gnd) {
    p.dir = 'arr';
    p.ph = p.gs < 3 ? 'Stopped on the ground' : p.gs > 40 ? 'On the runway' : 'Taxiing';
    return;
  }
  let dir;
  if (r && r.d && r.d.iata === CFG.name) dir = 'arr';
  else if (r && r.o && r.o.iata === CFG.name) dir = 'dep';
  else if (p.altAgl < 9000 && p.dist < 25 && p.vs < -250 && closing) dir = 'arr';
  else if (p.altAgl < 9000 && p.dist < 20 && p.vs > 250 && !closing) dir = 'dep';
  else dir = 'over';
  p.dir = dir;
  const city = (x) => (x ? x.city || x.iata : '');
  const mi = Math.round(p.dist * 1.15078);
  if (dir === 'arr') {
    p.eta = Math.max(1, Math.round((p.dist / Math.max(p.gs, 120)) * 60 * 1.15 + (p.dist > 15 ? 3 : 1)));
    p.ph = p.altAgl < 2500 && p.dist < 8 ? 'On final · ' + mi + ' mi out' : (r ? 'Inbound from ' + city(r.o) : 'Inbound') + ' · ' + mi + ' mi out';
  } else if (dir === 'dep') {
    p.eta = null;
    p.ph = (r ? 'Departed for ' + city(r.d) : 'Climbing out') + ' · ' + mi + ' mi out';
  } else {
    p.eta = null;
    p.ph = (r && r.o && r.d ? r.o.iata + ' → ' + r.d.iata + ' · ' : 'Passing by · ') + mi + ' mi away';
  }
}
function posAt(p, now) {
  const dt = Math.min(45, Math.max(0, (now - p.t0) / 1000));
  const d = p.gs * 0.5144 * dt;
  const lat = p.lat0 + (d * Math.cos(p.trk * D2R)) / M_LAT;
  const lon = p.lon0 + (d * Math.sin(p.trk * D2R)) / (111320 * Math.cos(p.lat0 * D2R));
  const alt = p.gnd ? 0 : Math.max(0, p.alt0 + (p.vs * dt) / 60 - CFG.elev);
  return { lat, lon, alt };
}
function upsert(a, now) {
  let p = byHex.get(a.h);
  const fresh = !p;
  if (fresh) {
    p = { id: ++uid, live: true, hex: a.h, x: 0, y: 0, hdg: 0, v: 0, ex: 0, ey: 0, i: 0, d: 0, nodes: null, timer: 0, wait: 0, ga: 0, bt: 0 };
    byHex.set(a.h, p);
  }
  const before = fresh ? null : [p.x, p.y];
  p.cs = (a.cs || a.r || a.h).trim();
  p.reg = a.r || '';
  p.type = a.t || (a.cat === 'A7' ? 'Helicopter' : 'Aircraft');
  p.T = shapeFor(a.t, a.cat);
  p.lat0 = a.lat; p.lon0 = a.lon; p.alt0 = a.alt == null ? CFG.elev : a.alt;
  p.gnd = !!a.gnd; p.gs = a.gs || 0; p.trk = a.trk == null ? p.trk || 0 : a.trk; p.vs = a.vs || 0;
  p.t0 = now - (a.age || 0) * 1000; p.seen = now;
  p.altMsl = a.alt; p.lat = a.lat; p.lon = a.lon;
  p.altAgl = p.gnd ? 0 : Math.max(0, (a.alt || 0) - CFG.elev);
  p.dist = nm(a.lat, a.lon, CFG.lat, CFG.lon);
  p.al = airlineFor(p.cs, routes.get(p.cs));
  classify(p);
  const q = posAt(p, Date.now());
  const [nx, ny] = geo(q.lat, q.lon);
  if (before && Math.hypot(before[0] - nx, before[1] - ny) < 4000) { p.ex = before[0] - nx; p.ey = before[1] - ny; }
  else { p.ex = 0; p.ey = 0; p.x = nx; p.y = ny; p.hdg = headingAt(q.lat, q.lon, p.trk); p.alt = q.alt; }
  return p;
}
function headingAt(lat, lon, trk) {
  const [x0, y0] = geo(lat, lon);
  const [x1, y1] = geo(lat + (300 * Math.cos(trk * D2R)) / M_LAT, lon + (300 * Math.sin(trk * D2R)) / M_LON);
  return Math.atan2(y1 - y0, x1 - x0);
}
let lastTick = 0;
LIVE.tick = function () {
  const now = Date.now(), fdt = Math.min(0.2, (now - (lastTick || now)) / 1000);
  lastTick = now;
  if (!LIVE.on) return;
  const k = Math.exp(-fdt / 1.6);
  for (const p of byHex.values()) {
    const q = posAt(p, now);
    const [x, y] = geo(q.lat, q.lon);
    p.ex *= k; p.ey *= k;
    p.x = x + p.ex; p.y = y + p.ey;
    p.alt = q.alt;
    p.v = p.gs * 0.5144;
    const th = headingAt(q.lat, q.lon, p.trk);
    const dh = ((((th - p.hdg + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;
    p.hdg += Math.max(-fdt * 0.9, Math.min(fdt * 0.9, dh)) * (Math.abs(dh) > 2 ? 10 : 1);
  }
};

// ---------- modes ----------
function clearSim() {
  const ps = T.planes;
  for (let i = ps.length - 1; i >= 0; i--) {
    const p = ps[i];
    if (p.live || p.dir === 'park') continue;
    if (p.gate && p.gate.res === p) p.gate.res = null;
    ps.splice(i, 1);
  }
}
function clearLive() {
  const ps = T.planes;
  for (let i = ps.length - 1; i >= 0; i--) if (ps[i].live) ps.splice(i, 1);
  byHex.clear();
}
function setOn(on) {
  if (LIVE.on === on) return;
  LIVE.on = on;
  if (on) clearSim(); else clearLive();
  if (T.selected && !T.planes.includes(T.selected)) T.closeStrip();
  if (T.follow && !T.planes.includes(T.follow)) T.setFollow(null);
  paintMode(); paintAtis();
}
function paintMode() {
  const v = $('trafficV');
  if (v) v.textContent = mode === 'sim' ? 'Sim' : LIVE.on ? 'Live' : 'Sim*';
  const b = $('bTraffic');
  if (b) b.title = mode === 'sim' ? 'Simulated traffic. Tap for live traffic.' : LIVE.on ? 'Real aircraft from ADS-B. Tap for the simulation.' : 'Live feed unavailable, showing the simulation.';
  const ab = document.querySelector('#hud .about');
  if (ab) ab.textContent = ab.dataset.base + (LIVE.on ? ' Planes in the air are real, from ADS-B; parked planes are illustrative.' : ' Traffic is simulated right now.') + ' Tap anything.';
}

async function pollLive() {
  if (mode !== 'live' || document.hidden) return;
  try {
    const r = await fetch('/api/live?apt=' + APT, { cache: 'no-store' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const d = await r.json();
    if (!d || !Array.isArray(d.ac)) throw new Error('bad payload');
    fails = 0; feedOK = true; lastFeed = Date.now(); LIVE.src = d.src;
    if (!LIVE.on) { setOn(true); T.toast('Live traffic: real planes near ' + CFG.name + ' right now'); }
    const now = Date.now(), seen = new Set();
    for (const a of d.ac) {
      if (!a || a.lat == null || /^C/.test(a.cat || '')) continue;
      const dist = nm(a.lat, a.lon, CFG.lat, CFG.lon);
      if (a.gnd && dist > 3) continue; // other airports' ramps
      const p = upsert(a, now);
      seen.add(a.h);
      if (!T.planes.includes(p)) T.planes.push(p);
    }
    for (const [h, p] of byHex) {
      if (seen.has(h) || now - p.seen < 40000) continue;
      byHex.delete(h);
      const i = T.planes.indexOf(p); if (i >= 0) T.planes.splice(i, 1);
    }
    enrich();
    paintLists();
  } catch (e) {
    fails++;
    if (fails >= 2 && LIVE.on) { setOn(false); T.toast('Live feed is down. Showing simulated traffic for now.'); }
    else if (fails === 2 && mode === 'live' && !feedOK) T.toast('Live feed is unavailable. Showing simulated traffic for now.');
    feedOK = false; paintMode();
  }
}
let enriching = false;
async function enrich() {
  if (enriching) return;
  const want = [...byHex.values()].filter((p) => AIRLINE_CS.test(p.cs) && !routes.has(p.cs)).sort((a, b) => a.dist - b.dist).slice(0, 40).map((p) => p.cs);
  if (!want.length) return;
  enriching = true;
  try {
    const r = await fetch('/api/routes', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ cs: want }) });
    if (!r.ok) throw new Error('routes ' + r.status);
    const d = await r.json();
    for (const cs of want) routes.set(cs, (d.routes && d.routes[cs]) || null);
    for (const p of byHex.values()) { if (p.al.ext && routes.get(p.cs)) { delete alCache[p.al.c]; p.al = airlineFor(p.cs, routes.get(p.cs)); } classify(p); }
    paintLists();
  } catch (e) { /* routes are a nice-to-have */ }
  enriching = false;
}

// ---------- strip for real planes ----------
LIVE.strip = function (p) {
  const r = p.route;
  $('sCall').textContent = r && r.iata && /\d/.test(r.iata) && r.aliata ? r.iata : p.cs;
  $('sAl').textContent = p.al.n + ' · ' + p.type + (p.reg && p.reg !== p.cs ? ' · ' + p.reg : '');
  $('sRoute').textContent = r && r.o && r.d ? r.o.iata + ' → ' + r.d.iata : p.dir === 'arr' ? '→ ' + CFG.name : p.dir === 'dep' ? CFG.name + ' →' : 'Nearby';
  $('sPhase').textContent = p.ph + (p.eta ? ' · lands in ~' + p.eta + ' min' : '');
  $('sAlt').textContent = p.gnd ? 'Ground' : fmtN(Math.round((p.altMsl || 0) / 100) * 100) + ' ft';
  $('sSpd').textContent = Math.round(p.gs) + ' kt';
  const g = $('sGate'); g.previousElementSibling.textContent = 'Live'; g.textContent = Math.max(0, Math.round((Date.now() - p.t0) / 1000)) + 's ago';
};
LIVE.unstrip = function () { const g = $('sGate'); if (g) g.previousElementSibling.textContent = 'Gate'; };

// ---------- conditions: ATIS line, banner, tower ----------
function local(ms, opts) {
  return new Intl.DateTimeFormat('en-US', Object.assign({ timeZone: CFG.tz, hour: 'numeric', minute: '2-digit' }, opts || {})).format(new Date(ms));
}
function tafTime(s) {
  if (!s) return null;
  const d = new Date(), day = +s.slice(0, 2), h = +s.slice(2, 4), mi = +s.slice(4, 6) || 0;
  let t = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), day, h, mi);
  if (day < d.getUTCDate() - 15) t = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, day, h, mi);
  return t;
}
const windTxt = (w) => (!w ? '' : w.kt === 0 ? 'calm wind' : (w.dir == null ? 'variable' : String(w.dir).padStart(3, '0') + '°') + ' ' + w.kt + (w.gust ? 'G' + w.gust : '') + ' kt');
function status() {
  const f = cond && cond.faa;
  if (!f) return null;
  const order = ['Closure', 'Ground stop', 'Ground delay', 'Departure delays', 'Arrival delays', 'Deicing'];
  const items = f.here.slice().sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind));
  return items;
}
function paintAtis() {
  const el = $('atis');
  if (!el) return;
  if (!el.dataset.base) el.dataset.base = el.innerHTML;
  const m = cond && cond.metar;
  if (!m) { el.innerHTML = el.dataset.base.replace('simulated traffic', LIVE.on ? 'live traffic' : 'simulated traffic'); return; }
  const cfg = cond.faa && cond.faa.config;
  const flow = m.wind && m.wind.dir != null && m.wind.kt > 3 ? CFG.flow(m.wind.dir) : '';
  const parts = [
    '<span class="k">ATIS</span> ' + esc(local(m.time)),
    flow && esc(flow),
    cfg && cfg.arr ? 'landing <span class="k">' + esc(cfg.arr.replace(/\//g, ' ')) + '</span>' : '',
    cfg && cfg.dep ? 'departing <span class="k">' + esc(cfg.dep.replace(/\//g, ' ')) + '</span>' : '',
    esc(windTxt(m.wind)),
    m.visSm != null ? esc((m.visSm >= 10 ? '10+' : m.visSm) + ' mi') : '',
    m.tempF != null ? esc(m.tempF + '°F') : '',
    '<span class="k">' + esc(m.cat || '') + '</span>',
    LIVE.on ? 'live traffic' : 'simulated traffic',
  ].filter(Boolean);
  el.innerHTML = parts.join(' · ');
}
function paintConditions() {
  const items = status() || [];
  const top = items.find((i) => i.kind !== 'Deicing');
  LIVE.stop = top ? (top.kind === 'Closure' ? 'Airport closure' : top.kind) + (top.avg ? ' · ' + top.avg.replace(' min avg', ' min') : top.reason ? ' · ' + top.reason : '') : '';
  const m = cond && cond.metar;
  const f = m && m.wind && m.wind.dir != null && m.wind.kt > 3 ? CFG.flow(m.wind.dir).toLowerCase() : '';
  LIVE.tower = m ? 'Right now (live): ' + [f, windTxt(m.wind), m.sky ? m.sky.toLowerCase() : '', top ? 'FAA reports ' + top.kind.toLowerCase() : 'no FAA delay programs'].filter(Boolean).join(', ') + '.' : '';
  paintAtis();
  paintTravel();
}
async function pollConditions() {
  if (document.hidden && cond) return;
  try {
    const r = await fetch('/api/conditions?apt=' + APT);
    if (!r.ok) throw new Error();
    cond = await r.json();
    paintConditions();
  } catch (e) { /* keep the last good conditions */ }
}

// ---------- Travel panel ----------
const css = document.createElement('style');
css.textContent = `
#travel{bottom:calc(env(safe-area-inset-bottom,0px) + 74px);padding:14px 16px;max-height:min(70vh,640px);overflow:auto;width:min(460px,calc(100vw - 24px))}
#travel h2{margin:0;font-size:18px;font-weight:700;display:flex;justify-content:space-between;align-items:baseline;gap:8px}
#travel h2 small{font:500 11px var(--mono);color:var(--muted)}
#travel h3{margin:14px 0 6px;font:600 10.5px var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--amber)}
#travel p,#travel li{font-size:12.5px;line-height:1.45;color:var(--muted);margin:0}
#travel b{color:var(--ink);font-weight:600}
#travel .st{display:flex;gap:10px;align-items:flex-start;margin-top:10px;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.05);border:1px solid var(--line)}
#travel .st .dot{width:10px;height:10px;border-radius:50%;margin-top:4px;flex:0 0 auto;background:#3ecf8e;box-shadow:0 0 0 3px rgba(62,207,142,.2)}
#travel .st.warn .dot{background:var(--amber);box-shadow:0 0 0 3px rgba(255,181,71,.2)}
#travel .st.bad .dot{background:var(--red);box-shadow:0 0 0 3px rgba(255,95,87,.2)}
#travel ul{list-style:none;margin:0;padding:0;display:grid;gap:4px}
#travel li.f{display:grid;grid-template-columns:auto 1fr auto;gap:8px;align-items:center;padding:6px 8px;border-radius:8px;background:rgba(255,255,255,.04);cursor:pointer;font-family:var(--mono);font-size:11.5px}
#travel li.f:hover{background:rgba(255,181,71,.12)}
#travel li.f .cs{color:var(--ink);font-weight:600}
#travel li.f .t{color:var(--amber);white-space:nowrap}
#travel li.f .w{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#travel form{display:flex;gap:6px}
#travel input{flex:1;min-width:0;font:500 13px var(--mono);background:rgba(255,255,255,.06);border:1px solid var(--line);color:var(--ink);border-radius:9px;padding:8px 10px;text-transform:uppercase}
#travel input:focus{outline:2px solid var(--amber);outline-offset:1px}
#travel .res{margin-top:8px}
#travel .res .card{padding:10px 12px;border-radius:10px;background:var(--strip);color:var(--strip-ink);font-family:var(--mono);font-size:12px;line-height:1.5}
#travel .res .card b{color:var(--strip-ink)}
#travel .res .card .big{font-size:18px;font-weight:600}
#travel .res .card .acts{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}
#travel .res .card a,#travel .res .card button{font:600 12px var(--display);border:1px solid #bfae86;background:#fff8e6;color:var(--strip-ink);padding:6px 10px;border-radius:7px;cursor:pointer;text-decoration:none}
#travel .links{display:flex;flex-wrap:wrap;gap:6px}
#travel .links a{font:600 12px var(--display);color:var(--ink);background:rgba(255,255,255,.06);border:1px solid var(--line);border-radius:999px;padding:6px 10px;text-decoration:none}
#travel .links a:hover{border-color:rgba(255,181,71,.6);color:var(--amber)}
#travel .fine{font-size:11px;margin-top:12px;opacity:.85}
#travel .x{background:none;border:0;color:var(--muted);font-size:20px;cursor:pointer;line-height:1;padding:0 4px}
#bar button.travel{background:var(--amber);color:var(--amber-ink)}
#bar button.travel:hover{background:#ffc46b}
`;
document.head.appendChild(css);

const bar = $('bar');
const bTravel = document.createElement('button');
bTravel.id = 'bTravel'; bTravel.className = 'travel'; bTravel.textContent = 'Travel';
bTravel.setAttribute('aria-controls', 'travel'); bTravel.setAttribute('aria-expanded', 'false');
bar.insertBefore(bTravel, bar.firstChild);
const bTraffic = document.createElement('button');
bTraffic.id = 'bTraffic'; bTraffic.innerHTML = 'Traffic<span class="v" id="trafficV">…</span>';
bar.insertBefore(bTraffic, $('bLog'));
const about = document.querySelector('#hud .about');
if (about) about.dataset.base = about.textContent.replace(/\s*Traffic is simulated for now\./, '').replace(/\s*Tap anything\./, '');

const panel = document.createElement('div');
panel.id = 'travel'; panel.className = 'sheet glass'; panel.hidden = true;
panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Travel info for ' + CFG.name);
panel.innerHTML = `
<h2><span>${CFG.name} for travellers <small id="tvUpd"></small></span><button class="x" id="tvX" aria-label="Close">×</button></h2>
<div id="tvStatus"></div>
<h3>Find my flight</h3>
<form id="tvForm" autocomplete="off"><input id="tvIn" maxlength="10" placeholder="AA 1234" aria-label="Flight number"><button class="btn primary" type="submit">Find</button></form>
<div class="res" id="tvRes"></div>
<h3>Landing soon</h3><ul id="tvArr"><li>Waiting for live traffic…</li></ul>
<h3>Just departed</h3><ul id="tvDep"><li>Waiting for live traffic…</li></ul>
<h3>Weather</h3><div id="tvWx"><p>Loading…</p></div>
<h3>Delays at other airports</h3><ul id="tvElse"><li>Loading…</li></ul>
<h3>Handy links</h3>
<div class="links">
  <a href="${CFG.site}" target="_blank" rel="noopener">${CFG.name} official site</a>
  <a href="https://www.flightaware.com/live/airport/${CFG.icao}" target="_blank" rel="noopener">Departures & arrivals board</a>
  <a href="https://www.tsa.gov/mytsa" target="_blank" rel="noopener">TSA wait times (MyTSA)</a>
  <a href="https://nasstatus.faa.gov/" target="_blank" rel="noopener">FAA airport status</a>
</div>
<p class="fine">Live positions from ADS-B (adsb.lol, OpenSky). Routes from adsbdb and can be out of date. Weather from NOAA, delays from the FAA, alerts from the National Weather Service. For fun and planning, not navigation. Always check gates and times with your airline.</p>`;
document.body.appendChild(panel);

function openTravel(v) {
  if (v) { T.hideSheets(); if (T.selected) T.closeStrip(); if (small() && window.__concierge) { if (!$('cPanel').hidden) window.__concierge.openPanel(false); window.__concierge.hideGreet(false); } }
  panel.hidden = !v;
  bTravel.setAttribute('aria-expanded', String(v));
  if (v) { paintTravel(); paintLists(); }
}
bTravel.onclick = () => openTravel(panel.hidden);
$('tvX').onclick = () => openTravel(false);
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) openTravel(false); });
const small = () => matchMedia('(max-width:640px)').matches;
const mo = new MutationObserver(() => { if (['stripWrap', 'infoWrap', 'log'].some((id) => $(id) && !$(id).hidden) || (small() && $('cPanel') && !$('cPanel').hidden)) openTravel(false); });
['stripWrap', 'infoWrap', 'log', 'cPanel'].forEach((id) => $(id) && mo.observe($(id), { attributes: true, attributeFilter: ['hidden'] }));

bTraffic.onclick = () => {
  mode = mode === 'live' ? 'sim' : 'live';
  try { localStorage.setItem('tinydfw.traffic', mode); } catch (e) {}
  if (mode === 'sim') { setOn(false); T.toast('Simulated traffic. Storms and go-arounds are all yours.'); }
  else { T.toast('Switching to live traffic…'); pollLive(); }
  paintMode();
};

function showOnMap(p) {
  openTravel(false);
  T.openStrip(p); T.setFollow(p);
  if (T.cam.s < 0.12) T.cam.s = 0.16;
}
function flightRow(p, right) {
  const li = document.createElement('li');
  li.className = 'f';
  const r = p.route;
  const where = p.dir === 'arr' ? (r && r.o ? 'from ' + (r.o.city || r.o.iata) : p.al.n) : r && r.d ? 'to ' + (r.d.city || r.d.iata) : p.al.n;
  li.innerHTML = `<span class="cs">${esc(p.cs)}</span><span class="w">${esc(where)} · ${esc(p.type)}</span><span class="t">${esc(right)}</span>`;
  li.onclick = () => showOnMap(p);
  return li;
}
function paintLists() {
  if (panel.hidden) return;
  const arrEl = $('tvArr'), depEl = $('tvDep');
  if (!LIVE.on) {
    const msg = '<li>' + (mode === 'sim' ? 'Switch Traffic to Live to see real flights.' : 'Live feed unavailable right now.') + '</li>';
    arrEl.innerHTML = msg; depEl.innerHTML = msg; return;
  }
  const all = [...byHex.values()].filter((p) => AIRLINE_CS.test(p.cs) || p.T.L > 25);
  const arr = all.filter((p) => p.dir === 'arr' && !p.gnd && p.eta).sort((a, b) => a.eta - b.eta).slice(0, 6);
  const dep = all.filter((p) => p.dir === 'dep' && !p.gnd).sort((a, b) => a.dist - b.dist).slice(0, 5);
  arrEl.innerHTML = ''; depEl.innerHTML = '';
  if (!arr.length) arrEl.innerHTML = '<li>Nobody on approach in the live feed right now.</li>';
  for (const p of arr) arrEl.appendChild(flightRow(p, '~' + p.eta + ' min'));
  if (!dep.length) depEl.innerHTML = '<li>No departures climbing out in the live feed right now.</li>';
  for (const p of dep) depEl.appendChild(flightRow(p, fmtN(Math.round((p.altMsl || 0) / 100) * 100) + ' ft'));
}
function paintTravel() {
  if (panel.hidden) return;
  $('tvUpd').textContent = cond ? 'updated ' + local(cond.now) : '';
  const items = status();
  const st = $('tvStatus');
  if (!cond) st.innerHTML = '<div class="st warn"><span class="dot"></span><p>Loading live airport status…</p></div>';
  else if (!items) st.innerHTML = '<div class="st warn"><span class="dot"></span><p><b>FAA status unavailable right now.</b> Check with your airline.</p></div>';
  else {
    const bad = items.some((i) => /Ground stop|Closure/.test(i.kind)), warn = items.length > 0;
    const head = !items.length ? `<b>No FAA delays reported at ${CFG.name}.</b> Individual flights can still run late.` :
      items.map((i) => `<b>${esc(i.kind)}</b>${i.avg ? ' · ' + esc(i.avg) : ''}${i.reason ? ' · ' + esc(i.reason) : ''}${i.trend ? ' · ' + esc(i.trend) : ''}`).join('<br>');
    const cfg = cond.faa.config;
    const rw = cfg && (cfg.arr || cfg.dep) ? `<br>Landing ${esc(cfg.arr || '?')} · departing ${esc(cfg.dep || '?')}` : '';
    const al = (cond.alerts || []).map((a) => `<br><b style="color:var(--red)">${esc(a.event)}</b>${a.ends ? ' until ' + esc(local(Date.parse(a.ends), { weekday: 'short' })) : ''}`).join('');
    st.innerHTML = `<div class="st ${bad ? 'bad' : warn ? 'warn' : ''}"><span class="dot"></span><p>${head}${rw}${al}</p></div>`;
  }
  const m = cond && cond.metar, taf = cond && cond.taf;
  let wx = '';
  if (m) wx += `<p><b>${m.tempF ?? '?'}°F</b> · ${esc(windTxt(m.wind))} · ${m.visSm >= 10 ? '10+' : esc(m.visSm)} mi visibility · ${esc(m.sky)}${m.wx ? ' · ' + esc(m.wx) : ''} · <b>${esc(m.cat)}</b> <span style="opacity:.7">(observed ${esc(local(m.time))})</span></p>`;
  if (taf && taf.periods && taf.periods.length) {
    wx += '<ul style="margin-top:6px">' + taf.periods.slice(0, 5).map((p) => {
      const t = tafTime(p.from);
      const when = p.kind === 'base' ? 'Now' : (p.kind === 'tempo' ? 'At times from ' : p.kind === 'chance' ? 'Chance from ' : p.kind === 'becmg' ? 'Becoming, from ' : 'From ') + (t ? local(t, { weekday: 'short' }) : '');
      const bits = [p.wind && windTxt(p.wind), p.visSm != null && p.visSm < 6 ? p.visSm + ' mi vis' : '', p.ceilingFt ? 'clouds at ' + fmtN(p.ceilingFt) + ' ft' : '', p.wx].filter(Boolean);
      return `<li><b>${esc(when)}</b>: ${esc(bits.join(', ') || 'no big change')}</li>`;
    }).join('') + '</ul>';
  }
  $('tvWx').innerHTML = wx || '<p>Weather unavailable right now.</p>';
  const el = $('tvElse');
  const list = cond && cond.faa ? cond.faa.elsewhere : null;
  el.innerHTML = !list ? '<li>Unavailable right now.</li>' : !list.length ? '<li>No FAA delay programs anywhere in the US right now.</li>' :
    list.slice(0, 10).map((d) => `<li><b>${esc(d.apt)}</b> ${esc(d.kind.toLowerCase())}${d.avg ? ', ' + esc(d.avg) : ''}${d.reason ? ' <span style="opacity:.7">(' + esc(d.reason) + ')</span>' : ''}</li>`).join('');
}

async function findFlight(q) {
  const res = $('tvRes');
  q = (q || '').trim();
  if (!q) return;
  try { localStorage.setItem('tinydfw.flight', q); } catch (e) {}
  res.innerHTML = '<p>Looking…</p>';
  try {
    const r = await fetch('/api/flight?apt=' + APT + '&q=' + encodeURIComponent(q));
    const d = await r.json();
    if (!r.ok) { res.innerHTML = '<p>' + esc(d.error || 'Could not look that up.') + '</p>'; return; }
    const rt = d.route, lv = d.live;
    const name = rt && rt.iata && rt.aliata ? rt.iata : d.query;
    const lines = [`<div class="big">${esc(name)}</div>`];
    if (rt && rt.airline) lines.push(esc(rt.airline) + (d.cs !== name ? ' · callsign ' + esc(d.cs) : ''));
    if (rt && rt.o && rt.d) lines.push(`<b>${esc(rt.o.iata)}</b> ${esc(rt.o.city)} → <b>${esc(rt.d.iata)}</b> ${esc(rt.d.city)} <span style="opacity:.7">(usual route)</span>`);
    let p = null;
    if (lv) {
      p = byHex.get(lv.h) || null;
      if (lv.gnd) lines.push(`On the ground, ${fmtN(lv.distNm * 1.15078)} mi from ${CFG.name}.`);
      else lines.push(`<b>In the air</b> · ${fmtN(Math.round(lv.alt / 100) * 100)} ft · ${Math.round(lv.gs)} kt · ${fmtN(lv.distNm * 1.15078)} mi from ${CFG.name}`);
      if (lv.etaMin) lines.push(`<b>Lands at ${CFG.name} in about ${lv.etaMin} min</b> (rough estimate, ~${esc(local(Date.now() + lv.etaMin * 60000))})`);
    } else lines.push('Not airborne right now, or not broadcasting ADS-B. If it is scheduled later today, check your airline for the latest.');
    lines.push(`<div class="acts">${p && LIVE.on ? '<button type="button" id="tvShow">Show on map</button>' : ''}<a href="https://www.flightaware.com/live/flight/${encodeURIComponent(d.cs)}" target="_blank" rel="noopener">Full status</a></div>`);
    res.innerHTML = `<div class="card">${lines.join('<br>')}</div>`;
    const b = $('tvShow'); if (b && p) b.onclick = () => showOnMap(p);
  } catch (e) { res.innerHTML = '<p>Could not reach the flight lookup. Try again in a bit.</p>'; }
}
$('tvForm').addEventListener('submit', (e) => { e.preventDefault(); findFlight($('tvIn').value); });
try { const f = localStorage.getItem('tinydfw.flight'); if (f) $('tvIn').value = f; } catch (e) {}

// ---------- go ----------
paintMode(); paintAtis();
pollConditions();
pollLive();
setInterval(pollLive, 10000);
setInterval(pollConditions, 180000);
setInterval(paintLists, 5000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { pollLive(); if (!cond || Date.now() - cond.now > 180000) pollConditions(); } });
if (new URLSearchParams(location.search).has('travel')) openTravel(true);
window.__live = { byHex, routes, geo, openTravel, findFlight, get mode() { return mode; }, get cond() { return cond; } };
})();
