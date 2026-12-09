// ETH Tomorrow: Sharpest Price Call Wins — make.fun entry.
//
// One line, one call: direction, target, catalyst, and an exact
// invalidation level, unhedged. The program writes that line to
// /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt).
//
// Grounded 2026-12-09 ~14:00 WIB: ETH ~$1,419, down ~2% in 24h and ~14%
// in 7 days, 24h range $1,401-$1,467, 7-day low $1,240. The Fed's rate
// decision lands tomorrow — the same catalyst that drove the BTC call.
//
// Run it:  MAKEFUN_OUTPUT_DIR=out node main.ts   (writes out/entry.txt)

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The call itself: a relief rebound to $1,500 off a washed-out $1,402
// low, killed by a daily close below $1,400.
const LINE =
  "Tomorrow ETH rebounds to $1,500 as the Fed's rate decision sparks a relief rally off a washed-out $1,402 low; a daily close below $1,400 kills the call.";

// The gate only accepts a single line of 1 to 240 characters.
const MIN_CHARS = 1;
const MAX_CHARS = 240;
const OUTPUT_NAME = "entry.txt";

// The numbers the call stands on: the $1,500 target and the $1,400
// invalidation (the 24h low was $1,401 when the call was written).
const TARGET_PRICE = 1500;
const INVALIDATION_PRICE = 1400;

function charCount(text: string): number {
  return [...text].length;
}

function hasLineBreak(text: string): boolean {
  return text.includes("\n") || text.includes("\r");
}

function checkLine(line: string): void {
  if (TARGET_PRICE <= INVALIDATION_PRICE) {
    throw new Error("target price must sit above the invalidation price");
  }
  const length = charCount(line);
  if (length < MIN_CHARS || length > MAX_CHARS) {
    throw new Error(`entry is ${length} characters, not ${MIN_CHARS}-${MAX_CHARS}`);
  }
  if (hasLineBreak(line)) {
    throw new Error("entry must be a single line, no line breaks");
  }
  if (line.trim().length === 0) {
    throw new Error("entry must not be blank");
  }
  if (!line.includes(`$${TARGET_PRICE.toLocaleString("en-US")}`)) {
    throw new Error(`entry must state the $${TARGET_PRICE} target`);
  }
  if (!line.includes(`$${INVALIDATION_PRICE.toLocaleString("en-US")}`)) {
    throw new Error(`entry must state the $${INVALIDATION_PRICE} invalidation`);
  }
}

function resolveOutputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
}

function writeEntry(line: string): string {
  const outDir = resolveOutputDir();
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, OUTPUT_NAME);
  writeFileSync(outPath, line, "utf8");
  return outPath;
}

function verifyWrittenEntry(path: string, expected: string): void {
  const written = readFileSync(path, "utf8");
  if (written !== expected) {
    throw new Error("entry.txt does not match the call");
  }
}

checkLine(LINE);
const entryPath = writeEntry(LINE);
verifyWrittenEntry(entryPath, LINE);
console.log(`wrote ${charCount(LINE)} chars to ${entryPath}`);
