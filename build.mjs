import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { allBlogPosts, scheduledPosts } from './content/all-posts.mjs';
import { projectCaseStudies } from './content/projects-data.mjs';
import {
  SITE_URL,
  escapeHtml,
  formatPublishTimeLabel,
  renderBlogCardMedia,
  renderBlogPostHtml,
} from './scripts/render-blog.mjs';
import { renderProjectCaseStudyHtml } from './scripts/render-project.mjs';
import { renderLandingPageHtml } from './scripts/render-landing.mjs';
import { generateAllResourcePdfs } from './scripts/generate-pdfs.mjs';
import { phase4ServicePages } from './content/phase4-services.mjs';
import { phase4CountryPages } from './content/phase4-countries.mjs';
import { phase4IndustryPages } from './content/phase4-industries.mjs';
import { phase4DecisionPages } from './content/phase4-decisions.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, 'dist');
generateAllResourcePdfs();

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

const DEFERRED_GTAG = `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}(function(){var c='denied';try{if(localStorage.getItem('mw_consent')==='granted')c='granted';}catch(e){}gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:c,wait_for_update:500});var d=false;function l(){if(d)return;d=true;var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=G-9732LMLE6S';document.head.appendChild(s);gtag('js',new Date());gtag('config','G-9732LMLE6S',{anonymize_ip:true});}['pointerdown','keydown','scroll','touchstart'].forEach(function(e){addEventListener(e,l,{once:true,passive:true});});addEventListener('load',function(){setTimeout(l,4500);},{once:true});})();</script>`;

const imagesDir = path.join(__dirname, 'src', 'assets', 'images');
const availableAvifs = new Set(
  fs.existsSync(imagesDir)
    ? fs.readdirSync(imagesDir).filter((f) => f.endsWith('.avif'))
    : []
);

function hasAllAvifs(srcset) {
  const refs = srcset
    .split(',')
    .map((part) => part.trim().split(/\s+/)[0])
    .filter((u) => /\.webp$/i.test(u));
  if (refs.length === 0) return false;
  return refs.every((ref) => {
    const avifFile = path.basename(ref).replace(/\.webp$/i, '.avif');
    return availableAvifs.has(avifFile);
  });
}

function injectAvifSources(html) {
  let out = html.replace(
    /<link rel="preload" as="image" type="image\/webp" imagesrcset="([^"]+)"([^>]*)>/g,
    (full, srcset, rest) => {
      if (!hasAllAvifs(srcset)) return full;
      const avifSrcset = srcset.replace(/\.webp(\b)/gi, '.avif$1');
      return `<link rel="preload" as="image" type="image/avif" imagesrcset="${avifSrcset}"${rest}>`;
    }
  );
  out = out.replace(
    /<source type="image\/webp" (srcset|data-srcset)="([^"]+)"([^>]*)>/g,
    (full, attr, srcset, rest) => {
      if (!hasAllAvifs(srcset)) return full;
      const avifSrcset = srcset.replace(/\.webp(\b)/gi, '.avif$1');
      return `<source type="image/avif" ${attr}="${avifSrcset}"${rest}>${full}`;
    }
  );
  return out;
}

function enhanceAccessibility(html, fileName = '') {
  if (/^google[a-z0-9]+\.html$/i.test(fileName)) return html;
  let out = html;
  if (!/class="skip-link"/i.test(out)) {
    out = out.replace(/<body>/i, '<body><a class="skip-link" href="#main">Skip to main content</a>');
  }
  out = out.replace(/<main(?![^>]*\bid=)/i, '<main id="main"');
  out = out.replace(
    /<aside class="calc-summary"([^>]*)><h3([^>]*)>([^<]+)<\/h3>/gi,
    '<aside class="calc-summary"$1><h2 class="kf-title">$3</h2>'
  );
  return out;
}

const SERVICE_OFFER_DEFAULTS = {
  'services.html': {
    name: 'Custom Shopify & WordPress Development Services',
    serviceType: 'Shopify and WordPress Development',
    lowPrice: '3000',
    highPrice: '25000',
    url: `${SITE_URL}/services`,
  },
  'agency-partner.html': {
    name: 'White-Label Shopify & WordPress Development for Agencies',
    serviceType: 'White-Label Shopify Development',
    lowPrice: '15000',
    highPrice: '25000',
    url: `${SITE_URL}/agency-partner`,
  },
  'figma-to-shopify.html': {
    name: 'Figma to Shopify Liquid Theme Conversion',
    serviceType: 'Figma to Shopify Conversion',
    lowPrice: '15000',
    highPrice: '25000',
    url: `${SITE_URL}/figma-to-shopify`,
  },
  'wordpress-developer-india.html': {
    name: 'WordPress & WooCommerce Store Development',
    serviceType: 'WordPress and WooCommerce Development',
    lowPrice: '15000',
    highPrice: '25000',
    url: `${SITE_URL}/wordpress-developer-india`,
  },
  'shopify-speed-optimization.html': {
    name: 'Shopify Speed Optimization Service',
    serviceType: 'Shopify Performance Optimization',
    lowPrice: '3000',
    highPrice: '5000',
    url: `${SITE_URL}/shopify-speed-optimization`,
  },
  'hire-shopify-developer-india.html': {
    name: 'Hire Freelance Shopify Developer from India',
    serviceType: 'Freelance Shopify Development',
    lowPrice: '15000',
    highPrice: '25000',
    url: `${SITE_URL}/hire-shopify-developer-india`,
  },
  'shopify-developer-kochi.html': {
    name: 'Freelance Shopify Developer in Kochi, Kerala',
    serviceType: 'Shopify Store Development',
    lowPrice: '15000',
    highPrice: '25000',
    url: `${SITE_URL}/shopify-developer-kochi`,
  },
  'shopify-developer-bangalore.html': {
    name: 'Freelance Shopify Developer for Bangalore Brands & Agencies',
    serviceType: 'Shopify Store Development',
    lowPrice: '15000',
    highPrice: '25000',
    url: `${SITE_URL}/shopify-developer-bangalore`,
  },
  'shopify-developer-mumbai.html': {
    name: 'Freelance Shopify Developer for Mumbai Brands & Agencies',
    serviceType: 'Shopify Store Development',
    lowPrice: '15000',
    highPrice: '25000',
    url: `${SITE_URL}/shopify-developer-mumbai`,
  },
  'shopify-developer-delhi.html': {
    name: 'Freelance Shopify Developer for Delhi NCR D2C Brands',
    serviceType: 'Shopify Store Development',
    lowPrice: '15000',
    highPrice: '25000',
    url: `${SITE_URL}/shopify-developer-delhi`,
  },
};

const SOCIAL_PROFILES = [
  'https://www.linkedin.com/in/jishnu-k-myworkshop/',
  'https://www.instagram.com/myworkshopweb/',
  'https://www.facebook.com/myworkshopweb',
];

const FOOTER_SOCIALS_HTML = `<div class="footer-socials" aria-label="Social media">` +
  `<a href="https://www.linkedin.com/in/jishnu-k-myworkshop/" target="_blank" rel="noopener" aria-label="LinkedIn" title="LinkedIn"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg></a>` +
  `<a href="https://www.instagram.com/myworkshopweb/" target="_blank" rel="noopener" aria-label="Instagram" title="Instagram"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg></a>` +
  `<a href="https://www.facebook.com/myworkshopweb" target="_blank" rel="noopener" aria-label="Facebook" title="Facebook"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z"/></svg></a>` +
  `</div>`;

function mergeSameAs(existing) {
  const list = Array.isArray(existing) ? existing : existing ? [existing] : [];
  return [...new Set([...list, ...SOCIAL_PROFILES])];
}

function enrichStructuredData(html, fileName = '') {
  let hasServiceOffer = false;
  let enriched = html.replace(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
    (full, rawJson) => {
      try {
        const data = JSON.parse(rawJson);
        const nodes = Array.isArray(data['@graph']) ? data['@graph'] : [data];
        for (const node of nodes) {
          const types = Array.isArray(node['@type']) ? node['@type'] : [node['@type']];
          if (types.includes('ProfessionalService') || types.includes('Organization')) {
            if (!node.logo) {
              node.logo = {
                '@type': 'ImageObject',
                url: `${SITE_URL}/src/assets/images/logo-mw.png`,
                width: 246,
                height: 128,
              };
            }
            if (!node.image) {
              node.image = `${SITE_URL}/src/assets/images/og-myworkshop-1200x630.jpg`;
            }
            node.sameAs = mergeSameAs(node.sameAs);
          }
          if (types.includes('Person')) {
            if (!node.url) {
              node.url = `${SITE_URL}/about`;
            }
            if (!node.image) {
              node.image = `${SITE_URL}/src/assets/images/logo-mw.png`;
            }
            node.sameAs = mergeSameAs(node.sameAs);
          }
          if (types.includes('Service')) {
            hasServiceOffer = true;
            if (!node.offers && SERVICE_OFFER_DEFAULTS[fileName]) {
              const cfg = SERVICE_OFFER_DEFAULTS[fileName];
              node.offers = {
                '@type': 'AggregateOffer',
                priceCurrency: 'INR',
                lowPrice: cfg.lowPrice,
                highPrice: cfg.highPrice,
                availability: 'https://schema.org/InStock',
                url: cfg.url,
              };
            }
          }
        }
        if (
          !hasServiceOffer &&
          SERVICE_OFFER_DEFAULTS[fileName] &&
          Array.isArray(data['@graph'])
        ) {
          const cfg = SERVICE_OFFER_DEFAULTS[fileName];
          data['@graph'].push({
            '@type': 'Service',
            '@id': `${cfg.url}#service`,
            name: cfg.name,
            serviceType: cfg.serviceType,
            provider: { '@id': `${SITE_URL}/#biz` },
            areaServed: 'Worldwide',
            offers: {
              '@type': 'AggregateOffer',
              priceCurrency: 'INR',
              lowPrice: cfg.lowPrice,
              highPrice: cfg.highPrice,
              availability: 'https://schema.org/InStock',
              url: cfg.url,
            },
          });
          hasServiceOffer = true;
        }
        return `<script type="application/ld+json">${JSON.stringify(data).replace(/<\/script>/gi, '<\\/script>')}</script>`;
      } catch {
        return full;
      }
    }
  );
  return enriched;
}

function normalizeCleanUrls(html, fileName = '') {
  if (/^google[a-z0-9]+\.html$/i.test(fileName) || fileName === 'admin.html') return html;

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
    .replace(/src="(?:\/)?site\.js\?v=\d+"/g, 'src="/site.js?v=13"')
    .replace(/(src|srcset)="src\/assets\//g, '$1="/src/assets/');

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
  if (fileName === 'index.html') {
    headInject.push(
      '<!-- Search Console verified via /googleb3c12b95bad956ed.html | [FILL: Google Search Console meta tag if preferred] <meta name="google-site-verification" content=""> | [FILL: Bing Webmaster] <meta name="msvalidate.01" content=""> -->'
    );
  }
  if (fileName !== '404.html' && !out.includes('G-9732LMLE6S')) {
    headInject.push(DEFERRED_GTAG);
  }
  if (headInject.length > 0 && /<\/head>/i.test(out)) {
    out = out.replace(/<\/head>/i, `${headInject.join('')}</head>`);
  }

  if (/<\/footer>/i.test(out)) {
    out = out.replace(/<footer>[\s\S]*?<\/footer>/i, (footerHtml) => {
      let f = footerHtml;
      if (!f.includes('class="footer-socials"')) {
        f = f.replace(/<a href="https:\/\/www\.linkedin\.com\/in\/jishnu-k-myworkshop\/"[^>]*>LinkedIn<\/a>/i, '');
        if (f.includes('<span id="y"></span>')) {
          f = f.replace('<span id="y"></span>', `<span id="y"></span>${FOOTER_SOCIALS_HTML}`);
        } else {
          f = f.replace(/<\/div><\/div><\/footer>/i, `${FOOTER_SOCIALS_HTML}</div></div></footer>`);
        }
      }
      if (!f.includes('href="/how-i-work"')) {
        f = f.replace(
          /<a href="\/blogs">Blogs<\/a>/i,
          '<a href="/blogs">Blogs</a><a href="/how-i-work">How I Work</a><a href="/resources">Resources</a><a href="/faq">FAQ</a><a href="/glossary">Glossary</a><a href="/testimonials">Testimonials</a>'
        );
      }
      if (!f.includes('data-consent-open')) {
        f = f.replace(
          /<\/div><\/div><\/footer>/i,
          '<a href="/privacy-policy">Privacy Policy</a><a href="/terms">Project Terms</a><a href="/sitemap">HTML Sitemap</a><a href="/admin" rel="nofollow">Admin Studio</a><button type="button" class="footer-consent-btn" data-consent-open>Cookie Settings</button></div></div></footer>'
        );
      }
      return f;
    });
  }

  if (fileName !== 'admin.html' && !out.includes('/cms-runtime.js') && /<\/body>/i.test(out)) {
    out = out.replace(/<\/body>/i, '<script type="module" src="/cms-runtime.js?v=1"></script></body>');
  }

  out = injectAvifSources(out);
  out = enhanceAccessibility(out, fileName);
  out = enrichStructuredData(out, fileName);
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
    file === 'admin.css' ||
    file === 'admin.js' ||
    file === 'cms-firebase.js' ||
    file === 'cms-runtime.js' ||
    file === 'firebase-applet-config.json' ||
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

const sitemapBlogsHtml = publishedPosts
  .map(
    (post) =>
      `<li><a href="/${escapeHtml(cleanSlug(post.slug))}">${escapeHtml(post.h1)}</a> <span class="muted">(${escapeHtml(post.displayDate)})</span></li>`
  )
  .join('');

for (const file of staticFiles) {
  const srcPath = path.join(__dirname, file);
  const destPath = path.join(outDir, file);
  if (file.endsWith('.html')) {
    if (file === 'admin.html') {
      fs.copyFileSync(srcPath, destPath);
      continue;
    }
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
    if (file === 'sitemap.html') {
      html = html.replace(
        /<!-- SITEMAP_BLOGS_START -->[\s\S]*?<!-- SITEMAP_BLOGS_END -->/,
        `<!-- SITEMAP_BLOGS_START -->${sitemapBlogsHtml}<!-- SITEMAP_BLOGS_END -->`
      );
    }
    const inlined = normalizeCleanUrls(
      html.replace('<link rel="stylesheet" href="style.css">', inlineStyleTag),
      file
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
      html.replace('<link rel="stylesheet" href="style.css">', inlineStyleTag),
      post.slug
    );
    fs.writeFileSync(destPath, inlined, 'utf8');
  } else {
    const related = publishedPosts
      .filter((other) => other.slug !== post.slug)
      .slice(0, 3);
    const renderedHtml = normalizeCleanUrls(
      renderBlogPostHtml(post, related, inlineStyleTag),
      post.slug
    );
    fs.writeFileSync(destPath, renderedHtml, 'utf8');
  }
}

const projectsOutDir = path.join(outDir, 'projects');
fs.mkdirSync(projectsOutDir, { recursive: true });
for (const project of projectCaseStudies) {
  const destPath = path.join(projectsOutDir, `${project.slug}.html`);
  const renderedHtml = normalizeCleanUrls(
    renderProjectCaseStudyHtml(project, projectCaseStudies, inlineStyleTag),
    `projects/${project.slug}.html`
  );
  fs.writeFileSync(destPath, renderedHtml, 'utf8');
}

const phase4ModularPages = [
  ...phase4ServicePages.map((p) => ({ page: p, sourceFile: 'content/phase4-services.mjs' })),
  ...phase4CountryPages.map((p) => ({ page: p, sourceFile: 'content/phase4-countries.mjs' })),
  ...phase4IndustryPages.map((p) => ({ page: p, sourceFile: 'content/phase4-industries.mjs' })),
  ...phase4DecisionPages.map((p) => ({ page: p, sourceFile: 'content/phase4-decisions.mjs' })),
];

for (const { page } of phase4ModularPages) {
  const fileName = `${page.slug}.html`;
  const destPath = path.join(outDir, fileName);
  const renderedHtml = normalizeCleanUrls(
    renderLandingPageHtml(page, inlineStyleTag),
    fileName
  );
  fs.writeFileSync(destPath, renderedHtml, 'utf8');
}

const coreSitemapPages = [
  { url: `${SITE_URL}/`, file: 'index.html', dynamicWithBlogs: true },
  { url: `${SITE_URL}/about`, file: 'about.html' },
  { url: `${SITE_URL}/how-i-work`, file: 'how-i-work.html' },
  { url: `${SITE_URL}/services`, file: 'services.html' },
  { url: `${SITE_URL}/pricing`, file: 'pricing.html' },
  { url: `${SITE_URL}/agency-partner`, file: 'agency-partner.html' },
  { url: `${SITE_URL}/figma-to-shopify`, file: 'figma-to-shopify.html' },
  { url: `${SITE_URL}/wordpress-developer-india`, file: 'wordpress-developer-india.html' },
  { url: `${SITE_URL}/shopify-speed-optimization`, file: 'shopify-speed-optimization.html' },
  { url: `${SITE_URL}/hire-shopify-developer-india`, file: 'hire-shopify-developer-india.html' },
  { url: `${SITE_URL}/shopify-vs-woocommerce-india`, file: 'shopify-vs-woocommerce-india.html' },
  ...phase4ModularPages.map(({ page, sourceFile }) => ({
    url: `${SITE_URL}/${page.slug}`,
    file: sourceFile,
  })),
  { url: `${SITE_URL}/resources`, file: 'resources.html' },
  { url: `${SITE_URL}/project-brief-builder`, file: 'project-brief-builder.html' },
  { url: `${SITE_URL}/freelancer-vs-agency-calculator`, file: 'freelancer-vs-agency-calculator.html' },
  { url: `${SITE_URL}/glossary`, file: 'glossary.html' },
  { url: `${SITE_URL}/faq`, file: 'faq.html' },
  { url: `${SITE_URL}/shopify-cost-calculator`, file: 'shopify-cost-calculator.html' },
  { url: `${SITE_URL}/cod-rto-profit-calculator`, file: 'cod-rto-profit-calculator.html' },
  { url: `${SITE_URL}/shopify-developer-kochi`, file: 'shopify-developer-kochi.html' },
  { url: `${SITE_URL}/shopify-developer-bangalore`, file: 'shopify-developer-bangalore.html' },
  { url: `${SITE_URL}/shopify-developer-mumbai`, file: 'shopify-developer-mumbai.html' },
  { url: `${SITE_URL}/shopify-developer-delhi`, file: 'shopify-developer-delhi.html' },
  { url: `${SITE_URL}/projects`, file: 'projects.html' },
  ...projectCaseStudies.map((p) => ({
    url: `${SITE_URL}/projects/${p.slug}`,
    file: 'content/projects-data.mjs',
  })),
  { url: `${SITE_URL}/testimonials`, file: 'testimonials.html' },
  { url: `${SITE_URL}/contact`, file: 'contact.html' },
  { url: `${SITE_URL}/blogs`, file: 'blogs.html', dynamicWithBlogs: true },
  { url: `${SITE_URL}/privacy-policy`, file: 'privacy-policy.html' },
  { url: `${SITE_URL}/terms`, file: 'terms.html' },
  { url: `${SITE_URL}/sitemap`, file: 'sitemap.html', dynamicWithBlogs: true },
];

const formatIstDate = (ms) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date(ms));

const latestPostDate = publishedPosts[0]?.publishDate || formatIstDate(nowMs);

function getRealLastmod(entry) {
  const srcFile = path.join(__dirname, entry.file);
  let mtimeDate = formatIstDate(nowMs);
  if (fs.existsSync(srcFile)) {
    mtimeDate = formatIstDate(fs.statSync(srcFile).mtimeMs);
  }
  if (entry.dynamicWithBlogs && latestPostDate > mtimeDate) {
    return latestPostDate;
  }
  return mtimeDate;
}

const sitemapEntries = [
  ...coreSitemapPages.map(
    (entry) =>
      `  <url>\n    <loc>${escapeXml(entry.url)}</loc>\n    <lastmod>${escapeXml(getRealLastmod(entry))}</lastmod>\n  </url>`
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
  - Direct client builds (design + development): Sarvam Sari (sarvamsari.com), Sozni Store (soznistore.com), Tenzy Club (tenzy.club), The Pret Co (thepretco.com).
  - White-label agency builds: Unmaya Beauty (unmayabeauty.com), Trekkamp (trekkamp.com), Artpetika (artpetika.com), Smile Bridge (staging phase).
- **Contact**: Email jishnuk100@gmail.com | WhatsApp & Phone +91 77367 34778 | LinkedIn https://www.linkedin.com/in/jishnu-k-myworkshop/ | Instagram https://www.instagram.com/myworkshopweb/ | Facebook https://www.facebook.com/myworkshopweb

## Core Pages & Free Tools

- [Home](${SITE_URL}/): Overview of freelance Shopify and WordPress development, pricing (₹15,000–₹25,000 / about US$180–$300), portfolio, and white-label agency partnerships.
- [White-Label Agency Partner](${SITE_URL}/agency-partner): NDA-protected white-label Shopify and WordPress development for agencies worldwide, including client-call participation, handover process, and pricing.
- [Services](${SITE_URL}/services): Custom Shopify Liquid themes, Figma to Shopify, WordPress and WooCommerce sites, speed fixes, bug fixes, landing pages, and monthly maintenance.
- [Pricing](${SITE_URL}/pricing): Transparent pricing table covering ₹15,000–₹25,000 (about US$180–$300) stores, ₹3,000–₹5,000 speed optimization, ₹3,000–₹8,000 fixes/landing pages, and ₹5,000/month maintenance.
- [Figma to Shopify Conversion](${SITE_URL}/figma-to-shopify): Converting Figma designs into clean, editable Shopify OS 2.0 Liquid themes for agencies and brands.
- [WordPress & WooCommerce Developer](${SITE_URL}/wordpress-developer-india): Custom WordPress business websites and WooCommerce stores for small businesses and agencies.
- [Shopify Speed Optimization](${SITE_URL}/shopify-speed-optimization): Script cleanup, image and font tuning, and Liquid performance improvements for ₹3,000–₹5,000 (about US$36–$60).
- [Hire a Shopify Developer from India](${SITE_URL}/hire-shopify-developer-india): Global guide for US, UK, Europe, UAE, and Australia agencies and founders hiring a solo freelance Shopify developer from India.
- [Projects & Case Studies](${SITE_URL}/projects): Direct and white-label portfolio index with dedicated case studies at /projects/unmaya-beauty, /projects/sarvam-sari, /projects/the-pret-co, /projects/sozni-store, /projects/tenzy-club, /projects/trekkamp, /projects/artpetika, and /projects/smile-bridge.
- [About Jishnu](${SITE_URL}/about): Background, solo freelancer story, timeline, tools, values, and LinkedIn profile.
- [How I Work](${SITE_URL}/how-i-work): Communication cadence, global time-zone overlap, tools, written handover checklist, and sample project brief.
- [Testimonials & Verification](${SITE_URL}/testimonials): Client verification page linking to live stores and LinkedIn recommendations (zero fabricated reviews).
- [Contact](${SITE_URL}/contact): Direct email/WhatsApp quote form, phone call options, reply times (10 minutes to 5 hours), and global time-zone overlap table.
- [Privacy Policy](${SITE_URL}/privacy-policy): Plain-English privacy and analytics consent policy (flagged for lawyer review).
- [Terms & Project Terms](${SITE_URL}/terms): Scope, 50/50 payment milestones, 2–3 revisions, ownership, NDA confidentiality, and refunds (flagged for lawyer review).
- [Shopify vs WooCommerce Comparison](${SITE_URL}/shopify-vs-woocommerce-india): Side-by-side comparison of Shopify and WooCommerce costs, maintenance, and workflows.
- [Shopify Store Cost Calculator](${SITE_URL}/shopify-cost-calculator): Interactive estimator showing build scope options from ₹15,000 (about US$180) to ₹25,000 (about US$300).
- [COD vs Prepaid RTO Profit Calculator](${SITE_URL}/cod-rto-profit-calculator): Interactive calculator to model return-to-origin costs and prepaid incentive scenarios with your own numbers.
- [Project-Brief Builder](${SITE_URL}/project-brief-builder): Interactive 2-minute brief generator that opens directly in email or WhatsApp.
- [Freelancer vs Agency Cost Calculator](${SITE_URL}/freelancer-vs-agency-calculator): Compare any received agency quote and retainer against My WorkShop fixed builds over 12 months.
- [Free Resources & PDF Checklists](${SITE_URL}/resources): Four instant no-gate PDF downloads (Shopify launch, Figma handoff, agency brief template, pre-launch QA).
- [E-Commerce Glossary](${SITE_URL}/glossary): Plain-English definitions of Liquid, Online Store 2.0, white-label development, Figma to Shopify, COD, RTO, and WooCommerce.
- [Central FAQ Hub](${SITE_URL}/faq): Grouped answers covering pricing, 50/50 payments, timelines, NDAs, migrations, and global time zones.
- [HTML Sitemap](${SITE_URL}/sitemap): Human-readable directory of every page, service, calculator, city page, and published guide on My WorkShop.

## Additional Services, Industries, Countries & Comparisons

${phase4ModularPages.map(({ page }) => `- [${page.h1}](${SITE_URL}/${page.slug}): ${page.metaDescription}`).join('\n')}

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

const builtInImages = fs.existsSync(imagesDir)
  ? fs
      .readdirSync(imagesDir)
      .filter((f) => /\.(webp|jpg|jpeg|png)$/i.test(f) && !/-(480|768|960|1200)\./i.test(f))
      .sort()
      .map((f) => `/src/assets/images/${f}`)
  : [];

const cmsManifest = {
  pages: [
    ...coreSitemapPages.map((entry) => {
      const p = entry.url.replace(SITE_URL, '') || '/';
      const labelName =
        p === '/'
          ? 'Home'
          : p
              .replace(/^\//, '')
              .replace(/\//g, ' / ')
              .replace(/-/g, ' ')
              .replace(/\b\w/g, (c) => c.toUpperCase());
      return { path: p, label: `${labelName} (${p})` };
    }),
    ...publishedPosts.map((post) => {
      const p = `/${cleanSlug(post.slug)}`;
      return { path: p, label: `Blog: ${post.h1.slice(0, 48)} (${p})` };
    }),
  ],
  images: builtInImages,
};
fs.writeFileSync(path.join(outDir, 'cms-manifest.json'), JSON.stringify(cmsManifest, null, 2), 'utf8');

const istNowFormatted = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  dateStyle: 'medium',
  timeStyle: 'short',
}).format(new Date(nowMs));

console.log(
  `Built ${staticFiles.length} root files, ${publishedPosts.length} published blogs (${upcomingPosts.length} scheduled for upcoming 10:00 AM IST releases as of ${istNowFormatted} IST), sitemap.xml, rss.xml, llms.txt, .well-known, and static assets into dist/`
);
