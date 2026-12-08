#!/usr/bin/env python3
"""One-shot v4: point the hub card at the free demo it advertises."""
import pathlib
import sys

root = pathlib.Path('.').resolve()
data_p = root / 'assets/games-data.js'
data = data_p.read_text(encoding='utf-8')

if 'app/4050060' in data:
    print('already applied')
    sys.exit(0)

old = '["https://store.steampowered.com/app/3722330/Shift_At_Midnight/","\U0001F55B","Shift At Midnight"'
new = '["https://store.steampowered.com/app/4050060/Shift_At_Midnight_Multiplayer_Demo/","\U0001F55B","Shift At Midnight"'
n = data.count(old)
assert n == 1, 'card url: expected 1 match, got %d' % n
data_p.write_text(data.replace(old, new), encoding='utf-8')
print('applied')
