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

function cleanSlug(slug) {
  return String(slug || '').replace(/\.html$/i, '');
}

const DEFERRED_GTAG = `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}(function(){var d=false;function l(){if(d)return;d=true;var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=G-9732LMLE6S';document.head.appendChild(s);gtag('js',new Date());gtag('config','G-9732LMLE6S');}['pointerdown','keydown','scroll','touchstart'].forEach(function(e){addEventListener(e,l,{once:true,passive:true});});addEventListener('load',function(){setTimeout(l,4500);},{once:true});})();</script>`;

function normalizeCleanUrls(html) {
  return html
    .replace(/href="(\/?)index\.html(#[^"]*)?"/g, (_, _slash, hash = '') => `href="/${hash}"`)
    .replace(
      /href="(?!https?:|mailto:|tel:|#|\/?#)([^":]+?)\.html(#[^"]*)?"/g,
      (_, target, hash = '') => `href="/${target.replace(/^\.?\//, '')}${hash}"`
    )
    .replace(
      /family=Fraunces[^"&]+&family=Manrope[^"&]+/g,
      'family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800'
    )
    .replace(
      /<script async src="https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=G-9732LMLE6S"><\/script>\s*<script>[\s\S]*?gtag\('config',\s*'G-9732LMLE6S'\);\s*<\/script>/g,
      DEFERRED_GTAG
    )
    .replace(/site\.js\?v=\d+/g, 'site.js?v=10');
}

function getFilterBuckets(post) {
  const cat = String(post.category || '').toLowerCase();
  const slug = String(post.slug || '').toLowerCase();
  const text = `${cat} ${slug} ${(post.keywords || []).join(' ').toLowerCase()}`;
  const buckets = new Set();

  if (
    cat.includes('pricing') ||
    slug.includes('cost') ||
    slug.includes('budget') ||
    slug.includes('affordable')
  ) {
    buckets.add('pricing');
  }
  if (
    cat.includes('agency') ||
    slug.includes('agency') ||
    slug.includes('white-label')
  ) {
    buckets.add('agency');
  }
  if (
    cat.includes('d2c') ||
    cat.includes('niche') ||
    cat.includes('launch') ||
    cat.includes('checklist') ||
    cat.includes('migration') ||
    cat.includes('custom') ||
    cat.includes('theme') ||
    cat.includes('local') ||
    cat.includes('pan-india') ||
    cat.includes('hiring') ||
    slug.includes('figma') ||
    slug.includes('7-days') ||
    slug.includes('kochi')
  ) {
    buckets.add('d2c');
  }
  if (
    cat.includes('payment') ||
    cat.includes('performance') ||
    cat.includes('speed') ||
    cat.includes('seo') ||
    cat.includes('conversion') ||
    cat.includes('analytics') ||
    cat.includes('retention') ||
    cat.includes('post-launch') ||
    cat.includes('compliance') ||
    cat.includes('indian e-commerce') ||
    text.includes('upi') ||
    text.includes('cod') ||
    text.includes('whatsapp') ||
    text.includes('speed') ||
    text.includes('seo')
  ) {
    buckets.add('growth');
  }

  if (buckets.size === 0) {
    buckets.add('d2c');
  }
  return Array.from(buckets).join(' ');
}

const staticFiles = fs.readdirSync(__dirname).filter((file) => {
  if (file.startsWith('blog-') && file.endsWith('.html')) {
    return false;
  }
  return (
    file.endsWith('.html') ||
    file === 'style.css' ||
    file === 'site.js' ||
    file === 'favicon.ico' ||
    file === 'apple-touch-icon.png' ||
    file === 'icon-512.png' ||
    file === 'robots.txt' ||
    file === '7e4a9c2f1b8d4e6a9c3f5a1d8b2e7c4f.txt'
  );
});

const blogCardsHtml = publishedPosts
  .map((post) => {
    const cats = getFilterBuckets(post);
    const searchText = [
      post.h1,
      post.metaDescription,
      post.category || '',
      (post.keywords || []).join(' '),
    ]
      .join(' ')
      .toLowerCase();
    return `<article data-cat="${escapeHtml(cats)}" data-search="${escapeHtml(searchText)}">${renderBlogCardMedia(post)}<p class="muted" style="font-size:13px;margin-bottom:4px">By Jishnu · ${escapeHtml(post.displayDate)} · 6:00 PM IST</p><h3>${escapeHtml(post.h1)}</h3><p>${escapeHtml(post.metaDescription)}</p><a class="l" href="/${escapeHtml(cleanSlug(post.slug))}">${escapeHtml(post.ctaLabel || 'Read full guide')}</a></article>`;
  })
  .join('');

const homeBlogCardsHtml = publishedPosts
  .slice(0, 3)
  .map(
    (post) =>
      `<article>${renderBlogCardMedia(post)}<p class="muted" style="font-size:13px;margin-bottom:4px">By Jishnu · ${escapeHtml(post.displayDate)} · 6:00 PM IST</p><h3>${escapeHtml(post.h1)}</h3><p>${escapeHtml(post.metaDescription)}</p><a class="l" href="/${escapeHtml(cleanSlug(post.slug))}">${escapeHtml(post.ctaLabel || 'Read full guide')}</a></article>`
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
    if (file === 'index.html') {
      html = html.replace(
        /<!-- HOME_BLOGS_START -->[\s\S]*?<!-- HOME_BLOGS_END -->/,
        `<!-- HOME_BLOGS_START -->${homeBlogCardsHtml}<!-- HOME_BLOGS_END -->`
      );
    }
    const inlined = normalizeCleanUrls(
      html.replace('<link rel="stylesheet" href="style.css">', inlineStyleTag)
    );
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
    const inlined = normalizeCleanUrls(
      html.replace('<link rel="stylesheet" href="style.css">', inlineStyleTag)
    );
    fs.writeFileSync(destPath, inlined, 'utf8');
  } else {
    const related = publishedPosts
      .filter((other) => other.slug !== post.slug)
      .slice(0, 3);
    const renderedHtml = normalizeCleanUrls(renderBlogPostHtml(post, related, inlineStyleTag));
    fs.writeFileSync(destPath, renderedHtml, 'utf8');
  }
}

const coreSitemapPages = [
  `${SITE_URL}/`,
  `${SITE_URL}/about`,
  `${SITE_URL}/services`,
  `${SITE_URL}/pricing`,
  `${SITE_URL}/shopify-cost-calculator`,
  `${SITE_URL}/cod-rto-profit-calculator`,
  `${SITE_URL}/agency-partner`,
  `${SITE_URL}/figma-to-shopify`,
  `${SITE_URL}/wordpress-developer-india`,
  `${SITE_URL}/shopify-speed-optimization`,
  `${SITE_URL}/shopify-vs-woocommerce-india`,
  `${SITE_URL}/shopify-developer-kochi`,
  `${SITE_URL}/shopify-developer-bangalore`,
  `${SITE_URL}/shopify-developer-mumbai`,
  `${SITE_URL}/shopify-developer-delhi`,
  `${SITE_URL}/projects`,
  `${SITE_URL}/contact`,
  `${SITE_URL}/blogs`,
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
      `  <url>\n    <loc>${escapeXml(`${SITE_URL}/${cleanSlug(post.slug)}`)}</loc>\n    <lastmod>${escapeXml(post.publishDate)}</lastmod>\n  </url>`
  ),
].join('\n');

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapEntries}\n</urlset>\n`;
fs.writeFileSync(path.join(outDir, 'sitemap.xml'), sitemapXml, 'utf8');
fs.writeFileSync(path.join(__dirname, 'sitemap.xml'), sitemapXml, 'utf8');

const rssItems = publishedPosts
  .map((post) => {
    const postUrl = `${SITE_URL}/${cleanSlug(post.slug)}`;
    const pubDateRfc = new Date(
      post.publishAt || `${post.publishDate}T18:00:00+05:30`
    ).toUTCString();
    return [
      '    <item>',
      `      <title>${escapeXml(post.h1)}</title>`,
      `      <link>${escapeXml(postUrl)}</link>`,
      `      <guid isPermaLink="true">${escapeXml(postUrl)}</guid>`,
      `      <pubDate>${escapeXml(pubDateRfc)}</pubDate>`,
      `      <author>jishnuk100@gmail.com (Jishnu)</author>`,
      `      <category>${escapeXml(post.category || 'Shopify Development India')}</category>`,
      `      <description>${escapeXml(post.metaDescription)}</description>`,
      '    </item>',
    ].join('\n');
  })
  .join('\n');

const lastBuildRfc = new Date(nowMs).toUTCString();
const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>My WorkShop by Jishnu — Shopify &amp; Agency Guides</title>
    <link>${SITE_URL}/blogs</link>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
    <description>Daily practical Shopify, Indian D2C, and white-label digital agency guides by Jishnu in Kochi, Kerala. Custom Shopify builds from ₹15,000 to ₹25,000.</description>
    <language>en-in</language>
    <lastBuildDate>${escapeXml(lastBuildRfc)}</lastBuildDate>
${rssItems}
  </channel>
</rss>
`;
fs.writeFileSync(path.join(outDir, 'rss.xml'), rssXml, 'utf8');
fs.writeFileSync(path.join(__dirname, 'rss.xml'), rssXml, 'utf8');

const llmsBlogLines = publishedPosts
  .map((post) => `- [${post.h1}](${SITE_URL}/${cleanSlug(post.slug)}): ${post.metaDescription}`)
  .join('\n');

const llmsTxt = `# My WorkShop by Jishnu

> Affordable custom Shopify and WordPress web development studio based in Kochi, Kerala, serving first-time founders and digital marketing agencies across India. Custom Shopify stores built in 7 days for ₹15,000 to ₹25,000 (flexible to client budget) to help new business owners avoid ₹50,000–₹1,00,000 agency costs, plus low-budget white-label Shopify and WordPress partnerships for agencies.

## Core Pages & Free Tools

- [Home](${SITE_URL}/): Overview of 7-day Shopify store launches, WordPress builds, Figma conversions, and white-label agency partnerships.
- [Shopify Cost Calculator India](${SITE_URL}/shopify-cost-calculator): Interactive instant Shopify store development cost estimator comparing ₹50k–₹1L agency quotes against Jishnu's ₹15k–₹25k budget-flexible builds.
- [Indian D2C COD vs Prepaid RTO Profit Calculator](${SITE_URL}/cod-rto-profit-calculator): Interactive calculator showing monthly COD RTO cash burn and net profit upside from Prepaid UPI discounts.
- [White-Label Agency Partner](${SITE_URL}/agency-partner): Dedicated NDA-protected Shopify and WordPress development partnership for Indian digital marketing agencies.
- [Figma to Shopify India](${SITE_URL}/figma-to-shopify): Pixel-accurate Figma to Shopify Liquid theme conversion with zero bloated apps.
- [WordPress & WooCommerce Developer India](${SITE_URL}/wordpress-developer-india): Fast WordPress business sites from ₹10,000 and WooCommerce stores with Razorpay UPI and zero plugin bloat.
- [Shopify Speed Optimization India](${SITE_URL}/shopify-speed-optimization): Liquid-level Core Web Vitals optimization and orphaned app script cleanup from ₹5,000.
- [Shopify vs WooCommerce India (2026)](${SITE_URL}/shopify-vs-woocommerce-india): Unbiased side-by-side platform comparison for Indian founders.
- [Shopify Developer Kochi & Kerala](${SITE_URL}/shopify-developer-kochi): Local Kochi, Kerala studio serving Ernakulam, Trivandrum, Thrissur, Calicut, and pan-India.
- [Shopify Developer Bangalore](${SITE_URL}/shopify-developer-bangalore): Direct ₹15k–₹25k custom Shopify & Figma-to-Shopify builds for Bengaluru startups and agencies.
- [Shopify Developer Mumbai](${SITE_URL}/shopify-developer-mumbai): Custom fashion, beauty, and D2C Shopify stores for Mumbai brands and agencies.
- [Shopify Developer Delhi NCR](${SITE_URL}/shopify-developer-delhi): 7-day Shopify launches with UPI/COD controls for Delhi, Gurgaon, and Noida D2C brands.
- [About Jishnu](${SITE_URL}/about): Background, mission, and skills of founder Jishnu in Kochi, Kerala.
- [Services](${SITE_URL}/services): Affordable Shopify development, WordPress and WooCommerce websites, white-label agency partnerships, Figma to Shopify, and speed optimization.
- [Pricing](${SITE_URL}/pricing): Transparent, budget-flexible pricing from ₹15,000 to ₹25,000 for custom Shopify development, WordPress from ₹10,000, and monthly support from ₹5,000.
- [Projects](${SITE_URL}/projects): Live Shopify stores and case studies including Unmaya, Trekkamp, The Pret Co, and Artpetika.
- [Contact](${SITE_URL}/contact): Direct WhatsApp (+91 77367 34778), email (jishnuk100@gmail.com), and 24-hour flexible quotes.

## Guides & Blog (SEO, AEO & GEO)

- [Blog Index](${SITE_URL}/blogs): Searchable and filterable daily Shopify, Indian D2C, and digital marketing agency guides by Jishnu.
- [RSS Feed](${SITE_URL}/rss.xml): Auto-updating RSS 2.0 feed of published guides.
${llmsBlogLines}
`;
fs.writeFileSync(path.join(outDir, 'llms.txt'), llmsTxt, 'utf8');
fs.writeFileSync(path.join(__dirname, 'llms.txt'), llmsTxt, 'utf8');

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
  `Built ${staticFiles.length} root files, ${publishedPosts.length} published blogs (${upcomingPosts.length} scheduled for upcoming 6:00 PM IST releases as of ${istNowFormatted} IST), sitemap.xml, rss.xml, llms.txt, .well-known, and static assets into dist/`
);
