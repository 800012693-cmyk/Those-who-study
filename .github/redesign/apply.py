#!/usr/bin/env python3
"""Rebuild the hub onto the new design, keeping every existing game card.

Reads the current index.html, lifts out the game data (DATA + CATS) and the
study/FAQ sections, then writes:
  assets/games-data.js  - every card, unchanged, as window.__GAMES__
  index.html            - the new shell with that content spliced in
"""
import io
import json
import os
import subprocess
import sys

ROOT = subprocess.check_output(["git", "rev-parse", "--show-toplevel"], text=True).strip()
os.chdir(ROOT)

src = io.open("index.html", encoding="utf-8").read()
if "assets/hub.css" in src:
    print("hub is already on the new design; nothing to do")
    sys.exit(0)

# --- game data ---------------------------------------------------------------
d0 = src.index("const DATA=[")
d1 = src.index("\n];", d0) + len("\n];")
data_block = src[d0:d1]

c0 = src.index("const CATS={")
c1 = src.index("\n};", c0) + len("\n};")
cats_block = src[c0:c1]

try:
    count = len(json.loads(data_block[data_block.index("=") + 1:]))
except ValueError:
    count = sum(1 for line in data_block.splitlines() if line.startswith('["'))
if count < 100:
    raise SystemExit("expected the full card list, found %d rows" % count)

# --- sections to preserve ----------------------------------------------------
def section(section_id):
    a = src.index('<section id="%s"' % section_id)
    b = src.index("</section>", a) + len("</section>")
    return src[a:b]

calculus = section("calculus")
faq = section("faq")

# --- build -------------------------------------------------------------------
tpl = io.open(".github/redesign/index.template.html", encoding="utf-8").read()
out = tpl.replace("<!--CALCULUS-->", calculus).replace("<!--FAQ-->", faq)
out = out.replace("166", str(count))

os.makedirs("assets", exist_ok=True)
io.open("assets/games-data.js", "w", encoding="utf-8").write(
    "/* Generated from the previous hub build. Card data for the arcade. */\n"
    + data_block.replace("const DATA=", "window.__GAMES__=", 1)
    + "\n\n"
    + cats_block.replace("const CATS=", "window.__CATS__=", 1)
    + "\n"
)
io.open("index.html", "w", encoding="utf-8").write(out)

print("hub rebuilt: %d games, %d study units" % (count, calculus.count('class="unit"')))

if os.environ.get("SKIP_PUSH") == "1":
    print("rehearsal: skipping commit and push")
    sys.exit(0)

subprocess.check_call(["git", "config", "user.name", "those-who-study-vendor"])
subprocess.check_call(["git", "config", "user.email", "vendor@users.noreply.github.com"])
subprocess.check_call(["git", "add", "index.html", "assets"])
staged = subprocess.run(["git", "diff", "--cached", "--quiet"])
if staged.returncode == 0:
    print("nothing to commit")
    sys.exit(0)
subprocess.check_call(["git", "commit", "-q", "-m",
                       "Redesign the hub: calm study-session UI, dark mode, animated arcade"])
subprocess.check_call(["git", "push", "origin", "HEAD:main"])
