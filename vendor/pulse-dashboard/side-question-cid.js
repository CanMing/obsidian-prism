// Read-only /btw & side-panel cascadeId resolver (Channel 13)
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(root, require('./telemetry-speed-card.js'));
  } else {
    const api = factory(root, root?.__agCsTelemetrySpeedCard);
    if (root) root.__agCsSideQuestionCid = api;
    if (typeof window < 'u' && window && window !== root) window.__agCsSideQuestionCid = api;
  }
})(typeof globalThis < 'u' ? globalThis : window, function (globalScope, speedCardDep) {
  'use strict';

  const UUID_RE = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
  const SIDE_TAB_UUID_RE = /^(?:side[_-]?question|subagent|swarm)__([0-9a-f-]{36})$/i;
  const DRAFT_RE = /^draft$/i;
  const REACT_FIBER_KEY_RE = /^__react(?:Fiber|Container)\$/;

  const testIdSel = (id) => `[data-testid="${id}"]`;
  const SIDE_PANEL_SEL = testIdSel('side-question-panel');
  const CONV_VIEW_SEL = testIdSel('conversation-view');
  const AUX_SPLIT_SEL = testIdSel('aux-pane-split');
  const SIDE_BODY_SEL = '[data-side-panel-body]';
  const CASCADE_ATTR = 'data-cascade-id';
  const TAB_ATTR = 'data-tab-id';
  const STORE_CACHE_KEY = '__agPrismSqStoreRef';

  const SIDE_PANEL_PARTS =
    'panel,conversation,tab-conversation,tab-content,tab-composer'.split(',').map((k) => testIdSel(`side-question-${k}`)) +
    ',' +
    'conversation,content,composer'.split(',').map((k) => testIdSel(`subagent-tab-${k}`)) +
    ',' +
    'conversation,content,composer'.split(',').map((k) => testIdSel(`swarm-tab-${k}`)) +
    ',' +
    SIDE_BODY_SEL;
  const SIDE_CONTAINER_SEL = `${SIDE_PANEL_PARTS},[data-side-panel-focus-scope="true"]`;
  const FLOATING_COMPOSER_SEL = `${testIdSel('aux-pane-floating-composer')},.agy-floating-composer-pill`;
  const CASCADE_ATTR_SEL = `[${CASCADE_ATTR}]`;

  const getAttr = (el, name) => el?.getAttribute?.(name) || '';
  const queryOne = (el, sel) => el?.querySelector?.(sel) || null;
  const queryAll = (el, sel) => [...(el?.querySelectorAll?.(sel) || [])];
  const closestEl = (el, sel) => el?.closest?.(sel) || null;
  const trimStr = (val) => (typeof val === 'string' ? val.trim() : '');
  const isReduxStore = (val) => typeof val?.getState === 'function';
  const asValidGuid = (val) => {
    const cleaned = trimStr(val);
    return UUID_RE.test(cleaned) ? cleaned : null;
  };
  const hasClass = (el, className) =>
    !!(el?.classList?.contains?.(className) || ` ${el?.className || ''} `.includes(` ${className} `));
  const getSpeedCard = (win) => win?.__agCsTelemetrySpeedCard || globalScope?.__agCsTelemetrySpeedCard || speedCardDep;

  const isFloatingMainComposer = (node) => {
    try {
      return !!(node && closestEl(node, FLOATING_COMPOSER_SEL) && !closestEl(node, SIDE_PANEL_PARTS));
    } catch {
      return false;
    }
  };
  const isSidePanelNode = (node) => {
    try {
      return !!node && !isFloatingMainComposer(node) && !!closestEl(node, SIDE_CONTAINER_SEL);
    } catch {
      return false;
    }
  };
  const readElementCascadeId = (el) =>
    asValidGuid(getAttr(el, CASCADE_ATTR) || getAttr(queryOne(el, CASCADE_ATTR_SEL), CASCADE_ATTR));
  const readUrlCascadeId = (win) => asValidGuid(getSpeedCard(win)?.extractUrlCid?.(win));
  const resolveDocAndWin = (node, win, doc) => {
    const resolvedDoc = doc || node?.ownerDocument || win?.document || (typeof document < 'u' ? document : null);
    const resolvedWin = win || resolvedDoc?.defaultView || (typeof window < 'u' ? window : globalScope);
    return [resolvedDoc, resolvedWin];
  };

  const isElementVisible = (el) => {
    for (let cur = el, depth = 0; cur && depth < 16; cur = cur.parentElement, depth += 1) {
      if (
        cur.isConnected === false ||
        cur.hidden ||
        cur.inert ||
        cur.hasAttribute?.('hidden') ||
        cur.hasAttribute?.('inert') ||
        getAttr(cur, 'aria-hidden') === 'true' ||
        cur.style?.display === 'none' ||
        cur.style?.visibility === 'hidden' ||
        hasClass(cur, 'hidden')
      ) {
        return false;
      }
    }
    return !!el;
  };

  const getReactFiber = (el) => {
    const fiberKey = el && typeof el === 'object' && Object.keys(el).find((k) => REACT_FIBER_KEY_RE.test(k));
    const entry = fiberKey ? el[fiberKey] : null;
    return entry && typeof entry === 'object' ? entry.current || entry.stateNode?.current || entry : null;
  };

  const findStoreOnFiber = (fiber) => {
    for (const propKey of ['memoizedProps', 'pendingProps']) {
      const store = fiber?.[propKey]?.store || fiber?.[propKey]?.value?.store;
      if (isReduxStore(store)) return store;
    }
    for (let dep = fiber?.dependencies?.firstContext, step = 0; dep && step < 16; dep = dep.next, step += 1) {
      if (isReduxStore(dep.memoizedValue?.store)) return dep.memoizedValue.store;
    }
  };

  const cacheStoreRef = (win, store, missAt) => {
    if (!win) return;
    try {
      const value = store
        ? { r: typeof WeakRef < 'u' ? new WeakRef(store) : store, t: Date.now() }
        : { missAt };
      Object.defineProperty(win, STORE_CACHE_KEY, { value, configurable: true, writable: true });
    } catch {}
  };

  const readLayoutCascadeId = (reduxState) => {
    const layout = reduxState?.multiConvoLayout;
    const focusedPaneId = layout?.focusedPaneId;
    let fallbackCid = asValidGuid(focusedPaneId);
    for (const queue = layout?.rootNode ? [layout.rootNode] : []; queue.length; ) {
      const pane = queue.pop();
      const cid = asValidGuid(pane?.cascadeId);
      if (cid && (pane.id === focusedPaneId || cid === focusedPaneId)) return cid;
      fallbackCid ||= cid;
      if (pane?.children && queue.length < 128) queue.push(...pane.children);
    }
    return fallbackCid || null;
  };

  const getReduxStore = (doc, win, hintNode) => {
    const now = Date.now();
    const cachedEntry = win?.[STORE_CACHE_KEY];
    let store = [win?.__agPrismStoreRef, globalScope?.__agPrismStoreRef, cachedEntry]
      .map((ref) => (ref?.r && (!ref.t || now - ref.t < 15e3) ? (ref.r.deref?.() ?? ref.r) : null))
      .find(isReduxStore);

    if (!store && !(cachedEntry?.missAt && now - cachedEntry.missAt < 5e3)) {
      const seen = new WeakSet();
      const queue = [hintNode, doc?.getElementById?.('root'), doc?.body].map(getReactFiber).filter(Boolean);
      for (const fiber of queue) {
        if (seen.has(fiber)) continue;
        seen.add(fiber);
        const found = findStoreOnFiber(fiber);
        if (found) {
          store = found;
          break;
        }
        for (const nextFiber of [fiber.return, fiber.child, fiber.sibling]) {
          if (nextFiber && !seen.has(nextFiber) && queue.length < 400) queue.push(nextFiber);
        }
      }
      cacheStoreRef(win, store, store ? 0 : now);
    }
    return store || null;
  };

  const resolveMainCascadeId = (node, win, doc, injectedState, paneSelector = '[data-tiling-pane]') => {
    const [resolvedDoc, resolvedWin] = resolveDocAndWin(node, win, doc);
    if (!resolvedDoc && !resolvedWin) return null;

    const speedCard = getSpeedCard(resolvedWin);
    const readConvCid = (el) => readElementCascadeId(el) || asValidGuid(speedCard?.readReactCid?.(el));

    if (injectedState !== undefined) {
      const hit = readConvCid(queryOne(closestEl(node, paneSelector), CONV_VIEW_SEL));
      if (hit) return hit;
    }

    if (injectedState === undefined) {
      const directCandidates = [
        closestEl(node, CONV_VIEW_SEL),
        queryOne(closestEl(node, paneSelector), CONV_VIEW_SEL),
        resolvedDoc?.activeElement && closestEl(resolvedDoc.activeElement, CONV_VIEW_SEL),
      ];
      for (const candidate of directCandidates) {
        if (candidate && !isSidePanelNode(candidate) && isElementVisible(candidate)) {
          const hit = readConvCid(candidate);
          if (hit) return hit;
        }
      }
    }

    const allConvViews = resolvedDoc
      ? queryAll(resolvedDoc, CONV_VIEW_SEL).filter((el) => el?.isConnected !== false && !isSidePanelNode(el))
      : [];

    if (injectedState === undefined) {
      const visibleCids = new Set(allConvViews.filter(isElementVisible).map(readConvCid).filter(Boolean));
      if (visibleCids.size === 1) return [...visibleCids][0];
    }

    const reduxState =
      injectedState === null
        ? null
        : injectedState || getReduxStore(resolvedDoc, resolvedWin, node || allConvViews[0])?.getState?.();
    if (reduxState && typeof reduxState === 'object') {
      const layoutHit = readLayoutCascadeId(reduxState);
      if (layoutHit) return layoutHit;
    }

    const allCids = new Set(allConvViews.map(readConvCid).filter(Boolean));
    return allCids.size === 1 ? [...allCids][0] : allCids.size <= 1 ? readUrlCascadeId(resolvedWin) : null;
  };

  const resolveSideCascadeIdInternal = (node, win, doc) => {
    if (!node || isFloatingMainComposer(node)) return;
    const container = closestEl(node, SIDE_CONTAINER_SEL);
    if (!container) return;

    const [resolvedDoc, resolvedWin] = resolveDocAndWin(node, win, doc);
    const bodyEl = closestEl(container, SIDE_BODY_SEL) || container;
    const sidePanelEl = closestEl(node, SIDE_PANEL_SEL);
    const ancestorCidEl = closestEl(node, CASCADE_ATTR_SEL);
    const tabContentEl = closestEl(
      node,
      `${SIDE_PANEL_SEL},${testIdSel('side-question-tab-content')},${testIdSel('subagent-tab-content')},${testIdSel('swarm-tab-content')}`
    );

    const isOutsideBodyConvView = (el) => {
      const cv = closestEl(el, CONV_VIEW_SEL);
      return Boolean(cv && cv !== bodyEl && !bodyEl.contains?.(cv));
    };
    const readSideDomCid = (el) =>
      el && isElementVisible(el) && !isOutsideBodyConvView(el) && asValidGuid(getAttr(el, CASCADE_ATTR));
    const directAncestorHit =
      ancestorCidEl &&
      (ancestorCidEl === bodyEl || ancestorCidEl === container || bodyEl.contains?.(ancestorCidEl)) &&
      readSideDomCid(ancestorCidEl);
    const scopedDomHit =
      directAncestorHit ||
      ((tabContentEl || sidePanelEl || bodyEl) &&
        queryAll(tabContentEl || sidePanelEl || bodyEl, CASCADE_ATTR_SEL).map(readSideDomCid).find(Boolean));
    if (scopedDomHit) return scopedDomHit;

    // Walk bounded React Fiber ancestors inside the side-panel boundary
    let cachedMainCid;
    const startFiber = getReactFiber(sidePanelEl) || getReactFiber(tabContentEl) || getReactFiber(container);
    for (let fiber = startFiber, step = 0; fiber && step < 48; fiber = fiber.return, step += 1) {
      const domNode = fiber.stateNode?.nodeType === 1 ? fiber.stateNode : null;
      if (domNode && (domNode.matches?.(AUX_SPLIT_SEL) || (domNode !== bodyEl && !bodyEl.contains?.(domNode)))) {
        break;
      }
      const foundStore = findStoreOnFiber(fiber);
      if (foundStore) cacheStoreRef(resolvedWin, foundStore);

      for (const props of [fiber.memoizedProps, fiber.pendingProps]) {
        const sqView =
          props?.sideQuestionView ||
          props?.content?.sideQuestionView ||
          props?.subagentView ||
          props?.content?.subagentView ||
          props?.swarmView ||
          props?.content?.swarmView ||
          props?.workerView ||
          props?.content?.workerView;
        const explicitCid = asValidGuid(sqView?.cascadeId || props?.subagentId || props?.childConversationId);
        if (explicitCid) return explicitCid;

        const propCid = asValidGuid(props?.cascadeId);
        if (propCid) {
          cachedMainCid ??= resolveMainCascadeId(container, resolvedWin, resolvedDoc, null, `[data-tiling-pane],${AUX_SPLIT_SEL}`) || '';
          const parentCid = asValidGuid(props?.parentCascadeId || props?.parentConversationId) || cachedMainCid;
          if (parentCid && parentCid.toLowerCase() !== propCid.toLowerCase()) return propCid;
        }
      }
      if (domNode === bodyEl) break;
    }

    // Fallback 1: Active tab in visible side-panel strip
    const strips = queryAll(closestEl(container, AUX_SPLIT_SEL) || resolvedDoc, '[data-side-panel-strip]').filter(isElementVisible);
    const activeStrip = strips.find((el) => bodyEl.parentElement?.contains?.(el)) || strips[0];
    if (activeStrip) {
      const pickTabId = (selector, skipTransparent) => {
        for (const el of queryAll(activeStrip, selector)) {
          if (!isElementVisible(el) || (skipTransparent && hasClass(el, 'bg-transparent'))) continue;
          const tabEl =
            closestEl(el, `[${TAB_ATTR}],[id^="side_question__"],[id^="side-question__"],[id^="subagent__"],[id^="swarm__"]`) ||
            queryOne(el, `[${TAB_ATTR}]`);
          const tabId = trimStr(tabEl && activeStrip.contains?.(tabEl) ? getAttr(tabEl, TAB_ATTR) || getAttr(tabEl, 'id') : getAttr(el, 'id'));
          if (tabId) return tabId;
        }
      };
      const rawTabId =
        pickTabId('[aria-selected="true"],[data-active="true"],[data-state="active"]') ||
        trimStr(getAttr(activeStrip, 'data-active-tab-id')) ||
        pickTabId('.bg-secondary', true) ||
        '';
      const stripCid = asValidGuid(rawTabId.match(SIDE_TAB_UUID_RE)?.[1]);
      if (stripCid) return stripCid;
    }

    // Fallback 2: Read-only Redux sidePanel / sideQuestion state
    const reduxState = getReduxStore(resolvedDoc, resolvedWin, container)?.getState?.();
    if (!reduxState || typeof reduxState !== 'object') return;

    const sidePanelSlice = reduxState.sidePanelV2 || reduxState.sidePanel;
    const mainCid = resolveMainCascadeId(container, resolvedWin, resolvedDoc, reduxState, `[data-tiling-pane],${AUX_SPLIT_SEL}`);
    if (sidePanelSlice) {
      const panes = sidePanelSlice.conversationPanes || {};
      const openPanes = Object.values(panes).filter((pane) => pane?.tabs?.length && pane.isOpen !== false);
      const projectKey = /[?&]project=([^&#]+)/.exec(resolvedWin?.location?.search || '')?.[1];
      const pane =
        (mainCid && (panes[mainCid] || panes[mainCid.toLowerCase()])) ||
        (projectKey && sidePanelSlice.newConversationPanes?.[projectKey]) ||
        (openPanes.length === 1 && openPanes[0]) ||
        sidePanelSlice.homePane ||
        sidePanelSlice;

      const tabs = Array.isArray(pane?.tabs) ? pane.tabs : [];
      const activeTabId = trimStr(pane?.activeTabId);
      const activeTab = activeTabId
        ? tabs.find((tab) => tab?.id === activeTabId || tab?.tabId === activeTabId)
        : tabs.length === 1
          ? tabs[0]
          : null;
      const content = activeTab?.content;
      const sqView = content?.sideQuestionView || activeTab?.sideQuestionView;
      const tabType = `${content?.type || activeTab?.type || ''}`;
      const tabIdStr = trimStr(activeTab?.id || activeTab?.tabId || activeTabId);

      if (sqView || tabType === 'sideQuestionView' || /^side[_-]?question__/i.test(tabIdStr)) {
        const sqCidRaw = trimStr(sqView?.cascadeId);
        const hit = !DRAFT_RE.test(sqCidRaw) && (asValidGuid(sqCidRaw) || asValidGuid(tabIdStr.match(SIDE_TAB_UUID_RE)?.[1]));
        if (hit) return hit;
        if (DRAFT_RE.test(sqCidRaw) || /^side[_-]?question__draft$/i.test(tabIdStr)) return null;
      }
      if (
        /subagent|swarm/i.test(`${tabType} ${tabIdStr} ${getAttr(container, 'data-testid')}`) ||
        Boolean(content?.subagentView || content?.swarmView || content?.workerView)
      ) {
        return asValidGuid(
          content?.subagentView?.cascadeId ||
            content?.swarmView?.cascadeId ||
            content?.workerView?.cascadeId ||
            content?.cascadeId ||
            activeTab?.subagentId ||
            activeTab?.cascadeId ||
            tabIdStr.match(SIDE_TAB_UUID_RE)?.[1]
        );
      }
    }

    const legacySqCid = trimStr(
      mainCid &&
        reduxState.sideQuestion?.states &&
        (reduxState.sideQuestion.states[mainCid] || reduxState.sideQuestion.states[mainCid.toLowerCase()])?.cascadeId
    );
    return legacySqCid && !DRAFT_RE.test(legacySqCid) ? asValidGuid(legacySqCid) : null;
  };

  return {
    SIDE_CONTAINER_SEL,
    STORE_CACHE_KEY,
    isSidePanelNode,
    isFloatingMainComposer,
    resolveSideCascadeId: (node, win, doc) => {
      try {
        return resolveSideCascadeIdInternal(node, win, doc) || null;
      } catch {
        return null;
      }
    },
    resolveMainCascadeId,
  };
});
