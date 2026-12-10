import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const HOST = 'my-work-shop.vercel.app';
const INDEXNOW_KEY = '7e4a9c2f1b8d4e6a9c3f5a1d8b2e7c4f';
const KEY_LOCATION = `https://${HOST}/${INDEXNOW_KEY}.txt`;
const sitemapPath = path.join(__dirname, '..', 'dist', 'sitemap.xml');

if (!fs.existsSync(sitemapPath)) {
  console.error('dist/sitemap.xml not found. Run "npm run build" first.');
  process.exit(1);
}

const xml = fs.readFileSync(sitemapPath, 'utf8');
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());

if (urlList.length === 0) {
  console.error('No URLs found in dist/sitemap.xml.');
  process.exit(1);
}

const payload = {
  host: HOST,
  key: INDEXNOW_KEY,
  keyLocation: KEY_LOCATION,
  urlList,
};

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
});

console.log(`IndexNow pinged with ${urlList.length} URLs -> HTTP ${res.status}`);
if (!res.ok) {
  const body = await res.text().catch(() => '');
  console.error('IndexNow response:', body);
  process.exit(1);
}
