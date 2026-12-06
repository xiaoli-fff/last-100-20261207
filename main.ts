// What You'd Do With Your Last $100 — one line saying exactly what the
// entrant would spend their last $100 on and why, written to
// /output/entry.txt.
//
// The line, and why it fits the judge's brief: it names the exact spend
// ($68 train ticket home + $32 of peonies = the last $100) and the why in
// the same breath, and it closes on a turn — the mother spent twenty years
// insisting the bus fare was the present — which reframes the whole
// sentence after one read. One named person, one specific harm (twenty
// years of going without while pretending the cheap thing was the gift),
// plain words, nothing wasted.
//
// The entry is a single fixed literal. Nothing is fetched, nothing is timed,
// nothing is random, so repeated runs always write the same bytes.
// Validation happens before any I/O, so a bad entry fails loudly instead
// of leaving a half-written output behind.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Contest gate: entry.txt must be UTF-8 text of 1 to 280 characters.
const ENTRY_LIMIT = 280;

// The line in full. Three beats in one breath: the train ticket home, the
// peonies, and the closing revelation about the mother.
const ENTRY =
  "My last $100 buys a $68 train ticket home and $32 of peonies for my " +
  "mother, who spent twenty years insisting the bus fare was the present.";

// How the output directory is chosen: the harness sets
// MAKEFUN_OUTPUT_DIR; outside the harness we fall back to /output.
// The entry is written as-is, with no trailing newline added.
const DEFAULT_OUTPUT_DIR = "/output";
const OUTPUT_FILENAME = "entry.txt";

// Length in code points, so characters outside the BMP count once each
// instead of twice the way a plain `.length` would count them.
function measure(line: string): number {
  return Array.from(line).length;
}

// Each rule the contest imposes on the entry, as a named check. The
// checks run in array order and the first failure throws, naming it.
type EntryCheck = (line: string) => string | null;
interface EntryRule {
  name: string;
  check: EntryCheck;
}

function rule(name: string, check: EntryCheck): EntryRule {
  return { name, check };
}

function nonEmpty(line: string): string | null {
  return line.length === 0 || line.trim().length === 0
    ? "entry is empty or only whitespace"
    : null;
}

function withinLimit(line: string): string | null {
  const len = measure(line);
  return len < 1 || len > ENTRY_LIMIT
    ? `entry is ${len} characters, outside the 1 to ${ENTRY_LIMIT} limit`
    : null;
}

function noSurroundingWhitespace(line: string): string | null {
  return line.trim() !== line
    ? "entry has leading or trailing whitespace"
    : null;
}

function singleLine(line: string): string | null {
  return line.includes("\n") || line.includes("\r")
    ? "entry must be a single line"
    : null;
}

function noControlCharacters(line: string): string | null {
  for (const ch of line) {
    if (ch.charCodeAt(0) < 0x20) {
      return "entry contains a control character";
    }
  }
  return null;
}

const ENTRY_RULES: EntryRule[] = [
  rule("non-empty", nonEmpty),
  rule("length", withinLimit),
  rule("no-surrounding-whitespace", noSurroundingWhitespace),
  rule("single-line", singleLine),
  rule("no-control-characters", noControlCharacters),
];

function validateEntry(line: string): void {
  for (const rule of ENTRY_RULES) {
    const problem = rule.check(line);
    if (problem !== null) {
      throw new Error(`${rule.name}: ${problem}`);
    }
  }
}

function resolveOutputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? DEFAULT_OUTPUT_DIR;
}

function emitEntry(line: string, dir: string): string {
  mkdirSync(dir, { recursive: true });
  const target = join(dir, OUTPUT_FILENAME);
  writeFileSync(target, line, "utf8");
  return target;
}

// Pipeline: validate, then write, then report. Nothing is written until
// every rule has passed, so a failed run leaves no output behind.
function main(): void {
  validateEntry(ENTRY);
  const target = emitEntry(ENTRY, resolveOutputDir());
  console.log(`wrote ${measure(ENTRY)}-character entry to ${target}`);
}

main();
