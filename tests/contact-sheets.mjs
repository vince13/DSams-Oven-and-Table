// Optional visual-review helper, using the sharp dependency already installed by Next.js.
// Run after browser QA: node tests/contact-sheets.mjs
import { readdir, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = "test-results";
const output = path.join(root, "contact-sheets");
await mkdir(output, { recursive: true });
const files = (await readdir(root, { recursive: true })).filter((file) => file.split(path.sep).length === 2 && !file.split(path.sep)[0].startsWith(".") && file.endsWith(".png") && !file.includes("contact-sheets") && !file.includes("test-failed")).sort();
const escape = (text) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
const tileWidth = 300;
const cropHeight = 300;
const rowHeight = 330;
const index = [];
for (let offset = 0; offset < files.length; offset += 5) {
  const group = files.slice(offset, offset + 5);
  const layers = [];
  for (const [row, file] of group.entries()) {
    const image = sharp(path.join(root, file));
    const { width, height } = await image.metadata();
    const nativeHeight = Math.min(height, width);
    const positions = [0, Math.round((height - nativeHeight) / 2), height - nativeHeight];
    for (const [column, top] of positions.entries()) {
      layers.push({ input: await image.clone().extract({ left: 0, top, width, height: nativeHeight }).resize(tileWidth, cropHeight, { fit: "contain", background: "#ffffff" }).png().toBuffer(), left: column * tileWidth, top: row * rowHeight + 30 });
    }
    const label = `${file.split(path.sep)[0].endsWith("mobile-375") ? "375" : file.includes("tablet-768") ? "768" : "1440"} · ${path.basename(file)} · top / middle / bottom`;
    layers.push({ input: Buffer.from(`<svg width="900" height="30"><rect width="900" height="30" fill="white"/><text x="8" y="20" font-family="Arial" font-size="15" fill="black">${escape(label)}</text></svg>`), left: 0, top: row * rowHeight });
  }
  const name = `sheet-${String(offset / 5 + 1).padStart(2, "0")}.jpg`;
  await sharp({ create: { width: 900, height: group.length * rowHeight, channels: 3, background: "#ffffff" } }).composite(layers).jpeg({ quality: 85 }).toFile(path.join(output, name));
  index.push({ sheet: name, screenshots: group });
}
await writeFile(path.join(output, "index.json"), JSON.stringify(index, null, 2));
console.log(`Generated ${index.length} labelled top/middle/bottom contact sheets from ${files.length} screenshots in ${output}.`);
