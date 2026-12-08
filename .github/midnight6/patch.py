"""Audit round 5: the help card is a real modal, and it names its own loss rule."""
import hashlib
import io
import sys

GAME = 'games/midnight-shift/game.js'
PAGE = 'games/midnight-shift/index.html'
EXPECT = {GAME: 'ebcfc8b4c1fe20cec49fe805b5893980ebadc453c7819a3a4470063290663070',
          PAGE: 'ac802c74f9e3c4bf97e965d057799906198c54ee4f9be26b98e1ef470d04a7d8'}
GEDITS = [("function act(kind) {\n  const c = G.cur;\n  if (G.phase !== 'play') return;", "function act(kind) {\n  const c = G.cur;\n  if (G.phase !== 'play' || paused()) return;"), ('function doChore() {\n  if (!G.chore) return;', 'function doChore() {\n  if (!G.chore || paused()) return;'), ("    log('You took the money. It smiled all the way to the door.');", "    log('You took the money. The register did not move.');"), ("$('#help2').addEventListener('click', () => { SFX.click(); $('#rules').classList.toggle('show'); });\n$('#rulesClose').addEventListener('click', () => { SFX.click(); $('#rules').classList.remove('show'); });\n$('#rules').addEventListener('click', e => { if (e.target.id === 'rules') $('#rules').classList.remove('show'); });", 'let rulesReturn = null;\nfunction rulesOpen() {\n  rulesReturn = document.activeElement;\n  $(\'#rules\').classList.add(\'show\');\n  $(\'#rulesClose\').focus();\n}\nfunction rulesClose() {\n  $(\'#rules\').classList.remove(\'show\');\n  const back = rulesReturn && rulesReturn.focus ? rulesReturn : $(\'#help2\');\n  if (back && back.offsetParent !== null) back.focus();\n  rulesReturn = null;\n}\n$(\'#help2\').addEventListener(\'click\', () => { SFX.click(); rulesOpen(); });\n$(\'#rulesClose\').addEventListener(\'click\', () => { SFX.click(); rulesClose(); });\n$(\'#rules\').addEventListener(\'click\', e => { if (e.target.id === \'rules\') rulesClose(); });\n$(\'#rules\').addEventListener(\'keydown\', e => {\n  if (e.key !== \'Tab\') return;\n  const f = $$(\'#rules button, #rules [href], #rules [tabindex]:not([tabindex="-1"])\').filter(el => !el.disabled && el.offsetParent !== null);\n  if (!f.length) return;\n  const first = f[0], last = f[f.length - 1];\n  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }\n  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }\n});'), ("document.addEventListener('keydown', e => {\n  if (e.ctrlKey || e.metaKey || e.altKey) return;\n  if (G.phase !== 'play' || paused()) return;", "document.addEventListener('keydown', e => {\n  if (e.ctrlKey || e.metaKey || e.altKey) return;\n  if (paused()) { if (e.key === 'Escape') { e.preventDefault(); rulesClose(); } return; }\n  if (G.phase !== 'play') return;")]
HEDITS = [('  <div id="rules">', '  <div id="rules" role="dialog" aria-modal="true" aria-labelledby="rulesTitle">'), ('      <h3>How to spot a doppelganger</h3>', '      <h3 id="rulesTitle">How to spot a doppelganger</h3>'), ('  .rulesbox .btn{margin-top:14px}', '  .rulesbox .btn{margin-top:14px}\n  .btn:focus-visible,.iconbtn:focus-visible,.act:focus-visible,.chip:focus-visible{outline:2px solid #8ef0bd; outline-offset:2px}'), ('Shooting a person ends your shift.<br>', 'Shooting a person ends your shift.<br>\n      Turning away a real customer is a complaint &mdash; three in one night and corporate pulls the shift.<br>'), ('the county pays a handling fee for every impostor you keep out.', 'the county pays a handling fee for every impostor you keep out. Turn away a real customer and it counts as a complaint.'), ('  @media (max-height:420px) and (min-width:480px){', '  @media (max-width:360px){ .rulesbox{padding:12px 13px; font-size:10.5px; line-height:1.5} .rulesbox h3{margin-bottom:5px} }\n  @media (max-height:420px) and (min-width:480px){')]

for path, edits in ((GAME, GEDITS), (PAGE, HEDITS)):
    s = io.open(path, encoding='utf-8').read()
    for old, new in edits:
        if old not in s:
            sys.exit('missing fragment in ' + path + ': ' + old[:60])
        s = s.replace(old, new, 1)
    io.open(path, 'w', encoding='utf-8').write(s)

ok = True
for path, want in EXPECT.items():
    got = hashlib.sha256(io.open(path, 'rb').read()).hexdigest()
    print(path + ' ' + got)
    if got != want:
        ok = False
if not ok:
    sys.exit('hash mismatch')
print('patched files match the tested copies')
