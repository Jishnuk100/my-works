import { SITE_URL, WHATSAPP_NUMBER, escapeHtml } from './render-blog.mjs';

const OG_IMAGE_URL = `${SITE_URL}/src/assets/images/og-myworkshop-1200x630.jpg`;

export function renderProjectCaseStudyHtml(project, allProjects, styleTag = '<link rel="stylesheet" href="/style.css">') {
  const canonicalUrl = `${SITE_URL}/projects/${project.slug}`;
  const isAgency = project.engagementType.toLowerCase().includes('agency');
  const related = (project.relatedSlugs || [])
    .map((s) => allProjects.find((p) => p.slug === s))
    .filter(Boolean);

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
      areaServed: 'Worldwide',
      priceRange: '₹15,000–₹25,000',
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
        { '@type': 'ListItem', position: 2, name: 'Projects', item: `${SITE_URL}/projects` },
        { '@type': 'ListItem', position: 3, name: project.name, item: canonicalUrl },
      ],
    },
    {
      '@type': ['Article', 'CreativeWork'],
      '@id': `${canonicalUrl}#case-study`,
      headline: `${project.name} — Shopify Case Study`,
      name: `${project.name} Shopify Case Study`,
      description: project.metaDescription,
      image: OG_IMAGE_URL,
      inLanguage: 'en',
      author: { '@id': `${SITE_URL}/#me` },
      creator: { '@id': `${SITE_URL}/#me` },
      publisher: { '@id': `${SITE_URL}/#biz` },
      datePublished: '2026-12-14',
      dateModified: '2026-12-14',
      mainEntityOfPage: canonicalUrl,
      ...(project.liveUrl ? { about: { '@type': 'WebSite', name: project.name, url: project.liveUrl } } : {}),
      keywords: [...project.tools, project.industry, 'Shopify Case Study'].join(', '),
    },
  ];

  const schemaJson = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': schemaGraph,
  }).replace(/<\/script>/gi, '<\\/script>');

  const liveCta = project.liveUrl
    ? `<a class="btn" href="${escapeHtml(project.liveUrl)}" target="_blank" rel="noopener">Visit ${escapeHtml(project.domainLabel)} ↗</a>`
    : `<span class="btn ghost" aria-disabled="true" style="cursor:default">In Staging Phase (Pre-Launch)</span>`;

  const builtList = project.whatIBuilt.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
  const toolsTags = project.tools.map((tool) => `<span>${escapeHtml(tool)}</span>`).join('');
  const relatedCards = related
    .map(
      (rel) =>
        `<article><p class="muted" style="font-size:13px;margin-bottom:2px">${escapeHtml(rel.engagementType)} · ${escapeHtml(rel.industry)}</p><h3>${escapeHtml(rel.name)}</h3><p>${escapeHtml(rel.metaDescription)}</p><a class="l" href="/projects/${escapeHtml(rel.slug)}">Read ${escapeHtml(rel.name)} case study →</a></article>`
    )
    .join('');

  const waText = encodeURIComponent(
    isAgency
      ? `Hi Jishnu, I read your ${project.name} white-label Shopify case study and want to share an agency brief.`
      : `Hi Jishnu, I read your ${project.name} Shopify case study and would like a free quote for my store.`
  );

  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(project.metaTitle)}</title><meta name="description" content="${escapeHtml(project.metaDescription)}"><meta name="author" content="Jishnu"><link rel="icon" href="/favicon.ico"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="alternate" type="application/rss+xml" title="My WorkShop Blog RSS" href="${SITE_URL}/rss.xml"><link rel="canonical" href="${escapeHtml(canonicalUrl)}">
<meta name="geo.region" content="IN-KL"><meta name="geo.placename" content="Kochi, Kerala, India"><meta property="og:type" content="article"><meta property="og:site_name" content="My WorkShop"><meta property="og:locale" content="en_US"><meta property="og:title" content="${escapeHtml(project.metaTitle)}"><meta property="og:description" content="${escapeHtml(project.metaDescription)}"><meta property="og:url" content="${escapeHtml(canonicalUrl)}"><meta property="og:image" content="${escapeHtml(OG_IMAGE_URL)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escapeHtml(project.metaTitle)}"><meta name="twitter:description" content="${escapeHtml(project.metaDescription)}"><meta name="twitter:image" content="${escapeHtml(OG_IMAGE_URL)}">
${styleTag}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" media="print" onload="this.media='all'"><noscript><link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet"></noscript>
<script type="application/ld+json">${schemaJson}</script></head><body><div id="bar" aria-hidden="true"></div>
<header id="hd"><div class="w nav"><a class="logo" href="/" aria-label="My WorkShop — Home"><picture><source type="image/webp" srcset="/src/assets/images/logo-mw.webp"><img src="/src/assets/images/logo-mw.png" alt="My WorkShop logo" width="246" height="128" decoding="async" fetchpriority="high" referrerpolicy="no-referrer"></picture></a><nav id="nv" aria-label="Main"><ul><li><a href="/">Home</a></li><li><a href="/about">About Me</a></li><li><a href="/services">Services</a></li><li><a href="/pricing">Pricing</a></li><li><a href="/projects" class="on">Projects</a></li><li><a href="/contact">Contact</a></li><li><a href="/blogs">Blogs</a></li></ul></nav><a class="btn" href="/contact">Get a free quote</a><button id="mb" type="button" aria-label="Menu" aria-expanded="false">☰</button></div></header>
<main id="main">
<section class="ph"><div class="w"><div class="split"><div><p class="crumb"><a href="/">Home</a> / <a href="/projects">Projects</a> / ${escapeHtml(project.name)}</p><h1 style="font-size:clamp(32px,5.2vw,54px)">${escapeHtml(project.name)} — Shopify case study</h1><p class="lead">${escapeHtml(project.engagementType)} · ${escapeHtml(project.industry)} · ${escapeHtml(project.status)}</p><p class="qa"><b>Case study summary:</b> ${escapeHtml(project.quickAnswer)}</p><div class="cta">${liveCta}<a class="btn ghost" href="/contact">Request a similar build</a><a class="btn ghost" href="/projects">All 8 case studies</a></div></div><aside class="calc-summary" aria-label="Project key facts"><h2 class="kf-title">Project snapshot</h2><ul class="ck"><li><b>Client type:</b> ${escapeHtml(project.engagementType)}</li><li><b>Industry:</b> ${escapeHtml(project.industry)}</li><li><b>My role:</b> ${escapeHtml(project.role)}</li><li><b>Status:</b> ${escapeHtml(project.status)}${project.liveUrl ? ` (<a href="${escapeHtml(project.liveUrl)}" target="_blank" rel="noopener">${escapeHtml(project.domainLabel)} ↗</a>)` : ''}</li><li><b>Comparable store cost:</b> ₹15,000–₹25,000 (about US$180–US$300)</li><li><b>Typical timeline:</b> About 7 days standard; 10–12 days larger</li></ul></aside></div></div></section>

<section><div class="w"><div class="two">
<div><h2>Client type &amp; storefront challenge</h2><p><b>Client type:</b> ${escapeHtml(project.clientType)}</p><p><b>The challenge:</b> ${escapeHtml(project.challenge)}</p></div>
<div><h2>What Jishnu built</h2><ul class="ck">${builtList}</ul></div>
</div></div></section>

<section class="alt"><div class="w"><h2>Desktop &amp; mobile storefront screenshots</h2><p>Real desktop and mobile captures will replace these structured frames once screenshots are uploaded—never generic stock mockups.</p>
<div class="shot-grid">
<div class="shot-frame"><div class="shot-bar"><span>Desktop View (1440×900)</span><span>${escapeHtml(project.domainLabel)}</span></div><div><span class="fill-tag">[FILL: Desktop Screenshot]</span><p style="margin-top:10px;font-size:14.5px">Upload real desktop capture of <b>${escapeHtml(project.name)}</b> to <code>${escapeHtml(project.desktopShotFile)}</code> (recommended 1440×900 WebP/AVIF).</p></div>${project.liveUrl ? `<a class="l" href="${escapeHtml(project.liveUrl)}" target="_blank" rel="noopener">Inspect live desktop site ↗</a>` : '<span class="muted" style="font-size:13.5px">Available publicly once staging launches</span>'}</div>
<div class="shot-frame mobile"><div class="shot-bar"><span>Mobile View (390×844)</span><span>iOS / Android</span></div><div><span class="fill-tag">[FILL: Mobile Screenshot]</span><p style="margin-top:10px;font-size:14.5px">Upload real mobile capture of <b>${escapeHtml(project.name)}</b> to <code>${escapeHtml(project.mobileShotFile)}</code> (recommended 390×844 WebP/AVIF).</p></div><span class="muted" style="font-size:13px">Mobile-first Shopify layout</span></div>
</div></div></section>

<section><div class="w"><div class="two">
<div><h2>Tools &amp; technical stack</h2><p>Built on standard, clean Shopify technologies so the brand or partner agency can maintain every section independently:</p><div class="tags" style="margin-top:14px">${toolsTags}</div></div>
<div><h2>Qualitative outcome</h2><p>${escapeHtml(project.outcome)}</p><p class="muted" style="font-size:14px">Note: My WorkShop never publishes unverified revenue percentages or synthetic speed badges. Explore <a href="/how-i-work">How I Work</a> or <a href="/pricing">Pricing</a> for comparable store builds.</p></div>
</div>
<aside class="cta-mid" style="margin-top:34px" aria-label="Start a similar project"><h3>${isAgency ? 'Need a white-label Shopify developer for an upcoming agency client?' : 'Want a similar Shopify store built for your brand?'}</h3><p>Fixed ₹15,000–₹25,000 (about US$180–US$300) cap per store · 2–3 revision rounds included · 50% upfront, 50% before handover · Typical reply in 10 minutes to 5 hours.</p><div class="cta"><a class="btn" href="${isAgency ? '/agency-partner' : '/contact'}">${isAgency ? 'Explore agency partnership' : 'Get a free quote'}</a><a class="btn ghost" href="mailto:jishnuk100@gmail.com?subject=${encodeURIComponent(`Similar project to ${project.name}`)}">Email Jishnu</a><a class="btn ghost" href="https://wa.me/${WHATSAPP_NUMBER}?text=${waText}" target="_blank" rel="noopener">WhatsApp</a></div></aside>
</div></section>

<section class="alt"><div class="w"><div style="display:flex;flex-wrap:wrap;align-items:end;justify-content:space-between;gap:12px"><div><h2>More Shopify case studies</h2><p style="margin-bottom:0">Inspect additional direct and white-label Shopify builds by Jishnu.</p></div><a class="l" href="/projects">View all 8 projects →</a></div><div class="cards">${relatedCards}</div></div></section>
</main>
<footer><div class="w fg"><div><div class="logo">My WorkShop<i>.</i></div><p style="margin-top:8px">Solo freelance Shopify and WordPress developer based in Kochi, Kerala, India, working remotely with founders and agencies worldwide. Founded by Jishnu.</p><span id="y"></span></div><div><a href="/">Home</a><a href="/about">About Me</a><a href="/services">Services</a><a href="/pricing">Pricing</a><a href="/projects">Projects</a><a href="/contact">Contact</a><a href="/blogs">Blogs</a></div><div><a href="/agency-partner">Agency Partner</a><a href="/hire-shopify-developer-india">Hire From India</a><a href="/figma-to-shopify">Figma to Shopify</a><a href="/wordpress-developer-india">WordPress Developer</a><a href="/shopify-speed-optimization">Speed Optimization</a><a href="/shopify-cost-calculator">Cost Calculator</a></div><div><a href="mailto:jishnuk100@gmail.com">jishnuk100@gmail.com</a><a href="tel:+917736734778">Call +91 77367 34778</a><a href="https://wa.me/${WHATSAPP_NUMBER}" target="_blank" rel="noopener">WhatsApp +91 77367 34778</a><a href="https://www.linkedin.com/in/jishnu-k-myworkshop/" target="_blank" rel="noopener">LinkedIn</a><a href="/rss.xml">Blog RSS Feed</a></div></div></footer>
<a class="btn wa" href="https://wa.me/${WHATSAPP_NUMBER}" target="_blank" rel="noopener">WhatsApp Jishnu</a><script src="/site.js?v=13" defer></script></body></html>`;
}
