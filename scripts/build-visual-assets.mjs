import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const assetsDir = path.resolve('src/assets/images');
const publicDir = path.resolve('public');

// 1. Generate apple-touch-icon.png & favicon-32x32.png from favicon.svg
const svgBuffer = fs.readFileSync(path.join(publicDir, 'favicon.svg'));
await sharp(svgBuffer).resize(180, 180).png().toFile(path.join(publicDir, 'apple-touch-icon.png'));
await sharp(svgBuffer).resize(32, 32).png().toFile(path.join(publicDir, 'favicon-32x32.png'));

// 2. Build hero-mobile.jpg (1080x1920) from hero-desktop.jpg
const heroMeta = await sharp(path.join(assetsDir, 'hero-desktop.jpg')).metadata();
const hw = heroMeta.width || 1408;
const hh = heroMeta.height || 768;

// Crop the right 58% of hero-desktop (centering the ivory archway and coastal cliff)
const cropWidth = Math.round(hw * 0.56);
const cropLeft = hw - cropWidth;
const archCrop = await sharp(path.join(assetsDir, 'hero-desktop.jpg'))
  .extract({ left: cropLeft, top: 0, width: cropWidth, height: hh })
  .resize(1080, 1260, { fit: 'cover', position: 'center' })
  .toBuffer();

// Create a soft vertical sky canvas (1080x1920) with a smooth top-to-bottom atmospheric gradient
// matching the top edge of hero-desktop's pastel peach-ivory sky
const skySvg = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0.6" y2="0.6">
      <stop offset="0%" stop-color="#FAF3EB"/>
      <stop offset="30%" stop-color="#F5E7DA"/>
      <stop offset="48%" stop-color="#E7DFDA"/>
      <stop offset="100%" stop-color="#D9EEF1"/>
    </linearGradient>
  </defs>
  <rect width="1080" height="1920" fill="url(#sky)"/>
</svg>
`);

// Create a smooth alpha-feathered mask so the top 30% of archCrop blends seamlessly into the sky
const featherMask = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1260">
  <defs>
    <linearGradient id="m" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0"/>
      <stop offset="6%" stop-color="#ffffff" stop-opacity="0.08"/>
      <stop offset="32%" stop-color="#ffffff" stop-opacity="1"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="1"/>
    </linearGradient>
  </defs>
  <rect width="1080" height="1260" fill="url(#m)"/>
</svg>
`);

const featheredArch = await sharp(archCrop)
  .ensureAlpha()
  .composite([{ input: featherMask, blend: 'dest-in' }])
  .png()
  .toBuffer();

await sharp(skySvg)
  .composite([{ input: featheredArch, top: 660, left: 0 }])
  .jpeg({ quality: 90, mozjpeg: true })
  .toFile(path.join(assetsDir, 'hero-mobile.jpg'));

// 3. Create 8 distinct 16:9 editorial covers (1280x720) with unique focal crops, grading & subtle architectural framing
async function makeCover({ source, output, crop, modulate, overlaySvg }) {
  const srcPath = path.join(assetsDir, source);
  const meta = await sharp(srcPath).metadata();
  const w = meta.width || 1408;
  const h = meta.height || 768;

  let pipeline = sharp(srcPath);
  if (crop) {
    pipeline = pipeline.extract({
      left: Math.round(w * crop.left),
      top: Math.round(h * crop.top),
      width: Math.round(w * crop.width),
      height: Math.round(h * crop.height),
    });
  }
  pipeline = pipeline.resize(1280, 720, { fit: 'cover', position: 'center' });
  if (modulate) {
    pipeline = pipeline.modulate(modulate);
  }
  if (overlaySvg) {
    pipeline = pipeline.composite([{ input: Buffer.from(overlaySvg), blend: 'over' }]);
  }
  await pipeline.jpeg({ quality: 88, mozjpeg: true }).toFile(path.join(assetsDir, output));
}

await makeCover({
  source: 'hero-desktop.jpg',
  output: 'cover-recommend.jpg',
  crop: { left: 0.08, top: 0.12, width: 0.78, height: 0.78 },
  modulate: { brightness: 1.03, saturation: 1.06 },
});

await makeCover({
  source: 'cover-software.jpg',
  output: 'cover-2027.jpg',
  crop: { left: 0.05, top: 0.0, width: 0.9, height: 0.88 },
  modulate: { brightness: 1.04, saturation: 1.08, hue: 8 },
  overlaySvg: `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720">
    <defs><linearGradient id="g27" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#EF875F" stop-opacity="0.18"/><stop offset="100%" stop-color="#28758D" stop-opacity="0.14"/></linearGradient></defs>
    <rect width="1280" height="720" fill="url(#g27)"/>
  </svg>`,
});

await makeCover({
  source: 'cover-ladder-recommend.jpg',
  output: 'cover-plans.jpg',
  crop: { left: 0.1, top: 0.08, width: 0.82, height: 0.82 },
  modulate: { brightness: 1.02, saturation: 0.95, hue: -8 },
});

await makeCover({
  source: 'hero-desktop.jpg',
  output: 'cover-reviews.jpg',
  crop: { left: 0.42, top: 0.06, width: 0.56, height: 0.84 },
  modulate: { brightness: 1.01, saturation: 1.05 },
});

await makeCover({
  source: 'cover-vpn-vs-airport.jpg',
  output: 'cover-ai.jpg',
  crop: { left: 0.35, top: 0.05, width: 0.62, height: 0.85 },
  modulate: { brightness: 1.04, saturation: 1.12, hue: 12 },
});

await makeCover({
  source: 'cover-airport-recommend.jpg',
  output: 'cover-clients.jpg',
  crop: { left: 0.14, top: 0.1, width: 0.78, height: 0.82 },
  modulate: { brightness: 1.02, saturation: 0.98, hue: -6 },
});

await makeCover({
  source: 'cover-vpn-vs-airport.jpg',
  output: 'cover-troubleshooting.jpg',
  crop: { left: 0.0, top: 0.08, width: 0.62, height: 0.85 },
  modulate: { brightness: 0.95, saturation: 0.9, hue: -14 },
});

await makeCover({
  source: 'cover-software.jpg',
  output: 'cover-knowledge.jpg',
  crop: { left: 0.12, top: 0.12, width: 0.76, height: 0.78 },
  modulate: { brightness: 1.0, saturation: 1.04, hue: -4 },
});

console.log('Visual assets generated successfully.');
