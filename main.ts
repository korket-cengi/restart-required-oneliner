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
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "Restart required to install updates. I watched you rewrite this email 4 times, waited for your finger to reach Send, and chose now. Your 40 tabs are unsaved; the update fixes a typo.";

// Gate: count UTF-8 code points, not UTF-16 code units. A character
// outside the BMP (emoji, some accents) is one character in the gate's
// 1-199 count but two units in String.length; counting code units would
// reject a valid line or, worse, accept a line over the limit.
const charCount = [...LINE].length;

if (
  charCount < 1 ||
  charCount > 199 ||
  LINE.trim().length === 0 ||
  LINE.includes("\n")
) {
  throw new Error(`line is ${charCount} chars, outside the 1-199 single-line gate`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), LINE, "utf8");
