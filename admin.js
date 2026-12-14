import {
  initCmsFirebase,
  handleFirestoreError,
  OperationType,
  BOOTSTRAP_SUPER_ADMIN_EMAIL,
  BUILTIN_ROLES,
  POWER_KEYS,
  emailToMemberId,
  pathToPageId,
  normalizePagePath,
  normalizePowers,
  isSafeUrl,
  sanitizeCss,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  limit,
  serverTimestamp,
} from '/cms-firebase.js';

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];

const STARTER_SNIPPETS = {
  'glow-cta': {
    name: 'Gold Primary Button Glow',
    description: 'Adds a subtle warm accent halo on primary buttons on hover.',
    scope: 'global',
    cssCode: `.btn.primary:hover {\n  box-shadow: 0 0 24px rgba(212, 175, 55, 0.35);\n  transform: translateY(-1px);\n}`,
  },
  'card-lift': {
    name: 'Smooth Card Hover Lift',
    description: 'Subtly elevates project and blog cards on pointer hover.',
    scope: 'global',
    cssCode: `.card, article {\n  transition: transform 180ms ease, border-color 180ms ease;\n}\n.card:hover, article:hover {\n  transform: translateY(-2px);\n}`,
  },
  'wider-container': {
    name: 'Wider Desktop Container',
    description: 'Expands main page container width slightly on large displays.',
    scope: 'global',
    cssCode: `@media (min-width: 1280px) {\n  .wrap, .container { max-width: 1240px; }\n}`,
  },
};

const state = {
  auth: null,
  db: null,
  googleProvider: null,
  user: null,
  member: null, // { email, displayName, roleName, roleLabel, powers, active }
  isSuperAdmin: false,

  manifest: {
    pages: [
      { path: '/', label: 'Home (/)' },
      { path: '/about', label: 'About (/about)' },
      { path: '/services', label: 'Services (/services)' },
      { path: '/pricing', label: 'Pricing (/pricing)' },
      { path: '/projects', label: 'Projects (/projects)' },
      { path: '/contact', label: 'Contact (/contact)' },
      { path: '/blogs', label: 'Blogs (/blogs)' },
    ],
    images: [],
  },

  currentPagePath: '/',
  currentPageId: 'home',
  pageDocExists: false,
  pageData: createEmptyPage('/'),
  dirty: false,

  undoStack: [],
  redoStack: [],

  selected: null, // element descriptor from canvas
  pageImages: [],

  snippets: [],
  media: [],
  users: [],
  rolePresets: [],
  globalDocExists: false,
  globalSettings: createEmptyGlobal(),
};

function createEmptyPage(pagePath) {
  return {
    pagePath,
    pageTitle: '',
    metaDescription: '',
    blocks: {},
    insertedBlocks: [],
    pageCss: '',
  };
}

function createEmptyGlobal() {
  return {
    themeVars: {},
    globalCss: '',
    announcementEnabled: false,
    announcementText: '',
    announcementHref: '',
  };
}

function hasPower(powerKey) {
  if (state.isSuperAdmin) return true;
  return Boolean(state.member?.active && state.member?.powers?.[powerKey]);
}

function canEditAnyPageField() {
  return (
    hasPower('publishLive') ||
    hasPower('editContent') ||
    hasPower('editStyles') ||
    hasPower('manageImages') ||
    hasPower('editCss')
  );
}

let toastTimer = null;
function showToast(msg) {
  const el = $('#toast');
  if (!el) return;
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.hidden = true;
  }, 3200);
}

function setSaveStatus(dirty, customText = '') {
  state.dirty = dirty;
  const el = $('#save-status');
  if (!el) return;
  if (customText) {
    el.textContent = customText;
    el.className = 'save-status is-saved';
    return;
  }
  if (dirty) {
    el.textContent = 'Unsaved edits';
    el.className = 'save-status is-dirty';
  } else {
    el.textContent = 'All changes live';
    el.className = 'save-status is-saved';
  }
}

function pushUndoSnapshot() {
  state.undoStack.push(JSON.stringify(state.pageData));
  if (state.undoStack.length > 40) state.undoStack.shift();
  state.redoStack = [];
  syncHistoryButtons();
}

function syncHistoryButtons() {
  $('#btn-undo').disabled = state.undoStack.length === 0;
  $('#btn-redo').disabled = state.redoStack.length === 0;
}

function postToCanvas(type, payload) {
  const iframe = $('#site-iframe');
  if (!iframe || !iframe.contentWindow) return;
  iframe.contentWindow.postMessage({ source: 'mw-cms-admin', type, payload }, window.location.origin);
}

function syncCanvasPreview() {
  postToCanvas('CMS_APPLY_STATE', {
    pageData: state.pageData,
    settings: state.globalSettings,
    snippets: state.snippets,
  });
}

// =========================================================================
// Image Compression Helper (Client-side WebP optimizer for Firestore)
// =========================================================================
async function compressImageFile(file) {
  if (!file || !file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (PNG, JPG, WebP, AVIF, or GIF).');
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const maxDim = 1280;
        let w = img.naturalWidth || 800;
        let h = img.naturalHeight || 600;
        if (w > maxDim || h > maxDim) {
          const scale = Math.min(maxDim / w, maxDim / h);
          w = Math.round(w * scale);
          h = Math.round(h * scale);
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);

        let quality = 0.82;
        let dataUrl = canvas.toDataURL('image/webp', quality);
        while (dataUrl.length > 380_000 && quality > 0.35) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL('image/webp', quality);
        }
        if (dataUrl.length > 420_000) {
          reject(new Error('Image is still too large after compression. Try a smaller file or paste an HTTPS URL.'));
          return;
        }
        resolve({ dataUrl, width: w, height: h });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

// =========================================================================
// Manifest Loading (All Pages + Built-in Site Images)
// =========================================================================
async function loadManifest() {
  try {
    const res = await fetch('/cms-manifest.json', { cache: 'no-cache' });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.pages) && data.pages.length > 0) {
        state.manifest.pages = data.pages;
      }
      if (Array.isArray(data.images)) {
        state.manifest.images = data.images;
      }
    }
  } catch {
    // Fallback to defaults
  }

  const pageSelect = $('#page-select');
  const snipScope = $('#snip-scope');
  pageSelect.textContent = '';
  snipScope.textContent = '';

  const globalOpt = document.createElement('option');
  globalOpt.value = 'global';
  globalOpt.textContent = 'All Pages (Global)';
  snipScope.appendChild(globalOpt);

  for (const p of state.manifest.pages) {
    const opt = document.createElement('option');
    opt.value = p.path;
    opt.textContent = p.label;
    pageSelect.appendChild(opt);

    const sOpt = document.createElement('option');
    sOpt.value = p.path;
    sOpt.textContent = `Only ${p.label}`;
    snipScope.appendChild(sOpt);
  }
  renderBuiltinMedia();
}

// =========================================================================
// Auth & RBAC Bootstrap
// =========================================================================
async function resolveMemberRole(user) {
  const email = String(user.email || '').trim().toLowerCase();
  const memberId = emailToMemberId(email);
  const isBootstrap = email === BOOTSTRAP_SUPER_ADMIN_EMAIL && user.emailVerified === true;

  const ref = doc(state.db, 'cms_users', memberId);
  let snap = null;
  try {
    snap = await getDoc(ref);
  } catch (err) {
    if (!isBootstrap) {
      return null;
    }
    handleFirestoreError(err, OperationType.GET, `cms_users/${memberId}`);
  }

  if (snap && snap.exists()) {
    const data = snap.data();
    if (isBootstrap) {
      return {
        id: memberId,
        ...data,
        roleName: 'super_admin',
        roleLabel: data.roleLabel || 'Super Admin',
        powers: normalizePowers(BUILTIN_ROLES.super_admin.powers),
        active: true,
      };
    }
    return { id: memberId, ...data };
  }

  // First-time sign-in for root Super Admin -> auto-create Super Admin record in Firestore
  if (isBootstrap) {
    const record = {
      email,
      displayName: (user.displayName || 'Jishnu').slice(0, 100),
      roleName: 'super_admin',
      roleLabel: 'Super Admin',
      powers: normalizePowers(BUILTIN_ROLES.super_admin.powers),
      active: true,
      addedByUid: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(ref, record);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `cms_users/${memberId}`);
    }
    return { id: memberId, ...record };
  }

  return null;
}

function applyRolePermissionsToUI() {
  $('#user-name').textContent = state.member.displayName || state.member.email;
  $('#user-role').textContent = state.isSuperAdmin
    ? 'Super Admin · All Powers'
    : state.member.roleLabel || state.member.roleName;

  // Navigation visibility
  $('#nav-tab-users').hidden = !hasPower('manageUsers');

  // Insert block buttons
  const canInsertText = hasPower('editContent') || hasPower('publishLive');
  const canInsertImg = hasPower('manageImages') || hasPower('publishLive');
  $$('.insert-btn').forEach((btn) => {
    const type = btn.dataset.insert;
    btn.disabled = type === 'image' ? !canInsertImg : !canInsertText;
  });

  // Page CSS section
  $('#page-css-section').hidden = !hasPower('editCss') && !hasPower('publishLive');

  // Publish & reset buttons
  $('#btn-publish').disabled = !canEditAnyPageField();
  $('#btn-reset-page').hidden = !hasPower('publishLive');

  // Super Admin option in Users role selector (only Super Admin can assign super_admin)
  const superOpt = $('#usr-role option[value="super_admin"]');
  if (superOpt) superOpt.disabled = !state.isSuperAdmin;

  // CSS Snippet form save button
  const snipBtn = $('#snippet-form button[type="submit"]');
  if (snipBtn) snipBtn.disabled = !hasPower('editCss');
  $('#btn-new-snippet').disabled = !hasPower('editCss');

  // Media upload save button
  $('#btn-save-media').disabled = !hasPower('manageImages');

  // Global theme save button
  $('#btn-save-global').disabled = !(hasPower('editStyles') || hasPower('editCss') || hasPower('publishLive'));
}

async function bootAuthorizedWorkspace() {
  $('#auth-gate').hidden = true;
  $('#studio-app').hidden = false;
  applyRolePermissionsToUI();

  await Promise.all([
    loadGlobalSettings(),
    loadSnippets(),
    loadMediaLibrary(),
    loadPageData('/'),
    hasPower('manageUsers') ? loadUsersAndPresets() : Promise.resolve(),
  ]);

  loadIframeForPage('/');
}

// =========================================================================
// Data Loaders (Bounded, Quota-Efficient, Error-Handled)
// =========================================================================
async function loadGlobalSettings() {
  const path = 'cms_settings/global';
  try {
    const snap = await getDoc(doc(state.db, 'cms_settings', 'global'));
    if (snap.exists()) {
      state.globalDocExists = true;
      state.globalSettings = { ...createEmptyGlobal(), ...snap.data() };
    } else {
      state.globalDocExists = false;
      state.globalSettings = createEmptyGlobal();
    }
    populateGlobalThemeForm();
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

async function loadSnippets() {
  const path = 'cms_snippets';
  try {
    const snap = await getDocs(query(collection(state.db, 'cms_snippets'), limit(50)));
    state.snippets = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    renderSnippetsList();
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

async function loadMediaLibrary() {
  const path = 'cms_media';
  try {
    const snap = await getDocs(query(collection(state.db, 'cms_media'), limit(60)));
    state.media = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    renderMediaGrid();
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

async function loadPageData(pagePath) {
  const cleanPath = normalizePagePath(pagePath);
  const pageId = pathToPageId(cleanPath);
  state.currentPagePath = cleanPath;
  state.currentPageId = pageId;
  state.selected = null;
  state.undoStack = [];
  state.redoStack = [];
  syncHistoryButtons();
  renderInspectorEmpty();

  const path = `cms_pages/${pageId}`;
  try {
    const snap = await getDoc(doc(state.db, 'cms_pages', pageId));
    if (snap.exists()) {
      const data = snap.data();
      state.pageDocExists = true;
      state.pageData = {
        pagePath: data.pagePath || cleanPath,
        pageTitle: data.pageTitle || '',
        metaDescription: data.metaDescription || '',
        blocks: data.blocks && typeof data.blocks === 'object' ? JSON.parse(JSON.stringify(data.blocks)) : {},
        insertedBlocks: Array.isArray(data.insertedBlocks) ? JSON.parse(JSON.stringify(data.insertedBlocks)) : [],
        pageCss: data.pageCss || '',
      };
    } else {
      state.pageDocExists = false;
      state.pageData = createEmptyPage(cleanPath);
    }
    $('#seo-title').value = state.pageData.pageTitle;
    $('#seo-desc').value = state.pageData.metaDescription;
    $('#page-css-input').value = state.pageData.pageCss;
    $('#canvas-path').textContent = cleanPath;
    setSaveStatus(false);
    renderModifiedBlocksList();
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

function loadIframeForPage(pagePath) {
  const clean = normalizePagePath(pagePath);
  const iframe = $('#site-iframe');
  iframe.src = `${clean}?cms_edit=1`;
}

// =========================================================================
// Page Publish & Reset
// =========================================================================
async function publishCurrentPage() {
  if (!canEditAnyPageField()) {
    showToast('Your role is read-only and cannot publish changes.');
    return;
  }
  const btn = $('#btn-publish');
  btn.disabled = true;
  btn.textContent = 'Publishing…';

  const pageId = state.currentPageId;
  const ref = doc(state.db, 'cms_pages', pageId);
  const email = String(state.user.email || '').trim().toLowerCase();
  const path = `cms_pages/${pageId}`;

  try {
    const canFull = state.isSuperAdmin || hasPower('publishLive');
    const canBlocks = hasPower('editContent') || hasPower('editStyles') || hasPower('manageImages');
    const canCss = hasPower('editCss');

    if (!state.pageDocExists) {
      const payload = {
        pagePath: state.currentPagePath,
        pageTitle: (canFull || canBlocks ? state.pageData.pageTitle : '').slice(0, 200),
        metaDescription: (canFull || canBlocks ? state.pageData.metaDescription : '').slice(0, 320),
        blocks: canFull || canBlocks ? state.pageData.blocks : {},
        insertedBlocks: canFull || canBlocks ? state.pageData.insertedBlocks.slice(0, 40) : [],
        pageCss: canFull || canCss ? sanitizeCss(state.pageData.pageCss) : '',
        updatedByUid: state.user.uid,
        updatedByEmail: email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(ref, payload);
      state.pageDocExists = true;
    } else {
      const updatePayload = {
        updatedByUid: state.user.uid,
        updatedByEmail: email,
        updatedAt: serverTimestamp(),
      };
      if (canFull) {
        updatePayload.pageTitle = state.pageData.pageTitle.slice(0, 200);
        updatePayload.metaDescription = state.pageData.metaDescription.slice(0, 320);
        updatePayload.blocks = state.pageData.blocks;
        updatePayload.insertedBlocks = state.pageData.insertedBlocks.slice(0, 40);
        updatePayload.pageCss = sanitizeCss(state.pageData.pageCss);
      } else if (canBlocks) {
        updatePayload.pageTitle = state.pageData.pageTitle.slice(0, 200);
        updatePayload.metaDescription = state.pageData.metaDescription.slice(0, 320);
        updatePayload.blocks = state.pageData.blocks;
        updatePayload.insertedBlocks = state.pageData.insertedBlocks.slice(0, 40);
      } else if (canCss) {
        updatePayload.pageCss = sanitizeCss(state.pageData.pageCss);
      }
      await updateDoc(ref, updatePayload);
    }

    // Clear local visitor session cache for this page so View Live shows immediately
    try {
      sessionStorage.removeItem(`mw_cms_cache_v1_${pageId}`);
    } catch {
      // ignore
    }

    setSaveStatus(false, 'Published live');
    showToast(`Published changes to ${state.currentPagePath}`);
  } catch (err) {
    showToast('Publish failed — check your role permissions.');
    handleFirestoreError(err, OperationType.WRITE, path);
  } finally {
    btn.disabled = !canEditAnyPageField();
    btn.textContent = 'Publish Live';
  }
}

async function resetCurrentPage() {
  if (!hasPower('publishLive')) {
    showToast('Only users with Publish Live power can reset an entire page.');
    return;
  }
  const pageId = state.currentPageId;
  pushUndoSnapshot();
  state.pageData = createEmptyPage(state.currentPagePath);
  $('#seo-title').value = '';
  $('#seo-desc').value = '';
  $('#page-css-input').value = '';
  syncCanvasPreview();
  renderModifiedBlocksList();
  renderInspectorEmpty();

  if (state.pageDocExists) {
    try {
      await deleteDoc(doc(state.db, 'cms_pages', pageId));
      state.pageDocExists = false;
      setSaveStatus(false, 'Page reset to original');
      showToast('Page customizations cleared.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `cms_pages/${pageId}`);
    }
  } else {
    setSaveStatus(false);
    showToast('Draft cleared.');
  }
}

// =========================================================================
// Block Editing & Inspector Binding
// =========================================================================
function ensureBlockEntry(descriptor) {
  const key = descriptor.blockKey;
  if (!state.pageData.blocks[key]) {
    state.pageData.blocks[key] = {
      selector: descriptor.selector,
      kind: descriptor.kind,
      styles: {},
    };
  }
  return state.pageData.blocks[key];
}

function getSelectedInsertedBlock() {
  if (!state.selected?.insertedId) return null;
  return state.pageData.insertedBlocks.find((b) => b.id === state.selected.insertedId) || null;
}

function renderInspectorEmpty() {
  $('#inspector-empty').hidden = false;
  $('#inspector-active').hidden = true;
}

function setActiveInspectorTab(tabName) {
  $$('.itab').forEach((b) => b.classList.toggle('is-active', b.dataset.itab === tabName));
  $('#itab-content').hidden = tabName !== 'content';
  $('#itab-style').hidden = tabName !== 'style';
  $('#itab-image').hidden = tabName !== 'image';
}

function populateInspector(desc) {
  state.selected = desc;
  $('#inspector-empty').hidden = true;
  $('#inspector-active').hidden = false;

  const inserted = getSelectedInsertedBlock();
  const override = inserted || state.pageData.blocks[desc.blockKey] || {};
  const styles = override.styles || {};

  $('#sel-tag-title').textContent = inserted
    ? `Custom ${inserted.type.toUpperCase()} Block`
    : `${desc.tagName.toUpperCase()} · ${desc.kind === 'image' ? 'Image' : desc.kind === 'link' ? 'Link / Button' : desc.kind === 'text' ? 'Text Block' : 'Container'}`;
  $('#sel-selector').textContent = desc.selector;

  // Parent breadcrumb jump buttons
  const ancBar = $('#sel-ancestors');
  ancBar.textContent = '';
  for (const anc of desc.ancestors || []) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ancestor-btn mono';
    btn.textContent = `↑ ${anc.label}`;
    btn.onclick = () => postToCanvas('CMS_SELECT_SELECTOR', { selector: anc.selector });
    ancBar.appendChild(btn);
  }

  // Content tab
  const canEditText = inserted ? inserted.type !== 'divider' : desc.text !== null;
  $('#content-text-group').hidden = !canEditText;
  $('#inp-text').value = inserted ? inserted.text || '' : override.text ?? desc.text ?? '';
  $('#inp-text').disabled = !hasPower('editContent');

  $('#content-subtext-group').hidden = !(inserted && inserted.type === 'banner');
  $('#inp-subtext').value = inserted?.subtext || '';
  $('#inp-subtext').disabled = !hasPower('editContent');

  const isLink = desc.tagName === 'a' || (inserted && inserted.type === 'button');
  $('#content-href-group').hidden = !isLink;
  $('#inp-href').value = inserted ? inserted.href || '' : override.href ?? desc.href ?? '';
  $('#inp-href').disabled = !hasPower('editContent');

  $('#inp-hidden').checked = Boolean(override.hidden);
  $('#inp-hidden').disabled = !hasPower('editContent');
  $('#btn-delete-inserted').hidden = !inserted;
  $('#btn-reset-block').hidden = Boolean(inserted);

  // Style tab
  const canStyle = hasPower('editStyles');
  const setStyleField = (id, val) => {
    const el = $(id);
    if (!el) return;
    el.value = val || '';
    el.disabled = !canStyle;
  };
  const colorVal = styles.color || desc.computed?.color || '';
  setStyleField('#st-color', colorVal);
  if (/^#[0-9a-f]{6}$/i.test(colorVal)) $('#st-color-pick').value = colorVal;
  $('#st-color-pick').disabled = !canStyle;

  setStyleField('#st-weight', styles.fontWeight || '');
  setStyleField('#st-size', styles.fontSize || '');
  setStyleField('#st-family', styles.fontFamily || '');
  setStyleField('#st-lh', styles.lineHeight || '');
  setStyleField('#st-ls', styles.letterSpacing || '');
  setStyleField('#st-align', styles.textAlign || '');
  setStyleField('#st-transform', styles.textTransform || '');

  const bgVal = styles.backgroundColor || '';
  setStyleField('#st-bg', bgVal);
  if (/^#[0-9a-f]{6}$/i.test(bgVal)) $('#st-bg-pick').value = bgVal;
  $('#st-bg-pick').disabled = !canStyle;

  setStyleField('#st-padding', styles.padding || '');
  setStyleField('#st-margin', styles.margin || '');
  setStyleField('#st-radius', styles.borderRadius || '');
  setStyleField('#st-maxw', styles.maxWidth || '');
  setStyleField('#st-bw', styles.borderWidth || '');
  setStyleField('#st-bc', styles.borderColor || '');
  if (/^#[0-9a-f]{6}$/i.test(styles.borderColor || '')) $('#st-bc-pick').value = styles.borderColor;
  $('#st-bc-pick').disabled = !canStyle;
  setStyleField('#st-shadow', styles.boxShadow || '');

  const op = styles.opacity || '1';
  $('#st-opacity').value = op;
  $('#st-opacity').disabled = !canStyle;
  $('#st-opacity-val').textContent = `${Math.round(Number(op) * 100)}%`;

  // Image & Ratio tab
  const isImg = desc.kind === 'image' || (inserted && inserted.type === 'image');
  $('#img-not-selected-note').hidden = isImg;
  $('#img-controls-wrap').hidden = !isImg;

  const canImg = hasPower('manageImages');
  if (isImg) {
    const src = override.imgSrc || desc.imgSrc || '';
    $('#img-preview').src = isSafeUrl(src, true) ? src : '';
    $('#img-dims').textContent =
      desc.imgNaturalWidth > 0 ? `${desc.imgNaturalWidth} × ${desc.imgNaturalHeight}px` : 'Custom image';
    $('#img-src').value = src;
    $('#img-src').disabled = !canImg;
    $('#img-alt').value = override.imgAlt ?? desc.imgAlt ?? '';
    $('#img-alt').disabled = !canImg;
    $('#img-upload-direct').disabled = !canImg;
    $('#img-fit').value = override.imgFit || 'cover';
    $('#img-fit').disabled = !canImg;
    $('#img-pos').value = override.imgPos || 'center';
    $('#img-pos').disabled = !canImg;
    $('#img-width').value = override.imgWidth || '';
    $('#img-width').disabled = !canImg;
    $('#img-radius').value = override.imgRadius || '';
    $('#img-radius').disabled = !canImg;

    const ratio = override.imgRatio || 'auto';
    $$('#ratio-picker .ratio-btn').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.ratio === ratio);
      b.disabled = !canImg;
    });
    setActiveInspectorTab('image');
  } else {
    setActiveInspectorTab('content');
  }
}

function mutateSelectedBlock(mutator, recordUndo = true) {
  if (!state.selected) return;
  if (recordUndo) pushUndoSnapshot();
  const inserted = getSelectedInsertedBlock();
  if (inserted) {
    if (!inserted.styles) inserted.styles = {};
    mutator(inserted, true);
  } else {
    const entry = ensureBlockEntry(state.selected);
    if (!entry.styles) entry.styles = {};
    mutator(entry, false);
  }
  setSaveStatus(true);
  syncCanvasPreview();
  renderModifiedBlocksList();
}

function insertNewBlock(type, presetImg = null) {
  if (type === 'image' && !hasPower('manageImages')) {
    showToast('Your role does not have Manage Images power.');
    return;
  }
  if (type !== 'image' && !hasPower('editContent')) {
    showToast('Your role does not have Edit Content power.');
    return;
  }
  if (state.pageData.insertedBlocks.length >= 40) {
    showToast('Maximum of 40 custom blocks reached for this page.');
    return;
  }

  pushUndoSnapshot();
  const id = `cb_${Date.now().toString(36)}`;
  const anchorSelector = state.selected?.selector || '#main > section:nth-of-type(1)';
  const position = state.selected ? 'after' : 'prepend';

  const block = {
    id,
    anchorSelector,
    position,
    type,
    text:
      type === 'heading'
        ? 'New Custom Headline'
        : type === 'button'
        ? 'Get a Free Quote'
        : type === 'banner'
        ? 'Important Update'
        : type === 'image'
        ? presetImg?.title || 'Image caption (optional)'
        : type === 'divider'
        ? ''
        : 'Click here or edit in the right inspector to customize this paragraph.',
    subtext: type === 'banner' ? 'Add supporting details or an offer here.' : '',
    href: type === 'button' ? '/contact' : '',
    imgSrc: type === 'image' ? presetImg?.url || '/src/assets/images/og-myworkshop-1200x630.jpg' : '',
    imgAlt: type === 'image' ? presetImg?.alt || 'Custom website visual' : '',
    imgRatio: type === 'image' ? presetImg?.aspectRatio || '16/9' : 'auto',
    imgFit: 'cover',
    imgPos: 'center',
    imgWidth: '100%',
    imgRadius: type === 'image' ? '12px' : '',
    styles: {
      margin: '20px 0',
    },
    hidden: false,
  };

  state.pageData.insertedBlocks.push(block);
  setSaveStatus(true);
  syncCanvasPreview();
  renderModifiedBlocksList();
  switchWorkspaceTab('editor');
  setTimeout(() => {
    postToCanvas('CMS_SELECT_SELECTOR', { selector: `[data-cms-inserted-id="${id}"]` });
  }, 80);
  showToast(`Added new ${type} block.`);
}

function renderModifiedBlocksList() {
  const list = $('#modified-blocks-list');
  list.textContent = '';

  const blockEntries = Object.entries(state.pageData.blocks || {});
  const insertedEntries = state.pageData.insertedBlocks || [];

  if (blockEntries.length === 0 && insertedEntries.length === 0) {
    const p = document.createElement('p');
    p.className = 'empty-note';
    p.textContent = 'Click any element on the page to customize its text, colors, font weight, spacing, or image ratio.';
    list.appendChild(p);
    return;
  }

  for (const blk of insertedEntries) {
    const item = document.createElement('div');
    item.className = 'block-item';
    const left = document.createElement('div');
    left.style.minWidth = '0';
    const title = document.createElement('div');
    title.className = 'block-item-title';
    title.textContent = `+ ${blk.type.toUpperCase()}: ${(blk.text || blk.imgAlt || blk.id).slice(0, 32)}`;
    const meta = document.createElement('div');
    meta.className = 'block-item-meta';
    meta.textContent = `Custom inserted block`;
    left.append(title, meta);
    item.appendChild(left);
    item.onclick = () =>
      postToCanvas('CMS_SELECT_SELECTOR', { selector: `[data-cms-inserted-id="${blk.id}"]` });
    list.appendChild(item);
  }

  for (const [key, cfg] of blockEntries) {
    const item = document.createElement('div');
    item.className = 'block-item';
    const left = document.createElement('div');
    left.style.minWidth = '0';
    const title = document.createElement('div');
    title.className = 'block-item-title';
    title.textContent = cfg.text
      ? cfg.text.slice(0, 34)
      : cfg.imgSrc
      ? `Image override (${cfg.imgRatio || 'auto'})`
      : cfg.selector.slice(-34);
    const meta = document.createElement('div');
    meta.className = 'block-item-meta';
    const flags = [];
    if (cfg.text !== undefined) flags.push('Text');
    if (cfg.styles && Object.keys(cfg.styles).length) flags.push('Style');
    if (cfg.imgSrc || cfg.imgRatio) flags.push('Image');
    if (cfg.hidden) flags.push('Hidden');
    meta.textContent = flags.join(' · ') || key;
    left.append(title, meta);
    item.appendChild(left);
    item.onclick = () => postToCanvas('CMS_SELECT_SELECTOR', { selector: cfg.selector });
    list.appendChild(item);
  }
}

// =========================================================================
// CSS Snippets Workspace
// =========================================================================
function renderSnippetsList() {
  const container = $('#snippets-list');
  container.textContent = '';

  if (state.snippets.length === 0) {
    const p = document.createElement('p');
    p.className = 'empty-note';
    p.textContent = 'No CSS snippets saved yet. Use the form or click a starter template below.';
    container.appendChild(p);
    return;
  }

  for (const snip of state.snippets) {
    const card = document.createElement('div');
    card.className = 'snippet-card';
    if ($('#snip-id').value === snip.id) card.classList.add('is-selected');

    const top = document.createElement('div');
    top.className = 'snippet-card-top';
    const name = document.createElement('span');
    name.className = 'snippet-name';
    name.textContent = snip.name;

    const toggle = document.createElement('input');
    toggle.type = 'checkbox';
    toggle.checked = Boolean(snip.enabled);
    toggle.disabled = !hasPower('editCss');
    toggle.title = 'Enable or disable CSS snippet';
    toggle.onclick = async (e) => {
      e.stopPropagation();
      await toggleSnippetEnabled(snip, toggle.checked);
    };
    top.append(name, toggle);

    const meta = document.createElement('div');
    meta.className = 'tiny muted mono';
    meta.textContent = `Scope: ${snip.scope} · ${snip.enabled ? 'Active' : 'Disabled'}`;

    card.append(top, meta);
    card.onclick = () => loadSnippetIntoForm(snip);
    container.appendChild(card);
  }
}

function loadSnippetIntoForm(snip) {
  $('#snippet-form-title').textContent = 'Edit CSS Snippet';
  $('#snip-id').value = snip.id;
  $('#snip-name').value = snip.name || '';
  $('#snip-scope').value = snip.scope || 'global';
  $('#snip-desc').value = snip.description || '';
  $('#snip-code').value = snip.cssCode || '';
  $('#snip-enabled').checked = Boolean(snip.enabled);
  $('#btn-delete-snippet').hidden = !hasPower('editCss');
  renderSnippetsList();
}

function clearSnippetForm() {
  $('#snippet-form-title').textContent = 'Create CSS Snippet';
  $('#snip-id').value = '';
  $('#snip-name').value = '';
  $('#snip-scope').value = 'global';
  $('#snip-desc').value = '';
  $('#snip-code').value = '';
  $('#snip-enabled').checked = true;
  $('#btn-delete-snippet').hidden = true;
  renderSnippetsList();
}

async function toggleSnippetEnabled(snip, enabled) {
  if (!hasPower('editCss')) return;
  const path = `cms_snippets/${snip.id}`;
  try {
    await updateDoc(doc(state.db, 'cms_snippets', snip.id), {
      enabled: Boolean(enabled),
      updatedByUid: state.user.uid,
      updatedAt: serverTimestamp(),
    });
    snip.enabled = Boolean(enabled);
    renderSnippetsList();
    syncCanvasPreview();
    showToast(`${snip.name}: ${enabled ? 'Enabled' : 'Disabled'}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

async function saveSnippet(e) {
  e.preventDefault();
  if (!hasPower('editCss')) {
    showToast('Your role does not have Custom CSS power.');
    return;
  }
  const existingId = $('#snip-id').value.trim();
  const id = existingId || `snip_${Date.now().toString(36)}`;
  const ref = doc(state.db, 'cms_snippets', id);
  const path = `cms_snippets/${id}`;

  const base = {
    name: $('#snip-name').value.trim().slice(0, 80),
    description: $('#snip-desc').value.trim().slice(0, 240),
    scope: $('#snip-scope').value.trim().slice(0, 200) || 'global',
    cssCode: sanitizeCss($('#snip-code').value),
    enabled: $('#snip-enabled').checked,
    updatedByUid: state.user.uid,
    updatedAt: serverTimestamp(),
  };

  try {
    if (existingId) {
      await updateDoc(ref, base);
    } else {
      await setDoc(ref, { ...base, createdAt: serverTimestamp() });
    }
    await loadSnippets();
    syncCanvasPreview();
    showToast(`Saved CSS snippet "${base.name}"`);
    clearSnippetForm();
  } catch (err) {
    handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

async function deleteSelectedSnippet() {
  const id = $('#snip-id').value.trim();
  if (!id || !hasPower('editCss')) return;
  const path = `cms_snippets/${id}`;
  try {
    await deleteDoc(doc(state.db, 'cms_snippets', id));
    await loadSnippets();
    syncCanvasPreview();
    clearSnippetForm();
    showToast('CSS snippet deleted.');
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// =========================================================================
// Media Library & Page Images Workspace
// =========================================================================
function renderPageImagesList() {
  const list = $('#page-images-list');
  $('#page-images-count').textContent = String(state.pageImages.length);
  list.textContent = '';

  if (state.pageImages.length === 0) {
    const p = document.createElement('p');
    p.className = 'empty-note';
    p.textContent = 'No images detected on this page yet.';
    list.appendChild(p);
    return;
  }

  for (const imgInfo of state.pageImages) {
    const row = document.createElement('div');
    row.className = 'page-img-row';
    const thumb = document.createElement('img');
    thumb.src = isSafeUrl(imgInfo.src, true) ? imgInfo.src : '';
    thumb.alt = imgInfo.alt;
    thumb.referrerPolicy = 'no-referrer';

    const info = document.createElement('div');
    info.style.minWidth = '0';
    const title = document.createElement('div');
    title.className = 'block-item-title';
    title.textContent = imgInfo.alt || 'Untitled image';
    const meta = document.createElement('div');
    meta.className = 'tiny muted mono';
    meta.textContent = `${imgInfo.width}×${imgInfo.height}px · Click to edit ratio or swap`;
    info.append(title, meta);

    row.append(thumb, info);
    row.onclick = () => {
      switchWorkspaceTab('editor');
      postToCanvas('CMS_SELECT_SELECTOR', { selector: imgInfo.selector });
    };
    list.appendChild(row);
  }
}

function renderMediaGrid() {
  const grid = $('#media-grid');
  grid.textContent = '';
  if (state.media.length === 0) {
    const p = document.createElement('p');
    p.className = 'empty-note';
    p.textContent = 'No uploaded media yet. Upload an image above or pick from built-in site assets below.';
    grid.appendChild(p);
    return;
  }

  for (const item of state.media) {
    grid.appendChild(createMediaCard(item, true));
  }
}

function renderBuiltinMedia() {
  const grid = $('#builtin-media-grid');
  grid.textContent = '';
  for (const imgPath of state.manifest.images) {
    const name = imgPath.split('/').pop() || imgPath;
    grid.appendChild(
      createMediaCard(
        {
          id: null,
          title: name,
          alt: name.replace(/[-_]/g, ' ').replace(/\.[a-z0-9]+$/i, ''),
          url: imgPath,
          aspectRatio: 'auto',
        },
        false
      )
    );
  }
}

function createMediaCard(item, allowDelete) {
  const card = document.createElement('div');
  card.className = 'media-card';

  const img = document.createElement('img');
  img.src = isSafeUrl(item.url, true) ? item.url : '';
  img.alt = item.alt || item.title;
  img.loading = 'lazy';
  img.referrerPolicy = 'no-referrer';

  const body = document.createElement('div');
  body.className = 'media-card-body';

  const title = document.createElement('div');
  title.className = 'block-item-title';
  title.textContent = item.title;

  const actions = document.createElement('div');
  actions.className = 'media-card-actions';

  const applyBtn = document.createElement('button');
  applyBtn.type = 'button';
  applyBtn.className = 'btn-secondary btn-sm';
  applyBtn.textContent = 'Apply to Selected';
  applyBtn.disabled = !hasPower('manageImages');
  applyBtn.onclick = () => {
    if (!state.selected || (state.selected.kind !== 'image' && getSelectedInsertedBlock()?.type !== 'image')) {
      showToast('Select an image on the Visual Editor first, or click "+ Insert".');
      return;
    }
    mutateSelectedBlock((target) => {
      target.imgSrc = item.url;
      if (item.alt) target.imgAlt = item.alt;
      if (item.aspectRatio && item.aspectRatio !== 'auto') target.imgRatio = item.aspectRatio;
    });
    $('#img-src').value = item.url;
    $('#img-preview').src = item.url;
    switchWorkspaceTab('editor');
    showToast('Applied image to selected block.');
  };

  const insertBtn = document.createElement('button');
  insertBtn.type = 'button';
  insertBtn.className = 'btn-primary btn-sm';
  insertBtn.textContent = '+ Insert';
  insertBtn.disabled = !hasPower('manageImages');
  insertBtn.onclick = () => insertNewBlock('image', item);

  actions.append(applyBtn, insertBtn);

  if (allowDelete && hasPower('manageImages')) {
    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'text-danger-btn';
    delBtn.textContent = 'Remove';
    delBtn.onclick = async () => {
      try {
        await deleteDoc(doc(state.db, 'cms_media', item.id));
        await loadMediaLibrary();
        showToast('Removed from Media Library.');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `cms_media/${item.id}`);
      }
    };
    actions.appendChild(delBtn);
  }

  body.append(title, actions);
  card.append(img, body);
  return card;
}

async function saveMediaAsset() {
  if (!hasPower('manageImages')) {
    showToast('Your role does not have Manage Images power.');
    return;
  }
  const fileInput = $('#media-file-input');
  const urlInput = $('#media-url').value.trim();
  let url = urlInput;
  let width = 0;
  let height = 0;

  try {
    if (fileInput.files && fileInput.files[0]) {
      const compressed = await compressImageFile(fileInput.files[0]);
      url = compressed.dataUrl;
      width = compressed.width;
      height = compressed.height;
    }
    if (!url || !isSafeUrl(url, true)) {
      showToast('Please select an image file or enter a valid HTTPS / site image URL.');
      return;
    }

    const id = `med_${Date.now().toString(36)}`;
    const title = ($('#media-title').value.trim() || fileInput.files?.[0]?.name || 'Uploaded Image').slice(0, 100);
    const alt = ($('#media-alt').value.trim() || title).slice(0, 240);
    const aspectRatio = $('#media-ratio').value || 'auto';

    await setDoc(doc(state.db, 'cms_media', id), {
      title,
      alt,
      url,
      aspectRatio,
      width,
      height,
      uploadedByUid: state.user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    fileInput.value = '';
    $('#media-title').value = '';
    $('#media-alt').value = '';
    $('#media-url').value = '';
    await loadMediaLibrary();
    showToast(`Saved "${title}" to Media Library.`);
  } catch (err) {
    showToast(err?.message || 'Could not save media.');
    if (String(err?.message || '').includes('permission')) {
      handleFirestoreError(err, OperationType.CREATE, 'cms_media');
    }
  }
}

// =========================================================================
// Global Theme Workspace
// =========================================================================
function populateGlobalThemeForm() {
  const vars = state.globalSettings.themeVars || {};
  const map = [
    ['--bg', '#var-bg', '#var-bg-pick'],
    ['--bg-2', '#var-bg2', '#var-bg2-pick'],
    ['--ink', '#var-ink', '#var-ink-pick'],
    ['--muted', '#var-muted', '#var-muted-pick'],
    ['--gold', '#var-gold', '#var-gold-pick'],
  ];
  for (const [cssVar, txtSel, pickSel] of map) {
    const val = vars[cssVar] || '';
    $(txtSel).value = val;
    if (/^#[0-9a-f]{6}$/i.test(val)) $(pickSel).value = val;
  }
  $('#ann-enabled').checked = Boolean(state.globalSettings.announcementEnabled);
  $('#ann-text').value = state.globalSettings.announcementText || '';
  $('#ann-href').value = state.globalSettings.announcementHref || '';
  $('#global-css-input').value = state.globalSettings.globalCss || '';
}

function readGlobalThemeForm() {
  const vars = {};
  const pairs = [
    ['--bg', '#var-bg'],
    ['--bg-2', '#var-bg2'],
    ['--ink', '#var-ink'],
    ['--muted', '#var-muted'],
    ['--gold', '#var-gold'],
  ];
  for (const [cssVar, sel] of pairs) {
    const val = $(sel).value.trim();
    if (val) vars[cssVar] = val.slice(0, 60);
  }
  return {
    themeVars: vars,
    globalCss: sanitizeCss($('#global-css-input').value),
    announcementEnabled: $('#ann-enabled').checked,
    announcementText: $('#ann-text').value.trim().slice(0, 240),
    announcementHref: $('#ann-href').value.trim().slice(0, 300),
  };
}

async function saveGlobalTheme() {
  const canFull = state.isSuperAdmin || hasPower('publishLive');
  const canStyle = hasPower('editStyles');
  const canCss = hasPower('editCss');
  if (!(canFull || canStyle || canCss)) {
    showToast('Your role does not have permission to edit global theme settings.');
    return;
  }

  const formVals = readGlobalThemeForm();
  state.globalSettings = { ...state.globalSettings, ...formVals };
  const ref = doc(state.db, 'cms_settings', 'global');
  const path = 'cms_settings/global';

  try {
    if (!state.globalDocExists) {
      await setDoc(ref, {
        themeVars: canFull || canStyle ? formVals.themeVars : {},
        globalCss: canFull || canCss ? formVals.globalCss : '',
        announcementEnabled: canFull || canStyle ? formVals.announcementEnabled : false,
        announcementText: canFull || canStyle ? formVals.announcementText : '',
        announcementHref: canFull || canStyle ? formVals.announcementHref : '',
        updatedByUid: state.user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      state.globalDocExists = true;
    } else {
      const patch = {
        updatedByUid: state.user.uid,
        updatedAt: serverTimestamp(),
      };
      if (canFull) {
        Object.assign(patch, formVals);
      } else if (canStyle) {
        patch.themeVars = formVals.themeVars;
        patch.announcementEnabled = formVals.announcementEnabled;
        patch.announcementText = formVals.announcementText;
        patch.announcementHref = formVals.announcementHref;
      } else if (canCss) {
        patch.globalCss = formVals.globalCss;
      }
      await updateDoc(ref, patch);
    }

    syncCanvasPreview();
    showToast('Global theme & site settings saved live.');
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// =========================================================================
// Users & Roles (RBAC) Workspace
// =========================================================================
async function loadUsersAndPresets() {
  try {
    const [usersSnap, presetsSnap] = await Promise.all([
      getDocs(query(collection(state.db, 'cms_users'), limit(100))),
      getDocs(query(collection(state.db, 'cms_role_presets'), limit(50))),
    ]);
    state.users = usersSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    state.rolePresets = presetsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    renderUsersTable();
    renderPresetsList();
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'cms_users');
  }
}

function setUserFormPowers(powers) {
  $$('[data-power]').forEach((cb) => {
    cb.checked = Boolean(powers?.[cb.dataset.power]);
  });
}

function getUserFormPowers() {
  const out = {};
  $$('[data-power]').forEach((cb) => {
    out[cb.dataset.power] = cb.checked;
  });
  return normalizePowers(out);
}

function clearUserForm() {
  $('#user-form-title').textContent = 'Add Team Member';
  $('#usr-editing-id').value = '';
  $('#usr-email').value = '';
  $('#usr-email').disabled = false;
  $('#usr-name').value = '';
  $('#usr-role').value = 'editor';
  $('#usr-role-label').value = BUILTIN_ROLES.editor.label;
  setUserFormPowers(BUILTIN_ROLES.editor.powers);
  $('#usr-active').checked = true;
}

function renderUsersTable() {
  const q = ($('#users-search').value || '').trim().toLowerCase();
  const tbody = $('#users-tbody');
  tbody.textContent = '';

  const filtered = state.users.filter((u) => {
    if (!q) return true;
    return (
      String(u.email || '').toLowerCase().includes(q) ||
      String(u.displayName || '').toLowerCase().includes(q) ||
      String(u.roleLabel || u.roleName || '').toLowerCase().includes(q)
    );
  });

  $('#users-count').textContent = String(filtered.length);

  const powerLabels = {
    editContent: 'Content',
    editStyles: 'Styles',
    manageImages: 'Images',
    editCss: 'CSS',
    manageUsers: 'Users',
    publishLive: 'Publish',
  };

  for (const u of filtered) {
    const tr = document.createElement('tr');
    const isRoot = u.id === emailToMemberId(BOOTSTRAP_SUPER_ADMIN_EMAIL);

    const tdMember = document.createElement('td');
    const strong = document.createElement('strong');
    strong.textContent = u.displayName || 'Unnamed';
    const mail = document.createElement('div');
    mail.className = 'mono tiny muted';
    mail.textContent = u.email;
    tdMember.append(strong, mail);

    const tdRole = document.createElement('td');
    tdRole.textContent = u.roleLabel || u.roleName;

    const tdPowers = document.createElement('td');
    const activePowers = POWER_KEYS.filter((k) => u.powers?.[k]).map((k) => powerLabels[k]);
    tdPowers.textContent = activePowers.length ? activePowers.join(' · ') : 'Read-Only';

    const tdStatus = document.createElement('td');
    const statusSpan = document.createElement('span');
    statusSpan.className = u.active ? 'status-active' : 'status-inactive';
    statusSpan.textContent = u.active ? 'Active' : 'Suspended';
    tdStatus.appendChild(statusSpan);

    const tdActions = document.createElement('td');
    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn-ghost btn-sm';
    editBtn.textContent = 'Edit';
    editBtn.onclick = () => {
      $('#user-form-title').textContent = 'Edit Member Role & Powers';
      $('#usr-editing-id').value = u.id;
      $('#usr-email').value = u.email;
      $('#usr-email').disabled = true;
      $('#usr-name').value = u.displayName || '';
      $('#usr-role').value = u.roleName || 'custom';
      $('#usr-role-label').value = u.roleLabel || '';
      setUserFormPowers(u.powers);
      $('#usr-active').checked = Boolean(u.active);
    };
    tdActions.appendChild(editBtn);

    if (!isRoot) {
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'text-danger-btn';
      delBtn.textContent = 'Remove';
      delBtn.onclick = async () => {
        try {
          await deleteDoc(doc(state.db, 'cms_users', u.id));
          await loadUsersAndPresets();
          showToast(`Removed ${u.email}`);
        } catch (err) {
          showToast('Could not remove user — check permissions.');
          handleFirestoreError(err, OperationType.DELETE, `cms_users/${u.id}`);
        }
      };
      tdActions.appendChild(delBtn);
    } else {
      const lock = document.createElement('span');
      lock.className = 'tiny muted';
      lock.textContent = 'Root Owner';
      tdActions.appendChild(lock);
    }

    tr.append(tdMember, tdRole, tdPowers, tdStatus, tdActions);
    tbody.appendChild(tr);
  }
}

async function saveUser(e) {
  e.preventDefault();
  if (!hasPower('manageUsers')) {
    showToast('Your role does not have Manage Users power.');
    return;
  }

  const email = $('#usr-email').value.trim().toLowerCase();
  if (!/^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$/.test(email)) {
    showToast('Enter a valid email address.');
    return;
  }
  const memberId = emailToMemberId(email);
  const roleName = $('#usr-role').value;
  if (roleName === 'super_admin' && !state.isSuperAdmin) {
    showToast('Only a Super Admin can grant the Super Admin role.');
    return;
  }

  const displayName = $('#usr-name').value.trim().slice(0, 100);
  const roleLabel = ($('#usr-role-label').value.trim() || roleName).slice(0, 60);
  const powers = getUserFormPowers();
  const active = memberId === emailToMemberId(BOOTSTRAP_SUPER_ADMIN_EMAIL) ? true : $('#usr-active').checked;
  const editingId = $('#usr-editing-id').value.trim();
  const existing = state.users.find((u) => u.id === memberId);

  const ref = doc(state.db, 'cms_users', memberId);
  const path = `cms_users/${memberId}`;

  try {
    if (editingId || existing) {
      await updateDoc(ref, {
        displayName,
        roleName,
        roleLabel,
        powers,
        active,
        updatedAt: serverTimestamp(),
      });
      showToast(`Updated permissions for ${email}`);
    } else {
      await setDoc(ref, {
        email,
        displayName,
        roleName,
        roleLabel,
        powers,
        active,
        addedByUid: state.user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      showToast(`Added ${email} as ${roleLabel}`);
    }
    clearUserForm();
    await loadUsersAndPresets();
  } catch (err) {
    showToast('Failed to save user role — check permissions.');
    handleFirestoreError(err, existing ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

function renderPresetsList() {
  const list = $('#presets-list');
  list.textContent = '';

  if (state.rolePresets.length === 0) {
    const p = document.createElement('p');
    p.className = 'empty-note';
    p.textContent = 'No custom role presets yet. Create one above to quickly assign power bundles.';
    list.appendChild(p);
    return;
  }

  for (const preset of state.rolePresets) {
    const row = document.createElement('div');
    row.className = 'block-item';

    const left = document.createElement('div');
    const title = document.createElement('div');
    title.className = 'block-item-title';
    title.textContent = preset.name;
    const meta = document.createElement('div');
    meta.className = 'block-item-meta';
    meta.textContent = preset.description || POWER_KEYS.filter((k) => preset.powers?.[k]).join(' · ');
    left.append(title, meta);

    const right = document.createElement('div');
    right.style.display = 'flex';
    right.style.gap = '6px';

    const applyBtn = document.createElement('button');
    applyBtn.type = 'button';
    applyBtn.className = 'btn-secondary btn-sm';
    applyBtn.textContent = 'Use in Form';
    applyBtn.onclick = () => {
      $('#usr-role').value = 'custom';
      $('#usr-role-label').value = preset.name;
      setUserFormPowers(preset.powers);
      showToast(`Loaded "${preset.name}" powers into user form.`);
    };

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'text-danger-btn';
    delBtn.textContent = 'Delete';
    delBtn.onclick = async () => {
      try {
        await deleteDoc(doc(state.db, 'cms_role_presets', preset.id));
        await loadUsersAndPresets();
        showToast('Role preset removed.');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `cms_role_presets/${preset.id}`);
      }
    };

    right.append(applyBtn, delBtn);
    row.append(left, right);
    list.appendChild(row);
  }
}

async function saveRolePreset(e) {
  e.preventDefault();
  if (!hasPower('manageUsers')) return;
  const name = $('#preset-name').value.trim().slice(0, 60);
  const description = $('#preset-desc').value.trim().slice(0, 240);
  if (!name) return;

  const powers = {};
  $$('[data-preset-power]').forEach((cb) => {
    powers[cb.dataset.presetPower] = cb.checked;
  });

  const id = `preset_${Date.now().toString(36)}`;
  try {
    await setDoc(doc(state.db, 'cms_role_presets', id), {
      name,
      description,
      powers: normalizePowers(powers),
      createdByUid: state.user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    $('#preset-name').value = '';
    $('#preset-desc').value = '';
    await loadUsersAndPresets();
    showToast(`Saved custom role preset "${name}".`);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `cms_role_presets/${id}`);
  }
}

// =========================================================================
// Workspace Navigation & Event Wiring
// =========================================================================
function switchWorkspaceTab(tab) {
  $$('.rail-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.tab === tab));
  $('#left-drawer').hidden = tab !== 'editor';
  $('#right-inspector').hidden = tab !== 'editor';

  ['editor', 'snippets', 'media', 'theme', 'users'].forEach((name) => {
    const view = $(`#view-${name}`);
    if (view) view.hidden = name !== tab;
  });

  if (tab === 'media') {
    postToCanvas('CMS_SCAN_IMAGES', {});
  }
}

function bindEvents() {
  // Auth buttons
  $('#btn-google-signin').onclick = async () => {
    $('#auth-error').hidden = true;
    try {
      await signInWithPopup(state.auth, state.googleProvider);
    } catch (err) {
      $('#auth-error').textContent = err?.message || 'Google sign-in was cancelled.';
      $('#auth-error').hidden = false;
    }
  };
  $('#btn-denied-signout').onclick = () => signOut(state.auth);
  $('#btn-signout').onclick = () => signOut(state.auth);

  // Navigation rail
  $$('.rail-btn').forEach((btn) => {
    btn.onclick = () => switchWorkspaceTab(btn.dataset.tab);
  });

  // Page switcher
  $('#page-select').onchange = async (e) => {
    const nextPath = e.target.value;
    await loadPageData(nextPath);
    loadIframeForPage(nextPath);
  };

  // Mode toggle (Edit vs Browse)
  $$('[data-mode]').forEach((btn) => {
    btn.onclick = () => {
      $$('[data-mode]').forEach((b) => b.classList.toggle('is-active', b === btn));
      postToCanvas('CMS_SET_MODE', { mode: btn.dataset.mode });
      $('#canvas-hint').textContent =
        btn.dataset.mode === 'browse'
          ? 'Browse Mode active — click links and interactive controls normally'
          : 'Click any block to edit · Double-click text to type directly inline';
    };
  });

  // Viewport switcher
  $$('[data-viewport]').forEach((btn) => {
    btn.onclick = () => {
      $$('[data-viewport]').forEach((b) => b.classList.toggle('is-active', b === btn));
      const shell = $('#canvas-shell');
      shell.className = `canvas-shell viewport-${btn.dataset.viewport}`;
    };
  });

  // Undo / Redo
  $('#btn-undo').onclick = () => {
    if (state.undoStack.length === 0) return;
    state.redoStack.push(JSON.stringify(state.pageData));
    state.pageData = JSON.parse(state.undoStack.pop());
    syncHistoryButtons();
    setSaveStatus(true);
    syncCanvasPreview();
    renderModifiedBlocksList();
    if (state.selected) populateInspector(state.selected);
  };

  $('#btn-redo').onclick = () => {
    if (state.redoStack.length === 0) return;
    state.undoStack.push(JSON.stringify(state.pageData));
    state.pageData = JSON.parse(state.redoStack.pop());
    syncHistoryButtons();
    setSaveStatus(true);
    syncCanvasPreview();
    renderModifiedBlocksList();
    if (state.selected) populateInspector(state.selected);
  };

  // Publish & View Live
  $('#btn-publish').onclick = publishCurrentPage;
  $('#btn-reset-page').onclick = resetCurrentPage;
  $('#btn-open-live').onclick = () => {
    const a = document.createElement('a');
    a.href = state.currentPagePath;
    a.target = '_blank';
    a.rel = 'noopener';
    a.click();
  };

  // Insert block buttons
  $$('.insert-btn').forEach((btn) => {
    btn.onclick = () => insertNewBlock(btn.dataset.insert);
  });
  $('#btn-insert-after-sel').onclick = () => insertNewBlock('image');
  $('#btn-insert-img-from-tab').onclick = () => insertNewBlock('image');

  // SEO & Page CSS inputs
  $('#seo-title').oninput = (e) => {
    state.pageData.pageTitle = e.target.value;
    setSaveStatus(true);
    syncCanvasPreview();
  };
  $('#seo-desc').oninput = (e) => {
    state.pageData.metaDescription = e.target.value;
    setSaveStatus(true);
    syncCanvasPreview();
  };
  $('#page-css-input').oninput = (e) => {
    state.pageData.pageCss = e.target.value;
    setSaveStatus(true);
    syncCanvasPreview();
  };

  // Inspector tabs & close
  $$('.itab').forEach((b) => {
    b.onclick = () => setActiveInspectorTab(b.dataset.itab);
  });
  $('#btn-deselect').onclick = () => {
    state.selected = null;
    renderInspectorEmpty();
    postToCanvas('CMS_SELECT_SELECTOR', { selector: null });
  };

  // Content inspector bindings
  $('#inp-text').oninput = (e) => {
    mutateSelectedBlock((target) => {
      target.text = e.target.value;
    }, false);
  };
  $('#inp-text').onfocus = () => pushUndoSnapshot();

  $('#inp-subtext').oninput = (e) => {
    mutateSelectedBlock((target) => {
      target.subtext = e.target.value;
    }, false);
  };
  $('#inp-href').oninput = (e) => {
    mutateSelectedBlock((target) => {
      target.href = e.target.value.trim();
    }, false);
  };
  $('#inp-hidden').onchange = (e) => {
    mutateSelectedBlock((target) => {
      target.hidden = e.target.checked;
    }, true);
  };

  $('#btn-reset-block').onclick = () => {
    if (!state.selected) return;
    pushUndoSnapshot();
    delete state.pageData.blocks[state.selected.blockKey];
    setSaveStatus(true);
    syncCanvasPreview();
    renderModifiedBlocksList();
    populateInspector(state.selected);
    showToast('Block restored to original.');
  };

  $('#btn-delete-inserted').onclick = () => {
    const id = state.selected?.insertedId;
    if (!id) return;
    pushUndoSnapshot();
    state.pageData.insertedBlocks = state.pageData.insertedBlocks.filter((b) => b.id !== id);
    state.selected = null;
    setSaveStatus(true);
    syncCanvasPreview();
    renderModifiedBlocksList();
    renderInspectorEmpty();
    showToast('Custom block deleted.');
  };

  // Style inspector bindings
  const bindStyle = (inputSel, styleProp, pickerSel = null) => {
    const el = $(inputSel);
    if (!el) return;
    const apply = (val) => {
      mutateSelectedBlock((target) => {
        if (!val) delete target.styles[styleProp];
        else target.styles[styleProp] = val;
      }, false);
    };
    el.addEventListener('focus', () => pushUndoSnapshot());
    el.addEventListener('input', () => {
      apply(el.value.trim());
      if (pickerSel && /^#[0-9a-f]{6}$/i.test(el.value.trim())) {
        $(pickerSel).value = el.value.trim();
      }
    });
    if (pickerSel) {
      const pick = $(pickerSel);
      pick.addEventListener('input', () => {
        el.value = pick.value;
        apply(pick.value);
      });
    }
  };

  bindStyle('#st-color', 'color', '#st-color-pick');
  bindStyle('#st-weight', 'fontWeight');
  bindStyle('#st-size', 'fontSize');
  bindStyle('#st-family', 'fontFamily');
  bindStyle('#st-lh', 'lineHeight');
  bindStyle('#st-ls', 'letterSpacing');
  bindStyle('#st-align', 'textAlign');
  bindStyle('#st-transform', 'textTransform');
  bindStyle('#st-bg', 'backgroundColor', '#st-bg-pick');
  bindStyle('#st-padding', 'padding');
  bindStyle('#st-margin', 'margin');
  bindStyle('#st-radius', 'borderRadius');
  bindStyle('#st-maxw', 'maxWidth');
  bindStyle('#st-bw', 'borderWidth');
  bindStyle('#st-bc', 'borderColor', '#st-bc-pick');
  bindStyle('#st-shadow', 'boxShadow');

  $('#st-opacity').oninput = (e) => {
    const val = e.target.value;
    $('#st-opacity-val').textContent = `${Math.round(Number(val) * 100)}%`;
    mutateSelectedBlock((target) => {
      target.styles.opacity = val === '1' ? '' : val;
    }, false);
  };

  $$('.swatch').forEach((sw) => {
    sw.onclick = () => {
      if (!hasPower('editStyles')) return;
      const c = sw.dataset.swatch;
      $('#st-color').value = c;
      $('#st-color-pick').value = c;
      mutateSelectedBlock((target) => {
        target.styles.color = c;
      }, true);
    };
  });

  // Image & Ratio inspector bindings
  $('#img-upload-direct').onchange = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !hasPower('manageImages')) return;
    try {
      const { dataUrl } = await compressImageFile(file);
      $('#img-src').value = dataUrl;
      $('#img-preview').src = dataUrl;
      mutateSelectedBlock((target) => {
        target.imgSrc = dataUrl;
      }, true);
      showToast('Image replaced! Click Publish Live to save.');
    } catch (err) {
      showToast(err?.message || 'Could not process image.');
    }
  };

  $('#img-src').oninput = (e) => {
    const url = e.target.value.trim();
    if (isSafeUrl(url, true)) $('#img-preview').src = url;
    mutateSelectedBlock((target) => {
      target.imgSrc = url;
    }, false);
  };
  $('#img-alt').oninput = (e) => {
    mutateSelectedBlock((target) => {
      target.imgAlt = e.target.value;
    }, false);
  };
  $$('#ratio-picker .ratio-btn').forEach((btn) => {
    btn.onclick = () => {
      if (!hasPower('manageImages')) return;
      const ratio = btn.dataset.ratio;
      $$('#ratio-picker .ratio-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
      mutateSelectedBlock((target) => {
        target.imgRatio = ratio;
      }, true);
    };
  });
  $('#img-fit').onchange = (e) => {
    mutateSelectedBlock((target) => {
      target.imgFit = e.target.value;
    }, true);
  };
  $('#img-pos').onchange = (e) => {
    mutateSelectedBlock((target) => {
      target.imgPos = e.target.value;
    }, true);
  };
  $('#img-width').oninput = (e) => {
    mutateSelectedBlock((target) => {
      target.imgWidth = e.target.value.trim();
    }, false);
  };
  $('#img-radius').oninput = (e) => {
    mutateSelectedBlock((target) => {
      target.imgRadius = e.target.value.trim();
    }, false);
  };

  // Snippets events
  $('#snippet-form').onsubmit = saveSnippet;
  $('#btn-new-snippet').onclick = clearSnippetForm;
  $('#btn-reset-snippet').onclick = clearSnippetForm;
  $('#btn-delete-snippet').onclick = deleteSelectedSnippet;
  $$('[data-starter]').forEach((btn) => {
    btn.onclick = () => {
      const tpl = STARTER_SNIPPETS[btn.dataset.starter];
      if (!tpl) return;
      clearSnippetForm();
      $('#snip-name').value = tpl.name;
      $('#snip-desc').value = tpl.description;
      $('#snip-scope').value = tpl.scope;
      $('#snip-code').value = tpl.cssCode;
      $('#snip-enabled').checked = true;
    };
  });

  // Media events
  $('#btn-save-media').onclick = saveMediaAsset;

  // Global theme color sync
  const syncVarPair = (pickSel, txtSel) => {
    $(pickSel).oninput = () => {
      $(txtSel).value = $(pickSel).value;
      state.globalSettings = { ...state.globalSettings, ...readGlobalThemeForm() };
      syncCanvasPreview();
    };
    $(txtSel).oninput = () => {
      if (/^#[0-9a-f]{6}$/i.test($(txtSel).value.trim())) {
        $(pickSel).value = $(txtSel).value.trim();
      }
      state.globalSettings = { ...state.globalSettings, ...readGlobalThemeForm() };
      syncCanvasPreview();
    };
  };
  syncVarPair('#var-bg-pick', '#var-bg');
  syncVarPair('#var-bg2-pick', '#var-bg2');
  syncVarPair('#var-ink-pick', '#var-ink');
  syncVarPair('#var-muted-pick', '#var-muted');
  syncVarPair('#var-gold-pick', '#var-gold');

  $('#btn-save-global').onclick = saveGlobalTheme;
  $('#btn-reset-theme-vars').onclick = () => {
    ['#var-bg', '#var-bg2', '#var-ink', '#var-muted', '#var-gold'].forEach((s) => {
      $(s).value = '';
    });
    state.globalSettings.themeVars = {};
    syncCanvasPreview();
    showToast('Theme colors reset in preview. Click Save Global Theme to publish.');
  };

  // Users & Roles events
  $('#usr-role').onchange = (e) => {
    const key = e.target.value;
    if (BUILTIN_ROLES[key]) {
      $('#usr-role-label').value = BUILTIN_ROLES[key].label;
      setUserFormPowers(BUILTIN_ROLES[key].powers);
    }
  };
  $$('[data-power]').forEach((cb) => {
    cb.onchange = () => {
      if ($('#usr-role').value !== 'super_admin') {
        $('#usr-role').value = 'custom';
      }
    };
  });
  $('#user-form').onsubmit = saveUser;
  $('#btn-clear-user-form').onclick = clearUserForm;
  $('#users-search').oninput = renderUsersTable;
  $('#preset-form').onsubmit = saveRolePreset;

  // Messages from live site iframe (strict same-origin verification)
  window.addEventListener('message', (event) => {
    if (event.origin !== window.location.origin) return;
    const msg = event.data;
    if (!msg || msg.source !== 'mw-cms-canvas') return;

    if (msg.type === 'CANVAS_READY') {
      state.pageImages = msg.payload?.images || [];
      renderPageImagesList();
      syncCanvasPreview();
    } else if (msg.type === 'ELEMENT_SELECTED') {
      populateInspector(msg.payload);
    } else if (msg.type === 'INLINE_TEXT_CHANGED') {
      const { blockKey, selector, insertedId, text } = msg.payload;
      if (insertedId) {
        const blk = state.pageData.insertedBlocks.find((b) => b.id === insertedId);
        if (blk) blk.text = text;
      } else {
        if (!state.pageData.blocks[blockKey]) {
          state.pageData.blocks[blockKey] = { selector, kind: 'text', styles: {} };
        }
        state.pageData.blocks[blockKey].text = text;
      }
      if (state.selected && (state.selected.blockKey === blockKey || state.selected.insertedId === insertedId)) {
        $('#inp-text').value = text;
      }
      setSaveStatus(true);
      renderModifiedBlocksList();
    } else if (msg.type === 'IMAGES_SCANNED') {
      state.pageImages = msg.payload || [];
      renderPageImagesList();
    }
  });
}

// =========================================================================
// Boot
// =========================================================================
async function boot() {
  bindEvents();
  clearUserForm();
  await loadManifest();

  try {
    const fb = await initCmsFirebase();
    state.auth = fb.auth;
    state.db = fb.db;
    state.googleProvider = fb.googleProvider;

    onAuthStateChanged(state.auth, async (user) => {
      $('#auth-loading').hidden = true;
      $('#auth-error').hidden = true;

      if (!user) {
        state.user = null;
        state.member = null;
        state.isSuperAdmin = false;
        $('#studio-app').hidden = true;
        $('#auth-gate').hidden = false;
        $('#auth-signin').hidden = false;
        $('#auth-denied').hidden = true;
        return;
      }

      state.user = user;
      const member = await resolveMemberRole(user);

      if (!member || !member.active) {
        $('#studio-app').hidden = true;
        $('#auth-gate').hidden = false;
        $('#auth-signin').hidden = true;
        $('#auth-denied').hidden = false;
        $('#denied-msg').textContent = member
          ? `Account ${user.email} is currently suspended.`
          : `Account ${user.email} has not been added to My WorkShop Studio yet.`;
        return;
      }

      state.member = member;
      state.isSuperAdmin =
        String(user.email || '').toLowerCase() === BOOTSTRAP_SUPER_ADMIN_EMAIL ||
        member.roleName === 'super_admin';

      await bootAuthorizedWorkspace();
    });
  } catch (err) {
    $('#auth-loading').hidden = true;
    $('#auth-signin').hidden = false;
    $('#auth-error').textContent = err?.message || 'Failed to initialize Firebase.';
    $('#auth-error').hidden = false;
  }
}

boot();
