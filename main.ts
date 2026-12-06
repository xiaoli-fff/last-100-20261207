// last-100-20261207 — "What You'd Do With Your Last $100" (make.fun).
// One program, one job: write the chosen line to /output/entry.txt.
//
// Why this line fits the brief: it spends the last $100 to the dollar
// ($68 train ticket home, $32 peonies) and the reason rides along in the
// same breath; the closing turn — Mum spent twenty years calling the bus
// fare the present — reframes everything before it. A named person, a
// concrete harm, plain words, nothing spare.
//
// The line is a fixed literal: no input, no clock, no randomness, no
// network, so every run writes the same bytes. The checks run before any
// write, so a bad line fails loud and leaves nothing half-written.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const MAX_CHARS = 280;
const LINE =
  "My last $100 buys a $68 train ticket home and $32 of peonies for my mother, who spent twenty years insisting the bus fare was the present.";
const OUT_NAME = "entry.txt";
const FALLBACK_DIR = "/output";

function charCount(text: string): number {
  return Array.from(text).length;
}

type Check = [string, (text: string) => string | null];

const CHECKS: Check[] = [
  [
    "non-empty",
    (t) => (t.trim() === "" ? "entry is empty or only whitespace" : null),
  ],
  [
    "length",
    (t) => {
      const n = charCount(t);
      return n < 1 || n > MAX_CHARS
        ? `entry is ${n} characters, outside 1 to ${MAX_CHARS}`
        : null;
    },
  ],
  [
    "no-surrounding-whitespace",
    (t) =>
      t.trim() !== t ? "entry has leading or trailing whitespace" : null,
  ],
  [
    "single-line",
    (t) =>
      t.includes("\n") || t.includes("\r")
        ? "entry must be a single line"
        : null,
  ],
  [
    "no-control-characters",
    (t) => {
      for (const ch of t) {
        if (ch.charCodeAt(0) < 0x20) {
          return "entry contains a control character";
        }
      }
      return null;
    },
  ],
];

function checkLine(text: string): void {
  for (const [name, test] of CHECKS) {
    const problem = test(text);
    if (problem !== null) {
      throw new Error(`${name}: ${problem}`);
    }
  }
}

function outDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? FALLBACK_DIR;
}

function main(): void {
  checkLine(LINE);
  const dir = outDir();
  mkdirSync(dir, { recursive: true });
  const target = join(dir, OUT_NAME);
  writeFileSync(target, LINE, "utf8");
  console.log(`wrote ${charCount(LINE)}-character entry to ${target}`);
}

main();
