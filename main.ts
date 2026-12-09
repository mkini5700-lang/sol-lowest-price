import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Prediction: Solana's Lowest Price in the Next 24 Hours — one line, one call.
// A single exact lowest price, a concrete reason, and an exact invalidation
// level, unhedged. Grounded in the live market at build time (2026-12-09
// ~07:04 UTC): SOL ~$59.59, 24h range $58.63-$61.09, 24h low $58.58,
// daily lows $58.94 (Dec 7) then $58.68 (Dec 8) then $58.58 (Dec 9),
// down ~18% over 7 days and ~31% over 30 days, repeatedly rejected at $61.
// The $58.60 support has been chewed lower three sessions in a row, so the
// call is a clean break of it, not a bounce: a flush toward $57.40, and a
// hold above $58.60 means the break never happened, killing the call.
const LOWEST_PRICE = 57.4;
const SUPPORT_PRICE = 58.6;
const LINE =
  "SOL's lowest price in the next 24 hours is $57.40: " +
  "the $58.60 support tested three days running breaks after an 18% " +
  "weekly slide; a hold above $58.60 kills the call.";

// Entry gate from the bounty rules: /output/entry.txt must be UTF-8 text
// of 1 to 180 characters, not only white space. This line is 165 chars.
const MIN_CHARS = 1;
const MAX_CHARS = 180;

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
  if (!line.includes(`$${LOWEST_PRICE.toFixed(2)}`)) {
    fail(`entry must state the $${LOWEST_PRICE.toFixed(2)} lowest price`);
  }
  if (!line.includes(`$${SUPPORT_PRICE.toFixed(2)}`)) {
    fail(`entry must state the $${SUPPORT_PRICE.toFixed(2)} support level`);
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
