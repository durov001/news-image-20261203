// News-image entry: the artwork is entry.png beside this file; the program
// copies it to /output/entry.png (MAKEFUN_OUTPUT_DIR stands in for /output
// outside the grader). No network, standard library only.
import { copyFileSync, openSync, fstatSync, readSync, closeSync } from 'node:fs';
import { join } from 'node:path';

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const src = new URL('./entry.png', import.meta.url);
copyFileSync(src, join(outDir, 'entry.png'));

// Local gate warnings (the sealed gate decides; this only prints problems early).
const fd = openSync(src, 'r');
try {
  const size = fstatSync(fd).size;
  const head = Buffer.alloc(Math.min(size, 24));
  readSync(fd, head, 0, head.length, 0);
  const isPng = head.length >= 24 && head.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const w = isPng ? head.readUInt32BE(16) : 0;
  const h = isPng ? head.readUInt32BE(20) : 0;
  if (!isPng) console.error('main.ts: entry.png is not a PNG');
  if (size > 1048576) console.error(`main.ts: entry.png is ${size} bytes (max 1048576)`);
  if (w > 1024 || h > 1024) console.error(`main.ts: entry.png is ${w}x${h} px (max 1024x1024)`);
} finally {
  closeSync(fd);
}
