export const SITE_URL = 'https://my-work-shop.vercel.app';
export const WHATSAPP_NUMBER = '917736734778';

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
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

export function renderMidCta(cta) {
  const waText = encodeURIComponent(
    cta?.whatsappText ||
      'Hi Jishnu, I read your blog on My WorkShop and would like to discuss a Shopify project.'
  );
  const heading = escapeHtml(
    cta?.heading || 'Need a Shopify store or white-label partner on a flexible budget?'
  );
  const body = escapeHtml(
    cta?.body ||
      'I build custom Shopify stores from ₹15,000 to ₹25,000 (flexible to your budget) so new founders avoid ₹50,000–₹1,00,000 agency bills, and digital marketing agencies can deliver client stores cleanly and upsell retainers.'
  );
  const btnText = escapeHtml(cta?.buttonText || 'Message Jishnu on WhatsApp');
  return `<aside class="cta-mid" aria-label="Contact Jishnu"><h3>${heading}</h3><p>${body}</p><div class="cta"><a class="btn" href="https://wa.me/${WHATSAPP_NUMBER}?text=${waText}" target="_blank" rel="noopener">${btnText}</a><a class="btn ghost" href="contact.html">Request a flexible quote</a></div></aside>`;
}

export function getBlogImage(post) {
  const cat = String(post?.category || '').toLowerCase();
  const slug = String(post?.slug || '').toLowerCase();

  if (slug.includes('7-days') || cat.includes('checklist') || cat.includes('compliance') || cat.includes('hiring guide')) {
    return {
      base: 'section_launch_timeline_1796893567570',
      width: 840,
      height: 630,
      alt: `${post.h1} — 7-day Shopify store planning and launch sprint desk`,
      caption: 'Structured 7-day Shopify planning, setup & launch workflow',
    };
  }
  if (cat.includes('pricing') || slug.includes('cost')) {
    return {
      base: 'section_pricing_value_1796893571272',
      width: 840,
      height: 630,
      alt: `${post.h1} — transparent Shopify store pricing and e-commerce dashboard`,
      caption: 'Transparent ₹15,000–₹25,000 custom Shopify development for Indian founders',
    };
  }
  if (cat.includes('agency')) {
    return {
      base: 'hero_agency_engineering_1796884273147',
      width: 840,
      height: 469,
      alt: `${post.h1} — white-label Shopify development workflow for Indian digital agencies`,
      caption: 'Quiet white-label Shopify & WordPress delivery for digital marketing agencies',
    };
  }
  if (cat.includes('custom development') || cat.includes('theme strategy') || slug.includes('figma')) {
    return {
      base: 'hero_web_architecture_1796884270981',
      width: 840,
      height: 469,
      alt: `${post.h1} — custom Liquid theme architecture and Figma-to-Shopify conversion`,
      caption: 'Clean custom Shopify Liquid code with zero bloated apps',
    };
  }
  if (cat.includes('local hiring') || cat.includes('pan-india') || slug.includes('kochi') || slug.includes('cities')) {
    return {
      base: 'section_kochi_developer_1796893572398',
      width: 840,
      height: 630,
      alt: `${post.h1} — remote Shopify development studio in Kochi serving brands across India`,
      caption: 'Kochi, Kerala studio delivering Shopify stores across India',
    };
  }
  if (cat.includes('retention') || cat.includes('post-launch') || slug.includes('whatsapp') || slug.includes('maintenance')) {
    return {
      base: 'section_direct_contact_1796893570901',
      width: 840,
      height: 630,
      alt: `${post.h1} — direct WhatsApp commerce and ongoing Shopify store support`,
      caption: 'Direct WhatsApp customer workflows and reliable post-launch support',
    };
  }
  if (cat.includes('d2c') || cat.includes('niche') || cat.includes('migration')) {
    return {
      base: 'section_d2c_showcase_1796893568655',
      width: 840,
      height: 630,
      alt: `${post.h1} — mobile-first Indian D2C Shopify storefront on desktop and mobile`,
      caption: 'Mobile-first Shopify storefronts tailored for Indian D2C brands',
    };
  }
  if (cat.includes('payments') || cat.includes('performance') || cat.includes('indian e-commerce') || cat.includes('conversion') || cat.includes('analytics')) {
    return {
      base: 'hero_shopify_dev_1796884272482',
      width: 840,
      height: 469,
      alt: `${post.h1} — high-converting Indian Shopify store checkout and analytics setup`,
      caption: 'Fast Indian Shopify stores built for UPI, COD & ad conversion',
    };
  }
  return {
    base: 'section_wordpress_studio_1796893570543',
    width: 840,
    height: 630,
    alt: `${post.h1} — Shopify and WordPress web architecture studio`,
    caption: 'Practical Shopify, WordPress & SEO architecture guides by Jishnu',
  };
}

export function renderBlogCardMedia(post) {
  const img = getBlogImage(post);
  const alt = escapeHtml(img.alt);
  return `<div class="card-media"><picture><source type="image/webp" srcset="src/assets/images/${img.base}_480.webp 480w, src/assets/images/${img.base}_840.webp 840w" sizes="(max-width:860px) 100vw, 360px"><img src="src/assets/images/${img.base}.jpg" alt="${alt}" width="${img.width}" height="${img.height}" loading="lazy" decoding="async" referrerpolicy="no-referrer"></picture></div>`;
}

export function renderPostCover(post) {
  const img = getBlogImage(post);
  const alt = escapeHtml(img.alt);
  const cap = escapeHtml(img.caption);
  return `<figure class="sec-media wide post-cover"><picture><source type="image/webp" srcset="src/assets/images/${img.base}_480.webp 480w, src/assets/images/${img.base}_840.webp 840w" sizes="(max-width:860px) 100vw, 780px"><img src="src/assets/images/${img.base}.jpg" alt="${alt}" width="${img.width}" height="${img.height}" fetchpriority="high" decoding="async" referrerpolicy="no-referrer"></picture><figcaption class="sec-cap">${cap}</figcaption></figure>`;
}

export function renderBlogPostHtml(post, relatedPosts = [], styleTag = '<link rel="stylesheet" href="style.css">') {
  const cleanSlug = String(post.slug || '').replace(/\.html$/i, '');
  const canonicalUrl = `${SITE_URL}/${cleanSlug}`;
  const fullTitle = `${post.metaTitle} | My WorkShop`;
  const publishIso = `${post.publishDate}T18:00:00+05:30`;
  const coverImg = getBlogImage(post);
  const coverImgUrl = `${SITE_URL}/src/assets/images/${coverImg.base}.jpg`;
  const waEndText = encodeURIComponent(
    post.endCtaText ||
      `Hi Jishnu, I just read "${post.h1}" and want to discuss my budget and requirements.`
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
        'Kochi',
        'Kerala',
        'Mumbai',
        'Delhi',
        'Bangalore',
        'Chennai',
        'Hyderabad',
        'Pune',
        'Ahmedabad',
        'India',
      ],
      priceRange: '₹15,000-₹25,000',
      description:
        'Affordable custom Shopify store development (₹15,000 to ₹25,000, flexible to client budget) and low-budget white-label Shopify & WordPress development partner for digital marketing agencies across India.',
    },
    {
      '@type': 'Person',
      '@id': `${SITE_URL}/#me`,
      name: 'Jishnu',
      alternateName: 'Jishnu K',
      jobTitle: 'Shopify and WordPress Developer',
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
      '@type': 'BlogPosting',
      headline: post.h1,
      description: post.metaDescription,
      image: coverImgUrl,
      keywords: (post.keywords || []).join(', '),
      inLanguage: 'en-IN',
      author: { '@id': `${SITE_URL}/#me` },
      publisher: { '@id': `${SITE_URL}/#biz` },
      datePublished: publishIso,
      dateModified: publishIso,
      mainEntityOfPage: canonicalUrl,
      articleSection: post.category || 'Shopify Development India',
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
      const chunk = [
        `<h2>${escapeHtml(sec.heading)}</h2>`,
        renderParagraphs(sec.paragraphs),
        renderBullets(sec.bullets),
        renderTable(sec.table),
      ].join('');
      return idx === midIndex - 1 ? `${chunk}${renderMidCta(post.midCta)}` : chunk;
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
      ? `<section class="alt"><div class="w"><h2>More Shopify &amp; agency guides by Jishnu</h2><div class="cards">${relatedPosts
          .map(
            (rel) =>
              `<article>${renderBlogCardMedia(rel)}<p class="muted" style="font-size:13px;margin-bottom:4px">${escapeHtml(rel.displayDate)} · 6:00 PM IST</p><h3>${escapeHtml(rel.h1)}</h3><p>${escapeHtml(rel.metaDescription)}</p><a class="l" href="/${escapeHtml(String(rel.slug || '').replace(/\.html$/i, ''))}">${escapeHtml(rel.ctaLabel || 'Read full guide')}</a></article>`
          )
          .join('')}</div></div></section>`
      : '';

  const authorBioHtml = `<aside class="author-box" aria-label="About the author"><div class="author-mark" aria-hidden="true">JK</div><div><h3>Written by Jishnu — Founder, My WorkShop</h3><p>Freelance Shopify Liquid &amp; WordPress developer based in Kochi, Kerala, helping Indian D2C founders launch custom stores for ₹15,000–₹25,000 (instead of ₹50k–₹1L agency bills) and partnering quietly with digital marketing agencies under NDA. Built live stores including Unmaya, Trekkamp, The Pret Co, and Artpetika.</p><div class="author-links"><a href="/about">About Jishnu</a><a href="/projects">View live stores</a><a href="/shopify-cost-calculator">Cost Calculator</a><a href="/cod-rto-profit-calculator">COD vs RTO Tool</a><a href="https://www.linkedin.com/in/jishnu-k-myworkshop/" target="_blank" rel="noopener">LinkedIn ↗</a></div></div></aside>`;

  return `<!DOCTYPE html><html lang="en-IN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(fullTitle)}</title><meta name="description" content="${escapeHtml(post.metaDescription)}"><meta name="author" content="Jishnu"><meta name="robots" content="index,follow,max-snippet:-1,max-image-preview:large"><link rel="icon" href="/favicon.ico"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="alternate" type="application/rss+xml" title="My WorkShop Blog RSS" href="${SITE_URL}/rss.xml"><link rel="canonical" href="${escapeHtml(canonicalUrl)}">
<meta name="geo.region" content="IN-KL"><meta name="geo.placename" content="Kochi, Kerala"><meta property="og:type" content="article"><meta property="og:site_name" content="My WorkShop"><meta property="og:locale" content="en_IN"><meta property="og:title" content="${escapeHtml(fullTitle)}"><meta property="og:description" content="${escapeHtml(post.metaDescription)}"><meta property="og:url" content="${escapeHtml(canonicalUrl)}"><meta property="og:image" content="${escapeHtml(coverImgUrl)}"><meta property="article:published_time" content="${escapeHtml(publishIso)}"><meta property="article:author" content="Jishnu"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escapeHtml(fullTitle)}"><meta name="twitter:description" content="${escapeHtml(post.metaDescription)}"><meta name="twitter:image" content="${escapeHtml(coverImgUrl)}">
${styleTag}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,700&family=Manrope:wght@400;600;800&display=swap" rel="stylesheet" media="print" onload="this.media='all'"><noscript><link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,700&family=Manrope:wght@400;600;800&display=swap" rel="stylesheet"></noscript>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-9732LMLE6S"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-9732LMLE6S');
</script>
<script type="application/ld+json">${schemaJson}</script></head><body><div id="bar" aria-hidden="true"></div>
<header id="hd"><div class="w nav"><a class="logo" href="/" aria-label="My WorkShop — Home"><picture><source type="image/webp" srcset="src/assets/images/logo-mw.webp"><img src="src/assets/images/logo-mw.png" alt="My WorkShop — Where Creativity Meets Code" width="246" height="128" decoding="async" fetchpriority="high" referrerpolicy="no-referrer"></picture></a><nav id="nv" aria-label="Main"><ul><li><a href="/">Home</a></li><li><a href="/about">About Me</a></li><li><a href="/services">Services</a></li><li><a href="/pricing">Pricing</a></li><li><a href="/projects">Projects</a></li><li><a href="/contact">Contact</a></li><li><a href="/blogs" class="on">Blogs</a></li></ul></nav><a class="btn" href="https://wa.me/${WHATSAPP_NUMBER}" target="_blank" rel="noopener">WhatsApp</a><button id="mb" type="button" aria-label="Menu" aria-expanded="false">☰</button></div></header>
<main><section class="ph"><div class="w"><p class="crumb"><a href="/">Home</a> / <a href="/blogs">Blogs</a> / ${escapeHtml(post.category || 'Guide')}</p><article class="post"><h1 style="font-size:clamp(30px,5vw,48px)">${escapeHtml(post.h1)}</h1><p class="post-meta"><span>By <strong>Jishnu</strong> · Kochi, Kerala</span><span aria-hidden="true">·</span><time datetime="${escapeHtml(publishIso)}">${escapeHtml(post.displayDate)} · 6:00 PM IST</time><span aria-hidden="true">·</span><span>${escapeHtml(post.readTime || '6 min read')}</span></p>
${renderPostCover(post)}
<p class="qa"><b>Quick answer:</b> ${escapeHtml(post.quickAnswer)}</p>
${takeawaysHtml}
${sectionsHtml}
${faqsHtml}
${authorBioHtml}
<aside class="cta-mid" aria-label="Work with Jishnu"><h3>Ready to launch your Shopify store or partner as an agency?</h3><p>Whether you are a first-time founder trying to avoid ₹50,000–₹1,00,000 agency quotes or a digital marketing agency looking for a reliable white-label Shopify partner, my builds run ₹15,000 to ₹25,000—and I stay flexible around your budget.</p><div class="cta"><a class="btn" href="https://wa.me/${WHATSAPP_NUMBER}?text=${waEndText}" target="_blank" rel="noopener">Chat with Jishnu on WhatsApp</a><a class="btn ghost" href="/shopify-cost-calculator">Try the cost calculator</a></div></aside></article></div></section>${relatedHtml}</main>
<footer><div class="w fg"><div><div class="logo">My WorkShop<i>.</i></div><p style="margin-top:8px">Shopify and WordPress developer in Kochi, Kerala, serving Mumbai, Delhi, Bangalore, Chennai, Hyderabad, Pune and all of India. Founded by Jishnu.</p><span id="y"></span></div><div><a href="/">Home</a><a href="/about">About Me</a><a href="/services">Services</a><a href="/pricing">Pricing</a><a href="/projects">Projects</a><a href="/contact">Contact</a><a href="/blogs">Blogs</a></div><div><a href="/shopify-cost-calculator">Cost Calculator</a><a href="/cod-rto-profit-calculator">COD vs RTO Calculator</a><a href="/agency-partner">Agency Partner</a><a href="/figma-to-shopify">Figma to Shopify</a><a href="/wordpress-developer-india">WordPress India</a><a href="/shopify-speed-optimization">Speed Optimization</a></div><div><a href="/shopify-developer-kochi">Kochi</a><a href="/shopify-developer-bangalore">Bangalore</a><a href="/shopify-developer-mumbai">Mumbai</a><a href="/shopify-developer-delhi">Delhi NCR</a><a href="https://wa.me/${WHATSAPP_NUMBER}">WhatsApp +91 77367 34778</a><a href="/rss.xml">Blog RSS Feed</a></div></div></footer>
<a class="btn wa" href="https://wa.me/${WHATSAPP_NUMBER}" target="_blank" rel="noopener">Chat on WhatsApp</a><script src="site.js?v=6" defer></script></body></html>`;
}
