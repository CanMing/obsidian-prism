// Safe cold-start brain/ subagent fallback detector & Windows transient handle retry helper
import fs from 'node:fs';
import path from 'node:path';

const GUID_RE = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const SUBAGENT_MARKER_FILE_RE = /^(?:subagent|swarm[-_]worker)(?:[-_.]|$)/i;
const BRAIN_FALLBACK_ALLOWED_TOP_ENTRIES = new Set(['.system_generated', '.tempmediastorage', 'scratch']);
const BRAIN_TRANSCRIPT_PROBE_BYTES = 4096;
const WIN_LOCK_RETRY_CODES = new Set(['EBUSY', 'EPERM', 'EACCES']);

export function runWithWinLockRetrySync(fn, { retries = 3, baseDelayMs = 80, sleepFn = null } = {}) {
  const maxRetries = Math.max(0, Number.isInteger(retries) ? retries : 3);
  const baseMs = Math.max(1, Number(baseDelayMs) || 80);
  const wait = typeof sleepFn === 'function' ? sleepFn : (ms) => {
    try {
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, Math.max(1, ms));
    } catch {
      const end = Date.now() + Math.max(1, ms);
      while (Date.now() < end) {}
    }
  };
  let lastErr = null;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return fn();
    } catch (err) {
      lastErr = err;
      if (!WIN_LOCK_RETRY_CODES.has(err?.code) || attempt >= maxRetries) throw err;
      wait(baseMs * Math.pow(2, attempt));
    }
  }
  throw lastErr;
}

function readTranscriptHeadSafeSync(filePath, fsImpl = fs) {
  let fd = null;
  try {
    const st = fsImpl.lstatSync(filePath);
    if (!st || st.isSymbolicLink() || !st.isFile() || st.size === 0) return { text: '', mtimeMs: st?.mtimeMs || 0 };
    const toRead = Math.min(BRAIN_TRANSCRIPT_PROBE_BYTES, st.size);
    const buf = Buffer.alloc(toRead);
    fd = fsImpl.openSync(filePath, 'r');
    const bytesRead = fsImpl.readSync(fd, buf, 0, toRead, 0);
    return { text: buf.subarray(0, bytesRead).toString('utf8'), mtimeMs: st.mtimeMs || 0 };
  } catch {
    return { text: '', mtimeMs: 0 };
  } finally {
    if (fd !== null) {
      try { fsImpl.closeSync(fd); } catch {}
    }
  }
}

export function detectConservativeBrainSubagentsSync({
  brainDir,
  items = [],
  now = Date.now(),
  minAgeMs = 2 * 3600000,
  fsImpl = fs,
  platform = process.platform,
  statRootFn = null,
} = {}) {
  const detected = {};
  if (!brainDir || !Array.isArray(items) || items.length === 0) return detected;
  const resolvedBrain = path.resolve(brainDir);
  let rootStat = null;
  try {
    rootStat = typeof statRootFn === 'function'
      ? statRootFn(resolvedBrain, { fsImpl, platform })
      : fsImpl.lstatSync(resolvedBrain);
  } catch {
    return detected;
  }
  if (!rootStat || rootStat.isSymbolicLink() || !rootStat.isDirectory()) return detected;
  const thresholdMs = Math.max(0, Number(minAgeMs) || 0);

  for (const item of items) {
    const id = String(typeof item === 'string' ? item : item?.id || '').trim().toLowerCase();
    if (!GUID_RE.test(id)) continue;
    const convBrainDir = path.join(resolvedBrain, id);
    let convStat;
    try {
      convStat = fsImpl.lstatSync(convBrainDir);
    } catch {
      continue;
    }
    if (!convStat || convStat.isSymbolicLink() || !convStat.isDirectory()) continue;

    let topEntries;
    try {
      topEntries = fsImpl.readdirSync(convBrainDir, { withFileTypes: true });
    } catch {
      continue;
    }
    let hasSysGen = false;
    let hasMainTopEntry = false;
    for (const ent of topEntries) {
      const lower = String(ent?.name || '').toLowerCase();
      if (!lower) continue;
      if (lower === '.system_generated') {
        hasSysGen = !ent.isSymbolicLink() && ent.isDirectory();
        continue;
      }
      if (!BRAIN_FALLBACK_ALLOWED_TOP_ENTRIES.has(lower)) {
        hasMainTopEntry = true;
        break;
      }
    }
    if (!hasSysGen || hasMainTopEntry) continue;

    const sysGenDir = path.join(convBrainDir, '.system_generated');
    let sysGenStat;
    try {
      sysGenStat = fsImpl.lstatSync(sysGenDir);
    } catch {
      continue;
    }
    if (!sysGenStat || sysGenStat.isSymbolicLink() || !sysGenStat.isDirectory()) continue;

    let hasSubagentMarker = false;
    let hasMainMarker = false;
    let latestMtimeMs = Math.max(Number(item?.activityMs) || 0, convStat.mtimeMs || 0, sysGenStat.mtimeMs || 0);

    try {
      const sysEntries = fsImpl.readdirSync(sysGenDir, { withFileTypes: true }).slice(0, 64);
      for (const sent of sysEntries) {
        if (sent.isSymbolicLink()) continue;
        if (sent.isFile() && SUBAGENT_MARKER_FILE_RE.test(String(sent.name || ''))) {
          hasSubagentMarker = true;
        }
      }
    } catch {
      continue;
    }

    const transcriptPath = path.join(sysGenDir, 'logs', 'transcript.jsonl');
    const head = readTranscriptHeadSafeSync(transcriptPath, fsImpl);
    if (head.mtimeMs > latestMtimeMs) latestMtimeMs = head.mtimeMs;
    if (head.text) {
      if (/<USER_REQUEST>/i.test(head.text)) {
        hasMainMarker = true;
      } else if (
        /<swarm_worker>/i.test(head.text) ||
        /<subagent[\s>]/i.test(head.text) ||
        /"(?:isSubagent|subagent)"\s*:\s*true/i.test(head.text) ||
        /"(?:parentConversationId|parentCascadeId)"\s*:\s*"[a-f0-9-]{8,}"/i.test(head.text)
      ) {
        hasSubagentMarker = true;
      }
    }

    if (hasMainMarker || !hasSubagentMarker) continue;
    if (latestMtimeMs <= 0 || now - latestMtimeMs < thresholdMs) continue;

    detected[id] = {
      subagent: true,
      source: 'brain-fallback',
      status: '',
      stepCount: 0,
      title: '',
      lastModifiedMs: latestMtimeMs,
    };
  }
  return detected;
}
