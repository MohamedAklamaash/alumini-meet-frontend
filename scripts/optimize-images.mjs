import { readdir, mkdir, writeFile, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SRC = "originals";
const OUT = "src/assets/optimized";
const MAX_WIDTH = 1600;
const LOW_WIDTH = 24;
const SMALL_WIDTH = 480;
const MEDIUM_WIDTH = 960;

const slug = (name) =>
  path.parse(name).name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)])),
  );
  return files.flat().filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
}

await mkdir(OUT, { recursive: true });
const manifest = [];

for (const file of await walk(SRC)) {
  const group = path.basename(path.dirname(file)) === "gallery" ? "gallery" : "site";
  const name = `${group}-${slug(file)}`;
  const outFile = path.join(OUT, `${name}.webp`);
  const img = sharp(file).rotate();
  const { data, info } = await img
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: 74, effort: 5 })
    .toBuffer({ resolveWithObject: true });
  await writeFile(outFile, data);
  await sharp(data).resize({ width: MEDIUM_WIDTH, withoutEnlargement: true }).webp({ quality: 72, effort: 5 }).toFile(path.join(OUT, `${name}-md.webp`));
  await sharp(data).resize({ width: SMALL_WIDTH, withoutEnlargement: true }).webp({ quality: 70, effort: 5 }).toFile(path.join(OUT, `${name}-sm.webp`));
  const blur = await sharp(data).resize(LOW_WIDTH).blur(1).webp({ quality: 40 }).toBuffer();
  manifest.push({
    name,
    group,
    width: info.width,
    height: info.height,
    bytes: data.length,
    blur: `data:image/webp;base64,${blur.toString("base64")}`,
  });
  const before = (await stat(file)).size;
  console.log(`${name}: ${(before / 1024).toFixed(0)}KB -> ${(data.length / 1024).toFixed(0)}KB`);
}

manifest.sort((a, b) => a.name.localeCompare(b.name));
await writeFile(
  path.join(OUT, "manifest.json"),
  JSON.stringify(Object.fromEntries(manifest.map(({ name, ...rest }) => [name, rest])), null, 1),
);
