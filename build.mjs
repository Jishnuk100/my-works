import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, 'dist');

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

const rawCss = fs.readFileSync(path.join(__dirname, 'style.css'), 'utf8').trim();
const inlineStyleTag = `<style>${rawCss.replace(/\r?\n+/g, '')}</style>`;

const staticFiles = fs.readdirSync(__dirname).filter((file) => {
  return (
    file.endsWith('.html') ||
    file === 'style.css' ||
    file === 'site.js' ||
    file === 'favicon.ico' ||
    file === 'robots.txt' ||
    file === 'sitemap.xml' ||
    file === 'llms.txt'
  );
});

for (const file of staticFiles) {
  const srcPath = path.join(__dirname, file);
  const destPath = path.join(outDir, file);
  if (file.endsWith('.html')) {
    const html = fs.readFileSync(srcPath, 'utf8');
    const inlined = html.replace('<link rel="stylesheet" href="style.css">', inlineStyleTag);
    fs.writeFileSync(destPath, inlined, 'utf8');
  } else {
    fs.copyFileSync(srcPath, destPath);
  }
}

const wellKnownSrc = path.join(__dirname, '.well-known');
if (fs.existsSync(wellKnownSrc)) {
  fs.cpSync(wellKnownSrc, path.join(outDir, '.well-known'), { recursive: true });
}

const assetsSrc = path.join(__dirname, 'src', 'assets');
if (fs.existsSync(assetsSrc)) {
  fs.cpSync(assetsSrc, path.join(outDir, 'src', 'assets'), { recursive: true });
}

console.log(`Built ${staticFiles.length} root files (CSS inlined in HTML), .well-known, and static assets into dist/`);
