import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const SOURCE_LOGO = path.resolve("DSams Logo.png");
const PUBLIC_DIR = path.resolve("public");
const BRAND_INK = "#1f1b17";

function buildIco(pngBuffers) {
  const headerSize = 6;
  const entrySize = 16;
  let offset = headerSize + pngBuffers.length * entrySize;
  const header = Buffer.alloc(headerSize);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngBuffers.length, 4);

  const entries = [];
  for (const { size, buffer } of pngBuffers) {
    const entry = Buffer.alloc(entrySize);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt8(0, 2);
    entry.writeUInt8(0, 3);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(buffer.length, 8);
    entry.writeUInt32LE(offset, 12);
    entries.push(entry);
    offset += buffer.length;
  }

  return Buffer.concat([header, ...entries, ...pngBuffers.map((item) => item.buffer)]);
}

async function renderIcon(trimmedLogo, size, innerRatio, roundedRadius = 0) {
  const innerSize = Math.round(size * innerRatio);
  const logoLayer = await sharp(trimmedLogo)
    .resize(innerSize, innerSize, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .toBuffer();

  if (roundedRadius > 0) {
    const bgSvg = Buffer.from(
      `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg"><rect width="${size}" height="${size}" rx="${roundedRadius}" ry="${roundedRadius}" fill="${BRAND_INK}"/></svg>`,
    );
    return sharp(bgSvg)
      .composite([{ input: logoLayer, gravity: "centre" }])
      .png({ compressionLevel: 9 })
      .toBuffer();
  }

  return sharp({
    create: { width: size, height: size, channels: 4, background: BRAND_INK },
  })
    .composite([{ input: logoLayer, gravity: "centre" }])
    .png({ compressionLevel: 9 })
    .toBuffer();
}

async function main() {
  if (!fs.existsSync(SOURCE_LOGO)) {
    throw new Error(`Official logo not found at ${SOURCE_LOGO}`);
  }

  const trimmed = await sharp(SOURCE_LOGO).trim().toBuffer();

  const fav16 = await renderIcon(trimmed, 16, 0.92, 3);
  const fav32 = await renderIcon(trimmed, 32, 0.88, 6);
  const fav48 = await renderIcon(trimmed, 48, 0.86, 9);
  const apple180 = await renderIcon(trimmed, 180, 0.84, 0);
  const icon192 = await renderIcon(trimmed, 192, 0.84, 0);
  const icon512 = await renderIcon(trimmed, 512, 0.84, 0);
  // 64% inner width keeps all four corners of the 582:414 logo within Android's 80% circular safe zone.
  const maskable512 = await renderIcon(trimmed, 512, 0.64, 0);

  const icoBuffer = buildIco([
    { size: 16, buffer: fav16 },
    { size: 32, buffer: fav32 },
    { size: 48, buffer: fav48 },
  ]);

  fs.writeFileSync(path.join(PUBLIC_DIR, "favicon.ico"), icoBuffer);
  fs.writeFileSync(path.join(PUBLIC_DIR, "favicon-32x32.png"), fav32);
  fs.writeFileSync(path.join(PUBLIC_DIR, "favicon-48x48.png"), fav48);
  fs.writeFileSync(path.join(PUBLIC_DIR, "apple-touch-icon.png"), apple180);
  fs.writeFileSync(path.join(PUBLIC_DIR, "icon-192.png"), icon192);
  fs.writeFileSync(path.join(PUBLIC_DIR, "icon-512.png"), icon512);
  fs.writeFileSync(path.join(PUBLIC_DIR, "icon-maskable-512.png"), maskable512);

  console.log("Generated favicon.ico (16/32/48) and PNG icons in public/.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
