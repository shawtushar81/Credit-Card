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

  const fontCopies = [
    {
      src: path.join(root, 'node_modules', '@fontsource', 'inter', 'files', 'inter-latin-wght-normal.woff2'),
      dest: path.join(fontsDest, 'inter-latin-wght-normal.woff2')
    },
    {
      src: path.join(root, 'node_modules', '@fontsource', 'manrope', 'files', 'manrope-latin-wght-normal.woff2'),
      dest: path.join(fontsDest, 'manrope-latin-wght-normal.woff2')
    }
  ];

  // Fallback to 400/600/700 static woff2 if variable wght-normal doesn't exist
  for (const item of fontCopies) {
    if (fs.existsSync(item.src)) {
      fs.copyFileSync(item.src, item.dest);
    } else {
      const dir = path.dirname(item.src);
      if (fs.existsSync(dir)) {
        const files = fs.readdirSync(dir).filter((f) => f.includes('latin') && f.endsWith('.woff2'));
        if (files.length > 0) {
          fs.copyFileSync(path.join(dir, files[0]), item.dest);
        }
      }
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

  console.log('Assets optimized into public/fonts and public/images.');
}

if (require.main === module) {
  optimizeAssets().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { optimizeAssets };
