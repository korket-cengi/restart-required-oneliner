// Restart Required to Update: The Honest One-Line Popup.
//
// The line: the update popup confesses it watched you rewrite the same
// email four times, waited for your finger to reach Send, and chose that
// exact second — while your 40 tabs sit unsaved and the update itself
// only fixes a typo. Smug narrator, worst possible moment, one concrete
// piece of work at stake.
//
// Gate: /output/entry.txt must be UTF-8 text of 1 to 199 characters, not
// only white space, a single line. Deterministic: identical bytes on
// every run. Fail loudly instead of ever writing an invalid line.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "Restart required to install updates. I watched you rewrite this email 4 times, waited for your finger to reach Send, and chose now. Your 40 tabs are unsaved; the update fixes a typo.";

// Gate: count UTF-8 code points, not UTF-16 code units. A character
// outside the BMP (emoji, some accents) is one character in the gate's
// 1-199 count but two units in String.length; counting code units would
// reject a valid line or, worse, accept a line over the limit.
//
// validateLine enforces every gate property before anything is written:
// exactly one line (no \n, no \r, no trailing newline), length inside
// 1-199 code points, not only whitespace, and valid UTF-8 — a lone
// surrogate would silently become U+FFFD on write, so the UTF-8
// round-trip (encode, strict-decode, compare) must be exact.
function validateLine(line: string, maxChars: number): void {
  const failures: string[] = [];
  if (line.includes("\n")) failures.push("contains a newline");
  if (line.includes("\r")) failures.push("contains a carriage return");
  if (line.endsWith("\n") || line.endsWith("\r")) {
    failures.push("has a trailing newline");
  }
  const charCount = [...line].length;
  if (charCount < 1 || charCount > maxChars) {
    failures.push(`is ${charCount} chars, outside the 1-${maxChars} gate`);
  }
  if (line.trim().length === 0) failures.push("is only whitespace");
  const bytes = new TextEncoder().encode(line);
  const roundTrip = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  if (roundTrip !== line) failures.push("is not valid UTF-8");
  if (failures.length > 0) {
    throw new Error(`invalid entry line: ${failures.join("; ")}`);
  }
}

// Write the validated line and verify the bytes on disk, so a bad
// write can never silently pass as a good entry.
function writeEntry(line: string): void {
  validateLine(line, 199);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const target = join(outDir, "entry.txt");
  writeFileSync(target, line, "utf8");
  const written = new TextDecoder("utf-8", { fatal: true }).decode(
    readFileSync(target),
  );
  if (written !== line) {
    throw new Error("entry.txt on disk does not match the validated line");
  }
}

writeEntry(LINE);
