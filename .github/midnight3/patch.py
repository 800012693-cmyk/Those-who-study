"""Audit round 2 fixes for Midnight Shift."""
import hashlib
import io
import sys

JS = 'games/midnight-shift/game.js'
HTML = 'games/midnight-shift/index.html'
EXPECT = {
    JS: 'f2bf29886a853d647c6e306055e29592e1d0e513b92adabf8abc98fa5aa73e7b',
    HTML: '1a298273f1e35dc896045f0fde3afe77d76475863f44fc3549ddef48ea752353',
}


def rep(s, old, new):
    if old not in s:
        sys.exit('missing fragment: %r' % old[:60])
    return s.replace(old, new, 1)


js = io.open(JS, encoding='utf-8').read()
html = io.open(HTML, encoding='utf-8').read()

js = rep(js, """document.addEventListener('keydown', e => {
  if (G.phase !== 'play' || paused()) return;""",
"""document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (G.phase !== 'play' || paused()) return;""")

js = rep(js, """  if (c.isDoppel) {
    SFX.lose();
    log('It stared for four seconds, then stepped back into the dark.');
    G.turned++;
    endCustomer();
    return;
  }""",
"""  if (c.isDoppel) {
    SFX.deny();
    G.take += 8;
    log('It stared for four seconds, then stepped back into the dark. County handling fee +$8.');
    G.turned++;
    endCustomer();
    return;
  }""")

js = rep(js, "  { quota: 130, dop: .62, pat: 21, len: 150, double: .44 },\n  { quota: 150, dop: .72, pat: 19, len: 150, double: .56 }",
         "  { quota: 115, dop: .62, pat: 21, len: 150, double: .44 },\n  { quota: 135, dop: .72, pat: 19, len: 150, double: .56 }")
js = rep(js, "  return { quota: 150 + over * 25,", "  return { quota: 135 + over * 25,")

js = rep(js, """  f => { f.hair = pick(HAIR.filter(h => h !== f.hair)); },
  f => { f.eye = pick(EYE.filter(e => e !== f.eye)); },
  f => { f.glasses = !f.glasses; },
  f => { f.hat = !f.hat; },
  f => { f.w = f.w > 1 ? .84 : 1.16; },
  f => { f.stubble = !f.stubble; },
  f => { f.hairStyle = (f.hairStyle + 1) % 3; }""",
"""  f => { f.hair = pick(HAIR.filter(h => h !== f.hair)); },
  f => { f.glasses = !f.glasses; },
  f => { f.hat = !f.hat; },
  f => { f.w = f.w > 1 ? .84 : 1.16; },
  f => { f.hairStyle = (f.hairStyle + 1) % 3; }""")

js = rep(js, """  } else if (kind === 'ask') {
    c.asked.talk = true;
    const rows = QUESTIONS.map(qi => {
      let a;
      if (qi.k === 'name') {
        a = c.isDoppel && c.tells && c.tells.includes('answer') && c.wrongName ? c.wrongName : c.name;
      } else {
        a = pick(qi.k === 'road' ? ROAD : LOCAL);
      }
      return `<q>${qi.q}</q><b>“${esc(a)}”</b>`;
    }).join('');
    panel('<div class="talk">' + rows + '</div>');""",
"""  } else if (kind === 'ask') {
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
    panel('<div class="talk">' + rows + '</div>');""")

js = rep(js, "  const dt = Math.min((now - last) / 1000, .05);", "  const dt = Math.min((now - last) / 1000, .1);")

html = rep(html, "      <b>4. Serve</b> the ones that add up. <b>Turn away</b> the ones that do not.\n      <b>Shoot</b> only when you are certain — the county pays a bounty, but a mistake costs you the shift.<br>",
           "      <b>4. Serve</b> the ones that add up. <b>Turn away</b> the ones that do not — the county pays a handling fee for every impostor you keep out.\n      <b>Shoot</b> only when you are certain — the bounty is bigger, but a mistake costs you the shift.<br>")
html = rep(html, "      If all three line up, serve them. If one does not, turn them away or shoot. Shooting a person ends your shift.<br>",
           "      If all three line up, serve them. If one does not, turn it away (the county pays a handling fee) or shoot it. Shooting a person ends your shift.<br>")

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
