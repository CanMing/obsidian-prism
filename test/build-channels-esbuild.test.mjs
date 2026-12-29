import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { buildAllChannels, detectForbiddenEvalConstructs } from '../scripts/build-channels.mjs';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');
const { extractTaggedChannelHash } = require(path.join(ROOT, 'src', 'channels', 'channel-spec.cjs'));
const { PACK_DEFLATE_B91_DEC } = require(path.join(ROOT, 'src', 'compiler', 'pack-deflate-b91.cjs'));

function createGuardSandbox({ subframe = false, href = 'https://example.com/', isAntigravityHost = false } = {}) {
  const attrs = new Map();
  const docEl = {
    getAttribute: (k) => (attrs.has(k) ? attrs.get(k) : null),
    setAttribute: (k, v) => attrs.set(k, String(v)),
    removeAttribute: (k) => attrs.delete(k),
    hasAttribute: (k) => attrs.has(k),
    style: { setProperty() {}, removeProperty() {} },
    classList: { contains: () => false, add() {}, remove() {} },
  };
  const bodyEl = {
    classList: {
      contains: (c) => isAntigravityHost && (c === 'theme-standalone' || c === 'monaco-workbench'),
      add() {},
      remove() {},
    },
    appendChild() {},
    querySelector: () => null,
    querySelectorAll: () => [],
  };
  const headEl = { appendChild() {}, querySelector: () => null };
  const doc = {
    title: isAntigravityHost ? 'Antigravity' : 'Example Page',
    readyState: 'complete',
    documentElement: docEl,
    body: bodyEl,
    head: headEl,
    getElementById: () => null,
    querySelector: (sel) => (isAntigravityHost && /\.agy-shell|\.monaco-workbench/.test(sel) ? bodyEl : null),
    querySelectorAll: () => [],
    createElement: (tag) => ({
      tagName: String(tag || 'DIV').toUpperCase(),
      style: { setProperty() {}, removeProperty() {} },
      classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
      setAttribute() {},
      removeAttribute() {},
      getAttribute: () => null,
      appendChild() {},
      remove() {},
      addEventListener() {},
      removeEventListener() {},
      querySelector: () => null,
      querySelectorAll: () => [],
      textContent: '',
    }),
    createTextNode: (t) => ({ textContent: String(t || '') }),
    createDocumentFragment: () => ({ appendChild() {} }),
    addEventListener() {},
    removeEventListener() {},
  };
  const win = {
    location: { href, protocol: href.startsWith('https:') ? 'https:' : 'vscode-file:', hostname: '' },
    document: doc,
    navigator: { language: 'en-US', languages: ['en-US'], userAgent: 'Chrome/120.0.0.0' },
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() {
      return true;
    },
    requestAnimationFrame: () => 1,
    cancelAnimationFrame() {},
    getComputedStyle: () => ({ getPropertyValue: () => '' }),
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    MutationObserver: class {
      observe() {}
      disconnect() {}
    },
    ResizeObserver: class {
      observe() {}
      disconnect() {}
    },
    IntersectionObserver: class {
      observe() {}
      disconnect() {}
    },
    setTimeout: () => 1,
    clearTimeout() {},
    setInterval: () => 1,
    clearInterval() {},
    CustomEvent: class {
      constructor(type, init) {
        this.type = type;
        this.detail = init?.detail;
      }
    },
    Event: class {
      constructor(type) {
        this.type = type;
      }
    },
    performance: { now: () => 0 },
    TextDecoder,
    TextEncoder,
    URL,
    console: { log() {}, warn() {}, error() {}, info() {}, debug() {} },
  };
  win.window = win;
  win.self = win;
  win.top = subframe ? {} : win;
  win.globalThis = win;
  return win;
}

function evalChannelInSandbox(expr, opts) {
  const sandbox = createGuardSandbox(opts);
  const res = vm.runInNewContext(expr, sandbox, { timeout: 3000 });
  return { res, sandbox };
}

test('build-channels.mjs compiles all 33 channels via esbuild + deflateB91 with 0 regressions, valid AST, 0 eval, and manifest integrity', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prism-build-channels-'));
  try {
    const result = await buildAllChannels({
      rootDir: ROOT,
      outDir: tmpDir,
      useEsbuild: true,
      write: true,
      cold: false,
    });
    const { manifest, channels } = result;

    // 1) All 33 channels present, within budget, valid AST, 0 eval/new Function
    assert.equal(manifest.channelCount, 33, 'Must compile Ch1 + all 32 CHANNEL_REGISTRY channels (33 total)');
    assert.equal(channels.length, 33);
    assert.equal(manifest.totals.overBudgetCount, 0, 'Zero channels may exceed their budget');
    assert.equal(manifest.totals.syntaxErrors, 0);
    assert.equal(manifest.totals.evalViolations, 0);

    const hasEsbuild = manifest.compiler === 'esbuild+deflateB91';
    if (hasEsbuild) {
      assert.ok(manifest.esbuildVersion, 'esbuildVersion must be recorded when esbuild is active');
      assert.ok(
        manifest.totals.savedBytes > 100 * 1024,
        `Expected >100 KiB total savings across 33 channels, got ${manifest.totals.savedBytes} B`
      );
    }

    // 2) Per-channel checks: AST parse, non-regression, hash header preservation, SHA-256 disk match
    const byId = new Map();
    for (const ch of channels) {
      byId.set(ch.id, ch);
      assert.ok(ch.bytes > 0, `Channel ${ch.id} must be non-empty`);
      assert.ok(ch.bytes <= ch.budgetBytes, `Channel ${ch.id} (${ch.bytes} B) exceeded budget (${ch.budgetBytes} B)`);
      assert.ok(
        ch.bytes <= ch.legacyBytes,
        `Channel ${ch.id} regressed in size: precompiled=${ch.bytes} B > legacy=${ch.legacyBytes} B`
      );
      new vm.Script(ch.expr, { filename: `${ch.id}-verify.js` });

      const evalAudit = detectForbiddenEvalConstructs(ch.expr);
      assert.equal(evalAudit.clean, true, `Forbidden eval/new Function in ${ch.id}`);

      const legHash = extractTaggedChannelHash(ch.legacyExpr);
      const preHash = extractTaggedChannelHash(ch.expr);
      assert.equal(preHash, legHash, `Channel ${ch.id} /*#h:...*/ hash header must be preserved`);

      const diskPath = path.join(tmpDir, ch.file);
      assert.equal(fs.existsSync(diskPath), true, `Missing precompiled file ${ch.file}`);
      const diskText = fs.readFileSync(diskPath, 'utf8');
      const diskSha = crypto.createHash('sha256').update(diskText, 'utf8').digest('hex');
      assert.equal(diskSha, ch.sha256, `SHA-256 mismatch on ${ch.file}`);
    }

    // 3) Manifest on disk matches returned object
    const diskManifest = JSON.parse(fs.readFileSync(path.join(tmpDir, 'manifest.json'), 'utf8'));
    assert.equal(diskManifest.channelCount, 33);
    assert.equal(diskManifest.totals.precompiledBytes, manifest.totals.precompiledBytes);

    // 4) Key tight-budget channels get tangible relief when esbuild is installed
    if (hasEsbuild) {
      for (const tightId of ['ch1', 'telemetry', 'effortSlider', 'projectPartitions', 'convReorder']) {
        const ch = byId.get(tightId);
        assert.ok(ch.savedBytes > 500, `Expected >500 B saved on ${tightId}, got ${ch.savedBytes} B`);
      }
      assert.ok(byId.get('telemetry').headroomBytes >= 1500, 'Ch13 telemetry headroom must grow >= 1,500 B');
      assert.ok(byId.get('convReorder').headroomBytes >= 1000, 'Ch31 convReorder headroom must grow >= 1,000 B');
    }

    // 5) Ch1 embedded CSS + shared string pool parity (legacy vs esbuild+B91)
    const ch1 = byId.get('ch1');
    const b91Re = /[A-Za-z_$][\w$]*\.__agB91\("([^"]+)",(\d+)\)/;
    const legMatch = b91Re.exec(ch1.legacyExpr);
    const preMatch = b91Re.exec(ch1.expr);
    assert.ok(legMatch && preMatch, 'Both legacy and precompiled Ch1 must carry __agB91 combined CSS+pool payload');
    const decFn = vm.runInNewContext(`(${PACK_DEFLATE_B91_DEC})`, { TextDecoder }, { timeout: 2000 });
    const legCombined = decFn(legMatch[1], Number(legMatch[2]));
    const preCombined = decFn(preMatch[1], Number(preMatch[2]));
    const legBar = legCombined.indexOf('|');
    const preBar = preCombined.indexOf('|');
    const legCssLen = Number(legCombined.slice(0, legBar));
    const preCssLen = Number(preCombined.slice(0, preBar));
    const preCss = preCombined.slice(preBar + 1, preBar + 1 + preCssLen);
    const legPoolTail = legCombined.slice(legBar + 1 + legCssLen);
    const prePoolTail = preCombined.slice(preBar + 1 + preCssLen);
    assert.equal(prePoolTail, legPoolTail, 'Ch1 shared string pool tail must remain 100% byte-identical');
    assert.ok(preCss.length > 150000, `Ch1 esbuild CSS unexpectedly truncated (${preCss.length} chars)`);
    for (const marker of [
      'html[data-ag-cs-style]',
      'interaction-takeover-card',
      'side-question-panel',
      'ag-cs-home-panel',
    ]) {
      assert.ok(preCss.includes(marker), `Ch1 esbuild CSS missing critical selector marker "${marker}"`);
    }

    // 6) Behavioral parity across ALL 32 registry channels on subframe & non-host guards
    for (const ch of channels) {
      if (ch.id === 'ch1') continue;
      const legSub = evalChannelInSandbox(ch.legacyExpr, {
        subframe: true,
        href: 'vscode-file://vscode-app/index.html',
      });
      const preSub = evalChannelInSandbox(ch.expr, { subframe: true, href: 'vscode-file://vscode-app/index.html' });
      assert.equal(
        preSub.res?.ok,
        legSub.res?.ok,
        `Channel ${ch.id} subframe ok mismatch: legacy=${JSON.stringify(legSub.res)} vs pre=${JSON.stringify(preSub.res)}`
      );
      assert.equal(
        preSub.res?.status,
        legSub.res?.status,
        `Channel ${ch.id} subframe status mismatch: legacy=${legSub.res?.status} vs pre=${preSub.res?.status}`
      );

      const legNonHost = evalChannelInSandbox(ch.legacyExpr, { subframe: false, href: 'https://example.com/' });
      const preNonHost = evalChannelInSandbox(ch.expr, { subframe: false, href: 'https://example.com/' });
      assert.equal(
        preNonHost.res?.ok,
        legNonHost.res?.ok,
        `Channel ${ch.id} non-host ok mismatch: legacy=${JSON.stringify(legNonHost.res)} vs pre=${JSON.stringify(preNonHost.res)}`
      );
      assert.equal(
        preNonHost.res?.status,
        legNonHost.res?.status,
        `Channel ${ch.id} non-host status mismatch: legacy=${legNonHost.res?.status} vs pre=${preNonHost.res?.status}`
      );
    }

    // 7) Real host-page mount parity on representative & B91-upgraded channels (both standalone and with shared __agB91)
    const mountCheckIds = [
      'sidebar',
      'hostI18n',
      'periodicPicker',
      'telemetry',
      'effortSlider',
      'projectPartitions',
      'sidePanelVtabs',
      'customAssets',
      'promptEnhancer',
      'hostPerf',
      'sideStage',
      'convReorder',
      'holidaySnow',
    ];
    for (const id of mountCheckIds) {
      const ch = byId.get(id);
      const legHost = evalChannelInSandbox(ch.legacyExpr, {
        subframe: false,
        href: 'vscode-file://vscode-app/index.html',
        isAntigravityHost: true,
      });
      const preHost = evalChannelInSandbox(ch.expr, {
        subframe: false,
        href: 'vscode-file://vscode-app/index.html',
        isAntigravityHost: true,
      });
      assert.equal(
        preHost.res?.ok,
        legHost.res?.ok,
        `Channel ${id} host-mount ok mismatch: legacy=${JSON.stringify(legHost.res)} vs pre=${JSON.stringify(preHost.res)}`
      );
      assert.equal(
        preHost.res?.status,
        legHost.res?.status,
        `Channel ${id} host-mount status mismatch: legacy=${legHost.res?.status} vs pre=${preHost.res?.status}`
      );
      if (legHost.res?.codeHash) {
        assert.equal(preHost.res?.codeHash, legHost.res?.codeHash, `Channel ${id} runtime codeHash mismatch`);
      }
      if (ch.mountGlobal && legHost.sandbox[ch.mountGlobal]) {
        assert.ok(
          preHost.sandbox[ch.mountGlobal],
          `Channel ${id} failed to mount expected global window.${ch.mountGlobal}`
        );
      }
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('build-channels.mjs preserves Law 1 zero-dependency native fallback (--no-esbuild) and fast CLI warm rebuild', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prism-build-channels-cli-'));
  try {
    // 1) Pure native zero-dep fallback mode
    const fallbackRes = await buildAllChannels({
      rootDir: ROOT,
      outDir: tmpDir,
      useEsbuild: false,
      write: false,
      cold: false,
    });
    assert.equal(fallbackRes.manifest.compiler, 'native-fallback');
    assert.equal(fallbackRes.manifest.esbuildVersion, null);
    assert.equal(fallbackRes.manifest.channelCount, 33);
    assert.equal(fallbackRes.manifest.totals.overBudgetCount, 0);
    assert.equal(fallbackRes.manifest.totals.savedBytes, 0);

    // 2) Real CLI run #1 (populates isolated .bundle-cache) + run #2 (warm rebuild)
    const run1Out = execFileSync(
      process.execPath,
      [path.join(ROOT, 'scripts', 'build-channels.mjs'), '--out', tmpDir, '--json'],
      {
        cwd: ROOT,
        encoding: 'utf8',
        windowsHide: true,
      }
    );
    const run1 = JSON.parse(run1Out);
    assert.equal(run1.channelCount, 33);
    assert.equal(run1.totals.overBudgetCount, 0);

    const run2Out = execFileSync(
      process.execPath,
      [path.join(ROOT, 'scripts', 'build-channels.mjs'), '--out', tmpDir, '--json'],
      {
        cwd: ROOT,
        encoding: 'utf8',
        windowsHide: true,
      }
    );
    const run2 = JSON.parse(run2Out);
    assert.equal(run2.channelCount, 33);
    assert.equal(run2.warmCache, true, 'Second CLI run must hit warm sharded .bundle-cache');
    assert.equal(
      run2.totals.precompiledBytes,
      run1.totals.precompiledBytes,
      'Precompiled output must be 100% deterministic'
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
