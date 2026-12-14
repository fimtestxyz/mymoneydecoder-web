/**
 * Decode base64 article thumbnails into public/images/articles/.
 *
 * Why: article hero PNGs are generated outside the repo and
 * binary files cannot always be committed through the tools
 * used to publish articles. Storing the PNG as base64 text
 * under assets/thumbnails/<slug>.png.b64 lets it travel with
 * the article PR; this prebuild step materialises the real
 * PNG before `next build`, so heroImageExists checks and the
 * served file behave exactly as if the PNG were committed.
 *
 * Existing committed PNGs are never overwritten: if
 * public/images/articles/<slug>.png already exists, the
 * committed file wins and the .b64 is ignored (delete it).
 */

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const sourceDir = path.join(process.cwd(), "assets", "thumbnails");
const targetDir = path.join(process.cwd(), "public", "images", "articles");

if (!existsSync(sourceDir)) {
  process.exit(0);
}

mkdirSync(targetDir, { recursive: true });

for (const file of readdirSync(sourceDir)) {
  if (!file.endsWith(".png.b64")) continue;
  const pngName = file.slice(0, -".b64".length);
  const target = path.join(targetDir, pngName);
  if (existsSync(target)) {
    console.log(`decode-thumbnails: ${pngName} already committed, skipping`);
    continue;
  }
  const encoded = readFileSync(path.join(sourceDir, file), "utf8");
  const bytes = Buffer.from(encoded.replace(/\s+/g, ""), "base64");
  // PNG signature check: refuse to write anything that is not a PNG.
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (bytes.length < signature.length || signature.some((b, i) => bytes[i] !== b)) {
    throw new Error(`decode-thumbnails: ${file} does not decode to a PNG`);
  }
  writeFileSync(target, bytes);
  console.log(`decode-thumbnails: wrote ${pngName} (${bytes.length} bytes)`);
}
