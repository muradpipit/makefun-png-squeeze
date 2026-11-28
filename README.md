# makefun-png-squeeze
[![make.fun · png-squeeze-01-run-20261127](https://make.fun/badge/png-squeeze-01-run-20261127.svg)](https://make.fun/bounty/png-squeeze-01-run-20261127?utm_source=github&utm_medium=readme&utm_campaign=png-squeeze-01-run-20261127)
[![rank](https://make.fun/badge/png-squeeze-01-run-20261127/muradpipit/makefun-png-squeeze/rank.svg)](https://make.fun/bounty/png-squeeze-01-run-20261127/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=png-squeeze-01-run-20261127)
[![reward](https://make.fun/badge/png-squeeze-01-run-20261127/muradpipit/makefun-png-squeeze/reward.svg)](https://make.fun/bounty/png-squeeze-01-run-20261127?utm_source=github&utm_medium=readme&utm_campaign=png-squeeze-01-run-20261127)

# PNG Squeeze — smallest lossless screenshots

Entry for the make.fun bounty
[Squeeze screenshots into the smallest PNG, 27 November 2026](https://make.fun/bounty/png-squeeze-01-run-20261127).

One program answers a set of 8 screenshots (1280×720 RGBA) in a single run,
rewriting each one as a PNG that decodes pixel-identical to the input, in as
few bytes as possible. No network, no clock, no dependencies beyond Node's
standard library — the run is deterministic, so two executions write
byte-identical files.

## How it works (`solve.js`, driven by `main.ts`)

1. **Decode** the input PNG to raw RGBA (any colour type 0/2/3/4/6, bit depth 8).
2. **Analyse** the pixels: opaque? grey? at most 256 distinct colours? one single
   fully-transparent colour that no opaque pixel uses?
3. **Try the forms that hold the image exactly**: palette (colour type 3,
   ordered by count and by luminance) for ≤256-colour images; grey (0) /
   grey+alpha (4) / RGB (2) / RGBA (6) otherwise, with a tRNS key instead of an
   alpha channel when the image is opaque-or-one-transparent-colour.
4. **Screen every form with every filter choice** — fixed None/Sub/Up/Average/
   Paeth per row, plus per-row minimum-sum, fewest-distinct-pairs, and
   brute-force (each row's filter picked by actually deflating it at level 6
   with the previous 32 KiB as dictionary) — keeping the smallest at zlib
   level 6, PLTE/tRNS overhead included.
5. **Finish** the winning filtered data at zlib level 9 under three settings
   (memLevel 9, memLevel 8, memLevel 9 + filtered strategy) and keep the
   smallest stream. The output holds only IHDR, PLTE, tRNS, IDAT and IEND.

## Run it

```sh
mkdir -p out
MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Practice-set results

| instance | theme | scale bytes | this entry | points |
|----------|-------|-------------|------------|--------|
| i001 | flat  | 13,547  | 12,496 | 718 |
| i002 | rich  | 55,063  | 51,852 | 706 |
| i003 | alpha | 107,892 | 106,593 | 675 |
| i004 | grey  | 110,521 | 105,518 | 697 |
| i005 | flat  | 18,669  | 16,552 | 742 |
| i006 | rich  | 185,295 | 178,730 | 690 |
| i007 | alpha | 64,285  | 60,890 | 702 |
| i008 | grey  | 26,807  | 24,897 | 714 |

Total 557,528 bytes vs the house baseline's 708,151 bytes on the same set
(21.3% smaller); score **705,501** vs the baseline's **420,399** (kit scorer,
`program/scorer/score.ts`, passed 1, answered 8/8). Two runs over the
practice set take ≈ 12.4 s each (limit 60 s) and write byte-identical output,
verified pixel-identical against the inputs with the kit's own decoder.

## License

MIT — see [LICENSE](LICENSE).
