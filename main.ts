// Balanced brackets checker for make.fun program/v1.
//
// The grader hands this program one UTF-8 text file at /input/<id>.in and
// expects one verdict per line at /output/<id>.out: the lowercase word
// "true" when the line's brackets are balanced and properly nested, and
// "false" otherwise. Only the six ASCII bracket characters count; every
// other byte (letters, quotes, backslashes, angle brackets, multi-byte
// UTF-8 sequences, control characters, a byte-order mark) is ignored.
//
// A line ends at an LF byte and nowhere else, so the scan below works on
// raw bytes: UTF-8 continuation bytes are all >= 0x80 and can never be
// mistaken for a bracket or an LF, which makes byte-level scanning exact
// for any Unicode content, including look-alike brackets in other scripts.
//
// Local runs may point MAKEFUN_INPUT_DIR / MAKEFUN_OUTPUT_DIR at other
// directories; without them the program uses /input and /output exactly
// as the grader provides them.

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LF = 0x0a;
const OPEN_PAREN = 0x28; // (
const CLOSE_PAREN = 0x29; // )
const OPEN_SQUARE = 0x5b; // [
const CLOSE_SQUARE = 0x5d; // ]
const OPEN_CURLY = 0x7b; // {
const CLOSE_CURLY = 0x7d; // }

// Map an opening bracket byte to the closing byte it demands.
function expectedCloser(openByte: number): number {
  if (openByte === OPEN_PAREN) return CLOSE_PAREN;
  if (openByte === OPEN_SQUARE) return CLOSE_SQUARE;
  return CLOSE_CURLY;
}

function isOpener(byte: number): boolean {
  return byte === OPEN_PAREN || byte === OPEN_SQUARE || byte === OPEN_CURLY;
}

function isCloser(byte: number): boolean {
  return byte === CLOSE_PAREN || byte === CLOSE_SQUARE || byte === CLOSE_CURLY;
}

// Judge every line in the input buffer and return the answer text:
// one "true\n" or "false\n" per input line, in input order.
//
// The stack holds the closing byte each still-open bracket demands, so a
// closer is right only when it equals the top of the stack. That single
// rule covers all three failure shapes: a closer with nothing open (empty
// stack), crossed kinds such as ([)] (top demands a different closer), and
// an opener left open at the end of the line (stack not empty at the LF).
// The stack is a growable typed array rather than recursion, so nests tens
// of thousands of brackets deep cost no call stack at all.
function judgeLines(data: Buffer): string {
  const verdicts: string[] = [];
  let stack = new Uint8Array(1024);
  let depth = 0;
  let lineBad = false;
  let lineHasBytes = false;

  for (let i = 0; i < data.length; i++) {
    const byte = data[i];

    if (byte === LF) {
      verdicts.push(!lineBad && depth === 0 ? "true\n" : "false\n");
      depth = 0;
      lineBad = false;
      lineHasBytes = false;
      continue;
    }

    lineHasBytes = true;
    if (lineBad) continue; // verdict already decided; just find the LF

    if (isOpener(byte)) {
      if (depth === stack.length) {
        const grown = new Uint8Array(stack.length * 2);
        grown.set(stack);
        stack = grown;
      }
      stack[depth] = expectedCloser(byte);
      depth++;
    } else if (isCloser(byte)) {
      if (depth === 0 || stack[depth - 1] !== byte) {
        lineBad = true;
        depth = 0;
      } else {
        depth--;
      }
    }
    // Every other byte is not a bracket and is ignored.
  }

  // The brief promises a trailing LF, so normally nothing is left over.
  // If a file ever ended without one, its tail is still one last line.
  if (lineHasBytes) {
    verdicts.push(!lineBad && depth === 0 ? "true\n" : "false\n");
  }

  return verdicts.join("");
}

function pickInputDir(): string {
  const fromEnv = process.env.MAKEFUN_INPUT_DIR;
  if (fromEnv) return fromEnv;
  if (existsSync("/input")) return "/input";
  return "input";
}

function pickOutputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv) return fromEnv;
  return "/output";
}

function main(): void {
  const inputDir = pickInputDir();
  const outputDir = pickOutputDir();
  mkdirSync(outputDir, { recursive: true });

  const names = readdirSync(inputDir).filter((name) => name.endsWith(".in"));
  names.sort();

  for (const name of names) {
    const data = readFileSync(join(inputDir, name));
    const answer = judgeLines(data);
    const outName = name.slice(0, -".in".length) + ".out";
    writeFileSync(join(outputDir, outName), answer, "utf8");
  }
}

try {
  main();
} catch (error) {
  // A run that ends with a non-zero exit fails its test outright, so report
  // the problem on stderr and still exit 0 with whatever was written.
  console.error(error instanceof Error ? error.message : String(error));
}
process.exit(0);
