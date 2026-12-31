export const SITE_URL = 'https://my-work-shop.vercel.app';
export const WHATSAPP_NUMBER = '917736734778';
const OG_IMAGE_URL = `${SITE_URL}/src/assets/images/og-myworkshop-1200x630.jpg`;

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function formatPublishTimeLabel(post) {
  const iso = String(post?.publishAt || `${post?.publishDate || '2026-12-12'}T10:00:00+05:30`);
  const match = iso.match(/T(\d{2}):(\d{2})/);
  if (!match) return '10:00 AM IST';
  const hh = Number(match[1]);
  const mm = match[2];
  const suffix = hh >= 12 ? 'PM' : 'AM';
  const h12 = hh % 12 || 12;
  return `${h12}:${mm} ${suffix} IST`;
}

export function renderParagraphs(paragraphs) {
  return (paragraphs || []).map((p) => `<p>${p}</p>`).join('');
}

export function renderBullets(items) {
  if (!items || items.length === 0) return '';
  return `<ul class="ck">${items.map((item) => `<li>${item}</li>`).join('')}</ul>`;
}

export function renderTable(table) {
  if (!table || !table.headers || !table.rows) return '';
  const head = table.headers.map((h) => `<th scope="col">${escapeHtml(h)}</th>`).join('');
  const body = table.rows
    .map(
      (row) =>
        `<tr>${row.map((cell, idx) => (idx === 0 ? `<td><b>${escapeHtml(cell)}</b></td>` : `<td>${escapeHtml(cell)}</td>`)).join('')}</tr>`
    )
    .join('');
  return `<div class="tbl-wrap"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}

export function renderMidCta(cta, post) {
  const isAgency =
    String(post?.category || '').toLowerCase().includes('agency') ||
    String(post?.slug || '').toLowerCase().includes('agency') ||
    String(post?.slug || '').toLowerCase().includes('white-label');
  const waText = encodeURIComponent(
    cta?.whatsappText ||
      (isAgency
        ? 'Hi Jishnu, I run an agency and would like to share a project brief.'
        : 'Hi Jishnu, I read your guide on My WorkShop and would like a free quote.')
  );
  const heading = escapeHtml(
    cta?.heading ||
      (isAgency
        ? 'Need a reliable white-label Shopify or WordPress developer?'
        : 'Want a fixed quote for your Shopify or WordPress project?')
  );
  const body = escapeHtml(
    cta?.body ||
      'Ready-to-order Shopify and WordPress builds cost ₹15,000 (about US$180) to ₹25,000 (about US$300), never above ₹25,000, and typically launch in about 7 days. You work directly with Jishnu from kickoff to handover.'
  );
  const primaryHref = isAgency ? '/agency-partner' : '/contact';
  const primaryText = escapeHtml(
    cta?.buttonText || (isAgency ? 'Send me your project brief' : 'Get a free quote')
  );
  return `<aside class="cta-mid" aria-label="Contact Jishnu"><h3>${heading}</h3><p>${body}</p><div class="cta"><a class="btn" href="${primaryHref}">${primaryText}</a><a class="btn ghost" href="mailto:jishnuk100@gmail.com?subject=${encodeURIComponent(post?.h1 || 'Project Enquiry')}">Email Jishnu</a><a class="btn ghost" href="https://wa.me/${WHATSAPP_NUMBER}?text=${waText}" target="_blank" rel="noopener">WhatsApp</a></div></aside>`;
}

export function getBlogImage(post) {
  const cat = String(post?.category || '').toLowerCase();
  const slug = String(post?.slug || '').toLowerCase();

  if (slug.includes('7-days') || cat.includes('checklist') || cat.includes('compliance') || cat.includes('hiring')) {
    return {
      base: 'section-shopify-7-day-launch-plan',
      width: 840,
      height: 630,
      alt: `${post.h1} — 7-day Shopify store planning and launch checklist workspace`,
      caption: 'Structured store planning, setup, and launch checklist',
    };
  }
  if (cat.includes('pricing') || slug.includes('cost')) {
    return {
      base: 'section-shopify-pricing-breakdown',
      width: 840,
      height: 630,
      alt: `${post.h1} — fixed Shopify store pricing breakdown in INR and USD`,
      caption: 'Clear ₹15,000–₹25,000 (about US$180–$300) fixed build pricing',
    };
  }
  if (cat.includes('agency') || slug.includes('white-label')) {
    return {
      base: 'hero-white-label-shopify-engineering',
      width: 840,
      height: 469,
      alt: `${post.h1} — white-label Shopify and WordPress delivery workflow for agencies`,
      caption: 'NDA-ready white-label Shopify & WordPress delivery for agencies',
    };
  }
  if (cat.includes('custom') || cat.includes('theme') || slug.includes('figma')) {
    return {
      base: 'hero-shopify-liquid-architecture',
      width: 840,
      height: 469,
      alt: `${post.h1} — custom Shopify Online Store 2.0 Liquid theme development`,
      caption: 'Clean Shopify Online Store 2.0 Liquid sections built for easy editing',
    };
  }
  if (cat.includes('local') || cat.includes('remote') || cat.includes('pan-india') || slug.includes('kochi') || slug.includes('cities')) {
    return {
      base: 'section-kochi-kerala-shopify-desk',
      width: 840,
      height: 630,
      alt: `${post.h1} — remote freelance Shopify developer workspace in Kochi, Kerala`,
      caption: 'Solo freelance developer in Kochi working remotely worldwide',
    };
  }
  if (cat.includes('retention') || cat.includes('post-launch') || slug.includes('whatsapp') || slug.includes('maintenance')) {
    return {
      base: 'section-direct-developer-consultation',
      width: 840,
      height: 630,
      alt: `${post.h1} — customer support workflows and post-launch store care`,
      caption: 'Direct communication and practical post-launch store support',
    };
  }
  if (cat.includes('d2c') || cat.includes('niche') || cat.includes('migration')) {
    return {
      base: 'section-shopify-d2c-showcase',
      width: 840,
      height: 630,
      alt: `${post.h1} — mobile-first Shopify storefront on desktop and mobile`,
      caption: 'Mobile-first Shopify storefronts designed for clear shopping journeys',
    };
  }
  if (cat.includes('payment') || cat.includes('performance') || cat.includes('speed') || cat.includes('conversion') || cat.includes('analytics') || cat.includes('indian')) {
    return {
      base: 'hero-shopify-developer-workspace',
      width: 840,
      height: 469,
      alt: `${post.h1} — Shopify checkout, mobile performance, and analytics setup`,
      caption: 'Clean checkout setup, fast pages, and accurate analytics tracking',
    };
  }
  return {
    base: 'section-wordpress-woocommerce-studio',
    width: 840,
    height: 630,
    alt: `${post.h1} — Shopify and WordPress web development guide by Jishnu`,
    caption: 'Practical Shopify, WordPress, and agency guides by Jishnu',
  };
}

export function renderBlogCardMedia(post) {
  if (post?.thumbnail?.url) {
    const alt = escapeHtml(post.thumbnail.alt || post.h1);
    return `<div class="card-media"><img src="${escapeHtml(post.thumbnail.url)}" alt="${alt}" width="800" height="600" loading="lazy" decoding="async" referrerpolicy="no-referrer"></div>`;
  }
  const img = getBlogImage(post);
  const alt = escapeHtml(img.alt);
  return `<div class="card-media"><picture><source type="image/webp" srcset="src/assets/images/${img.base}_480.webp 480w, src/assets/images/${img.base}_840.webp 840w" sizes="(max-width:860px) 100vw, 360px"><img src="src/assets/images/${img.base}.jpg" alt="${alt}" width="${img.width}" height="${img.height}" loading="lazy" decoding="async" referrerpolicy="no-referrer"></picture></div>`;
}

export function renderPostCover(post) {
  if (post?.heroImage?.url) {
    const alt = escapeHtml(post.heroImage.alt || post.h1);
    const cap = escapeHtml(post.heroImage.caption || '');
    return `<figure class="sec-media wide post-cover"><img src="${escapeHtml(post.heroImage.url)}" alt="${alt}" width="1200" height="630" fetchpriority="high" decoding="async" referrerpolicy="no-referrer">${cap ? `<figcaption class="sec-cap">${cap}</figcaption>` : ''}</figure>`;
  }
  const img = getBlogImage(post);
  const alt = escapeHtml(img.alt);
  const cap = escapeHtml(img.caption);
  return `<figure class="sec-media wide post-cover"><picture><source type="image/webp" srcset="/src/assets/images/${img.base}_480.webp 480w, /src/assets/images/${img.base}_840.webp 840w" sizes="(max-width:860px) 100vw, 780px"><img src="/src/assets/images/${img.base}.jpg" alt="${alt}" width="${img.width}" height="${img.height}" fetchpriority="high" decoding="async" referrerpolicy="no-referrer"></picture><figcaption class="sec-cap">${cap}</figcaption></figure>`;
}

export function renderBlogPostHtml(post, relatedPosts = [], styleTag = '<link rel="stylesheet" href="style.css">') {
  const cleanSlug = String(post.slug || '').replace(/\.html$/i, '');
  const canonicalUrl = `${SITE_URL}/${cleanSlug}`;
  const fullTitle = post.metaTitle.includes('My WorkShop')
    ? post.metaTitle
    : `${post.metaTitle} | My WorkShop`;
  const publishIso = post.publishAt || `${post.publishDate}T10:00:00+05:30`;
  const modifiedIso = post.updatedAt || publishIso;
  const timeLabel = formatPublishTimeLabel(post);
  const updatedDisplay = post.updatedDisplay || post.displayDate;
  const isAgency =
    String(post?.category || '').toLowerCase().includes('agency') ||
    String(post?.slug || '').toLowerCase().includes('agency') ||
    String(post?.slug || '').toLowerCase().includes('white-label');
  const waEndText = encodeURIComponent(
    post.endCtaText ||
      (isAgency
        ? `Hi Jishnu, I read "${post.h1}" and would like to share a white-label project brief.`
        : `Hi Jishnu, I read "${post.h1}" and would like a free quote for my store.`)
  );

  const schemaGraph = [
    {
      '@type': 'ProfessionalService',
      '@id': `${SITE_URL}/#biz`,
      name: 'My WorkShop',
      url: `${SITE_URL}/`,
      telephone: '+917736734778',
      email: 'jishnuk100@gmail.com',
      founder: { '@id': `${SITE_URL}/#me` },
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Kochi',
        addressRegion: 'Kerala',
        addressCountry: 'IN',
      },
      areaServed: [
        'India',
        'United States',
        'United Kingdom',
        'Europe',
        'United Arab Emirates',
        'Australia',
        'Worldwide',
      ],
      priceRange: '₹15,000-₹25,000',
      description:
        'Solo freelance Shopify and WordPress development studio in Kochi, Kerala, India, building ready-to-order stores for ₹15,000 (about US$180) to ₹25,000 (about US$300) for founders and white-label agencies worldwide.',
    },
    {
      '@type': 'Person',
      '@id': `${SITE_URL}/#me`,
      name: 'Jishnu',
      jobTitle: 'Freelance Shopify and WordPress Developer',
      worksFor: { '@id': `${SITE_URL}/#biz` },
      sameAs: ['https://www.linkedin.com/in/jishnu-k-myworkshop/'],
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Blogs', item: `${SITE_URL}/blogs` },
        { '@type': 'ListItem', position: 3, name: post.h1, item: canonicalUrl },
      ],
    },
    {
      '@type': post.useArticleSchema ? 'Article' : 'BlogPosting',
      headline: post.h1,
      description: post.metaDescription,
      image: post?.heroImage?.url ? `${SITE_URL}${post.heroImage.url}` : OG_IMAGE_URL,
      keywords: (post.keywords || []).join(', '),
      inLanguage: 'en',
      author: { '@id': `${SITE_URL}/#me` },
      publisher: { '@id': `${SITE_URL}/#biz` },
      datePublished: publishIso,
      dateModified: modifiedIso,
      mainEntityOfPage: canonicalUrl,
      articleSection: post.category || 'Shopify Development',
    },
    {
      '@type': 'FAQPage',
      mainEntity: (post.faqs || []).map((faq) => ({
        '@type': 'Question',
        name: faq.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.a,
        },
      })),
    },
  ];

  if (post.howToSteps && post.howToSteps.length > 0) {
    schemaGraph.push({
      '@type': 'HowTo',
      name: post.h1,
      description: post.quickAnswer,
      step: post.howToSteps.map((step, i) => ({
        '@type': 'HowToStep',
        position: i + 1,
        name: step.name,
        text: step.text,
      })),
    });
  }

  const schemaJson = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': schemaGraph,
  }).replace(/<\/script>/gi, '<\\/script>');

  const sections = post.sections || [];
  const midIndex = Math.max(1, Math.floor(sections.length / 2));

  const sectionsHtml = sections
    .map((sec, idx) => {
      const figureHtml = sec.image?.url
        ? `<figure class="sec-media wide" style="margin:20px 0 24px"><img src="${escapeHtml(sec.image.url)}" alt="${escapeHtml(sec.image.alt || sec.heading)}" width="1200" height="675" loading="lazy" decoding="async" referrerpolicy="no-referrer">${sec.image.caption ? `<figcaption class="sec-cap">${escapeHtml(sec.image.caption)}</figcaption>` : ''}</figure>`
        : '';
      const orderedListHtml =
        sec.orderedSteps && sec.orderedSteps.length > 0
          ? `<ol class="ck" style="list-style:decimal;padding-left:22px">${sec.orderedSteps.map((step) => `<li style="padding:5px 0">${step}</li>`).join('')}</ol>`
          : '';
      const chunk = [
        `<h2>${escapeHtml(sec.heading)}</h2>`,
        renderParagraphs(sec.paragraphs),
        orderedListHtml,
        renderBullets(sec.bullets),
        renderTable(sec.table),
        figureHtml,
      ].join('');
      return !post.singleSoftCta && idx === midIndex - 1 ? `${chunk}${renderMidCta(post.midCta, post)}` : chunk;
    })
    .join('');

  const takeawaysHtml =
    post.takeaways && post.takeaways.length > 0
      ? `<div class="takeaways"><h2>Key takeaways</h2>${renderBullets(post.takeaways)}</div>`
      : '';

  const faqsHtml =
    post.faqs && post.faqs.length > 0
      ? `<h2>Frequently asked questions</h2>${post.faqs
          .map(
            (faq) =>
              `<details><summary>${escapeHtml(faq.q)}</summary><p>${escapeHtml(faq.a)}</p></details>`
          )
          .join('')}`
      : '';

  const relatedHtml =
    relatedPosts.length > 0
      ? `<section class="alt"><div class="w"><h2>More Shopify, WordPress &amp; agency guides</h2><div class="cards">${relatedPosts
          .map(
            (rel) =>
              `<article>${renderBlogCardMedia(rel)}<p class="muted" style="font-size:13px;margin-bottom:4px">${escapeHtml(rel.displayDate)} · ${escapeHtml(formatPublishTimeLabel(rel))}</p><h3>${escapeHtml(rel.h1)}</h3><p>${escapeHtml(rel.metaDescription)}</p><a class="l" href="/${escapeHtml(String(rel.slug || '').replace(/\.html$/i, ''))}">${escapeHtml(rel.ctaLabel || 'Read full guide')}</a></article>`
          )
          .join('')}</div></div></section>`
      : '';

  const authorBioHtml = post.customAuthorBox
    ? `<aside class="author-box" aria-label="About the author"><div class="author-mark" aria-hidden="true">J</div><div><h3>${escapeHtml(post.customAuthorBox.heading)}</h3><p>${escapeHtml(post.customAuthorBox.bio)}</p><div class="author-links"><a href="/about">About Jishnu</a><a href="/projects">View projects</a><a href="/pricing">Pricing</a><a href="/agency-partner">Agency Partner</a><a href="https://www.linkedin.com/in/jishnu-k-myworkshop/" target="_blank" rel="noopener">LinkedIn ↗</a><a href="https://www.instagram.com/myworkshopweb/" target="_blank" rel="noopener">Instagram ↗</a><a href="https://www.facebook.com/myworkshopweb" target="_blank" rel="noopener">Facebook ↗</a></div></div></aside>`
    : `<aside class="author-box" aria-label="About the author"><div class="author-mark" aria-hidden="true">J</div><div><h3>Written by Jishnu — Founder, My WorkShop</h3><p>Solo full-time freelance Shopify and WordPress developer based in Kochi, Kerala, India, working remotely with founders and digital agencies worldwide. Ready-to-order stores cost ₹15,000 (about US$180) to ₹25,000 (about US$300) and typically launch in about 7 days. Completed projects include Unmaya Beauty, Sarvam Sari, Sozni Store, Tenzy Club, The Pret Co, Trekkamp, and Artpetika.</p><div class="author-links"><a href="/about">About Jishnu</a><a href="/projects">View projects</a><a href="/pricing">Pricing</a><a href="/agency-partner">Agency Partner</a><a href="https://www.linkedin.com/in/jishnu-k-myworkshop/" target="_blank" rel="noopener">LinkedIn ↗</a><a href="https://www.instagram.com/myworkshopweb/" target="_blank" rel="noopener">Instagram ↗</a><a href="https://www.facebook.com/myworkshopweb" target="_blank" rel="noopener">Facebook ↗</a></div></div></aside>`;

  const ogImageUrl = post?.heroImage?.url ? `${SITE_URL}${post.heroImage.url}` : OG_IMAGE_URL;
  const introHtml = post.introParagraphs ? renderParagraphs(post.introParagraphs) : '';
  const bodyOrderHtml = post.singleSoftCta
    ? `${introHtml}${sectionsHtml}${takeawaysHtml}${faqsHtml}`
    : `${takeawaysHtml}${sectionsHtml}${faqsHtml}`;
  const bottomCtaHtml = post.softCtaParagraph
    ? `<p class="qa" style="margin-top:26px"><b>Next step:</b> ${post.softCtaParagraph}</p>`
    : `<aside class="cta-mid" aria-label="Work with Jishnu"><h3>${isAgency ? 'Ready to send a white-label project brief?' : 'Ready to launch your Shopify or WordPress site?'}</h3><p>Ready-to-order stores cost ₹15,000 (about US$180) to ₹25,000 (about US$300), never above ₹25,000, and typically launch in about 7 days. Speed optimization costs ₹3,000–₹5,000, bug fixes or landing pages cost ₹3,000–₹8,000, and monthly maintenance starts from ₹5,000/month. Replies typically arrive within 10 minutes to 5 hours.</p><div class="cta"><a class="btn" href="${isAgency ? '/agency-partner' : '/contact'}">${isAgency ? 'Send me your project brief' : 'Get a free quote'}</a><a class="btn ghost" href="mailto:jishnuk100@gmail.com?subject=${encodeURIComponent(post.h1)}">Email jishnuk100@gmail.com</a><a class="btn ghost" href="https://wa.me/${WHATSAPP_NUMBER}?text=${waEndText}" target="_blank" rel="noopener">WhatsApp +91 77367 34778</a><a class="btn ghost" href="tel:+917736734778">Call for a 15-min chat</a></div></aside>`;

  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(fullTitle)}</title><meta name="description" content="${escapeHtml(post.metaDescription)}"><meta name="author" content="Jishnu"><meta name="robots" content="index,follow,max-snippet:-1,max-image-preview:large"><link rel="icon" href="/favicon.ico"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="alternate" type="application/rss+xml" title="My WorkShop Blog RSS" href="${SITE_URL}/rss.xml"><link rel="canonical" href="${escapeHtml(canonicalUrl)}">
<meta name="geo.region" content="IN-KL"><meta name="geo.placename" content="Kochi, Kerala"><meta property="og:type" content="article"><meta property="og:site_name" content="My WorkShop"><meta property="og:locale" content="en_US"><meta property="og:title" content="${escapeHtml(fullTitle)}"><meta property="og:description" content="${escapeHtml(post.metaDescription)}"><meta property="og:url" content="${escapeHtml(canonicalUrl)}"><meta property="og:image" content="${escapeHtml(ogImageUrl)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="article:published_time" content="${escapeHtml(publishIso)}"><meta property="article:modified_time" content="${escapeHtml(modifiedIso)}"><meta property="article:author" content="Jishnu"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escapeHtml(fullTitle)}"><meta name="twitter:description" content="${escapeHtml(post.metaDescription)}"><meta name="twitter:image" content="${escapeHtml(ogImageUrl)}">
${styleTag}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" media="print" onload="this.media='all'"><noscript><link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet"></noscript>
<script type="application/ld+json">${schemaJson}</script></head><body><div id="bar" aria-hidden="true"></div>
<header id="hd"><div class="w nav"><a class="logo" href="/" aria-label="My WorkShop — Home"><picture><source type="image/webp" srcset="src/assets/images/logo-mw.webp"><img src="src/assets/images/logo-mw.png" alt="My WorkShop — Where Creativity Meets Code" width="246" height="128" decoding="async" fetchpriority="high" referrerpolicy="no-referrer"></picture></a><nav id="nv" aria-label="Main"><ul><li><a href="/">Home</a></li><li><a href="/about">About Me</a></li><li><a href="/services">Services</a></li><li><a href="/pricing">Pricing</a></li><li><a href="/projects">Projects</a></li><li><a href="/contact">Contact</a></li><li><a href="/blogs" class="on">Blogs</a></li></ul></nav><a class="btn" href="/contact">Get a free quote</a><button id="mb" type="button" aria-label="Menu" aria-expanded="false">☰</button></div></header>
<main id="main"><section class="ph"><div class="w"><p class="crumb"><a href="/">Home</a> / <a href="/blogs">Blogs</a> / ${escapeHtml(post.category || 'Guide')}</p><article class="post"><h1 style="font-size:clamp(30px,5vw,48px)">${escapeHtml(post.h1)}</h1><p class="post-meta"><span>By <strong>Jishnu</strong> · Kochi, Kerala</span><span aria-hidden="true">·</span><time datetime="${escapeHtml(publishIso)}">Published ${escapeHtml(post.displayDate)} · ${escapeHtml(timeLabel)}</time><span aria-hidden="true">·</span><span>Last updated ${escapeHtml(updatedDisplay)}</span><span aria-hidden="true">·</span><span>${escapeHtml(post.readTime || '8 min read')}</span></p>
${renderPostCover(post)}
<p class="qa"><b>Quick answer:</b> ${escapeHtml(post.quickAnswer)}</p>
${bodyOrderHtml}
${bottomCtaHtml}
${authorBioHtml}</article></div></section>${relatedHtml}</main>
<footer><div class="w fg"><div><div class="logo">My WorkShop<i>.</i></div><p style="margin-top:8px">Solo freelance Shopify and WordPress developer based in Kochi, Kerala, India—working remotely with founders and agencies worldwide. Founded by Jishnu.</p><span id="y"></span></div><div><a href="/">Home</a><a href="/about">About Me</a><a href="/services">Services</a><a href="/pricing">Pricing</a><a href="/projects">Projects</a><a href="/contact">Contact</a><a href="/blogs">Blogs</a></div><div><a href="/agency-partner">Agency Partner</a><a href="/hire-shopify-developer-india">Hire from India</a><a href="/figma-to-shopify">Figma to Shopify</a><a href="/wordpress-developer-india">WordPress &amp; WooCommerce</a><a href="/shopify-speed-optimization">Speed Optimization</a><a href="/shopify-cost-calculator">Cost Calculator</a><a href="/cod-rto-profit-calculator">COD vs RTO Calculator</a></div><div><a href="/shopify-developer-kochi">Kochi</a><a href="/shopify-developer-bangalore">Bangalore</a><a href="/shopify-developer-mumbai">Mumbai</a><a href="/shopify-developer-delhi">Delhi NCR</a><a href="mailto:jishnuk100@gmail.com">jishnuk100@gmail.com</a><a href="https://wa.me/${WHATSAPP_NUMBER}">WhatsApp +91 77367 34778</a><a href="https://www.linkedin.com/in/jishnu-k-myworkshop/" target="_blank" rel="noopener">LinkedIn</a></div></div></footer>
<a class="btn wa" href="https://wa.me/${WHATSAPP_NUMBER}" target="_blank" rel="noopener">Chat on WhatsApp</a><script src="site.js?v=12" defer></script></body></html>`;
}
