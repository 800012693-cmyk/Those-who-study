"""Apply the audit round-1 fixes to Midnight Shift.

Every replacement asserts that its source text was found, and the two files
are checked against the SHA-256 of the exact copies that were tested locally.
"""
import hashlib
import io
import sys

JS = 'games/midnight-shift/game.js'
HTML = 'games/midnight-shift/index.html'

EXPECT = {
    JS: '65618001e5f84c06561113a7163b385ecaf92b515741c356bf1d664a935b385f',
    HTML: '73754b8e9cc70b08a55a9cd62a50724fce73b95faf4a6e8cb4477d65dd28efa1',
}


def rep(s, old, new):
    if old not in s:
        sys.exit('missing fragment in patch source: %r' % old[:60])
    return s.replace(old, new, 1)


js = io.open(JS, encoding='utf-8').read()
html = io.open(HTML, encoding='utf-8').read()

# ---- game.js -------------------------------------------------------------
js = rep(js, "const money = n => '$' + Math.round(n);",
         "const money = n => (n < 0 ? '-$' : '$') + Math.abs(Math.round(n));")

i = js.index("const CREEPY = [")
j = js.index("];\n", i) + 3
js = js[:i] + js[j:]

js = rep(js, """      if (qi.k === 'name') {
        a = c.wrongName && c.tells && c.tells.includes('answer') ? c.wrongName : c.name;
        if (c.isDoppel && !c.wrongName && chance(.35)) a = c.name.split(' ')[0] + '.';
      } else if (qi.k === 'road') {
        a = c.isDoppel ? pick(CREEPY) : pick(ROAD);
      } else {
        a = c.isDoppel ? pick(CREEPY) : pick(LOCAL);
      }""",
"""      if (qi.k === 'name') {
        a = c.isDoppel && c.tells && c.tells.includes('answer') && c.wrongName ? c.wrongName : c.name;
      } else {
        a = pick(qi.k === 'road' ? ROAD : LOCAL);
      }""")

js = rep(js, "    sway: rnd(0, 7),\n    tellList: []\n", "    sway: rnd(0, 7)\n")
js = rep(js, "  endless: false,\n  flick: 0,\n  t: 0\n", "  endless: false,\n  t: 0\n")
js = rep(js, "return `${hh}:${String(m).padStart(2, '0')} ${h < 6 ? 'AM' : 'AM'}`;",
         "return `${hh}:${String(m).padStart(2, '0')} AM`;")
js = rep(js, "function endCustomer(nextMs) {\n  G.cur = null;\n  G.nextIn = (nextMs || 1600) / 1000 * rnd(.85, 1.2);",
         "function endCustomer() {\n  G.cur = null;\n  G.nextIn = 1.6 * rnd(.85, 1.2);")

js = rep(js, """    addOverBtn('Back to title', '', () => { show('title'); refreshBest(); });
  }
  saveBest();
}""",
"""    addOverBtn('Back to title', '', () => { show('title'); refreshBest(); });
  }
  if (won) saveBest();
}""")
js = rep(js, "  addOverBtn('Back to title', '', () => { show('title'); refreshBest(); });\n  saveBest();\n  SFX.lose();",
         "  addOverBtn('Back to title', '', () => { show('title'); refreshBest(); });\n  SFX.lose();")

js = rep(js, "/* ---------------- loop ---------------- */\nfunction tickPlay(dt) {",
         "/* ---------------- loop ---------------- */\nfunction paused() { return $('#rules').classList.contains('show'); }\n\nfunction tickPlay(dt) {")
js = rep(js, "  if (G.phase === 'play') tickPlay(dt);\n  if (G.phase === 'breach' && G.breach) {",
         "  if (G.phase === 'play' && !paused()) tickPlay(dt);\n  if (G.phase === 'breach' && G.breach && !paused()) {")
js = rep(js, "document.addEventListener('keydown', e => {\n  if (G.phase !== 'play') return;",
         "document.addEventListener('keydown', e => {\n  if (G.phase !== 'play' || paused()) return;")

js = rep(js, """  zone.innerHTML = '';
  G.breach = { left: 5, t: 8, total: 8 };""",
"""  zone.innerHTML = '';
  G.boardRects = [];
  G.breach = { left: 5, t: 8, total: 8 };""")
js = rep(js, """  b.style.left = rnd(2, 84) + '%';
  b.style.top = rnd(6, 76) + '%';""",
"""  const bw = 74, bh = 54;
  const zw = zone.clientWidth || 700, zh = zone.clientHeight || 300;
  let x = 0, y = 0;
  for (let tries = 0; tries < 80; tries++) {
    x = rnd(4, Math.max(6, zw - bw - 4));
    y = rnd(4, Math.max(6, zh - bh - 4));
    if (!G.boardRects.some(q => Math.abs(q.x - x) < bw + 8 && Math.abs(q.y - y) < bh + 8)) break;
  }
  G.boardRects.push({ x, y });
  b.style.left = x + 'px';
  b.style.top = y + 'px';""")

js = rep(js, """function fit() {
  const r = cv.getBoundingClientRect();""",
"""let lastFitAt = -1e9;
function fit() {
  const now = performance.now();
  if (now - lastFitAt < 150) return;
  lastFitAt = now;
  const r = cv.getBoundingClientRect();""")
js = rep(js, """  if (G.phase === 'play' || G.phase === 'title') scene(now / 1000, dt);
  if (G.phase === 'play') updateHud();""",
"""  if (G.phase === 'play' || G.phase === 'title') scene(now / 1000, dt);
  if (G.phase === 'play' && now - lastHud > 90) { updateHud(); lastHud = now; }""")
js = rep(js, "let last = performance.now();\nfunction frame(now) {",
         "let last = performance.now(), lastHud = 0;\nfunction frame(now) {")

# ---- index.html ----------------------------------------------------------
html = rep(html, """  @media (max-width:820px){
    .stage{grid-template-columns:1fr; grid-template-rows:minmax(180px,44vh) 1fr}
    .side{border-left:0; border-top:1px solid var(--line)}
    .scene{min-height:0}
    .hud{font-size:10px; gap:9px}
    .pat{width:80px}
  }""",
"""  @media (max-width:820px){
    .stage{grid-template-columns:1fr; grid-template-rows:minmax(150px,40vh) 1fr}
    .side{border-left:0; border-top:1px solid var(--line); min-height:0; overflow:auto}
    .scene{min-height:0}
    .hud{font-size:10px; gap:9px}
    .pat{width:80px}
  }
  @media (max-height:520px){
    .hud{padding:4px 10px; gap:8px}
    .who{padding:7px 10px}
    .acts{padding:8px; gap:6px}
    .acts .btn{padding:6px 7px; font-size:10px}
    .acts .btn small{display:none}
    .panel{padding:0 10px 10px}
    .stage{grid-template-rows:minmax(120px,36vh) 1fr}
    .logbar{height:26px; font-size:9.5px; padding:4px 10px}
  }""")

html = rep(html, "  .hud .val.bad{color:var(--red)}\n  .hud .val.good{color:var(--green)}\n", "")
html = rep(html, "  #cash.warn{color:var(--amber)}\n", "")
html = rep(html, "  .rulesbox b{color:#e6fff0} .rulesbox .k{color:var(--amber)}", "  .rulesbox b{color:#e6fff0}")

io.open(JS, 'w', encoding='utf-8').write(js)
io.open(HTML, 'w', encoding='utf-8').write(html)

ok = True
for path, want in EXPECT.items():
    got = hashlib.sha256(io.open(path, 'rb').read()).hexdigest()
    print('%s %s' % (path, got))
    if got != want:
        print('HASH MISMATCH for %s' % path)
        ok = False
if not ok:
    sys.exit(1)
print('patched files match the tested copies')
