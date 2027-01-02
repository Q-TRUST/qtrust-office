import * as THREE from './three.module.min.js';
import { OrbitControls } from './OrbitControls.js';
import { RoomEnvironment } from './RoomEnvironment.js';
import { OPEN as OPEN0, DONE as DONE0, DEPTS, SNAPSHOT_DATE } from './tasks.js?v=20270102d';
let OPEN = OPEN0, DONE = DONE0, SNAP = SNAPSHOT_DATE + ' (احتياطي)', LIVE_SIG = '';
async function loadLive() {
  const r = await fetch('https://yggtdcqgcvfkioxxqwja.supabase.co/rest/v1/qt_office_tasks?select=id,kind,dept,status,priority,client,title,n,synced_at', { headers: { apikey: 'sb_publishable_l_HFKhwbNF3Zfu63_P4I6A_RMvA3d6m' }, signal: AbortSignal.timeout(5000) });
  if (!r.ok) throw 0; let rows = await r.json(); if (!rows.length) throw 0; const mx = rows.reduce((m, x) => x.synced_at > m ? x.synced_at : m, ''); rows = rows.filter(x => x.synced_at === mx);
  return rows;
}
const SBH = { apikey: 'sb_publishable_l_HFKhwbNF3Zfu63_P4I6A_RMvA3d6m' };
let EVENTS = [{ event_date: '2027-01-12', title: 'خطة لينكد إن الجديدة', dept: 'Marketing', note: '' }, { event_date: '2027-03-18', title: 'رفع شورتات يوتيوب', dept: 'Marketing', note: '' }];
try { const r = await fetch('https://yggtdcqgcvfkioxxqwja.supabase.co/rest/v1/qt_office_events?select=event_date,title,dept,note&order=event_date.asc', { headers: SBH, signal: AbortSignal.timeout(5000) }); if (r.ok) { const e = await r.json(); if (e.length) EVENTS = e; } } catch (e) { }
try {
  const rows = await loadLive();
  OPEN = rows.filter(x => x.kind === 'open').map(x => [x.dept, x.status, x.priority, x.client, x.title, x.id]);
  DONE = {}; rows.filter(x => x.kind === 'done').forEach(x => DONE[x.dept] = x.n);
  const d = new Date(rows[0].synced_at);
  SNAP = d.toLocaleString('ar-EG', { dateStyle: 'medium', timeStyle: 'short' }); LIVE_SIG = JSON.stringify(rows.map(x => [x.kind, x.dept, x.status, x.title, x.n]));
} catch (e) { }
setInterval(async () => { if (!LIVE_SIG) return; try { const rows = await loadLive(); const sig = JSON.stringify(rows.map(x => [x.kind, x.dept, x.status, x.title, x.n])); if (sig !== LIVE_SIG) location.reload(); } catch (e) { } }, 300000);

const SB_URL = 'https://yggtdcqgcvfkioxxqwja.supabase.co';
const SB_KEY = 'sb_publishable_l_HFKhwbNF3Zfu63_P4I6A_RMvA3d6m';
const mobile = matchMedia('(max-width:759px)').matches || /iPhone|iPad|Android/.test(navigator.userAgent);
const $ = id => document.getElementById(id);
$('snap').textContent = 'آخر تحديث للمهام: ' + SNAP;

// ---------- renderer / scene ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.75 : 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.92;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();
scene.background = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 256; const x = c.getContext('2d'); const gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#cfd9ee'); gr.addColorStop(0.6, '#f0eaef'); gr.addColorStop(1, '#e9dfe7'); x.fillStyle = gr; x.fillRect(0, 0, 4, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
scene.fog = new THREE.Fog(0xf0eaef, 120, 260);
const camera = new THREE.PerspectiveCamera(mobile ? 55 : 40, innerWidth / innerHeight, 0.5, 400);
const HOME = { pos: new THREE.Vector3(0, 50, 54), tgt: new THREE.Vector3(0, 0, 2) };
if (mobile) HOME.pos.set(0, 128, 98);
camera.position.copy(HOME.pos);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.copy(HOME.tgt);
controls.enableDamping = true; controls.dampingFactor = 0.08;
controls.maxPolarAngle = 1.38; controls.minDistance = 8; controls.maxDistance = 230;
controls.screenSpacePanning = false;

const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
scene.add(new THREE.HemisphereLight(0xfff4ee, 0xb9a9b6, 0.6));
const sun = new THREE.DirectionalLight(0xfff1e0, 2.1);
sun.position.set(-30, 60, 40); sun.castShadow = true;
sun.shadow.mapSize.set(mobile ? 1024 : 2560, mobile ? 1024 : 2560);
Object.assign(sun.shadow.camera, { left: -58, right: 58, top: 40, bottom: -40, near: 10, far: 160 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
scene.add(sun);
const fill = new THREE.DirectionalLight(0xd8e0ff, 0.45); fill.position.set(40, 30, -20); scene.add(fill);

// ---------- helpers ----------
const matCache = {};
function M(c, o = {}) { const k = c + JSON.stringify(o); return matCache[k] || (matCache[k] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, metalness: 0.03, envMapIntensity: 0.25, ...o })); }
function box(w, h, d, mat, x = 0, y = 0, z = 0, parent) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent && parent.add(m); return m; }
function cyl(rt, rb, h, mat, x, y, z, parent, seg = 14) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent && parent.add(m); return m; }
function textTex(lines, w, h, bg, opts = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((l, i) => { g.font = l.font; g.fillStyle = l.color; g.fillText(l.t, w / 2, l.y); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const WOOD = M(0xc8a47a), WHITE = M(0xf6f3f5), DARK = M(0x2c2530), PLUM = M(0x6C4B63), GREY = M(0xcfc7cd), GLASS = new THREE.MeshStandardMaterial({ color: 0xbfd8e6, transparent: true, opacity: 0.28, roughness: 0.1 });
const leds = [];

// ---------- floor / building ----------
const slab = box(86, 1, 52, M(0x2f2630), 0, -0.55, 0, scene); slab.receiveShadow = true;
const carpet = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#e8e0e6'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#e1d8df'; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(21, 12); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const floor = new THREE.Mesh(new THREE.PlaneGeometry(82, 46), new THREE.MeshStandardMaterial({ map: carpet, roughness: 0.95 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
// hall runner
const runner = new THREE.Mesh(new THREE.PlaneGeometry(76, 5), M(0x6C4B63, { roughness: 1 })); runner.rotation.x = -Math.PI / 2; runner.position.y = 0.02; runner.receiveShadow = true; scene.add(runner);
const decal = new THREE.Mesh(new THREE.PlaneGeometry(16, 3), new THREE.MeshBasicMaterial({ map: textTex([{ t: 'Q-TRUST', font: 'bold 150px sans-serif', color: '#f3e9f0', y: 90 }], 800, 150, null), transparent: true, opacity: 0.9 })); decal.rotation.x = -Math.PI / 2; decal.position.set(0, 0.06, 0); scene.add(decal);
box(82, 3.2, 0.5, M(0xf3eef2), 0, 1.6, -23.2, scene); // outer back wall
box(0.5, 3.2, 46, M(0xf3eef2), -41.2, 1.6, 0, scene); box(0.5, 3.2, 46, M(0xf3eef2), 41.2, 1.6, 0, scene);
box(82, 0.25, 0.6, PLUM, 0, 0.12, 23.1, scene);

// ---------- rooms ----------
const ROOMS = [
  { id: 'Technical & Developer', x0: -40, x1: -22, z0: -22, z1: -6, c: 0xdde8ee, shirt: 0x2f6f8f, k: 'dept' },
  { id: 'Management', x0: -22, x1: -4, z0: -22, z1: -6, c: 0xe9dde6, shirt: 0x352731, k: 'dept', chairman: true },
  { id: 'Marketing', x0: -4, x1: 14, z0: -22, z1: -6, c: 0xf6e3dc, shirt: 0xd9644a, k: 'dept' },
  { id: 'Sales', x0: 14, x1: 28, z0: -22, z1: -6, c: 0xf6eed6, shirt: 0xe0a030, k: 'dept' },
  { id: 'Finance', x0: 28, x1: 40, z0: -22, z1: -6, c: 0xdcefe4, shirt: 0x3f8f6b, k: 'dept' },
  { id: 'Web', x0: -40, x1: -28, z0: 6, z1: 22, c: 0xe6e0f3, shirt: 0x7a5cc7, k: 'dept' },
  { id: 'IT', x0: -28, x1: -16, z0: 6, z1: 22, c: 0xdfe3e8, shirt: 0x3a4a5c, k: 'dept' },
  { id: 'Reception', x0: -16, x1: 0, z0: 6, z1: 22, c: 0xf0e6ee, shirt: 0xc45f8f, k: 'reception' },
  { id: 'Meeting Room', x0: 0, x1: 14, z0: 6, z1: 22, c: 0xe4e4ea, k: 'meeting' },
  { id: 'Buffet', x0: 14, x1: 28, z0: 6, z1: 22, c: 0xf2e6d8, k: 'buffet' },
  { id: 'Freelance', x0: 28, x1: 40, z0: 6, z1: 22, c: 0xdfeee9, shirt: 0x5b8f9a, k: 'dept' },
];
const stat = {};
DEPTS.forEach(d => stat[d] = { working: 0, waiting: 0, pending: 0, done: DONE[d] || 0, list: [] });
OPEN.forEach(([d, s, p, c, t, id]) => { const o = stat[d]; if (!o) return; if (s === 'working') o.working++; else if (s === 'waiting') o.waiting++; else o.pending++; o.list.push({ s, p, c, t, id }); });
function stateOf(d) { const o = stat[d]; if (!o) return 'done'; return o.waiting ? 'waiting' : o.working ? 'working' : o.pending ? 'pending' : 'done'; }
const SCOL = { waiting: 0xf59e0b, working: 0x3b82f6, pending: 0x94a3b8, done: 0x22a06b };
const SAR = { waiting: 'مستني قرارك', working: 'شغال', pending: 'مهام مفتوحة', done: 'خلصان' };

// ---------- props ----------
function monitorTex(col) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 80; const g = c.getContext('2d');
  g.fillStyle = '#16121a'; g.fillRect(0, 0, 128, 80); g.fillStyle = '#' + col.toString(16).padStart(6, '0'); g.fillRect(0, 0, 128, 10);
  for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#8fb0ff' : '#cfc3d6'; g.fillRect(8, 18 + i * 10, 30 + (i * 37) % 70, 4); }
  g.fillStyle = '#' + col.toString(16).padStart(6, '0') + 'aa'; g.fillRect(86, 20, 32, 40);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function monitor(parent, x, y, z, col, ry = Math.PI, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s);
  box(0.16, 0.2, 0.1, DARK, 0, 0.1, 0, g); box(0.7, 0.42, 0.04, DARK, 0, 0.42, 0, g);
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.36), new THREE.MeshBasicMaterial({ map: monitorTex(col) })); sc.position.set(0, 0.42, 0.025); g.add(sc);
  parent.add(g); return g;
}
function desk(parent, x, z, w = 1.9, mat = WOOD) {
  box(w, 0.07, 0.95, mat, x, 0.78, z, parent);
  box(0.06, 0.75, 0.85, WHITE, x - w / 2 + 0.05, 0.38, z, parent); box(0.06, 0.75, 0.85, WHITE, x + w / 2 - 0.05, 0.38, z, parent);
  box(w - 0.1, 0.4, 0.04, WHITE, x, 0.55, z - 0.4, parent);
  box(0.5, 0.02, 0.18, DARK, x, 0.83, z + 0.2, parent); // keyboard
}
function chair(parent, x, z, ry = 0, col = 0x3a3340) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; const m = M(col);
  box(0.55, 0.09, 0.55, m, 0, 0.45, 0, g); box(0.55, 0.62, 0.08, m, 0, 0.8, -0.27, g); cyl(0.04, 0.04, 0.4, DARK, 0, 0.22, 0, g, 8); cyl(0.3, 0.3, 0.04, DARK, 0, 0.03, 0, g, 5); parent.add(g); return g;
}
function plant(parent, x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s);
  cyl(0.28, 0.2, 0.5, M(0xf3eef2), 0, 0.25, 0, g, 10);
  [[0, 0.95, 0, 0.42], [0.16, 0.7, 0.1, 0.3], [-0.16, 0.75, -0.08, 0.32]].forEach(([a, b, c, r]) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), M(0x3f9a62)); m.position.set(a, b, c); m.castShadow = true; g.add(m); });
  parent.add(g);
}
function shelf(parent, x, z, w = 2.4, h = 2.2, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
  box(w, h, 0.45, M(0x9a7857), 0, h / 2, 0, g);
  const cols = [0x6C4B63, 0xc45f8f, 0x3b82f6, 0xe0a030, 0x3f8f6b, 0xf3eef2];
  for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) box(0.14, 0.38, 0.3, M(cols[(i + r) % 6]), -w / 2 + 0.2 + i * (w - 0.3) / 9, 0.35 + r * 0.52, 0.12, g);
  parent.add(g);
}
function board(parent, x, y, z, w, h, tex, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry;
  box(w + 0.1, h + 0.1, 0.06, DARK, 0, 0, 0, g);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex })); p.position.z = 0.04; g.add(p); parent.add(g);
}
function rack(parent, x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
  box(0.8, 2, 0.8, DARK, 0, 1, 0, g);
  for (let i = 0; i < 8; i++) { box(0.7, 0.14, 0.04, M(0x3d3544), 0, 0.3 + i * 0.22, 0.4, g); const l = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.03), new THREE.MeshBasicMaterial({ color: 0x22ff88 })); l.position.set(-0.25 + (i % 3) * 0.08, 0.3 + i * 0.22, 0.43); g.add(l); leds.push({ m: l, ph: Math.random() * 6 }); }
  parent.add(g);
}
function sofa(parent, x, z, ry = 0, col = 0x6C4B63, w = 2.2) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; const m = M(col);
  box(w, 0.4, 0.9, m, 0, 0.3, 0, g); box(w, 0.6, 0.25, m, 0, 0.7, -0.35, g); box(0.22, 0.55, 0.9, m, -w / 2 + 0.11, 0.5, 0, g); box(0.22, 0.55, 0.9, m, w / 2 - 0.11, 0.5, 0, g); parent.add(g);
}
function lamp(parent, x, z) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.04, 16), new THREE.MeshBasicMaterial({ color: 0xfff6e6 })); m.position.set(x, 2.95, z); parent.add(m); }
function rug(parent, cx, cz, w, d, col) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), M(col, { roughness: 1 })); m.rotation.x = -Math.PI / 2; m.position.set(cx, 0.045, cz); m.receiveShadow = true; parent.add(m); }

// ---------- characters ----------
const SKIN = [0xf0c9a8, 0xd9a47d, 0xb67f58, 0x8d5a3b, 0xf3d3b5];
const HAIR = [0x1d1a1f, 0x3b2a20, 0x6b4a2f, 0x9a9a9f, 0x111111];
function makeChar(shirt, seed = 0, suit = false) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const skin = M(SKIN[seed % 5]), hair = M(HAIR[(seed * 3 + 1) % 5]), sh = M(shirt), pants = M(suit ? 0x241d28 : 0x3b3f4d);
  const torso = cyl(0.27, 0.22, 0.68, sh, 0, 1.22, 0, body, 10); const hip = cyl(0.22, 0.22, 0.18, pants, 0, 0.88, 0, body, 10);
  if (suit) { box(0.05, 0.4, 0.02, M(0x6C4B63), 0, 1.25, 0.25, body); }
  const head = new THREE.Group(); head.position.y = 1.72; body.add(head);
  const hm = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 12), skin); hm.castShadow = true; head.add(hm);
  const hr = new THREE.Mesh(new THREE.SphereGeometry(0.215, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), hair); hr.rotation.x = -0.35; hr.position.y = 0.02; head.add(hr);
  const eyeM = M(0x222222); [-0.07, 0.07].forEach(ex => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), eyeM); e.position.set(ex, 0.03, 0.18); head.add(e); });
  if (seed % 3 === 0) { const gm = M(0x222222); [-0.075, 0.075].forEach(ex => { const t = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.01, 6, 12), gm); t.position.set(ex, 0.04, 0.19); head.add(t); }); }
  if (seed % 4 === 1) { const lh = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.45, 0.14), hair); lh.position.set(0, -0.12, -0.12); head.add(lh); }
  function limb(x, y, len, mat, r) { const p = new THREE.Group(); p.position.set(x, y, 0); const m = cyl(r, r * 0.9, len, mat, 0, -len / 2, 0, p, 8); body.add(p); const k = new THREE.Group(); k.position.y = -len; p.add(k); const m2 = cyl(r * 0.9, r * 0.8, len, mat === pants ? pants : skin, 0, -len / 2, 0, k, 8); return { p, k }; }
  const legL = limb(-0.11, 0.9, 0.45, pants, 0.09), legR = limb(0.11, 0.9, 0.45, pants, 0.09);
  const armL = limb(-0.31, 1.5, 0.3, sh, 0.065), armR = limb(0.31, 1.5, 0.3, sh, 0.065);
  const c = { root, body, head, legL, legR, armL, armR, mode: 'stand', t: Math.random() * 10, bubble: null, wp: null };
  return c;
}
function pose(c, dt) {
  c.t += dt; const t = c.t; const m = c.mode;
  let y = 0, lt = 0, lk = 0, rt = 0, rk = 0, al = 0, ar = 0, alk = 0, ark = 0, hx = 0, hy = 0;
  if (m === 'sit') { y = -0.4; lt = rt = -Math.PI / 2; lk = rk = Math.PI / 2; al = ar = -0.55; alk = ark = -0.95; hx = 0.18; }
  else if (m === 'type') { y = -0.4; lt = rt = -Math.PI / 2; lk = rk = Math.PI / 2; al = ar = -0.6; alk = -0.95 + Math.sin(t * 13) * 0.14; ark = -0.95 + Math.sin(t * 13 + 2) * 0.14; hx = 0.15 + Math.sin(t * 1.3) * 0.04; hy = Math.sin(t * 0.6) * 0.1; }
  else if (m === 'walk') { const s = Math.sin(t * 7); lt = s * 0.65; rt = -s * 0.65; lk = Math.max(0, -s) * 0.9; rk = Math.max(0, s) * 0.9; al = -s * 0.5; ar = s * 0.5; y = Math.abs(Math.cos(t * 7)) * 0.04; }
  else if (m === 'stand') { al = 0.04 + Math.sin(t) * 0.02; ar = -al; hy = Math.sin(t * 0.5) * 0.4; }
  else if (m === 'wave') { hy = Math.sin(t) * 0.2; ar = -2.6 + Math.sin(t * 6) * 0.25; ark = -0.5; }
  else if (m === 'cup') { ar = -1.1; ark = -1.5; hy = Math.sin(t * 0.5) * 0.5; }
  c.body.position.y = y; c.legL.p.rotation.x = lt; c.legL.k.rotation.x = lk; c.legR.p.rotation.x = rt; c.legR.k.rotation.x = rk;
  c.armL.p.rotation.x = al; c.armL.k.rotation.x = alk; c.armR.p.rotation.x = ar; c.armR.k.rotation.x = ark; c.head.rotation.x = hx; c.head.rotation.y = hy;
}
const chars = [];
function addChar(shirt, seed, suit) { const c = makeChar(shirt, seed, suit); scene.add(c.root); chars.push(c); c.root.traverse(o => { if (o.isMesh) o.castShadow = true; }); return c; }
function bubble(c, txt, col) {
  const t = textTex([{ t: txt, font: 'bold 70px sans-serif', color: '#fff', y: 56 }], 128, 128, null);
  const g = new THREE.CanvasTexture((() => { const k = document.createElement('canvas'); k.width = k.height = 128; const x = k.getContext('2d'); x.fillStyle = col; x.beginPath(); x.arc(64, 64, 58, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = 'bold 80px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 64, 70); return k; })());
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: g, depthTest: false })); s.scale.set(0.9, 0.9, 1); s.position.y = 2.5; s.renderOrder = 10; c.root.add(s); c.bubble = s;
}

// ---------- build rooms ----------
const roomObj = {}; const pickables = [];
let WC = 0xf3eef2;
function wall(g, w, h, d, x, y, z, col = WC) { box(w, h, d, M(col), x, y, z, g); }
function labelSprite(room, st) {
  const W = 640, H = 200; const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const col = '#' + SCOL[st].toString(16).padStart(6, '0');
  x.fillStyle = '#352731ee'; const r = 34; x.beginPath(); x.roundRect(10, 10, W - 20, H - 20, r); x.fill();
  x.fillStyle = col; x.beginPath(); x.arc(70, 100, 24, 0, 7); x.fill();
  x.fillStyle = '#fff'; x.textAlign = 'left'; x.textBaseline = 'middle'; let fs = 58; x.font = 'bold ' + fs + 'px sans-serif'; while (x.measureText(room.id).width > 470 && fs > 26) { fs -= 2; x.font = 'bold ' + fs + 'px sans-serif'; } x.fillText(room.id, 118, 74);
  x.font = '40px "Segoe UI",Tahoma,sans-serif'; x.fillStyle = '#e8dce4'; x.direction = 'rtl'; x.textAlign = 'left';
  let sub; if (room.k === 'dept') { const o = stat[room.id]; sub = (o.working + o.waiting + o.pending) + ' مفتوحة · ' + SAR[st]; } else if (room.k === 'client') { const o = room.cs; sub = (o.working + o.waiting + o.pending) + ' مفتوحة · ' + SAR[st]; } else sub = room.k === 'reception' ? 'الاستقبال والسكرتارية' : room.k === 'meeting' ? 'اجتماعات' : 'استراحة';
  x.direction = 'ltr'; x.fillText(sub, 118, 132);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true })); s.scale.set(mobile ? 11 : 8.6, mobile ? 3.4 : 2.7, 1); s.renderOrder = 5; return s;
}
ROOMS.forEach(R => {
  const w = R.x1 - R.x0, d = R.z1 - R.z0, cx = (R.x0 + R.x1) / 2; const isA = R.z0 < 0;
  R.acc = R.shirt === 0x352731 ? 0x6C4B63 : (R.shirt || ({ 'Meeting Room': 0x6C4B63, 'Buffet': 0xc9885a }[R.id] || 0x6C4B63));
  WC = new THREE.Color(R.acc).lerp(new THREE.Color(0xffffff), 0.62).getHex();
  const g = new THREE.Group(); g.position.set(cx, 0, R.z0); scene.add(g); R.g = g; R.cx = cx; R.w = w; R.d = d;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.1, d - 0.1), M(new THREE.Color(R.c).lerp(new THREE.Color(R.acc), 0.32).getHex(), { roughness: 0.9 })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0.03, d / 2); fl.receiveShadow = true; g.add(fl); fl.userData.room = R; pickables.push(fl);
  const st = R.k === 'dept' ? stateOf(R.id) : 'done'; R.st = st;
  // status strip on floor edge
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.1, 0.35), new THREE.MeshBasicMaterial({ color: R.k === 'dept' ? SCOL[st] : 0xc9bcc6 })); strip.rotation.x = -Math.PI / 2; strip.position.set(0, 0.05, d - 0.2); g.add(strip);
  // walls
  const hBack = isA ? 3.0 : 2.4;
  const door = cx + w * 0.3 - cx; // local x
  if (isA) wall(g, w, hBack, 0.3, 0, hBack / 2, 0.15, 0xf3eef2); else { wall(g, w / 2 + door - 1.1, hBack, 0.3, -w / 2 + (w / 2 + door - 1.1) / 2, hBack / 2, 0.15); wall(g, w - (w / 2 + door + 1.1), hBack, 0.3, w / 2 - (w - (w / 2 + door + 1.1)) / 2, hBack / 2, 0.15); }
  wall(g, 0.3, isA ? 3.0 : 2.2, d, -w / 2 + 0.15, (isA ? 3.0 : 2.4) / 2, d / 2); wall(g, 0.3, isA ? 3.0 : 2.2, d, w / 2 - 0.15, (isA ? 3.0 : 2.4) / 2, d / 2);
  box(w, 0.07, 0.07, PLUM, 0, 0.9, 0.31, g); // trim
  box(w - 0.7, 0.75, 0.05, M(R.acc, { emissive: R.acc, emissiveIntensity: 0.3 }), 0, hBack - 0.55, 0.34, g); box(0.18, hBack, 0.34, M(R.acc), -w / 2 + 0.15, hBack / 2, 0.15, g); box(0.18, hBack, 0.34, M(R.acc), w / 2 - 0.15, hBack / 2, 0.15, g);
  // front low glass (row A hall side, with door gap)
  if (isA) { const lw = (w / 2 + door - 1.1); const rw = w - (w / 2 + door + 1.1); const fz = d - 0.1; box(lw, 0.9, 0.06, GLASS, -w / 2 + lw / 2, 0.45, fz, g); box(rw, 0.9, 0.06, GLASS, w / 2 - rw / 2, 0.45, fz, g); }
  if (R.k === 'dept' && !R.chairman) rug(g, 0, d * 0.5, w * 0.72, d * 0.62, new THREE.Color(R.shirt).lerp(new THREE.Color(0xffffff), 0.7).getHex());
  const room = { R, g, door, mgrPos: null, st };
  roomObj[R.id] = room;
  R.label = labelSprite(R, st); R.label.position.set(cx, 4.4, R.z0 + 1.2); scene.add(R.label);
  R.label.userData.room = R; pickables.push(R.label);
  R.door = new THREE.Vector3(cx + door, 0, isA ? R.z1 + 1.6 : R.z0 - 1.6); R.hall = new THREE.Vector3(cx + door, 0, isA ? -2.2 : 2.2);
  const fz = (x, z) => new THREE.Vector3(cx + x, 0, R.z0 + z);

  // ---- furnishing ----
  const addMgr = (lx, lz, suit) => {
    const mgr = addChar(R.shirt, DEPTS.indexOf(R.id) + 2, suit); mgr.room = R; mgr.home = fz(lx, lz); mgr.seat = fz(lx, lz); mgr.isMgr = true;
    mgr.root.position.copy(mgr.home); mgr.root.rotation.y = 0; return mgr;
  };
  const station = (lx, lz, col, mgrChair = true) => { desk(g, lx, lz + 1.05); monitor(g, lx, 0.83, lz + 1.3, col); chair(g, lx, lz + 0.35, 0, R.acc); cyl(0.05, 0.045, 0.1, M(0xffffff), lx + 0.7, 0.86, lz + 1.1, g, 8); box(0.3, 0.03, 0.22, M(0xf4efe0), lx - 0.7, 0.84, lz + 1.15, g); };
  if (R.k === 'dept') {
    const accent = R.shirt;
    if (R.chairman) {
      rug(g, 0, d * 0.45, 9, 7, 0x6C4B63);
      desk(g, -2.3, 3.7, 3.2, M(0x4a3a45)); monitor(g, -2.9, 0.83, 4.0, accent, Math.PI, 1.1); monitor(g, -1.7, 0.83, 4.0, accent, Math.PI, 1.1); chair(g, -2.3, 2.5, 0, 0x2c2530);
      shelf(g, -5.5, 0.4, 3, 2.4); shelf(g, 5.6, 0.4, 2.6, 2.4);
      sofa(g, 4.6, 8.6, Math.PI, 0x352731, 3); box(1.6, 0.35, 0.9, M(0x2c2530), 4.6, 0.2, 6.9, g); plant(g, -7.5, 1.2, 1.3); plant(g, 7.5, 14, 1.2);
      const gl = textTex([{ t: 'Q-TRUST', font: 'bold 90px sans-serif', color: '#e8dce4', y: 70 }], 512, 128, '#352731'); board(g, 0.6, 2.0, 0.34, 3.2, 0.8, gl);
      const m = addMgr(-2.3, 2.5, true); R.mgr = m;
    } else {
      const mx = -w * 0.18; station(mx, 1.2, accent); const m = addMgr(mx, 1.55, false); R.mgr = m;
      // second row stations
      station(w * 0.2, 7.4, accent); station(-w * 0.18, 7.4, accent);
      plant(g, -w / 2 + 1, d - 1.4); plant(g, w / 2 - 1, 1.2);
      const wb = textTex([{ t: R.id.split(' ')[0], font: 'bold 70px sans-serif', color: '#' + accent.toString(16).padStart(6, '0'), y: 64 }], 384, 128, '#fbf9fb'); board(g, w * 0.2, 1.9, 0.34, 3, 1, wb);
      // staff
      const staff = [[w * 0.2, 7.4], [-w * 0.18, 7.4]]; const n = { 'Technical & Developer': 2, 'Marketing': 1, 'Sales': 1, 'Finance': 1, 'Web': 1 }[R.id] || 0;
      for (let i = 0; i < n; i++) { const c = addChar(accent, 7 + i + DEPTS.indexOf(R.id), false); c.mode = 'type'; c.root.position.copy(fz(staff[i][0], staff[i][1] + 0.35)); c.root.rotation.y = 0; c.static = true; }
      if (R.id === 'Technical & Developer') { rack(g, w / 2 - 1.2, 1.2); monitor(g, mx + 1.2, 0.83, 2.5, accent); }
      if (R.id === 'IT') { rack(g, w / 2 - 1.2, 1.0); rack(g, w / 2 - 2.4, 1.0); }
      if (R.id === 'Marketing') { cyl(0.03, 0.03, 1.5, DARK, w / 2 - 1.3, 0.75, 4, g, 6); box(0.8, 0.6, 0.15, WHITE, w / 2 - 1.3, 1.6, 4, g); const ps = textTex([{ t: 'LinkedIn', font: 'bold 50px sans-serif', color: '#fff', y: 60 }, { t: 'YouTube · Facebook', font: '30px sans-serif', color: '#ffe', y: 100 }], 256, 128, '#d9644a'); board(g, -w * 0.25, 1.9, 0.34, 2.2, 1.1, ps); }
      if (R.id === 'Sales') { const ch = document.createElement('canvas'); ch.width = 256; ch.height = 128; const x = ch.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 128); [30, 55, 45, 80, 100].forEach((v, i) => { x.fillStyle = '#e0a030'; x.fillRect(20 + i * 46, 118 - v, 30, v); }); const tx = new THREE.CanvasTexture(ch); tx.colorSpace = THREE.SRGBColorSpace; board(g, -w * 0.25, 1.9, 0.34, 2.4, 1.2, tx); }
      if (R.id === 'Finance') { box(0.9, 1.1, 0.8, M(0x555a63), w / 2 - 1.2, 0.55, 1.3, g); box(0.5, 0.5, 0.05, M(0x888d96), w / 2 - 1.2, 0.6, 1.73, g); for (let i = 0; i < 4; i++) box(0.4, 0.06, 0.3, WHITE, mx + 0.5, 0.86 + i * 0.07, 2.3, g); }
      if (R.id === 'Web') { monitor(g, mx + 1.0, 0.83, 2.3, accent); box(0.9, 0.04, 0.6, M(0xf6f3f5), -w * 0.3, 0.75, 11, g); }
    }
  } else if (R.k === 'reception') {
    rug(g, 0, 9, 9, 6, 0x6C4B63);
    const lg = new THREE.TextureLoader().load('assets/logo.png'); lg.colorSpace = THREE.SRGBColorSpace;
    box(8, 3, 0.2, M(0x352731), 0, 1.5, 0.2, g); const lp = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.3), new THREE.MeshBasicMaterial({ map: lg, transparent: true })); lp.position.set(0, 1.8, 0.33); g.add(lp);
    box(5.6, 1.05, 1.1, M(0xf6f3f5), 0, 0.52, 4.2, g); box(5.7, 0.08, 1.2, PLUM, 0, 1.08, 4.2, g); box(5.6, 0.5, 0.05, PLUM, 0, 0.5, 4.78, g);
    monitor(g, -1, 1.12, 4.0, R.shirt); monitor(g, 1.2, 1.12, 4.0, R.shirt); chair(g, 0, 2.9, 0, 0x352731);
    sofa(g, -5.3, 11, Math.PI / 2 * -1 + Math.PI, 0xc45f8f, 2.6); sofa(g, 5.3, 11, -Math.PI / 2 * -1, 0x6C4B63, 2.6); box(1.4, 0.35, 1.4, WOOD, 0, 0.18, 10.5, g);
    plant(g, -6.8, 1.4, 1.2); plant(g, 6.8, 1.4, 1.2); plant(g, 6.8, 14.5, 1.1);
    const sec = addChar(R.shirt, 5, false); sec.mode = 'type'; sec.static = true; sec.room = R; sec.isMgr = true; sec.home = fz(0, 3.0); sec.root.position.copy(sec.home); R.mgr = sec; R.noWander = true;
  } else if (R.k === 'meeting') {
    rug(g, 0, 9, 11, 8, 0x4a3a45);
    const seats = []; const tb = cyl(3.4, 3.4, 0.09, M(0xefe8ee), 0, 0.78, 9.6, g, 28); tb.scale.set(1, 1, 0.52); cyl(0.4, 0.5, 0.75, DARK, 0, 0.38, 9.6, g, 10);
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; const px = Math.sin(a) * 3.9, pz = 9.6 + Math.cos(a) * 2.2; chair(g, px, pz, Math.atan2(-px, -(pz - 9.6)), 0x6C4B63); if ([1, 3, 6, 8].includes(i)) seats.push([px, pz]); }
    const sc = textTex([{ t: 'Q-Trust', font: 'bold 80px sans-serif', color: '#fff', y: 50 }, { t: 'Meeting Room', font: '38px sans-serif', color: '#e8dce4', y: 100 }], 512, 160, '#352731'); board(g, 0, 1.9, 0.34, 5, 1.55, sc);
    plant(g, -w / 2 + 1, 1.2); plant(g, w / 2 - 1, 14.5);
    seats.forEach(([x, z], i) => { const c = addChar(i % 2 ? 0x6C4B63 : 0x3b4252, 11 + i, i == 0); c.mode = 'sit'; c.static = true; c.root.position.copy(fz(x, z)); c.root.rotation.y = Math.atan2(-x, -(z - 9.6)); });
  } else if (R.k === 'buffet') {
    box(0.1, 0.1, 0.1, WHITE, 0, 0, 0, g);
    box(6, 1, 1, M(0xf6f3f5), -2, 0.5, 1.4, g); box(6.1, 0.07, 1.1, M(0x6C4B63), -2, 1.03, 1.4, g); box(6, 1.8, 0.9, M(0xfbf9fb), -2, 1.9, 0.5, g);
    box(0.9, 0.5, 0.6, M(0x2c2530), -2.5, 1.35, 1.4, g); cyl(0.05, 0.05, 0.3, M(0xc9bcc6), -2.5, 1.15, 1.7, g, 8);
    box(1.1, 2.2, 0.9, WHITE, -6.2, 1.1, 1.0, g);
    for (let i = 0; i < 5; i++) cyl(0.12, 0.1, 0.18, M(i % 2 ? 0xe0a030 : 0xffffff), -3.4 + i * 0.5, 1.15, 1.4, g, 8);
    [[-2.5, 6], [2.5, 6], [-2.5, 11], [2.5, 11]].forEach(([x, z]) => { cyl(0.55, 0.55, 0.06, M(0x6C4B63), x, 1.0, z, g, 16); cyl(0.05, 0.05, 1, DARK, x, 0.5, z, g, 6); [[-0.8, 0], [0.8, 0]].forEach(([dx]) => { cyl(0.2, 0.2, 0.05, M(0xc45f8f), x + dx, 0.65, z, g, 10); cyl(0.04, 0.04, 0.6, DARK, x + dx, 0.32, z, g, 6); }); });
    const bt = textTex([{ t: 'Buffet & Coffee', font: 'bold 64px sans-serif', color: '#fff', y: 64 }], 512, 128, '#6C4B63'); board(g, 0, 2.5, 0.34, 4, 0.9, bt);
    plant(g, -6, 14.5); plant(g, 6, 14.5);
    R.stand = [fz(-2.5, 3.1), fz(0.3, 3.1), fz(2.2, 3.1)]; R.hall = new THREE.Vector3(cx + door, 0, 2.2);
    [[0, 0], [1, 1]].forEach(([k, i]) => { const c = addChar(i ? 0x3b4252 : 0xc45f8f, 20 + i, false); c.mode = 'cup'; c.static = true; c.root.position.copy(R.stand[k ? 2 : 0]); c.root.position.z -= 0.0; c.root.rotation.y = Math.PI * 0; });
  } else if (R.k === 'dept' && false) {}
  if (R.id === 'Freelance') {}
  g.traverse(o => { if (o.isMesh) { o.castShadow = o.castShadow || false; } });
});
// Freelance extra (bean bags)
(() => { const R = ROOMS.find(r => r.id === 'Freelance'); });



// ---------- client wing ----------
const CLIENTS = [
  ['Al Faraeina (الفراعنة)', 'Al Faraeina', 'A'], ['Al Kayan', 'Al Kayan Developments', 'A'], ['Bab Al Rashid', 'Bab Al Rashid Recruitment', 'A'], ['Carbokene', 'CARBOKENE', 'A'], ['Commatecs', 'Commatecs', 'A'], ['El Reyada', 'El Reyada Food & Sweets', 'A'], ['Generation', 'Generation Chemicals Egypt', 'A'], ['La Vista', 'La Vista Developments', 'A'], ['STC', 'STC', 'A'], ['Strencon', 'Strencon for General Contracting', 'A'], ['Sweety Land', 'Sweety Land', 'A'],
  ['Dania', 'Dania Contracting (KSA)', 'P'], ['Golden Date', 'Golden Date', 'P'], ['Saf', 'Saf Company', 'P'],
  ['Shamina', 'Shamina Group', 'U'], ['Agricultural Tractors', 'Agricultural Tractors', 'U'], ['FYR', 'FYR Jewelry', 'U'], ['Al Fahd', 'Al Fahd Car Rental', 'U'],
  ['Facebook', 'Facebook', 'C'], ['LinkedIn', 'LinkedIn', 'C'], ['YouTube', 'YouTube', 'C'], ['Instagram', 'Instagram', 'C'], ['Google Business Profile', 'Google Business Profile', 'C'], ['q-trust.tech', 'q-trust.tech (Website)', 'C'], ['Odoo Partner Page', 'Odoo Partner Page', 'C'],
  ['Q-Trust Modules', 'Q-Trust Modules', 'M'], ['Car Rental Module', 'Car Rental Module', 'M']];
const GRP = { A: { t: 'ACTIVE CLIENTS · عملاء فعليين', row: 0, dd: 'Technical & Developer', tag: '', hue: null }, P: { t: 'PROSPECTS · عملاء محتملين (Sales)', row: 2, dd: 'Sales', tag: ' · عميل محتمل', hue: 0.1 }, U: { t: 'UNDECIDED · قيد القرار', row: 3, dd: 'Sales', tag: ' · قيد القرار', hue: 0.6 }, C: { t: 'CHANNELS · القنوات', row: 4, dd: 'Marketing', tag: ' · قناة', hue: 0.78 }, M: { t: 'PRODUCTS · منتجات', row: 5, dd: 'Technical & Developer', tag: ' · منتج', hue: 0.5 } };
const gcount = {};
function cstat(key) { const o = { working: 0, waiting: 0, pending: 0, list: [] }; OPEN.forEach(([d, st, p, c, t, id]) => { if (c === key) { if (st === 'working') o.working++; else if (st === 'waiting') o.waiting++; else o.pending++; o.list.push({ s: st, p, c: d, t, id }); } }); return o; }
box(86, 1, 86, M(0x2f2630), 0, -0.55, 69, scene);
const wfl = new THREE.Mesh(new THREE.PlaneGeometry(82, 84), M(0xe8e0e6, { roughness: 0.95 })); wfl.rotation.x = -Math.PI / 2; wfl.position.set(0, 0.01, 69); wfl.receiveShadow = true; scene.add(wfl);
Object.values(GRP).forEach(G => { const c = document.createElement('canvas'); c.width = 1400; c.height = 120; const x = c.getContext('2d'); x.fillStyle = '#6C4B63'; x.font = 'bold 70px sans-serif'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(G.t, 10, 60); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const d = new THREE.Mesh(new THREE.PlaneGeometry(35, 3), new THREE.MeshBasicMaterial({ map: t, transparent: true })); d.rotation.x = -Math.PI / 2; d.position.set(-22, 0.06, 34 + G.row * 13 - 2.3); scene.add(d); });
const CROOMS = [];
CLIENTS.forEach(([key, label, gk], i) => {
  const G = GRP[gk]; const gi = gcount[gk] = (gcount[gk] ?? -1) + 1; const col = gi % 8, row = G.row + Math.floor(gi / 8), W = 10, D = 9; const x0 = -40 + col * W, z0 = 34 + row * 13;
  const cs = cstat(key); const st = cs.waiting ? 'waiting' : cs.working ? 'working' : cs.pending ? 'pending' : 'done';
  const acc = new THREE.Color().setHSL(G.hue === null ? (i * 0.137 + 0.05) % 1 : G.hue, G.hue === null ? 0.5 : (gk === 'U' ? 0.08 : 0.55), 0.5).getHex();
  const R = { id: label, key, k: 'client', x0, x1: x0 + W, z0, z1: z0 + D, cx: x0 + W / 2, w: W, d: D, cs, st, acc, gk, dd: G.dd, tag: G.tag };
  const g = new THREE.Group(); g.position.set(R.cx, 0, z0); scene.add(g); R.g = g;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.3, D - 0.3), M(new THREE.Color(acc).lerp(new THREE.Color(0xffffff), 0.7).getHex(), { roughness: 0.9 })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0.04, D / 2); fl.receiveShadow = true; g.add(fl); fl.userData.room = R; pickables.push(fl);
  const wc = new THREE.Color(acc).lerp(new THREE.Color(0xffffff), 0.6).getHex();
  box(W, 2.2, 0.25, M(wc), 0, 1.1, 0.12, g); box(0.25, 1.3, D, M(wc), -W / 2 + 0.12, 0.65, D / 2, g); box(0.25, 1.3, D, M(wc), W / 2 - 0.12, 0.65, D / 2, g);
  box(W - 0.8, 0.5, 0.05, M(acc, { emissive: acc, emissiveIntensity: 0.3 }), 0, 1.7, 0.27, g);
  box(W - 0.3, 0.05, 0.35, M(SCOL[st]), 0, 0.06, D - 0.2, g);
  desk(g, -1.6, 3.2, 1.8); monitor(g, -1.6, 0.83, 3.45, acc); chair(g, -1.6, 2.3, 0, acc); plant(g, 3.8, 1.3, 0.9);
  cs.list.slice(0, 8).forEach((t, k) => box(0.34, 0.04, 0.24, M(SCOL[t.s === 'working' ? 'working' : t.s === 'waiting' ? 'waiting' : 'pending']), -0.5 + (k % 2) * 0.1, 0.86 + k * 0.05, 3.1, g));
  if (st !== 'done') { const c = addChar(acc, i + 40, false); c.static = true; c.root.position.set(R.cx - 1.6, 0, z0 + 2.3); if (st === 'working') c.mode = 'type'; else if (st === 'pending') c.mode = 'sit'; else { c.mode = 'wave'; c.root.position.x += 1.4; bubble(c, '!', '#f59e0b'); } R.mgr = c; }
  R.label = labelSprite(R, st); R.label.scale.set(mobile ? 9.4 : 7.6, mobile ? 2.9 : 2.4, 1); R.label.position.set(R.cx, 3.7, z0 + 1); if (gk === 'P') { box(3.2, 0.5, 0.06, M(0xe0a030, { emissive: 0xe0a030, emissiveIntensity: 0.4 }), 0, 1.0, 0.3, g); } scene.add(R.label); R.label.userData.room = R; pickables.push(R.label);
  CROOMS.push(R);
});

// ---------- outdoors + decor + motion ----------
const city = new THREE.Group(); scene.add(city);
for (let i = 0; i < 26; i++) { const bw = 3 + Math.random() * 4, bh = 5 + Math.random() * 12; const b = box(bw, bh, bw, M(new THREE.Color().setHSL(0.72 + Math.random() * 0.05, 0.12, 0.72 + Math.random() * 0.1).getHex()), -62 + i * 4.8, bh / 2 - 1, -56 - Math.random() * 12, city); b.castShadow = false; }
for (let i = 0; i < 14; i++) { const tx = -60 + i * 9 + Math.random() * 3, tz = 112 + Math.random() * 6; cyl(0.25, 0.3, 1.6, M(0x7a5a3a), tx, 0.8, tz, city, 6); const l = new THREE.Mesh(new THREE.IcosahedronGeometry(1.6, 0), M(0x4aa56b)); l.position.set(tx, 2.8, tz); l.castShadow = true; city.add(l); }
const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), M(0xdfe7dc, { roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -1.08; ground.receiveShadow = true; scene.add(ground);
const clouds = []; for (let i = 0; i < 7; i++) { const c = new THREE.Group(); for (let k = 0; k < 4; k++) { const p = new THREE.Mesh(new THREE.IcosahedronGeometry(2 + Math.random() * 2, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 })); p.position.set(k * 3 - 4, Math.random(), Math.random() * 2); c.add(p); } c.position.set(-90 + i * 30, 48 + Math.random() * 10, -30 - Math.random() * 40); scene.add(c); clouds.push(c); }
const clockHands = [];
function wallClock(parent, x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); cyl(0.5, 0.5, 0.06, WHITE, 0, 0, 0, g, 24).rotation.x = Math.PI / 2; const h1 = box(0.05, 0.32, 0.03, DARK, 0, 0.14, 0.05, g), h2 = box(0.03, 0.22, 0.03, PLUM, 0, 0.1, 0.07, g); h1.geometry.translate(0, 0.14, 0); h1.position.y = 0; h2.geometry.translate(0, 0.1, 0); h2.position.y = 0; clockHands.push(h1, h2); parent.add(g); }
function frame(parent, x, y, z, w, h, col) { box(w + 0.12, h + 0.12, 0.05, DARK, x, y, z, parent); box(w, h, 0.06, M(col), x, y, z + 0.01, parent); box(w * 0.5, h * 0.35, 0.07, M(0xf3eef2), x + w * 0.1, y - h * 0.1, z + 0.02, parent); }
ROOMS.forEach(R => { const g = R.g; if (R.k === 'dept') { wallClock(g, -R.w / 2 + 1.6, (R.z0 < 0 ? 2.2 : 1.8), 0.4); frame(g, R.w / 2 - 2.2, R.z0 < 0 ? 2.0 : 1.7, 0.36, 1.2, 0.8, R.acc); } });
// pulsing ring under managers waiting for a decision
const rings = [];
ROOMS.forEach(R => { if (R.mgr && R.mgr.st === 'waiting') { const r = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.75, 32), new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.8, side: THREE.DoubleSide })); r.rotation.x = -Math.PI / 2; r.position.copy(R.mgr.root.position); r.position.y = 0.07; scene.add(r); rings.push(r); } });

// ---------- sound (opt-in) ----------
let AC = null, soundOn = false, nextClick = 0;
function startAudio() {
  AC = new (window.AudioContext || window.webkitAudioContext)();
  const len = AC.sampleRate * 2, buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  AC.noise = buf;
  const src = AC.createBufferSource(); src.buffer = buf; src.loop = true; const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380; const gn = AC.createGain(); gn.gain.value = 0.05; src.connect(lp); lp.connect(gn); gn.connect(AC.destination); src.start(); AC.amb = gn;
}
function click(vol = 0.06) { const s = AC.createBufferSource(); s.buffer = AC.noise; const f = AC.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 2500; const g = AC.createGain(); g.gain.setValueAtTime(vol, AC.currentTime); g.gain.exponentialRampToValueAtTime(0.0005, AC.currentTime + 0.04); s.connect(f); f.connect(g); g.connect(AC.destination); s.start(0, Math.random(), 0.05); }
function phone() { [0, 0.25, 0.5, 0.75].forEach(t => { const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = t % 0.5 ? 1250 : 1000; g.gain.setValueAtTime(0.03, AC.currentTime + t); g.gain.linearRampToValueAtTime(0, AC.currentTime + t + 0.2); o.connect(g); g.connect(AC.destination); o.start(AC.currentTime + t); o.stop(AC.currentTime + t + 0.22); }); }
$('snd').onclick = () => { if (!AC) startAudio(); soundOn = !soundOn; AC.amb.gain.value = soundOn ? 0.05 : 0; if (AC.state === 'suspended') AC.resume(); $('snd').textContent = soundOn ? '🔊' : '🔇'; };
let nextStep = 0, nextGurgle = 5;
function thump(v) { const s = AC.createBufferSource(); s.buffer = AC.noise; const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 260; const g = AC.createGain(); g.gain.setValueAtTime(v, AC.currentTime); g.gain.exponentialRampToValueAtTime(0.0005, AC.currentTime + 0.12); s.connect(f); f.connect(g); g.connect(AC.destination); s.start(0, Math.random(), 0.15); }
function gurgle() { const s = AC.createBufferSource(); s.buffer = AC.noise; const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 4; const g = AC.createGain(); g.gain.setValueAtTime(0.0, AC.currentTime); g.gain.linearRampToValueAtTime(0.05, AC.currentTime + 0.4); g.gain.linearRampToValueAtTime(0, AC.currentTime + 1.4); s.connect(f); f.connect(g); g.connect(AC.destination); s.start(0, 0, 1.5); }
function audioTick(now) { if (!soundOn) return;
  const T = controls.target; if (now > nextStep && chars.some(c => c.mode === 'walk' && c.root.position.distanceTo(T) < 26)) { nextStep = now + 0.46; thump(0.05); }
  if (now > nextGurgle && Math.hypot(T.x - 21, T.z - 14) < 20) { nextGurgle = now + 7 + Math.random() * 5; gurgle(); } if (now > nextClick) { nextClick = now + 0.08 + Math.random() * 0.25; const near = camera.position.distanceTo(controls.target); click(Math.min(0.09, 0.02 + 0.6 / near)); } if (Math.random() < 0.0008) phone(); }

// ---------- quick room chips ----------
const chipBox = $('chips');
function addChip(txt, fn) { const b = document.createElement('button'); b.textContent = txt; b.onclick = fn; b.style.background = '#6C4B63'; b.style.color = '#fff'; chipBox.appendChild(b); }
const gz = g => 34 + GRP[g].row * 13 + 4;
[['العملاء', 'A', 6], ['المحتملين', 'P', 0], ['قيد القرار', 'U', 0], ['القنوات', 'C', 0], ['المنتجات', 'M', 0]].forEach(([t, g, off]) => addChip(t, () => { closePanel(); $('home').style.display = 'block'; const z = gz(g) + off; flyTo(new THREE.Vector3(0, mobile ? 70 : 40, z + (mobile ? 62 : 44)), new THREE.Vector3(0, 0, z)); }));
addChip('المواعيد', () => openRoom(ROOMS.find(r => r.k === 'meeting')));
ROOMS.forEach(R => { const b = document.createElement('button'); const st = R.k === 'dept' ? R.st : null; b.innerHTML = (st ? '<i style="background:#' + SCOL[st].toString(16).padStart(6, '0') + '"></i>' : '') + R.id; b.onclick = () => openRoom(R); chipBox.appendChild(b); });

// ---------- hall life ----------
const hallSpots = [[-34, 0], [-18, -1.5], [-4, 1.5], [8, 0], [22, -1], [36, 1]].map(([x, z]) => new THREE.Vector3(x, 0, z));
const water = (x, z) => { cyl(0.28, 0.28, 1.1, M(0xeaf3f8), x, 0.55, z, scene, 10); cyl(0.24, 0.24, 0.5, M(0x9fd0ea, { transparent: true, opacity: .7 }), x, 1.3, z, scene, 10); };
water(-6, -3.7); water(30, 3.7);
[[-30, -4], [-12, 4.2], [12, -4], [34, 4.2], [-38, 0], [38, 0]].forEach(([x, z]) => plant(scene, x, z, 1.2));
// walkers
const walkerShirts = [0x4a5568, 0x6C4B63, 0x2f6f8f, 0xd9644a];
const walkers = [];
for (let i = 0; i < 5; i++) { const c = addChar(walkerShirts[i % 4], 30 + i, false); c.mode = 'walk'; c.root.position.copy(hallSpots[(i * 2) % 6]); c.hall = true; c.dir = i % 2 ? 1 : -1; c.idx = (i * 2) % 6; c.speed = 1.2 + Math.random() * 0.5; walkers.push(c); }

// ---------- manager behaviour ----------
function setupMgr(R) {
  const c = R.mgr; if (!c || R.k !== 'dept' && R.k !== 'reception') return;
  const st = R.k === 'dept' ? stateOf(R.id) : 'working';
  c.st = st;
  if (R.noWander) { c.mode = 'type'; return; }
  if (st === 'working') { c.mode = 'type'; }
  else if (st === 'pending') { c.mode = 'sit'; }
  else if (st === 'waiting') { c.mode = 'wave'; c.root.position.copy(c.home).add(new THREE.Vector3(1.6, 0, 0.7)); c.root.rotation.y = 0; bubble(c, '!', '#f59e0b'); }
  else { c.mode = 'walk'; c.wander = true; c.wstate = 0; c.nextT = 3 + Math.random() * 8; c.mode = 'type'; }
  if (st === 'working' || st === 'pending') { c.root.position.copy(c.home); c.root.position.y = 0; c.root.rotation.y = 0; }
}
ROOMS.forEach(setupMgr);
// move seated characters onto chair height: sit mode lowers body only (done in pose)
const bufR = ROOMS.find(r => r.id === 'Buffet'), mtgR = ROOMS.find(r => r.id === 'Meeting Room');
function routeFor(c, dest) { // returns waypoint list from room desk to destination via halls
  const R = c.room; const pts = [new THREE.Vector3(R.door.x, 0, c.home.z), R.door.clone(), R.hall.clone()];
  const tgtDoor = dest.room;
  pts.push(new THREE.Vector3(tgtDoor.hall.x, 0, tgtDoor.hall.z)); if (tgtDoor.door) { const d2 = tgtDoor.door.clone(); pts.push(d2); }
  pts.push(dest.pos.clone()); return pts;
}
function startTrip(c) {
  const opts = [{ room: bufR, pos: bufR.stand[1 + Math.floor(Math.random() * 2)] }, { room: mtgR, pos: new THREE.Vector3(mtgR.cx + 0, 0, mtgR.z0 + 14.5) }, { room: null }];
  const o = opts[Math.floor(Math.random() * 3)];
  let pts; const R = c.room;
  if (!o.room) { pts = [new THREE.Vector3(R.door.x, 0, c.home.z), R.door.clone(), R.hall.clone(), hallSpots[Math.floor(Math.random() * 6)].clone()]; }
  else { pts = [new THREE.Vector3(R.door.x, 0, c.home.z), R.door.clone(), R.hall.clone(), new THREE.Vector3(o.room.door.x, 0, o.room.hall.z), o.room.door.clone(), o.pos.clone()]; }
  const back = pts.slice(0, -1).reverse(); back.push(c.home.clone());
  c.path = pts.concat([null]).concat(back); c.pi = 0; c.mode = 'walk'; c.pause = 0;
}
// door fix: C-row doors at the hall side (back), A-row at front -> door points already set in R.door
const pickState = { moved: false };

function stepChar(c, dt) {
  if (c.hall) { // hall walkers
    const tgt = hallSpots[(c.idx + c.dir + 6) % 6]; const p = c.root.position; const dx = tgt.x - p.x, dz = tgt.z - p.z; const dist = Math.hypot(dx, dz);
    if (dist < 0.3) { c.idx = (c.idx + c.dir + 6) % 6; } else { p.x += dx / dist * c.speed * dt; p.z += dz / dist * c.speed * dt; c.root.rotation.y = Math.atan2(dx, dz); }
    pose(c, dt); return;
  }
  if (c.wander && c.st === 'done') {
    if (c.mode === 'type' || c.mode === 'sit') { c.nextT -= dt; if (c.nextT <= 0) { startTrip(c); } }
    else if (c.path) {
      if (c.pause > 0) { c.pause -= dt; c.mode = c.pauseMode || 'stand'; if (c.pause <= 0) { c.pi++; c.mode = 'walk'; } }
      else { const t = c.path[c.pi]; if (t === undefined) { c.path = null; c.mode = 'type'; c.nextT = 12 + Math.random() * 20; c.root.rotation.y = 0; c.root.position.copy(c.home); }
        else if (t === null) { c.pause = 4 + Math.random() * 4; c.pauseMode = 'cup'; }
        else { const p = c.root.position; const dx = t.x - p.x, dz = t.z - p.z, dist = Math.hypot(dx, dz); if (dist < 0.25) c.pi++; else { p.x += dx / dist * 1.5 * dt; p.z += dz / dist * 1.5 * dt; c.root.rotation.y = Math.atan2(dx, dz); } } }
    }
  }
  if (c.waveUntil && performance.now() / 1000 > c.waveUntil) { c.mode = c.prevMode || 'type'; c.waveUntil = 0; }
  if (c.bubble) { c.bubble.position.y = 2.5 + Math.sin(c.t * 4) * 0.08; }
  pose(c, dt);
}

// ---------- camera tween ----------
let tween = null;
function flyTo(pos, tgt, ms = 1100) { tween = { p0: camera.position.clone(), t0: controls.target.clone(), p1: pos, t1: tgt, s: performance.now(), ms }; }
function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

// ---------- picking / panel ----------
const ray = new THREE.Raycaster(); const mv = new THREE.Vector2();
let downXY = null;
function pick(ev) {
  const r = renderer.domElement.getBoundingClientRect(); mv.set((ev.clientX - r.left) / r.width * 2 - 1, -(ev.clientY - r.top) / r.height * 2 + 1);
  ray.setFromCamera(mv, camera); const hit = ray.intersectObjects(pickables, false)[0]; return hit && hit.object.userData.room;
}
renderer.domElement.addEventListener('pointerdown', e => { downXY = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener('pointerup', e => { if (!downXY) return; const moved = Math.hypot(e.clientX - downXY[0], e.clientY - downXY[1]); downXY = null; if (moved > 6) return; const R = pick(e); if (R) openRoom(R); });
renderer.domElement.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') renderer.domElement.style.cursor = pick(e) ? 'pointer' : 'grab'; });

let current = null; // {type:'dept'|'company'|'info', id}
function openRoom(R) {
  const mid = new THREE.Vector3(R.cx, 0, R.z0 + R.d * 0.55);
  const sh = mobile ? 7 : 0; mid.z += sh; flyTo(new THREE.Vector3(R.cx, mobile ? 28 : 24, mid.z + (mobile ? 24 : 20)), mid);
  $('home').style.display = 'block';
  const isClient = R.k === 'client', isMeet = R.k === 'meeting';
  let target = R.id; if (R.k === 'reception') target = 'Secretary';
  const isDept = R.k === 'dept' || R.k === 'reception' || isClient;
  $('pT').textContent = R.k === 'reception' ? 'Reception · Secretary' : R.id;
  const o = isClient ? R.cs : (stat[target] || { working: 0, waiting: 0, pending: 0, done: 0, list: [] });
  const st = isClient ? R.st : isDept ? stateOf(target) : 'done';
  const chip = $('pS'); chip.textContent = isDept ? SAR[st] + (isClient ? R.tag : '') : (isMeet ? 'المواعيد القادمة' : 'البوفيه'); chip.style.background = '#' + SCOL[isDept ? st : 'pending'].toString(16).padStart(6, '0');
  $('pC').innerHTML = isDept ? `<div><b>${o.waiting}</b>مستني قرارك</div><div><b>${o.working}</b>شغال</div><div><b>${o.pending}</b>لسه</div>${isClient ? '' : `<div><b>${o.done}</b>خلصت</div>`}` : '';
  if (isMeet) $('pL').innerHTML = EVENTS.map(e => `<li><em>${e.event_date}</em> · ${e.title}${e.note ? ' <em>(' + e.note + ')</em>' : ''}</li>`).join('') || '<li>مفيش مواعيد</li>';
  else $('pL').innerHTML = o.list.map(t => `<li>${t.c ? '<em>' + t.c + '</em> · ' : ''}<span class="tt">${t.t}</span>${t.id && isDept ? `<div class="act" data-id="${t.id}" data-t="${t.t.replace(/"/g, '&quot;')}"><button data-a="close" title="قفل">✔</button><button data-a="working" title="شغال">▶</button><button data-a="waiting" title="مستني قرارك">⏳</button><button data-a="notstarted" title="لسه">○</button><button data-a="edit" title="تعديل">✎</button></div>` : ''}</li>`).join('') || (isDept ? '<li>مفيش مهام مفتوحة دلوقتي ✔</li>' : '');
  $('addBox').style.display = isDept ? 'flex' : 'none'; $('nd').style.display = isClient ? 'block' : 'none';
  if (isClient) $('nd').value = R.key === 'q-trust.tech' ? 'Web' : R.dd; $('nt').value = '';
  $('orderBox').style.display = isDept ? 'block' : 'none';
  current = { type: isClient ? 'client' : 'dept', id: isClient ? R.key : target, rk: (isClient ? 'c:' : 'r:') + (isClient ? R.key : R.id), dept: isClient ? null : target }; $('txt').value = ''; $('panel').classList.add('on');
}
$('fab').onclick = () => { current = { type: 'company', id: 'Company Manager' }; $('pT').textContent = 'أمر عام'; $('pS').textContent = 'لمدير الشركة'; $('pS').style.background = '#6C4B63'; $('pC').innerHTML = ''; $('pL').innerHTML = ''; $('orderBox').style.display = 'block'; $('addBox').style.display = 'none'; $('txt').value = ''; $('panel').classList.add('on'); };
function closePanel() { $('panel').classList.remove('on'); current = null; }
$('close').onclick = closePanel;
$('home').onclick = () => { closePanel(); flyTo(HOME.pos.clone(), HOME.tgt.clone()); $('home').style.display = 'none'; };

// ---------- voice ----------
const SR = window.SpeechRecognition || window.webkitSpeechRecognition; let rec = null, recOn = false;
$('mic').onclick = () => {
  if (!SR) { toast('الميك مش مدعوم هنا، استخدم ميك الكيبورد'); $('txt').focus(); return; }
  if (recOn) { rec && rec.stop(); return; }
  rec = new SR(); rec.lang = 'ar-EG'; rec.interimResults = true; rec.continuous = false; let base = $('txt').value ? $('txt').value + ' ' : '';
  rec.onresult = e => { let s = ''; for (const r of e.results) s += r[0].transcript; $('txt').value = base + s; };
  rec.onend = () => { recOn = false; $('mic').classList.remove('rec'); $('mic').textContent = '🎤 اضغط وقول الأمر'; };
  rec.onerror = () => { toast('تعذّر التسجيل، جرّب تاني'); };
  rec.start(); recOn = true; $('mic').classList.add('rec'); $('mic').textContent = '⏹ بسجّل… اضغط للإيقاف';
};
function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 2000); }
$('send').onclick = async () => {
  const text = $('txt').value.trim(); if (!text || !current) { toast('اكتب أو سجّل الأمر الأول'); return; }
  try {
    const r = await fetch(SB_URL + '/rest/v1/qt_office_orders', { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ target_type: current.type, target: current.id, text, priority: 'normal' }) });
    if (!r.ok) throw new Error(r.status);
    $('txt').value = ''; toast('✔ اتبعت'); ORD[current.id] = 'new'; updateBadges(); waveRoom(current.id);
  } catch (e) { toast('فشل الإرسال — انسخه للشات'); }
};
$('copy').onclick = async () => { const text = $('txt').value.trim(); if (!text || !current) return toast('مفيش نص'); const s = `[أمر لـ ${current.id}] ${text}`; try { await navigator.clipboard.writeText(s); toast('اتنسخ'); } catch { $('txt').select(); document.execCommand('copy'); toast('اتنسخ'); } };


// ---------- order status in the office ----------
let ORD = {}; const badges = {}; const ALLR = ROOMS.concat(CROOMS);
function roomFor(target) { if (target === 'Secretary') return ROOMS.find(r => r.k === 'reception'); if (target === 'Company Manager') return ROOMS.find(r => r.id === 'Management'); return ALLR.find(r => (r.k === 'client' ? r.key : r.id) === target); }
const OST = { new: ['📥 تم الاستلام', '#f59e0b'], doing: ['⚙ جاري التنفيذ', '#3b82f6'], done: ['✔ تم', '#22a06b'] };
function badgeTex(txt, col) { const c = document.createElement('canvas'); c.width = 520; c.height = 120; const x = c.getContext('2d'); x.fillStyle = col; x.beginPath(); x.roundRect(8, 8, 504, 104, 52); x.fill(); x.fillStyle = '#fff'; x.font = 'bold 56px "Segoe UI",Tahoma,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 260, 62); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function updateBadges() {
  Object.keys(badges).forEach(k => { if (!ORD[k]) { scene.remove(badges[k]); delete badges[k]; } });
  Object.entries(ORD).forEach(([tg, st]) => { const R = roomFor(tg); if (!R || !OST[st]) return; const k = tg; if (badges[k] && badges[k].userData.st === st) return; if (badges[k]) scene.remove(badges[k]);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: badgeTex(OST[st][0], OST[st][1]), depthTest: false, transparent: true })); sp.scale.set(5.2, 1.2, 1); sp.userData.st = st; sp.renderOrder = 8; sp.position.set(R.cx, (R.label ? R.label.position.y : 4.4) + 1.9, R.label ? R.label.position.z : R.z0); scene.add(sp); badges[k] = sp; });
}
function waveRoom(target) { const R = roomFor(target); const c = R && R.mgr; if (!c || c.waveUntil) return; c.prevMode = c.mode; c.mode = 'wave'; c.waveUntil = performance.now() / 1000 + 8; }
async function pollOrders() {
  try { const r = await fetch(SB_URL + '/rest/v1/qt_office_orders?select=id,created_at,target,status&order=created_at.desc&limit=60', { headers: { apikey: SB_KEY }, signal: AbortSignal.timeout(5000) }); if (!r.ok) return; const rows = await r.json(); const nm = {}; const now = Date.now();
    rows.forEach(o => { if (nm[o.target]) return; if (o.status === 'done' && now - new Date(o.created_at) > 12 * 3600e3) return; nm[o.target] = o.status; });
    Object.entries(nm).forEach(([t, st]) => { if (ORD[t] !== st && st === 'new') waveRoom(t); }); ORD = Object.assign({}, nm); updateBadges(); } catch (e) { }
}
pollOrders(); setInterval(pollOrders, 30000);

// ---------- schedule board in meeting room ----------
(() => { const R = ROOMS.find(r => r.k === 'meeting'); const lines = [{ t: 'المواعيد القادمة', font: 'bold 54px sans-serif', color: '#e8dce4', y: 46 }]; EVENTS.slice(0, 5).forEach((e, i) => { lines.push({ t: e.event_date.slice(5) + '  ' + e.title, font: '40px sans-serif', color: '#ffffff', y: 110 + i * 56 }); });
  board(R.g, -5.0, 1.75, 0.34, 3.3, 2.4, textTex(lines, 640, 420, '#352731')); })();


// ---------- task writes (passcode) ----------
function getPass() { let p = localStorage.getItem('qt_pass'); if (!p) { p = prompt('الباسورد بتاع المكتب:'); if (p) localStorage.setItem('qt_pass', p.trim()); } return p; }
async function taskOp(body) {
  const pass = getPass(); if (!pass) return;
  try {
    const r = await fetch(SB_URL + '/rest/v1/rpc/qt_office_op', { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_pass: pass, ...body }) });
    const j = await r.json();
    if (j && j.ok) { toast('✔ اتسجّل — بيتحدث في Notion'); fetch(SB_URL + '/functions/v1/office-sync', { method: 'POST', headers: { apikey: SB_KEY } }).catch(() => { }); setTimeout(() => { location.hash = 'r=' + encodeURIComponent(current ? current.rk : ''); location.reload(); }, 900); }
    else { if (j && j.error === 'bad_pass') { localStorage.removeItem('qt_pass'); toast('الباسورد غلط'); } else toast('فشل: ' + ((j && (j.error || j.message)) || r.status)); }
  } catch (e) { toast('فشل الاتصال'); }
}
$('pL').addEventListener('click', e => {
  const b = e.target.closest('button[data-a]'); if (!b) return; const box = b.parentElement; const id = +box.dataset.id; const a = b.dataset.a;
  if (a === 'edit') { const nt = prompt('عدّل نص المهمة:', box.dataset.t); if (nt && nt.trim() && nt !== box.dataset.t) taskOp({ p_op: 'edit', p_id: id, p_title: nt.trim() }); return; }
  if (a === 'close') { if (!confirm('قفل المهمة دي؟')) return; taskOp({ p_op: 'close', p_id: id }); return; }
  taskOp({ p_op: 'status', p_id: id, p_status: a });
});
$('na').onclick = () => { const t = $('nt').value.trim(); if (!t || !current || current.type === 'company') return toast('اكتب المهمة الأول'); const client = current.type === 'client' ? current.id : ''; const dept = current.type === 'client' ? $('nd').value : current.id === 'Company Manager' ? 'Management' : current.dept; taskOp({ p_op: 'add', p_dept: dept, p_client: client, p_title: t, p_priority: $('np').value }); };
(() => { const m = location.hash.match(/r=([^&]+)/); if (!m) return; const k = decodeURIComponent(m[1]); const R = k.startsWith('c:') ? CROOMS.find(r => r.key === k.slice(2)) : ROOMS.find(r => r.id === k.slice(2)); history.replaceState(null, '', location.pathname); if (R) setTimeout(() => openRoom(R), 600); })();

$('rf').onclick = async () => { const b = $('rf'); b.disabled = true; b.textContent = '⏳ بيحدّث…'; try { await fetch(SB_URL + '/functions/v1/office-sync', { method: 'POST', headers: { apikey: SB_KEY }, signal: AbortSignal.timeout(20000) }); } catch (e) { } if (current && current.rk) location.hash = 'r=' + encodeURIComponent(current.rk); location.reload(); };
// ---------- loop ----------
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });
const clock = new THREE.Clock();
function loop() {
  const dt = Math.min(clock.getDelta(), 0.05); const now = performance.now() / 1000;
  if (tween) { const k = Math.min(1, (performance.now() - tween.s) / tween.ms); const e = ease(k); camera.position.lerpVectors(tween.p0, tween.p1, e); controls.target.lerpVectors(tween.t0, tween.t1, e); if (k >= 1) tween = null; }
  controls.update();
  chars.forEach(c => stepChar(c, dt));
  leds.forEach(l => l.m.visible = Math.sin(now * 3 + l.ph) > -0.3);
  clouds.forEach(c => { c.position.x += dt * 0.8; if (c.position.x > 120) c.position.x = -120; });
  clockHands.forEach((h, i) => h.rotation.z = -now * (i ? 0.01 : 0.12));
  rings.forEach(r => { const k = (now % 1.4) / 1.4; r.scale.setScalar(1 + k * 0.8); r.material.opacity = 0.8 * (1 - k); });
  audioTick(now);
  renderer.render(scene, camera); requestAnimationFrame(loop);
}
window.__ready = true; loop();
setTimeout(() => { $('load').style.opacity = 0; setTimeout(() => $('load').remove(), 700); }, 400);
window.__office = { flyTo, openRoom, ROOMS, CROOMS, THREE, camera, controls, HOME };
