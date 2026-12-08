#!/usr/bin/env bash
# Vendor five MIT-licensed classic browser games into games/, give each a
# mobile-friendly shell, then add the cards, sitemap entries and README notes.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
REPO=$(pwd)
SRC=/tmp/upstream
mkdir -p "$SRC"

fetch() { # slug repo sha
  local slug=$1 repo=$2 sha=$3
  rm -rf "$SRC/$slug"
  mkdir -p "$SRC/$slug"
  curl -fsSL --retry 3 "https://codeload.github.com/$repo/tar.gz/$sha" \
    | tar -xz -C "$SRC/$slug" --strip-components=1
}

fetch othello            zuramai/othello                66e8202ed2407b5e2d99cbf4496467363ba27c79
fetch sokoban            taniarascia/sokoban            23ee71c46566506d85445130c78dfae2b6347792
fetch tower-of-hanoi     coderosh/tower-of-hanoi        a9a428c1c919fe8199356b3fe281b8d510ef759c
fetch pong               jakesgordon/javascript-pong    ca3240536e4f79ab7144388e56ed19de715b6662
fetch asteroids          dmcinnes/HTML5-Asteroids       930301cbda83ed3b120f64b801d937d077ee2da0

# --- Othello -----------------------------------------------------------------
rm -rf games/othello && mkdir -p games/othello
cp -a "$SRC/othello/index.html" "$SRC/othello/css" "$SRC/othello/js" "$SRC/othello/LICENSE" games/othello/
# --- Othello (mobile CSS below, click mapping patched after the copy) ---------
cat >> games/othello/css/style.css <<'CSS'

/* --- Those Who Study: fit the board on phones --- */
html, body { overflow-x: hidden; }
#app { padding: clamp(10px, 3vw, 32px); }
.container { width: 100%; max-width: 960px; }
#canvas { display: block; max-width: 100%; height: auto; margin: 0 auto; }
.choose-color { padding: 0 1rem; }
.choose-color h2 { font-size: clamp(1.4rem, 5vw, 3rem); margin: 1.2rem 0; }
.choose-color .btn { padding: clamp(.7rem, 3vw, 3rem); font-size: clamp(1rem, 4vw, 2.5rem); }
@media (max-width: 760px) {
  .col-9, .col-3 { width: 100%; }
  h1 { font-size: 2rem; }
}
CSS

python3 - <<'PY'
import io
p = 'games/othello/js/Othello.js'
s = io.open(p, encoding='utf-8').read()
old = """            let rect = canvas.getBoundingClientRect();
            let clickPosition = {
                x: event.clientX - rect.left,
                y: event.clientY - rect.top,
            }"""
new = """            let rect = canvas.getBoundingClientRect();
            // The canvas is scaled down on narrow screens; map to board pixels.
            let scaleX = canvas.width / rect.width;
            let scaleY = canvas.height / rect.height;
            let clickPosition = {
                x: (event.clientX - rect.left) * scaleX,
                y: (event.clientY - rect.top) * scaleY,
            }"""
assert old in s, 'othello click handler not found'
io.open(p, 'w', encoding='utf-8').write(s.replace(old, new, 1))
PY

# --- Sokoban -----------------------------------------------------------------
rm -rf games/sokoban && mkdir -p games/sokoban
cp -a "$SRC/sokoban/script.js" "$SRC/sokoban/constants.js" "$SRC/sokoban/Sokoban.js" \
      "$SRC/sokoban/style.css" "$SRC/sokoban/utils.js" "$SRC/sokoban/LICENSE" games/sokoban/
cat > games/sokoban/index.html <<'HTML'
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Sokoban — Those Who Study</title>
    <meta name="description" content="Sokoban: push every crate onto its target. The classic warehouse puzzle, one move at a time." />
    <link rel="stylesheet" href="style.css" />
    <style>
      html, body { overflow-x: hidden; }
      canvas { max-width: 100%; height: auto; display: block; }
      #dpad { display: none; grid-template-columns: repeat(3, 64px); grid-template-rows: repeat(3, 56px); gap: 8px; margin: 1rem 0 1.5rem; justify-content: center; }
      #dpad button { margin: 0; width: 100%; height: 100%; background: #1b1f27; border: 1px solid #4a5364; color: #fff; border-radius: 10px; font-size: 20px; touch-action: none; }
      #dpad .up { grid-area: 1 / 2; }
      #dpad .left { grid-area: 2 / 1; }
      #dpad .down { grid-area: 3 / 2; }
      #dpad .right { grid-area: 2 / 3; }
      @media (pointer: coarse) { #dpad { display: grid; } }
      @media (max-width: 760px) {
        body { flex-direction: column; height: auto; min-height: 100vh; padding: 1rem; justify-content: flex-start; }
        header { text-align: center; }
        button { margin: 0.5rem auto; }
      }
    </style>
  </head>

  <body>
    <header>
      <h1>Sokoban</h1>
      <p>Level 1</p>
      <button>Restart</button>
    </header>

    <canvas></canvas>

    <div id="dpad" aria-label="Touch controls">
      <button class="up" data-key="ArrowUp" aria-label="Move up">▲</button>
      <button class="left" data-key="ArrowLeft" aria-label="Move left">◀</button>
      <button class="down" data-key="ArrowDown" aria-label="Move down">▼</button>
      <button class="right" data-key="ArrowRight" aria-label="Move right">▶</button>
    </div>
  </body>

  <script type="module" src="constants.js"></script>
  <script type="module" src="utils.js"></script>
  <script type="module" src="Sokoban.js"></script>
  <script type="module" src="script.js"></script>
  <script>
    document.querySelectorAll('#dpad [data-key]').forEach(function (btn) {
      btn.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        document.dispatchEvent(new KeyboardEvent('keydown', { key: btn.getAttribute('data-key'), bubbles: true }));
      });
    });
  </script>
</html>
HTML

# --- Tower of Hanoi (TypeScript upstream: bundle it locally) ------------------
rm -rf games/tower-of-hanoi && mkdir -p games/tower-of-hanoi
cp "$SRC/tower-of-hanoi/LICENSE" games/tower-of-hanoi/LICENSE
sed -i 's/let noOfDisks = 1/let noOfDisks = 3/' "$SRC/tower-of-hanoi/src/main.ts"
(cd "$SRC/tower-of-hanoi" && npx --yes esbuild@0.24.0 src/main.ts --bundle --minify \
  --outdir="$REPO/games/tower-of-hanoi" --loader:.css=css)
cat > games/tower-of-hanoi/index.html <<'HTML'
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Tower of Hanoi — Those Who Study</title>
  <meta name="description" content="Tower of Hanoi: move the whole stack to the last peg, one disk at a time. Classic recursion puzzle." />
  <link rel="stylesheet" href="main.css" />
</head>
<body>
  <div class="container">
    <div class="settings">
      <div class="group">
        <button id="play">Play All</button>
        <button id="next">Next</button>
        <button id="restart">Reset</button>
      </div>
      <div class="group">
        <label for="number">No of disks</label>
        <select id="number">
          <option value="1">1</option>
          <option value="2">2</option>
          <option value="3" selected>3</option>
          <option value="4">4</option>
          <option value="5">5</option>
          <option value="6">6</option>
          <option value="7">7</option>
        </select>
      </div>
      <div class="group">
        <label for="speed">Speed</label>
        <input type="range" id="speed" min="0" max="1000" />
      </div>
    </div>
    <div class="toh-container">
      <div class="steps-count">0</div>
      <div class="pegs">
        <div class="peg" data-peg="0"></div>
        <div class="peg" data-peg="1"></div>
        <div class="peg" data-peg="2"></div>
      </div>
      <div class="disks"></div>
    </div>
  </div>
  <script src="main.js" defer></script>
</body>
</html>
HTML

# --- Pong --------------------------------------------------------------------
rm -rf games/pong && mkdir -p games/pong
cp -a "$SRC/pong/game.js" "$SRC/pong/pong.js" "$SRC/pong/pong.css" "$SRC/pong/images" \
      "$SRC/pong/sounds" "$SRC/pong/LICENSE" games/pong/
cat > games/pong/index.html <<'HTML'
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Pong — Those Who Study</title>
  <meta name="description" content="Pong, the 1972 original: beat the computer paddle or a friend on one keyboard. Touch controls on phones." />
  <link rel="stylesheet" href="pong.css" />
  <style>
    html, body { margin: 0; padding: 0; background: #000; }
    body { overflow-x: hidden; -webkit-user-select: none; user-select: none; }
    #game { display: block; max-width: 100%; margin: 0 auto; }
    #sidebar { display: none !important; }
    #touch { display: none; position: fixed; left: 0; right: 0; bottom: 0; padding: 10px; gap: 10px; grid-template-columns: 1.2fr 1fr 1fr 1fr; background: rgba(0,0,0,.72); }
    #touch button { font: 600 15px/1 system-ui, sans-serif; color: #fff; background: #1b1f27; border: 1px solid #4a5364; border-radius: 10px; padding: 18px 0; touch-action: none; }
    #touch button:active { background: #2b3342; }
    @media (pointer: coarse) { #touch { display: grid; } body { padding-bottom: 84px; } }
    @media (max-width: 560px) { #game { width: 100%; height: auto; } }
  </style>
</head>
<body>
  <canvas id="game" width="640" height="480">
    Sorry, this game needs the HTML5 canvas element.
  </canvas>
  <div id="touch" aria-label="Touch controls">
    <button data-start="1">Start</button>
    <button data-hold="81" aria-label="Paddle up">▲</button>
    <button data-hold="65" aria-label="Paddle down">▼</button>
    <button data-start="2">2P</button>
  </div>
  <script src="game.js" type="text/javascript"></script>
  <script src="pong.js" type="text/javascript"></script>
  <script type="text/javascript">
    Game.ready(function () {
      Game.start('game', Pong, { sound: true, stats: false, footprints: false, predictions: false });
    });

    // The game reads legacy keyCode values; build events that carry them.
    function sendKey(type, code) {
      var e = document.createEvent('Event');
      e.initEvent(type, true, true);
      e.keyCode = code;
      window.dispatchEvent(e);
      document.dispatchEvent(e);
    }

    document.querySelectorAll('#touch [data-hold]').forEach(function (btn) {
      var code = parseInt(btn.getAttribute('data-hold'), 10);
      var down = function (ev) { ev.preventDefault(); sendKey('keydown', code); };
      var up = function (ev) { ev.preventDefault(); sendKey('keyup', code); };
      btn.addEventListener('pointerdown', down);
      btn.addEventListener('pointerup', up);
      btn.addEventListener('pointercancel', up);
      btn.addEventListener('pointerleave', up);
    });
    document.querySelectorAll('#touch [data-start]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        sendKey('keydown', btn.getAttribute('data-start') === '2' ? 50 : 49);
      });
    });
    document.getElementById('game').addEventListener('pointerdown', function () {
      sendKey('keydown', 49);
    });
  </script>
</body>
</html>
HTML

# --- Asteroids ---------------------------------------------------------------
rm -rf games/asteroids && mkdir -p games/asteroids
cp -a "$SRC/asteroids/game.js" "$SRC/asteroids/jquery-1.4.1.min.js" \
      "$SRC/asteroids/vector_battle_regular.typeface.js" "$SRC/asteroids/ipad.js" \
      "$SRC/asteroids/LICENSE" "$SRC"/asteroids/*.wav games/asteroids/
cat > games/asteroids/index.html <<'HTML'
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Asteroids — Those Who Study</title>
  <meta name="description" content="HTML5 Asteroids: shoot the rocks, dodge the debris and stay alive as the screen fills up." />
  <style>
    html, body { margin: 0; padding: 0; background: #000; color: #fff; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
    body { overflow-x: hidden; touch-action: none; -webkit-user-select: none; user-select: none; }
    #game-container { max-width: 100%; }
    #canvas { display: block; max-width: 100%; height: auto; margin: 0 auto; background: #000; border: 0; }
    #left-controls, #right-controls { display: none !important; }
    #touch { display: none; position: fixed; left: 0; right: 0; bottom: 0; padding: 10px; gap: 10px; grid-template-columns: repeat(4, 1fr); background: rgba(0,0,0,.6); }
    #touch button { font: 600 15px/1 system-ui, sans-serif; color: #fff; background: #1b1f27; border: 1px solid #4a5364; border-radius: 10px; padding: 18px 0; touch-action: none; }
    #touch button:active { background: #2b3342; }
    @media (pointer: coarse) { #touch { display: grid; } #canvas { margin-bottom: 84px; } }
    @media (max-width: 560px) { #canvas { width: 100%; } }
  </style>
</head>
<body>
  <div id="game-container">
    <canvas id="canvas" width="780" height="540"></canvas>
  </div>
  <div id="touch" aria-label="Touch controls">
    <button data-key="left" aria-label="Turn left">◀</button>
    <button data-key="up" aria-label="Thrust">▲</button>
    <button data-key="right" aria-label="Turn right">▶</button>
    <button data-key="space" aria-label="Fire">FIRE</button>
  </div>
  <script src="jquery-1.4.1.min.js"></script>
  <script src="vector_battle_regular.typeface.js"></script>
  <script src="ipad.js"></script>
  <script src="game.js"></script>
  <script>
    // Touch overlay: drives the same KEY_STATUS map game.js already reads.
    document.querySelectorAll('#touch button').forEach(function (btn) {
      var key = btn.getAttribute('data-key');
      var press = function (e) {
        e.preventDefault();
        window.gameStart = true;
        KEY_STATUS[key] = true;
        if (key === 'space') setTimeout(function () { KEY_STATUS.space = false; }, 140);
      };
      var release = function (e) {
        e.preventDefault();
        KEY_STATUS[key] = false;
      };
      btn.addEventListener('pointerdown', press);
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointercancel', release);
      btn.addEventListener('pointerleave', release);
    });
    document.addEventListener('pointerdown', function () { window.gameStart = true; });
  </script>
</body>
</html>
HTML

# --- Provenance notes --------------------------------------------------------
note() { # slug title repo sha change
  cat > "games/$1/SOURCE.md" <<MD
# $2

Vendored from https://github.com/$3 at commit $4.

License: MIT — the full text ships in this folder as LICENSE, and the
upstream project keeps the authoritative copy at the commit above.

$5

Served from this site only — no external scripts, fonts or analytics.
MD
}

note othello "Othello (Reversi)" zuramai/othello 66e8202ed2407b5e2d99cbf4496467363ba27c79 \
"Local changes for this site: the canvas click handler maps clicks through the
canvas' scale factor so the board stays playable when CSS shrinks it on a
phone, and the stylesheet has extra rules to fit the board and score panel on
narrow screens. Game logic is unchanged."

note sokoban "Sokoban" taniarascia/sokoban 23ee71c46566506d85445130c78dfae2b6347792 \
"script.js, Sokoban.js, constants.js, utils.js and style.css are unmodified
upstream files. The page shell adds a viewport tag, a responsive canvas rule
and an on-screen d-pad that dispatches the arrow keys the game already reads.
Level 1 only, as shipped upstream."

note tower-of-hanoi "Tower of Hanoi" coderosh/tower-of-hanoi a9a428c1c919fe8199356b3fe281b8d510ef759c \
"Build: the upstream TypeScript sources were bundled locally with esbuild into
main.js and main.css. The starting puzzle is 3 disks instead of 1, and the page
uses a trimmed standalone shell. Puzzle logic is unchanged."

note pong "Pong" jakesgordon/javascript-pong ca3240536e4f79ab7144388e56ed19de715b6662 \
"game.js, pong.js, pong.css, images/ and sounds/ are unmodified upstream files.
The page shell drops the tutorial sidebar, adds responsive canvas sizing and
touch buttons that synthesise the Q/A paddle keys plus the 1/2 start keys.
Keys: 1 single player, 2 two players, Q/A left paddle, P/L right paddle."

note asteroids "HTML5 Asteroids" dmcinnes/HTML5-Asteroids 930301cbda83ed3b120f64b801d937d077ee2da0 \
"game.js, jquery-1.4.1.min.js, vector_battle_regular.typeface.js, ipad.js and
the two sound effects are unmodified upstream files. The page shell adds a
viewport tag, scales the 780x540 canvas on phones and drives the game's
existing KEY_STATUS map from an on-screen d-pad."

# --- Hub, sitemap and README -------------------------------------------------
python3 .github/classics/patch_hub.py

if [ "${SKIP_PUSH:-0}" = "1" ]; then
  echo "rehearsal: skipping commit and push"
  exit 0
fi
git config user.name "those-who-study-vendor"
git config user.email "vendor@users.noreply.github.com"
git add -A games index.html sitemap.xml README.md
if git diff --cached --quiet; then
  echo "nothing to commit"
  exit 0
fi
git commit -q -m "Add five open-source classics: Othello, Sokoban, Tower of Hanoi, Pong, Asteroids"
git push origin HEAD:main
