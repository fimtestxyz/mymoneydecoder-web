/**
 * Decode base64 PNG assets into public/.
 *
 * Why: article hero PNGs and site icons are generated outside
 * the repo and binary files cannot always be committed through
 * the tools used to publish changes. Storing the PNG as base64
 * text under assets/ lets it travel with the PR as a text file;
 * this prebuild step materialises the real PNG before
 * `next build`, so existence checks and the served file behave
 * exactly as if the PNG were committed.
 *
 * Jobs:
 * - assets/thumbnails/<slug>.png.b64
 *     -> public/images/articles/<slug>.png (article heroes)
 * - assets/icons/<name>.png.b64
 *     -> public/<name>.png (apple-touch-icon, favicon-32/48;
 *        referenced from app/layout.tsx metadata icons)
 *
 * Existing committed PNGs are never overwritten: if the target
 * already exists, the committed file wins and the .b64 is
 * ignored (delete it). The generated icon PNGs are gitignored,
 * so the .b64 stays the source of truth for them.
 */

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const jobs = [
  {
    sourceDir: path.join(process.cwd(), "assets", "thumbnails"),
    targetDir: path.join(process.cwd(), "public", "images", "articles"),
  },
  {
    sourceDir: path.join(process.cwd(), "assets", "icons"),
    targetDir: path.join(process.cwd(), "public"),
  },
];

for (const { sourceDir, targetDir } of jobs) {
  if (!existsSync(sourceDir)) {
    continue;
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
}
