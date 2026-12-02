// Programmer Horoscope v3 — "Jupiter in the House of Autocomplete".
//
// The forecast: Jupiter, the generous planet, swells the house of
// autocomplete, and the IDE starts finishing the developer's sentences
// before they do. The sting is in the tail — the suggestion is wrong,
// but it is wrong in a way that compiles, so nothing catches it until
// a human reads the code. No crash, no red squiggle, just a confident
// machine confidently writing the wrong thing, and a developer who has
// to notice. Second person, a forecast about the week ahead, one line,
// the punchline carried by the final clause.
//
// Why this corner of developer life: autocomplete is the newest daily
// ritual, and it is not one of the stock jokes the field repeats.
// Far from v1 (Venus, code review, the emoji approval) and far from v2
// (Saturn, git blame, the Friday self-own). No Mercury retrograde, no
// CI pipeline, no deleted production database, no 3 a.m. hotfix, no
// coffee, no "works on my machine". Jupiter, not Mercury; the
// autocomplete ghost, not the reviewer or the blame log.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ENTRY_LINE =
  "Jupiter enters the house of autocomplete: your IDE will finish your sentence before you do, and it will be wrong in a way that compiles.";

const CHAR_LIMIT = 159;
const OUTPUT_NAME = "entry.txt";

type CheckResult = { ok: true; chars: number } | { ok: false; reasons: string[] };

function checkLine(candidate: string): CheckResult {
  const reasons: string[] = [];
  const chars = [...candidate].length;
  if (chars < 1) reasons.push("the line is empty");
  if (chars > CHAR_LIMIT) {
    reasons.push(`the line is ${chars} characters, over the ${CHAR_LIMIT} limit`);
  }
  if (candidate.trim() !== candidate) {
    reasons.push("the line has leading or trailing whitespace");
  }
  if (candidate.includes("\n") || candidate.includes("\r")) {
    reasons.push("the line spans more than one line");
  }
  if (!/[A-Za-z]/.test(candidate)) reasons.push("the line has no letters");
  return reasons.length === 0 ? { ok: true, chars } : { ok: false, reasons };
}

function destinationDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv !== undefined && fromEnv !== "") return resolve(fromEnv);
  return join(dirname(fileURLToPath(import.meta.url)), "output");
}

function emitEntry(): void {
  const checked = checkLine(ENTRY_LINE);
  if (!checked.ok) {
    throw new Error(`entry line breaks the one-line rule: ${checked.reasons.join("; ")}`);
  }
  const dir = destinationDir();
  mkdirSync(dir, { recursive: true });
  const target = join(dir, OUTPUT_NAME);
  writeFileSync(target, ENTRY_LINE, { encoding: "utf8" });
  // Round-trip check: the file on disk must be byte-identical to the
  // validated line, so a truncated or mangled write can never pass
  // silently. Any mismatch aborts instead of reporting success.
  const onDisk = readFileSync(target, { encoding: "utf8" });
  if (onDisk !== ENTRY_LINE) {
    throw new Error(
      `entry.txt round-trip mismatch: wrote ${ENTRY_LINE.length} chars, read back ${onDisk.length} chars`,
    );
  }
  console.log(`entry.txt written (${checked.chars} chars): ${ENTRY_LINE}`);
}

try {
  emitEntry();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
