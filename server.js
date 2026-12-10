import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

const BLOCKED_PATHS = new Set([
  '/package.json',
  '/package-lock.json',
  '/bun.lock',
  '/server.js',
  '/build.mjs',
  '/vercel.json',
  '/metadata.json',
]);

app.use((req, res, next) => {
  const isDotPath = req.path.startsWith('/.') && !req.path.startsWith('/.well-known/');
  if (
    BLOCKED_PATHS.has(req.path) ||
    req.path.startsWith('/node_modules') ||
    req.path.startsWith('/dist') ||
    isDotPath
  ) {
    return res.status(404).send('Not found');
  }
  next();
});

app.use(express.static(__dirname, { index: 'index.html', extensions: ['html'], dotfiles: 'allow' }));

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server listening on http://0.0.0.0:${PORT}`);
});
