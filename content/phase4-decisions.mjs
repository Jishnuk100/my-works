export const phase4DecisionPages = [
  {
    slug: 'shopify-vs-wordpress',
    crumbLabel: 'Shopify vs WordPress',
    navActive: 'services',
    parentCrumb: { name: 'Services', url: 'https://my-work-shop.vercel.app/services', href: '/services' },
    metaTitle: 'Shopify vs WordPress: Honest Comparison | My WorkShop',
    metaDescription: 'Honest developer comparison of Shopify vs WordPress (+ WooCommerce): setup cost, hosting, checkout, SEO, and when to choose each.',
    h1: 'Shopify vs WordPress: an honest developer comparison',
    lead: 'Because I build both Shopify and WordPress websites for the exact same ₹15,000–₹25,000 fee, here is an unbiased breakdown of when each platform wins—and when it becomes a headache.',
    quickAnswer: 'Choose Shopify if your main goal is selling physical D2C products with hands-off hosting, reliable checkout, and minimal technical upkeep. Choose WordPress (with or without WooCommerce) if your site is content-heavy, service-led, B2B/enquiry-driven, or requires full hosting and database ownership without recurring platform subscriptions.',
    ctaLabel: 'Ask Jishnu which fits your project',
    ctaHref: '/contact',
    waText: 'Hi Jishnu, I am deciding between Shopify and WordPress for my project and would like your honest recommendation.',
    priceRange: '₹15,000–₹25,000',
    keyFacts: [
      { label: 'My WorkShop build fee', value: '₹15,000–₹25,000 (about US$180–US$300) for either platform' },
      { label: 'Best for pure D2C stores', value: 'Shopify (hosted security, fast native checkout, simple inventory)' },
      { label: 'Best for service / content sites', value: 'WordPress (full layout freedom, strong CMS, zero Shopify monthly fee)' },
      { label: 'Delivery time', value: 'About 7 days standard; 10 to 12 days larger builds' },
      { label: 'Zero bias', value: 'Same development price for both — I recommend whichever saves you hassle' },
    ],
    sections: [
      {
        heading: 'Side-by-side comparison: Shopify vs WordPress (+ WooCommerce)',
        paragraphs: [
          'Founders frequently hear biased advice because Shopify-only developers pitch Shopify to everyone and WordPress-only developers pitch WordPress to everyone. Both platforms are proven globally, but they optimize for very different workflows.',
        ],
        table: {
          headers: ['Decision Factor', 'Shopify (Online Store 2.0)', 'WordPress (+ Optional WooCommerce)'],
          rows: [
            ['Primary Strength', 'Dedicated e-commerce platform built for fast checkout, inventory, orders, and shipping.', 'Content management system ideal for service websites, blogs, directories, B2B, and adaptable WooCommerce stores.'],
            ['Hosting & Security', 'Fully hosted by Shopify (SSL, server uptime, PCI compliance handled automatically).', 'You choose and manage web hosting, SSL renewals, backups, and security updates.'],
            ['Monthly Platform Cost', 'Recurring Shopify plan fee + optional paid apps.', 'Web hosting fee only; core WordPress & WooCommerce software is open-source (free).'],
            ['Everyday Editing', 'Visual Theme Customizer for sections; simple product/order dashboard.', 'Block Editor (Gutenberg) or custom templates; deep publishing tools for blogs and custom post types.'],
            ['Maintenance Effort', 'Very low — no core software or security patches to install manually.', 'Moderate — requires periodic WordPress core, theme, and plugin updates (or ₹5,000/mo maintenance).'],
            ['My WorkShop Build Fee', '₹15,000 – ₹25,000 (about US$180 – US$300)', '₹15,000 – ₹25,000 (about US$180 – US$300)'],
          ],
        },
      },
      {
        heading: 'When you should pick Shopify without hesitation',
        alt: true,
        bullets: [
          '<b>You are launching a physical-product D2C brand:</b> Beauty, fashion, sarees, food, jewellery, or outdoor gear where checkout conversion and inventory sync are mission-critical.',
          '<b>You do not have an in-house technical team:</b> You never want to wake up to a broken checkout caused by a conflicting WordPress plugin update.',
          '<b>You plan to run Meta/Google Ads right away:</b> Native Shopify checkout, clean GA4/Meta integrations, and fast mobile product pages minimize friction for paid traffic.',
          '<b>You are an agency delivering client stores:</b> Clients find Shopify Admin intuitive after handover, reducing post-launch support tickets for your agency.',
        ],
      },
      {
        heading: 'When WordPress (or WooCommerce) is the smarter choice',
        bullets: [
          '<b>You run a service business, agency, clinic, consultancy, or portfolio:</b> WordPress handles multi-page service architectures, case studies, booking embeds, and editorial blogs cleanly without paying monthly Shopify fees.',
          '<b>Content & SEO publishing is your core engine:</b> WordPress offers deep editorial workflows, custom post types, and total URL structure freedom.',
          '<b>You want full code and database ownership:</b> Self-hosted WordPress + WooCommerce gives you complete control over server environment, custom B2B enquiry catalogues, and zero platform lock-in.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Which platform is better for SEO — Shopify or WordPress?',
        a: 'Both can rank well when configured cleanly. WordPress offers more URL structure freedom (no fixed /products/ or /collections/ prefixes) and deeper blogging tools, while Shopify provides reliable speed, automatic sitemaps, and clean Product schema out of the box.',
      },
      {
        q: 'Is WordPress cheaper than Shopify over 12 months?',
        a: 'For a service website or low-volume store, WordPress hosting is often cheaper than a monthly Shopify subscription. For an active D2C brand, the time and maintenance saved by Shopify’s managed hosting and checkout frequently outweighs the monthly plan fee.',
      },
      {
        q: 'Can I move from WordPress/WooCommerce to Shopify later?',
        a: 'Yes. I handle full WooCommerce-to-Shopify migrations including product/customer transfer and 301 URL redirects so existing SEO rankings carry over cleanly.',
      },
      {
        q: 'Can you build a WordPress corporate site and a separate Shopify store under one brand?',
        a: 'Yes—some content-heavy brands run WordPress on their main domain and Shopify on a shop subdomain, though for most small businesses keeping everything on one platform is simpler and stronger for SEO.',
      },
    ],
    externalSources: [
      { label: 'Shopify Official Platform Overview', url: 'https://www.shopify.com/online' },
      { label: 'WordPress.org Official Documentation', url: 'https://wordpress.org/documentation/' },
    ],
    internalLinks: [
      { href: '/shopify-vs-woocommerce-india', label: 'Shopify vs WooCommerce (India)', note: 'Deep dive into Indian UPI, COD, GST, and hosting costs.' },
      { href: '/shopify-vs-wix', label: 'Shopify vs Wix Comparison', note: 'Also comparing Wix? Read the side-by-side breakdown.' },
      { href: '/wordpress-developer-india', label: 'WordPress Developer India', note: 'Explore custom WordPress business sites.' },
      { href: '/woocommerce-developer-india', label: 'WooCommerce Developer India', note: 'Explore custom WooCommerce store builds.' },
      { href: '/shopify-migration', label: 'Shopify Migration Service', note: 'Ready to move an existing WordPress store to Shopify?' },
    ],
  },
  {
    slug: 'shopify-vs-wix',
    crumbLabel: 'Shopify vs Wix',
    navActive: 'services',
    parentCrumb: { name: 'Services', url: 'https://my-work-shop.vercel.app/services', href: '/services' },
    metaTitle: 'Shopify vs Wix for Online Stores | My WorkShop',
    metaDescription: 'Compare Shopify vs Wix for e-commerce: storefront speed, checkout, Liquid control, scaling catalogues, and clean Wix-to-Shopify migration.',
    h1: 'Shopify vs Wix for e-commerce brands',
    lead: 'Wix makes simple brochure websites easy to drag together, while Shopify is engineered from the ground up for serious online selling. Here is where the difference shows up.',
    quickAnswer: 'Wix can work for a tiny hobby shop or brochure website with a handful of items, but growing D2C brands consistently choose Shopify for cleaner responsive code, stronger checkout conversion, deeper shipping/inventory tools, and Liquid theme flexibility. If you already built on Wix, Jishnu migrates Wix stores to Shopify for ₹15,000–₹25,000.',
    ctaLabel: 'Discuss building or migrating to Shopify',
    ctaHref: '/contact',
    waText: 'Hi Jishnu, I am comparing Shopify vs Wix (or migrating from Wix to Shopify) and would like your advice.',
    priceRange: '₹15,000–₹25,000',
    keyFacts: [
      { label: 'Best for e-commerce growth', value: 'Shopify (purpose-built checkout, inventory, shipping & OS 2.0 Liquid)' },
      { label: 'Best for simple brochure sites', value: 'Wix (or WordPress if you want full ownership without Wix lock-in)' },
      { label: 'Wix-to-Shopify migration', value: '₹15,000–₹25,000 (about US$180–US$300) with 301 SEO redirects' },
      { label: 'Typical timeline', value: 'About 7 days standard; 10 to 12 days larger catalogues' },
      { label: 'Long-term portability', value: 'Shopify themes & Liquid code are exportable; Wix layouts are locked to Wix' },
    ],
    sections: [
      {
        heading: 'Shopify vs Wix: key e-commerce differences that matter after launch',
        paragraphs: [
          'On day one, Wix’s free-form drag-and-drop canvas can feel tempting because you can place text or images anywhere on screen. Once real customers start browsing on different phone widths, however, free-form positioning often creates alignment issues, heavier client-side scripts, and limited product-variant or checkout flexibility.',
          'Shopify takes a structured approach: responsive Online Store 2.0 sections paired with Liquid code, metafields, native automatic discounts, and an e-commerce ecosystem built specifically for scaling order volume.',
        ],
        table: {
          headers: ['Feature Area', 'Shopify', 'Wix eCommerce'],
          rows: [
            ['Core Design Focus', 'Built first and foremost for selling products at scale.', 'Built primarily as a visual website builder with e-commerce added on.'],
            ['Code & Customisation', 'Full access to Liquid templates, CSS, JS, section schema, and metafields.', 'Closed visual editor; limited low-level storefront template control.'],
            ['Mobile Responsiveness', 'True fluid CSS grids and responsive sections across all screen sizes.', 'Separate mobile editor tweaks often needed to fix overlapping elements.'],
            ['Bundles & Merchandising', 'Native Liquid bundles, metafield swatches, automatic discounts, and deep shipping/courier integrations.', 'Basic built-in store options; harder to customise complex D2C product pages cleanly.'],
            ['Portability & Ownership', 'Exportable theme zip, clean CSVs, massive global developer ecosystem.', 'Cannot export your Wix site layout if you later decide to move platforms.'],
          ],
        },
      },
      {
        heading: 'When Wix is fine vs when switching to Shopify pays off',
        alt: true,
        bullets: [
          '<b>Stay on Wix (for now) if:</b> You have a local service site with 2–3 occasional merchandise items and zero plans to run paid e-commerce ads or expand SKUs.',
          '<b>Start on (or migrate to) Shopify if:</b> You are building a real D2C brand, managing multi-variant fashion/beauty/gear catalogues, working with Indian or international courier aggregators, or investing in Meta/Google Ads where mobile PDP speed and checkout polish directly impact ROI.',
          '<b>Clean Wix-to-Shopify migration:</b> Because Wix layouts cannot be exported as code, migrating means rebuilding your visual design cleanly in Shopify Online Store 2.0, importing your product catalogue and customer records, and mapping legacy Wix URLs via 301 redirects so you keep your Google search traffic.',
        ],
      },
      {
        heading: 'How Jishnu handles Wix-to-Shopify transitions smoothly',
        paragraphs: [
          'Your current Wix site stays live until the new Shopify store is 100% approved on a private staging preview link. I rebuild your storefront in clean, editable Liquid sections, transfer product data and metadata, set up 301 URL redirects, and hand over a written guide within 24–48 hours—all capped at ₹15,000 to ₹25,000 (about US$180 to US$300).',
        ],
      },
    ],
    faqs: [
      {
        q: 'Can you transfer my exact Wix site design to Shopify?',
        a: 'Wix does not allow exporting template code, so I faithfully rebuild your brand layout (or upgrade it into a cleaner mobile-first layout) in native Shopify Online Store 2.0 Liquid sections.',
      },
      {
        q: 'Will my Google search traffic drop if I move from Wix to Shopify?',
        a: 'I audit your existing Wix URLs, carry over your page titles, meta descriptions, and alt text, and create a bulk 301 redirect map inside Shopify so search engines forward existing links cleanly.',
      },
      {
        q: 'Is Shopify harder to edit day-to-day than Wix?',
        a: 'No—once your Online Store 2.0 sections are built cleanly, editing banners, text, collections, and prices in Shopify Theme Editor is faster and far less likely to break mobile alignment than drag-and-drop canvas editors.',
      },
      {
        q: 'How much does moving from Wix to Shopify cost?',
        a: 'A full Wix-to-Shopify rebuild and migration costs ₹15,000 (about US$180) to ₹25,000 (about US$300), never above ₹25,000, and typically finishes in about 7 days.',
      },
    ],
    externalSources: [
      { label: 'Shopify Help — Migrating to Shopify', url: 'https://help.shopify.com/en/manual/migrating-to-shopify' },
      { label: 'Google Search Central — Core Web Vitals & Page Experience', url: 'https://developers.google.com/search/docs/appearance/core-web-vitals' },
    ],
    internalLinks: [
      { href: '/shopify-migration', label: 'Shopify Migration Service', note: 'Step-by-step migration workflow and 301 redirect protection.' },
      { href: '/shopify-vs-wordpress', label: 'Shopify vs WordPress', note: 'Compare Shopify with WordPress + WooCommerce.' },
      { href: '/shopify-vs-woocommerce-india', label: 'Shopify vs WooCommerce (India)', note: 'Compare Indian store economics and checkout setup.' },
      { href: '/shopify-cost-calculator', label: 'Shopify Store Cost Calculator', note: 'Estimate your Shopify build fee from ₹15,000 to ₹25,000.' },
    ],
  },
];
