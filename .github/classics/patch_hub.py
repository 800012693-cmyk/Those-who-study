#!/usr/bin/env python3
"""Add the five classic games to the arcade grid, sitemap and README."""
import io
import re

GAMES = [
    ("games/othello/", "\u26ab", "Othello", "Reversi against the computer \u2014 flip discs, take corners and hold the board.", "Puzzle"),
    ("games/sokoban/", "\U0001f4e6", "Sokoban", "Push every crate onto its target without wedging one in a corner.", "Puzzle"),
    ("games/tower-of-hanoi/", "\U0001f5fc", "Tower of Hanoi", "Move the whole stack to the last peg, one disk at a time.", "Puzzle"),
    ("games/pong/", "\U0001f3d3", "Pong", "The 1972 original \u2014 out-rally the CPU paddle or a friend.", "Arcade"),
    ("games/asteroids/", "\u2604\ufe0f", "Asteroids", "Spin, thrust and shoot the rocks before they break up and swarm you.", "Arcade"),
]

path = "index.html"
s = io.open(path, encoding="utf-8").read()

# 1. cards
new_rows = [f'["{href}","{emoji}","{name}","{desc}","s"],'
            for href, emoji, name, desc, _cat in GAMES
            if f'"{href}"' not in s]
if new_rows:
    s = s.replace("const DATA=[\n", "const DATA=[\n" + "\n".join(new_rows) + "\n", 1)

# 2. categories
for href, _e, name, _d, cat in GAMES:
    marker = "'%s':[" % cat
    start = s.index(marker) + len(marker)
    end = s.index("]", start)
    existing = s[start:end]
    if "'%s'" % name not in existing:
        # keep the list valid whether or not it already ends with a comma
        prefix = "" if not existing.strip() or existing.rstrip().endswith(",") else ","
        s = s[:end] + prefix + "'%s'," % name + s[end:]

# 3. counts, derived from the real list length
data_start = s.index("const DATA=[")
data_end = s.index("\n];", data_start)
n = sum(1 for line in s[data_start:data_end].splitlines() if line.startswith('["'))
s = re.sub(r"\d+ browser games", f"{n} browser games", s)
s = re.sub(r'(id="stat-games">)\d+(<)', rf"\g<1>{n}\g<2>", s)
s = re.sub(r">\d+ games running", f">{n} games running", s)
s = re.sub(r"Search \d+ games", f"Search {n} games", s)
s = re.sub(r">\d+ games</p>", f">{n} games</p>", s)
io.open(path, "w", encoding="utf-8").write(s)

# 4. sitemap
sm = io.open("sitemap.xml", encoding="utf-8").read()
base = "https://800012693-cmyk.github.io/Those-who-study/games/"
entries = ""
for href, *_ in GAMES:
    loc = base + href[len("games/"):]
    if loc not in sm:
        entries += f"""  <url>
    <loc>{loc}</loc>
    <lastmod>2026-12-08</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>
"""
if entries:
    sm = sm.replace("</urlset>", entries + "</urlset>")
    io.open("sitemap.xml", "w", encoding="utf-8").write(sm)

# 5. README
rd = io.open("README.md", encoding="utf-8").read()
if "## \U0001f579\ufe0f Self-hosted arcade" not in rd:
    lines = ["", "## \U0001f579\ufe0f Self-hosted arcade",
             f"- [Arcade hub](https://800012693-cmyk.github.io/Those-who-study/) \u2014 {n} browser games, no accounts or installs"]
    for href, _e, name, desc, _c in GAMES:
        lines.append(f"- [{name}]({base}{href[len('games/'):]}) \u2014 {desc} (MIT)")
    rd = rd.rstrip("\n") + "\n" + "\n".join(lines) + "\n"
    io.open("README.md", "w", encoding="utf-8").write(rd)

print(f"hub: {n} games listed")
