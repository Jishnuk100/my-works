import { SITE_URL, WHATSAPP_NUMBER, escapeHtml } from './render-blog.mjs';

const OG_IMAGE_URL = `${SITE_URL}/src/assets/images/og-myworkshop-1200x630.jpg`;

function renderSectionBlock(sec) {
  const paragraphs = (sec.paragraphs || []).map((p) => `<p>${p}</p>`).join('');
  const list = sec.bullets?.length
    ? `<ul class="ck">${sec.bullets.map((b) => `<li>${b}</li>`).join('')}</ul>`
    : '';
  const table = sec.table
    ? `<div class="tbl-wrap"><table><thead><tr>${sec.table.headers
        .map((h) => `<th scope="col">${escapeHtml(h)}</th>`)
        .join('')}</tr></thead><tbody>${sec.table.rows
        .map((r) => `<tr>${r.map((cell) => `<td>${cell}</td>`).join('')}</tr>`)
        .join('')}</tbody></table></div>`
    : '';
  const cards = sec.cards?.length
    ? `<div class="cards" style="margin-top:18px">${sec.cards
        .map(
          (c) =>
            `<article><h3>${escapeHtml(c.title)}</h3><p>${c.body}</p>${
              c.href ? `<a class="l" href="${escapeHtml(c.href)}">${escapeHtml(c.linkText || 'Learn more →')}</a>` : ''
            }</article>`
        )
        .join('')}</div>`
    : '';
  return `<section${sec.alt ? ' class="alt"' : ''}><div class="w"><h2>${escapeHtml(sec.heading)}</h2>${paragraphs}${list}${table}${cards}</div></section>`;
}

export function renderLandingPageHtml(page, styleTag = '<link rel="stylesheet" href="/style.css">') {
  const canonicalUrl = `${SITE_URL}/${page.slug}`;
  const navActive = page.navActive || 'services';
  const parentCrumb = page.parentCrumb || { name: 'Services', url: `${SITE_URL}/services`, href: '/services' };

  const schemaGraph = [
    {
      '@type': 'ProfessionalService',
      '@id': `${SITE_URL}/#biz`,
      name: 'My WorkShop',
      url: `${SITE_URL}/`,
      image: OG_IMAGE_URL,
      telephone: '+917736734778',
      email: 'jishnuk100@gmail.com',
      founder: { '@id': `${SITE_URL}/#me` },
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Kochi',
        addressRegion: 'Kerala',
        addressCountry: 'IN',
      },
      areaServed: page.areaServed || 'Worldwide',
      priceRange: page.priceRange || '₹15,000–₹25,000',
      sameAs: ['https://www.linkedin.com/in/jishnu-k-myworkshop/'],
    },
    {
      '@type': 'Person',
      '@id': `${SITE_URL}/#me`,
      name: 'Jishnu',
      url: `${SITE_URL}/about`,
      jobTitle: 'Freelance Shopify and WordPress Developer',
      email: 'mailto:jishnuk100@gmail.com',
      telephone: '+917736734778',
      worksFor: { '@id': `${SITE_URL}/#biz` },
      sameAs: ['https://www.linkedin.com/in/jishnu-k-myworkshop/'],
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: parentCrumb.name, item: parentCrumb.url },
        { '@type': 'ListItem', position: 3, name: page.crumbLabel, item: canonicalUrl },
      ],
    },
  ];

  if (page.serviceSchema) {
    schemaGraph.push({
      '@type': 'Service',
      '@id': `${canonicalUrl}#service`,
      name: page.serviceSchema.name,
      serviceType: page.serviceSchema.serviceType,
      description: page.metaDescription,
      provider: { '@id': `${SITE_URL}/#biz` },
      areaServed: page.areaServed || 'Worldwide',
      offers: {
        '@type': 'AggregateOffer',
        priceCurrency: 'INR',
        lowPrice: String(page.serviceSchema.lowPrice),
        highPrice: String(page.serviceSchema.highPrice),
        availability: 'https://schema.org/InStock',
        url: canonicalUrl,
      },
    });
  } else {
    schemaGraph.push({
      '@type': 'WebPage',
      '@id': `${canonicalUrl}#webpage`,
      name: page.metaTitle,
      description: page.metaDescription,
      url: canonicalUrl,
      inLanguage: 'en',
      isPartOf: { '@id': `${SITE_URL}/#biz` },
      about: { '@id': `${SITE_URL}/#me` },
    });
  }

  if (page.faqs?.length) {
    schemaGraph.push({
      '@type': 'FAQPage',
      mainEntity: page.faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    });
  }

  const schemaJson = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': schemaGraph,
  }).replace(/<\/script>/gi, '<\\/script>');

  const keyFactsHtml = (page.keyFacts || [])
    .map((kf) => `<li><b>${escapeHtml(kf.label)}:</b> ${kf.value}</li>`)
    .join('');

  const sectionsHtml = (page.sections || []).map(renderSectionBlock).join('\n');

  const faqsHtml = (page.faqs || [])
    .map((f) => `<details><summary>${escapeHtml(f.q)}</summary><p>${escapeHtml(f.a)}</p></details>`)
    .join('');

  const relatedLinksHtml = (page.internalLinks || [])
    .map((lnk) => `<li><a href="${escapeHtml(lnk.href)}">${escapeHtml(lnk.label)}</a> — ${escapeHtml(lnk.note)}</li>`)
    .join('');

  const externalSourcesHtml = page.externalSources?.length
    ? `<div style="margin-top:20px;padding-top:16px;border-top:1px solid var(--line)"><p class="muted" style="font-size:13.5px;margin-bottom:8px"><b>Official reference documentation:</b></p><ul class="ck">${page.externalSources
        .map(
          (src) =>
            `<li><a href="${escapeHtml(src.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(src.label)} ↗</a></li>`
        )
        .join('')}</ul></div>`
    : '';

  const waMessage = encodeURIComponent(page.waText || `Hi Jishnu, I read your ${page.crumbLabel} page on My WorkShop and would like a quote.`);

  const navClass = (key) => (navActive === key ? ' class="on"' : '');

  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(page.metaTitle)}</title><meta name="description" content="${escapeHtml(page.metaDescription)}"><meta name="author" content="Jishnu"><link rel="icon" href="/favicon.ico"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="alternate" type="application/rss+xml" title="My WorkShop Blog RSS" href="${SITE_URL}/rss.xml"><link rel="canonical" href="${escapeHtml(canonicalUrl)}">
<meta name="geo.region" content="IN-KL"><meta name="geo.placename" content="Kochi, Kerala, India"><meta property="og:type" content="website"><meta property="og:site_name" content="My WorkShop"><meta property="og:locale" content="en_US"><meta property="og:title" content="${escapeHtml(page.metaTitle)}"><meta property="og:description" content="${escapeHtml(page.metaDescription)}"><meta property="og:url" content="${escapeHtml(canonicalUrl)}"><meta property="og:image" content="${escapeHtml(OG_IMAGE_URL)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escapeHtml(page.metaTitle)}"><meta name="twitter:description" content="${escapeHtml(page.metaDescription)}"><meta name="twitter:image" content="${escapeHtml(OG_IMAGE_URL)}">
${styleTag}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" media="print" onload="this.media='all'"><noscript><link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet"></noscript>
<script type="application/ld+json">${schemaJson}</script></head><body><div id="bar" aria-hidden="true"></div>
<header id="hd"><div class="w nav"><a class="logo" href="/" aria-label="My WorkShop — Home"><picture><source type="image/webp" srcset="/src/assets/images/logo-mw.webp"><img src="/src/assets/images/logo-mw.png" alt="My WorkShop logo" width="246" height="128" decoding="async" fetchpriority="high" referrerpolicy="no-referrer"></picture></a><nav id="nv" aria-label="Main"><ul><li><a href="/"${navClass('home')}>Home</a></li><li><a href="/about"${navClass('about')}>About Me</a></li><li><a href="/services"${navClass('services')}>Services</a></li><li><a href="/pricing"${navClass('pricing')}>Pricing</a></li><li><a href="/projects"${navClass('projects')}>Projects</a></li><li><a href="/contact"${navClass('contact')}>Contact</a></li><li><a href="/blogs"${navClass('blogs')}>Blogs</a></li></ul></nav><a class="btn" href="/contact">Get a free quote</a><button id="mb" type="button" aria-label="Menu" aria-expanded="false">☰</button></div></header>
<main id="main">
<section class="ph"><div class="w"><div class="split"><div><p class="crumb"><a href="/">Home</a> / <a href="${escapeHtml(parentCrumb.href)}">${escapeHtml(parentCrumb.name)}</a> / ${escapeHtml(page.crumbLabel)}</p><h1 style="font-size:clamp(32px,5vw,52px)">${escapeHtml(page.h1)}</h1><p class="lead">${escapeHtml(page.lead)}</p><p class="qa"><b>Quick answer:</b> ${escapeHtml(page.quickAnswer)}</p><div class="cta"><a class="btn" href="${escapeHtml(page.ctaHref || '/contact')}">${escapeHtml(page.ctaLabel || 'Request a free quote')}</a></div></div><aside class="calc-summary" aria-label="Key facts"><h2 class="kf-title">Key facts</h2><ul class="ck">${keyFactsHtml}</ul></aside></div></div></section>
${sectionsHtml}
<section class="alt"><div class="w"><h2>Frequently asked questions</h2><div class="faq">${faqsHtml}</div>${externalSourcesHtml}</div></section>
<section><div class="w"><h2>Related guides, services &amp; tools</h2><ul class="ck">${relatedLinksHtml}</ul>
<aside class="cta-mid" style="margin-top:32px" aria-label="Start your project"><h3>${escapeHtml(page.bottomCtaTitle || 'Ready to discuss your store scope with Jishnu?')}</h3><p>${escapeHtml(page.bottomCtaBody || 'Fixed ₹15,000–₹25,000 (about US$180–US$300) store pricing · 50% upfront, 50% before handover · 2–3 revision rounds included · Typical reply in 10 minutes to 5 hours.')}</p><div class="cta"><a class="btn" href="${escapeHtml(page.ctaHref || '/contact')}">${escapeHtml(page.ctaLabel || 'Get a free quote')}</a><a class="btn ghost" href="https://wa.me/${WHATSAPP_NUMBER}?text=${waMessage}" target="_blank" rel="noopener">Message on WhatsApp</a></div></aside>
</div></section>
</main>
<footer><div class="w fg"><div><div class="logo">My WorkShop<i>.</i></div><p style="margin-top:8px">Solo freelance Shopify and WordPress developer based in Kochi, Kerala, India, working remotely with founders and agencies worldwide. Founded by Jishnu.</p><span id="y"></span></div><div><a href="/">Home</a><a href="/about">About Me</a><a href="/services">Services</a><a href="/pricing">Pricing</a><a href="/projects">Projects</a><a href="/contact">Contact</a><a href="/blogs">Blogs</a></div><div><a href="/agency-partner">Agency Partner</a><a href="/hire-shopify-developer-india">Hire From India</a><a href="/figma-to-shopify">Figma to Shopify</a><a href="/wordpress-developer-india">WordPress Developer</a><a href="/shopify-speed-optimization">Speed Optimization</a><a href="/shopify-cost-calculator">Cost Calculator</a></div><div><a href="mailto:jishnuk100@gmail.com">jishnuk100@gmail.com</a><a href="tel:+917736734778">Call +91 77367 34778</a><a href="https://wa.me/${WHATSAPP_NUMBER}" target="_blank" rel="noopener">WhatsApp +91 77367 34778</a><a href="https://www.linkedin.com/in/jishnu-k-myworkshop/" target="_blank" rel="noopener">LinkedIn</a><a href="/rss.xml">Blog RSS Feed</a></div></div></footer>
<a class="btn wa" href="https://wa.me/${WHATSAPP_NUMBER}" target="_blank" rel="noopener">WhatsApp Jishnu</a><script src="/site.js?v=13" defer></script></body></html>`;
}
