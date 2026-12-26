// Ch26 Cross-Theme Conversation Special State Bridge (SSOT, zero RPC, zero polling)
(function (root, factory) {
  const api = factory();
  if (root) root.__agPrismConvStateBridgeFactory = api;
  if (typeof window !== 'undefined' && window && window !== root) window.__agPrismConvStateBridgeFactory = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this, function () {
  'use strict';

  const GLOBAL_KEY = '__agPrismConvStateBridge';
  const STYLE_ID = 'ag-prism-conv-state-css';
  const CACHE_KEY = 'ag-prism:conv-state-cache.v1';
  const CACHE_CAP = 96;
  const EVENT_CHANGE = 'ag-prism:conv-state-change';
  const ATTR_STATE = 'data-ag-conv-state';
  const ATTR_WAITING_KIND = 'data-ag-conv-waiting-kind';
  const ATTR_SUPPRESSED = 'data-ag-cs-conv-suppressed';
  const BADGE_CLASS = 'ag-cs-conv-state-badge';

  const byTestId = (id) => `[data-testid="${id}"]`;
  const SEL_CONV_VIEW = byTestId('conversation-view');
  const SEL_SIDEBAR_ROW = byTestId('conversation-row-sidebar');
  const SEL_SYNC_ROWS = `${SEL_SIDEBAR_ROW}[data-cascade-id],.ag-prism-part-conv-row[data-cascade-id]`;
  const SEL_TAKEOVER_CARD = byTestId('interaction-takeover-card');
  const SEL_PERMISSION_CARD = `${byTestId('inline-permission-card')},${byTestId('computer-permissions-card')}`;
  const SEL_QUESTION_ICON = byTestId('ask-question-header-icon');
  const SEL_QUESTION_READONLY = byTestId('ask-question-entry-readonly');
  const SEL_NATIVE_ATTENTION = `${byTestId('attention-dot')},${byTestId('attention-count')}`;
  const WATCH_TESTIDS = new Set([
    'conversation-view', 'conversation-row-sidebar', 'interaction-takeover-card',
    'inline-permission-card', 'computer-permissions-card', 'ask-question-header-icon',
    'attention-dot', 'attention-count', 'status-unread-dot',
  ]);
  const WATCH_SELECTOR = `${SEL_CONV_VIEW},${SEL_SIDEBAR_ROW},${SEL_TAKEOVER_CARD},${SEL_PERMISSION_CARD},${SEL_QUESTION_ICON},${SEL_NATIVE_ATTENTION},${byTestId('status-unread-dot')}`;
  const PROBE_COOLDOWN_MS = 3000;
  const OPEN_VIEW_TTL_MS = 200;

  const BRIDGE_CSS = [
    `[${ATTR_SUPPRESSED}="1"]{display:none!important}`,
    `.${BADGE_CLASS}{--ag-cs-conv-amber:#F59E0B;--ag-cs-conv-err:#F28B82;--ag-cs-conv-qfg:#111827;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;pointer-events:none;font:700 9.5px/1 var(--font-sans,inherit)}`,
    `html[data-ag-cs-theme="light"] .${BADGE_CLASS},html>body:is(.theme-light,.light-theme,.light) .${BADGE_CLASS}{--ag-cs-conv-amber:#D97706;--ag-cs-conv-err:#DC2626;--ag-cs-conv-qfg:#FFF}`,
    `.${BADGE_CLASS}[data-state="approval"]{width:7px;height:7px;border-radius:999px;background:var(--ag-cs-conv-amber);box-shadow:0 0 0 2px color-mix(in srgb,var(--ag-cs-conv-amber) 24%,transparent);animation:ag-cs-conv-pulse 1.8s ease-in-out infinite}`,
    `.${BADGE_CLASS}[data-state="takeover"]{width:8px;height:8px;border-radius:999px;border:1.8px solid var(--ag-cs-conv-amber);box-shadow:0 0 0 2px color-mix(in srgb,var(--ag-cs-conv-amber) 18%,transparent);animation:ag-cs-conv-pulse 1.8s ease-in-out infinite}`,
    `.${BADGE_CLASS}[data-state="question"]{min-width:14px;height:14px;padding:0 3px;border-radius:999px;color:var(--ag-cs-conv-qfg);background:var(--ag-cs-conv-amber);box-shadow:0 0 0 1.5px color-mix(in srgb,var(--ag-cs-conv-amber) 28%,transparent)}`,
    `.${BADGE_CLASS}[data-state="error"]{width:7px;height:7px;border-radius:999px;background:var(--ag-cs-conv-err);box-shadow:0 0 0 2px color-mix(in srgb,var(--ag-cs-conv-err) 24%,transparent)}`,
    `@keyframes ag-cs-conv-pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.55;transform:scale(.88)}}`,
    `html[data-ag-cs-motion="off"] .${BADGE_CLASS}{animation:none!important}`,
    `@media (prefers-reduced-motion:reduce){.${BADGE_CLASS}{animation:none!important}}`,
  ].join('\n');

  const safeCall = (fn) => { try { return fn(); } catch { return undefined; } };
  const isFn = (v) => typeof v === 'function';
  const isObj = (v) => Boolean(v && typeof v === 'object');
  const isArr = Array.isArray;
  const toNum = (v) => (typeof v === 'bigint' ? Number(v) : Number(v) || 0);
  const getAttr = (node, key) => (isFn(node?.getAttribute) ? node.getAttribute(key) : null);
  const setAttr = (node, key, val) => { if (isFn(node?.setAttribute) && getAttr(node, key) !== val) safeCall(() => node.setAttribute(key, val)); };
  const removeAttr = (node, key) => { if (isFn(node?.removeAttribute) && getAttr(node, key) !== null) safeCall(() => node.removeAttribute(key)); };
  const queryOne = (node, sel) => safeCall(() => node?.querySelector?.(sel)) || null;
  const queryAll = (node, sel) => { const list = safeCall(() => node?.querySelectorAll?.(sel)); return list ? Array.from(list) : []; };

  // Calibrated Antigravity 2.43.1 Protobuf enum maps (CascadeRunStatus=3 CANCELING is NEVER waiting or error)
  const RUN_STATUS_MAP = { IDLE: 1, RUNNING: 2, CANCELING: 3, CANCELLING: 3, BUSY: 4 };
  const STEP_STATUS_MAP = {
    PENDING: 1, RUNNING: 2, DONE: 3, INVALID: 4, CLEARED: 5, CANCELED: 6, CANCELLED: 6,
    ERROR: 7, GENERATING: 8, WAITING: 9, QUEUED: 11, INTERRUPTED: 12,
  };
  const TERM_REASON_MAP = { ERROR: 1, USER_CANCELED: 2, USER_CANCELLED: 2, MAX_INVOCATIONS: 3, NO_TOOL_CALL: 4 };
  const normalizeEnum = (val, prefixRe, map) => (typeof val === 'number' ? val : map[String(val || '').trim().toUpperCase().replace(prefixRe, '')] || 0);
  const normRunStatus = (val) => normalizeEnum(val, /^CASCADE_RUN_STATUS_/, RUN_STATUS_MAP);
  const normStepStatus = (val) => normalizeEnum(val, /^CORTEX_STEP_STATUS_/, STEP_STATUS_MAP);
  const normTermReason = (val) => normalizeEnum(val, /^EXECUTOR_TERMINATION_REASON_/, TERM_REASON_MAP);

  const QUESTION_TOOL_RE = /^(?:ask_question|ask_user_question|request_user_input)$/i;
  const TAKEOVER_CASE_RE = /^(?:openbrowserurl|executebrowserjavascript|capturebrowserscreenshot|clickbrowserpixel|browseraction|openbrowsersetup|confirmbrowsersetup)$/;
  const APPROVAL_CASE_RE = /^(?:permission|filepermission|approvalinteraction|elicitation|mcp|deploy|runcommand|runextensioncode|sendcommandinput|readurlcontent)$/;

  const buildResult = (cascadeId, state, waitingKind = '', toolName = '') => ({
    cascadeId, state, waiting: Boolean(waitingKind), waitingKind,
    running: state === 'running', task: state === 'task', error: state === 'error', unread: state === 'unread', toolName,
  });

  function classifyInteraction(step) {
    if (!isObj(step)) return { waitingKind: 'approval', toolName: '' };
    const inter = step.requestedInteraction?.interaction || step.interaction || step.requestedInteraction || step;
    const rawCase = String(inter?.case || step.interactionCase || step.kind || step.case || '').trim();
    const normCase = rawCase.replace(/^requested_?interaction_?/i, '').replace(/_/g, '').toLowerCase();
    const toolName = String(step.toolName || step.tool?.name || step.requestedInteraction?.toolName || step.plannerResponse?.toolCalls?.[0]?.name || step.name || '').trim();
    const resource = inter?.value?.resource || step.permission?.resource || step.resource || null;
    if (normCase === 'askquestion' || QUESTION_TOOL_RE.test(toolName)) return { waitingKind: 'question', toolName: toolName || rawCase };
    if (TAKEOVER_CASE_RE.test(normCase)) return { waitingKind: 'takeover', toolName: toolName || rawCase };
    if (normCase === 'permission' && String(resource?.action || '').toLowerCase() === 'custom' && /^computer_confirm:/i.test(String(resource?.target || ''))) {
      return { waitingKind: 'takeover', toolName: toolName || 'computer_confirm' };
    }
    if (APPROVAL_CASE_RE.test(normCase)) return { waitingKind: 'approval', toolName: toolName || rawCase };
    if (/takeover|browser_action|open_browser|computer_confirm/i.test(toolName)) return { waitingKind: 'takeover', toolName };
    return { waitingKind: 'approval', toolName: toolName || rawCase };
  }

  function toTimestampKey(val) {
    if (val == null || val === '') return '';
    if (typeof val === 'bigint' || (typeof val === 'number' && Number.isFinite(val))) return String(val);
    if (typeof val === 'string') return val.trim();
    if (isObj(val) && (val.seconds !== undefined || val.nanos !== undefined)) return `${toNum(val.seconds)}:${toNum(val.nanos)}`;
    return '';
  }

  function toTimestampMs(val) {
    if (val == null || val === '') return 0;
    if (typeof val === 'bigint' || (typeof val === 'number' && Number.isFinite(val))) {
      const num = toNum(val);
      return num > 1e11 ? num : num * 1000;
    }
    if (typeof val === 'string') {
      if (/^\d+:\d+$/.test(val)) {
        const [sec, nano] = val.split(':');
        return toNum(sec) * 1000 + Math.floor(toNum(nano) / 1e6);
      }
      const parsed = Date.parse(val);
      return Number.isFinite(parsed) ? parsed : 0;
    }
    if (isObj(val) && (val.seconds !== undefined || val.nanos !== undefined)) {
      return toNum(val.seconds) * 1000 + Math.floor(toNum(val.nanos) / 1e6);
    }
    return 0;
  }

  const hasIdInCollection = (col, id) => Boolean(col && id && (isFn(col.has) ? col.has(id) : isArr(col) ? col.includes(id) : isObj(col) && col[id]));
  const unwrapSummary = (raw) => (raw?.summary && isObj(raw.summary) ? raw.summary : (isObj(raw) ? raw : null));

  function inspectStepList(steps) {
    if (!isArr(steps) || !steps.length) return null;
    let sawActive = false;
    let tailError = null;
    for (let i = steps.length - 1; i >= 0; i--) {
      const step = steps[i];
      if (!isObj(step)) continue;
      const typeStr = String(step.type || step.step?.case || step.case || '').toUpperCase();
      if (step.userInput || typeStr === 'USER_INPUT' || typeStr === 'CORTEX_STEP_TYPE_USER_INPUT' || typeStr === 'USERINPUT') break;
      const status = normStepStatus(step.status);
      if (status === 9) {
        const cls = classifyInteraction(step);
        return mkLive(cls.waitingKind, cls.waitingKind, false, cls.toolName);
      }
      if (status === 2 || status === 8 || status === 1 || status === 11) sawActive = true;
      else if (status === 7 && !sawActive && !tailError) {
        tailError = mkLive('error', '', true, String(step.toolName || step.name || ''));
      }
    }
    return tailError || mkLive('');
  }

  function findFiber(el, prefix = '__reactFiber$') {
    if (!isObj(el)) return null;
    for (const key of Object.keys(el)) if (key.startsWith(prefix)) return el[key];
    return null;
  }

  function pickStepsFromObject(obj) {
    if (!isObj(obj)) return null;
    if (isArr(obj.steps) && obj.steps.length && isObj(obj.steps[0])) return obj.steps;
    if (isArr(obj.trajectory?.steps) && obj.trajectory.steps.length) return obj.trajectory.steps;
    if (isArr(obj.turns) && obj.turns.length) {
      const flat = [];
      for (const turn of obj.turns) if (isArr(turn?.steps)) for (const step of turn.steps) flat.push(step);
      if (flat.length) return flat;
    }
    return null;
  }

  function extractStepsFromViewFiber(viewEl) {
    const start = findFiber(viewEl);
    if (!start) return null;
    for (let fiber = start, depth = 0; fiber && depth < 36; fiber = fiber.return, depth++) {
      const hit = pickStepsFromObject(fiber.memoizedProps) || pickStepsFromObject(fiber.memoizedProps?.value);
      if (hit) return hit;
    }
    const seen = new Set();
    const queue = [start];
    for (let i = 0; i < queue.length && i < 320; i++) {
      const fiber = queue[i];
      if (!isObj(fiber) || seen.has(fiber)) continue;
      seen.add(fiber);
      const hit = pickStepsFromObject(fiber.memoizedProps) || pickStepsFromObject(fiber.memoizedProps?.value);
      if (hit) return hit;
      for (let hook = fiber.memoizedState, hi = 0; hook && hi < 18; hook = hook.next, hi++) {
        const ms = hook.memoizedState;
        const hookHit = pickStepsFromObject(ms) || (isArr(ms) && ms.length && isObj(ms[0]) && ('status' in ms[0] || 'requestedInteraction' in ms[0]) ? ms : null);
        if (hookHit) return hookHit;
      }
      if (fiber.child) queue.push(fiber.child);
      if (fiber !== start && fiber.sibling) queue.push(fiber.sibling);
    }
    return null;
  }

  const mkLive = (state, waitingKind = '', error = false, toolName = '', verifiedClear = false) => ({
    state, waiting: Boolean(waitingKind), waitingKind, error, toolName, ...(verifiedClear ? { verifiedClear: true } : null),
  });

  function inspectViewDomCards(convView) {
    if (!convView) return null;
    if (queryOne(convView, SEL_TAKEOVER_CARD)) return mkLive('takeover', 'takeover', false, 'takeover-card');
    if (queryOne(convView, SEL_PERMISSION_CARD)) return mkLive('approval', 'approval', false, 'permission-card');
    for (const icon of queryAll(convView, SEL_QUESTION_ICON)) {
      if (!icon.closest?.(SEL_QUESTION_READONLY)) return mkLive('question', 'question', false, 'ask-question-card');
    }
    return null;
  }

  // Only truly visually hidden or external-theme-replaced nodes are skipped; decorative aria-hidden="true" passes through.
  function isNodeHidden(node, stopEl) {
    for (let cur = node; cur && cur !== stopEl; cur = cur.parentElement || cur.parentNode) {
      if (cur.nodeType !== 1) break;
      if (cur.hidden === true || cur.hasAttribute?.('hidden') || getAttr(cur, 'data-ag-br-status-replaced') === '1') return true;
      const st = cur.style;
      if (st && (st.visibility === 'hidden' || st.getPropertyValue?.('visibility') === 'hidden' || st.display === 'none' || st.getPropertyValue?.('display') === 'none')) return true;
    }
    return false;
  }

  function inspectNativeRowDom(rowEl) {
    if (!rowEl || getAttr(rowEl, 'data-testid') !== 'conversation-row-sidebar') return null;
    const slot = queryOne(rowEl, '.agy-row-status');
    if (!slot) return null;
    const isOwnBadge = (node) => Boolean(node?.closest?.('[data-ag-cs-conv-badge="1"]') || node?.closest?.(`.${BADGE_CLASS}`));
    const firstVis = (sel) => queryAll(slot, sel).find((node) => !isOwnBadge(node) && !isNodeHidden(node, slot)) || null;
    if (firstVis(`${byTestId('status-unread-dot')}[data-tone="error"],[data-tone="error"]`)) return mkLive('error', '', true);
    if (firstVis(`${SEL_NATIVE_ATTENTION},${byTestId('status-unread-dot')}[data-tone="amber"]`)) {
      const qHit = firstVis('[data-status="question"],[aria-label*="question" i],[title*="question" i],[aria-label*="回复"],[aria-label*="提问"],svg[class*="help" i],svg[data-lucide*="help" i]');
      const kind = qHit ? 'question' : 'approval';
      return mkLive(kind, kind);
    }
    for (const node of queryAll(slot, '[data-status],[data-agent-state],[aria-label],[title],svg')) {
      if (isOwnBadge(node) || isNodeHidden(node, slot)) continue;
      const label = `${getAttr(node, 'aria-label') || ''} ${getAttr(node, 'title') || ''} ${getAttr(node, 'data-status') || ''} ${getAttr(node, 'data-agent-state') || ''} ${getAttr(node, 'data-lucide') || ''}`.toLowerCase();
      if (/question|ask|circle-help|help-circle|回复|提问/.test(label)) return mkLive('question', 'question');
      if (/takeover|browser-confirm|接管/.test(label)) return mkLive('takeover', 'takeover');
      if (/approval|permission|waiting|lock|shield|terminal|bell|批准|等待/.test(label)) return mkLive('approval', 'approval');
    }
    return null;
  }

  function isExtTheme(doc) {
    const themeId = String(getAttr(doc?.documentElement, 'data-ag-theme-id') || '').trim().toLowerCase();
    return Boolean(themeId && themeId !== 'classic');
  }

  function isLiveAgentIdle(agentMgr, cid) {
    if (!cid || !isFn(agentMgr?.peek)) return false;
    const state = safeCall(() => agentMgr.peek(cid)?.getState?.()) || safeCall(() => agentMgr.peek(cid));
    if (!isObj(state)) return false;
    const runStatus = normRunStatus(state.status);
    if (runStatus === 2 || runStatus === 4 || state.hasRunningSubagents || state.hasActiveChildren) return false;
    return runStatus === 1 || state.fullyIdle === true;
  }

  function mountConvStateBridge(opts = {}) {
    const root = opts.root || (typeof window !== 'undefined' ? window : globalThis);
    const doc = opts.doc || root?.document;
    if (!root || !doc) return null;
    if (isFn(root[GLOBAL_KEY]?.destroy)) safeCall(() => root[GLOBAL_KEY].destroy());

    let store = opts.hostStore || null, agentMgr = opts.hostAgentMgr || null, destroyed = false;
    let storeUnsub = null, domBusUnsub = null, fallbackMo = null, scanTimer = 0;
    let lastProbeAt = 0, probeCount = 0, lastOpenRefreshAt = 0, lastOpenViewsKey = '', lastOpenViewNodes = [];
    let fiberWalkCount = 0, cachedPoolRefs = null, cachedPoolSteps = null, poolScanCount = 0;
    const listeners = new Set(), cache = new Map(), lastSigByCid = new Map(), liveViewByCid = new Map(), clearedWaitByCid = new Map(), sawWaitingCids = new Set();

    const putCapped = (col, key, val) => {
      if (!key) return;
      col.delete(key);
      if (col instanceof Set) col.add(key); else col.set(key, val);
      while (col.size > CACHE_CAP) col.delete(col.keys().next().value);
    };

    safeCall(() => {
      const saved = JSON.parse(root.sessionStorage?.getItem?.(CACHE_KEY) || 'null');
      if (!isArr(saved)) return;
      for (const item of saved.slice(-CACHE_CAP)) {
        if (isObj(item) && typeof item.cid === 'string' && item.cid && /^(?:approval|question|takeover|error)$/.test(item.state || '')) {
          cache.set(item.cid, {
            state: item.state, waitingKind: item.waitingKind || '', toolName: item.toolName || '',
            modKey: String(item.modKey || ''), userKey: String(item.userKey || ''),
            observedAt: toNum(item.observedAt), obsStatus: toNum(item.obsStatus),
          });
        }
      }
    });

    const persistCache = () => safeCall(() => {
      if (!isFn(root.sessionStorage?.setItem)) return;
      const rows = [];
      cache.forEach((val, cid) => rows.push({ cid, ...val }));
      root.sessionStorage.setItem(CACHE_KEY, JSON.stringify(rows.slice(-CACHE_CAP)));
    });

    const writeCache = (cid, entry) => {
      const prev = cache.get(cid);
      if (prev && prev.state === entry.state && prev.waitingKind === entry.waitingKind && prev.modKey === entry.modKey && prev.userKey === entry.userKey && prev.obsStatus === entry.obsStatus) return;
      putCapped(cache, cid, entry);
      persistCache();
    };

    const deleteCache = (cid) => { if (cache.delete(cid)) persistCache(); };

    function probeHost() {
      if (!store || !agentMgr) {
        const now = Date.now();
        if (lastProbeAt === 0 || now - lastProbeAt >= PROBE_COOLDOWN_MS) {
          lastProbeAt = now;
          probeCount += 1;
          const rootEl = doc.getElementById?.('root') || doc.body?.firstElementChild;
          const rootFiber = findFiber(rootEl, '__reactContainer$') || findFiber(rootEl);
          const start = rootFiber?.current || rootFiber?.stateNode?.current || rootFiber;
          if (start) {
            const seen = new Set();
            const queue = [start];
            for (let i = 0; i < queue.length && i < 6000; i++) {
              const fiber = queue[i];
              if (!isObj(fiber) || seen.has(fiber)) continue;
              seen.add(fiber);
              const ctxVal = fiber.memoizedProps?.value;
              if (!store && isFn(ctxVal?.store?.getState)) store = ctxVal.store;
              if (!agentMgr && isFn(ctxVal?.peek)) agentMgr = ctxVal;
              if (!agentMgr && isFn(ctxVal?.agentManager?.peek)) agentMgr = ctxVal.agentManager;
              if (store && agentMgr) break;
              if (fiber.child) queue.push(fiber.child);
              if (fiber.sibling) queue.push(fiber.sibling);
            }
          }
        }
      }
      if (store && !storeUnsub && isFn(store.subscribe)) {
        storeUnsub = safeCall(() => store.subscribe(() => scheduleScan())) || null;
      }
    }

    function readRedux() {
      probeHost();
      const state = safeCall(() => store?.getState?.()) || {};
      const ts = state.trajectorySummaries || {};
      return {
        state,
        summaries: ts.summaries || state.cascadeTrajectorySummaries || state.conversation?.summaries || {},
        indexes: ts.indexes || {},
        capErrors: state.remoteCapacityErrors?.byConversation || {},
      };
    }

    function readViewCascadeId(convView, reduxState) {
      const attrId = getAttr(convView, 'data-cascade-id');
      if (attrId && attrId !== 'conversation') return attrId;
      for (let fiber = findFiber(convView), depth = 0; fiber && depth < 36; fiber = fiber.return, depth++) {
        const props = fiber.memoizedProps || fiber.pendingProps;
        const id = props?.cascadeId || props?.conversationId;
        if (typeof id === 'string' && id.trim()) return id.trim();
      }
      const match = String(root.location?.pathname || '').match(/\/c\/([^/?#]+)/);
      if (match && match[1]) return safeCall(() => decodeURIComponent(match[1])) || match[1];
      const convo = reduxState?.conversation?.convoState;
      return String(convo?.cascadeId || convo?.conversationId || '').trim();
    }

    function getReduxStepsIndex(reduxState) {
      if (!reduxState) return null;
      const p0 = reduxState.turnsApi?.queries || null;
      const p1 = reduxState.runningItemsApi?.queries || null;
      const p2 = reduxState.inlineCards?.byConversation || null;
      const p3 = reduxState.inlineCards || null;
      if (!p0 && !p1 && !p2 && !p3) return null;
      if (cachedPoolRefs && cachedPoolRefs[0] === p0 && cachedPoolRefs[1] === p1 && cachedPoolRefs[2] === p2 && cachedPoolRefs[3] === p3) {
        return cachedPoolSteps;
      }
      cachedPoolRefs = [p0, p1, p2, p3];
      poolScanCount += 1;
      const idx = new Map();
      for (const pool of cachedPoolRefs) {
        if (!isObj(pool)) continue;
        for (const [key, val] of Object.entries(pool)) {
          const data = val?.data || val;
          const picked = pickStepsFromObject(data)
            || (isArr(data?.items) && data.items.length && isObj(data.items[0]) && ('status' in data.items[0] || 'requestedInteraction' in data.items[0]) ? data.items : null)
            || (isArr(data) && data.length && isObj(data[0]) && ('status' in data[0] || 'requestedInteraction' in data[0]) ? data : null);
          if (!picked) continue;
          const directId = data?.cascadeId || data?.conversationId || val?.originalArgs?.cascadeId || val?.originalArgs?.conversationId || (typeof val?.originalArgs === 'string' ? val.originalArgs : '');
          if (directId && !idx.has(directId)) idx.set(directId, picked);
          if (!idx.has(key)) idx.set(key, picked);
          const cidM = key.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
          if (cidM && !idx.has(cidM[0])) idx.set(cidM[0], picked);
        }
      }
      cachedPoolSteps = idx;
      return idx;
    }

    function readReduxSteps(reduxState, cid) {
      if (!reduxState || !cid) return null;
      const idx = getReduxStepsIndex(reduxState);
      if (!idx || !idx.size) return null;
      if (idx.has(cid)) return idx.get(cid);
      for (const [key, steps] of idx) if (key.includes(cid)) return steps;
      return null;
    }

    function refreshOpenViews(rx, force = false) {
      const views = queryAll(doc, SEL_CONV_VIEW);
      const now = Date.now();
      const viewPairs = [];
      let viewsKey = '';
      for (const convView of views) {
        const cid = readViewCascadeId(convView, rx.state);
        if (!cid) continue;
        viewPairs.push([convView, cid]);
        viewsKey += `${cid}|`;
      }
      if (
        !force &&
        viewsKey === lastOpenViewsKey &&
        views.length === lastOpenViewNodes.length &&
        views.every((v, idx) => v === lastOpenViewNodes[idx]) &&
        now - lastOpenRefreshAt < OPEN_VIEW_TTL_MS
      ) {
        return;
      }
      lastOpenViewsKey = viewsKey;
      lastOpenViewNodes = views;
      lastOpenRefreshAt = now;
      liveViewByCid.clear();
      for (const [convView, cid] of viewPairs) {
        fiberWalkCount += 1;
        const summary = unwrapSummary(rx.summaries[cid]);
        const steps = extractStepsFromViewFiber(convView) || readReduxSteps(rx.state, cid);
        const stepResult = steps ? inspectStepList(steps) : null;
        const cardResult = inspectViewDomCards(convView);
        const prevCached = cache.get(cid);
        const hasMountedContent = Boolean(queryOne(convView, '[data-step-index],[data-testid="user-message"],[data-testid="planner-response-text"]'));
        const verifiedClear = Boolean(stepResult !== null || (hasMountedContent && !cardResult && !stepResult?.waiting) || (prevCached && /-card$/.test(prevCached.toolName || '') && !cardResult));
        const live = stepResult?.waiting
          ? stepResult
          : cardResult?.waiting
            ? cardResult
            : (stepResult?.error || rx.capErrors?.[cid])
              ? (stepResult?.error ? stepResult : mkLive('error', '', true))
              : mkLive('', '', false, '', verifiedClear);
        const modKey = toTimestampKey(summary?.lastModifiedTime || summary?.updatedAt);
        const userKey = toTimestampKey(summary?.lastUserInputTime);
        liveViewByCid.set(cid, live);
        if (live.waiting || live.error) {
          if (live.waiting) { clearedWaitByCid.delete(cid); putCapped(sawWaitingCids, cid); }
          writeCache(cid, {
            state: live.state, waitingKind: live.waitingKind || '', toolName: live.toolName || '',
            modKey, userKey, observedAt: now, obsStatus: normRunStatus(summary?.status),
          });
        } else if (live.verifiedClear) {
          const hadWaiting = Boolean(prevCached?.waitingKind || sawWaitingCids.has(cid));
          deleteCache(cid);
          sawWaitingCids.delete(cid);
          if (hadWaiting && !readSummaryWait(summary, cid, rx.indexes)) putCapped(clearedWaitByCid, cid, `${modKey}|${userKey}`);
        }
      }
    }

    function readSummaryWait(summary, cid, indexes) {
      if (isArr(summary?.waitingSteps) && summary.waitingSteps.length) {
        let best = null;
        for (const ws of summary.waitingSteps) {
          const cls = classifyInteraction(ws);
          if (cls.waitingKind === 'takeover') return cls;
          if (cls.waitingKind === 'question' || !best) best = cls;
        }
        return best;
      }
      if ((typeof summary?.waitingSteps === 'number' || typeof summary?.waitingSteps === 'bigint' ? toNum(summary.waitingSteps) > 0 : false) || hasIdInCollection(indexes?.hasWaitingSteps, cid) || toNum(summary?.openCardCount) > 0) {
        return { waitingKind: 'approval', toolName: '' };
      }
      return null;
    }

    function bubbleSubagents(cid, summaries, indexes) {
      const byParent = indexes?.byParent;
      if (!isObj(byParent) && !isFn(byParent?.get)) return { waitingKind: '', hasRunning: false };
      const visited = new Set([cid]);
      const queue = [cid];
      let waitingKind = '';
      let hasRunning = false;
      for (let i = 0; i < queue.length && i < 64; i++) {
        const children = isFn(byParent.get) ? byParent.get(queue[i]) : byParent[queue[i]];
        if (!children) continue;
        const list = isFn(children.forEach) ? Array.from(children) : isArr(children) ? children : [];
        for (const childId of list) {
          if (!childId || visited.has(childId)) continue;
          visited.add(childId);
          queue.push(childId);
          const childSum = unwrapSummary(summaries[childId]);
          if (!childSum || childSum.killed) continue;
          const childWait = readSummaryWait(childSum, childId, indexes) || (cache.get(childId)?.waitingKind ? { waitingKind: cache.get(childId).waitingKind } : null);
          if (childWait && (!waitingKind || childWait.waitingKind === 'takeover' || (childWait.waitingKind === 'question' && waitingKind === 'approval'))) {
            waitingKind = childWait.waitingKind;
          }
          const childRun = normRunStatus(childSum.status);
          if (childRun === 2 || childRun === 4 || childSum.notFullyIdle) hasRunning = true;
        }
      }
      return { waitingKind, hasRunning };
    }

    function resolve(cid, summaryOpt, rowOpt, reduxOpt) {
      const id = String(cid || '').trim();
      if (!id) return buildResult('', 'idle');
      const rx = reduxOpt || readRedux();
      if (!reduxOpt) refreshOpenViews(rx, false);
      const summary = unwrapSummary(summaryOpt !== undefined ? summaryOpt : rx.summaries[id]);
      const modKey = toTimestampKey(summary?.lastModifiedTime || summary?.updatedAt);
      const userKey = toTimestampKey(summary?.lastUserInputTime);
      const viewMs = toTimestampMs(summary?.annotations?.lastUserViewTime);
      const runStatus = normRunStatus(summary?.status);
      const live = liveViewByCid.get(id) || null;
      const fp = `${modKey}|${userKey}`;

      let cached = cache.get(id) || null;
      if (cached) {
        const archivedOrKilled = Boolean(summary?.annotations?.archived || summary?.killed);
        const statusSettled = Boolean(cached.obsStatus === 2 && runStatus === 1 && !live?.waiting);
        const viewedAfter = Boolean(viewMs > 0 && cached.observedAt > 0 && viewMs > cached.observedAt + 1500 && !live?.waiting);
        const userInputAdvanced = Boolean(userKey && ((cached.userKey && userKey !== cached.userKey) || (!cached.userKey && cached.observedAt > 0 && toTimestampMs(userKey) > cached.observedAt + 1000)));
        const modifiedAdvanced = Boolean(modKey && !live?.waiting && !live?.error && ((cached.modKey && modKey !== cached.modKey) || (!cached.modKey && cached.observedAt > 0 && toTimestampMs(modKey) > cached.observedAt + 1500)));
        if (archivedOrKilled || statusSettled || viewedAfter || userInputAdvanced || modifiedAdvanced || Boolean(live?.verifiedClear)) {
          deleteCache(id);
          cached = null;
        }
      }

      if (live?.waiting) { clearedWaitByCid.delete(id); putCapped(sawWaitingCids, id); return buildResult(id, live.waitingKind, live.waitingKind, live.toolName); }
      if (!live) {
        const reduxSteps = readReduxSteps(rx.state, id);
        const reduxResult = reduxSteps ? inspectStepList(reduxSteps) : null;
        if (reduxResult?.waiting) {
          clearedWaitByCid.delete(id);
          putCapped(sawWaitingCids, id);
          writeCache(id, { state: reduxResult.waitingKind, waitingKind: reduxResult.waitingKind, toolName: reduxResult.toolName || '', modKey, userKey, observedAt: Date.now(), obsStatus: runStatus });
          return buildResult(id, reduxResult.waitingKind, reduxResult.waitingKind, reduxResult.toolName);
        }
      }
      if (cached?.waitingKind) { putCapped(sawWaitingCids, id); return buildResult(id, cached.waitingKind, cached.waitingKind, cached.toolName); }

      const sub = bubbleSubagents(id, rx.summaries, rx.indexes);
      const sumWait = readSummaryWait(summary, id, rx.indexes);
      if (sumWait || sub.waitingKind) {
        clearedWaitByCid.delete(id);
        putCapped(sawWaitingCids, id);
        const kind = sumWait ? sumWait.waitingKind : sub.waitingKind;
        return buildResult(id, kind, kind, sumWait?.toolName || '');
      }

      const clearedFp = clearedWaitByCid.get(id);
      if (clearedFp !== undefined && clearedFp !== fp) clearedWaitByCid.delete(id);
      const shieldActive = Boolean(live?.verifiedClear || (clearedWaitByCid.has(id) && clearedWaitByCid.get(id) === fp));
      const rowEl = rowOpt || queryOne(doc, `${SEL_SIDEBAR_ROW}[data-cascade-id="${id.replace(/["\\]/g, '\\$&')}"]`);
      const domSig = inspectNativeRowDom(rowEl);
      if (domSig?.waiting && !shieldActive) { putCapped(sawWaitingCids, id); return buildResult(id, domSig.waitingKind, domSig.waitingKind); }

      if (live?.error || cached?.state === 'error' || normTermReason(summary?.latestExecutorTerminationReason) === 1 || summary?.hasError || rx.capErrors?.[id] || domSig?.error) {
        return buildResult(id, 'error', '', live?.toolName || cached?.toolName || '');
      }

      const subRunning = Boolean(summary?.hasRunningSubagents || sub.hasRunning);
      const isTask = Boolean(!summary?.killed && (runStatus === 1 || runStatus === 0) && !subRunning && !summary?.hasActiveChildren && (summary?.notFullyIdle || toNum(summary?.backgroundTaskCount) > 0));
      let isRunning = Boolean(!summary?.killed && (runStatus === 2 || runStatus === 4 || subRunning || summary?.hasActiveChildren || (summary?.notFullyIdle && !isTask)));
      if (isRunning && !subRunning && !summary?.hasActiveChildren && isLiveAgentIdle(agentMgr, id)) isRunning = false;
      if (isRunning) return buildResult(id, 'running');
      if (isTask) return buildResult(id, 'task');

      const activeCid = liveViewByCid.keys().next().value ||
        safeCall(() => { const m = String(root.location?.pathname || '').match(/\/c\/([^/?#]+)/); return m?.[1] ? decodeURIComponent(m[1]) : ''; }) ||
        String(getAttr(queryOne(doc, `${SEL_SIDEBAR_ROW}[data-selected="true"]`), 'data-cascade-id') || rx.state?.conversation?.convoState?.cascadeId || '').trim();
      const modMs = toTimestampMs(summary?.lastModifiedTime || summary?.updatedAt);
      if (id !== activeCid && (summary?.annotations?.markedAsUnread || summary?.hasUnread || hasIdInCollection(rx.indexes?.serverUnread, id) || (modMs > 0 && viewMs > 0 && modMs > viewMs))) {
        return buildResult(id, 'unread');
      }
      return buildResult(id, 'idle');
    }

    function ensureStyle(enable) {
      const existing = doc.getElementById?.(STYLE_ID);
      if (!enable) { existing?.remove?.(); return; }
      if (existing) return;
      const styleEl = doc.createElement('style');
      styleEl.id = STYLE_ID;
      setAttr(styleEl, 'data-ag-owned', '1');
      styleEl.textContent = BRIDGE_CSS;
      (doc.head || doc.documentElement)?.appendChild?.(styleEl);
    }

    function clearRowBadge(scope) {
      for (const badge of queryAll(scope, '[data-ag-cs-conv-badge="1"]')) badge.remove?.();
      for (const suppressed of queryAll(scope, `[${ATTR_SUPPRESSED}="1"]`)) removeAttr(suppressed, ATTR_SUPPRESSED);
    }

    const clearAllBadges = () => { ensureStyle(false); clearRowBadge(doc); };

    function syncClassicRow(rowEl, result) {
      if (getAttr(rowEl, 'data-testid') !== 'conversation-row-sidebar') return;
      if (!result.waiting && !result.error) { clearRowBadge(rowEl); return; }
      const slot = queryOne(rowEl, '.agy-row-status');
      if (!slot || queryAll(rowEl, SEL_NATIVE_ATTENTION).some((n) => !isNodeHidden(n, rowEl))) { clearRowBadge(rowEl); return; }
      for (const child of Array.from(slot.children || [])) {
        if (!child.classList?.contains?.(BADGE_CLASS)) setAttr(child, ATTR_SUPPRESSED, '1');
      }
      let badge = queryOne(slot, '[data-ag-cs-conv-badge="1"]');
      if (!badge) {
        badge = doc.createElement('span');
        badge.className = BADGE_CLASS;
        setAttr(badge, 'data-ag-cs-conv-badge', '1');
        setAttr(badge, 'data-ag-owned', '1');
        setAttr(badge, 'aria-hidden', 'true');
        slot.appendChild(badge);
      }
      setAttr(badge, 'data-state', result.state);
      const text = result.state === 'question' ? '?' : '';
      if (badge.textContent !== text) badge.textContent = text;
    }

    function emitChange(result) {
      const sig = `${result.state}|${result.waitingKind || ''}`;
      if (lastSigByCid.get(result.cascadeId) === sig) return;
      lastSigByCid.set(result.cascadeId, sig);
      const detail = { cascadeId: result.cascadeId, state: result.state, waitingKind: result.waitingKind || '' };
      for (const fn of listeners) safeCall(() => fn(detail));
      safeCall(() => {
        const CustomEv = root.CustomEvent || globalThis.CustomEvent;
        if (isFn(CustomEv) && isFn(root.dispatchEvent)) root.dispatchEvent(new CustomEv(EVENT_CHANGE, { detail }));
      });
    }

    function scanNow() {
      if (destroyed) return;
      const rx = readRedux();
      refreshOpenViews(rx, true);
      const extTheme = isExtTheme(doc);
      if (extTheme) clearAllBadges();
      else ensureStyle(true);

      const seenCids = new Set();
      for (const rowEl of queryAll(doc, SEL_SYNC_ROWS)) {
        try {
          const cid = String(getAttr(rowEl, 'data-cascade-id') || '').trim();
          if (!cid) continue;
          seenCids.add(cid);
          const isNativeRow = getAttr(rowEl, 'data-testid') === 'conversation-row-sidebar';
          const result = resolve(cid, undefined, isNativeRow ? rowEl : null, rx);
          setAttr(rowEl, ATTR_STATE, result.state);
          if (result.waiting && result.waitingKind) setAttr(rowEl, ATTR_WAITING_KIND, result.waitingKind);
          else removeAttr(rowEl, ATTR_WAITING_KIND);
          if (!extTheme) syncClassicRow(rowEl, result);
          emitChange(result);
        } catch {}
      }
      for (const cid of liveViewByCid.keys()) {
        if (!seenCids.has(cid)) {
          try { emitChange(resolve(cid, undefined, null, rx)); } catch {}
        }
      }
    }

    const scheduleScan = () => {
      if (!destroyed && !scanTimer) scanTimer = root.setTimeout(() => { scanTimer = 0; scanNow(); }, 64);
    };
    const onPopState = () => scheduleScan();
    safeCall(() => root.addEventListener?.('popstate', onPopState));

    const domBus = root.__agPrismDomBus || globalThis.__agPrismDomBus;
    if (domBus && isFn(domBus.subscribe)) {
      domBusUnsub = safeCall(() => domBus.subscribe(() => scheduleScan(), {
        filter: (rec) => {
          if (rec.type === 'attributes') {
            return rec.attributeName === 'data-ag-theme-id' || rec.attributeName === 'data-selected' || rec.attributeName === 'data-cascade-id';
          }
          if (rec.type !== 'childList') return false;
          for (const node of [...(rec.addedNodes || []), ...(rec.removedNodes || [])]) {
            if (node?.nodeType === 1 && (WATCH_TESTIDS.has(getAttr(node, 'data-testid')) || queryOne(node, WATCH_SELECTOR))) return true;
          }
          return false;
        },
      })) || null;
    } else if (isFn(root.MutationObserver) && doc.documentElement) {
      fallbackMo = new root.MutationObserver((recs) => {
        for (const rec of recs) {
          if ((rec.type === 'attributes' && rec.attributeName === 'data-ag-theme-id') || (rec.type === 'childList' && (rec.addedNodes?.length || rec.removedNodes?.length))) {
            scheduleScan();
            return;
          }
        }
      });
      safeCall(() => fallbackMo.observe(doc.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-ag-theme-id'] }));
    }

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      if (scanTimer) { safeCall(() => root.clearTimeout(scanTimer)); scanTimer = 0; }
      safeCall(() => root.removeEventListener?.('popstate', onPopState));
      if (storeUnsub) { safeCall(storeUnsub); storeUnsub = null; }
      if (domBusUnsub) { safeCall(domBusUnsub); domBusUnsub = null; }
      if (fallbackMo) { safeCall(() => fallbackMo.disconnect()); fallbackMo = null; }
      listeners.clear();
      clearedWaitByCid.clear();
      sawWaitingCids.clear();
      clearAllBadges();
      for (const rowEl of queryAll(doc, `[${ATTR_STATE}],[${ATTR_WAITING_KIND}]`)) {
        removeAttr(rowEl, ATTR_STATE);
        removeAttr(rowEl, ATTR_WAITING_KIND);
      }
      if (root[GLOBAL_KEY] === inst) safeCall(() => { delete root[GLOBAL_KEY]; });
      if (globalThis[GLOBAL_KEY] === inst) safeCall(() => { delete globalThis[GLOBAL_KEY]; });
    }

    const inst = {
      __v: 1,
      resolve: (cid, summaryOpt, rowOpt) => resolve(cid, summaryOpt, rowOpt),
      get: (cid) => (String(cid || '').trim() ? resolve(String(cid).trim()) : null),
      scanNow,
      subscribe: (fn) => {
        if (!isFn(fn)) return () => {};
        listeners.add(fn);
        return () => { listeners.delete(fn); };
      },
      destroy,
      getDebugState: () => ({ destroyed, cacheSize: cache.size, extTheme: isExtTheme(doc), probeCount, fiberWalkCount, poolScanCount }),
    };

    root[GLOBAL_KEY] = inst;
    if (globalThis && globalThis !== root) safeCall(() => { globalThis[GLOBAL_KEY] = inst; });
    scanNow();
    return inst;
  }

  return {
    GLOBAL_KEY, STYLE_ID, EVENT_CHANGE, EV_CHANGE: EVENT_CHANGE,
    classifyInteraction, normRunStatus, normStepStatus, normTermReason, inspectStepList, mountConvStateBridge,
  };
});
