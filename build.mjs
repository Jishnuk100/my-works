import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { allBlogPosts, scheduledPosts } from './content/all-posts.mjs';
import { SITE_URL, escapeHtml, renderBlogCardMedia, renderBlogPostHtml } from './scripts/render-blog.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, 'dist');

const GRACE_WINDOW_MS = 15 * 60 * 1000;
const nowMs = process.env.PUBLISH_AT ? Date.parse(process.env.PUBLISH_AT) : Date.now();
if (Number.isNaN(nowMs)) {
  throw new Error(`Invalid PUBLISH_AT value: ${process.env.PUBLISH_AT}`);
}

function escapeXml(str) {
  return escapeHtml(str).replace(/'/g, '&apos;');
}

export function isPostPublished(post, referenceMs = nowMs) {
  const publishMs = Date.parse(post.publishAt || `${post.publishDate}T18:00:00+05:30`);
  return referenceMs + GRACE_WINDOW_MS >= publishMs;
}

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

const rawCss = fs.readFileSync(path.join(__dirname, 'style.css'), 'utf8').trim();
const inlineStyleTag = `<style>${rawCss.replace(/\r?\n+/g, '')}</style>`;

const publishedPosts = allBlogPosts
  .filter((post) => isPostPublished(post, nowMs))
  .sort((a, b) => {
    const timeDiff = Date.parse(b.publishAt) - Date.parse(a.publishAt);
    if (timeDiff !== 0) return timeDiff;
    return (b.day || 0) - (a.day || 0);
  });

const upcomingPosts = scheduledPosts.filter((post) => !isPostPublished(post, nowMs));

// Keep blog-schedule.json synced as a human-readable manifest of the full 28-day schedule
const scheduleManifest = {
  siteUrl: SITE_URL,
  timezone: 'Asia/Kolkata',
  dailyPublishTimeIST: '6:00 PM IST',
  totalScheduledDays: scheduledPosts.length,
  posts: scheduledPosts.map((p) => ({
    day: p.day,
    slug: p.slug,
    title: p.h1,
    description: p.metaDescription,
    category: p.category,
    publishDate: p.publishDate,
    publishAt: p.publishAt,
    displayDate: p.displayDate,
    publishTimeIST: '6:00 PM IST',
    author: 'Jishnu',
    keywords: p.keywords,
  })),
};
fs.writeFileSync(
  path.join(__dirname, 'blog-schedule.json'),
  `${JSON.stringify(scheduleManifest, null, 2)}\n`,
  'utf8'
);

const staticFiles = fs.readdirSync(__dirname).filter((file) => {
  if (file.startsWith('blog-') && file.endsWith('.html')) {
    return false;
  }
  return (
    file.endsWith('.html') ||
    file === 'style.css' ||
    file === 'site.js' ||
    file === 'favicon.ico' ||
    file === 'robots.txt'
  );
});

const blogCardsHtml = publishedPosts
  .map(
    (post) =>
      `<article>${renderBlogCardMedia(post)}<p class="muted" style="font-size:13px;margin-bottom:4px">By Jishnu · ${escapeHtml(post.displayDate)} · 6:00 PM IST</p><h3>${escapeHtml(post.h1)}</h3><p>${escapeHtml(post.metaDescription)}</p><a class="l" href="${escapeHtml(post.slug)}">${escapeHtml(post.ctaLabel || 'Read full guide')}</a></article>`
  )
  .join('');

for (const file of staticFiles) {
  const srcPath = path.join(__dirname, file);
  const destPath = path.join(outDir, file);
  if (file.endsWith('.html')) {
    let html = fs.readFileSync(srcPath, 'utf8');
    if (file === 'blogs.html') {
      html = html.replace(
        /<!-- BLOG_LIST_START -->[\s\S]*?<!-- BLOG_LIST_END -->/,
        `<!-- BLOG_LIST_START -->${blogCardsHtml}<!-- BLOG_LIST_END -->`
      );
    }
    const inlined = html.replace('<link rel="stylesheet" href="style.css">', inlineStyleTag);
    fs.writeFileSync(destPath, inlined, 'utf8');
  } else {
    fs.copyFileSync(srcPath, destPath);
  }
}

for (const post of publishedPosts) {
  const destPath = path.join(outDir, post.slug);
  if (post.isLegacyStatic) {
    const srcPath = path.join(__dirname, post.source);
    if (!fs.existsSync(srcPath)) {
      throw new Error(`Legacy blog source file not found: ${post.source}`);
    }
    const html = fs.readFileSync(srcPath, 'utf8');
    const inlined = html.replace('<link rel="stylesheet" href="style.css">', inlineStyleTag);
    fs.writeFileSync(destPath, inlined, 'utf8');
  } else {
    const related = publishedPosts
      .filter((other) => other.slug !== post.slug)
      .slice(0, 3);
    const renderedHtml = renderBlogPostHtml(post, related, inlineStyleTag);
    fs.writeFileSync(destPath, renderedHtml, 'utf8');
  }
}

const coreSitemapPages = [
  `${SITE_URL}/`,
  `${SITE_URL}/about.html`,
  `${SITE_URL}/services.html`,
  `${SITE_URL}/pricing.html`,
  `${SITE_URL}/projects.html`,
  `${SITE_URL}/contact.html`,
  `${SITE_URL}/blogs.html`,
];

const todayIsoDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata',
}).format(new Date(nowMs));

const sitemapEntries = [
  ...coreSitemapPages.map(
    (url) => `  <url>\n    <loc>${escapeXml(url)}</loc>\n    <lastmod>${escapeXml(todayIsoDate)}</lastmod>\n  </url>`
  ),
  ...publishedPosts.map(
    (post) =>
      `  <url>\n    <loc>${escapeXml(`${SITE_URL}/${post.slug}`)}</loc>\n    <lastmod>${escapeXml(post.publishDate)}</lastmod>\n  </url>`
  ),
].join('\n');

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapEntries}\n</urlset>\n`;
fs.writeFileSync(path.join(outDir, 'sitemap.xml'), sitemapXml, 'utf8');
fs.writeFileSync(path.join(__dirname, 'sitemap.xml'), sitemapXml, 'utf8');

const llmsBlogLines = publishedPosts
  .map((post) => `- [${post.h1}](${SITE_URL}/${post.slug}): ${post.metaDescription}`)
  .join('\n');

const llmsTxt = `# My WorkShop by Jishnu

> Affordable custom Shopify and WordPress web development studio based in Kochi, Kerala, serving first-time founders and digital marketing agencies across India. Custom Shopify stores built in 7 days for ₹15,000 to ₹25,000 (flexible to client budget) to help new business owners avoid ₹50,000–₹1,00,000 agency costs, plus low-budget white-label Shopify and WordPress partnerships for agencies.

## Core Pages

- [Home](${SITE_URL}/): Overview of 7-day Shopify store launches, WordPress builds, Figma conversions, and white-label agency partnerships.
- [About Jishnu](${SITE_URL}/about.html): Background, mission, and skills of founder Jishnu in Kochi, Kerala.
- [Services](${SITE_URL}/services.html): Affordable Shopify development, WordPress and WooCommerce websites, white-label agency partnerships, Figma to Shopify, and speed optimization.
- [Pricing](${SITE_URL}/pricing.html): Transparent, budget-flexible pricing from ₹15,000 to ₹25,000 for custom Shopify development and monthly support from ₹5,000.
- [Projects](${SITE_URL}/projects.html): Live Shopify stores and case studies including Unmaya, Trekkamp, The Pret Co, Artpetika, Sozni Store, and Tenzy Club.
- [Contact](${SITE_URL}/contact.html): Direct WhatsApp (+91 77367 34778), email (jishnuk100@gmail.com), and 24-hour flexible quotes.

## Guides & Blog (SEO, AEO & GEO)

- [Blog Index](${SITE_URL}/blogs.html): Practical daily Shopify, Indian D2C, and digital marketing agency guides by Jishnu.
${llmsBlogLines}
`;
fs.writeFileSync(path.join(outDir, 'llms.txt'), llmsTxt, 'utf8');

const wellKnownSrc = path.join(__dirname, '.well-known');
if (fs.existsSync(wellKnownSrc)) {
  fs.cpSync(wellKnownSrc, path.join(outDir, '.well-known'), { recursive: true });
}

const assetsSrc = path.join(__dirname, 'src', 'assets');
if (fs.existsSync(assetsSrc)) {
  fs.cpSync(assetsSrc, path.join(outDir, 'src', 'assets'), { recursive: true });
}

const istNowFormatted = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  dateStyle: 'medium',
  timeStyle: 'short',
}).format(new Date(nowMs));

console.log(
  `Built ${staticFiles.length} root files, ${publishedPosts.length} published blogs (${upcomingPosts.length} scheduled for upcoming 6:00 PM IST releases as of ${istNowFormatted} IST), sitemap.xml, llms.txt, .well-known, and static assets into dist/`
);
