// LETTERFALL hand-in (Node 22, standard library only): the game is the static
// game/ folder beside this file (game/index.html plus its ES modules, no
// library and no network request), with 3 PNG screenshots in screenshots/.
// This program copies both folders to the output directory and writes
// /output/dossier.json, the summary the judge reads, using the vendored
// make.fun library. Run it with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from "./vendor/makefun-game.ts";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The scorer's own caps: only text_max_bytes shapes the dossier bytes; the
// rest refuse an entry the scorer would refuse anyway (too many screenshots,
// too many game files, a game tree over the byte cap).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outDir, { recursive: true });
cpSync(join(here, "game"), join(outDir, "game"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(outDir, "screenshots"), { recursive: true });
}

try {
  writeFileSync(join(outDir, "dossier.json"), buildDossier(outDir, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}

// Read-back validation: the hand-in is only real if the output holds the game,
// its cover screenshots, and a dossier that parses.
if (process.exitCode !== 1) {
  const { readFileSync, readdirSync } = await import("node:fs");
  const dossier = JSON.parse(readFileSync(join(outDir, "dossier.json"), "utf-8"));
  if (!dossier || typeof dossier !== "object") throw new Error("dossier.json did not parse");
  if (!existsSync(join(outDir, "game", "index.html"))) throw new Error("output is missing game/index.html");
  const shots = readdirSync(join(outDir, "screenshots")).filter((n) => !n.startsWith(".")).sort();
  if (shots.length !== 3) throw new Error(`expected 3 screenshots, found ${shots.length}`);
  console.log(`main.ts: handed in LETTERFALL (${shots.length} screenshots, cover ${shots[0]})`);
}
