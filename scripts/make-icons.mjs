import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const svg = readFileSync(new URL('../public/icon.svg', import.meta.url));
const targets = [
  ['pwa-512x512.png', 512],
  ['pwa-192x192.png', 192],
  ['apple-touch-icon.png', 180],
];

for (const [filename, size] of targets) {
  await sharp(svg)
    .resize(size, size)
    .png()
    .toFile(fileURLToPath(new URL(`../public/${filename}`, import.meta.url)));
  console.log(`Generated public/${filename}`);
}
