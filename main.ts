// Emberfall Duels — hand-in program (Node 22, standard library only).
// Copies this repository's game/ and screenshots/ into the output directory
// (/output in the grader, MAKEFUN_OUTPUT_DIR locally) and writes dossier.json
// with the vendored make.fun library, exactly as the gate rebuilds it.
import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const rootDir = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function copyTree(name: string): number {
  const from = join(rootDir, name);
  if (!existsSync(from)) throw new Error(`missing ${name}/ beside main.ts`);
  mkdirSync(join(outputDir, name), { recursive: true });
  cpSync(from, join(outputDir, name), { recursive: true });
  return readdirSync(join(outputDir, name)).length;
}

function totalBytes(dir: string): number {
  let sum = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    sum += entry.isDirectory() ? totalBytes(path) : statSync(path).size;
  }
  return sum;
}

mkdirSync(outputDir, { recursive: true });
const gameEntries = copyTree("game");
const shotEntries = copyTree("screenshots");

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

if (shotEntries < 3 || shotEntries > 4) {
  throw new Error(`screenshots/ must hold 3 or 4 images, found ${shotEntries}`);
}
const dossier = buildDossier(outputDir, caps);
writeFileSync(join(outputDir, "dossier.json"), dossier);
const dossierBytes = typeof dossier === "string" ? Buffer.byteLength(dossier) : dossier.length;
console.log(
  `emberfall-duels: game entries=${gameEntries} screenshots=${shotEntries} ` +
  `game bytes=${totalBytes(join(outputDir, "game"))} dossier bytes=${dossierBytes}`,
);
