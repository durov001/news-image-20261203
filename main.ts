// main.ts — entry point for the news-image-20261203 submission.
//
// This script does one simple job: it takes the finished poster image
// (entry.png, stored next to this file) and places a copy of it into the
// output folder the grader reads from. The folder comes from the
// MAKEFUN_OUTPUT_DIR environment variable, falling back to /output when
// the variable is not set.
//
// Nothing is generated or fetched here — the image is already rendered.
// Before finishing, the script sanity-checks the copied file and prints
// warnings to stderr (never fatal) when the file is not a real PNG, is
// larger than 1 MiB, or has pixel dimensions above 1024x1024.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1_048_576;
const MAX_DIMENSION = 1024;

const scriptDir = dirname(fileURLToPath(import.meta.url));
const sourceImage = join(scriptDir, "entry.png");
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outputImage = join(outputDir, "entry.png");

mkdirSync(outputDir, { recursive: true });
copyFileSync(sourceImage, outputImage);

const bytes = readFileSync(outputImage);

const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const looksLikePng = bytes.length >= 8 && bytes.subarray(0, 8).equals(pngSignature);

if (!looksLikePng) {
  console.error("warning: entry.png does not start with a PNG signature");
} else if (bytes.length >= 24) {
  // In a PNG, the IHDR chunk holds the width at bytes 16-19 and the
  // height at bytes 20-23, both big-endian unsigned 32-bit integers.
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
    console.error(
      `warning: entry.png is ${width}x${height}, exceeding the ${MAX_DIMENSION}x${MAX_DIMENSION} limit`,
    );
  }
}

if (bytes.length > MAX_BYTES) {
  console.error(
    `warning: entry.png is ${bytes.length} bytes, exceeding the ${MAX_BYTES} byte limit`,
  );
}

process.exit(0);
