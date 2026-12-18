// Install the final Getaway Shootout v1.2.3 build (New Eich Games, distributed as the
// Poki v1.2.3 web build). It adds the maps and mode missing from the older self-hosted
// build: Terminal (Plane), the Plane (parachute) map, Launch Pad, Moon, and Time Trial.
// The boot page (index.html, style.css, js/local-game.js) is committed alongside.
import { createHash } from "node:crypto";
import { mkdir, writeFile, rm, readFile } from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const GAME = path.join(ROOT, "games/getaway-shootout2");
const BASE = "https://games.playtropolis.com/getaway-shootout/";

// Remote file -> pinned sha256 of the bytes we expect.
const FILES = [
  ["Build/GS_Poki_v1.2.3.loader.js", "829f799551d6543e1d89c35b21c213ecdea7f976e6c0f90cff8b6c273530c083"],
  ["Build/d87e5c1d03a9ad33870e7f18e60cc207.js", "07a62d447b2e8bfffbb5b950f34d1eb6cd3953b73a1b79ffa4b9289f72e32576"],
  ["Build/323862927f75a9b36201c486bc3975d5.data", "4bd4e4a1996b44b734abacf2633cc902619ab552480d398cb79bcdca79bb58f5"],
  ["Build/078579ebdbd7e90539ba3ce278785287.wasm", "918f8b786968b6799bd79f27d8579b650a6432c2fa81a347ab979d093d7b10cf"],
  ["StreamingAssets/Music.aac", "8f030865d6c7dcdc4918b9e1bf7e525289ec7f318f4aefc874cbfdab0f14304e"],
];

const DOWNLOAD_ATTEMPTS = 4;
const RETRY_DELAY_MS = 5000;

async function download(rel, expected) {
  let lastError;
  for (let attempt = 1; attempt <= DOWNLOAD_ATTEMPTS; attempt++) {
    try {
      const res = await fetch(BASE + rel);
      if (!res.ok) throw new Error("HTTP " + res.status);
      const buf = Buffer.from(await res.arrayBuffer());
      const digest = createHash("sha256").update(buf).digest("hex");
      if (digest !== expected) throw new Error("sha256 mismatch: got " + digest);
      const dest = path.join(GAME, rel);
      await mkdir(path.dirname(dest), { recursive: true });
      await writeFile(dest, buf);
      console.log("ok " + rel + " (" + buf.length + " bytes)");
      return;
    } catch (error) {
      lastError = error;
      console.warn("attempt " + attempt + " failed for " + rel + ": " + error.message);
      if (attempt < DOWNLOAD_ATTEMPTS) await new Promise((r) => setTimeout(r, RETRY_DELAY_MS));
    }
  }
  throw new Error("Could not download " + rel + ": " + lastError.message);
}

const OLD_BUILD_FILES = [
  "Build/GetawayShootoutPoki.data.unityweb",
  "Build/GetawayShootoutPoki.json",
  "Build/GetawayShootoutPoki.wasm.code.unityweb",
  "Build/GetawayShootoutPoki.wasm.framework.unityweb",
];

for (const [rel, expected] of FILES) await download(rel, expected);
for (const rel of OLD_BUILD_FILES) await rm(path.join(GAME, rel), { force: true });
await rm(path.join(GAME, "js/v2"), { recursive: true, force: true });
await rm(path.join(GAME, "js/boot.js"), { force: true });

// Update the arcade card text so it mentions the newer maps.
const dataPath = path.join(ROOT, "assets/games-data.js");
let data = await readFile(dataPath, "utf8");
const oldDesc = "Two-player chaotic race-and-shoot sprint to the exit. WASD vs arrows.";
const newDesc = "Two-player chaotic race-and-shoot sprint to the exit. WASD vs arrows. Includes the Plane, Launch Pad, Moon and Time Trial maps.";
if (data.includes(oldDesc)) {
  data = data.replace(oldDesc, newDesc);
  await writeFile(dataPath, data);
  console.log("updated assets/games-data.js description");
}
console.log("Getaway Shootout v1.2.3 installed");
