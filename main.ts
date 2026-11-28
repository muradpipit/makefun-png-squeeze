// PNG Squeeze entry: recompress every screenshot of the set losslessly, in as
// few bytes as possible. Runs as `node main.ts` (Node 22); reads the set from
// MAKEFUN_INPUT_DIR (/input) and writes /output/<id>/image.png for each
// instance, creating each output directory itself. All of the work is in
// solve.js; this file only drives it over the set, in sorted instance order,
// so the run is deterministic: same input bytes, same output bytes.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync, chmodSync } from 'node:fs';
import { join } from 'node:path';
import { solveImage, decodePng, storedPng } from './solve.js';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

for (const id of readdirSync(I).sort()) {
  const inputPath = join(I, id, 'image.png');
  if (!existsSync(inputPath)) continue;
  const outDir = join(O, id);
  mkdirSync(outDir, { recursive: true, mode: 0o755 });
  const outputPath = join(outDir, 'image.png');
  try {
    solveImage(inputPath, outputPath);
  } catch {
    // Never let one odd image sink the whole set: a stored PNG of the decoded
    // pixels is always a valid, exact answer (it just earns no points).
    const image = decodePng(new Uint8Array(readFileSync(inputPath)));
    writeFileSync(outputPath, storedPng(image.rgba, image.width, image.height));
    chmodSync(outputPath, 0o644);
  }
}
