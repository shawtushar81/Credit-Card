const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

async function optimizeAssets() {
  const root = process.cwd();
  const fontsDest = path.join(root, 'public', 'fonts');
  const imagesDest = path.join(root, 'public', 'images');
  const uploadsDest = path.join(root, 'public', 'uploads');

  fs.mkdirSync(fontsDest, { recursive: true });
  fs.mkdirSync(imagesDest, { recursive: true });
  fs.mkdirSync(uploadsDest, { recursive: true });

  const gitkeep = path.join(uploadsDest, '.gitkeep');
  if (!fs.existsSync(gitkeep)) {
    fs.writeFileSync(gitkeep, '');
  }

  // Copy explicit upright static weights for Inter & Manrope (never italic/100 weights)
  const fontMap = [
    ['@fontsource/inter/files/inter-latin-400-normal.woff2', 'inter-400.woff2'],
    ['@fontsource/inter/files/inter-latin-500-normal.woff2', 'inter-500.woff2'],
    ['@fontsource/inter/files/inter-latin-600-normal.woff2', 'inter-600.woff2'],
    ['@fontsource/inter/files/inter-latin-700-normal.woff2', 'inter-700.woff2'],
    ['@fontsource/manrope/files/manrope-latin-600-normal.woff2', 'manrope-600.woff2'],
    ['@fontsource/manrope/files/manrope-latin-700-normal.woff2', 'manrope-700.woff2'],
    ['@fontsource/manrope/files/manrope-latin-800-normal.woff2', 'manrope-800.woff2']
  ];

  for (const [relSrc, destName] of fontMap) {
    const absSrc = path.join(root, 'node_modules', ...relSrc.split('/'));
    if (fs.existsSync(absSrc)) {
      fs.copyFileSync(absSrc, path.join(fontsDest, destName));
    } else {
      throw new Error(`Expected font asset missing: ${absSrc}`);
    }
  }

  const logoSrc = path.join(root, 'images', 'logo.png');
  if (fs.existsSync(logoSrc)) {
    await sharp(logoSrc)
      .resize(128, 128, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } })
      .webp({ quality: 88 })
      .toFile(path.join(imagesDest, 'logo.webp'));

    await sharp(logoSrc)
      .resize(128, 128, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } })
      .png({ compressionLevel: 9 })
      .toFile(path.join(imagesDest, 'logo.png'));
  }

  console.log('Upright Inter/Manrope fonts & WebP logo written to public/.');
}

if (require.main === module) {
  optimizeAssets().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { optimizeAssets };
