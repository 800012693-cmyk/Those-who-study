'use strict';
/* ============================================================
   MIDNIGHT SHIFT — a browser clone of the night-shift
   doppelganger loop. No dependencies, no assets, no network.
   ============================================================ */

/* ---------------- helpers ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const rnd = (a, b) => a + Math.random() * (b - a);
const irnd = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const chance = p => Math.random() < p;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const money = n => (n < 0 ? '-$' : '$') + Math.abs(Math.round(n));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = irnd(0, i);[a[i], a[j]] = [a[j], a[i]]; } return a; }
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = clamp((n >> 16) + amt, 0, 255), g = clamp(((n >> 8) & 255) + amt, 0, 255), b = clamp((n & 255) + amt, 0, 255);
  return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
}

/* ---------------- audio ---------------- */
const SFX = (() => {
  let ctx = null, muted = false;
  const ac = () => (ctx = ctx || new (window.AudioContext || window.webkitAudioContext)());
  function tone(f, d = .09, type = 'square', g = .05, to = 0) {
    if (muted) return;
    try {
      const c = ac(), o = c.createOscillator(), ga = c.createGain();
      o.type = type; o.frequency.setValueAtTime(f, c.currentTime);
      if (to) o.frequency.exponentialRampToValueAtTime(Math.max(30, to), c.currentTime + d);
      ga.gain.setValueAtTime(g, c.currentTime);
      ga.gain.exponentialRampToValueAtTime(.0001, c.currentTime + d);
      o.connect(ga).connect(c.destination); o.start(); o.stop(c.currentTime + d + .02);
    } catch (e) { /* audio is optional */ }
  }
  function noise(d = .3, g = .06, lp = 900) {
    if (muted) return;
    try {
      const c = ac(), n = Math.floor(c.sampleRate * d), buf = c.createBuffer(1, n, c.sampleRate), data = buf.getChannelData(0);
      for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const s = c.createBufferSource(); s.buffer = buf;
      const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp;
      const ga = c.createGain(); ga.gain.value = g;
      s.connect(f).connect(ga).connect(c.destination); s.start();
    } catch (e) { /* audio is optional */ }
  }
  return {
    get muted() { return muted; },
    toggle() { muted = !muted; if (!muted) tone(520, .06, 'sine', .04); return muted; },
    door() { tone(660, .10, 'sine', .05); setTimeout(() => tone(880, .13, 'sine', .045), 95); },
    click() { tone(420, .04, 'square', .03); },
    deny() { tone(150, .18, 'sawtooth', .045, 90); },
    serve() { tone(740, .07, 'sine', .05); setTimeout(() => tone(990, .12, 'sine', .045), 80); },
    shot() { noise(.35, .16, 1800); tone(90, .22, 'sawtooth', .08, 40); },
    scare() { noise(.7, .18, 500); tone(60, .6, 'sawtooth', .07, 35); },
    win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, .16, 'triangle', .05), i * 130)); },
    lose() { [300, 240, 180, 120].forEach((f, i) => setTimeout(() => tone(f, .22, 'sawtooth', .05), i * 160)); }
  };
})();

/* ---------------- content ---------------- */
const FIRST = ['Dale', 'Marcy', 'Ron', 'Edith', 'Tobias', 'Lena', 'Gus', 'Priya', 'Hank', 'Nadia', 'Walt', 'Coral', 'Emmett', 'June', 'Ruben', 'Sable', 'Otis', 'Wren', 'Del', 'Marta', 'Cliff', 'Ines', 'Boyd', 'Tessa', 'Amos', 'Ruth', 'Vince', 'Opal'];
const LAST = ['Rourke', 'Vance', 'Elwood', 'Kestrel', 'Marsh', 'Dunne', 'Hollis', 'Pike', 'Sable', 'Voss', 'Quill', 'Barre', 'Fenn', 'Loomis', 'Ash', 'Crane', 'Doyle', 'Mercer', 'Tate', 'Wend'];
const STREETS = ['Route 9', 'Cannery Rd', 'Pine Flat', 'Old Mill Ln', 'Halvor St', 'Kiln Rd', 'Depot Ave', 'Cedar Cut'];
const TOWNS = ['Colville', 'Halden', 'Pinecrest', 'Marrow', 'Bishop', 'Kettle Falls'];
const ITEMS = [['Coffee', 3], ['Ice', 2], ['Cigarettes', 9], ['Candy bar', 2], ['Jerky', 5], ['Soda', 2], ['Lotto ticket', 3], ['Bandages', 6], ['Motor oil', 8], ['Bread', 4], ['Batteries', 7], ['Energy drink', 4], ['Sunflower seeds', 3], ['Milk', 4], ['Chewing gum', 2], ['Crisps', 3]];
const SKIN = ['#f0c9a5', '#e3b491', '#c98f63', '#a86f47', '#84543a', '#6f4530'];
const HAIR = ['#241811', '#4b3122', '#7a5433', '#b8935a', '#d9d2c4', '#8f3f2b', '#2f2f38'];
const EYE = ['#4a6b8a', '#3d6b4a', '#6b4a2a', '#57575f', '#3f5c74', '#5e4630'];
const COAT = ['#202a33', '#2c2622', '#33202a', '#1e2b24', '#2a2333', '#3a3026'];
const NIGHTS = [
  { quota: 55, dop: .30, pat: 27, len: 150, double: .10 },
  { quota: 80, dop: .42, pat: 25, len: 150, double: .20 },
  { quota: 105, dop: .52, pat: 23, len: 150, double: .32 },
  { quota: 115, dop: .62, pat: 21, len: 150, double: .44 },
  { quota: 135, dop: .72, pat: 19, len: 150, double: .56 }
];
const QUESTIONS = [
  { q: 'Mind telling me your name?', k: 'name' },
  { q: 'Where are you headed tonight?', k: 'road' },
  { q: 'You from around here?', k: 'local' }
];
const ROAD = ['Up to Colville, my sister’s got a flat.', 'Just passing through — long drive.', 'Home. It’s been a long shift.', 'Back to the mill, I’m on at four.', 'Nowhere special. Just driving.'];
const LOCAL = ['Grew up two towns over.', 'Moved out here in ’88.', 'Born here, unfortunately.', 'Not really. Stayed for work.', 'My folks are out on Route 9.'];

/* ---------------- faces ---------------- */
function randomFace() {
  return {
    skin: pick(SKIN),
    hair: pick(HAIR),
    hairStyle: irnd(0, 2),
    eye: pick(EYE),
    w: rnd(.94, 1.06),
    glasses: chance(.26),
    hat: chance(.16),
    stubble: chance(.28),
    coat: pick(COAT)
  };
}
const MUTS = [
  f => { f.hair = pick(HAIR.filter(h => h !== f.hair)); },
  f => { f.glasses = !f.glasses; },
  f => { f.hat = !f.hat; },
  f => { f.w = f.w > 1 ? .84 : 1.16; },
  f => { f.hairStyle = (f.hairStyle + 1) % 3; }
];
function mutateFace(f) { pick(MUTS)(f); }

function drawHair(c, p) {
  c.fillStyle = p.hair;
  if (p.hairStyle === 0) {
    c.beginPath();
    c.ellipse(100, 78, 47 * p.w, 34, 0, Math.PI, 0);
    c.lineTo(100 + 47 * p.w, 104);
    c.quadraticCurveTo(100 + 29 * p.w, 86, 100, 86);
    c.quadraticCurveTo(100 - 29 * p.w, 86, 100 - 47 * p.w, 104);
    c.closePath(); c.fill();
    c.fillRect(100 - 47 * p.w, 96, 8, 16);
    c.fillRect(100 + 47 * p.w - 8, 96, 8, 16);
  } else if (p.hairStyle === 1) {
    c.beginPath();
    c.ellipse(100, 78, 50 * p.w, 38, 0, Math.PI, 0);
    c.rect(100 - 50 * p.w, 78, 14, 84);
    c.rect(100 + 50 * p.w - 14, 78, 14, 84);
    c.fill();
  } else {
    c.beginPath();
    c.ellipse(100, 66, 40 * p.w, 26, 0, Math.PI, 0);
    c.fill();
    c.beginPath(); c.ellipse(100 - 44 * p.w, 96, 9, 18, 0, 0, 7); c.fill();
    c.beginPath(); c.ellipse(100 + 44 * p.w, 96, 9, 18, 0, 0, 7); c.fill();
  }
}

function drawBust(c, p, dx, dy, s, blink, photo) {
  c.save();
  c.translate(dx, dy);
  c.scale(s, s);
  if (photo) { c.fillStyle = '#b7b197'; c.fillRect(0, 0, 200, 240); }

  /* shoulders */
  c.fillStyle = p.coat;
  c.beginPath();
  c.moveTo(8, 252);
  c.quadraticCurveTo(14, 198, 58, 176);
  c.quadraticCurveTo(78, 166, 100, 166);
  c.quadraticCurveTo(122, 166, 142, 176);
  c.quadraticCurveTo(186, 198, 192, 252);
  c.closePath(); c.fill();

  /* jacket shading + collar */
  c.fillStyle = 'rgba(0,0,0,.22)';
  c.beginPath(); c.moveTo(8, 252); c.quadraticCurveTo(16, 204, 64, 180); c.lineTo(64, 252); c.closePath(); c.fill();
  c.fillStyle = shade(p.coat, 18);
  c.beginPath(); c.moveTo(100, 168); c.lineTo(78, 196); c.lineTo(100, 214); c.lineTo(122, 196); c.closePath(); c.fill();
  c.fillStyle = 'rgba(0,0,0,.35)';
  c.beginPath(); c.moveTo(100, 186); c.lineTo(88, 200); c.lineTo(100, 214); c.lineTo(112, 200); c.closePath(); c.fill();

  /* neck */
  c.fillStyle = shade(p.skin, -18);
  c.fillRect(86, 142, 28, 34);

  /* ears */
  c.fillStyle = shade(p.skin, -8);
  c.beginPath(); c.ellipse(100 - 45 * p.w, 112, 9, 15, 0, 0, 7); c.fill();
  c.beginPath(); c.ellipse(100 + 45 * p.w, 112, 9, 15, 0, 0, 7); c.fill();

  /* head */
  c.fillStyle = p.skin;
  c.beginPath(); c.ellipse(100, 110, 44 * p.w, 55, 0, 0, 7); c.fill();

  /* cheek shading */
  c.fillStyle = 'rgba(0,0,0,.10)';
  c.beginPath(); c.ellipse(100 + 30 * p.w, 124, 14, 22, 0, 0, 7); c.fill();
  c.beginPath(); c.ellipse(100 - 30 * p.w, 124, 14, 22, 0, 0, 7); c.fill();

  /* hair */
  drawHair(c, p);

  /* brows */
  c.strokeStyle = shade(p.hair, -6); c.lineWidth = 3.4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(100 - 26 * p.w, 92); c.quadraticCurveTo(100 - 17 * p.w, 87, 100 - 8 * p.w, 92); c.stroke();
  c.beginPath(); c.moveTo(100 + 8 * p.w, 92); c.quadraticCurveTo(100 + 17 * p.w, 87, 100 + 26 * p.w, 92); c.stroke();

  /* eyes */
  const ex = 17 * p.w, ey = 105;
  c.fillStyle = '#f6f2e8';
  if (blink) {
    c.strokeStyle = '#2a201a'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(100 - ex - 7, ey); c.lineTo(100 - ex + 7, ey); c.stroke();
    c.beginPath(); c.moveTo(100 + ex - 7, ey); c.lineTo(100 + ex + 7, ey); c.stroke();
  } else {
    c.beginPath(); c.ellipse(100 - ex, ey, 7, 4.9, 0, 0, 7); c.fill();
    c.beginPath(); c.ellipse(100 + ex, ey, 7, 4.9, 0, 0, 7); c.fill();
    c.fillStyle = p.eye;
    c.beginPath(); c.arc(100 - ex, ey, 3.2, 0, 7); c.fill();
    c.beginPath(); c.arc(100 + ex, ey, 3.2, 0, 7); c.fill();
    c.fillStyle = '#120d09';
    c.beginPath(); c.arc(100 - ex, ey, 1.5, 0, 7); c.fill();
    c.beginPath(); c.arc(100 + ex, ey, 1.5, 0, 7); c.fill();
  }

  /* nose */
  c.strokeStyle = shade(p.skin, -34); c.lineWidth = 2.2;
  c.beginPath(); c.moveTo(100, 110); c.quadraticCurveTo(96, 126, 104, 128); c.stroke();

  /* mouth */
  c.strokeStyle = shade(p.skin, -55); c.lineWidth = 2.6;
  c.beginPath(); c.moveTo(100 - 11, 144); c.quadraticCurveTo(100, 149, 100 + 11, 144); c.stroke();

  /* stubble */
  if (p.stubble) {
    c.fillStyle = 'rgba(38,28,20,.22)';
    c.beginPath(); c.ellipse(100, 140, 30 * p.w, 20, 0, 0, Math.PI); c.fill();
  }

  /* glasses */
  if (p.glasses) {
    c.strokeStyle = 'rgba(20,24,26,.85)'; c.lineWidth = 2.6;
    c.strokeRect(100 - ex - 13, ey - 10, 26, 20);
    c.strokeRect(100 + ex - 13, ey - 10, 26, 20);
    c.beginPath(); c.moveTo(100 - ex + 13, ey); c.lineTo(100 + ex - 13, ey); c.stroke();
  }

  /* hat */
  if (p.hat) {
    c.fillStyle = '#2b3a44';
    c.beginPath(); c.ellipse(100, 76, 37 * p.w, 21, 0, Math.PI, 0); c.fill();
    c.fillRect(100 - 37 * p.w, 70, 74 * p.w, 9);
    c.fillStyle = '#1d2830';
    c.beginPath(); c.ellipse(100, 79, 45 * p.w, 7, 0, 0, 7); c.fill();
  }

  if (photo) {
    c.fillStyle = 'rgba(196,186,150,.16)'; c.fillRect(0, 0, 200, 240);
    c.strokeStyle = 'rgba(60,50,40,.35)'; c.lineWidth = 3; c.strokeRect(6, 6, 188, 228);
  }
  c.restore();
}

/* ---------------- state ---------------- */
const G = {
  phase: 'title',
  night: 1,
  clock: 0,
  take: 0,
  served: 0,
  turned: 0,
  complaints: 0,
  cur: null,
  nextIn: 1.4,
  chore: null,
  choreIn: 14,
  cfg: NIGHTS[0],
  breach: null,
  endless: false,
  t: 0
};
const BEST_KEY = 'midnightShift.best';

/* ---------------- customer ---------------- */
function basket() {
  const n = irnd(2, 5), picked = [], used = {};
  for (let i = 0; i < n; i++) {
    let it = pick(ITEMS);
    while (used[it[0]] && picked.length < 6) it = pick(ITEMS);
    if (used[it[0]]) continue;
    used[it[0]] = 1; picked.push(it);
  }
  return { items: picked, total: picked.reduce((s, i) => s + i[1] + rnd(0, .9), 0) };
}

function makeCustomer() {
  const face = randomFace();
  const idFace = Object.assign({}, face);
  const name = pick(FIRST) + ' ' + pick(LAST);
  const dob = `${String(irnd(1, 12)).padStart(2, '0')}/${String(irnd(1, 28)).padStart(2, '0')}/${irnd(1954, 1981)}`;
  const addr = `${irnd(12, 980)} ${pick(STREETS)}, ${pick(TOWNS)}`;
  const height = `${irnd(5, 6)}'${irnd(1, 11)}"`;
  const b = basket();
  const isDoppel = chance(G.cfg.dop);

  const c = {
    name, dob, addr, height,
    exp: `08/${irnd(26, 29)}`,
    idNo: `WA-${irnd(100000, 999999)}`,
    face, idFace,
    items: b.items, total: Math.max(6, Math.round(b.total)),
    isDoppel,
    pat: G.cfg.pat, patMax: G.cfg.pat,
    asked: {},
    rec: { name, dob, addr, note: '' },
    blink: 0, blinkAt: rnd(2, 5),
    sway: rnd(0, 7)
  };

  if (isDoppel) {
    const kinds = shuffle(['face', 'record', 'answer']);
    const count = chance(G.cfg.double) ? 2 : 1;
    const chosen = kinds.slice(0, count);
    c.tells = chosen;
    if (chosen.includes('face')) mutateFace(c.idFace);
    if (chosen.includes('record')) {
      const mode = irnd(0, 3);
      if (mode === 0) c.rec.dob = c.dob.replace(/\/\d{4}$/, '/' + (parseInt(c.dob.slice(-4), 10) + irnd(2, 5)));
      else if (mode === 1) c.rec.addr = c.addr.replace(/^\d+/, m => String(Math.max(5, parseInt(m, 10) + irnd(20, 90))));
      else if (mode === 2) c.rec.name = pick(FIRST.filter(n => n !== c.name.split(' ')[0])) + ' ' + c.name.split(' ')[1];
      else { c.rec.note = 'NO RECORD ON FILE'; c.rec.name = '—'; c.rec.dob = '—'; c.rec.addr = '—'; }
    }
    if (chosen.includes('answer')) {
      let wn = c.name;
      for (let i = 0; i < 24 && wn === c.name; i++) wn = pick(FIRST) + ' ' + pick(LAST);
      c.wrongName = wn;
    }
    /* doppelgangers barely blink */
    c.blinkAt = rnd(9, 16);
  }
  return c;
}

/* ---------------- DOM ---------------- */
const screens = { title: $('#title'), play: $('#play'), breach: $('#breach'), over: $('#over') };
function show(name) {
  Object.values(screens).forEach(s => s.classList.remove('show'));
  screens[name].classList.add('show');
  G.phase = name;
}
function log(msg) {
  const el = $('#log');
  el.innerHTML = '<b>' + esc(clockText()) + '</b> · ' + msg;
}
function clockText() {
  const h = Math.floor(G.clock / 60), m = Math.floor(G.clock % 60);
  const hh = h === 0 ? 12 : h;
  return `${hh}:${String(m).padStart(2, '0')} AM`;
}
function panel(html) { $('#panel').innerHTML = html; }
function hint(text) { panel('<div class="hint">' + text + '</div>'); }

function updateHud() {
  $('#hNight').textContent = G.endless ? '∞' : G.night;
  $('#hClock').textContent = clockText();
  $('#cash').textContent = money(G.take);
  $('#quota').textContent = money(G.cfg.quota);
  const pat = $('#pat');
  const frac = G.cur ? clamp(G.cur.pat / G.cur.patMax, 0, 1) : 0;
  pat.firstElementChild.style.width = (frac * 100) + '%';
  pat.classList.toggle('low', frac <= .5 && frac > .22);
  pat.classList.toggle('crit', frac <= .22);
  const h = $('#hearts');
  h.innerHTML = [0, 1, 2].map(i => i < G.complaints ? '<b>●</b>' : '○').join('');
  const who = $('#whoName'), tag = $('#whoTag');
  if (G.cur) {
    who.textContent = G.cur.asked.id ? G.cur.name : 'Customer';
    tag.textContent = G.cur.items.length + ' items · ' + money(G.cur.total);
  } else {
    who.textContent = 'Empty';
    tag.textContent = 'no customer';
  }
  $('#chore').classList.toggle('show', !!G.chore);
  if (G.chore) {
    $('#choreTxt').textContent = G.chore.label;
    $('#choreTime').textContent = Math.ceil(G.chore.t) + 's';
  }
}

/* ---------------- actions ---------------- */
function act(kind) {
  const c = G.cur;
  if (G.phase !== 'play' || paused()) return;
  if (!c) { log('Nobody at the counter.'); SFX.deny(); return; }
  SFX.click();
  if (kind === 'id') {
    c.asked.id = true;
    panel(`<div class="idcard">
      <div class="top"><span>Washington · Driver Licence</span><span>${c.idNo}</span></div>
      <div class="body">
        <canvas id="idphoto" width="168" height="208"></canvas>
        <dl>
          <dt>Name</dt><dd>${esc(c.name)}</dd>
          <dt>DOB</dt><dd>${c.dob}</dd>
          <dt>Address</dt><dd>${esc(c.addr)}</dd>
          <dt>Height</dt><dd>${c.height}</dd>
          <dt>Expires</dt><dd>${c.exp}</dd>
        </dl>
      </div>
      <div class="flag">Photo must match the holder</div>
    </div>`);
    const cv = $('#idphoto');
    const cx = cv.getContext('2d');
    drawBust(cx, c.idFace, 0, 0, 168 / 200, false, true);
    updateHud();
  } else if (kind === 'rec') {
    c.asked.rec = true;
    const r = c.rec;
    panel(`<div class="record">
      <div class="row"><span>Name</span><span>${esc(r.name)}</span></div>
      <div class="row"><span>DOB</span><span>${r.dob}</span></div>
      <div class="row"><span>Address</span><span>${esc(r.addr)}</span></div>
      <div class="row"><span>Status</span><span class="${r.note ? 'no' : 'ok'}">${r.note || 'CLEAR'}</span></div>
      ${r.note ? `<div class="note">Dispatch flagged this record. Do not approve on the licence alone.</div>` : ''}
    </div>`);
  } else if (kind === 'ask') {
    c.asked.talk = true;
    if (!c.talk) {
      c.talk = QUESTIONS.map(qi => {
        let a;
        if (qi.k === 'name') {
          a = c.isDoppel && c.tells && c.tells.includes('answer') && c.wrongName ? c.wrongName : c.name;
        } else {
          a = pick(qi.k === 'road' ? ROAD : LOCAL);
        }
        return { q: qi.q, a };
      });
    }
    const rows = c.talk.map(r => `<q>${r.q}</q><b>“${esc(r.a)}”</b>`).join('');
    panel('<div class="talk">' + rows + '</div>');
  } else if (kind === 'serve') {
    serve();
  } else if (kind === 'turn') {
    turnAway();
  } else if (kind === 'shoot') {
    shoot();
  }
}

function endCustomer() {
  G.cur = null;
  G.nextIn = 1.6 * rnd(.85, 1.2);
  hint('Nobody at the counter. Watch the door.');
  updateHud();
}

function serve() {
  const c = G.cur;
  if (!c) return;
  if (c.isDoppel) {
    SFX.deny();
    log('You took the money. The register did not move.');
    G.cur = null;
    startBreach();
    return;
  }
  G.take += c.total;
  G.served++;
  SFX.serve();
  log(`Sale ${money(c.total)} — “Thanks, hon.”`);
  endCustomer();
}

function turnAway() {
  const c = G.cur;
  if (!c) return;
  if (c.isDoppel) {
    SFX.deny();
    G.take += 8;
    log('It stared for four seconds, then stepped back into the dark. County handling fee +$8.');
    G.turned++;
    endCustomer();
    return;
  }
  G.complaints++;
  G.turned++;
  SFX.deny();
  log('You refused a paying customer. They want the manager.');
  if (G.complaints >= 3) { finishNight(false, 'Three complaints in one night. Corporate pulled the shift.'); return; }
  endCustomer();
}

function shoot() {
  const c = G.cur;
  if (!c) return;
  SFX.shot();
  if (c.isDoppel) {
    G.take += 15;
    log('It came apart like wet paper. County bounty +$15.');
    endCustomer();
    return;
  }
  G.complaints = 3;
  G.take -= 30;
  log('That was a person. The county is going to hear about this.');
  finishNight(false, 'You shot a customer. The shift is over and so is the job.');
}

/* ---------------- breach ---------------- */
function startBreach() {
  show('breach');
  const zone = $('#boardzone');
  zone.innerHTML = '';
  G.boardRects = [];
  G.breach = { left: 5, t: 8, total: 8 };
  for (let i = 0; i < 5; i++) addBoard();
  $('#breachBar').style.width = '100%';
  updateBreach();
  SFX.scare();
}
function addBoard() {
  const zone = $('#boardzone');
  const b = document.createElement('button');
  b.className = 'board';
  b.textContent = 'BOARD';
  const bw = 74, bh = 54;
  const zw = zone.clientWidth || 700, zh = zone.clientHeight || 300;
  let x = 0, y = 0;
  for (let tries = 0; tries < 80; tries++) {
    x = rnd(4, Math.max(6, zw - bw - 4));
    y = rnd(4, Math.max(6, zh - bh - 4));
    if (!G.boardRects.some(q => Math.abs(q.x - x) < bw + 8 && Math.abs(q.y - y) < bh + 8)) break;
  }
  G.boardRects.push({ x, y });
  b.style.left = x + 'px';
  b.style.top = y + 'px';
  b.addEventListener('click', () => {
    if (G.phase !== 'breach') return;
    b.remove();
    G.breach.left--;
    SFX.click();
    updateBreach();
    if (G.breach.left <= 0) surviveBreach();
  });
  zone.appendChild(b);
}
function updateBreach() {
  $('#breachLeft').textContent = G.breach.left + ' board' + (G.breach.left === 1 ? '' : 's') + ' left';
}
function surviveBreach() {
  G.breach = null;
  show('play');
  log('The boards held. Whatever it was, it went back into the dark.');
  hint('Nobody at the counter. Your hands are still shaking.');
  G.nextIn = 3.5;
  updateHud();
}
function failBreach() {
  G.breach = null;
  SFX.scare();
  death('It reached the counter. They found the register still open.');
}

/* ---------------- chores ---------------- */
function spawnChore() {
  const which = pick([
    { label: 'Spill by the door — mop it', short: 'spill' },
    { label: 'Shelf 3 is empty — restock it', short: 'shelf' }
  ]);
  G.chore = { label: which.label, t: 11 };
  log(which.short === 'spill' ? 'Something spilled. The floor is a hazard.' : 'A shelf ran empty. Restock before someone complains.');
  SFX.click();
  updateHud();
}
function doChore() {
  if (!G.chore || paused()) return;
  G.chore = null;
  G.choreIn = rnd(16, 24);
  SFX.click();
  log('Cleaned up. The store looks like a store again.');
  updateHud();
}
function choreFail() {
  G.chore = null;
  G.choreIn = rnd(16, 24);
  G.take -= 4;
  log('You left it. A customer walked out — $4 lost.');
  updateHud();
}

/* ---------------- night flow ---------------- */
function nightCfg(n) {
  if (n <= NIGHTS.length) return Object.assign({}, NIGHTS[n - 1]);
  const over = n - NIGHTS.length;
  return { quota: 135 + over * 25, dop: Math.min(.82, .72 + over * .02), pat: Math.max(15, 19 - over), len: 150, double: Math.min(.8, .56 + over * .04) };
}

function startNight(n) {
  if (n === 1) G.endless = false;
  G.night = n;
  G.cfg = nightCfg(n);
  G.clock = 0;
  G.take = 0;
  G.served = 0;
  G.turned = 0;
  G.complaints = 0;
  G.cur = null;
  G.nextIn = 1.6;
  G.chore = null;
  G.choreIn = 16;
  G.breach = null;
  $('#chore').classList.remove('show');
  $$('#boardzone .board').forEach(b => b.remove());
  hint('Nobody at the counter. Watch the door.');
  show('play');
  log('Shift start. The pumps are quiet.');
  updateHud();
}

function finishNight(ok, reason) {
  if (G.phase === 'over') return;
  const met = G.take >= G.cfg.quota;
  const won = ok && met;
  show('over');
  const title = $('#overTitle');
  title.className = won ? 'win' : 'dead';
  title.textContent = won ? 'SHIFT COMPLETE' : 'SHIFT OVER';
  $('#sTake').textContent = money(G.take);
  $('#sQuota').textContent = money(G.cfg.quota);
  $('#sServed').textContent = G.served;
  $('#sTurned').textContent = G.turned;

  const btns = $('#overBtns');
  btns.innerHTML = '';

  if (won) {
    SFX.win();
    const isLast = G.night >= NIGHTS.length && !G.endless;
    $('#quip').textContent = isLast
      ? 'Five nights. The dog’s medicine is paid for, the store is still standing, and the sun is coming up over the pumps.'
      : `Quota met with ${money(G.take - G.cfg.quota)} to spare. The ledger goes in the drawer and the drawer gets locked.`;
    addOverBtn(isLast ? 'Endless shift' : 'Next shift', 'primary', () => {
      if (isLast) { G.endless = true; startNight(6); } else startNight(G.night + 1);
    });
    addOverBtn('Back to title', '', () => { show('title'); refreshBest(); });
  } else {
    SFX.lose();
    $('#quip').textContent = reason || 'Not enough in the drawer when the sun came up. The store does not care how tired you are.';
    addOverBtn('Retry shift', 'primary', () => startNight(G.night));
    addOverBtn('Back to title', '', () => { show('title'); refreshBest(); });
  }
  if (won) saveBest();
}

function death(reason) {
  show('over');
  const title = $('#overTitle');
  title.className = 'dead';
  title.textContent = 'FOUND';
  $('#quip').textContent = reason || 'The shift ended early.';
  $('#sTake').textContent = money(G.take);
  $('#sQuota').textContent = money(G.cfg.quota);
  $('#sServed').textContent = G.served;
  $('#sTurned').textContent = G.turned;
  const btns = $('#overBtns'); btns.innerHTML = '';
  addOverBtn('Retry shift', 'primary', () => startNight(G.night));
  addOverBtn('Back to title', '', () => { show('title'); refreshBest(); });
  SFX.lose();
}
function addOverBtn(label, cls, fn) {
  const b = document.createElement('button');
  b.className = 'btn ' + cls;
  b.textContent = label;
  b.addEventListener('click', fn);
  $('#overBtns').appendChild(b);
}

function saveBest() {
  try {
    const best = parseInt(localStorage.getItem(BEST_KEY) || '0', 10);
    if (G.night > best) localStorage.setItem(BEST_KEY, String(G.night));
  } catch (e) { /* private mode */ }
}
function refreshBest() {
  let best = 0;
  try { best = parseInt(localStorage.getItem(BEST_KEY) || '0', 10); } catch (e) { }
  $('#best').textContent = best ? 'night ' + best : '—';
}

/* ---------------- loop ---------------- */
function paused() { return $('#rules').classList.contains('show'); }

function tickPlay(dt) {
  G.clock += dt * (360 / G.cfg.len);
  if (G.clock >= 360) {
    finishNight(true, null);
    return;
  }
  if (G.cur) {
    G.cur.pat -= dt;
    if (G.cur.pat <= 0) {
      if (G.cur.isDoppel) {
        log('It stopped smiling and walked out. The bell kept ringing.');
      } else {
        G.complaints++;
        log('The customer gave up and left. That is a complaint.');
        if (G.complaints >= 3) { finishNight(false, 'Three complaints in one night. Corporate pulled the shift.'); return; }
      }
      SFX.deny();
      endCustomer();
    }
  } else {
    G.nextIn -= dt;
    if (G.nextIn <= 0) spawnCustomer();
  }
  if (G.chore) {
    G.chore.t -= dt;
    if (G.chore.t <= 0) choreFail();
  } else {
    G.choreIn -= dt;
    if (G.choreIn <= 0) spawnChore();
  }
}

function spawnCustomer() {
  G.cur = makeCustomer();
  hint('Someone is at the counter. Check the ID.');
  SFX.door();
  log('The bell goes. A customer walks in.');
  updateHud();
}

/* ---------------- scene drawing ---------------- */
const cv = $('#cv'), cx = cv.getContext('2d');
let lastFitAt = -1e9;
function fit() {
  const now = performance.now();
  if (now - lastFitAt < 150) return;
  lastFitAt = now;
  const r = cv.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(360, Math.round(r.width * dpr));
  const h = Math.max(240, Math.round(r.height * dpr));
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
}
window.addEventListener('resize', fit);

const MOTES = Array.from({ length: 16 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(.6, 1.5), sp: rnd(.01, .04), ph: rnd(0, 7) }));

function scene(t, dt) {
  fit();
  const W = cv.width, H = cv.height;
  const s = Math.min(W / 700, H / 420) * 1.02;
  cx.clearRect(0, 0, W, H);

  /* wall */
  if (!scene.wall || scene.wallH !== H) {
    const g = cx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0d1713'); g.addColorStop(.7, '#080f0c'); g.addColorStop(1, '#050a08');
    scene.wall = g; scene.wallH = H;
  }
  cx.fillStyle = scene.wall; cx.fillRect(0, 0, W, H);
  cx.strokeStyle = 'rgba(120,170,140,.05)'; cx.lineWidth = 1;
  for (let i = 1; i < 6; i++) { const x = W * i / 6; cx.beginPath(); cx.moveTo(x, 0); cx.lineTo(x, H * .76); cx.stroke(); }

  /* shelves */
  const shelfX = W * .035, shelfW = W * .27, shelfTop = H * .13, shelfH = H * .42;
  cx.fillStyle = '#091411'; cx.fillRect(shelfX, shelfTop, shelfW, shelfH);
  cx.strokeStyle = '#15241c';
  for (let r = 0; r < 4; r++) {
    const y = shelfTop + r * (shelfH / 4);
    cx.beginPath(); cx.moveTo(shelfX, y); cx.lineTo(shelfX + shelfW, y); cx.stroke();
    for (let i = 0; i < 7; i++) {
      const bw = shelfW / 9, bx = shelfX + 6 + i * bw * 1.15;
      const bh = (shelfH / 4) * (.32 + ((i * 7 + r * 3) % 5) * .09);
      const hue = ['#2f5f45', '#6b3a2a', '#3a4a6b', '#6b5a2a', '#4a2a4a'][(i + r) % 5];
      cx.fillStyle = hue;
      cx.fillRect(bx, y - bh, bw * .62, bh);
    }
  }

  /* window */
  const wx = W * .66, wy = H * .11, ww = W * .2, wh = H * .32;
  cx.fillStyle = '#050a12'; cx.fillRect(wx, wy, ww, wh);
  const sky = cx.createLinearGradient(0, wy, 0, wy + wh);
  sky.addColorStop(0, '#0a1424'); sky.addColorStop(1, '#05090f');
  cx.fillStyle = sky; cx.fillRect(wx, wy, ww, wh);
  cx.fillStyle = 'rgba(214,232,255,.5)';
  cx.beginPath(); cx.arc(wx + ww * .7, wy + wh * .24, ww * .06, 0, 7); cx.fill();
  cx.fillStyle = 'rgba(214,232,255,.12)';
  cx.beginPath(); cx.arc(wx + ww * .7, wy + wh * .24, ww * .13, 0, 7); cx.fill();
  cx.strokeStyle = 'rgba(130,165,205,.16)'; cx.lineWidth = 1.5;
  for (let i = 0; i < 7; i++) {
    const rx = wx + ((i * 29 + 13) % 100) / 100 * ww, ry = wy + (i * 17 % 70) / 100 * wh;
    cx.beginPath(); cx.moveTo(rx, ry); cx.lineTo(rx - 5, ry + 12); cx.stroke();
  }
  cx.strokeStyle = '#16241c'; cx.lineWidth = 4; cx.strokeRect(wx, wy, ww, wh);
  cx.lineWidth = 2;
  cx.beginPath(); cx.moveTo(wx + ww / 2, wy); cx.lineTo(wx + ww / 2, wy + wh); cx.stroke();

  /* door + exit sign */
  const dx = W * .895, dy = H * .30, dw = W * .075, dh = H * .44;
  cx.fillStyle = '#0a1310'; cx.fillRect(dx, dy, dw, dh);
  cx.strokeStyle = '#1b2a22'; cx.lineWidth = 3; cx.strokeRect(dx, dy, dw, dh);
  cx.fillStyle = 'rgba(255,90,95,.55)';
  cx.fillRect(dx + dw * .18, dy - H * .035, dw * .64, H * .022);

  /* customer (behind the counter) */
  if (G.cur) {
    const c = G.cur;
    const sway = Math.sin(t * 1.3 + c.sway) * 3 * s;
    const bs = Math.min(W / 700, H / 420) * 1.32;
    drawBust(cx, c.face, W / 2 - 100 * bs + sway, H * .86 - 240 * bs, bs, c.blink > 0, false);
  }

  /* counter */
  const counterY = H * .74;
  cx.fillStyle = '#0f1915'; cx.fillRect(0, counterY, W, H - counterY);
  const cg = cx.createLinearGradient(0, counterY, 0, counterY + H * .05);
  cg.addColorStop(0, '#1d2f26'); cg.addColorStop(1, '#101b16');
  cx.fillStyle = cg; cx.fillRect(0, counterY, W, H * .045);
  cx.fillStyle = 'rgba(160,220,185,.07)'; cx.fillRect(0, counterY, W, 2);
  cx.strokeStyle = 'rgba(0,0,0,.35)';
  for (let i = 0; i < 9; i++) { const x = W * i / 9; cx.beginPath(); cx.moveTo(x, counterY + H * .05); cx.lineTo(x, H); cx.stroke(); }

  /* register */
  const rx = W * .075, ry = counterY - H * .085, rw = W * .115, rh = H * .11;
  cx.fillStyle = '#0b1310'; cx.fillRect(rx, ry, rw, rh);
  cx.fillStyle = '#16241d'; cx.fillRect(rx + rw * .07, ry + rh * .13, rw * .86, rh * .3);
  cx.fillStyle = 'rgba(94,240,138,.30)';
  cx.fillRect(rx + rw * .1, ry + rh * .18, rw * .5, 2);
  cx.fillStyle = 'rgba(94,240,138,.16)';
  cx.fillRect(rx + rw * .1, ry + rh * .26, rw * .3, 2);
  for (let r = 0; r < 3; r++) for (let c2 = 0; c2 < 3; c2++) {
    cx.fillStyle = '#243b30';
    cx.fillRect(rx + rw * (.16 + c2 * .24), ry + rh * (.55 + r * .13), rw * .14, rh * .07);
  }

  /* bell + mug */
  cx.fillStyle = '#2a3a30';
  cx.beginPath(); cx.arc(W * .80, counterY - 2, W * .012, Math.PI, 0); cx.fill();
  cx.fillRect(W * .80 - W * .014, counterY - 2, W * .028, 3);
  cx.fillStyle = '#1b241f';
  cx.fillRect(W * .60, counterY - H * .05, W * .022, H * .05);
  cx.fillStyle = '#2a3a30';
  cx.fillRect(W * .60 + W * .022, counterY - H * .04, W * .008, H * .012);

  /* fluorescent flicker */
  const flicker = .55 + .45 * Math.abs(Math.sin(t * 9.3) * Math.cos(t * 3.1));
  cx.fillStyle = 'rgba(190,235,205,' + (.05 * flicker) + ')';
  cx.fillRect(0, 0, W, H * .07);
  cx.fillStyle = 'rgba(190,235,205,' + (.02 * flicker) + ')';
  cx.fillRect(0, H * .07, W, H * .3);

  /* dust */
  for (const m of MOTES) {
    const my = ((m.y + t * m.sp) % 1);
    cx.fillStyle = 'rgba(190,225,205,' + (.05 + .05 * Math.sin(t + m.ph)) + ')';
    cx.beginPath(); cx.arc(m.x * W + Math.sin(t * .4 + m.ph) * 6, my * H, m.r, 0, 7); cx.fill();
  }

  /* closed sign */
  if (!G.cur) {
    cx.fillStyle = 'rgba(150,200,170,.18)';
    cx.font = Math.round(12 * s) + 'px monospace';
    cx.textAlign = 'center';
    cx.fillText('NO CUSTOMER', W / 2, counterY - H * .04);
  }
}

let last = performance.now(), lastHud = 0;
function frame(now) {
  const dt = Math.min((now - last) / 1000, .1);
  last = now;
  G.t += dt;

  if (G.phase === 'play' && !paused()) tickPlay(dt);
  if (G.phase === 'breach' && G.breach && !paused()) {
    G.breach.t -= dt;
    const f = clamp(G.breach.t / G.breach.total, 0, 1);
    $('#breachBar').style.width = (f * 100) + '%';
    if (G.breach.t <= 0) failBreach();
  }

  /* blink timers */
  if (G.cur) {
    G.cur.blinkAt -= dt;
    if (G.cur.blinkAt <= 0) {
      G.cur.blink = .14;
      G.cur.blinkAt = G.cur.isDoppel ? rnd(9, 16) : rnd(2.4, 5.5);
    }
    G.cur.blink = Math.max(0, G.cur.blink - dt);
  }

  if (G.phase === 'play' || G.phase === 'title') scene(now / 1000, dt);
  if (G.phase === 'play' && now - lastHud > 90) { updateHud(); lastHud = now; }
  requestAnimationFrame(frame);
}

/* ---------------- boot ---------------- */
$('#clockIn').addEventListener('click', () => { SFX.click(); startNight(1); });
$('#howBtn').addEventListener('click', () => { SFX.click(); $('#how').classList.toggle('show'); });
function toggleMute() {
  const m = SFX.toggle();
  $('#muteBtn').textContent = 'Sound: ' + (m ? 'off' : 'on');
  $('#mute2').textContent = m ? '✕' : '♪';
}
$('#muteBtn').addEventListener('click', toggleMute);
$('#mute2').addEventListener('click', toggleMute);
let rulesReturn = null;
function rulesOpen() {
  rulesReturn = document.activeElement;
  $('#rules').classList.add('show');
  $('#rulesClose').focus();
}
function rulesClose() {
  $('#rules').classList.remove('show');
  const back = rulesReturn && rulesReturn.focus ? rulesReturn : $('#help2');
  if (back && back.offsetParent !== null) back.focus();
  rulesReturn = null;
}
$('#help2').addEventListener('click', () => { SFX.click(); rulesOpen(); });
$('#rulesClose').addEventListener('click', () => { SFX.click(); rulesClose(); });
$('#rules').addEventListener('click', e => { if (e.target.id === 'rules') rulesClose(); });
$('#rules').addEventListener('keydown', e => {
  if (e.key !== 'Tab') return;
  const f = $$('#rules button, #rules [href], #rules [tabindex]:not([tabindex="-1"])').filter(el => !el.disabled && el.offsetParent !== null);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});
$$('.acts .btn').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
$('#chore').addEventListener('click', doChore);
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (paused()) { if (e.key === 'Escape') { e.preventDefault(); rulesClose(); } return; }
  if (G.phase !== 'play') return;
  const map = { 1: 'id', 2: 'rec', 3: 'ask', 4: 'serve', 5: 'turn', 6: 'shoot' };
  if (map[e.key]) { e.preventDefault(); act(map[e.key]); }
});
refreshBest();
requestAnimationFrame(frame);

/* test hook — harmless in a single-player page */
window.MS = { G, act, startNight, finishNight, makeCustomer, serve, turnAway, shoot, spawn: spawnCustomer };
