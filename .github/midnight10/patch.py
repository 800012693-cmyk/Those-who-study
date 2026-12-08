#!/usr/bin/env python3
"""One-shot v2: card copy that survives the clamps, readable disclosure link."""
import pathlib
import sys

root = pathlib.Path('.').resolve()
data_p = root / 'assets/games-data.js'
hub_p = root / 'index.html'
game_p = root / 'games/midnight-shift/index.html'

data = data_p.read_text(encoding='utf-8')
hub = hub_p.read_text(encoding='utf-8')
game = game_p.read_text(encoding='utf-8')

if '"Shift At Midnight","The real game. Free demo on Steam, $9.99 full."' in data:
    print('already applied')
    sys.exit(0)


def rep(text, old, new, label):
    n = text.count(old)
    assert n == 1, '%s: expected 1 match, got %d' % (label, n)
    return text.replace(old, new)


data = rep(
    data,
    '["https://store.steampowered.com/app/3722330/Shift_At_Midnight/","\U0001F55B","Shift At Midnight (official)","The real game by Bun Muen: check paperwork, spot doppelgangers, board up and hide. Free official demo on Steam; full game $9.99.","e"],',
    '["https://store.steampowered.com/app/3722330/Shift_At_Midnight/","\U0001F55B","Shift At Midnight","The real game. Free demo on Steam, $9.99 full.","e"],',
    'official card',
)

data = rep(
    data,
    '["games/midnight-shift/","\U0001F319","Midnight Shift (browser tribute)"',
    '["games/midnight-shift/","\U0001F319","Midnight Shift"',
    'tribute title',
)

data = rep(
    data,
    "'Horror':['Shift At Midnight (official)','Midnight Shift (browser tribute)','Baldi\\'s Basics','Pixel Jackpot'],",
    "'Horror':['Shift At Midnight','Midnight Shift','Baldi\\'s Basics','Pixel Jackpot'],",
    'horror category',
)

hub = rep(
    hub,
    '<p>Every game runs in the browser from this site. Pick one, play a round, go back to the notes.</p>',
    '<p>Almost every game runs in the browser on this site; a few open elsewhere. Pick one, play a round, go back to the notes.</p>',
    'arcade intro',
)

game = rep(game, '  .fine{color:#4f6656;', '  .fine{color:var(--dim);', 'fine colour')
game = rep(game, '  .fine a{color:#8fd8a5;', '  .fine a{color:var(--green);', 'link colour')
game = rep(
    game,
    '.btn:focus-visible,.iconbtn:focus-visible,.act:focus-visible,.chip:focus-visible{',
    '.btn:focus-visible,.iconbtn:focus-visible,.act:focus-visible,.chip:focus-visible,.fine a:focus-visible{',
    'focus ring',
)
game = rep(
    game,
    '<a href="https://store.steampowered.com/app/3722330/Shift_At_Midnight/" target="_blank" rel="noopener">real game on Steam</a>',
    '<a href="https://store.steampowered.com/app/3722330/Shift_At_Midnight/" target="_blank" rel="noopener" aria-label="Shift At Midnight on Steam (opens in a new tab)">real game on Steam <span aria-hidden="true">\u2197</span></a>',
    'link cue',
)

data_p.write_text(data, encoding='utf-8')
hub_p.write_text(hub, encoding='utf-8')
game_p.write_text(game, encoding='utf-8')
print('applied')
