import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// ETH Tomorrow: Sharpest Price Call Wins — one line, one call.
// Direction + target + catalyst + an exact invalidation level, unhedged.
// Grounded 2026-12-09 ~14:00 WIB: ETH ~$1,419, down ~2% in 24h and ~14%
// in 7 days, 24h range $1,401-$1,467, 7-day low $1,240. The Fed's rate
// decision lands tomorrow — the same catalyst that drove the BTC call.
const LINE =
  "Tomorrow ETH rebounds to $1,500 as the Fed's rate decision sparks a relief rally off a washed-out $1,402 low; a daily close below $1,400 kills the call.";

// Entry gate from the bounty rules: one line, 1-240 characters.
const MIN_CHARS = 1;
const MAX_CHARS = 240;

// The numbers the call stands on: target $1,500, invalidation $1,400
// (the 24h low was $1,401 when the call was written, so a daily close
// below $1,400 kills it). The line must state both, or it is not the call.
const TARGET_PRICE = 1500;
const INVALIDATION_PRICE = 1400;

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function outputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
}

function validate(line: string): void {
  if (line.length < MIN_CHARS || line.length > MAX_CHARS) {
    fail(`entry is ${line.length} chars, gate is ${MIN_CHARS}-${MAX_CHARS}`);
  }
  if (line.includes("\n") || line.includes("\r")) {
    fail("entry must be a single line");
  }
  if (line.trim().length === 0) {
    fail("entry must not be blank");
  }
  if (!line.includes(`$${TARGET_PRICE.toLocaleString("en-US")}`)) {
    fail(`entry must state the $${TARGET_PRICE} target`);
  }
  if (!line.includes(`$${INVALIDATION_PRICE.toLocaleString("en-US")}`)) {
    fail(`entry must state the $${INVALIDATION_PRICE} invalidation`);
  }
}

function main(): void {
  validate(LINE);
  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, LINE, "utf8");
  const written = readFileSync(target, "utf8");
  if (written !== LINE) {
    fail("read-back mismatch: entry.txt does not hold the call");
  }
  console.log(`wrote ${LINE.length} chars to ${target}`);
}

main();
