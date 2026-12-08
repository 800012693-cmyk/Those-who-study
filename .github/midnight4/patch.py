"""Audit round 3: guarantee every impostor carries a detectable tell."""
import hashlib
import io
import sys

JS = 'games/midnight-shift/game.js'
EXPECT = '17ebc1c22120ee6a487a1ce50468e919a6a58243132557e2d3defb1e68bbeaa1'


def rep(s, old, new):
    if old not in s:
        sys.exit('missing fragment: %r' % old[:60])
    return s.replace(old, new, 1)


js = io.open(JS, encoding='utf-8').read()

js = rep(js, "      else if (mode === 2) c.rec.name = pick(FIRST) + ' ' + c.name.split(' ')[1];",
         "      else if (mode === 2) c.rec.name = pick(FIRST.filter(n => n !== c.name.split(' ')[0])) + ' ' + c.name.split(' ')[1];")

js = rep(js, "    if (chosen.includes('answer')) c.wrongName = pick(FIRST) + ' ' + pick(LAST);",
         "    if (chosen.includes('answer')) {\n      let wn = c.name;\n      for (let i = 0; i < 24 && wn === c.name; i++) wn = pick(FIRST) + ' ' + pick(LAST);\n      c.wrongName = wn;\n    }")

io.open(JS, 'w', encoding='utf-8').write(js)

got = hashlib.sha256(io.open(JS, 'rb').read()).hexdigest()
print('%s %s' % (JS, got))
if got != EXPECT:
    print('HASH MISMATCH')
    sys.exit(1)
print('patched file matches the tested copy')
