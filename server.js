import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const distDir = path.join(__dirname, 'dist');

const BLOCKED_PATHS = new Set([
  '/package.json',
  '/package-lock.json',
  '/bun.lock',
  '/server.js',
  '/build.mjs',
  '/vercel.json',
  '/metadata.json',
  '/blog-schedule.json',
  '/firestore.rules',
  '/firestore.rules.test.ts',
  '/firebase-blueprint.json',
  '/eslint.config.mjs',
  '/security_spec.md',
]);

app.use((req, res, next) => {
  const isDotPath = req.path.startsWith('/.') && !req.path.startsWith('/.well-known/');
  if (
    BLOCKED_PATHS.has(req.path) ||
    req.path.startsWith('/node_modules') ||
    req.path.startsWith('/dist') ||
    req.path.startsWith('/scheduled-posts') ||
    req.path.startsWith('/scripts') ||
    req.path.startsWith('/content') ||
    isDotPath
  ) {
    return res.status(404).send('Not found');
  }
  next();
});

// Serve built dist/ first so live preview matches production Vercel output (including scheduled blogs, nested case studies & dynamic sitemap.xml)
app.use((req, res, next) => {
  if (!fs.existsSync(distDir)) return next();
  const cleanPath = req.path.replace(/\/+$/, '');
  if (cleanPath && !path.extname(cleanPath)) {
    const htmlCandidate = path.join(distDir, `${cleanPath}.html`);
    if (htmlCandidate.startsWith(distDir) && fs.existsSync(htmlCandidate) && fs.statSync(htmlCandidate).isFile()) {
      return res.sendFile(htmlCandidate);
    }
  }
  return express.static(distDir, {
    index: 'index.html',
    extensions: ['html'],
    dotfiles: 'allow',
    redirect: false,
  })(req, res, next);
});

app.use(express.static(__dirname, { index: 'index.html', extensions: ['html'], dotfiles: 'allow', redirect: false }));

app.use((req, res) => {
  const dist404 = path.join(distDir, '404.html');
  const root404 = path.join(__dirname, '404.html');
  if (fs.existsSync(dist404)) {
    return res.status(404).sendFile(dist404);
  }
  if (fs.existsSync(root404)) {
    return res.status(404).sendFile(root404);
  }
  return res.status(404).send('Not found');
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server listening on http://0.0.0.0:${PORT}`);
});
