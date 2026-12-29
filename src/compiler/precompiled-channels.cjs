// Zero-dependency read-only consumer and integrity verifier for precompiled channel bundles
// emitted by scripts/build-channels.mjs (dist/precompiled-channels/manifest.json + <id>.js).
// Law 1 invariant: never imports esbuild or any external package; gracefully reports cache miss
// whenever precompiled outputs are absent, stale, version-mismatched, or tampered.
'use strict';

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { extractTaggedChannelHash } = require('../channels/channel-spec.cjs');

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

function loadVerifiedPrecompiledChannel(
  channelId,
  { rootDir = null, precompiledDir = null, expectedCodeHash = '', expectedPluginVersion = '' } = {}
) {
  const id = String(channelId || '').trim();
  if (!id) return { hit: false, reason: 'empty_channel_id' };

  const dir = resolvePrecompiledDir(rootDir, precompiledDir);
  const manifest = readPrecompiledManifest(dir);
  if (!manifest) return { hit: false, reason: 'manifest_missing_or_invalid' };

  if (expectedPluginVersion && String(manifest.pluginVersion || '') !== String(expectedPluginVersion)) {
    return { hit: false, reason: 'plugin_version_mismatch' };
  }

  const entry = manifest.channels.find((ch) => ch && ch.id === id);
  if (!entry) return { hit: false, reason: 'channel_not_listed' };

  const fileName = String(entry.file || '');
  if (!SAFE_CHANNEL_FILE_RE.test(fileName)) {
    return { hit: false, reason: 'unsafe_channel_filename' };
  }
  const expectedSha = String(entry.sha256 || '').toLowerCase();
  if (!SHA256_HEX_RE.test(expectedSha)) {
    return { hit: false, reason: 'invalid_manifest_sha256' };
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

  const taggedHash = extractTaggedChannelHash(expr);
  const manifestCodeHash = String(entry.codeHash || '');
  if (manifestCodeHash && taggedHash !== manifestCodeHash) {
    return { hit: false, reason: 'manifest_codehash_mismatch' };
  }
  if (expectedCodeHash && taggedHash !== String(expectedCodeHash)) {
    return { hit: false, reason: 'expected_codehash_mismatch' };
  }

  return {
    hit: true,
    id,
    file: fileName,
    expr,
    bytes: Buffer.byteLength(expr, 'utf8'),
    sha256: actualSha,
    codeHash: taggedHash,
    compiler: String(manifest.compiler || 'unknown'),
    esbuildVersion: manifest.esbuildVersion || null,
    pluginVersion: String(manifest.pluginVersion || ''),
  };
}

function verifyPrecompiledChannelSet({ rootDir = null, precompiledDir = null, expectedPluginVersion = '' } = {}) {
  const dir = resolvePrecompiledDir(rootDir, precompiledDir);
  const manifest = readPrecompiledManifest(dir);
  if (!manifest) {
    return { ok: false, reason: 'manifest_missing_or_invalid', verifiedCount: 0, totalCount: 0, failed: [] };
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
  let verifiedCount = 0;
  for (const ch of manifest.channels) {
    const id = ch && ch.id ? String(ch.id) : '';
    const res = loadVerifiedPrecompiledChannel(id, {
      precompiledDir: dir,
      expectedPluginVersion,
    });
    if (res.hit) {
      verifiedCount += 1;
    } else {
      failed.push({ id, reason: res.reason });
    }
  }

  return {
    ok: failed.length === 0 && verifiedCount === manifest.channels.length && verifiedCount > 0,
    compiler: String(manifest.compiler || 'unknown'),
    esbuildVersion: manifest.esbuildVersion || null,
    pluginVersion: String(manifest.pluginVersion || ''),
    verifiedCount,
    totalCount: manifest.channels.length,
    failed,
  };
}

module.exports = {
  DEFAULT_PRECOMPILED_REL,
  resolvePrecompiledDir,
  readPrecompiledManifest,
  loadVerifiedPrecompiledChannel,
  verifyPrecompiledChannelSet,
};
