#!/usr/bin/env python3
"""One-shot v3: retire the tribute row, fix label-in-name and top-page copy."""
import pathlib
import sys

root = pathlib.Path('.').resolve()
data_p = root / 'assets/games-data.js'
hub_p = root / 'index.html'
game_p = root / 'games/midnight-shift/index.html'

data = data_p.read_text(encoding='utf-8')
hub = hub_p.read_text(encoding='utf-8')
game = game_p.read_text(encoding='utf-8')

if 'Free Windows demo on Steam' in data:
    print('already applied')
    sys.exit(0)


def rep(text, old, new, label):
    n = text.count(old)
    assert n == 1, '%s: expected 1 match, got %d' % (label, n)
    return text.replace(old, new)


data = rep(
    data,
    '["https://store.steampowered.com/app/3722330/Shift_At_Midnight/","\U0001F55B","Shift At Midnight","The real game. Free demo on Steam, $9.99 full.","e"],',
    '["https://store.steampowered.com/app/3722330/Shift_At_Midnight/","\U0001F55B","Shift At Midnight","The real game. Free Windows demo on Steam.","e"],',
    'official description',
)

tribute = '["games/midnight-shift/","\U0001F319","Midnight Shift","Fan-made browser take on the night shift: check licences, county records, faces, and keep the doppelgangers out till 6 AM.","s"],\n'
data = rep(data, tribute, '', 'retire tribute row')

data = rep(
    data,
    "'Horror':['Shift At Midnight','Midnight Shift','Baldi\\'s Basics','Pixel Jackpot'],",
    "'Horror':['Shift At Midnight','Baldi\\'s Basics','Pixel Jackpot'],",
    'horror category',
)

hub = rep(
    hub,
    'and a browser arcade for the gap between two study blocks. No accounts, no installs, nothing tracking you.',
    'and a browser arcade for the gap between two study blocks. No accounts, no installs, nothing tracking you on this site.',
    'hero lede',
)

hub = rep(
    hub,
    '<div class="glance-row"><span>Browser games</span><b id="stat-games">—</b></div>',
    '<div class="glance-row"><span>Games in the arcade</span><b id="stat-games">—</b></div>',
    'games stat label',
)

hub = rep(
    hub,
    '<div class="glance-row"><span>Installs or accounts</span><b>00</b></div>',
    '<div class="glance-row"><span>Accounts or installs here</span><b>00</b></div>',
    'accounts stat label',
)

game = rep(
    game,
    'aria-label="Shift At Midnight on Steam (opens in a new tab)"',
    'aria-label="real game on Steam (Shift At Midnight, opens in a new tab)"',
    'link accessible name',
)

data_p.write_text(data, encoding='utf-8')
hub_p.write_text(hub, encoding='utf-8')
game_p.write_text(game, encoding='utf-8')
print('applied')
