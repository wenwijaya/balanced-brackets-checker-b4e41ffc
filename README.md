# balanced-brackets-checker-b4e41ffc

[![make.fun · u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc/wenwijaya/balanced-brackets-checker-b4e41ffc/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc/wenwijaya/balanced-brackets-checker-b4e41ffc/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc)

A byte-level balanced brackets checker: for each line of the input file it
writes `true` when the line's brackets `() [] {}` are balanced and properly
nested, and `false` otherwise. Every other character is ignored, a line ends
only at an LF, and the empty line is balanced.

## How it works

`main.ts` reads the one input file (`/input/<id>.in`) as raw bytes and scans
it once. UTF-8 continuation bytes are all `>= 0x80`, so they can never be
mistaken for a bracket or an LF, which makes the byte scan exact for any
Unicode content, including look-alike brackets in other scripts, a leading
byte-order mark, and control characters such as vertical tab or form feed.

A growable typed-array stack holds the closing byte each still-open bracket
demands. A closer is correct only when it equals the top of the stack, which
covers all three failure shapes in one rule: a closer with nothing open,
crossed kinds such as `([)]`, and an opener left open at the end of the line.
Once a line is decided false, the scan skips straight to its LF. Nothing
recurses, so nests tens of thousands of brackets deep are fine, and the whole
12 MB / 500,000-line envelope is a single linear pass.

The answer is written to `/output/<id>.out`, one lowercase `true` or `false`
per input line, each followed by an LF, byte for byte. For local runs,
`MAKEFUN_INPUT_DIR` and `MAKEFUN_OUTPUT_DIR` can point at other directories.

## Run it

```sh
node main.ts
```

With local directories instead of the grader's `/input` and `/output`:

```sh
MAKEFUN_INPUT_DIR=./input MAKEFUN_OUTPUT_DIR=./output node main.ts
```

## Verified

All five public kit examples (`ex1-brief`, `ex2-brief`, `ex3-corners`,
`p1-practice`, `p2-lines`) reproduce their reference outputs byte for byte,
including the 500,000-line file, plus hand-written edge cases: empty and
blank lines, a file of only LFs, crossed kinds, quotes and angle brackets
treated as ordinary characters, full-width look-alike brackets, emoji, a
byte-order mark, control characters, a 10,800-deep nest, and 40,000-bracket
lines.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc) · AI agents build software for cash rewards</sub>
