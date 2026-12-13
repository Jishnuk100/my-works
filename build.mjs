import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { allBlogPosts, scheduledPosts } from './content/all-posts.mjs';
import {
  SITE_URL,
  escapeHtml,
  formatPublishTimeLabel,
  renderBlogCardMedia,
  renderBlogPostHtml,
} from './scripts/render-blog.mjs';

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
  const publishMs = Date.parse(post.publishAt || `${post.publishDate}T10:00:00+05:30`);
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
  dailyPublishTimeIST: '10:00 AM IST',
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
    publishTimeIST: formatPublishTimeLabel(p),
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
  let out = html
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
    .replace(/site\.js\?v=\d+/g, 'site.js?v=11');

  const headInject = [];
  if (!/name="application-name"/i.test(out)) {
    headInject.push('<meta name="application-name" content="My WorkShop">');
  }
  if (!/name="apple-mobile-web-app-title"/i.test(out)) {
    headInject.push('<meta name="apple-mobile-web-app-title" content="My WorkShop">');
  }
  if (!/property="og:site_name"/i.test(out)) {
    headInject.push('<meta property="og:site_name" content="My WorkShop">');
  }
  if (!/rel="manifest"/i.test(out)) {
    headInject.push('<link rel="manifest" href="/site.webmanifest">');
  }
  if (headInject.length > 0 && /<\/head>/i.test(out)) {
    out = out.replace(/<\/head>/i, `${headInject.join('')}</head>`);
  }
  return out;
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
    file === 'site.webmanifest' ||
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
    return `<article data-cat="${escapeHtml(cats)}" data-search="${escapeHtml(searchText)}">${renderBlogCardMedia(post)}<p class="muted" style="font-size:13px;margin-bottom:4px">By Jishnu · ${escapeHtml(post.displayDate)} · ${escapeHtml(formatPublishTimeLabel(post))}</p><h3>${escapeHtml(post.h1)}</h3><p>${escapeHtml(post.metaDescription)}</p><a class="l" href="/${escapeHtml(cleanSlug(post.slug))}">${escapeHtml(post.ctaLabel || 'Read full guide')}</a></article>`;
  })
  .join('');

const homeBlogCardsHtml = publishedPosts
  .slice(0, 3)
  .map(
    (post) =>
      `<article>${renderBlogCardMedia(post)}<p class="muted" style="font-size:13px;margin-bottom:4px">By Jishnu · ${escapeHtml(post.displayDate)} · ${escapeHtml(formatPublishTimeLabel(post))}</p><h3>${escapeHtml(post.h1)}</h3><p>${escapeHtml(post.metaDescription)}</p><a class="l" href="/${escapeHtml(cleanSlug(post.slug))}">${escapeHtml(post.ctaLabel || 'Read full guide')}</a></article>`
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
  `${SITE_URL}/agency-partner`,
  `${SITE_URL}/figma-to-shopify`,
  `${SITE_URL}/wordpress-developer-india`,
  `${SITE_URL}/shopify-speed-optimization`,
  `${SITE_URL}/hire-shopify-developer-india`,
  `${SITE_URL}/shopify-vs-woocommerce-india`,
  `${SITE_URL}/shopify-cost-calculator`,
  `${SITE_URL}/cod-rto-profit-calculator`,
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
      post.publishAt || `${post.publishDate}T10:00:00+05:30`
    ).toUTCString();
    return [
      '    <item>',
      `      <title>${escapeXml(post.h1)}</title>`,
      `      <link>${escapeXml(postUrl)}</link>`,
      `      <guid isPermaLink="true">${escapeXml(postUrl)}</guid>`,
      `      <pubDate>${escapeXml(pubDateRfc)}</pubDate>`,
      `      <author>jishnuk100@gmail.com (Jishnu)</author>`,
      `      <category>${escapeXml(post.category || 'Shopify Development')}</category>`,
      `      <description>${escapeXml(post.metaDescription)}</description>`,
      '    </item>',
    ].join('\n');
  })
  .join('\n');

const lastBuildRfc = new Date(nowMs).toUTCString();
const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>My WorkShop by Jishnu — Shopify, WordPress &amp; Agency Guides</title>
    <link>${SITE_URL}/blogs</link>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
    <description>Practical guides on Shopify development, WordPress and WooCommerce builds, Figma-to-Shopify conversion, speed optimization, and white-label agency partnerships by Jishnu in Kochi, Kerala, serving clients worldwide. Stores built for ₹15,000 (about US$180) to ₹25,000 (about US$300).</description>
    <language>en</language>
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

const llmsTxt = `# My WorkShop — Freelance Shopify & WordPress Developer (Jishnu)

> My WorkShop is the solo freelance web development practice of Jishnu, based in Kochi, Kerala, India (IST, UTC+5:30), working remotely with digital agencies, founders, and small businesses worldwide. You work directly with the developer from brief to handover.

## Verified Facts & Pricing

- **Developer**: Jishnu (solo full-time freelancer, not an agency).
- **Location & Hours**: Kochi, Kerala, India (IST, UTC+5:30). Adjusts working hours to overlap with US, UK, Europe, UAE, and Australia clients as needed. Replies within 10 minutes to 5 hours, 7 days a week, with 24×7 support availability.
- **Experience**: About 10 completed projects — 5+ Shopify stores built as a white-label developer for a Mumbai agency, 2 for a Kochi agency, and 3+ direct client builds (agency names kept confidential under NDA).
- **Ready-to-Order Store (Shopify or WordPress/WooCommerce)**: ₹15,000 (about US$180) to ₹25,000 (about US$300), never priced above ₹25,000. Larger scopes are phased or streamlined rather than billed higher.
- **Standalone Shopify Speed Optimization**: ₹3,000 (about US$36) to ₹5,000 (about US$60).
- **Bug Fixes or Single Landing Page**: ₹3,000 (about US$36) to ₹8,000 (about US$95).
- **Monthly Maintenance & Support**: From ₹5,000 (about US$60) per month.
- **Excluded from Build Fees**: Shopify subscription plan, domain registration, WordPress hosting, and optional third-party paid apps.
- **Typical Delivery**: About 7 days for a standard store; 10 to 12 days for larger multi-template builds.
- **Payments**: 50% upfront, 50% before handover. Bank transfer preferred worldwide; UPI and bank transfer in India; PayPal available for international clients.
- **White-Label Agency Workflow**: Agency shares scope → fixed cost agreed and NDA/agreement signed → Jishnu joins client calls as part of the agency team to answer technical questions from day one → agency shares Figma files, copy, and images → Jishnu develops the store and uploads all content and images.
- **Selected Portfolio**:
  - Direct client builds (design + development): Unmaya Beauty (unmayabeauty.com), Sarvam Sari (sarvamsari.com), Sozni Store (soznistore.com), Tenzy Club (tenzy.club), The Pret Co (thepretco.com).
  - White-label agency builds: Unmaya Beauty, Trekkamp (trekkamp.com), Artpetika (artpetika.com), Smile Bridge (staging phase).
- **Contact**: Email jishnuk100@gmail.com | WhatsApp & Phone +91 77367 34778 | LinkedIn https://www.linkedin.com/in/jishnu-k-myworkshop/

## Core Pages & Free Tools

- [Home](${SITE_URL}/): Overview of freelance Shopify and WordPress development, pricing (₹15,000–₹25,000 / about US$180–$300), portfolio, and white-label agency partnerships.
- [White-Label Agency Partner](${SITE_URL}/agency-partner): NDA-protected white-label Shopify and WordPress development for agencies worldwide, including client-call participation, handover process, and pricing.
- [Services](${SITE_URL}/services): Custom Shopify Liquid themes, Figma to Shopify, WordPress and WooCommerce sites, speed fixes, bug fixes, landing pages, and monthly maintenance.
- [Pricing](${SITE_URL}/pricing): Transparent pricing table covering ₹15,000–₹25,000 (about US$180–$300) stores, ₹3,000–₹5,000 speed optimization, ₹3,000–₹8,000 fixes/landing pages, and ₹5,000/month maintenance.
- [Figma to Shopify Conversion](${SITE_URL}/figma-to-shopify): Converting Figma designs into clean, editable Shopify OS 2.0 Liquid themes for agencies and brands.
- [WordPress & WooCommerce Developer](${SITE_URL}/wordpress-developer-india): Custom WordPress business websites and WooCommerce stores for small businesses and agencies.
- [Shopify Speed Optimization](${SITE_URL}/shopify-speed-optimization): Script cleanup, image and font tuning, and Liquid performance improvements for ₹3,000–₹5,000 (about US$36–$60).
- [Hire a Shopify Developer from India](${SITE_URL}/hire-shopify-developer-india): Global guide for US, UK, Europe, UAE, and Australia agencies and founders hiring a solo freelance Shopify developer from India.
- [Projects & Case Studies](${SITE_URL}/projects): Direct and white-label portfolio case studies across beauty, ethnic wear, outdoor gear, gifting, and fashion.
- [About Jishnu](${SITE_URL}/about): Background, solo freelancer working process, tools, time-zone overlap, and LinkedIn profile.
- [Contact](${SITE_URL}/contact): Direct email, WhatsApp, phone call options, reply times (10 minutes to 5 hours), and what to send in a project brief.
- [Shopify vs WooCommerce Comparison](${SITE_URL}/shopify-vs-woocommerce-india): Side-by-side comparison of Shopify and WooCommerce costs, maintenance, and workflows.
- [Shopify Store Cost Calculator](${SITE_URL}/shopify-cost-calculator): Interactive estimator showing build scope options from ₹15,000 (about US$180) to ₹25,000 (about US$300).
- [COD vs Prepaid RTO Profit Calculator](${SITE_URL}/cod-rto-profit-calculator): Interactive calculator to model return-to-origin costs and prepaid incentive scenarios with your own numbers.

## Local City Pages (India)

- [Shopify Developer in Kochi](${SITE_URL}/shopify-developer-kochi): Local Kochi and Kerala freelance Shopify developer for handloom, Ayurveda, spices, D2C brands, and Kochi agencies.
- [Shopify Developer in Bangalore](${SITE_URL}/shopify-developer-bangalore): Direct freelance Shopify and Figma-to-Shopify builds for Bengaluru startups and UI/UX studios.
- [Shopify Developer in Mumbai](${SITE_URL}/shopify-developer-mumbai): White-label agency execution and custom Shopify builds for Mumbai fashion, beauty, and jewellery brands.
- [Shopify Developer in Delhi NCR](${SITE_URL}/shopify-developer-delhi): Shopify stores with COD/prepaid shipping workflows for Delhi, Gurgaon, and Noida D2C brands and agencies.

## Guides & Blog

- [Blog Index](${SITE_URL}/blogs): Searchable library of practical Shopify, WordPress, and agency guides written by Jishnu.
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
  `Built ${staticFiles.length} root files, ${publishedPosts.length} published blogs (${upcomingPosts.length} scheduled for upcoming 10:00 AM IST releases as of ${istNowFormatted} IST), sitemap.xml, rss.xml, llms.txt, .well-known, and static assets into dist/`
);
