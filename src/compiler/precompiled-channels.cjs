// Zero-dependency read-only consumer and integrity verifier for precompiled channel bundles
// emitted by scripts/build-channels.mjs (dist/precompiled-channels/manifest.json + <id>.js).
// Law 1 invariant: never imports esbuild or any external package; gracefully reports cache miss
// whenever precompiled outputs are absent, stale, version-mismatched, or tampered.
'use strict';

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { extractTaggedChannelHash } = require('../channels/channel-spec.cjs');
const { listSelfFingerprintFiles } = require('./bundle-source-stats.cjs');
const { tokenizeJs } = require('./js-tokenizer.cjs');

const DEFAULT_PRECOMPILED_REL = path.join('dist', 'precompiled-channels');
const SAFE_CHANNEL_FILE_RE = /^[A-Za-z0-9._-]+\.js$/;
const SHA256_HEX_RE = /^[0-9a-f]{64}$/;

function resolvePrecompiledDir(rootDir, overrideDir = null) {
  if (typeof overrideDir === 'string' && overrideDir.trim()) {
    return path.resolve(overrideDir.trim());
  }
  const base = typeof rootDir === 'string' && rootDir.trim() ? path.resolve(rootDir.trim()) : path.resolve(__dirname, '..', '..');
  return path.join(base, DEFAULT_PRECOMPILED_REL);
}

function readPrecompiledManifest(precompiledDir) {
  if (!precompiledDir || typeof precompiledDir !== 'string') return null;
  const manifestPath = path.join(precompiledDir, 'manifest.json');
  try {
    if (!fs.existsSync(manifestPath)) return null;
    const raw = fs.readFileSync(manifestPath, 'utf8');
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.schemaVersion !== 1 || !Array.isArray(parsed.channels)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function detectForbiddenEvalConstructs(jsCode) {
  const src = String(jsCode || '');
  const sig = tokenizeJs(src).filter((tk) => tk.type !== 'ws' && tk.type !== 'nl');
  let hasEvalCall = false;
  let hasNewFunction = false;

  for (let i = 0; i < sig.length; i += 1) {
    const tk = sig[i];
    if (tk.type === 'id' && tk.val === 'eval') {
      const next = sig[i + 1];
      if (
        next &&
        next.type === 'punc' &&
        (next.val === '(' || (next.val === '?.' && sig[i + 2]?.type === 'punc' && sig[i + 2]?.val === '('))
      ) {
        hasEvalCall = true;
      } else if (
        sig[i - 1]?.type === 'punc' &&
        sig[i - 1]?.val === ',' &&
        next?.type === 'punc' &&
        next?.val === ')' &&
        sig[i + 2]?.type === 'punc' &&
        sig[i + 2]?.val === '('
      ) {
        hasEvalCall = true;
      }
    } else if (tk.type === 'id' && tk.val === 'new') {
      let j = i + 1;
      while (
        j + 1 < sig.length &&
        sig[j].type === 'id' &&
        sig[j + 1].type === 'punc' &&
        (sig[j + 1].val === '.' || sig[j + 1].val === '?.')
      ) {
        j += 2;
      }
      if (sig[j]?.type === 'id' && sig[j]?.val === 'Function' && sig[j + 1]?.type === 'punc' && sig[j + 1]?.val === '(') {
        hasNewFunction = true;
      }
    }
    if (hasEvalCall && hasNewFunction) break;
  }

  return { hasEvalCall, hasNewFunction, clean: !hasEvalCall && !hasNewFunction };
}

function computeCompilerSelfDigest(rootDir) {
  const h = crypto.createHash('sha256');
  for (const item of listSelfFingerprintFiles(rootDir)) {
    h.update(`self:${item.rel}\0`);
    if (!fs.existsSync(item.fullPath)) {
      h.update('MISSING\0');
      continue;
    }
    const buf = fs.readFileSync(item.fullPath);
    h.update(`len:${buf.length}\0`);
    h.update(buf);
    h.update('\0');
  }
  return h.digest('hex');
}

function computeChannelSourceDigest(rootDir, pluginVersion, id, fileRels, selfDigest) {
  const h = crypto.createHash('sha256');
  h.update(`precompiled-src:v1\0${pluginVersion}\0${id}\0${selfDigest}\0`);
  for (const rel of fileRels || []) {
    const abs = path.join(rootDir, ...String(rel).split('/'));
    h.update(`file:${rel}\0`);
    if (!fs.existsSync(abs)) {
      h.update('MISSING\0');
      continue;
    }
    const buf = fs.readFileSync(abs);
    h.update(`len:${buf.length}\0`);
    h.update(buf);
    h.update('\0');
  }
  return h.digest('hex');
}

function normalizeRuntimeConfigSlice(configKeys, config) {
  const keys = Array.isArray(configKeys) ? [...new Set(configKeys.map((k) => String(k)))].sort() : [];
  const slice = {};
  if (config && typeof config === 'object' && !Array.isArray(config)) {
    for (const k of keys) {
      if (Object.prototype.hasOwnProperty.call(config, k)) {
        slice[k] = config[k];
      }
    }
  }
  return slice;
}

function computeChannelRuntimeSignature({
  id = '',
  locale = '',
  configKeys = [],
  config = null,
  staticCompatible = false,
  requiresDynamicServerMeta = false,
  requiresDynamicUserData = false,
} = {}) {
  const payload = {
    id: String(id || ''),
    locale: String(locale || ''),
    staticCompatible: Boolean(staticCompatible),
    requiresDynamicServerMeta: Boolean(requiresDynamicServerMeta),
    requiresDynamicUserData: Boolean(requiresDynamicUserData),
    configSlice: staticCompatible ? {} : normalizeRuntimeConfigSlice(configKeys, config),
  };
  return crypto
    .createHash('sha256')
    .update('precompiled-rt:v1\0')
    .update(JSON.stringify(payload))
    .digest('hex');
}

function loadVerifiedPrecompiledChannel(
  channelId,
  {
    rootDir = null,
    precompiledDir = null,
    expectedCodeHash = '',
    expectedSourceHash = '',
    expectedSha256 = '',
    expectedPluginVersion = '',
    expectedLocale = '',
    expectedRuntimeSignature = '',
    expectedConfig = null,
    requireStaticCompatible = false,
  } = {}
) {
  const id = String(channelId || '').trim();
  if (!id) return { hit: false, reason: 'empty_channel_id' };

  const dir = resolvePrecompiledDir(rootDir, precompiledDir);
  const manifest = readPrecompiledManifest(dir);
  if (!manifest) return { hit: false, reason: 'manifest_missing_or_invalid' };

  if (expectedPluginVersion && String(manifest.pluginVersion || '') !== String(expectedPluginVersion)) {
    return { hit: false, reason: 'plugin_version_mismatch' };
  }

  const matchingEntries = manifest.channels.filter((ch) => ch && ch.id === id);
  if (matchingEntries.length === 0) return { hit: false, reason: 'channel_not_listed' };
  if (matchingEntries.length > 1) return { hit: false, reason: 'duplicate_channel_id' };
  const entry = matchingEntries[0];

  const fileName = String(entry.file || '');
  if (!SAFE_CHANNEL_FILE_RE.test(fileName)) {
    return { hit: false, reason: 'unsafe_channel_filename' };
  }
  const expectedSha = String(entry.sha256 || '').toLowerCase();
  if (!SHA256_HEX_RE.test(expectedSha)) {
    return { hit: false, reason: 'invalid_manifest_sha256' };
  }
  const entrySourceHash = String(entry.sourceHash || '').toLowerCase();
  if (!SHA256_HEX_RE.test(entrySourceHash)) {
    return { hit: false, reason: 'invalid_manifest_sourcehash' };
  }
  const entryRuntimeSig = String(entry.runtimeSignature || '').toLowerCase();
  if (!SHA256_HEX_RE.test(entryRuntimeSig)) {
    return { hit: false, reason: 'invalid_manifest_runtime_signature' };
  }

  const filePath = path.join(dir, fileName);
  let expr = '';
  try {
    if (!fs.existsSync(filePath)) return { hit: false, reason: 'channel_file_missing' };
    expr = fs.readFileSync(filePath, 'utf8');
  } catch {
    return { hit: false, reason: 'channel_file_unreadable' };
  }

  const actualSha = crypto.createHash('sha256').update(expr, 'utf8').digest('hex');
  if (actualSha !== expectedSha) {
    return { hit: false, reason: 'sha256_mismatch' };
  }
  if (expectedSha256 && actualSha !== String(expectedSha256).toLowerCase()) {
    return { hit: false, reason: 'expected_sha256_mismatch' };
  }
  if (expectedSourceHash && entrySourceHash !== String(expectedSourceHash).toLowerCase()) {
    return { hit: false, reason: 'expected_sourcehash_mismatch' };
  }

  const taggedHash = extractTaggedChannelHash(expr);
  const manifestCodeHash = String(entry.codeHash || '');
  if (manifestCodeHash !== taggedHash) {
    return { hit: false, reason: 'manifest_codehash_mismatch' };
  }
  if (expectedCodeHash && (!taggedHash || taggedHash !== String(expectedCodeHash))) {
    return { hit: false, reason: 'expected_codehash_mismatch' };
  }
  // Fail-closed: untagged channels (e.g. ch1 with no /*#h:...*/ header) must pin sourceHash or sha256.
  if (!taggedHash && !expectedSourceHash && !expectedSha256) {
    return { hit: false, reason: 'untagged_requires_source_or_sha256' };
  }

  const entryStatic = entry.staticCompatible === true;
  if (requireStaticCompatible && !entryStatic) {
    return { hit: false, reason: 'channel_not_static_compatible' };
  }
  const entryLocale = String(entry.buildLocale || manifest.buildLocale || '');
  if (expectedLocale && entryLocale !== String(expectedLocale)) {
    return { hit: false, reason: 'locale_mismatch' };
  }
  if (expectedRuntimeSignature && entryRuntimeSig !== String(expectedRuntimeSignature).toLowerCase()) {
    return { hit: false, reason: 'runtime_signature_mismatch' };
  }
  if (expectedConfig && typeof expectedConfig === 'object' && !Array.isArray(expectedConfig) && !entryStatic) {
    const computedSig = computeChannelRuntimeSignature({
      id,
      locale: expectedLocale || entryLocale,
      configKeys: Array.isArray(entry.configKeys) ? entry.configKeys : [],
      config: expectedConfig,
      staticCompatible: false,
      requiresDynamicServerMeta: Boolean(entry.requiresDynamicServerMeta),
      requiresDynamicUserData: Boolean(entry.requiresDynamicUserData),
    });
    if (computedSig !== entryRuntimeSig) {
      return { hit: false, reason: 'runtime_signature_mismatch' };
    }
  }

  return {
    hit: true,
    id,
    file: fileName,
    expr,
    bytes: Buffer.byteLength(expr, 'utf8'),
    sha256: actualSha,
    sourceHash: entrySourceHash,
    codeHash: taggedHash,
    runtimeSignature: entryRuntimeSig,
    staticCompatible: entryStatic,
    buildLocale: entryLocale,
    compiler: String(manifest.compiler || 'unknown'),
    esbuildVersion: manifest.esbuildVersion || null,
    pluginVersion: String(manifest.pluginVersion || ''),
  };
}

function verifyPrecompiledChannelSet({
  rootDir = null,
  precompiledDir = null,
  expectedPluginVersion = '',
  expectedLocale = '',
} = {}) {
  const dir = resolvePrecompiledDir(rootDir, precompiledDir);
  const manifest = readPrecompiledManifest(dir);
  if (!manifest) {
    return { ok: false, reason: 'manifest_missing_or_invalid', verifiedCount: 0, totalCount: 0, failed: [] };
  }
  if (!Number.isInteger(manifest.channelCount) || manifest.channels.length !== manifest.channelCount) {
    return {
      ok: false,
      reason: 'channel_count_mismatch',
      verifiedCount: 0,
      totalCount: manifest.channels.length,
      failed: [],
    };
  }
  if (expectedPluginVersion && String(manifest.pluginVersion || '') !== String(expectedPluginVersion)) {
    return {
      ok: false,
      reason: 'plugin_version_mismatch',
      verifiedCount: 0,
      totalCount: manifest.channels.length,
      failed: [],
    };
  }

  const failed = [];
  const seenIds = new Set();
  let verifiedCount = 0;
  for (const ch of manifest.channels) {
    const id = ch && ch.id ? String(ch.id).trim() : '';
    if (!id) {
      failed.push({ id: '', reason: 'empty_channel_id' });
      continue;
    }
    if (seenIds.has(id)) {
      failed.push({ id, reason: 'duplicate_channel_id' });
      continue;
    }
    seenIds.add(id);
    const res = loadVerifiedPrecompiledChannel(id, {
      precompiledDir: dir,
      expectedPluginVersion,
      expectedLocale,
      expectedSourceHash: ch && typeof ch.sourceHash === 'string' ? ch.sourceHash : '',
      expectedSha256: ch && typeof ch.sha256 === 'string' ? ch.sha256 : '',
      expectedRuntimeSignature: ch && typeof ch.runtimeSignature === 'string' ? ch.runtimeSignature : '',
    });
    if (res.hit) {
      verifiedCount += 1;
    } else {
      failed.push({ id, reason: res.reason });
    }
  }

  return {
    ok: failed.length === 0 && verifiedCount === manifest.channels.length && verifiedCount === manifest.channelCount && verifiedCount > 0,
    compiler: String(manifest.compiler || 'unknown'),
    esbuildVersion: manifest.esbuildVersion || null,
    pluginVersion: String(manifest.pluginVersion || ''),
    buildLocale: String(manifest.buildLocale || ''),
    sourceHash: String(manifest.sourceHash || ''),
    verifiedCount,
    totalCount: manifest.channels.length,
    failed,
  };
}

module.exports = {
  DEFAULT_PRECOMPILED_REL,
  resolvePrecompiledDir,
  readPrecompiledManifest,
  detectForbiddenEvalConstructs,
  computeCompilerSelfDigest,
  computeChannelSourceDigest,
  computeChannelRuntimeSignature,
  loadVerifiedPrecompiledChannel,
  verifyPrecompiledChannelSet,
};
