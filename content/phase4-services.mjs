export const phase4ServicePages = [
  {
    slug: 'shopify-migration',
    crumbLabel: 'Shopify Migration',
    navActive: 'services',
    metaTitle: 'Shopify Migration Service (Woo, Wix, Magento) | My WorkShop',
    metaDescription: 'Migrate WooCommerce, Wix, or Magento to Shopify with 301 redirects and clean product import. Fixed ₹15,000–₹25,000 by Jishnu.',
    h1: 'Shopify migration from WooCommerce, Wix & Magento',
    lead: 'Move your products, customer records, URLs, and brand identity onto Shopify Online Store 2.0 with clean 301 redirects and zero plugin headaches.',
    quickAnswer: 'Jishnu migrates WooCommerce, Wix, and Magento stores to Shopify for ₹15,000 (about US$180) to ₹25,000 (about US$300), never above ₹25,000. Standard migrations finish in about 7 days, while large catalogues or multi-template stores take 10 to 12 days and can be phased cleanly.',
    ctaLabel: 'Plan your Shopify migration',
    ctaHref: '/contact',
    waText: 'Hi Jishnu, I want to migrate my existing store to Shopify and would like a migration plan and quote.',
    priceRange: '₹15,000–₹25,000',
    serviceSchema: {
      name: 'Shopify Migration Service (WooCommerce, Wix, Magento to Shopify)',
      serviceType: 'E-Commerce Platform Migration to Shopify',
      lowPrice: 15000,
      highPrice: 25000,
    },
    keyFacts: [
      { label: 'Migration fee', value: '₹15,000 (about US$180) to ₹25,000 (about US$300) — never above ₹25,000' },
      { label: 'Platforms supported', value: 'WooCommerce, Wix, Magento, Squarespace, and custom HTML stores' },
      { label: 'Typical timeline', value: 'About 7 days standard; 10 to 12 days for larger catalogues' },
      { label: 'SEO protection', value: '301 URL redirect map, meta title/description transfer, and image alt migration' },
      { label: 'Payment terms', value: '50% upfront, 50% before final DNS cutover and handover' },
    ],
    sections: [
      {
        heading: 'Why brands and agencies move from WooCommerce, Wix, or Magento to Shopify',
        paragraphs: [
          'Most migration briefs I receive from direct founders and agency partners start with the same operational bottleneck: too many hours spent debugging plugin updates, slow shared hosting, broken checkout pages, or rigid visual builders that cannot handle D2C promotions cleanly. Moving to Shopify shifts hosting, SSL, PCI compliance, and checkout reliability onto Shopify infrastructure so your team can focus on products and marketing.',
          'However, a rushed migration can wipe out months of organic search traffic if product slugs break, variant SKUs fail to map, or meta descriptions are dropped. Because I work directly as a solo developer in Kochi—having completed about 10 projects across direct brands and confidential white-label agency partnerships—every migration follows a documented sequence before your domain DNS ever moves.',
        ],
        bullets: [
          '<b>WooCommerce to Shopify:</b> Export variable products, SKU attributes, categories, customer lists, and blog posts while mapping old <code>/product/</code> and <code>/product-category/</code> URLs cleanly to Shopify <code>/products/</code> and <code>/collections/</code> via 301 redirects.',
          '<b>Wix to Shopify:</b> Rebuild rigid drag-and-drop layouts into responsive Shopify Online Store 2.0 Liquid sections so your team can update banners, collections, and landing pages cleanly without layout breakage.',
          '<b>Magento to Shopify:</b> Simplify heavy catalogue structures and bloated extensions into lean metafields, clean collection filters, and fast mobile-first product pages.',
        ],
      },
      {
        heading: 'What is included in a ₹15,000–₹25,000 Shopify migration',
        alt: true,
        paragraphs: [
          'Every migration is quoted upfront within ₹15,000 (about US$180) to ₹25,000 (about US$300) and never exceeds ₹25,000. If your legacy store has thousands of SKUs, multiple regional storefronts, or complex ERP connectors, we break the migration into structured phases rather than inflating a single invoice.',
        ],
        table: {
          headers: ['Migration Stage', 'What Gets Transferred & Verified', 'How Risk Is Controlled'],
          rows: [
            ['1. Audit & URL Inventory', 'Full crawl of existing product, collection, page, and blog URLs plus active titles and meta descriptions.', 'Zero surprise 404 errors after DNS switch.'],
            ['2. Storefront Build', 'Clean Shopify OS 2.0 theme matching your existing brand or updated Figma layout, plus header/footer menus.', 'Reviewed on a private Shopify staging link first.'],
            ['3. Data Import', 'Products, variants, pricing, compare-at prices, images, alt text, collections, and customer CSV records.', 'Spot-checked across desktop and mobile PDPs.'],
            ['4. 301 Redirects & SEO', 'Bulk Shopify URL redirect upload mapping legacy slugs to new Shopify paths, plus canonical and sitemap check.', 'Preserves existing Google rankings and backlinks.'],
            ['5. Cutover & Handover', 'Payment gateway test order, shipping zones, DNS switch guidance, and written handover checklist in 24–48 hrs.', 'Minimal downtime; your old store stays live until approved.'],
          ],
        },
      },
      {
        heading: 'Zero-downtime migration timeline & white-label agency support',
        paragraphs: [
          'Your current WooCommerce, Wix, or Magento store stays live and taking orders throughout the entire build. I build and populate the new Shopify store inside a separate development or staging store, share preview links for your 2–3 included revision rounds, and only switch DNS once you approve every template and test checkout.',
          'If you are a digital agency migrating a client store, I operate quietly under NDA, join technical planning calls as your team member if needed, and hand over a clean store your client can edit without calling you for minor text tweaks. Platform subscriptions, paid migration apps (only if required for huge historical order archives), and domain renewals remain billed directly to the store owner.',
        ],
        bullets: [
          '<b>Days 1–2:</b> Source store audit, URL inventory export, and Shopify store architecture setup.',
          '<b>Days 3–5:</b> Custom Shopify OS 2.0 theme build, product/collection import, and metafield configuration.',
          '<b>Days 6–7 (or up to Days 10–12 for larger catalogues):</b> 301 redirect import, mobile QA, test order verification, DNS cutover, and written handover checklist within 24–48 hours.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Will migrating to Shopify hurt my existing Google SEO rankings?',
        a: 'Not when URL redirects and metadata are handled properly. I inventory your current live URLs, transfer your titles, meta descriptions, and image alt text, and upload a bulk 301 redirect map inside Shopify so search engines and existing backlinks forward cleanly to the new URLs.',
      },
      {
        q: 'Can you migrate customer passwords from WooCommerce or Wix to Shopify?',
        a: 'For security reasons, encrypted passwords cannot be transferred between e-commerce platforms. I migrate customer names, emails, addresses, and tags, and Shopify sends a clean account-activation invite so returning buyers can set a fresh password in seconds.',
      },
      {
        q: 'Will my store go offline during the migration?',
        a: 'No. Your existing WooCommerce, Wix, or Magento website stays live taking orders while I build and test your new Shopify store on a staging link. DNS only points to Shopify after you approve the staging store.',
      },
      {
        q: 'What if my current store has hundreds of products or custom integrations?',
        a: 'My WorkShop never prices a single build phase above ₹25,000 (about US$300). For very large catalogues or multi-system integrations, we split the migration into clear phases—for example, Phase 1 for core storefront and top collections, and Phase 2 for legacy archive cleanup or custom middleware.',
      },
    ],
    externalSources: [
      { label: 'Shopify Official Migration Guide', url: 'https://help.shopify.com/en/manual/migrating-to-shopify' },
      { label: 'Google Search Central — Site Moves with URL Changes', url: 'https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes' },
    ],
    internalLinks: [
      { href: '/shopify-vs-woocommerce-india', label: 'Shopify vs WooCommerce (India)', note: 'Compare ongoing costs and maintenance before deciding.' },
      { href: '/shopify-vs-wix', label: 'Shopify vs Wix Comparison', note: 'See why growing brands outgrow Wix and move to Shopify.' },
      { href: '/shopify-seo-setup', label: 'Shopify SEO Setup Service', note: 'Pair your migration with clean schema and technical SEO.' },
      { href: '/resources', label: 'Free Shopify Launch & QA PDF Checklists', note: 'Download the exact pre-launch checklists with no email gate.' },
      { href: '/project-brief-builder', label: 'Project Brief Builder', note: 'Generate a migration brief in two minutes.' },
    ],
  },
  {
    slug: 'shopify-theme-customization',
    crumbLabel: 'Shopify Theme Customisation',
    navActive: 'services',
    metaTitle: 'Shopify Theme Customisation in Liquid | My WorkShop',
    metaDescription: 'Custom Shopify OS 2.0 sections, PDP upgrades, and Dawn customisation in clean Liquid. ₹3,000–₹8,000 tasks or ₹15,000–₹25,000 builds.',
    h1: 'Shopify theme customisation in clean Liquid',
    lead: 'Upgrade Dawn or any Shopify Online Store 2.0 theme with custom sections, product page layouts, swatches, metafield tabs, and cart drawers—without bloated page-builder apps.',
    quickAnswer: 'Jishnu customises existing Shopify themes in clean Liquid, CSS, and lightweight JavaScript. Small single-section upgrades, bug fixes, or custom landing pages cost ₹3,000 (about US$36) to ₹8,000 (about US$95), while full multi-template theme overhauls cost ₹15,000 (about US$180) to ₹25,000 (about US$300).',
    ctaLabel: 'Share your customisation list',
    ctaHref: '/contact',
    waText: 'Hi Jishnu, I need custom Shopify theme customisations on my existing store and want to share my task list.',
    priceRange: '₹3,000–₹25,000',
    serviceSchema: {
      name: 'Shopify Theme Customisation Service',
      serviceType: 'Shopify Liquid Theme Customisation',
      lowPrice: 3000,
      highPrice: 25000,
    },
    keyFacts: [
      { label: 'Small tasks / single section', value: '₹3,000 (about US$36) to ₹8,000 (about US$95)' },
      { label: 'Full multi-page customisation', value: '₹15,000 (about US$180) to ₹25,000 (about US$300)' },
      { label: 'Code quality', value: 'Native Shopify OS 2.0 Liquid sections with schema controls — zero heavy page builders' },
      { label: 'Safe workflow', value: 'Always developed on a duplicate unpublished theme before publishing live' },
      { label: 'Included revisions', value: '2–3 revision rounds + written handover notes within 24–48 hrs' },
    ],
    sections: [
      {
        heading: 'What you can customise without switching themes or paying monthly app fees',
        paragraphs: [
          'Many Shopify stores start on Dawn, Sense, Refresh, or a paid Theme Store template and hit a wall the moment they want a bespoke product page, dynamic metafield accordions, custom color swatches, or a slide-out cart drawer with a free-shipping progress bar. Installing third-party page builders or micro-apps for every small UI tweak adds monthly recurring charges and slows down mobile rendering.',
          'Instead of bolting on heavy scripts, I build native Shopify Online Store 2.0 Liquid sections with full JSON schema controls. That means your team can edit headlines, swap images, toggle visibility, and reorder blocks directly inside Shopify Theme Customizer—while keeping your storefront codebase lean and easy for any future developer to maintain.',
        ],
        bullets: [
          '<b>Product page (PDP) upgrades:</b> Sticky mobile add-to-cart bars, visual shade/fabric swatches, metafield-powered ingredient or care tabs, size-guide modals, and custom trust strips.',
          '<b>Collection & navigation upgrades:</b> Custom mega-menus, mobile filter drawers, quick-add variant selectors on collection cards, and badge rules (New, Bestseller, Sold Out).',
          '<b>Cart drawer improvements:</b> Ajax slide-out cart, free-shipping progress bar, order note box, and native Liquid cross-sell recommendations without recurring app subscriptions.',
          '<b>Custom promotional landing pages:</b> Bespoke campaign templates tailored for Meta or Google Ads traffic, built cleanly in OS 2.0 sections.',
        ],
      },
      {
        heading: 'Transparent pricing by customisation scope',
        alt: true,
        paragraphs: [
          'Before writing a line of Liquid, I review your existing theme code via Shopify Collaborator Access and confirm an exact fixed quote. Nothing is changed on your live theme until you inspect and approve the preview link on a duplicate theme copy.',
        ],
        table: {
          headers: ['Scope Level', 'Typical Examples', 'Fixed Fee (INR / Approx. USD)', 'Typical Turnaround'],
          rows: [
            ['Focused Fixes & Tweaks', 'Header/footer fixes, mobile layout bugs, CSS alignment, font styling, single custom section.', '₹3,000 – ₹8,000 (about US$36 – US$95)', '2 to 4 days'],
            ['Multi-Section Upgrade', 'Custom PDP layout + Ajax cart drawer + custom collection cards + reusable campaign sections.', '₹15,000 – ₹20,000 (about US$180 – US$240)', 'About 7 days'],
            ['Complete Theme Overhaul', 'Full customisation of Home, Collection, Product, Cart, About, and custom landing templates.', '₹20,000 – ₹25,000 (about US$240 – US$300)', '7 to 12 days'],
          ],
        },
      },
      {
        heading: 'How theme customisation works safely on a live Shopify store',
        paragraphs: [
          'You never need to share your owner password or risk breaking an active store taking daily orders. I request a scoped Shopify Collaborator Access link covering Themes and Products/Metafields, duplicate your live theme into a clearly dated staging theme, and build every section cleanly inside that copy.',
          'Across both direct builds like <a href="/projects/sarvam-sari">Sarvam Sari</a> and <a href="/projects/the-pret-co">The Pret Co</a> and confidential white-label agency builds like <a href="/projects/unmaya-beauty">Unmaya Beauty</a>, this duplicate-theme workflow lets founders and agencies preview real products on mobile devices, request 2–3 structured revision rounds, and publish live with zero disruption.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Will my team still be able to edit the custom sections in Shopify Theme Editor?',
        a: 'Yes. Every custom section I write includes a complete Shopify Online Store 2.0 schema block so you can update headings, copy, images, colors, buttons, and section order directly inside the visual Theme Customizer without touching code.',
      },
      {
        q: 'Do you work on paid Shopify themes as well as Dawn?',
        a: 'Yes. I customise Dawn, Sense, Craft, Refresh, and third-party Theme Store themes like Impulse, Prestige, Symmetry, or Shrine—provided you hold a valid theme license.',
      },
      {
        q: 'Can custom Liquid sections replace paid apps I am already paying for?',
        a: 'Often yes. Common UI features like announcement bars, FAQ accordions, size charts, sticky add-to-cart bars, free-shipping cart bars, and simple bundle blocks can be coded directly into your theme so you can cancel overlapping monthly app subscriptions.',
      },
      {
        q: 'How do you access my Shopify store safely?',
        a: 'Through official Shopify Collaborator Access using your store URL and 4-digit collaborator request code. You control exact permissions and can revoke access anytime after handover.',
      },
    ],
    externalSources: [
      { label: 'Shopify Dev — Online Store 2.0 Architecture & Section Schema', url: 'https://shopify.dev/docs/storefronts/themes/architecture/sections' },
    ],
    internalLinks: [
      { href: '/figma-to-shopify', label: 'Figma to Shopify Conversion', note: 'Have finished Figma mockups ready to code?' },
      { href: '/shopify-bundles-without-apps', label: 'Shopify Bundles Without Apps', note: 'Build custom bundle offers directly in Liquid.' },
      { href: '/shopify-speed-optimization', label: 'Shopify Speed Optimization', note: 'Clean up heavy theme scripts for ₹3,000–₹5,000.' },
      { href: '/how-i-work', label: 'How I Work & Handover Checklist', note: 'See collaborator access, timelines, and revision workflow.' },
    ],
  },
  {
    slug: 'shopify-store-redesign',
    crumbLabel: 'Shopify Store Redesign',
    navActive: 'services',
    metaTitle: 'Shopify Store Redesign (OS 2.0 Rebuild) | My WorkShop',
    metaDescription: 'Redesign your Shopify store into a fast, mobile-first Online Store 2.0 theme without losing products or SEO URLs. Fixed ₹15,000–₹25,000.',
    h1: 'Shopify store redesign without losing SEO or live orders',
    lead: 'Turn a cluttered, generic, or slow Shopify template into a focused, brand-authentic Online Store 2.0 storefront—built cleanly on a duplicate theme while your current store stays live.',
    quickAnswer: 'A full Shopify store redesign by Jishnu costs ₹15,000 (about US$180) to ₹25,000 (about US$300), never above ₹25,000. Standard redesigns finish in about 7 days (10 to 12 days for larger stores), keep all your existing products, orders, and URLs intact, and include 2–3 revision rounds.',
    ctaLabel: 'Request a redesign audit & quote',
    ctaHref: '/contact',
    waText: 'Hi Jishnu, I want to redesign my existing Shopify store and would like your feedback and quote.',
    priceRange: '₹15,000–₹25,000',
    serviceSchema: {
      name: 'Shopify Store Redesign Service',
      serviceType: 'Shopify Storefront Redesign and OS 2.0 Upgrade',
      lowPrice: 15000,
      highPrice: 25000,
    },
    keyFacts: [
      { label: 'Redesign fee', value: '₹15,000 (about US$180) to ₹25,000 (about US$300)' },
      { label: 'Downtime', value: 'Zero — developed on an unpublished duplicate theme inside your existing store' },
      { label: 'Data safety', value: 'Existing products, orders, customer accounts, and SEO URLs stay untouched' },
      { label: 'Typical delivery', value: 'About 7 days standard; 10 to 12 days larger multi-template redesigns' },
      { label: 'Revisions & handover', value: '2–3 revision rounds + written handover checklist within 24–48 hrs' },
    ],
    sections: [
      {
        heading: 'Signs your Shopify store needs a structured redesign',
        paragraphs: [
          'Many growing D2C brands launch quickly on a default theme, bolt on half a dozen apps over a year, and end up with mismatched fonts, awkward mobile product pages, crowded headers, and leftover snippet code from uninstalled apps. A redesign is not just changing colors—it is rebuilding the visual hierarchy around how real mobile shoppers actually browse, compare variants, and reach checkout.',
          'Because I handle both clean storefront UI and Liquid development for direct clients—such as <a href="/projects/sarvam-sari">Sarvam Sari</a>, <a href="/projects/sozni-store">Sozni Store</a>, <a href="/projects/tenzy-club">Tenzy Club</a>, and <a href="/projects/the-pret-co">The Pret Co</a>—as well as white-label builds from agency Figma files, you can either bring your own Figma redesign or ask me to design and build the refreshed layout from your brand references.',
        ],
        bullets: [
          '<b>Mobile-first product page hierarchy:</b> Clear gallery ratios, scannable price/variant controls, shipping and return reassurance near the Add to Cart button, and collapsible details instead of endless walls of text.',
          '<b>Navigation & collection clarity:</b> Clean category structure, accessible filter controls, and consistent product card image heights across every grid.',
          '<b>Legacy app & code cleanup:</b> Moving onto a fresh Shopify Online Store 2.0 base strips away orphaned CSS/JS snippets left behind by old themes and uninstalled apps.',
          '<b>Consistent typography & spacing:</b> Replacing patchwork section styles with a unified typographic scale and color palette across Home, Collection, Product, About, and Policy templates.',
        ],
      },
      {
        heading: 'How a safe in-place Shopify redesign works',
        alt: true,
        paragraphs: [
          'You never need to start a brand-new Shopify subscription or export/re-import your order history. A redesign happens directly inside your existing Shopify admin using an unpublished draft theme, keeping every product handle, collection URL, customer record, and active order flow completely undisturbed.',
        ],
        table: {
          headers: ['Step', 'What Happens', 'Your Involvement'],
          rows: [
            ['1. Store Audit & Scope', 'I inspect your current live store, mobile UX friction points, installed apps, and reference brands.', 'Share store URL, goals, and any Figma or reference links.'],
            ['2. Draft Theme Build', 'Fresh Online Store 2.0 theme built privately with custom sections, clean typography, and mobile-first PDP/Cart.', 'Zero downtime while your live store keeps selling.'],
            ['3. Staging Review', 'You receive a private Shopify preview link to test on your own phone and desktop across 2–3 revision rounds.', 'Send consolidated feedback by WhatsApp or Email.'],
            ['4. Launch & Handover', 'We publish the approved draft theme live, re-verify payment/analytics pixels, and send your 24–48 hr written handover checklist.', 'One-click switch with instant rollback to the old theme if ever needed.'],
          ],
        },
      },
      {
        heading: 'Preserving search rankings and ad pixels during a redesign',
        paragraphs: [
          'A visual redesign should strengthen your conversion rate without breaking what is already working in Google Search or paid campaigns. Before publishing the redesigned theme, I verify heading order (one H1 per template), structured data output, image alt text, canonical URLs, and native GA4/Meta pixel connections so tracking remains continuous on launch day.',
          'If your store is currently paying for multiple UI apps that can be replaced by clean Liquid sections—such as sticky Add to Cart, FAQ accordions, or announcement bars—we consolidate them during the redesign so your store runs leaner after launch.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Will I lose my existing orders, customers, or products during a redesign?',
        a: 'No. Your products, variants, customers, and order history live in Shopify admin independently of your theme. I build the redesigned theme as an unpublished draft inside your existing store and publish it only when approved.',
      },
      {
        q: 'Do I need Figma designs before hiring you for a redesign?',
        a: 'No. If you or your agency already have Figma files, I convert them faithfully. If you do not have Figma designs, I can design and build the refreshed layout directly from your brand assets and reference stores within the same ₹15,000–₹25,000 range.',
      },
      {
        q: 'Can I roll back to my old design if needed?',
        a: 'Yes. Your previous live theme stays saved inside Shopify Theme Library as a backup copy, so rolling back takes one click if you ever need to compare anything.',
      },
      {
        q: 'How long does a full Shopify store redesign take?',
        a: 'A standard store redesign takes about 7 days from finalized scope and assets. Larger stores with custom landing pages, complex variant systems, or heavy metafield setups take 10 to 12 days.',
      },
    ],
    externalSources: [
      { label: 'Shopify Help — Managing & Publishing Themes Safely', url: 'https://help.shopify.com/en/manual/online-store/themes/managing-themes' },
    ],
    internalLinks: [
      { href: '/projects', label: 'View All 8 Live Shopify Projects', note: 'Inspect direct and white-label storefronts built by Jishnu.' },
      { href: '/shopify-cost-calculator', label: 'Shopify Store Cost Calculator', note: 'Estimate your exact redesign scope from ₹15,000 to ₹25,000.' },
      { href: '/shopify-speed-optimization', label: 'Shopify Speed Optimization', note: 'Only need speed cleanup without a full visual redesign?' },
      { href: '/resources', label: 'Pre-Launch QA Checklist PDF', note: 'Download the full device and checkout QA checklist.' },
    ],
  },
  {
    slug: 'shopify-seo-setup',
    crumbLabel: 'Shopify SEO Setup',
    navActive: 'services',
    metaTitle: 'Shopify Technical SEO Setup Service | My WorkShop',
    metaDescription: 'Technical Shopify SEO: clean titles, meta tags, Product & FAQ JSON-LD schema, canonicals, and Search Console setup. Fixed ₹3,000–₹8,000.',
    h1: 'Shopify technical SEO setup for clean indexing',
    lead: 'Fix duplicate collection URLs, missing Product schema, messy heading hierarchies, and blank metadata so Google and AI search engines understand every product you sell.',
    quickAnswer: 'Standalone Shopify technical SEO setup costs ₹3,000 (about US$36) to ₹8,000 (about US$95) depending on store size, and foundational technical SEO is already included in every ₹15,000–₹25,000 store build. I focus on clean technical fundamentals—never fake ranking guarantees.',
    ctaLabel: 'Request a technical SEO check',
    ctaHref: '/contact',
    waText: 'Hi Jishnu, I want to set up clean technical SEO and structured data on my Shopify store.',
    priceRange: '₹3,000–₹8,000',
    serviceSchema: {
      name: 'Shopify Technical SEO Setup Service',
      serviceType: 'Shopify Technical SEO and Structured Data Configuration',
      lowPrice: 3000,
      highPrice: 8000,
    },
    keyFacts: [
      { label: 'Standalone SEO setup', value: '₹3,000 (about US$36) to ₹8,000 (about US$95)' },
      { label: 'Included in new builds', value: 'Core on-page & technical SEO included in ₹15,000–₹25,000 stores' },
      { label: 'Focus areas', value: 'Metadata, heading order, canonicals, JSON-LD schema, alt text, sitemap & Search Console' },
      { label: 'Turnaround', value: 'Typically 2 to 4 days for standalone technical setup' },
      { label: 'Honest policy', value: 'Zero fabricated ranking promises or shady backlink schemes' },
    ],
    sections: [
      {
        heading: 'Common technical SEO issues on Shopify stores',
        paragraphs: [
          'Shopify handles basic hosting, SSL, and automatic XML sitemaps well out of the box, but default themes and rushed setups frequently leave behind silent technical issues that limit organic discovery. Common problems include product links inside collections pointing to duplicate <code>/collections/name/products/item</code> URLs instead of canonical <code>/products/item</code> URLs, multiple H1 tags on the homepage, missing Product or Breadcrumb structured data, and unoptimized product image alt attributes.',
          'Rather than installing bloated monthly SEO apps that inject duplicate JSON-LD or clutter your Liquid files, I configure clean native Liquid templates and Shopify metadata directly inside your theme.',
        ],
        bullets: [
          '<b>Clean title & meta templates:</b> Unique, readable title tags and meta descriptions for Home, primary Collections, top Products, About, and Blog posts.',
          '<b>Heading hierarchy cleanup:</b> Ensuring every template uses a single clear H1 followed by logical H2 and H3 subheadings (fixing themes that wrap the store logo in an H1).',
          '<b>Validated JSON-LD structured data:</b> Clean Organization, WebSite, Product (price, currency, availability, SKU), BreadcrumbList, and FAQPage schema without duplicate app conflicts.',
          '<b>Internal link & URL hygiene:</b> Fixing canonical product URL references inside collection grids, cleaning broken internal links, and verifying <code>/sitemap.xml</code> and <code>/robots.txt</code>.',
          '<b>Search Console & analytics wiring:</b> Submitting your sitemap in Google Search Console, checking index coverage errors, and confirming clean GA4 tracking.',
        ],
      },
      {
        heading: 'What technical SEO setup covers vs ongoing content marketing',
        alt: true,
        paragraphs: [
          'I believe in stating scope clearly upfront. Technical SEO setup fixes the foundation of your Shopify store so crawlers, shoppers, and answer engines can index and understand your catalogue accurately. Long-term organic rankings also depend on your product demand, ongoing blog content, and external brand authority—no honest developer can guarantee a #1 Google position.',
        ],
        table: {
          headers: ['Area', 'Included in Technical SEO Setup', 'Requires Ongoing Marketing / Separate Scope'],
          rows: [
            ['Theme & Code', 'Single H1 per page, clean semantic HTML, canonical product links, Breadcrumb & Product JSON-LD.', 'Custom multi-language hreflang expansion across separate domains.'],
            ['Metadata & Media', 'Title/meta optimization for key pages & top collections/products, descriptive image alt text.', 'Writing weekly long-form blog articles or ongoing PR/link building.'],
            ['Indexing & Speed', 'Google Search Console setup, sitemap submission, 404 redirect cleanup, script hygiene.', 'Paid search (Google Ads) campaign management.'],
          ],
        },
      },
      {
        heading: 'Why clean Liquid SEO beats monthly SEO plugins',
        paragraphs: [
          'Many store owners pay recurring monthly fees for Shopify SEO apps that mainly rewrite alt tags in bulk or inject extra JavaScript to output JSON-LD after page load. Writing clean Liquid schema directly into your theme renders structured data immediately in the initial server HTML, avoids recurring app fees, and keeps your store faster on mobile connections.',
          'If you also want to clean up slow third-party scripts and oversized hero images alongside technical SEO, pair this with my <a href="/shopify-speed-optimization">Shopify Speed Optimization</a> service (₹3,000–₹5,000).',
        ],
      },
    ],
    faqs: [
      {
        q: 'Do you guarantee first-page Google rankings?',
        a: 'No—any developer promising guaranteed #1 rankings is guessing. I guarantee clean, validated technical SEO fundamentals (metadata, schema, canonicals, heading hierarchy, Search Console indexing) following Google Search Central documentation.',
      },
      {
        q: 'Do I need a paid Shopify SEO app after this setup?',
        a: 'In most cases, no. Native Shopify title/meta fields combined with clean Liquid JSON-LD templates handle core technical SEO without paying monthly app fees.',
      },
      {
        q: 'Is technical SEO included when you build a new store from scratch?',
        a: 'Yes. Every ₹15,000–₹25,000 store build includes clean semantic headings, core metadata, Breadcrumb/Product structured data, image alt attributes, and sitemap/Search Console readiness.',
      },
      {
        q: 'Can you fix duplicate JSON-LD errors reported in Google Search Console?',
        a: 'Yes. Duplicate Product or Organization schema usually happens when a theme and a reviews/SEO app both inject JSON-LD. I audit the rendered HTML and consolidate it into one clean, valid schema block.',
      },
    ],
    externalSources: [
      { label: 'Google Search Central — SEO Starter Guide', url: 'https://developers.google.com/search/docs/fundamentals/seo-starter-guide' },
      { label: 'Shopify Help — Improving SEO on Shopify', url: 'https://help.shopify.com/en/manual/promoting-marketing/seo' },
    ],
    internalLinks: [
      { href: '/shopify-speed-optimization', label: 'Shopify Speed Optimization', note: 'Remove slow app scripts and tune image loading.' },
      { href: '/shopify-migration', label: 'Shopify Migration Service', note: 'Protect SEO rankings with 301 redirects when switching platforms.' },
      { href: '/glossary', label: 'Shopify & E-Commerce Glossary', note: 'Plain-English definitions of Liquid, OS 2.0, and technical terms.' },
      { href: '/resources', label: 'Shopify Launch Checklist PDF', note: 'Free pre-launch SEO and store setup checklist.' },
    ],
  },
  {
    slug: 'shopify-maintenance-plans',
    crumbLabel: 'Shopify Maintenance Plans',
    navActive: 'services',
    metaTitle: 'Shopify Maintenance Plans (From ₹5,000/mo) | My WorkShop',
    metaDescription: 'Ongoing Shopify & WordPress maintenance, banner swaps, Liquid tweaks, and bug fixes directly from Jishnu. Plans start from ₹5,000/month.',
    h1: 'Shopify maintenance & ongoing support plans',
    lead: 'Have a reliable developer on standby for seasonal campaign banners, product uploads, Liquid tweaks, bug fixes, and monthly speed hygiene—starting from ₹5,000/month.',
    quickAnswer: 'Monthly Shopify and WordPress maintenance plans with Jishnu start from ₹5,000 (about US$60) per month with direct WhatsApp and email access, replies within 10 minutes to 5 hours seven days a week, and no long-term lock-in contracts.',
    ctaLabel: 'Start a maintenance plan',
    ctaHref: '/contact',
    waText: 'Hi Jishnu, I would like to discuss a monthly Shopify maintenance and support plan starting from ₹5,000/month.',
    priceRange: 'From ₹5,000/month',
    serviceSchema: {
      name: 'Shopify and WordPress Monthly Maintenance and Support',
      serviceType: 'E-Commerce Website Maintenance and Support',
      lowPrice: 5000,
      highPrice: 15000,
    },
    keyFacts: [
      { label: 'Starting fee', value: 'From ₹5,000 (about US$60) per month' },
      { label: 'Direct response time', value: '10 minutes to 5 hours, 7 days a week (IST with global overlap)' },
      { label: 'Contract terms', value: 'Month-to-month — pause or cancel before the next billing cycle' },
      { label: 'Works for', value: 'Direct D2C brands and agencies needing overflow retainer support' },
      { label: 'One-off option', value: 'Prefer no retainer? One-off bug fixes & tweaks cost ₹3,000–₹8,000' },
    ],
    sections: [
      {
        heading: 'What monthly maintenance actually covers',
        paragraphs: [
          'Launching a Shopify or WordPress store is day one—not the finish line. Festive sales need new homepage banners, product drops require clean collection merchandising, third-party app updates occasionally break mobile spacing, and checkout promotions need testing before paid ads go live. Instead of hunting for a new freelancer every time something small needs fixing, a monthly maintenance retainer gives you direct WhatsApp and email access to the same developer who knows your theme inside out.',
          'Every maintenance task is tested on a duplicate preview theme first when touching Liquid or CSS code, so live shoppers never see half-finished edits.',
        ],
        bullets: [
          '<b>Campaign & merchandising updates:</b> Swapping homepage hero banners, launching seasonal collection strips, updating announcement bars, and uploading new product listings or lookbooks.',
          '<b>Bug fixes & layout repairs:</b> Fixing mobile alignment quirks, variant selector glitches, broken links, or styling conflicts introduced by third-party app updates.',
          '<b>Small Liquid & section enhancements:</b> Adding trust strips, FAQ blocks, promo badges, metafield displays, or minor landing-page adjustments.',
          '<b>Monthly hygiene & backups:</b> Theme zip backups before edits, unused app script cleanup, WordPress plugin/core updates (for WordPress clients), and basic checkout flow verification.',
        ],
      },
      {
        heading: 'Comparing monthly maintenance vs one-off fixes',
        alt: true,
        paragraphs: [
          'Not every store needs a monthly retainer right away. If you only change banners twice a year, paying per task makes more sense. If you run active Meta/Google ads, launch monthly drops, or manage multiple client stores as an agency, a retainer keeps turnaround fast and predictable.',
        ],
        table: {
          headers: ['Option', 'Best For', 'Pricing', 'How Work Is Handled'],
          rows: [
            ['Monthly Maintenance Plan', 'Active D2C brands & agencies needing regular updates, quick fixes, and priority support.', 'From ₹5,000 (about US$60) / month', 'Direct WhatsApp/email queue, monthly backups, proactive checks, no lock-in.'],
            ['One-Off Bug Fix / Landing Page', 'Occasional single-task updates or standalone campaign pages.', '₹3,000 – ₹8,000 (about US$36 – US$95)', 'Fixed upfront quote per task; 50% upfront, 50% on approval.'],
            ['Standalone Speed Cleanup', 'Stores slowed down by old app scripts and unoptimized assets.', '₹3,000 – ₹5,000 (about US$36 – US$60)', 'Focused performance pass on a duplicate theme copy.'],
          ],
        },
      },
      {
        heading: 'Direct communication without ticket queues or account managers',
        paragraphs: [
          'When you send a screenshot or short voice note on WhatsApp or email, it goes directly to Jishnu—not a support desk that takes three days to forward a ticket. I work full-time from Kochi, Kerala (IST, UTC+5:30), adjust hours to overlap with clients in the US, UK, Europe, UAE, and Australia, and reply within 10 minutes to 5 hours seven days a week.',
          'For agencies supporting multiple post-launch Shopify clients, maintenance retainers also work white-label under NDA—your client messages your agency, you forward the task, and I ship the fix cleanly on staging.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Are there long-term lock-in contracts on maintenance plans?',
        a: 'No. Maintenance plans run month-to-month starting from ₹5,000 (about US$60)/month. You can pause or stop before the next monthly cycle whenever you want.',
      },
      {
        q: 'Do you maintain Shopify stores that another developer or agency built?',
        a: 'Yes. Before starting, I take a quick look at your existing theme via Shopify Collaborator Access to verify code health and confirm the right monthly plan.',
      },
      {
        q: 'Does the ₹5,000/month plan include a complete store redesign?',
        a: 'Monthly maintenance covers ongoing updates, small sections, bug fixes, campaign changes, and hygiene checks. A full store redesign or brand-new store build is quoted separately within ₹15,000–₹25,000.',
      },
      {
        q: 'Do you also offer monthly maintenance for WordPress and WooCommerce sites?',
        a: 'Yes. For WordPress and WooCommerce sites, monthly maintenance includes safe staging/backup checks, core and plugin updates, security hygiene, and content/layout updates starting from ₹5,000/month.',
      },
    ],
    externalSources: [
      { label: 'Shopify Help — Backing Up & Duplicating Your Theme', url: 'https://help.shopify.com/en/manual/online-store/themes/managing-themes/duplicating-themes' },
    ],
    internalLinks: [
      { href: '/pricing', label: 'Full My WorkShop Pricing Page', note: 'See all build, speed, fix, and maintenance tiers side by side.' },
      { href: '/shopify-theme-customization', label: 'Shopify Theme Customisation', note: 'Need a larger one-off Liquid section or template upgrade?' },
      { href: '/agency-partner', label: 'White-Label Agency Partner', note: 'Use My WorkShop as your quiet post-launch dev arm.' },
      { href: '/how-i-work', label: 'How I Work', note: 'Communication cadence, time-zone overlap, and handover process.' },
    ],
  },
  {
    slug: 'shopify-bundles-without-apps',
    crumbLabel: 'Shopify Bundles Without Apps',
    navActive: 'services',
    metaTitle: 'Shopify Bundles Without Apps (Liquid) | My WorkShop',
    metaDescription: 'Build Buy 2 Get 1, quantity breaks, and Frequently Bought Together Shopify bundles natively in Liquid—zero monthly bundle app fees.',
    h1: 'Shopify bundles without paid monthly apps',
    lead: 'Increase average order value with custom Liquid bundle builders, quantity breaks, and "complete the look" add-ons—without paying recurring app fees or loading slow third-party widgets.',
    quickAnswer: 'Jishnu builds custom native Shopify bundle sections—such as Build-a-Box, Buy 2 Save X%, tiered volume discounts, and Frequently Bought Together—using Shopify Liquid, AJAX Cart API, and native Automatic Discounts. Standalone bundle features cost ₹3,000 to ₹8,000 (about US$36 to US$95), or can be included inside a ₹15,000–₹25,000 store build.',
    ctaLabel: 'Build your custom bundle feature',
    ctaHref: '/contact',
    waText: 'Hi Jishnu, I want to add custom Shopify bundle offers in Liquid without paying monthly app fees.',
    priceRange: '₹3,000–₹8,000',
    serviceSchema: {
      name: 'Custom Shopify Bundles in Liquid Without Apps',
      serviceType: 'Shopify Native Liquid Bundle Development',
      lowPrice: 3000,
      highPrice: 8000,
    },
    keyFacts: [
      { label: 'Standalone bundle feature', value: '₹3,000 (about US$36) to ₹8,000 (about US$95) one-time fee' },
      { label: 'Monthly app fees', value: '₹0 — powered by native Liquid, Cart API, and Shopify Discounts' },
      { label: 'Performance benefit', value: 'Zero external widget iframes or heavy third-party JavaScript bundles' },
      { label: 'Editable in admin', value: 'Pick bundle products, titles, and badges via Shopify Theme Editor / Metafields' },
      { label: 'Typical delivery', value: '2 to 4 days standalone, or included inside a 7-day full store build' },
    ],
    sections: [
      {
        heading: 'Why third-party bundle apps hurt margins and mobile page speed',
        paragraphs: [
          'For beauty, skincare, fashion, and D2C brands, bundling is one of the cleanest ways to lift average order value and offset shipping or ad costs. Yet many stores immediately install a paid bundle app that charges a monthly fee (or a percentage of bundle revenue), injects external CSS/JS scripts that clash with your brand typography, and flickers into view seconds after the product page loads.',
          'Because Shopify already includes native Automatic Discounts, Buy X Get Y rules, Shopify Bundles (free first-party app for fixed SKU kits), and a fast AJAX Cart API (<code>/cart/add.js</code>), most front-end bundle UIs can be coded directly inside your theme as a lightweight Liquid section.',
        ],
        bullets: [
          '<b>Tiered quantity breaks:</b> Clean radio cards on the product page (e.g., Buy 1, Buy 2 & Save 10%, Buy 3 & Save 15%) paired with native Shopify Automatic Discounts—works seamlessly at checkout.',
          '<b>Frequently Bought Together / Complete the Routine:</b> Checkbox add-ons powered by product metafields (great for pairing a lip balm with a scrub, or a saree with a matching blouse piece) that add all selected variants to the cart drawer in one click.',
          '<b>Pick-Your-Shades / Mini Combo Builder:</b> Let shoppers select 2 or 3 shades or sizes on a single product page and add them together with real per-SKU inventory tracking.',
          '<b>In-cart upsell strip:</b> Lightweight native cross-sell cards inside the slide-out cart drawer that help buyers reach your free-shipping threshold.',
        ],
      },
      {
        heading: 'Native Liquid bundles vs paid third-party bundle apps',
        alt: true,
        paragraphs: [
          'Native Liquid bundles cover the majority of D2C merchandising needs cleanly. However, I will always tell you honestly when a dedicated Shopify app or Shopify Functions is actually better—for example, if you need complex multi-warehouse ERP kit splitting or subscription-only recurring boxes.',
        ],
        table: {
          headers: ['Factor', 'Custom Liquid Bundle (One-Time Build)', 'Typical Paid Bundle App'],
          rows: [
            ['Ongoing Monthly Fee', '₹0/month after one-time development fee (₹3,000–₹8,000).', 'Recurring monthly subscription or % of upsell revenue.'],
            ['Visual Match', '100% matched to your exact fonts, colors, and Figma UI.', 'Generic widget styling that often requires CSS overrides.'],
            ['Page Load Impact', 'Server-rendered Liquid + tiny native fetch to /cart/add.js.', 'External scripts, extra stylesheets, and layout shift on load.'],
            ['Inventory Sync', 'Adds individual variant IDs directly so real SKU stock deducts accurately.', 'Sometimes creates synthetic duplicate SKUs that complicate fulfillment.'],
          ],
        },
      },
      {
        heading: 'Built to stay editable for your marketing team',
        paragraphs: [
          'Every custom bundle block I build connects cleanly to Shopify Metafields and OS 2.0 section settings. When you launch a new festive combo or want to swap the upsell product inside a beauty routine, you just pick the new product inside Shopify Admin—no developer needed for everyday campaign changes.',
          'I also pair bundle builds with clean mobile checkout testing so discount codes, COD/prepaid rules, and free-shipping thresholds behave predictably before you send paid traffic.',
        ],
      },
    ],
    faqs: [
      {
        q: 'How are discounts applied at checkout without a paid bundle app?',
        a: 'Shopify natively supports Automatic Percentage Discounts, Fixed-Amount Discounts, and Buy X Get Y discounts inside Shopify Admin. For fixed multi-SKU kits, Shopify also offers its free official Shopify Bundles app which integrates cleanly with custom Liquid UI.',
      },
      {
        q: 'Will inventory still track accurately for each individual item in a bundle?',
        a: 'Yes. Because the custom Liquid button submits the real variant IDs via Shopify’s native AJAX Cart API (or official fixed-bundle components), each individual product SKU deducts from inventory cleanly for shipping and warehouse fulfillment.',
      },
      {
        q: 'Can this work on Dawn or my existing paid Shopify theme?',
        a: 'Yes. I build custom bundle sections on a duplicate copy of your current theme so they inherit your exact typography, button styles, and cart drawer refresh events.',
      },
      {
        q: 'What if I want bundles included in a brand-new Shopify store?',
        a: 'Custom native bundle sections can be built right into a new ₹15,000–₹25,000 (about US$180–US$300) store build from day one so you launch without app bloat.',
      },
    ],
    externalSources: [
      { label: 'Shopify Dev — AJAX Cart API Reference', url: 'https://shopify.dev/docs/api/ajax/reference/cart' },
      { label: 'Shopify Help — Automatic Discounts & Buy X Get Y', url: 'https://help.shopify.com/en/manual/discounts/automatic-discounts' },
    ],
    internalLinks: [
      { href: '/shopify-for-beauty-brands', label: 'Shopify for Beauty Brands', note: 'See how routine builders and shade combos work for beauty D2C.' },
      { href: '/shopify-theme-customization', label: 'Shopify Theme Customisation', note: 'Explore other native Liquid sections you can add.' },
      { href: '/shopify-speed-optimization', label: 'Shopify Speed Optimization', note: 'Replace slow apps and clean up theme scripts.' },
      { href: '/cod-rto-profit-calculator', label: 'COD vs Prepaid RTO Calculator', note: 'Model how higher bundle AOV protects your shipping margins.' },
    ],
  },
  {
    slug: 'woocommerce-developer-india',
    crumbLabel: 'WooCommerce Developer India',
    navActive: 'services',
    metaTitle: 'WooCommerce Developer India (₹15k–₹25k) | My WorkShop',
    metaDescription: 'Hire Jishnu, a freelance WooCommerce developer in India for custom WordPress stores, Razorpay/UPI & Stripe checkout. Fixed ₹15,000–₹25,000.',
    h1: 'Freelance WooCommerce developer in India',
    lead: 'Own your WordPress + WooCommerce storefront outright with zero mandatory monthly platform fees—built cleanly for Indian and global businesses from ₹15,000 to ₹25,000.',
    quickAnswer: 'Jishnu builds custom, ready-to-order WooCommerce stores on WordPress from Kochi, Kerala (IST) for ₹15,000 (about US$180) to ₹25,000 (about US$300), never above ₹25,000. Standard stores deliver in about 7 days (10 to 12 days larger), with 50% upfront, 50% before handover, and 100% ownership on your own hosting.',
    ctaLabel: 'Request a WooCommerce quote',
    ctaHref: '/contact',
    waText: 'Hi Jishnu, I am looking for a freelance WooCommerce developer in India and would like to share my store scope.',
    priceRange: '₹15,000–₹25,000',
    serviceSchema: {
      name: 'Freelance WooCommerce Store Development India',
      serviceType: 'WooCommerce and WordPress E-Commerce Development',
      lowPrice: 15000,
      highPrice: 25000,
    },
    keyFacts: [
      { label: 'Ready-to-order store', value: '₹15,000 (about US$180) to ₹25,000 (about US$300)' },
      { label: 'Landing pages / fixes', value: '₹3,000 (about US$36) to ₹8,000 (about US$95)' },
      { label: 'Maintenance option', value: 'From ₹5,000 (about US$60) / month (updates, backups & support)' },
      { label: 'Delivery timeline', value: 'About 7 days standard; 10 to 12 days larger builds' },
      { label: 'Ownership', value: '100% yours on your own WordPress hosting and domain' },
    ],
    sections: [
      {
        heading: 'When WooCommerce makes more sense than a hosted platform',
        paragraphs: [
          'While Shopify is a strong default for pure D2C brands that want hands-off hosting, WooCommerce remains the smartest fit when you want full ownership of your database, zero recurring platform transaction surcharges, deep WordPress content/blogging capabilities, or custom B2B enquiry workflows alongside standard checkout.',
          'The biggest risk with WooCommerce is bloated execution—installing 35 overlapping plugins and heavy multipurpose themes that crawl on mobile. I build lean WooCommerce stores using minimal, well-maintained plugins, clean responsive CSS, proper caching guidance, and verified payment gateways for India (Razorpay, Cashfree, PhonePe, UPI, COD) or international markets (Stripe, PayPal).',
        ],
        bullets: [
          '<b>Lean plugin architecture:</b> Only essential, reputable extensions so your store stays secure, fast, and easy to update without breaking layouts.',
          '<b>Indian & global checkout setup:</b> Razorpay, UPI, COD rules, GST invoice compatibility, Shiprocket/courier options for India—or Stripe and PayPal for international buyers.',
          '<b>Content + commerce in one dashboard:</b> Ideal for service businesses selling digital/physical add-ons, content-heavy brands, custom B2B catalogues, and agencies serving WordPress-first clients.',
          '<b>White-label agency execution:</b> Confidential NDA builds from your agency’s Figma designs so your WordPress retainers stay profitable.',
        ],
      },
      {
        heading: 'What is included vs excluded in a WooCommerce store build',
        alt: true,
        paragraphs: [
          'Just like my Shopify projects, WooCommerce build fees stay strictly within ₹15,000 to ₹25,000 (about US$180 to US$300) and never exceed ₹25,000. Larger multi-vendor or complex ERP scopes are broken into structured phases.',
        ],
        table: {
          headers: ['Included in My WorkShop Build Fee', 'Paid Directly by Store Owner (At Cost)'],
          rows: [
            ['Custom responsive storefront (Home, Shop, Category, Product, Cart, Checkout, About, Contact)', 'Domain registration & renewal'],
            ['Product & category upload, attributes, variations, and clean filter setup', 'WordPress web hosting & SSL (e.g. VPS or managed WordPress host)'],
            ['Payment gateway & shipping zone setup + test order verification', 'Optional premium paid plugins (only if your scope requires them)'],
            ['Core technical SEO setup, security basics, 2–3 revision rounds, and 24–48 hr written handover checklist', 'Ongoing monthly maintenance (optional, from ₹5,000/month)'],
          ],
        },
      },
      {
        heading: 'How your WooCommerce build stays fast, secure, and easy to manage',
        paragraphs: [
          'Every WooCommerce build starts on a clean staging setup so we can test variable products, coupons, shipping rules, transactional emails, and checkout flows end-to-end before pointing your live domain. I configure clean image sizing, caching compatibility, and basic WordPress hardening so your store stays dependable without requiring constant troubleshooting.',
          'Once your store passes 2–3 structured revision rounds and a real test order, you receive full admin ownership plus a written handover checklist within 24–48 hours covering product uploads, order dispatch, and safe plugin backup habits.',
          'Because I build both Shopify and WordPress/WooCommerce stores at the exact same ₹15,000–₹25,000 fee, I have zero incentive to push the wrong platform. If you do not want to manage hosting renewals or plugin updates—or if you want managed Shopify checkout—I will tell you upfront to pick Shopify. Compare both side by side on <a href="/shopify-vs-woocommerce-india">Shopify vs WooCommerce (India)</a>.',
        ],
      },
    ],
    faqs: [
      {
        q: 'How much does a custom WooCommerce store cost in India?',
        a: 'At My WorkShop, a custom ready-to-order WooCommerce store costs ₹15,000 (about US$180) to ₹25,000 (about US$300), never above ₹25,000. Hosting, domain, and any optional paid plugins are paid directly by you to the providers.',
      },
      {
        q: 'Can you integrate UPI, Razorpay, and Shiprocket on WooCommerce?',
        a: 'Yes. I configure Indian payment gateways (Razorpay, Cashfree, UPI, COD) and shipping integrations like Shiprocket—as well as Stripe and PayPal for international stores.',
      },
      {
        q: 'Who handles WordPress and WooCommerce updates after launch?',
        a: 'You receive a written handover checklist within 24–48 hours showing how to manage products, orders, and routine backups yourself. If you prefer hands-off monthly updates and support, maintenance plans start from ₹5,000/month.',
      },
      {
        q: 'Can you migrate my WooCommerce store to Shopify later if I outgrow it?',
        a: 'Yes. I handle both WooCommerce builds and full WooCommerce-to-Shopify migrations with 301 redirect protection.',
      },
    ],
    externalSources: [
      { label: 'WooCommerce Official Documentation', url: 'https://woocommerce.com/documentation/' },
      { label: 'WordPress Developer Resources', url: 'https://developer.wordpress.org/' },
    ],
    internalLinks: [
      { href: '/wordpress-developer-india', label: 'WordPress Developer India', note: 'Explore business websites and custom WordPress builds.' },
      { href: '/shopify-vs-woocommerce-india', label: 'Shopify vs WooCommerce (India)', note: 'Side-by-side cost and maintenance comparison.' },
      { href: '/shopify-vs-wordpress', label: 'Shopify vs WordPress Guide', note: 'When to pick WordPress + WooCommerce vs Shopify.' },
      { href: '/shopify-migration', label: 'WooCommerce to Shopify Migration', note: 'Looking to move an existing WooCommerce store to Shopify?' },
    ],
  },
];
