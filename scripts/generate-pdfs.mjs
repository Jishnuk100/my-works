import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, '..', 'src', 'assets', 'pdfs');

function escapePdfText(str) {
  return String(str || '')
    .replace(/[^\x20-\x7E]/g, (ch) => {
      if (ch === '₹') return 'INR ';
      if (ch === '–' || ch === '—') return '-';
      if (ch === '’' || ch === '‘') return "'";
      if (ch === '“' || ch === '”') return '"';
      if (ch === '·' || ch === '•') return '-';
      if (ch === '→') return '->';
      return ' ';
    })
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapLine(text, maxChars) {
  const words = String(text || '').split(/\s+/);
  const lines = [];
  let current = '';
  for (const w of words) {
    if (!current) {
      current = w;
    } else if (current.length + 1 + w.length <= maxChars) {
      current += ` ${w}`;
    } else {
      lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [''];
}

function buildPdfBuffer(docSpec) {
  // Pure PDF 1.4 writer with standard Helvetica & Helvetica-Bold (A4: 595 x 842 pt)
  const PAGE_W = 595;
  const PAGE_H = 842;
  const MARGIN_X = 50;
  const TOP_Y = 785;
  const BOTTOM_Y = 62;

  const pages = [];
  let ops = [];
  let y = TOP_Y;

  const startNewPage = (isFirst = false) => {
    if (ops.length > 0) pages.push(ops.join('\n'));
    ops = [];
    y = TOP_Y;
    // Top bar accent
    ops.push('0.05 0.06 0.08 rg');
    ops.push(`0 ${PAGE_H - 36} ${PAGE_W} 36 re f`);
    ops.push('1 1 1 rg');
    ops.push('BT /F2 10 Tf 50 818 Td (MY WORKSHOP  |  FREE SHOPIFY & AGENCY RESOURCE) Tj ET');
    ops.push('0.83 0.69 0.22 rg');
    ops.push('BT /F1 9 Tf 370 818 Td (my-work-shop.vercel.app/resources) Tj ET');
    ops.push('0.1 0.1 0.12 rg');

    if (isFirst) {
      ops.push(`BT /F2 20 Tf ${MARGIN_X} ${y} Td (${escapePdfText(docSpec.title)}) Tj ET`);
      y -= 24;
      for (const subLine of wrapLine(docSpec.subtitle, 82)) {
        ops.push('0.35 0.37 0.42 rg');
        ops.push(`BT /F1 10.5 Tf ${MARGIN_X} ${y} Td (${escapePdfText(subLine)}) Tj ET`);
        y -= 15;
      }
      y -= 6;
      ops.push('0.85 0.85 0.88 RG 0.8 w');
      ops.push(`${MARGIN_X} ${y} m ${PAGE_W - MARGIN_X} ${y} l S`);
      y -= 20;
    }
  };

  const ensureSpace = (needed) => {
    if (y - needed < BOTTOM_Y) {
      startNewPage(false);
    }
  };

  startNewPage(true);

  for (const section of docSpec.sections) {
    ensureSpace(44);
    ops.push('0.05 0.06 0.08 rg');
    ops.push(`BT /F2 13 Tf ${MARGIN_X} ${y} Td (${escapePdfText(section.heading)}) Tj ET`);
    y -= 18;

    for (const item of section.items) {
      const wrapped = wrapLine(item, 82);
      ensureSpace(wrapped.length * 14 + 6);
      ops.push('0.18 0.2 0.24 rg');
      wrapped.forEach((line, idx) => {
        const prefix = idx === 0 ? '[ ]  ' : '      ';
        ops.push(`BT /F1 10 Tf ${MARGIN_X + 4} ${y} Td (${escapePdfText(prefix + line)}) Tj ET`);
        y -= 14;
      });
      y -= 3;
    }
    y -= 8;
  }

  ensureSpace(48);
  ops.push('0.94 0.94 0.96 rg');
  ops.push(`${MARGIN_X} ${y - 34} ${PAGE_W - MARGIN_X * 2} 40 re f`);
  ops.push('0.1 0.1 0.12 rg');
  ops.push(`BT /F2 9.5 Tf ${MARGIN_X + 12} ${y - 12} Td (Prepared by Jishnu, My WorkShop (Kochi, Kerala, India - IST)) Tj ET`);
  ops.push('0.3 0.33 0.38 rg');
  ops.push(
    `BT /F1 9 Tf ${MARGIN_X + 12} ${y - 26} Td (Store builds: INR 15,000-25,000 | Email: jishnuk100@gmail.com | WhatsApp: +91 77367 34778) Tj ET`
  );

  pages.push(ops.join('\n'));

  // Assemble PDF objects
  const objects = [];
  const addObj = (body) => {
    objects.push(body);
    return objects.length;
  };

  const fontF1 = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  const fontF2 = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');
  const pagesObjId = objects.length + 1;
  objects.push(''); // placeholder for Pages catalog

  const pageIds = [];
  for (let i = 0; i < pages.length; i++) {
    const footer = `\n0.45 0.48 0.54 rg\nBT /F1 8.5 Tf ${MARGIN_X} 28 Td (My WorkShop - Free Checklist (No Email Gate)  |  Page ${i + 1} of ${pages.length}) Tj ET`;
    const stream = `${pages[i]}${footer}`;
    const contentId = addObj(`<< /Length ${Buffer.byteLength(stream, 'utf8')} >>\nstream\n${stream}\nendstream`);
    const pageId = addObj(
      `<< /Type /Page /Parent ${pagesObjId} 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 ${fontF1} 0 R /F2 ${fontF2} 0 R >> >> /Contents ${contentId} 0 R >>`
    );
    pageIds.push(pageId);
  }

  objects[pagesObjId - 1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;
  const catalogId = addObj(`<< /Type /Catalog /Pages ${pagesObjId} 0 R >>`);

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (let i = 0; i < objects.length; i++) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
  }
  const xrefOffset = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(pdf, 'utf8');
}

export const RESOURCE_PDFS = [
  {
    filename: 'shopify-launch-checklist.pdf',
    title: 'Shopify Store Launch Checklist',
    subtitle: 'A practical pre-launch and go-live checklist used by My WorkShop for direct D2C stores and white-label agency launches.',
    sections: [
      {
        heading: '1. Store Settings, Domain & Payments',
        items: [
          'Connect primary custom domain and verify SSL certificate is active with no mixed-content warnings.',
          'Configure store currency, timezone, unit system, and legal business details in Shopify Settings.',
          'Enable live payment gateways (UPI, Cards, Netbanking, PayPal/Stripe as applicable) and run one real low-value test order + refund.',
          'Configure COD rules or prepaid incentives cleanly if shipping within India or COD-heavy regions.',
          'Set up shipping zones, flat/weight/free-shipping thresholds, and tax display preferences.',
        ],
      },
      {
        heading: '2. Catalogue, Collections & Product Pages',
        items: [
          'Verify all product titles, descriptions, SKUs, inventory counts, variants, and compare-at prices.',
          'Check every collection filter, sort order, and pagination link on both desktop and mobile.',
          'Confirm product images load cleanly with consistent aspect ratios and descriptive alt text.',
          'Test add-to-cart, variant switching, quantity updates, and cart drawer calculations on mobile.',
          'Verify size charts, care guides, or ingredient accordions open smoothly without page jump.',
        ],
      },
      {
        heading: '3. Policies, Notifications & Customer Trust',
        items: [
          'Publish Privacy Policy, Refund & Return Policy, Shipping Policy, and Terms of Service in Settings > Policies and footer.',
          'Customize order confirmation, shipping update, and refund email templates with your store logo and reply-to address.',
          'Test Contact page form submission and confirm support email / WhatsApp link routes to the right inbox.',
          'Remove storefront password protection right before launch and verify public browsing in an incognito window.',
        ],
      },
      {
        heading: '4. Technical SEO, Analytics & Speed Hygiene',
        items: [
          'Verify unique <title> and meta description on Home, Collections, top Products, About, and Policy pages.',
          'Confirm single H1 per page, clean navigation breadcrumbs, and working /sitemap.xml.',
          'Connect Google Search Console, GA4, and Meta/Google ad pixels via Shopify native channels (avoiding duplicate scripts).',
          'Remove unused apps and leftover theme snippet injections before go-live.',
        ],
      },
    ],
  },
  {
    filename: 'figma-to-shopify-handoff-checklist.pdf',
    title: 'Figma-to-Shopify Developer Handoff Checklist',
    subtitle: 'Prepare agency or founder Figma files cleanly so Liquid conversion runs smoothly with zero guesswork and faster turnaround.',
    sections: [
      {
        heading: '1. Artboards, Breakpoints & Page States',
        items: [
          'Include both Desktop (1440px) and Mobile (390px) frames for every unique template: Home, Collection, Product, Cart Drawer, and Landing Pages.',
          'Design empty, hover, active, and error states (sold-out variant, empty cart, announcement bar, mobile menu drawer).',
          'Label frames clearly by Shopify template name and remove outdated draft pages from the handoff page.',
        ],
      },
      {
        heading: '2. Design Tokens, Typography & Media',
        items: [
          'Confirm font families (Google Fonts or licensed custom .woff2 webfont files supplied upfront).',
          'List hex codes for backgrounds, body copy, headings, borders, primary buttons, and sale/error states.',
          'Ensure all product photos, hero banners, and brand icons are finalized (or clearly mark placeholder slots).',
          'Provide SVG icons cleanly flattened without unexpanded strokes or hidden clipped layers.',
        ],
      },
      {
        heading: '3. Shopify OS 2.0 Section & Dynamic Behavior Notes',
        items: [
          'Mark which blocks must be merchant-editable in Shopify Theme Customizer (text, images, links, colors, toggle visibility).',
          'Flag dynamic product data needs: color swatches, metafields (size chart, ingredients, fabric care), or native bundle offers.',
          'Specify which third-party apps (reviews, WhatsApp, subscriptions, search) must be styled to match the Figma UI.',
          'Confirm header mega-menu structure and footer column links before Liquid coding begins.',
        ],
      },
    ],
  },
  {
    filename: 'agency-project-brief-template.pdf',
    title: 'White-Label Agency Project Brief Template',
    subtitle: 'Share this one-page brief with My WorkShop to lock fixed pricing (INR 15,000-25,000 / about US$180-US$300), NDA terms, and a 7-to-12 day schedule.',
    sections: [
      {
        heading: '1. Agency & Client Context (Confidential Under NDA)',
        items: [
          'Agency Name, Primary Point of Contact, and Preferred Communication Channel (Slack / WhatsApp / Email).',
          'Client Brand Name, Industry (Beauty / Fashion / D2C / Outdoor / Other), and Target Country / Currency.',
          'Will Jishnu join client technical calls as part of your agency team? (Yes / No).',
          'NDA / White-Label Agreement Status: Attach agency NDA or request standard confidentiality terms.',
        ],
      },
      {
        heading: '2. Platform, Scope & Design Readiness',
        items: [
          'Platform: Shopify Online Store 2.0 / WordPress + WooCommerce / Migration / Redesign / Speed Optimization.',
          'Design Source: Finalized Figma Link / Reference Store + Brand Guidelines / Existing Theme Customization.',
          'Required Templates: Home, Collection, Product (PDP), Cart Drawer, About, Contact, Blog, Custom Landing Pages.',
          'Approximate Product Count & Variant Complexity (e.g., 15 products with size/color swatches, metafield tabs, bundle logic).',
        ],
      },
      {
        heading: '3. Integrations, Timeline & Milestones',
        items: [
          'Required Integrations: Payment gateways, shipping aggregators, reviews, email marketing, analytics/pixels.',
          'Target Staging Review Date & Final Launch Date (Standard store: ~7 days; larger multi-template build: 10-12 days).',
          'Included Revision Rounds: 2-3 structured rounds before handover + written handover checklist within 24-48 hours.',
          'Payment Milestone Terms: 50% upfront on scope sign-off, 50% prior to final store/theme handover.',
        ],
      },
    ],
  },
  {
    filename: 'pre-launch-qa-checklist.pdf',
    title: 'Pre-Launch QA & Handover Testing Checklist',
    subtitle: 'Device, checkout, Liquid, and accessibility checks verified before final store handover.',
    sections: [
      {
        heading: '1. Responsive Layout & Cross-Browser Checks',
        items: [
          'Inspect Home, Collection, Product, Cart Drawer, Checkout, About, and Contact on iOS Safari, Android Chrome, and Desktop Chrome/Safari.',
          'Confirm zero horizontal overflow at 360px, 390px, 768px, 1024px, and 1440px viewports.',
          'Verify all interactive controls (navigation menu, filters, accordions, swatches, quantity steppers) have >=44px tap targets.',
          'Check contrast readability for all buttons, overlays, breadcrumbs, and footer links.',
        ],
      },
      {
        heading: '2. Core E-Commerce User Flows',
        items: [
          'Add multiple variants to cart, increase/decrease quantities, remove items, and verify subtotal + free-shipping bar updates.',
          'Test sold-out variants to verify the Add to Cart button disables gracefully with clear messaging.',
          'Apply a test discount code and verify checkout shipping rates calculate accurately for target regions.',
          'Test predictive search for valid product names, typos, and zero-result queries.',
        ],
      },
      {
        heading: '3. Theme Customizer, Code & Handover Readiness',
        items: [
          'Open Shopify Theme Editor and confirm every custom section setting saves cleanly without Liquid errors in the console.',
          'Verify no broken links (404s), broken images, or placeholder Lorem Ipsum text remain anywhere.',
          'Confirm zero console JavaScript errors across all primary templates.',
          'Deliver written handover checklist within 24-48 hours covering how to edit banners, add products, and manage menus.',
        ],
      },
    ],
  },
];

export function generateAllResourcePdfs() {
  fs.mkdirSync(outDir, { recursive: true });
  for (const spec of RESOURCE_PDFS) {
    const buf = buildPdfBuffer(spec);
    fs.writeFileSync(path.join(outDir, spec.filename), buf);
  }
  return RESOURCE_PDFS.length;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  const count = generateAllResourcePdfs();
  console.log(`Generated ${count} PDF checklists in src/assets/pdfs/`);
}
