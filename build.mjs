import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, 'dist');

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

const staticFiles = fs.readdirSync(__dirname).filter((file) => {
  return (
    file.endsWith('.html') ||
    file === 'style.css' ||
    file === 'site.js' ||
    file === 'favicon.ico' ||
    file === 'robots.txt' ||
    file === 'sitemap.xml'
  );
});

for (const file of staticFiles) {
  fs.copyFileSync(path.join(__dirname, file), path.join(outDir, file));
}

const assetsSrc = path.join(__dirname, 'src', 'assets');
if (fs.existsSync(assetsSrc)) {
  fs.cpSync(assetsSrc, path.join(outDir, 'src', 'assets'), { recursive: true });
}

console.log(`Built ${staticFiles.length} root files and static assets into dist/`);
