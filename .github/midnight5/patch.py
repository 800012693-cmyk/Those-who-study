"""Audit round 4: the rule card now teaches the tells the game actually uses."""
import hashlib
import io
import sys

HTML = 'games/midnight-shift/index.html'
EXPECT = '199e39cc9c886a57417c8ed328092508aa19bcde1fd0285aadbf62bc2f9dd1c7'

CSS_OLD = '  .rulesbox{max-width:560px; border:1px solid var(--line); background:#0a110d; padding:20px 22px; font-size:12.5px; line-height:1.95; color:#a9c6b4}'
CSS_NEW = (
    '  .rulesbox{max-width:560px; max-height:100%; display:flex; flex-direction:column; border:1px solid var(--line); background:#0a110d; padding:20px 22px; font-size:12.5px; line-height:1.95; color:#a9c6b4}\n'
    '  .rulesbody{overflow-y:auto; overscroll-behavior:contain}\n'
    '  @media (max-width:520px){ .rulesbox{padding:15px 16px; font-size:11.5px; line-height:1.72} .rulesbox h3{margin-bottom:7px} }\n'
    '  @media (max-height:420px) and (min-width:480px){ .rulesbox{max-width:660px; padding:14px 18px; font-size:11.5px; line-height:1.68} .rulesbox h3{margin-bottom:6px} .rulesbody{column-count:2; column-gap:20px} }'
)

EDITS = [
    (
        '<b>Their licence photo will not match their face.</b> Look at the hair colour, the glasses, the hat, the eyes, the width of the jaw.<br>',
        '<b>One of these will be wrong &mdash; sometimes two.</b><br>\n      <b>The photo.</b> Compare it with the face: hair colour, hairstyle, glasses, hat, width of the jaw.<br>',
    ),
    (
        '<b>Their county record will not match their licence</b> \u2014',
        '<b>The record.</b> It will not match the licence &mdash;',
    ),
    (
        '<b>They will not know their own name.</b> Ask. A person answers without thinking.<br>',
        '<b>The name.</b> Ask. A person answers without thinking; an impostor says a name that is not on the licence.<br>',
    ),
    (
        'If all three line up, serve them. If one does not, turn it away (the county pays a handling fee) or shoot it. Shooting a person ends your shift.<br>',
        "If all three line up, serve them. If one does not, turn it away (the county pays $8) or shoot it. Shooting a person ends your shift.<br>",
    ),
    (
        '      Miss one and it comes back before dawn \u2014 board the windows fast.',
        "      Your shift runs to 6:00 and you have to clear the night's quota to keep it. Miss an impostor and it comes back before dawn &mdash; board the windows fast.",
    ),
    (
        '<b>1. Check the ID.</b> Name, date of birth, address, and the photo.<br>',
        '<b>1. Check the ID.</b> Name, date of birth, address, and the photo &mdash; hair, hairstyle, glasses, hat, jaw.<br>',
    ),
]

s = io.open(HTML, encoding='utf-8').read()
for old, new in EDITS:
    if old not in s:
        sys.exit('missing fragment: ' + old[:60])
    s = s.replace(old, new, 1)
if CSS_OLD not in s:
    sys.exit('missing CSS rule')
s = s.replace(CSS_OLD, CSS_NEW, 1)

# the text scrolls, so the Got it button stays visible on short screens
s = s.replace('      <h3>How to spot a doppelganger</h3>', '      <div class="rulesbody">\n      <h3>How to spot a doppelganger</h3>', 1)
s = s.replace('\n      <div><button class="btn primary" id="rulesClose">', '\n      </div>\n      <div><button class="btn primary" id="rulesClose">', 1)

io.open(HTML, 'w', encoding='utf-8').write(s)
got = hashlib.sha256(io.open(HTML, 'rb').read()).hexdigest()
print(HTML + ' ' + got)
if got != EXPECT:
    sys.exit('hash mismatch')
print('patched page matches the tested copy')
