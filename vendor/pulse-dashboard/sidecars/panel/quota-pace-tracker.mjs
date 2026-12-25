// Passive in-memory sliding-window quota burn-rate & reset-cycle tracker.
// Zero extra RPCs, zero timers, zero disk writes; strictly observes snapshots returned by GetUserStatus.
// Contract attached to each usable window:
//   { etaMs: number|null, expPct: number|null (0..100), paceTrend: 'fast'|'on_track'|'slow'|'idle', pace: 'low'|'tight'|'ok'|'idle' }
const FIVE_H_MS = 5 * 3600 * 1000;
const WEEK_MS = 7 * 24 * 3600 * 1000;
const MAX_SAMPLES = 24;
const RESET_REM_RISE = 0.01;
const RESET_TIME_JUMP_MS = 5 * 60 * 1000;
const MIN_SLOPE_SPAN_MS = 60 * 1000;
const MIN_SLOPE_DROP = 0.003;
const SHORT_WIN_MIN_MS = 10 * 60 * 1000;
const SHORT_WIN_MAX_MS = 90 * 60 * 1000;
const IDLE_LOOKBACK_MS = 30 * 60 * 1000;
const IDLE_DROP_EPS = 0.001;

const parseWinResetMs = (w) => {
  const raw = w?.resetAt ?? w?.resetTime;
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw > 1e11 ? raw : raw * 1000;
  if (typeof raw === 'string' && raw.trim()) {
    const ms = Date.parse(raw);
    return Number.isFinite(ms) ? ms : NaN;
  }
  return NaN;
};

const clamp01 = (v) => Math.max(0, Math.min(1, v));

export class QuotaPaceTracker {
  constructor() {
    this.pools = new Map();
  }

  reset() {
    this.pools.clear();
  }

  _record(poolKey, rem, resetMs, nowTs) {
    const finiteReset = Number.isFinite(resetMs) ? resetMs : null;
    let entry = this.pools.get(poolKey);
    if (!entry) {
      entry = {
        samples: [{ ts: nowTs, rem, resetMs: finiteReset }],
        cycleStartMs: nowTs,
        startRem: rem,
        hasObservedReset: false,
        lastResetMs: finiteReset,
      };
      this.pools.set(poolKey, entry);
      return entry;
    }
    const prev = entry.samples[entry.samples.length - 1];
    const remRose = prev && rem - prev.rem > RESET_REM_RISE;
    const resetJumped =
      prev &&
      finiteReset !== null &&
      prev.resetMs !== null &&
      finiteReset - prev.resetMs > RESET_TIME_JUMP_MS;
    if (!prev || remRose || resetJumped) {
      entry.samples = [{ ts: nowTs, rem, resetMs: finiteReset }];
      entry.cycleStartMs = nowTs;
      entry.startRem = rem;
      entry.hasObservedReset = Boolean(remRose || resetJumped);
      entry.lastResetMs = finiteReset;
      return entry;
    }
    if (nowTs <= prev.ts || (nowTs - prev.ts < 1000 && Math.abs(rem - prev.rem) < 1e-4)) {
      prev.ts = Math.max(prev.ts, nowTs);
      prev.rem = rem;
      if (finiteReset !== null) prev.resetMs = finiteReset;
    } else {
      entry.samples.push({ ts: nowTs, rem, resetMs: finiteReset });
      if (entry.samples.length > MAX_SAMPLES) {
        entry.samples.splice(0, entry.samples.length - MAX_SAMPLES);
      }
    }
    if (finiteReset !== null) entry.lastResetMs = finiteReset;
    return entry;
  }

  _computeWindow(accountHash, groupKey, windowKey, w, nowTs) {
    if (!w || typeof w !== 'object' || w.available === false || w.disabled === true) return w;
    const resetMs = parseWinResetMs(w);
    if (w.expired === true || (Number.isFinite(resetMs) && resetMs <= nowTs)) {
      return { ...w, etaMs: null, expPct: null, paceTrend: 'idle', pace: 'idle' };
    }
    const rawRem = w.remaining ?? w.remainingFraction;
    const numRem = typeof rawRem === 'number' || (typeof rawRem === 'string' && rawRem.trim() !== '') ? Number(rawRem) : NaN;
    if (!Number.isFinite(numRem)) return w;
    const rem = clamp01(numRem);
    const stdSpanMs = windowKey === 'weekly' ? WEEK_MS : FIVE_H_MS;
    const leftMs = Number.isFinite(resetMs) ? Math.max(0, resetMs - nowTs) : NaN;
    const poolKey = `${accountHash || 'anon'}|${groupKey || 'unknown'}|${windowKey}`;
    const entry = this._record(poolKey, rem, resetMs, nowTs);

    const untouchedFresh = rem >= 0.995 && (!Number.isFinite(leftMs) || leftMs >= stdSpanMs * 0.98);
    let expRem = null;
    if (!untouchedFresh && Number.isFinite(leftMs) && leftMs > 0) {
      if (entry.hasObservedReset && resetMs > entry.cycleStartMs) {
        const observedSpan = resetMs - entry.cycleStartMs;
        if (observedSpan > 0 && nowTs - entry.cycleStartMs >= 0) {
          expRem = clamp01(entry.startRem * (leftMs / observedSpan));
        }
      }
      if (expRem === null && leftMs < stdSpanMs) {
        expRem = clamp01(leftMs / stdSpanMs);
      }
    }
    const expPct = expRem === null ? null : +((expRem * 100).toFixed(1));
    const paceDelta = expRem === null ? null : +(rem - expRem).toFixed(4);
    const paceTrend =
      expRem === null
        ? 'idle'
        : (rem <= 0.01 && expRem > 0.02) || paceDelta <= -0.05
          ? 'fast'
          : paceDelta >= 0.05
            ? 'slow'
            : 'on_track';

    // Idle decay: if recent 30 min dropped < 0.1%, suppress burst depletion alarm back to gentle cycle pace.
    let idleBase = null;
    for (let i = entry.samples.length - 1; i >= 0; i--) {
      const s = entry.samples[i];
      if (nowTs - s.ts >= IDLE_LOOKBACK_MS) {
        idleBase = s;
        break;
      }
    }
    const isIdleDecayed = idleBase !== null && Math.max(0, idleBase.rem - rem) < IDLE_DROP_EPS;

    let etaMs = null;
    if (rem <= 0.005) {
      etaMs = 0;
    } else if (!isIdleDecayed) {
      // Active sliding burn-rate slope over recent 10~90 min (fallback >= 60s span if shorter history).
      let ref = null;
      for (const s of entry.samples) {
        const age = nowTs - s.ts;
        if (age >= SHORT_WIN_MIN_MS && age <= SHORT_WIN_MAX_MS) {
          ref = s;
          break;
        }
      }
      if (!ref) {
        for (const s of entry.samples) {
          const age = nowTs - s.ts;
          if (age >= MIN_SLOPE_SPAN_MS && age <= SHORT_WIN_MAX_MS) {
            ref = s;
            break;
          }
        }
      }
      if (ref) {
        const dt = nowTs - ref.ts;
        const drop = ref.rem - rem;
        if (dt >= MIN_SLOPE_SPAN_MS && drop >= MIN_SLOPE_DROP) {
          const est = Math.round(rem / (drop / dt));
          if (Number.isFinite(est) && est >= 0) etaMs = est;
        }
      }
      // Smooth cold-start cycle fallback (no rigid 6% cliff).
      if (etaMs === null && Number.isFinite(leftMs) && leftMs > 0) {
        const cycleSpan =
          entry.hasObservedReset && resetMs > entry.cycleStartMs ? resetMs - entry.cycleStartMs : stdSpanMs;
        const elapsedMs = entry.hasObservedReset
          ? Math.max(0, nowTs - entry.cycleStartMs)
          : Math.max(0, cycleSpan - leftMs);
        const startR = entry.hasObservedReset ? entry.startRem : 1;
        const used = Math.max(0, startR - rem);
        if (used >= 0.005 && elapsedMs >= MIN_SLOPE_SPAN_MS) {
          const denom = Math.max(elapsedMs, windowKey === 'weekly' ? 72e5 : 9e5);
          const burn = used / denom;
          const est = burn > 0 ? Math.round(rem / burn) : Infinity;
          if (Number.isFinite(est) && est >= 0) etaMs = est;
        }
      }
    }

    const depletingEarly =
      rem <= 0.01 ||
      (!isIdleDecayed && etaMs !== null && Number.isFinite(leftMs) && leftMs > 0 && etaMs < leftMs * 0.95);
    let pace = 'ok';
    if (untouchedFresh) {
      pace = 'idle';
    } else if (rem <= 0.15 || (depletingEarly && etaMs !== null && Number.isFinite(leftMs) && etaMs <= Math.min(leftMs * 0.5, 3600_000))) {
      pace = 'low';
    } else if (rem <= 0.35 || depletingEarly || (!isIdleDecayed && paceTrend === 'fast' && rem < 0.85)) {
      pace = 'tight';
    }

    return { ...w, etaMs, expPct, paceTrend, pace };
  }

  annotate(accountHash, groups, nowTs = Date.now()) {
    if (!Array.isArray(groups)) return groups;
    return groups.map((g) => {
      if (!g || typeof g !== 'object' || !g.windows || typeof g.windows !== 'object') return g;
      const gKey = String(g.id || g.groupId || g.name || 'default');
      const nextWin = { ...g.windows };
      for (const wk of ['5h', 'weekly']) {
        if (nextWin[wk]) {
          nextWin[wk] = this._computeWindow(accountHash, gKey, wk, nextWin[wk], nowTs);
        }
      }
      return { ...g, windows: nextWin };
    });
  }
}
