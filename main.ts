// Deny Everything: The Cat on the Keyboard — one frame, one joke.
// A chubby orange tabby sits squarely on the keyboard, one paw still
// planted on the keys, the other raised palm-out in a clear "stop,
// wasn't me" denial, huge innocent eyes fixed on the viewer. Behind
// it the monitor glows with the gibberish it just typed —
// "asdfghjkl;;;; qwertyuiop asdfasdf" — over a green MESSAGE SENT
// banner, its tail curled beside the big green ENTER key. The denial
// is total; the evidence is already sent.
//
// The picture ships with the repo as entry.png (1024x1024, under the
// 1 MiB cap); this program validates it and writes it to the output
// directory as entry.png.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const png = readFileSync(join(here, "entry.png"));

// The gate: a whole PNG or JPEG, at most 1 MiB and 1024 by 1024 px.
// Validate the bytes we ship instead of trusting the file on disk:
// a bad PNG, an oversized file, or wrong dimensions must fail loudly
// here, not at the judge.
const MAX_BYTES = 1024 * 1024;
const MAX_DIM = 1024;

function validatePng(bytes: Buffer): void {
  if (bytes.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") {
    throw new Error("entry.png is not a PNG file");
  }
  if (bytes.length > MAX_BYTES) {
    throw new Error(`entry.png is ${bytes.length} bytes, over the 1 MiB cap`);
  }
  // IHDR is the first chunk: width and height are big-endian uint32
  // at offsets 16 and 20.
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  if (width > MAX_DIM || height > MAX_DIM) {
    throw new Error(`entry.png is ${width}x${height}, over the 1024x1024 cap`);
  }
}

validatePng(png);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.png"), png);
