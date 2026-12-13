import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { allBlogPosts } from '../content/all-posts.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const statePath = path.join(rootDir, '.publish-state.json');

const GRACE_WINDOW_MS = 15 * 60 * 1000;
const nowMs = process.env.PUBLISH_AT ? Date.parse(process.env.PUBLISH_AT) : Date.now();
if (Number.isNaN(nowMs)) {
  throw new Error(`Invalid PUBLISH_AT value: ${process.env.PUBLISH_AT}`);
}

const istDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(
  new Date(nowMs)
);
const istTime = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  hour: '2-digit',
  minute: '2-digit',
  hour12: true,
}).format(new Date(nowMs));

let state = { publishedSlugs: [], lastChecked: '' };
if (fs.existsSync(statePath)) {
  state = JSON.parse(fs.readFileSync(statePath, 'utf8'));
}

const alreadyPublished = new Set(Array.isArray(state.publishedSlugs) ? state.publishedSlugs : []);
const duePosts = allBlogPosts.filter((post) => {
  const publishMs = Date.parse(post.publishAt || `${post.publishDate}T10:00:00+05:30`);
  return nowMs + GRACE_WINDOW_MS >= publishMs;
});

const newlyDue = duePosts.filter((post) => !alreadyPublished.has(post.slug));

function writeGithubOutput(key, value) {
  if (process.env.GITHUB_OUTPUT) {
    fs.appendFileSync(process.env.GITHUB_OUTPUT, `${key}=${value}\n`, 'utf8');
  }
}

const istParts = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
}).format(new Date(nowMs));
const forcePublish = process.env.FORCE_PUBLISH === 'true';

if (newlyDue.length === 0 && !forcePublish) {
  console.log(`No new scheduled blog posts due at ${istDate} ${istTime} IST.`);
  writeGithubOutput('should_publish', 'false');
  process.exit(0);
}

const updatedState = {
  publishedSlugs: duePosts.map((post) => post.slug),
  lastChecked: `${istDate}T${istParts}+05:30`,
};

fs.writeFileSync(statePath, `${JSON.stringify(updatedState, null, 2)}\n`, 'utf8');

if (newlyDue.length > 0) {
  const titles = newlyDue.map((post) => post.h1).join('; ');
  console.log(
    `Publishing ${newlyDue.length} newly due blog post(s) at ${istDate} ${istTime} IST: ${titles}`
  );
  writeGithubOutput('new_slugs', newlyDue.map((post) => post.slug).join(', '));
} else {
  console.log(`Force-rebuilding ${duePosts.length} published blog post(s) at ${istDate} ${istTime} IST.`);
  writeGithubOutput('new_slugs', 'manual-rebuild');
}
writeGithubOutput('should_publish', 'true');
writeGithubOutput('new_count', String(newlyDue.length));
