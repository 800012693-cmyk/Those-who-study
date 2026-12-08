#!/usr/bin/env python3
"""One-shot: add the official Shift At Midnight card and label the browser tribute."""
import pathlib
import sys

root = pathlib.Path('.').resolve()
data_p = root / 'assets/games-data.js'
html_p = root / 'games/midnight-shift/index.html'

data = data_p.read_text(encoding='utf-8')
html = html_p.read_text(encoding='utf-8')

if 'Shift At Midnight (official)' in data:
    print('already applied')
    sys.exit(0)


def rep(text, old, new, label):
    n = text.count(old)
    assert n == 1, '%s: expected 1 match, got %d' % (label, n)
    return text.replace(old, new)


old_card = '["games/midnight-shift/","\U0001F319","Midnight Shift","Night shift at a lonely gas station: check licences, county records and faces, and keep the doppelgangers out till 6 AM.","s"],'
new_card = (
    '["https://store.steampowered.com/app/3722330/Shift_At_Midnight/","\U0001F55B","Shift At Midnight (official)","The real game by Bun Muen: check paperwork, spot doppelgangers, board up and hide. Free official demo on Steam; full game $9.99.","e"],\n'
    '["games/midnight-shift/","\U0001F319","Midnight Shift (browser tribute)","Fan-made browser take on the night shift: check licences, county records, faces, and keep the doppelgangers out till 6 AM.","s"],'
)
data = rep(data, old_card, new_card, 'midnight card')

old_cat = "'Horror':['Midnight Shift','Baldi\\'s Basics','Pixel Jackpot'],"
new_cat = "'Horror':['Shift At Midnight (official)','Midnight Shift (browser tribute)','Baldi\\'s Basics','Pixel Jackpot'],"
data = rep(data, old_cat, new_cat, 'horror category')

old_css = "  .fine{color:#4f6656; font-size:10px; letter-spacing:.14em; text-transform:uppercase}"
new_css = old_css + "\n  .fine a{color:#8fd8a5; text-decoration:underline; text-underline-offset:2px}"
html = rep(html, old_css, new_css, 'fine css')

old_bar = """      <button class="btn" id="muteBtn">Sound: on</button>
    </div>
    <div id="how">"""
new_bar = """      <button class="btn" id="muteBtn">Sound: on</button>
    </div>
    <div class="fine">Fan-made tribute &middot; <a href="https://store.steampowered.com/app/3722330/Shift_At_Midnight/" target="_blank" rel="noopener">real game on Steam</a> &middot; free demo</div>
    <div id="how">"""
html = rep(html, old_bar, new_bar, 'tribute line')

data_p.write_text(data, encoding='utf-8')
html_p.write_text(html, encoding='utf-8')
print('applied')
