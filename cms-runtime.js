import {
  initCmsFirebase,
  handleFirestoreError,
  OperationType,
  pathToPageId,
  normalizePagePath,
  isSafeUrl,
  sanitizeCss,
  doc,
  getDoc,
  getDocs,
  collection,
  query,
  where,
  limit,
} from '/cms-firebase.js';

const IS_EDIT_MODE =
  window.self !== window.top &&
  new URLSearchParams(window.location.search).get('cms_edit') === '1';

const PAGE_PATH = normalizePagePath(window.location.pathname);
const PAGE_ID = pathToPageId(PAGE_PATH);
const CACHE_KEY = `mw_cms_cache_v1_${PAGE_ID}`;
const CACHE_TTL_MS = 30_000;

const ALLOWED_STYLE_PROPS = [
  'color',
  'backgroundColor',
  'fontWeight',
  'fontSize',
  'fontFamily',
  'lineHeight',
  'letterSpacing',
  'textAlign',
  'textTransform',
  'padding',
  'margin',
  'borderRadius',
  'borderColor',
  'borderWidth',
  'borderStyle',
  'opacity',
  'maxWidth',
  'boxShadow',
];

const originals = new WeakMap();
let appliedElements = new Set();
let currentPageData = null;
let currentGlobalSettings = null;
let currentSnippets = [];
let editorMode = 'edit'; // 'edit' | 'browse'
let selectedEl = null;
let hoverEl = null;
let hoverBox = null;
let selectBox = null;
let hoverTag = null;
let inlineEditingEl = null;
let initialPageTitle = document.title;
let initialMetaDesc = document.querySelector('meta[name="description"]')?.getAttribute('content') || '';

function snapshotOriginal(el) {
  if (originals.has(el)) return originals.get(el);
  const inlineStyles = {};
  for (const prop of ALLOWED_STYLE_PROPS) {
    inlineStyles[prop] = el.style[prop] || '';
  }
  const img = el.tagName === 'IMG' ? el : el.tagName === 'PICTURE' ? el.querySelector('img') : null;
  const sources = el.tagName === 'PICTURE'
    ? [...el.querySelectorAll('source')].map((s) => ({
        el: s,
        srcset: s.getAttribute('srcset'),
        dataSrcset: s.getAttribute('data-srcset'),
      }))
    : el.tagName === 'IMG' && el.parentElement?.tagName === 'PICTURE'
    ? [...el.parentElement.querySelectorAll('source')].map((s) => ({
        el: s,
        srcset: s.getAttribute('srcset'),
        dataSrcset: s.getAttribute('data-srcset'),
      }))
    : [];

  const snap = {
    text: getEditableText(el),
    href: el.tagName === 'A' ? el.getAttribute('href') : null,
    display: el.style.display || '',
    styles: inlineStyles,
    img: img
      ? {
          el: img,
          src: img.getAttribute('src') || '',
          srcset: img.getAttribute('srcset') || '',
          alt: img.getAttribute('alt') || '',
          aspectRatio: img.style.aspectRatio || '',
          objectFit: img.style.objectFit || '',
          objectPosition: img.style.objectPosition || '',
          width: img.style.width || '',
          height: img.style.height || '',
          borderRadius: img.style.borderRadius || '',
        }
      : null,
    sources,
  };
  originals.set(el, snap);
  return snap;
}

function restoreElement(el) {
  const snap = originals.get(el);
  if (!snap) return;
  if (snap.text !== null && el.dataset.cmsTextApplied === '1') {
    setEditableText(el, snap.text);
    delete el.dataset.cmsTextApplied;
  }
  if (snap.href !== null && el.tagName === 'A') {
    el.setAttribute('href', snap.href);
  }
  el.style.display = snap.display;
  el.classList.remove('mw-cms-hidden-ghost');
  for (const prop of ALLOWED_STYLE_PROPS) {
    el.style[prop] = snap.styles[prop] || '';
  }
  if (snap.img) {
    const { el: img } = snap.img;
    if (snap.img.src) img.setAttribute('src', snap.img.src);
    if (snap.img.srcset) img.setAttribute('srcset', snap.img.srcset);
    else img.removeAttribute('srcset');
    img.setAttribute('alt', snap.img.alt);
    img.style.aspectRatio = snap.img.aspectRatio;
    img.style.objectFit = snap.img.objectFit;
    img.style.objectPosition = snap.img.objectPosition;
    img.style.width = snap.img.width;
    img.style.height = snap.img.height;
    img.style.borderRadius = snap.img.borderRadius;
    for (const s of snap.sources) {
      if (s.srcset !== null) s.el.setAttribute('srcset', s.srcset);
      if (s.dataSrcset !== null) s.el.setAttribute('data-srcset', s.dataSrcset);
    }
  }
}

function isPureTextElement(el) {
  if (!el) return false;
  const tag = el.tagName;
  if (['IMG', 'PICTURE', 'SVG', 'VIDEO', 'IFRAME', 'INPUT', 'TEXTAREA', 'SELECT', 'HR', 'BR'].includes(tag)) {
    return false;
  }
  const childElements = [...el.children];
  if (childElements.length === 0) return true;
  // Allow inline formatting tags inside text elements (e.g. b, strong, em, span, br)
  return childElements.every((c) => ['B', 'STRONG', 'EM', 'I', 'SPAN', 'SMALL', 'MARK', 'BR'].includes(c.tagName));
}

function getEditableText(el) {
  if (!isPureTextElement(el)) return null;
  return (el.textContent || '').trim();
}

function setEditableText(el, newText) {
  if (!isPureTextElement(el)) return;
  el.textContent = String(newText ?? '');
}

function computeUniqueSelector(el) {
  if (!el || el === document.body || el === document.documentElement) return 'body';
  if (el.dataset && el.dataset.cmsInsertedId) {
    return `[data-cms-inserted-id="${el.dataset.cmsInsertedId}"]`;
  }
  if (el.id && /^[a-zA-Z][a-zA-Z0-9_\-]*$/.test(el.id)) {
    const byId = document.querySelectorAll(`#${CSS.escape(el.id)}`);
    if (byId.length === 1) return `#${CSS.escape(el.id)}`;
  }
  const parts = [];
  let node = el;
  let depth = 0;
  while (node && node !== document.body && depth < 12) {
    if (node.id && /^[a-zA-Z][a-zA-Z0-9_\-]*$/.test(node.id) && document.querySelectorAll(`#${CSS.escape(node.id)}`).length === 1) {
      parts.unshift(`#${CSS.escape(node.id)}`);
      break;
    }
    const tag = node.tagName.toLowerCase();
    const parent = node.parentElement;
    if (!parent) {
      parts.unshift(tag);
      break;
    }
    const sameTagSiblings = [...parent.children].filter(
      (sib) => sib.tagName === node.tagName && !sib.hasAttribute('data-cms-ui') && !sib.hasAttribute('data-cms-inserted-id')
    );
    const idx = sameTagSiblings.indexOf(node) + 1;
    parts.unshift(sameTagSiblings.length > 1 ? `${tag}:nth-of-type(${idx})` : tag);
    node = parent;
    depth += 1;
  }
  return parts.join(' > ');
}

function hashSelectorKey(selector) {
  let hash = 2166136261;
  for (let i = 0; i < selector.length; i++) {
    hash ^= selector.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `blk_${(hash >>> 0).toString(36)}`;
}

function applyBlockStyles(el, styles = {}) {
  if (!styles || typeof styles !== 'object') return;
  for (const prop of ALLOWED_STYLE_PROPS) {
    const val = styles[prop];
    if (typeof val === 'string' && val.trim() !== '') {
      el.style[prop] = val.trim();
    }
  }
  if (styles.borderWidth && !styles.borderStyle) {
    el.style.borderStyle = 'solid';
  }
}

function applyImageSettings(el, cfg) {
  const img = el.tagName === 'IMG' ? el : el.tagName === 'PICTURE' ? el.querySelector('img') : null;
  if (!img) return;
  const picture = el.tagName === 'PICTURE' ? el : img.parentElement?.tagName === 'PICTURE' ? img.parentElement : null;

  if (cfg.imgSrc && isSafeUrl(cfg.imgSrc, true)) {
    if (picture) {
      picture.querySelectorAll('source').forEach((s) => {
        s.removeAttribute('srcset');
        s.removeAttribute('data-srcset');
      });
    }
    img.removeAttribute('srcset');
    img.src = cfg.imgSrc;
    img.style.opacity = '1';
  }
  if (typeof cfg.imgAlt === 'string' && cfg.imgAlt !== '') {
    img.alt = cfg.imgAlt;
  }
  if (cfg.imgRatio && cfg.imgRatio !== 'auto') {
    img.style.aspectRatio = cfg.imgRatio;
    img.style.width = cfg.imgWidth || '100%';
    img.style.height = 'auto';
  } else if (cfg.imgWidth) {
    img.style.width = cfg.imgWidth;
  }
  if (cfg.imgFit) {
    img.style.objectFit = cfg.imgFit;
  }
  if (cfg.imgPos) {
    img.style.objectPosition = cfg.imgPos;
  }
  if (cfg.imgRadius) {
    img.style.borderRadius = cfg.imgRadius;
  }
}

function renderInsertedBlocks(insertedBlocks = []) {
  document.querySelectorAll('[data-cms-inserted-id]').forEach((el) => el.remove());
  if (!Array.isArray(insertedBlocks)) return;

  for (const blk of insertedBlocks) {
    if (!blk || !blk.id || !blk.anchorSelector) continue;
    let anchor = null;
    try {
      anchor = document.querySelector(blk.anchorSelector);
    } catch {
      continue;
    }
    if (!anchor) continue;

    const wrap = document.createElement('div');
    wrap.dataset.cmsInsertedId = blk.id;
    wrap.className = `mw-cms-inserted mw-cms-type-${blk.type || 'text'}`;
    wrap.style.boxSizing = 'border-box';

    if (blk.type === 'heading') {
      const h = document.createElement('h2');
      h.textContent = blk.text || 'New Heading';
      h.style.margin = '0';
      wrap.appendChild(h);
    } else if (blk.type === 'image') {
      const fig = document.createElement('figure');
      fig.style.margin = '0';
      const img = document.createElement('img');
      img.alt = blk.imgAlt || blk.text || 'Custom image';
      img.referrerPolicy = 'no-referrer';
      img.loading = 'lazy';
      img.style.display = 'block';
      img.style.width = blk.imgWidth || '100%';
      img.style.maxWidth = '100%';
      img.style.height = 'auto';
      if (blk.imgRatio && blk.imgRatio !== 'auto') {
        img.style.aspectRatio = blk.imgRatio;
      }
      img.style.objectFit = blk.imgFit || 'cover';
      img.style.objectPosition = blk.imgPos || 'center';
      if (blk.imgRadius) img.style.borderRadius = blk.imgRadius;
      if (blk.imgSrc && isSafeUrl(blk.imgSrc, true)) {
        img.src = blk.imgSrc;
      } else {
        img.style.minHeight = '220px';
        img.style.background = 'rgba(255,255,255,0.06)';
      }
      fig.appendChild(img);
      if (blk.text) {
        const cap = document.createElement('figcaption');
        cap.textContent = blk.text;
        cap.style.marginTop = '8px';
        cap.style.fontSize = '0.9rem';
        cap.style.opacity = '0.8';
        fig.appendChild(cap);
      }
      wrap.appendChild(fig);
    } else if (blk.type === 'button') {
      const a = document.createElement('a');
      a.className = 'btn primary';
      a.textContent = blk.text || 'Call to Action';
      a.href = isSafeUrl(blk.href) ? blk.href : '/contact';
      wrap.appendChild(a);
    } else if (blk.type === 'banner') {
      wrap.style.padding = '20px 24px';
      wrap.style.borderRadius = '14px';
      wrap.style.border = '1px solid rgba(255,255,255,0.14)';
      wrap.style.background = 'rgba(212,175,55,0.10)';
      const title = document.createElement('strong');
      title.textContent = blk.text || 'Featured Highlight';
      title.style.display = 'block';
      title.style.marginBottom = blk.subtext ? '6px' : '0';
      wrap.appendChild(title);
      if (blk.subtext) {
        const p = document.createElement('p');
        p.textContent = blk.subtext;
        p.style.margin = '0';
        wrap.appendChild(p);
      }
    } else if (blk.type === 'divider') {
      const hr = document.createElement('hr');
      hr.style.border = 'none';
      hr.style.borderTop = '1px solid rgba(255,255,255,0.15)';
      hr.style.margin = '24px 0';
      wrap.appendChild(hr);
    } else {
      const p = document.createElement('p');
      p.textContent = blk.text || 'Custom text block';
      p.style.margin = '0';
      wrap.appendChild(p);
    }

    applyBlockStyles(wrap, blk.styles);
    if (blk.hidden) {
      if (IS_EDIT_MODE) {
        wrap.classList.add('mw-cms-hidden-ghost');
      } else {
        wrap.style.display = 'none';
      }
    }

    if (blk.position === 'before') {
      anchor.parentNode?.insertBefore(wrap, anchor);
    } else if (blk.position === 'prepend') {
      anchor.prepend(wrap);
    } else if (blk.position === 'append') {
      anchor.append(wrap);
    } else {
      anchor.parentNode?.insertBefore(wrap, anchor.nextSibling);
    }
  }
}

function renderAnnouncementBar(settings) {
  let bar = document.getElementById('mw-cms-announcement');
  if (!settings || !settings.announcementEnabled || !settings.announcementText) {
    if (bar) bar.remove();
    return;
  }
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'mw-cms-announcement';
    bar.dataset.cmsUi = 'announcement';
    bar.style.cssText =
      'background:linear-gradient(90deg,#1a1610,#2b2110);color:#fff;text-align:center;padding:10px 16px;font-size:14px;border-bottom:1px solid rgba(212,175,55,0.35);position:relative;z-index:999;';
    document.body.prepend(bar);
  }
  bar.textContent = '';
  const span = document.createElement('span');
  span.textContent = settings.announcementText;
  bar.appendChild(span);
  if (settings.announcementHref && isSafeUrl(settings.announcementHref)) {
    const link = document.createElement('a');
    link.href = settings.announcementHref;
    link.textContent = 'Learn more →';
    link.style.cssText = 'color:#f5d57a;font-weight:700;margin-left:12px;text-decoration:underline;';
    bar.appendChild(link);
  }
}

function applyCssBundle(settings, snippets, pageData) {
  let styleEl = document.getElementById('mw-cms-dynamic-css');
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'mw-cms-dynamic-css';
    document.head.appendChild(styleEl);
  }

  const parts = [];
  if (settings?.themeVars && typeof settings.themeVars === 'object') {
    const varRules = [];
    for (const [key, val] of Object.entries(settings.themeVars)) {
      if (/^--[a-zA-Z0-9\-]{1,40}$/.test(key) && typeof val === 'string' && val.trim() && val.length <= 120) {
        varRules.push(`${key}: ${val.trim()} !important;`);
      }
    }
    if (varRules.length > 0) {
      parts.push(`:root { ${varRules.join(' ')} }`);
    }
  }

  if (settings?.globalCss) {
    parts.push(`/* Global CSS */\n${sanitizeCss(settings.globalCss)}`);
  }

  if (Array.isArray(snippets)) {
    for (const snip of snippets) {
      if (!snip || !snip.enabled || !snip.cssCode) continue;
      const scope = String(snip.scope || 'global').trim();
      if (scope === 'global' || scope === '*' || normalizePagePath(scope) === PAGE_PATH) {
        parts.push(`/* Snippet: ${String(snip.name || '').replace(/\*\//g, '')} */\n${sanitizeCss(snip.cssCode)}`);
      }
    }
  }

  if (pageData?.pageCss) {
    parts.push(`/* Page CSS (${PAGE_PATH}) */\n${sanitizeCss(pageData.pageCss)}`);
  }

  styleEl.textContent = parts.join('\n\n');
}

function applyAllCustomizations(pageData, settings, snippets) {
  currentPageData = pageData || null;
  currentGlobalSettings = settings || null;
  currentSnippets = Array.isArray(snippets) ? snippets : [];

  // Restore previously mutated elements before re-applying cleanly
  for (const el of appliedElements) {
    restoreElement(el);
  }
  appliedElements = new Set();

  applyCssBundle(currentGlobalSettings, currentSnippets, currentPageData);
  renderAnnouncementBar(currentGlobalSettings);

  // SEO title & meta description overrides
  if (currentPageData?.pageTitle) {
    document.title = currentPageData.pageTitle;
  } else {
    document.title = initialPageTitle;
  }
  const metaEl = document.querySelector('meta[name="description"]');
  if (metaEl) {
    metaEl.setAttribute('content', currentPageData?.metaDescription || initialMetaDesc);
  }

  // Apply per-block overrides
  const blocks = currentPageData?.blocks || {};
  for (const cfg of Object.values(blocks)) {
    if (!cfg || !cfg.selector) continue;
    let el = null;
    try {
      el = document.querySelector(cfg.selector);
    } catch {
      continue;
    }
    if (!el) continue;
    snapshotOriginal(el);
    appliedElements.add(el);

    if (typeof cfg.text === 'string' && isPureTextElement(el)) {
      setEditableText(el, cfg.text);
      el.dataset.cmsTextApplied = '1';
    }
    if (cfg.href && el.tagName === 'A' && isSafeUrl(cfg.href)) {
      el.setAttribute('href', cfg.href);
    }
    applyImageSettings(el, cfg);
    applyBlockStyles(el, cfg.styles);

    if (cfg.hidden) {
      if (IS_EDIT_MODE) {
        el.classList.add('mw-cms-hidden-ghost');
      } else {
        el.style.display = 'none';
      }
    }
  }

  renderInsertedBlocks(currentPageData?.insertedBlocks || []);

  if (IS_EDIT_MODE && selectedEl && document.contains(selectedEl)) {
    positionOverlayBox(selectBox, selectedEl);
  }
}

async function hydrateFromFirestore() {
  // Fast render from sessionStorage cache while refreshing
  if (!IS_EDIT_MODE) {
    try {
      const cachedRaw = sessionStorage.getItem(CACHE_KEY);
      if (cachedRaw) {
        const parsed = JSON.parse(cachedRaw);
        if (parsed && Date.now() - parsed.ts < CACHE_TTL_MS) {
          applyAllCustomizations(parsed.pageData, parsed.settings, parsed.snippets);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }

  try {
    const { db } = await initCmsFirebase();
    const [pageSnap, settingsSnap, snippetsSnap] = await Promise.all([
      getDoc(doc(db, 'cms_pages', PAGE_ID)).catch((err) => {
        if (!String(err?.message || '').includes('permission')) {
          handleFirestoreError(err, OperationType.GET, `cms_pages/${PAGE_ID}`);
        }
        return null;
      }),
      getDoc(doc(db, 'cms_settings', 'global')).catch(() => null),
      getDocs(query(collection(db, 'cms_snippets'), where('enabled', '==', true), limit(50))).catch(() => null),
    ]);

    const pageData = pageSnap && pageSnap.exists() ? pageSnap.data() : null;
    const settings = settingsSnap && settingsSnap.exists() ? settingsSnap.data() : null;
    const snippets = snippetsSnap ? snippetsSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : [];

    applyAllCustomizations(pageData, settings, snippets);

    if (!IS_EDIT_MODE) {
      try {
        sessionStorage.setItem(
          CACHE_KEY,
          JSON.stringify({ ts: Date.now(), pageData, settings, snippets })
        );
      } catch {
        // Ignore quota errors
      }
    }
  } catch (err) {
    console.warn('CMS runtime hydration skipped:', err?.message || err);
  }
}

// =========================================================================
// Visual Click-and-Edit Bridge (active ONLY inside /admin iframe ?cms_edit=1)
// =========================================================================

function positionOverlayBox(box, el) {
  if (!box || !el || !document.contains(el)) {
    if (box) box.style.display = 'none';
    return;
  }
  const rect = el.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0) {
    box.style.display = 'none';
    return;
  }
  box.style.display = 'block';
  box.style.top = `${rect.top + window.scrollY}px`;
  box.style.left = `${rect.left + window.scrollX}px`;
  box.style.width = `${rect.width}px`;
  box.style.height = `${rect.height}px`;
}

function describeElement(el) {
  const insertedId = el.dataset?.cmsInsertedId || el.closest('[data-cms-inserted-id]')?.dataset?.cmsInsertedId || null;
  const target = insertedId ? document.querySelector(`[data-cms-inserted-id="${insertedId}"]`) || el : el;
  const selector = computeUniqueSelector(target);
  const blockKey = hashSelectorKey(selector);
  const cs = window.getComputedStyle(target);
  const img =
    target.tagName === 'IMG'
      ? target
      : target.tagName === 'PICTURE'
      ? target.querySelector('img')
      : insertedId
      ? target.querySelector('img')
      : null;

  let kind = 'container';
  if (img) kind = 'image';
  else if (target.tagName === 'A' || target.tagName === 'BUTTON') kind = 'link';
  else if (isPureTextElement(target)) kind = 'text';

  const ancestors = [];
  let p = target.parentElement;
  let hops = 0;
  while (p && p !== document.body && hops < 5) {
    ancestors.push({
      tag: p.tagName.toLowerCase(),
      label: p.id ? `${p.tagName.toLowerCase()}#${p.id}` : p.tagName.toLowerCase(),
      selector: computeUniqueSelector(p),
    });
    p = p.parentElement;
    hops += 1;
  }

  return {
    selector,
    blockKey,
    insertedId,
    tagName: target.tagName.toLowerCase(),
    kind,
    text: getEditableText(target),
    href: target.tagName === 'A' ? target.getAttribute('href') || '' : '',
    imgSrc: img ? img.currentSrc || img.getAttribute('src') || '' : '',
    imgAlt: img ? img.getAttribute('alt') || '' : '',
    imgNaturalWidth: img ? img.naturalWidth || 0 : 0,
    imgNaturalHeight: img ? img.naturalHeight || 0 : 0,
    computed: {
      color: rgbToHex(cs.color),
      backgroundColor: cs.backgroundColor === 'rgba(0, 0, 0, 0)' ? '' : rgbToHex(cs.backgroundColor),
      fontWeight: cs.fontWeight,
      fontSize: cs.fontSize,
      fontFamily: cs.fontFamily,
      lineHeight: cs.lineHeight,
      letterSpacing: cs.letterSpacing,
      textAlign: cs.textAlign,
      textTransform: cs.textTransform,
      padding: cs.padding,
      margin: cs.margin,
      borderRadius: cs.borderRadius,
      opacity: cs.opacity,
    },
    ancestors,
  };
}

function rgbToHex(rgb) {
  const m = String(rgb || '').match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!m) return '';
  return (
    '#' +
    [Number(m[1]), Number(m[2]), Number(m[3])]
      .map((n) => n.toString(16).padStart(2, '0'))
      .join('')
  );
}

function scanPageImages() {
  return [...document.querySelectorAll('img')]
    .filter((img) => !img.closest('[data-cms-ui]'))
    .map((img, i) => ({
      index: i,
      selector: computeUniqueSelector(img),
      blockKey: hashSelectorKey(computeUniqueSelector(img)),
      src: img.currentSrc || img.getAttribute('src') || '',
      alt: img.getAttribute('alt') || `Image ${i + 1}`,
      width: img.naturalWidth || img.width || 0,
      height: img.naturalHeight || img.height || 0,
    }));
}

function postToAdmin(type, payload) {
  if (window.parent && window.parent !== window) {
    window.parent.postMessage({ source: 'mw-cms-canvas', type, payload }, window.location.origin);
  }
}

function setupEditModeBridge() {
  const editCss = document.createElement('style');
  editCss.dataset.cmsUi = 'style';
  editCss.textContent = `
    .mw-cms-hover-box, .mw-cms-select-box {
      position: absolute;
      pointer-events: none;
      z-index: 2147483640;
      box-sizing: border-box;
      display: none;
      transition: top 60ms ease, left 60ms ease, width 60ms ease, height 60ms ease;
    }
    .mw-cms-hover-box {
      border: 1.5px dashed #38bdf8;
      background: rgba(56, 189, 248, 0.08);
    }
    .mw-cms-select-box {
      border: 2px solid #f59e0b;
      background: rgba(245, 158, 11, 0.08);
      box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.18);
    }
    .mw-cms-tag {
      position: absolute;
      top: -22px;
      left: -2px;
      background: #0f172a;
      color: #f8fafc;
      font: 600 11px/1 system-ui, -apple-system, sans-serif;
      padding: 4px 7px;
      border-radius: 4px;
      white-space: nowrap;
      border: 1px solid rgba(255,255,255,0.2);
    }
    .mw-cms-hidden-ghost {
      opacity: 0.25 !important;
      outline: 2px dashed #ef4444 !important;
      filter: grayscale(1);
    }
    [contenteditable="plaintext-only"], [contenteditable="true"] {
      outline: 2px solid #22c55e !important;
      outline-offset: 2px;
      cursor: text !important;
    }
  `;
  document.head.appendChild(editCss);

  hoverBox = document.createElement('div');
  hoverBox.className = 'mw-cms-hover-box';
  hoverBox.dataset.cmsUi = 'hover';
  hoverTag = document.createElement('span');
  hoverTag.className = 'mw-cms-tag';
  hoverBox.appendChild(hoverTag);
  document.body.appendChild(hoverBox);

  selectBox = document.createElement('div');
  selectBox.className = 'mw-cms-select-box';
  selectBox.dataset.cmsUi = 'select';
  const selTag = document.createElement('span');
  selTag.className = 'mw-cms-tag';
  selTag.style.background = '#d97706';
  selTag.textContent = 'Selected';
  selectBox.appendChild(selTag);
  document.body.appendChild(selectBox);

  function pickEditableTarget(rawTarget) {
    if (!rawTarget || rawTarget === document.body || rawTarget === document.documentElement) return null;
    if (rawTarget.closest('[data-cms-ui]') || rawTarget.closest('.consent-bar')) return null;
    const inserted = rawTarget.closest('[data-cms-inserted-id]');
    if (inserted) return inserted;
    if (rawTarget.tagName === 'IMG') return rawTarget;
    if (rawTarget.tagName === 'PICTURE') return rawTarget.querySelector('img') || rawTarget;
    return rawTarget;
  }

  document.addEventListener(
    'mousemove',
    (e) => {
      if (editorMode !== 'edit') return;
      const target = pickEditableTarget(e.target);
      if (!target || target === selectedEl) {
        hoverBox.style.display = 'none';
        hoverEl = null;
        return;
      }
      hoverEl = target;
      hoverTag.textContent = target.dataset?.cmsInsertedId
        ? `CUSTOM BLOCK · ${target.tagName}`
        : `${target.tagName}${target.id ? '#' + target.id : ''}`;
      positionOverlayBox(hoverBox, target);
    },
    true
  );

  document.addEventListener(
    'click',
    (e) => {
      if (editorMode !== 'edit') return;
      const target = pickEditableTarget(e.target);
      if (!target) return;
      if (inlineEditingEl && inlineEditingEl === target) return;

      e.preventDefault();
      e.stopPropagation();

      if (inlineEditingEl && inlineEditingEl !== target) {
        inlineEditingEl.removeAttribute('contenteditable');
        inlineEditingEl = null;
      }

      selectedEl = target;
      hoverBox.style.display = 'none';
      selTag.textContent = target.dataset?.cmsInsertedId
        ? 'CUSTOM BLOCK'
        : `${target.tagName} · Click Inspector or Double-Click to Type`;
      positionOverlayBox(selectBox, target);
      postToAdmin('ELEMENT_SELECTED', describeElement(target));
    },
    true
  );

  document.addEventListener(
    'dblclick',
    (e) => {
      if (editorMode !== 'edit') return;
      const target = pickEditableTarget(e.target);
      if (!target || !isPureTextElement(target)) return;
      e.preventDefault();
      e.stopPropagation();
      snapshotOriginal(target);
      inlineEditingEl = target;
      target.setAttribute('contenteditable', 'plaintext-only');
      target.focus();

      const syncInline = () => {
        positionOverlayBox(selectBox, target);
        postToAdmin('INLINE_TEXT_CHANGED', {
          selector: computeUniqueSelector(target),
          blockKey: hashSelectorKey(computeUniqueSelector(target)),
          insertedId: target.dataset?.cmsInsertedId || null,
          text: target.textContent || '',
        });
      };
      target.addEventListener('input', syncInline);
      target.addEventListener(
        'blur',
        () => {
          target.removeEventListener('input', syncInline);
          target.removeAttribute('contenteditable');
          inlineEditingEl = null;
        },
        { once: true }
      );
    },
    true
  );

  const reposition = () => {
    if (selectedEl && document.contains(selectedEl)) positionOverlayBox(selectBox, selectedEl);
    if (hoverEl && document.contains(hoverEl)) positionOverlayBox(hoverBox, hoverEl);
  };
  window.addEventListener('scroll', reposition, { passive: true });
  window.addEventListener('resize', reposition, { passive: true });

  window.addEventListener('message', (event) => {
    if (event.origin !== window.location.origin) return;
    const msg = event.data;
    if (!msg || msg.source !== 'mw-cms-admin') return;

    if (msg.type === 'CMS_APPLY_STATE') {
      applyAllCustomizations(msg.payload?.pageData, msg.payload?.settings, msg.payload?.snippets);
      if (selectedEl && document.contains(selectedEl)) {
        positionOverlayBox(selectBox, selectedEl);
      }
      postToAdmin('IMAGES_SCANNED', scanPageImages());
    } else if (msg.type === 'CMS_SET_MODE') {
      editorMode = msg.payload?.mode === 'browse' ? 'browse' : 'edit';
      if (editorMode === 'browse') {
        hoverBox.style.display = 'none';
        selectBox.style.display = 'none';
      } else if (selectedEl && document.contains(selectedEl)) {
        positionOverlayBox(selectBox, selectedEl);
      }
    } else if (msg.type === 'CMS_SELECT_SELECTOR') {
      const sel = msg.payload?.selector;
      if (!sel) {
        selectedEl = null;
        selectBox.style.display = 'none';
        return;
      }
      try {
        const el = document.querySelector(sel);
        if (el) {
          selectedEl = el;
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          setTimeout(() => positionOverlayBox(selectBox, el), 260);
          postToAdmin('ELEMENT_SELECTED', describeElement(el));
        }
      } catch {
        // Invalid selector
      }
    } else if (msg.type === 'CMS_SCAN_IMAGES') {
      postToAdmin('IMAGES_SCANNED', scanPageImages());
    }
  });

  postToAdmin('CANVAS_READY', {
    pagePath: PAGE_PATH,
    pageId: PAGE_ID,
    title: initialPageTitle,
    metaDescription: initialMetaDesc,
    images: scanPageImages(),
  });
}

if (IS_EDIT_MODE) {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupEditModeBridge, { once: true });
  } else {
    setupEditModeBridge();
  }
} else {
  hydrateFromFirestore();
}
