// Host Theme Unification (Q32 Plan 1): Antigravity 2.43.1+ themeModeProvider SSOT, self-healing, fallback & zero-tear tests
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');
const cdp = require(path.join(ROOT, 'cdp.js'));
const hostThemeBridgeSrc = fs.readFileSync(path.join(ROOT, 'src', 'runtime', 'host-theme-bridge.js'), 'utf8');
const titleBarOverlaySrc = fs.readFileSync(path.join(ROOT, 'src', 'runtime', 'titlebar-overlay.js'), 'utf8');
const themeToggleMod = require(path.join(ROOT, 'src', 'runtime', 'theme-toggle.js'));
const dockBridgesMod = require(path.join(ROOT, 'vendor', 'prism-dock', 'dock-bridges.js'));
const dockHostTriggerMod = require(path.join(ROOT, 'vendor', 'prism-dock', 'dock-host-trigger.js'));
const dockTabAppearanceMod = require(path.join(ROOT, 'vendor', 'prism-dock', 'dock-tab-appearance.js'));
const dockTabWallpaperMod = require(path.join(ROOT, 'vendor', 'prism-dock', 'dock-tab-wallpaper.js'));
const uiFactory = require(path.join(ROOT, 'ui-runtime.js'));

function createMockElement(tagName, doc) {
  const attrs = new Map();
  const classes = new Set();
  const inlineProps = new Map();
  const children = [];
  const listeners = new Map();
  const el = {
    nodeType: 1,
    tagName: String(tagName).toUpperCase(),
    id: '',
    textContent: '',
    hidden: false,
    disabled: false,
    ownerDocument: doc,
    parentElement: null,
    parentNode: null,
    children,
    sheet: null,
    get firstChild() {
      return children[0] || null;
    },
    get firstElementChild() {
      return children[0] || null;
    },
    get nextElementSibling() {
      if (!el.parentElement) return null;
      const idx = el.parentElement.children.indexOf(el);
      return idx >= 0 ? el.parentElement.children[idx + 1] || null : null;
    },
    get isConnected() {
      let cur = el;
      while (cur) {
        if (cur === doc.documentElement) return true;
        cur = cur.parentElement;
      }
      return false;
    },
    get className() {
      return [...classes].join(' ');
    },
    set className(v) {
      classes.clear();
      for (const c of String(v || '').split(/\s+/).filter(Boolean)) classes.add(c);
    },
    classList: {
      add(...cs) {
        for (const c of cs) if (c) classes.add(c);
      },
      remove(...cs) {
        for (const c of cs) classes.delete(c);
      },
      contains(c) {
        return classes.has(c);
      },
      toggle(c, force) {
        const on = force === undefined ? !classes.has(c) : Boolean(force);
        if (on) classes.add(c);
        else classes.delete(c);
        return on;
      },
    },
    style: {
      colorScheme: '',
      setProperty(k, v) {
        inlineProps.set(String(k), String(v));
        if (k === 'color-scheme') el.style.colorScheme = String(v);
      },
      getPropertyValue(k) {
        if (k === 'color-scheme' && el.style.colorScheme) return el.style.colorScheme;
        return inlineProps.get(String(k)) || '';
      },
      removeProperty(k) {
        inlineProps.delete(String(k));
        if (k === 'color-scheme') el.style.colorScheme = '';
      },
    },
    setAttribute(k, v) {
      const sk = String(k);
      const sv = String(v);
      attrs.set(sk, sv);
      if (sk === 'id') el.id = sv;
      if (sk === 'class') el.className = sv;
    },
    getAttribute(k) {
      return attrs.has(k) ? attrs.get(k) : null;
    },
    hasAttribute(k) {
      return attrs.has(k);
    },
    removeAttribute(k) {
      attrs.delete(k);
    },
    toggleAttribute(k, force) {
      const on = force === undefined ? !attrs.has(k) : Boolean(force);
      if (on) attrs.set(k, '');
      else attrs.delete(k);
      return on;
    },
    appendChild(child) {
      if (!child) return child;
      if (child.parentElement) child.parentElement.removeChild(child);
      child.parentElement = el;
      child.parentNode = el;
      children.push(child);
      return child;
    },
    insertBefore(child, ref) {
      if (!ref) return el.appendChild(child);
      if (child.parentElement) child.parentElement.removeChild(child);
      const idx = children.indexOf(ref);
      if (idx < 0) return el.appendChild(child);
      child.parentElement = el;
      child.parentNode = el;
      children.splice(idx, 0, child);
      return child;
    },
    removeChild(child) {
      const idx = children.indexOf(child);
      if (idx >= 0) children.splice(idx, 1);
      child.parentElement = null;
      child.parentNode = null;
      return child;
    },
    remove() {
      if (el.parentElement) el.parentElement.removeChild(el);
    },
    addEventListener(ev, fn) {
      if (!listeners.has(ev)) listeners.set(ev, new Set());
      listeners.get(ev).add(fn);
    },
    removeEventListener(ev, fn) {
      listeners.get(ev)?.delete(fn);
    },
    dispatchEvent(ev) {
      for (const fn of [...(listeners.get(ev?.type) || [])]) fn(ev);
    },
    click() {
      el.dispatchEvent({ type: 'click', target: el, preventDefault() {}, stopPropagation() {} });
    },
    matches(sel) {
      return matchesSimpleSelector(el, sel);
    },
    closest(sel) {
      for (let cur = el; cur; cur = cur.parentElement) {
        if (matchesSimpleSelector(cur, sel)) return cur;
      }
      return null;
    },
    querySelector(sel) {
      return queryAllDeep(el, sel)[0] || null;
    },
    querySelectorAll(sel) {
      return queryAllDeep(el, sel);
    },
    getBoundingClientRect: () => ({ left: 1000, top: 10, width: 28, height: 28 }),
  };
  return el;
}

function matchesSimpleSelector(el, sel) {
  if (!el || el.nodeType !== 1 || !sel) return false;
  for (const rawPart of String(sel).split(',')) {
    const part = rawPart.trim();
    if (!part) continue;
    let ok = true;
    const tagMatch = /^[a-zA-Z0-9_-]+/.exec(part);
    if (tagMatch && el.tagName !== tagMatch[0].toUpperCase()) ok = false;
    for (const m of part.matchAll(/#([A-Za-z0-9_-]+)/g)) {
      if (el.id !== m[1]) ok = false;
    }
    for (const m of part.matchAll(/\.([A-Za-z0-9_-]+)/g)) {
      if (!el.classList.contains(m[1])) ok = false;
    }
    for (const m of part.matchAll(/\[([^=\]]+)(?:="([^"]*)")?\]/g)) {
      const k = m[1].trim();
      if (m[2] !== undefined) {
        if (el.getAttribute(k) !== m[2]) ok = false;
      } else if (!el.hasAttribute(k)) {
        ok = false;
      }
    }
    if (ok) return true;
  }
  return false;
}

function queryAllDeep(root, sel) {
  const out = [];
  const walk = (node) => {
    for (const child of node.children || []) {
      if (matchesSimpleSelector(child, sel)) out.push(child);
      walk(child);
    }
  };
  walk(root);
  return out;
}

function createMockHostThemeProvider(initialRaw = 3, { syncEmit = true } = {}) {
  let state = initialRaw;
  const subs = new Set();
  const pushCalls = [];
  let unsubCalls = 0;

  const provider = {
    getState: () => state,
    onDidChange: (cb) => {
      subs.add(cb);
      return () => {
        if (subs.delete(cb)) unsubCalls += 1;
      };
    },
    pushUpdate: (nextRaw) => {
      pushCalls.push(nextRaw);
      state = nextRaw;
      if (syncEmit) {
        for (const cb of [...subs]) cb(state);
      }
    },
    // Helper to simulate external official Antigravity Settings click
    triggerExternalHostChange(nextRaw) {
      state = nextRaw;
      for (const cb of [...subs]) cb(state);
    },
    getPushCalls: () => [...pushCalls],
    getSubscriberCount: () => subs.size,
    getUnsubCalls: () => unsubCalls,
  };
  return provider;
}

function createUnifiedSandbox({
  initialRaw = 3,
  withProvider = true,
  providerOpts = {},
  bodyClass = 'theme-standalone dark dark-theme theme-dark',
  htmlClass = '',
  systemDark = true,
  initialConfig = {},
  mountInnerRoot = true,
  innerRootDark = true,
  withViewTransition = false,
} = {}) {
  const doc = {
    readyState: 'complete',
    hidden: false,
    location: { pathname: '/', href: 'app://antigravity/' },
    hasFocus: () => true,
    addEventListener() {},
    removeEventListener() {},
  };
  const html = createMockElement('html', doc);
  const head = createMockElement('head', doc);
  const body = createMockElement('body', doc);
  html.className = htmlClass;
  body.className = bodyClass;
  html.appendChild(head);
  html.appendChild(body);
  doc.documentElement = html;
  doc.head = head;
  doc.body = body;

  const prismStyle = createMockElement('style', doc);
  prismStyle.id = cdp.STYLE_ID;
  prismStyle.sheet = { cssRules: [] };
  head.appendChild(prismStyle);

  const rootEl = createMockElement('div', doc);
  rootEl.id = 'root';
  body.appendChild(rootEl);

  let innerRoot = null;
  if (mountInnerRoot) {
    innerRoot = createMockElement('div', doc);
    innerRoot.className = innerRootDark ? 'h-full w-full dark' : 'h-full w-full';
    rootEl.appendChild(innerRoot);
  }

  const toolbar = createMockElement('div', doc);
  toolbar.setAttribute('data-testid', 'pane-titlebar-toolbar');
  body.appendChild(toolbar);

  const provider = withProvider ? createMockHostThemeProvider(initialRaw, providerOpts) : null;
  if (provider) {
    const ctxFiber = {
      memoizedProps: { value: { themeModeProvider: provider } },
      child: null,
      sibling: null,
    };
    const rootFiber = { current: { child: { child: ctxFiber, sibling: null }, sibling: null } };
    rootEl.__reactContainer$test = rootFiber;
  }

  doc.createElement = (tag) => createMockElement(tag, doc);
  doc.createElementNS = (_ns, tag) => createMockElement(tag, doc);
  doc.getElementById = (id) => {
    if (id === 'root') return rootEl.isConnected ? rootEl : null;
    if (id === cdp.STYLE_ID) return prismStyle.isConnected ? prismStyle : null;
    return queryAllDeep(html, `#${id}`)[0] || null;
  };
  doc.querySelector = (sel) => queryAllDeep(html, sel)[0] || null;
  doc.querySelectorAll = (sel) => queryAllDeep(html, sel);

  let osDark = systemDark;
  const mqlListeners = new Set();
  const darkMql = {
    get matches() {
      return osDark;
    },
    addEventListener(ev, fn) {
      if (ev === 'change') mqlListeners.add(fn);
    },
    removeEventListener(ev, fn) {
      if (ev === 'change') mqlListeners.delete(fn);
    },
  };

  const overlayCalls = [];
  const winListeners = new Map();
  const dispatchedEvents = [];
  const wireWrites = [];
  const moInstances = [];
  const vtCalls = [];
  const animateCalls = [];

  html.animate = (kfs, opts) => {
    animateCalls.push({ kfs, opts });
    return {};
  };

  if (withViewTransition) {
    doc.startViewTransition = (cb) => {
      const vtRec = { cbRan: false, providerPushCountBefore: provider ? provider.getPushCalls().length : 0 };
      cb();
      vtRec.cbRan = true;
      vtRec.providerPushCountAfter = provider ? provider.getPushCalls().length : 0;
      vtRec.htmlThemeAfterCb = html.getAttribute('data-ag-cs-theme');
      vtCalls.push(vtRec);
      return { ready: Promise.resolve(), finished: Promise.resolve() };
    };
  }

  class FakeMO {
    constructor(cb) {
      this.cb = cb;
      this.targets = [];
      moInstances.push(this);
    }
    observe(target, opts) {
      this.targets.push({ target, opts });
    }
    disconnect() {}
    takeRecords() {
      return [];
    }
  }

  class FakeCustomEvent {
    constructor(type, init = {}) {
      this.type = type;
      this.detail = init.detail;
    }
  }

  const sb = {
    document: doc,
    location: doc.location,
    navigator: { language: 'zh-CN', languages: ['zh-CN'] },
    innerWidth: 1440,
    innerHeight: 900,
    electronNative: {
      customWindowControls: false,
      setTitleBarOverlay(opts) {
        overlayCalls.push({ ...opts });
      },
    },
    MutationObserver: FakeMO,
    CustomEvent: FakeCustomEvent,
    matchMedia(query) {
      const q = String(query || '');
      if (q.includes('prefers-color-scheme: dark')) return darkMql;
      if (q.includes('prefers-color-scheme: light')) return { matches: !osDark, addEventListener() {}, removeEventListener() {} };
      return { matches: false, addEventListener() {}, removeEventListener() {} };
    },
    getComputedStyle: () => ({ getPropertyValue: () => '' }),
    performance: { now: () => 1000 },
    setTimeout,
    clearTimeout,
    setInterval: () => 0,
    clearInterval() {},
    requestAnimationFrame: (fn) => setTimeout(fn, 0),
    cancelAnimationFrame: (id) => clearTimeout(id),
    addEventListener(ev, fn) {
      if (!winListeners.has(ev)) winListeners.set(ev, new Set());
      winListeners.get(ev).add(fn);
    },
    removeEventListener(ev, fn) {
      winListeners.get(ev)?.delete(fn);
    },
    dispatchEvent(ev) {
      dispatchedEvents.push(ev);
      for (const fn of [...(winListeners.get(ev?.type) || [])]) fn(ev);
    },
    __agPrismSetting(raw) {
      const parsed = JSON.parse(raw);
      wireWrites.push(parsed);
      return Promise.resolve({ ok: true, epoch: parsed.clientEpoch || 1 });
    },
    Set,
    WeakSet,
    Map,
    WeakMap,
    Array,
    Object,
    Number,
    Math,
    String,
    Boolean,
    JSON,
    Promise,
    Date,
    RegExp,
    Error,
  };
  sb.window = sb;
  sb.globalThis = sb;

  vm.runInNewContext(hostThemeBridgeSrc, sb);
  vm.runInNewContext(titleBarOverlaySrc, sb);

  const bootCfg = { ...cdp.DEFAULT_CONFIG, palette: 'obsidian', lightPreset: 'crystal', ...initialConfig };
  vm.runInNewContext(`(${uiFactory.toString()})(${JSON.stringify(bootCfg)})`, sb);

  return {
    sb,
    doc,
    html,
    body,
    rootEl,
    innerRoot,
    toolbar,
    provider,
    overlayCalls,
    dispatchedEvents,
    wireWrites,
    moInstances,
    vtCalls,
    animateCalls,
    mqlListeners,
    setOsDark(nextDark) {
      osDark = Boolean(nextDark);
      for (const fn of [...mqlListeners]) fn({ matches: osDark });
    },
  };
}

test('1. host-theme-bridge: Fiber discovery, strict provider validation, direct/fallback walk & invalidation', () => {
  const mod = require(path.join(ROOT, 'src', 'runtime', 'host-theme-bridge.js'));
  mod.dispose();

  // Strict validation rejects decoy objects with wrong shapes or out-of-range states
  assert.equal(mod.isThemeModeProvider(null), false);
  assert.equal(mod.isThemeModeProvider({ getState: () => 2, onDidChange() {} }), false, 'missing pushUpdate must fail');
  assert.equal(
    mod.isThemeModeProvider({ getState: () => 99, onDidChange() {}, pushUpdate() {} }),
    false,
    'state outside {1,2,3} must fail'
  );
  assert.equal(
    mod.isThemeModeProvider({ getState: () => { throw new Error('boom'); }, onDidChange() {}, pushUpdate() {} }),
    false,
    'throwing getState must fail safely'
  );
  const validProv = createMockHostThemeProvider(2);
  assert.equal(mod.isThemeModeProvider(validProv), true);

  // Direct ContextProvider.value & fallback upward walk from conversation-view
  const doc = { documentElement: null, body: null, getElementById: () => null, querySelectorAll: () => [] };
  const html = createMockElement('html', doc);
  const body = createMockElement('body', doc);
  const conv = createMockElement('div', doc);
  conv.setAttribute('data-testid', 'conversation-view');
  body.appendChild(conv);
  html.appendChild(body);
  doc.documentElement = html;
  doc.body = body;
  doc.querySelectorAll = (sel) => queryAllDeep(html, sel);
  conv.__reactFiber$test = {
    memoizedProps: {},
    return: { memoizedProps: { value: validProv }, return: null },
  };

  assert.equal(mod.findProvider(doc, {}), validProv, 'must discover direct provider via upward Fiber fallback');
  assert.equal(mod.getRawMode(doc, {}), 2);
  assert.equal(mod.getMode(doc, {}), 'light');
  assert.equal(mod.getResolvedDark(doc, {}), false);

  mod.invalidate();
  conv.__reactFiber$test = null;
  assert.equal(mod.findProvider(doc, {}, { force: true }), null, 'must return null once Fiber provider disappears');
  mod.dispose();
});

test('2 & 4 & 5. Bidirectional 1/2/3 sync, legacy themeOverride self-heal, html.theme-* cleanup & OS system flip', () => {
  const ctx = createUnifiedSandbox({
    initialRaw: 2, // Official Antigravity is Light
    withProvider: true,
    bodyClass: 'theme-standalone theme-light',
    htmlClass: 'theme-light theme-dark keep-host-class',
    initialConfig: { themeOverride: 'dark' }, // Legacy sticky dark lock!
  });
  const api = ctx.sb.__agPrism;
  const htb = ctx.sb.__agPrismHostThemeBridge;
  try {
    // Startup self-heal strips html.theme-light/theme-dark, preserves unrelated classes, and unlocks sticky themeOverride="dark" -> "auto"
    assert.equal(ctx.html.classList.contains('theme-light'), false, 'must strip legacy html.theme-light');
    assert.equal(ctx.html.classList.contains('theme-dark'), false, 'must strip legacy html.theme-dark');
    assert.equal(ctx.html.classList.contains('keep-host-class'), true, 'must preserve non-theme classes on html');
    assert.equal(api.getState().cfg.themeOverride, 'auto', 'sticky legacy themeOverride="dark" must self-heal to auto');
    assert.equal(ctx.html.getAttribute('data-ag-cs-theme'), 'light', 'must immediately reflect official Light (2)');
    assert.ok(
      ctx.wireWrites.some((w) => w.key === 'themeOverride' && w.value === 'auto'),
      'self-heal must persist themeOverride="auto" quietly'
    );

    // External official Light(2) -> Dark(3) triggers 0ms follow + Borealis C2 ag-prism-theme-switch + TitleBarOverlay sync
    const eventsBefore = ctx.dispatchedEvents.length;
    ctx.provider.triggerExternalHostChange(3);
    assert.equal(ctx.html.getAttribute('data-ag-cs-theme'), 'dark');
    assert.equal(ctx.body.getAttribute('data-ag-cs-theme'), 'dark');
    assert.deepEqual(ctx.overlayCalls.at(-1), { color: '#09090b', symbolColor: '#c4c4ce' });
    const switchEv = ctx.dispatchedEvents.slice(eventsBefore).find((e) => e.type === 'ag-prism-theme-switch');
    assert.ok(switchEv, 'external official switch must emit ag-prism-theme-switch');
    assert.equal(switchEv.detail.mode, 'dark');
    assert.equal(switchEv.detail.resolvedTheme, 'dark');
    assert.equal(switchEv.detail.effectiveTheme, 'dark');
    assert.equal(switchEv.detail.themeOverride, 'auto');
    assert.equal(switchEv.detail.forceSlotSync, true);

    // Plugin -> Official pushUpdate(1) (Auto/System) follows OS dark/light flips without echo loop
    const pushCountBefore = ctx.provider.getPushCalls().length;
    const setRes = htb.setMode('auto', { doc: ctx.doc, win: ctx.sb });
    assert.equal(setRes.ok, true);
    assert.equal(setRes.rawMode, 1);
    assert.equal(ctx.provider.getPushCalls().length, pushCountBefore + 1, 'setMode(auto) must call pushUpdate(1) once (0 echo loop)');
    assert.equal(ctx.provider.getPushCalls().at(-1), 1);

    // OS switches dark -> light while official mode is 1 (Auto)
    ctx.setOsDark(false);
    assert.equal(ctx.html.getAttribute('data-ag-cs-theme'), 'light', 'OS change in System(1) mode must flip data-ag-cs-theme to light');
    ctx.setOsDark(true);
    assert.equal(ctx.html.getAttribute('data-ag-cs-theme'), 'dark', 'OS change back to dark in System(1) mode must flip to dark');
  } finally {
    api.destroy();
  }
});

test('3 & 7. theme-toggle + startViewTransition drives pushUpdate(1|2|3), skips destructive body dom() & keeps external theme attrs aligned', async () => {
  const ctx = createUnifiedSandbox({
    initialRaw: 3, // Dark
    withProvider: true,
    withViewTransition: true,
    bodyClass: 'theme-standalone dark dark-theme theme-dark',
    initialConfig: { themeOverride: 'auto', themeId: 'classic' },
  });
  const api = ctx.sb.__agPrism;
  const htb = ctx.sb.__agPrismHostThemeBridge;
  try {
    const bodyMutCalls = [];
    const origAdd = ctx.body.classList.add.bind(ctx.body.classList);
    const origRem = ctx.body.classList.remove.bind(ctx.body.classList);
    ctx.body.classList.add = (...cs) => { bodyMutCalls.push(['add', ...cs]); return origAdd(...cs); };
    ctx.body.classList.remove = (...cs) => { bodyMutCalls.push(['rem', ...cs]); return origRem(...cs); };

    const dockState = { theme: 'dark', lang: 'zh-CN', config: { themeOverride: 'auto', language: 'zh-CN', performanceMode: 'balanced' } };
    const persisted = [];
    const toggleCtl = themeToggleMod.mountForDock({
      W: ctx.sb,
      D: ctx.doc,
      S: dockState,
      sa: (el, k, v) => el.setAttribute(k, String(v)),
      patchConfig: (p) => persisted.push(p),
      ok: (fn) => { try { return fn(); } catch { return undefined; } },
      isDead: () => false,
      callWp: async () => ({ ok: true }),
    });
    toggleCtl.sync(1);

    // L-click toggle dark -> light via startViewTransition
    const res = ctx.sb.__agPrismToggleTheme('light');
    assert.equal(res.ok, true);
    assert.equal(res.unifiedHostTheme, true);
    assert.equal(res.mode, 'light');
    assert.equal(res.resolvedTheme, 'light');
    assert.equal(res.themeOverride, 'auto', 'unified mode must NOT persist sticky themeOverride="light"');
    assert.equal(ctx.provider.getState(), 2, 'must push official Light (2)');
    assert.equal(ctx.vtCalls.length, 1, 'must wrap pushUpdate in startViewTransition');
    assert.equal(ctx.vtCalls[0].providerPushCountAfter, ctx.vtCalls[0].providerPushCountBefore + 1, 'pushUpdate must run inside VT callback');
    assert.equal(ctx.vtCalls[0].htmlThemeAfterCb, 'light', 'html[data-ag-cs-theme] must update synchronously inside VT callback');
    assert.equal(bodyMutCalls.length, 0, 'unified mode must NEVER destructively mutate body.classList');
    assert.equal(persisted.length, 0, 'must NOT spam config.json persist when themeOverride is already auto');

    await Promise.resolve();
    assert.equal(ctx.animateCalls.length, 1, 'ViewTransition circular clip-path animation must remain intact');

    // External theme (Borealis) keeps html and body data-ag-cs-theme-override strictly symmetric (both removed)
    ctx.html.setAttribute('data-ag-theme-id', 'borealis');
    api.sync({ themeId: 'borealis' });
    assert.equal(ctx.html.hasAttribute('data-ag-cs-theme-override'), false);
    assert.equal(ctx.body.hasAttribute('data-ag-cs-theme-override'), false, 'external theme must NOT leave split data-ag-cs-theme-override on body');

    // Disposing toggleCtl in unified mode must NOT revert user official Light(2) back to Dark(3)
    toggleCtl.dispose();
    assert.equal(ctx.provider.getState(), 2, 'dispose must not revert official host theme');
    assert.equal(htb.getRawMode(ctx.doc, ctx.sb), 2);
  } finally {
    api.destroy();
  }
});

test('6. Wallpaper auto-dark records preWallpaperHostMode (1/2/3), pushes 3, restores if unchanged & respects manual switch', async () => {
  const ctx = createUnifiedSandbox({
    initialRaw: 2, // User starts in official Light (2)
    withProvider: true,
    bodyClass: 'theme-standalone theme-light',
  });
  const api = ctx.sb.__agPrism;
  try {
    const dockState = {
      theme: 'light',
      lang: 'en',
      activeTab: 'wallpaper',
      open: true,
      config: { themeOverride: 'auto', themeId: 'classic', language: 'en', performanceMode: 'balanced' },
      wallpaper: { enabled: false, config: { enabled: false, slots: { dark: {} } } },
    };
    const toggleCtl = themeToggleMod.mountForDock({
      W: ctx.sb,
      D: ctx.doc,
      S: dockState,
      sa: (el, k, v) => el.setAttribute(k, String(v)),
      patchConfig: () => {},
      ok: (fn) => { try { return fn(); } catch { return undefined; } },
      isDead: () => false,
      callWp: async () => ({ ok: true }),
    });
    toggleCtl.sync(0);

    const wpSavedPayloads = [];
    let toggleOnChange = null;
    const mockKit = {
      clr(el) { while (el.firstChild) el.removeChild(el.firstChild); },
      mk(_c, tag, attrs, ch) {
        const el = ctx.doc.createElement(tag);
        if (attrs && typeof attrs === 'object') {
          for (const [k, v] of Object.entries(attrs)) {
            if (k === 'class') el.className = v;
            else if (k === 'text') el.textContent = String(v);
            else if (typeof v === 'string' || typeof v === 'number') el.setAttribute(k, String(v));
          }
        }
        for (const child of Array.isArray(ch) ? ch : []) if (child) el.appendChild(child);
        return el;
      },
      toggleRow(_c, opts) {
        if (opts.key === 'wp.enabled') toggleOnChange = opts.onChange;
        return ctx.doc.createElement('div');
      },
      section(_c, opts) {
        const el = ctx.doc.createElement('section');
        for (const child of opts.children || []) if (child) el.appendChild(child);
        return el;
      },
      themeCaps: () => ({ tid: 'classic', mf: null, wp: true }),
    };

    const wpCtx = {
      win: ctx.sb,
      doc: ctx.doc,
      lang: 'en',
      state: dockState,
      uiKit: mockKit,
      bridges: dockBridgesMod,
      t: (k) => k,
      callWallpaper: async (action, payload) => {
        if (action === 'save-config') {
          wpSavedPayloads.push(payload);
          dockState.wallpaper.enabled = Boolean(payload.enabled);
          dockState.wallpaper.config = { ...dockState.wallpaper.config, ...payload };
          return { ok: true, config: { ...dockState.wallpaper.config } };
        }
        return { ok: true, config: { ...dockState.wallpaper.config } };
      },
      refresh() {},
      onSubtabChange() {},
    };

    const box = ctx.doc.createElement('div');
    ctx.body.appendChild(box);
    dockTabWallpaperMod.render(box, wpCtx);
    assert.equal(typeof toggleOnChange, 'function');

    // A) Enable wallpaper from Light(2) -> records preWallpaperHostMode=2 & pushes Dark(3)
    await toggleOnChange(true);
    assert.equal(wpSavedPayloads.at(-1).preWallpaperHostMode, 2);
    assert.equal(wpSavedPayloads.at(-1).preWallpaperTheme, 'light');
    assert.equal(ctx.provider.getState(), 3, 'enabling wallpaper must push official Dark (3)');

    // B) Disable wallpaper without manual theme switch -> restores Light(2)
    await toggleOnChange(false);
    assert.equal(ctx.provider.getState(), 2, 'disabling wallpaper without manual switch must restore Light (2)');

    // C) Enable wallpaper from Auto(1) -> pushes Dark(3) -> user manually switches to Light(2) -> disable keeps Light(2)
    ctx.provider.triggerExternalHostChange(1);
    await toggleOnChange(true);
    assert.equal(wpSavedPayloads.at(-1).preWallpaperHostMode, 1);
    assert.equal(ctx.provider.getState(), 3);
    ctx.provider.triggerExternalHostChange(2); // User manually switched to Light while wallpaper is on
    await toggleOnChange(false);
    assert.equal(ctx.provider.getState(), 2, 'disabling wallpaper after manual switch must respect user choice (stay Light 2)');

    toggleCtl.dispose();
  } finally {
    api.destroy();
  }
});

test('8. No-provider fallback shim: fixes L85 body .dark/.dark-theme + 0 html pollution, L95 light-start wrapper & style MO fallback', () => {
  const ctx = createUnifiedSandbox({
    withProvider: false,
    bodyClass: 'theme-standalone theme-light',
    htmlClass: 'theme-light',
    mountInnerRoot: true,
    innerRootDark: false, // Official Light start: div.h-full.w-full WITHOUT .dark
    initialConfig: { themeOverride: 'auto' },
  });
  const api = ctx.sb.__agPrism;
  try {
    // 1) Even with stale html.theme-light, if body is theme-dark, isDarkTheme() obeys body (not poisoned by html)
    ctx.body.className = 'theme-standalone theme-dark dark dark-theme';
    ctx.html.className = 'theme-light';
    const rootMo = ctx.moInstances.find((m) => m.targets.some((t) => t.target === ctx.html));
    assert.ok(rootMo, 'root MutationObserver must exist');
    assert.ok(
      rootMo.targets[0].opts.attributeFilter.includes('style'),
      'ROOT_ATTR_FILTER must include style as fallback trigger'
    );
    rootMo.cb([{ type: 'attributes', target: ctx.body, attributeName: 'class' }]);
    assert.equal(ctx.html.getAttribute('data-ag-cs-theme'), 'dark', 'live body.theme-dark must beat stale html.theme-light');

    // 2) html.style.colorScheme='light' with no body classes triggers style MO fallback immediately
    ctx.body.className = 'theme-standalone';
    ctx.html.className = '';
    ctx.html.style.colorScheme = 'light';
    rootMo.cb([{ type: 'attributes', target: ctx.html, attributeName: 'style' }]);
    assert.equal(ctx.html.getAttribute('data-ag-cs-theme'), 'light', 'html style mutation must sync data-ag-cs-theme');

    // 3) Fallback theme-toggle controller fixes L85 (.dark + .dark-theme on body, 0 theme-* on html) & L95 (finds light-start div.h-full.w-full)
    ctx.body.className = 'theme-standalone theme-light';
    ctx.html.className = 'theme-light';
    const cfg = { themeOverride: 'auto', language: 'en', performanceMode: 'balanced' };
    const ctl = themeToggleMod.createThemeToggleController({
      W: ctx.sb,
      D: ctx.doc,
      gC: () => cfg,
      sO: (v) => { cfg.themeOverride = v; },
      gL: () => 'en',
      isD: () => false,
      mR: () => true,
      aR: () => {},
      eO: (v) => { cfg.themeOverride = v; },
      oT: () => {},
      gM: (fn) => fn(),
      sA: (el, k, v) => el.setAttribute(k, String(v)),
    });

    assert.equal(ctx.innerRoot.classList.contains('dark'), false);
    ctl.dom('dark', ctx.html);
    assert.equal(ctx.body.classList.contains('theme-dark'), true);
    assert.equal(ctx.body.classList.contains('dark'), true, 'L85 fix: fallback dark must add .dark to body');
    assert.equal(ctx.body.classList.contains('dark-theme'), true, 'L85 fix: fallback dark must add .dark-theme to body');
    assert.equal(ctx.html.classList.contains('theme-dark'), false, 'L85 fix: fallback must NEVER write theme-dark onto html');
    assert.equal(ctx.html.classList.contains('theme-light'), false, 'L85 fix: fallback must strip theme-light from html');
    assert.equal(ctx.innerRoot.classList.contains('dark'), true, 'L95 fix: light-start #root > div.h-full.w-full must receive .dark');

    ctl.dom('auto', ctx.html);
    assert.equal(ctx.innerRoot.classList.contains('dark'), false, 'auto must restore light-start innerRoot back to non-dark');
    ctl.dispose();
  } finally {
    api.destroy();
  }
});

test('9. Codebase-wide single-source light selector audit: 0 body:is(.theme-light OR tear selectors across 12 modules', () => {
  const auditedFiles = [
    'src/runtime/home-studio-expand.js',
    'src/runtime/home-studio-models-chart.js',
    'vendor/inline-diff/inline-diff-styles.js',
    'vendor/sidebar-studio/modules/01-assets-and-css.js',
    'src/runtime/conv-state-bridge.js',
    'src/runtime/annotation-basket.js',
    'vendor/prompt-suggester/suggester-client.js',
    'vendor/project-partitions/partitions-ui.js',
    'vendor/wallpaper/hud-styles.js',
    'vendor/wallpaper/wallpaper-settings-ui.js',
    'vendor/side-panel-vtabs/vtabs-theme-light.css',
    'vendor/side-panel-vtabs/vtabs-theme.css',
  ];
  for (const rel of auditedFiles) {
    const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.equal(
      /body:is\(\s*\.theme-light/i.test(src),
      false,
      `${rel} must not contain OR tear selector body:is(.theme-light, ...)`
    );
    assert.ok(
      src.includes('data-ag-cs-theme="light"'),
      `${rel} must target html[data-ag-cs-theme="light"] single truth source`
    );
  }
});

test('10. titlebar-overlay focus & resize re-sync never jumps color when body carries stale class', () => {
  const ctx = createUnifiedSandbox({
    initialRaw: 3, // Official Dark
    withProvider: true,
    bodyClass: 'theme-standalone theme-light', // Stale contradictory body class
    initialConfig: { palette: 'obsidian', lightPreset: 'crystal' },
  });
  const api = ctx.sb.__agPrism;
  try {
    assert.deepEqual(ctx.overlayCalls.at(-1), { color: '#09090b', symbolColor: '#c4c4ce' });

    // Focus event invokes rS -> syncTitleBarOverlay({ ...sO, isDark: undefined }) -> must stay Dark (0 jump)
    const beforeFocus = ctx.overlayCalls.length;
    ctx.sb.dispatchEvent({ type: 'focus' });
    assert.equal(ctx.overlayCalls.length, beforeFocus + 1);
    assert.deepEqual(ctx.overlayCalls.at(-1), { color: '#09090b', symbolColor: '#c4c4ce' }, 'focus must not jump to light');

    // Official switches to Light(2) -> both immediate sync and subsequent focus stay Light
    ctx.provider.triggerExternalHostChange(2);
    assert.deepEqual(ctx.overlayCalls.at(-1), { color: '#e8eef6', symbolColor: '#334155' });
    ctx.sb.dispatchEvent({ type: 'focus' });
    assert.deepEqual(ctx.overlayCalls.at(-1), { color: '#e8eef6', symbolColor: '#334155' }, 'focus after Light switch must stay Light');
  } finally {
    api.destroy();
  }
});

test('11. Dock Appearance 3-way mirrors official 1/2/3 & dispose()/REMOVE_EXPRESSION leave 0 leaks', () => {
  const ctx = createUnifiedSandbox({
    initialRaw: 2, // Official Light
    withProvider: true,
    bodyClass: 'theme-standalone theme-light',
  });
  const api = ctx.sb.__agPrism;
  const htb = ctx.sb.__agPrismHostThemeBridge;

  // Verify Dock Appearance renders active value from official provider (light) even when cfg.themeOverride is 'auto'
  let renderedThemeVal = null;
  const fakeKit = {
    clr(el) { while (el.firstChild) el.removeChild(el.firstChild); },
    mk(_x, tag) { return ctx.doc.createElement(tag); },
    section(_x, opts) { const s = ctx.doc.createElement('section'); for (const c of opts.children || []) if (c) s.appendChild(c); return s; },
    segmentRow(_x, opts) { if (opts.key === 'themeOverride') renderedThemeVal = opts.value; return ctx.doc.createElement('div'); },
    toggleRow: () => ctx.doc.createElement('div'),
    selectRow: () => ctx.doc.createElement('div'),
  };
  const ct = ctx.doc.createElement('div');
  dockTabAppearanceMod.render(ct, {
    win: ctx.sb,
    doc: ctx.doc,
    uiKit: fakeKit,
    bridges: dockBridgesMod,
    state: { config: { ...cdp.DEFAULT_CONFIG, themeOverride: 'auto' }, theme: 'light', lang: 'en' },
    t: (k) => k,
    onTabCleanup() {},
  });
  assert.equal(renderedThemeVal, 'light', 'Appearance 3-way control must mirror official Light (2)');

  // Dock bridges resolveThemeAttrs obeys official provider over stale config.themeOverride
  assert.equal(
    dockBridgesMod.resolveThemeAttrs({ themeOverride: 'dark' }, ctx.doc, ctx.sb).theme,
    'light',
    'dock-bridges resolveThemeAttrs must follow official provider SSOT'
  );

  // Verify provider & matchMedia subscribers are active before destroy
  assert.equal(ctx.provider.getSubscriberCount(), 1);
  assert.equal(ctx.mqlListeners.size, 1);

  // REMOVE_EXPRESSION disposes host-theme-bridge & deletes global with 0 lingering subscriptions
  vm.runInNewContext(cdp.REMOVE_EXPRESSION, ctx.sb);
  assert.equal(ctx.provider.getSubscriberCount(), 0, 'REMOVE_EXPRESSION must unsubscribe themeModeProvider.onDidChange');
  assert.equal(ctx.provider.getUnsubCalls(), 1);
  assert.equal(ctx.mqlListeners.size, 0, 'REMOVE_EXPRESSION must remove matchMedia change listener');
  assert.equal(htb.getDebugState().listenerCount, 0);
  assert.equal(htb.getDebugState().attached, false);
  assert.equal(Object.hasOwn(ctx.sb, '__agPrismHostThemeBridge'), false, 'REMOVE_EXPRESSION must delete __agPrismHostThemeBridge');
  assert.ok(dockHostTriggerMod && api);
});

test('12. Ch1 RUNTIME_PARTS ordering & bundle-cache disk fingerprint invalidation on host-theme-bridge.js edit', () => {
  const parts = cdp.RUNTIME_PARTS;
  const htbIdx = parts.indexOf('src/runtime/host-theme-bridge.js');
  const tboIdx = parts.indexOf('src/runtime/titlebar-overlay.js');
  const uiIdx = parts.indexOf('ui-runtime.js');
  assert.ok(htbIdx >= 0, 'RUNTIME_PARTS must register src/runtime/host-theme-bridge.js');
  assert.ok(htbIdx < tboIdx && htbIdx < uiIdx, 'host-theme-bridge.js must load before titlebar-overlay.js and ui-runtime.js');

  const { createBundleCacheIo } = require(path.join(ROOT, 'src', 'compiler', 'bundle-cache-io.cjs'));
  const cacheIo = createBundleCacheIo({ rootDir: ROOT, pluginVersion: '1.1.7-beta.4', templates: {} });
  const sourceRels = cacheIo.getBundleSourceFiles().map((x) => x.rel);
  assert.ok(sourceRels.includes('src/runtime/host-theme-bridge.js'), 'bundle source files must track host-theme-bridge.js');

  // Verify real file mutation invalidates Ch1 bundle cache fingerprint
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-prism-htb-cache-'));
  try {
    const copyFile = (rel) => {
      const src = path.join(ROOT, rel);
      if (!fs.existsSync(src)) return;
      const dst = path.join(tmpRoot, rel);
      fs.mkdirSync(path.dirname(dst), { recursive: true });
      fs.copyFileSync(src, dst);
    };
    const { UI_CORE_PARTS } = require(path.join(ROOT, 'src', 'utils', 'ui-runtime-assembler.cjs'));
    const { RIPPLE_CORE_PARTS } = require(path.join(ROOT, 'src', 'utils', 'ripple-core-assembler.cjs'));
    for (const rel of [
      'style.css',
      'src/theme/prism-theme-tokens.css',
      'src/theme/step-expand.css',
      'src/compat/third-party-compat.cjs',
      ...parts,
      ...UI_CORE_PARTS,
      ...RIPPLE_CORE_PARTS,
    ]) {
      copyFile(rel);
    }
    const { createCh1Compiler } = require(path.join(ROOT, 'src', 'compiler', 'ch1-bundle.cjs'));
    const compiler = createCh1Compiler({ rootDir: tmpRoot });
    const b1 = compiler.compileUnifiedBundle();
    const htbTmp = path.join(tmpRoot, 'src', 'runtime', 'host-theme-bridge.js');
    fs.appendFileSync(htbTmp, '\n/* cache-bust-probe */\n', 'utf8');
    // Bump mtime slightly to guarantee cross-filesystem mtime granularity detection
    const future = new Date(Date.now() + 2000);
    fs.utimesSync(htbTmp, future, future);
    const b2 = compiler.compileUnifiedBundle();
    assert.notEqual(b2.sig, b1.sig, 'editing host-theme-bridge.js must invalidate Ch1 unified bundle signature');
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});
