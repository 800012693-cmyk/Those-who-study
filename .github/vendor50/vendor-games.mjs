// Vendors 50 small, open-source, human-made browser games into the arcade.
// Sources are pinned to a commit so the build is repeatable. Run from the repo root:
//   node .github/vendor50/vendor-games.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'vendor50-'));

const SOURCES = {
  wavde: { repo: 'wavde/games', sha: '4a54432035e70a665697c3965b57fcaf8e7e0dca', license: 'MIT' },
  mirator: { repo: 'Mirator/roguelite-arcade', sha: 'cfc675431d473ef0dbb779861e08dd26448653d5', license: 'MIT' },
  mashukui: { repo: 'mashukui/web-games', sha: 'b718ed3c2b92aea243023a7cd07668481584027f', license: 'MIT' },
};

// slug, source key, source path (dir or file), emoji, title, description, category
const GAMES = [
  // --- wavde/games: 36 skill and logic games (HTML + small JS, no WebGL) ---
  ['wv-battleships', 'wavde', 'battleships', '\ud83d\udea2', 'Battleships', 'Hunt and sink the hidden fleet before it sinks yours. Three AI levels.', 'Board'],
  ['wv-checkers', 'wavde', 'checkers', '\u26ab', 'Checkers', 'English draughts with forced captures and a tough AI. Play the bot or a friend.', 'Board'],
  ['wv-dots-and-boxes', 'wavde', 'dots-and-boxes', '\ud83d\udd32', 'Dots and Boxes', 'Close boxes on the grid against a chain-savvy AI or a friend.', 'Board'],
  ['wv-gomoku', 'wavde', 'gomoku', '\u26aa', 'Gomoku', 'Five in a row on a 15\u00d715 board against an AI that blocks your threats.', 'Board'],
  ['wv-hex', 'wavde', 'hex', '\u2b21', 'Hex', 'Claim the hex board and connect your two sides. Monte-Carlo AI, three sizes.', 'Board'],
  ['wv-mancala', 'wavde', 'mancala', '\ud83e\udd63', 'Mancala', 'Sow seeds, grab extra turns and out-count the AI in the classic board game.', 'Board'],
  ['wv-morris', 'wavde', 'morris', '\u265f\ufe0f', "Nine Men's Morris", 'Place, slide and fly your pieces into mills. AI or local two-player.', 'Board'],
  ['wv-tic-tac-toe', 'wavde', 'tic-tac-toe', '\u274c', 'Tic-Tac-Toe', 'The unbeatable minimax bot, or a quick local two-player match.', 'Board'],

  ['wv-freecell', 'wavde', 'freecell', '\ud83c\udccf', 'FreeCell', 'Classic Microsoft deals (#1 onward) with undo and quick click-to-move.', 'Cards'],
  ['wv-klondike', 'wavde', 'klondike', '\u2660\ufe0f', 'Klondike Solitaire', 'Draw-one or draw-three solitaire with a solver-checked daily deal.', 'Cards'],
  ['wv-spider', 'wavde', 'spider', '\ud83d\udd77\ufe0f', 'Spider Solitaire', 'Build decreasing runs and clear every card in this three-suit patience.', 'Cards'],

  ['wv-memory', 'wavde', 'memory', '\ud83e\udde0', 'Memory', 'Flip cards and match pairs against the clock in three board sizes.', 'Arcade'],

  ['wv-akari', 'wavde', 'akari', '\ud83d\udca1', 'Akari (Light Up)', 'Place bulbs so every cell is lit, none shine at each other and numbers fit.', 'Puzzle'],
  ['wv-calcudoku', 'wavde', 'calcudoku', '\u2797', 'Calcudoku', 'Sudoku with maths cages: sums, products, differences and ratios.', 'Puzzle'],
  ['wv-code-breaker', 'wavde', 'code-breaker', '\ud83c\udfaf', 'Code Breaker', 'Crack the four-to-five peg code with colour clues in limited guesses.', 'Puzzle'],
  ['wv-futoshiki', 'wavde', 'futoshiki', '\u2b06\ufe0f', 'Futoshiki', 'Latin square with inequality signs \u2014 a unique board at every level.', 'Puzzle'],
  ['wv-hashi', 'wavde', 'hashi', '\ud83c\udf09', 'Hashi', 'Bridge every island with paths that match its count and never cross.', 'Puzzle'],
  ['wv-hitori', 'wavde', 'hitori', '\u2b1b', 'Hitori', 'Shade repeats so no row or column repeats and the unshaded cells stay joined.', 'Puzzle'],
  ['wv-jigsaw-sudoku', 'wavde', 'jigsaw-sudoku', '\ud83e\udde9', 'Jigsaw Sudoku', 'Sudoku with wiggly regions instead of plain boxes.', 'Puzzle'],
  ['wv-kakuro', 'wavde', 'kakuro', '\ud83d\udd22', 'Kakuro', 'A crossword of numbers: fill digits to hit every clue sum.', 'Puzzle'],
  ['wv-lights-out', 'wavde', 'lights-out', '\ud83d\udd06', 'Lights Out', 'Toggle a whole row and column to switch every light off.', 'Puzzle'],
  ['wv-lits', 'wavde', 'lits', '\ud83d\udfe6', 'LITS', 'Place L-shaped tetrominoes so no two touch and every region fits.', 'Puzzle'],
  ['wv-mini-sudoku', 'wavde', 'mini-sudoku', '\ud83d\udd33', 'Mini Sudoku', 'A quick 6\u00d76 sudoku with small boxes \u2014 daily board and best time.', 'Puzzle'],
  ['wv-nonogram', 'wavde', 'nonogram', '\ud83d\udd8d\ufe0f', 'Nonogram', 'Fill cells from row and column counts to reveal the hidden picture.', 'Puzzle'],
  ['wv-norinori', 'wavde', 'norinori', '\u23f9\ufe0f', 'Norinori', 'Two-cell dominos: each region gets exactly two and no two touch by an edge.', 'Puzzle'],
  ['wv-nurikabe', 'wavde', 'nurikabe', '\ud83c\udf0a', 'Nurikabe', 'Shade islands and connect the river without closing any pool.', 'Puzzle'],
  ['wv-patches', 'wavde', 'patches', '\ud83d\udfe8', 'Patches', 'Split the grid into rectangles that match the number clues.', 'Puzzle'],
  ['wv-queens', 'wavde', 'queens', '\ud83d\udc51', 'Queens', 'One crown per row, column and colour region \u2014 crowns never touch.', 'Puzzle'],
  ['wv-second-look', 'wavde', 'second-look', '\ud83d\udc40', 'Second Look', 'Fill the picture using row and column counts \u2014 the hard cousin of nonogram.', 'Puzzle'],
  ['wv-skyscrapers', 'wavde', 'skyscrapers', '\ud83c\udfd9\ufe0f', 'Skyscrapers', 'Fill heights so each viewpoint sees the right number of towers.', 'Puzzle'],
  ['wv-slide-15', 'wavde', 'slide-15', '\ud83d\udd00', 'Slide 15', 'Classic 15-puzzle on 3\u00d73, 4\u00d74 or 5\u00d75 with move counter and best time.', 'Puzzle'],
  ['wv-slitherlink', 'wavde', 'slitherlink', '\u27b0', 'Slitherlink', 'Draw one loop that meets every number clue and never crosses itself.', 'Puzzle'],
  ['wv-star-battle', 'wavde', 'star-battle', '\u2b50', 'Star Battle', 'Place stars so each row, column and region has the right count without touching.', 'Puzzle'],
  ['wv-tango', 'wavde', 'tango', '\u2600\ufe0f', 'Tango', 'Suns and moons: balance each line and respect the = and \u00d7 edges.', 'Puzzle'],
  ['wv-tents', 'wavde', 'tents', '\u26fa', 'Tents', 'Match each tree with one tent and keep tents apart. Every board is unique.', 'Puzzle'],
  ['wv-zip', 'wavde', 'zip', '\ud83e\udded', 'Zip', 'Draw one path through the numbers in order, filling every cell.', 'Puzzle'],

  // --- Mirator/roguelite-arcade: 5 single-file roguelites ---
  ['rl-depths', 'mirator', 'games/depths.html', '\ud83d\udde1\ufe0f', 'Depths', 'Pick a class, click to move and fight down 10 floors to the Amulet.', 'Story'],
  ['rl-swarm', 'mirator', 'games/swarm.html', '\ud83d\udc1d', 'Swarm', 'Auto-shooter survivors: dodge artillery and bosses, spend shards on upgrades.', 'Arcade'],
  ['rl-loopline', 'mirator', 'games/loopline.html', '\ud83d\udd01', 'Loopline', 'Loop Hero-style tactics: place cards, gear up, beat the Lich at loop 8.', 'Story'],
  ['rl-warband', 'mirator', 'games/warband.html', '\u2694\ufe0f', 'Warband', 'Auto-battler: pick a commander, draft synergies and scout each fight.', 'Story'],
  ['rl-dungeon-deal', 'mirator', 'games/dungeondeal.html', '\ud83c\udcb4', 'Dungeon Deal', 'Card dungeon: move through a 4\u00d74 grid of fate, collect keys and spells.', 'Story'],

  // --- mashukui/web-games: 9 single-file arcade and puzzle games ---
  ['mk-air-hockey', 'mashukui', 'air-hockey', '\ud83c\udfd2', 'Air Hockey', 'Fast two-paddle air hockey against the computer or a friend.', 'Sports'],
  ['mk-fruit-slice', 'mashukui', 'fruit-slice', '\ud83c\udf49', 'Fruit Slice', 'Swipe to slice the flying fruit and avoid the bombs.', 'Arcade'],
  ['mk-bubble-shooter', 'mashukui', 'bubble-shooter', '\ud83e\udfeb', 'Bubble Shooter', 'Aim, bounce and pop bubbles before the ceiling drops.', 'Arcade'],
  ['mk-gem-match', 'mashukui', 'gem-match', '\ud83d\udc8e', 'Gem Match', 'Line up gems, climb the score and beat the clock.', 'Puzzle'],
  ['mk-helix-drop', 'mashukui', 'helix-drop', '\ud83c\udf00', 'Helix Drop', 'Time your taps so the ball spirals down through the gaps.', 'Arcade'],
  ['mk-bowling', 'mashukui', 'bowling', '\ud83c\udfb3', 'Bowling', 'Aim, spin and knock down pins in this ten-frame game.', 'Sports'],
  ['mk-simon-says', 'mashukui', 'simon-says', '\ud83c\udfb5', 'Simon Says', 'Repeat the growing light-and-sound sequence to keep the streak.', 'Arcade'],
  ['mk-water-sort', 'mashukui', 'water-sort', '\ud83e\uddea', 'Water Sort', 'Pour coloured water between tubes until every tube is one colour.', 'Puzzle'],
  ['mk-whack-a-mole', 'mashukui', 'whack-a-mole', '\ud83d\udd28', 'Whack-a-Mole', 'Tap the moles as they pop up \u2014 faster every level.', 'Arcade'],
];

const WAVDE_SHARED_FILES = [
  'gamekit.js', 'manpage.js', 'net.js', 'soft.css', 'shared.css', 'manpage.css',
  'favicon.svg', 'manifest.json', 'LICENSE',
];

function log(line) {
  const file = path.join(ROOT, 'games', '_vendor-log.txt');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.appendFileSync(file, line + '\n');
}

async function fetchSource(key) {
  const s = SOURCES[key];
  const dst = path.join(TMP, key);
  fs.mkdirSync(dst, { recursive: true });
  const url = `https://codeload.github.com/${s.repo}/tar.gz/${s.sha}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`download failed ${key}: HTTP ${res.status}`);
  const tgz = path.join(TMP, `${key}.tgz`);
  fs.writeFileSync(tgz, Buffer.from(await res.arrayBuffer()));
  execFileSync('tar', ['-xzf', tgz, '-C', dst, '--strip-components=1']);
  return dst;
}

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

function credit(slug, game, licenseNote) {
  const s = SOURCES[game[1]];
  const text = [
    `# ${game[4]}`,
    '',
    `Vendored from https://github.com/${s.repo} at commit ${s.sha}.`,
    '',
    `License: ${s.license}. ${licenseNote}`,
    '',
    'Served as-is as part of the Those Who Study arcade.',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(ROOT, 'games', slug, 'SOURCE.md'), text);
}

function rewriteWavdeHtml(dir) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) { rewriteWavdeHtml(p); continue; }
    if (!/\.(html?|js|css)$/i.test(name)) continue;
    let s = fs.readFileSync(p, 'utf8');
    const out = s
      .replace(/(["'(])\.\.\//g, '$1../wv-shared/');
    if (out !== s) fs.writeFileSync(p, out);
  }
}

function buildWavde(srcDir, slug, from) {
  const dest = path.join(ROOT, 'games', slug);
  copyDir(path.join(srcDir, from), dest);
  rewriteWavdeHtml(dest);
}

function buildMirator(srcDir, slug, from) {
  const dest = path.join(ROOT, 'games', slug);
  fs.mkdirSync(dest, { recursive: true });
  let html = fs.readFileSync(path.join(srcDir, from), 'utf8');
  // Their hub sits one level above the game file; ours sits at the site root.
  html = html.replace(/(["'])\.\.\/index\.html/g, '$1../../index.html');
  fs.writeFileSync(path.join(dest, 'index.html'), html);
  fs.copyFileSync(path.join(srcDir, 'LICENSE'), path.join(dest, 'LICENSE.txt'));
}

function buildMashukui(srcDir, slug, from) {
  const dest = path.join(ROOT, 'games', slug);
  copyDir(path.join(srcDir, from), dest);
  const htmlFile = path.join(dest, 'index.html');
  let html = fs.readFileSync(htmlFile, 'utf8');
  // The language layer is shared at the upstream repo root; keep a local copy.
  html = html.replace(/(["'])\.\.\/i18n\.js/g, '$1i18n.js');
  // Their "more games" link and back link assume the hub sits one level up.
  html = html.replace(/(href\s*=\s*["'])\.\.\/(["'])/g, '$1../../$2');
  fs.writeFileSync(htmlFile, html);
  fs.copyFileSync(path.join(srcDir, 'i18n.js'), path.join(dest, 'i18n.js'));
  fs.copyFileSync(path.join(srcDir, 'LICENSE'), path.join(dest, 'LICENSE.txt'));
}

function updateGamesData(newRows) {
  const file = path.join(ROOT, 'assets', 'games-data.js');
  let code = fs.readFileSync(file, 'utf8');
  const win = {};
  new Function('window', code)(win);
  const rows = win.__GAMES__ || [];
  const cats = win.__CATS__ || {};

  const haveHref = new Set(rows.map((r) => r[0]));
  const allNames = new Set();
  Object.values(cats).forEach((names) => names.forEach((n) => allNames.add(n)));
  let added = 0;

  for (const g of newRows) {
    const [slug, , , emoji, title, desc, cat] = g;
    const href = `games/${slug}/`;
    if (haveHref.has(href)) continue;
    rows.push([href, emoji, title, desc, 's']);
    haveHref.add(href);
    if (!allNames.has(title)) {
      if (!cats[cat]) cats[cat] = [];
      cats[cat].push(title);
      allNames.add(title);
    }
    added += 1;
  }

  const header = code.split('\n')[0].startsWith('/*') ? code.split('\n')[0] + '\n' : '';
  const out = header
    + 'window.__GAMES__=[\n'
    + rows.map((r) => JSON.stringify(r)).join(',\n') + '\n];\n'
    + 'window.__CATS__={\n'
    + Object.keys(cats).map((k) => JSON.stringify(k) + ':' + JSON.stringify(cats[k])).join(',\n') + '\n};\n';
  fs.writeFileSync(file, out);
  return { added, total: rows.length, cats: Object.keys(cats).length };
}

async function main() {
  const stamp = new Date().toISOString();
  log(`vendor50 run ${stamp}`);

  const src = {};
  for (const key of Object.keys(SOURCES)) src[key] = await fetchSource(key);

  // Shared support files for the wavde games (styles, fonts, kit, network helper).
  const shared = path.join(ROOT, 'games', 'wv-shared');
  fs.mkdirSync(path.join(shared, 'icons'), { recursive: true });
  for (const f of WAVDE_SHARED_FILES) {
    fs.copyFileSync(path.join(src.wavde, f), path.join(shared, f));
  }
  copyDir(path.join(src.wavde, 'fonts'), path.join(shared, 'fonts'));
  fs.copyFileSync(path.join(src.wavde, 'icons', 'apple-touch-icon.png'), path.join(shared, 'icons', 'apple-touch-icon.png'));
  fs.writeFileSync(path.join(shared, 'SOURCE.md'), [
    '# Shared support files for the wv-* games',
    '',
    `Vendored from https://github.com/${SOURCES.wavde.repo} at commit ${SOURCES.wavde.sha}.`,
    'Styles, fonts (Fira Mono, SIL OFL \u2014 see fonts/OFL.txt), game kit and online-play helper used by the 36 wv-* games.',
    'License: MIT \u2014 see LICENSE in this folder.',
    '',
  ].join('\n'));

  // Remove a previous run of our own folders so the script is idempotent.
  for (const g of GAMES) fs.rmSync(path.join(ROOT, 'games', g[0]), { recursive: true, force: true });

  for (const g of GAMES) {
    const [slug, key, from] = g;
    if (key === 'wavde') { buildWavde(src.wavde, slug, from); credit(slug, g, 'The licence text is at ../wv-shared/LICENSE.'); }
    else if (key === 'mirator') { buildMirator(src.mirator, slug, from); credit(slug, g, 'The licence text is in this folder as LICENSE.txt.'); }
    else { buildMashukui(src.mashukui, slug, from); credit(slug, g, 'The licence text is in this folder as LICENSE.txt.'); }
    log(`ok    ${slug} ${SOURCES[key].repo}@${SOURCES[key].sha}`);
  }

  const result = updateGamesData(GAMES);
  log(`done  ${result.added} cards added, ${result.total} games in the arcade, ${result.cats} categories`);
  console.log(`vendored ${GAMES.length} games; cards added=${result.added}; total=${result.total}; categories=${result.cats}`);
}

main().catch((err) => { console.error(err); process.exit(1); });
