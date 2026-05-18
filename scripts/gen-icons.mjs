import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = join(__dirname, "..", "public", "icons");
await mkdir(outDir, { recursive: true });

const BG = "#1a2540";
const BG_DARK = "#0f1729";
const ACCENT = "#4f8edd";
const ACCENT_2 = "#7caee8";
const WHITE = "#ffffff";

function logoSvg({
  size,
  rounded = true,
  padding = 0.12,
  bg = BG,
  showWordmark = false,
}) {
  const r = rounded ? size * 0.22 : 0;
  const p = size * padding;
  const inner = size - p * 2;
  const cx = size / 2;
  const cy = size / 2;
  const halfHeight = inner * 0.34;

  const buildingX = cx - inner * 0.32;
  const buildingY = cy - halfHeight;
  const buildingW = inner * 0.64;
  const buildingH = inner * 0.68;

  const labelStroke = size * 0.04;
  const wordmark = showWordmark
    ? `<text x="${cx}" y="${cy + inner * 0.36}" text-anchor="middle"
         font-family="system-ui,-apple-system,Arial" font-size="${size * 0.13}"
         font-weight="800" fill="${WHITE}" letter-spacing="-0.5">CÂMARA</text>`
    : "";

  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bg}"/>
      <stop offset="100%" stop-color="${BG_DARK}"/>
    </linearGradient>
    <linearGradient id="accGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${ACCENT_2}"/>
      <stop offset="100%" stop-color="${ACCENT}"/>
    </linearGradient>
  </defs>
  <rect width="${size}" height="${size}" rx="${r}" fill="url(#bgGrad)"/>
  <g transform="translate(${buildingX},${buildingY})">
    <!-- main building silhouette -->
    <rect x="0" y="${buildingH * 0.18}" width="${buildingW}" height="${buildingH * 0.82}"
          rx="${size * 0.02}" fill="url(#accGrad)"/>
    <!-- roof -->
    <polygon points="${-buildingW * 0.08},${buildingH * 0.18} ${buildingW / 2},0 ${buildingW * 1.08},${buildingH * 0.18}"
             fill="url(#accGrad)"/>
    <!-- pillars (windows) -->
    <g fill="${WHITE}" opacity="0.92">
      <rect x="${buildingW * 0.14}" y="${buildingH * 0.4}" width="${buildingW * 0.08}" height="${buildingH * 0.5}"/>
      <rect x="${buildingW * 0.34}" y="${buildingH * 0.4}" width="${buildingW * 0.08}" height="${buildingH * 0.5}"/>
      <rect x="${buildingW * 0.54}" y="${buildingH * 0.4}" width="${buildingW * 0.08}" height="${buildingH * 0.5}"/>
      <rect x="${buildingW * 0.74}" y="${buildingH * 0.4}" width="${buildingW * 0.08}" height="${buildingH * 0.5}"/>
    </g>
    <!-- base -->
    <rect x="${-buildingW * 0.04}" y="${buildingH * 0.92}" width="${buildingW * 1.08}" height="${buildingH * 0.08}"
          rx="${size * 0.01}" fill="${WHITE}" opacity="0.95"/>
  </g>
  ${wordmark}
</svg>`.trim();
}

function shortcutSvg({ size, glyph, color = ACCENT }) {
  // glyph is a path d for centered icon
  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${size * 0.22}" fill="${BG}"/>
  <g transform="translate(${size / 2},${size / 2})" stroke="${WHITE}"
     stroke-width="${size * 0.06}" stroke-linecap="round" stroke-linejoin="round" fill="none">
    ${glyph}
  </g>
</svg>`.trim();
}

const PLAY = `
  <polygon points="${-12},${-18} ${-12},${18} ${20},0" fill="${WHITE}" stroke="none"/>
  <circle cx="0" cy="0" r="34" stroke-width="4" opacity="0.4"/>
`.trim();

const CHECK = `
  <polyline points="${-16},${0} ${-4},${12} ${18},${-12}"/>
  <circle cx="0" cy="0" r="28" stroke-width="4" opacity="0.4"/>
`.trim();

const NF = `
  <rect x="${-16}" y="${-22}" width="32" height="44" rx="4"/>
  <line x1="${-9}" y1="${-10}" x2="${9}" y2="${-10}"/>
  <line x1="${-9}" y1="${0}" x2="${9}" y2="${0}"/>
  <line x1="${-9}" y1="${10}" x2="${4}" y2="${10}"/>
`.trim();

const targets = [
  { name: "icon-192.png", size: 192, padding: 0.14 },
  { name: "icon-512.png", size: 512, padding: 0.14 },
  { name: "icon-maskable-512.png", size: 512, padding: 0.22 },
  { name: "apple-touch-icon.png", size: 180, padding: 0.12 },
];

for (const t of targets) {
  const svg = logoSvg({ size: t.size, padding: t.padding });
  await sharp(Buffer.from(svg))
    .png({ quality: 95 })
    .toFile(join(outDir, t.name));
  console.log(`✓ ${t.name}`);
}

const shortcuts = [
  { name: "shortcut-play.png", glyph: PLAY },
  { name: "shortcut-check.png", glyph: CHECK },
  { name: "shortcut-nf.png", glyph: NF },
];

for (const s of shortcuts) {
  const svg = shortcutSvg({ size: 96, glyph: s.glyph });
  await sharp(Buffer.from(svg))
    .png({ quality: 95 })
    .toFile(join(outDir, s.name));
  console.log(`✓ ${s.name}`);
}

// favicon update
await sharp(Buffer.from(logoSvg({ size: 64, padding: 0.1 })))
  .png()
  .toFile(join(__dirname, "..", "public", "favicon.png"));
console.log("✓ favicon.png");

console.log("\nDone.");
