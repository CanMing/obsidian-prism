(function (root, factory) {
if (typeof module === 'object' && module.exports) module.exports = factory;
else root.__agCsUiMain = factory;
})(typeof globalThis !== 'undefined' ? globalThis : window, function (initialConfig) {
const VERSION = '1.1.3';
const D = document, W = window, GT = globalThis, ST = setTimeout, CT = clearTimeout, O = Object, AF = Array.from, isA = Array.isArray, M = Math, mx = M.max, mn = M.min, rd = M.round, SJ = JSON.stringify, LS = typeof localStorage !== 'undefined' ? localStorage : null;
const cT = (t) => { if (t) CT(t); return 0; }, dNow = () => Date.now(), pNow = () => performance.now();
const isFn = (v) => typeof v === 'function', isS = (v) => typeof v === 'string', isO = (v) => !!(v && typeof v === 'object'), strNe = (v) => (isS(v) && v ? v : '');
const rAF = (f) => (typeof requestAnimationFrame === 'function' ? requestAnimationFrame(f) : 0), cAF = (id) => { if (id && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(id); return 0; };
const CODE_HASH = initialConfig?.codeHash || '';

const safe = (fn) => { try { return fn?.(); } catch {} }, dstr = (o) => safe(() => o?.destroy?.()), spB = (s, d = '|') => s.split(d);
const existingRuntime = W.__agPrism || W['__agClaudeStyle'];
if (existingRuntime && existingRuntime.version === VERSION && (!CODE_HASH || existingRuntime.codeHash === CODE_HASH)) { existingRuntime.refreshConfig(initialConfig); return; }
const gCln = () => GT.__agCsCleanups;
while (gCln()?.length) safe(() => gCln().pop()?.());
const dW = (s, p = '', d = 0) => { for (const k of spB(s)) safe(() => { const fk = p + k; if (d) W[fk]?.destroy?.(); delete W[fk]; delete GT[fk]; }); };
dW('__agPrism|__agClaudeStyle|__agCsI18n', '', 1);

const gMod = (k) => GT[k] || W[k] || null, wMod = (k) => W[k] || GT[k] || null, wp = (k) => W['__agPrism' + k];
const rippleCore = GT.__agCsRippleCore, i18nCore = GT.__agCsI18nCore, motionEngine = GT.__agMotionEngine, animatedIcons = GT.__agAnimatedIcons;
const convAuraMod = GT.__agPrismConvAura, smoothCaretMod = GT.__agPrismSmoothCaret;
const getLocalesMod = () => gMod('__agCsLocales');
const getTel = () => wp('Telemetry'), getTh = () => wp('Thought'), getCtx = () => wp('ContextMenu') || GT.__agPrismContextMenu || null, getTpGuard = () => gMod('__agPrismThirdPartyGuard');

const runtimeSliceStore = { active: 'en', byLang: O.create(null) }, sliceByLang = runtimeSliceStore.byLang;
const mergeRuntimeUiSlice = (p) => {
if (!isO(p)) return;
if (strNe(p.active)) runtimeSliceStore.active = p.active;
if (isA(p.keys) && isO(p.vals)) for (const [l, arr] of O.entries(p.vals)) if (isA(arr)) {
const dst = { ...sliceByLang[l] };
for (let i = 0; i < p.keys.length; i++) if (strNe(arr[i])) dst[p.keys[i]] = arr[i];
sliceByLang[l] = dst;
}
if (isO(p.byLang)) for (const [k, v] of O.entries(p.byLang)) if (isO(v)) sliceByLang[k] = { ...sliceByLang[k], ...v };
};
const ensureLiteLocalesShim = (slicePayload) => {
mergeRuntimeUiSlice(slicePayload);
const cur = getLocalesMod();
if (cur && (cur.__isFullLocales || cur.UI_TABLE || cur.__isLiteShim)) return;
GT['__agCsLocales'] = W['__agCsLocales'] = {
__isLiteShim: true,
getUiStrings(lang) {
const out = { ...(sliceByLang[strNe(lang) || runtimeSliceStore.active || 'en'] || sliceByLang.en || sliceByLang[runtimeSliceStore.active]) };
for (const [a, b] of [['optThoughtImmersive', 'optViewImmersive'], ['optThoughtBilingual', 'optViewBilingual']]) if (out[a] && !out[b]) out[b] = out[a];
return out;
},
};
};
if (initialConfig && initialConfig.__uiSlice) ensureLiteLocalesShim(initialConfig.__uiSlice);
const getDomBus = () => gMod('__agDomBus') || gMod('__agPrismDomBus');
const homeRippleMod = GT.__agPrismHomeRippleHost, modelGlyphMod = GT.__agPrismModelGlyphCrystal, streamChoreoMod = GT.__agPrismStreamChoreography, prismRimMod = GT.__agPrismRimCanvas;
let ownedCtxMenu = getCtx();

const K_PR = 'ag-prism:config', K_LC = 'ag-claude-style:config', K_FCFG = 'ag-prism:lastFileConfig', STORAGE_USAGE_CACHE_KEY = 'ag-prism:trajRollup.v1', SETTINGS_SEC_ID = 'ag-cs-settings-sec', BLUR_ATTR = 'data-ag-cs-win-blur';
const _ts = (s) => `[data-testid="${s}"]`, pfx = (p, s) => spB(s, ',').map((x) => p + x).join(','), isF = Number.isFinite;
const T_CV = 'conversation-view', T_IB = 'agent-input-box', T_SBR = 'conversation-row-sidebar', T_TH = 'thinking-collapsible-trigger', T_CF = 'changed-files-card-header', T_WF = 'worked-for-collapsible', T_AP = 'aux-pane-split', T_BGC = 'background-task-command', T_SP = 'step-plan', T_MS = 'model-selector-panel';
const MODEL_PANEL_SEL = _ts(T_MS), S_CV = _ts(T_CV), S_IB = _ts(T_IB), S_SBR = _ts(T_SBR), S_DLG = '[role="dialog"]', S_VP = _ts('autoscroll-viewport'), S_TKT = _ts(T_TH), S_WF = _ts(T_WF), S_AP = _ts(T_AP), S_HG = _ts('home-greeting'), S_CC = '.surface-composer-card', S_IBCC = `${S_IB} ${S_CC}`, S_IBX = '#antigravity\\.agentSidePanelInputBox', S_CE = '[contenteditable="true"]', S_HM = '.agy-home', S_OVL = '.agy-overlay', A_SN = '--ag-cs-snow-top', K_CID = 'data-cascade-id';
const K_IC = 'isConnected', K_PE = 'parentElement', K_TC = 'textContent', K_CL = 'classList', apCh = (p, c) => p?.appendChild?.(c);
const de = () => D.documentElement, byId = (id) => D.getElementById?.(id) || null, mkEl = (t) => D.createElement?.(t) || null, fe = (e) => e?.firstElementChild, lcw = (s) => String(s || '').toLowerCase(), hasFoc = () => !isFn(D.hasFocus) || D.hasFocus(), isDis = (e) => !e || e[K_IC] === false;
const ga = (e, k) => e?.getAttribute?.(k), sa = (e, k, v = '') => e?.setAttribute?.(k, String(v)), sas = (e, a) => { for (const [k, v] of a) sa(e, k, v); }, ha = (e, k) => !!(e?.hasAttribute?.(k)), ra = (e, k) => e?.removeAttribute?.(k);
const qs = (e, s) => e?.querySelector?.(s) || null, qa = (e, s) => e?.querySelectorAll?.(s) || [], qsD = (s) => qs(D, s), qaD = (s) => qa(D, s), cl = (e, s) => e?.closest?.(s) || null, qaE = (r, s, f) => { for (const e of qa(r, s)) f(e); };
const sp = (e, k, v, p) => e?.style?.setProperty?.(k, v, p), rp = (e, k) => e?.style?.removeProperty?.(k), gp = (e, p) => e?.style?.getPropertyValue?.(p) || e?.style?.[p] || '', clHas = (e, c) => !!(e?.[K_CL]?.contains?.(c)), clsOf = (e) => (isS(e?.className) ? e.className : ''), chOf = (e) => e?.children, hasIn = (a, b) => !!a?.contains?.(b), incS = (a, b) => a.includes(b);
const rmAll = (s) => qaE(D, s, (e) => e.remove()), raAll = (a, s = `[${a}]`) => qaE(D, s, (e) => ra(e, a)), raCs = (s, h) => { for (const k of spB(s)) h ? ra(h, 'data-ag-cs-' + k) : raAll('data-ag-cs-' + k); };
const evOp = (t, add, ls) => { if (!t) return; for (const [e, f, o] of ls) safe(() => (add ? t.addEventListener(e, f, o) : t.removeEventListener(e, f, o))); };
const rc = (e) => (isFn(e?.getBoundingClientRect) ? e.getBoundingClientRect() : null), tidOf = (e) => String(ga(e, 'data-testid') || ''), tagU = (e) => String(e?.tagName || '').toUpperCase();
const isElementLike = (n) => !!(n && (n.nodeType === 1 || (n.nodeType === undefined && isS(n.tagName))));
const pj = (raw) => { if (!raw || !isS(raw)) return null; try { const p = JSON.parse(raw); return isO(p) && !isA(p) ? p : null; } catch { return null; } };

const ALIAS_PAIRS = [['homeLayout', 'homeMode'], ['placeholderStyle', 'promptStyle'], ['language', 'lang'], ['homeRipple', 'ripple', 1], ['composerRestyle', 'composer', 1], ['sidebarRestyle', 'sidebar', 1]];
const ONOFF_STR_KEYS = spB('telemetryModule|effortSliderModule|effortMemory|omniModule|sidebarStudio|autoUpdate|sidebarNavFold|projectPartitions|batterySaver');
const BF_KEYS = spB('sidebarCompact|codeLigatures|autoArchiveOnExit|ignoreReducedMotion'), BT_KEYS = ['homeGlow', 'smoothCaret', 'contextMenu'], K_SIF = 'strictInputFocus', K_AI = 'ambientIntensity', K_TM = 'telemetryMetrics', K_TSC = 'telemetrySpeedCard', K_PM = 'performanceMode', K_PP = 'periodicModelPicker', K_CS = 'compatSeeded', K_HL = 'homeLayout', K_CR = 'convRipple', K_SRST = 'sidebarRestyle', K_PS = 'placeholderStyle', K_FR = '__fromFile';
const PICK_SETS = new Map();
const pickOf = (v, s, d) => { let set = PICK_SETS.get(s); if (!set) PICK_SETS.set(s, set = new Set(spB(s))); return set.has(v) ? v : d; };
const normConvRipple = (v) => (v === true || v === 'true' || v === 'on' ? 'medium' : pickOf(v, 'subtle|medium|full', 'off'));
const normPeriodicPicker = (v) => (v === false || v === 'false' || v === 'off' ? 'off' : v === 'keyboard3d' || v === '3d' ? 'keyboard3d' : 'standard');

const normPerfMode = (v) => (v === 'eco' || v === 'performance' ? 'performance' : v === 'quality' ? 'quality' : 'balanced');

const isOn = (v) => v === true || v === 'on', isOff = (v) => v === false || v === 'off', toOnOff = (v) => (v ? 'on' : 'off');
const normCfg = (rawCfg) => {
const out = { ...rawCfg };
if (out.palette === 'claude') out.palette = 'warm';
out[K_PM] = normPerfMode(out[K_PM]);
out[K_HL] = out.homeMode = pickOf(out[K_HL] ?? out.homeMode, 'classic|off', 'studio');
out[K_AI] = String(out[K_AI] ?? '100');
for (const s of spB('palette:host|warm:obsidian;themeOverride:dark|light:auto;motionLevel:off|subtle|standard:ultra;targetFps:60|120|native:180;telemetryModule:on|off:auto;effortSliderModule:on|off:auto;hostLocalization:on|off:auto;thoughtTranslate:machine|ai:off;accentTone:cobalt|iris|amber|mono:follow;cornerStyle:sharp|soft:balanced;chatFont:system-sans|noto-sans|inter|harmony|custom:default;uiFontSize:12px|14px|16px:default;codeFont:jetbrains|cascadia|sfmono|custom:default;ambientIntensity:0|35|70:100;darkAura:balanced|vivid:subtle', ';')) { const [k, v, d] = spB(s, ':'); out[k] = pickOf(out[k], v, d); }
for (const [bKey, sKey, isB] of ALIAS_PAIRS) if (isB) { const on = !isOff(out[bKey] !== undefined ? out[bKey] : out[sKey]); out[bKey] = on; out[sKey] = toOnOff(on); }
if (out.homeGlow === undefined && out.homeRipple === false) out.homeGlow = false;
out[K_PS] = out.promptStyle = (out[K_PS] ?? out.promptStyle) === 'host' ? 'host' : 'studio';
out.mascot = isOff(out.mascot) ? 'off' : /^(minis|quad(-minis)?|r:[ckdw0-4,+m]+)$/.test(out.mascot) ? out.mascot : 'crab';
out[K_CR] = normConvRipple(out[K_CR]);
for (const k of BF_KEYS) out[k] = isOn(out[k]);
for (const k of ONOFF_STR_KEYS.slice(4)) out[k] = toOnOff(isOn(out[k]));
for (const k of BT_KEYS) out[k] = !isOff(out[k]);
for (const k of ['chatFontCustom', 'codeFontCustom']) out[k] = isS(out[k]) ? out[k].replace(/[\0\r\n]/g, '').slice(0, 160) : '';
for (const k of [...ONOFF_STR_KEYS.slice(2, 4), K_SIF]) out[k] = toOnOff(!isOff(out[k]));
out[K_PP] = normPeriodicPicker(out[K_PP]);
for (const s of spB('lightPreset:alabaster:crystal;darkAuraStyle:neon:prism;thoughtTrigger:expand:preload;scrollBottomMotion:instant:smooth;thoughtView:bilingual:immersive;linkTarget:external:builtin;updateChannel:beta:stable;telemetryQuotaMode:both:compact;telemetryVialMode:bar:vial', ';')) { const [k, a, b] = spB(s, ':'); out[k] = out[k] === a ? a : b; }
const rl = (x) => { const t = x !== 'auto' && isS(x) ? x.trim() : ''; return t && /^yue|cantonese/i.test(t) ? 'zh-CN' : t; }, rawLang = rl(out.language) || rl(out.lang);
if (rawLang) out.language = out.lang = rawLang;
return out;
};

const expAlias = (rawPatch) => {
const patch = { ...rawPatch };
if (patch.palette === 'claude') patch.palette = 'warm';
if (patch.mascot === 'dual') patch.mascot = 'crab';
if (K_PM in patch) patch[K_PM] = normPerfMode(patch[K_PM]);
for (const [a, b, isB] of ALIAS_PAIRS) {
if (!isB) { if (a in patch) patch[b] = patch[a]; else if (b in patch) patch[a] = patch[b]; }
else if (a in patch || b in patch) { const on = !isOff(a in patch ? patch[a] : patch[b]); patch[a] = on; patch[b] = toOnOff(on); }
}
if (K_CR in patch) patch[K_CR] = normConvRipple(patch[K_CR]);
if (K_PP in patch) patch[K_PP] = normPeriodicPicker(patch[K_PP]);
for (const k of BF_KEYS) if (isS(patch[k])) patch[k] = patch[k] === 'on' || patch[k] === 'true';
for (const k of BT_KEYS) if (isS(patch[k])) patch[k] = patch[k] !== 'off' && patch[k] !== 'false';
for (const k of [...ONOFF_STR_KEYS, K_SIF]) if (typeof patch[k] === 'boolean') patch[k] = toOnOff(patch[k]);
return patch;
};

const stripMeta = (obj) => {
const { binding, codeHash, __fromFile, __ackEpoch, __uiSlice, ...clean } = obj || {};
return clean;
};
const wCfg = (obj) => { const s = SJ(obj, (k, v) => (k === K_CS ? undefined : v)); LS.setItem(K_PR, s); };

const lsG = (k) => LS.getItem(k), readLsObj = (k, ks) => { const o = pj(lsG(k)); if (!ks && o) delete o[K_CS]; return o; };
const loadSettings = (b, ov, fF, pL, ro) => {
try {
const isF = !!(fF || b?.[K_FR]), cb = expAlias(stripMeta(b)), bJ = SJ(cb);
const pR = lsG(K_FCFG), pO = pj(pR), sLC = readLsObj(K_LC), sP = readLsObj(K_PR), ms = { ...sLC, ...sP };
const co = isO(ov) ? stripMeta(ov) : null, ho = !!(co && O.keys(co).length);
if (pL || ro) return normCfg({ ...cb, ...ms });
if (sLC) LS.removeItem?.(K_LC);
if (isF && pR !== bJ) LS.setItem(K_FCFG, bJ);
if (isF && !ho) { const nx = { ...ms, ...cb }; wCfg(nx); return normCfg(nx); }
let mut = false;
if (pO) for (const [k, v] of O.entries(cb)) if (k !== K_CS && SJ(pO[k]) !== SJ(v)) { O.assign(ms, expAlias({ [k]: v })); mut = true; }
if (ho) { O.assign(ms, expAlias(co)); mut = true; }
delete ms[K_CS];
if (mut || (!sP && sLC)) wCfg(ms);
return normCfg({ ...cb, ...ms });
} catch {
return normCfg({ ...stripMeta(b), ...stripMeta(ov) });
}
};

let baseCfg = { ...initialConfig };
delete baseCfg[K_FR];
delete baseCfg.__ackEpoch;
const K_WE = '__agPrismWriteEpoch', hEs = isO(W.__agEp) && W.__agEp;
const iWe = +W[K_WE] || 0, iAe = +initialConfig?.__ackEpoch || 0, mWe = mx(iWe, iAe);
const epS = hEs || (W.__agEp = { a: iAe, p: mWe });
if (iAe > epS.a) epS.a = iAe;
epS.p = mx(epS.p || 0, iWe, epS.a);
if (epS.p > iWe) W[K_WE] = epS.p;
let cfg = loadSettings(baseCfg, null, !!initialConfig?.[K_FR], !!(initialConfig?.[K_FR] && epS.p > epS.a));
let destroyed = false;
let internalDomMutating = false;
let pendHidS = false;



const dirtyAddedRoots = new Set();
const dColTgt = new Set();
const dirtyBgCmds = new Set();
const dTbRts = new Set();
const dirtyTableRoots = new Set();
let dirtyTableRemoved = false;
let mainObserver = null;
let lastFmCv = null;
let lastFormalCascadeId = '';
let lastStoreSnapKey = '';
const DIRTY_KEYS = 'f|t|r|s|a|c|b|o|l|tk|cf|g|m|mp'.split('|');
const dirtyFlags = {};
const clrS = (ex) => { for (const s of [dirtyAddedRoots, dColTgt, dirtyBgCmds, dTbRts, dirtyTableRoots, ex]) s?.clear(); };
const setAllDirty = (v) => { for (const k of DIRTY_KEYS) dirtyFlags[k] = v; };
setAllDirty(true);
const perfStats = {
lastSyncMs: 0,
syncCount: 0,
iconIncrementalRuns: 0,
iconFullRuns: 0,
};

const qSync = (ks) => { for (const k of ks) dirtyFlags[k] = true; scheduleSync(); };
const markAllDirty = () => setAllDirty(true);

const resolveWireSettingPair = (key, value) => {
const base = baseCfg || {};
for (const [a, b, boolStr] of ALIAS_PAIRS) if (key === a && b in base && !(a in base)) return [b, boolStr ? toOnOff(value) : value];
if (incS(spB('sidebarCompact|smoothCaret|contextMenu'), key) && isS(base[key])) return [key, toOnOff(value)];
if (key === K_PP) return [key, normPeriodicPicker(value)];
if ((incS(ONOFF_STR_KEYS, key) || key === K_SIF) && typeof value === 'boolean') return [key, toOnOff(value)];
if (key === 'palette' && value === 'claude') return ['palette', 'warm'];
if (key === 'mascot') return ['mascot', value === 'dual' ? 'crab' : value];
return [key, value];
};

const routeConfigDirtyFlags = (prevCfg, nextCfg, patch) => {
dirtyFlags.g = true;
for (const e of spB('tcr:performanceMode|batterySaver|themeId;tc:accentTone;cr:motionLevel|ignoreReducedMotion|language;t:themeOverride|palette|lightPreset|ambientIntensity|darkAura|darkAuraStyle|cornerStyle|chatFont|chatFontCustom|uiFontSize|codeFont|codeFontCustom|codeLigatures;c:composerRestyle|composerPrismRim|placeholderStyle|mascot|smoothCaret|telemetryModule;r:homeLayout|homeRipple|homeGlow|convRipple;s:sidebarRestyle|sidebarCompact|sidebarNavFold;l,tk:thoughtTranslate|thoughtTrigger|thoughtView', ';')) {
const [fs, ks] = spB(e, ':');
if (spB(ks).some((k) => prevCfg[k] !== nextCfg[k] || O.hasOwn(patch, k))) for (const f of incS(fs, ',') ? spB(fs, ',') : fs) dirtyFlags[f] = true;
}
};

const writeLsPatch = (patch) => safe(() => {
const saved = readLsObj(K_PR) || {};
O.assign(saved, patch); wCfg(saved); LS.removeItem?.(K_LC);
});
const getWriteEp = () => mx(+W[K_WE] || 0, epS.p);
const nextWriteEpoch = () => (W[K_WE] = epS.p = getWriteEp() + 1);
const wPd = new Map(), K_SR = '__agPrismSettingResolve';
let wSq = 1e6;
const finW = (id, ok, ack = 0) => { const e = wPd.get(id); if (!e) return; wPd.delete(id); cT(e.t); const nx = ok ? mx(e.ep, +ack || 0) : (wPd.size ? 0 : epS.p); if (nx > epS.a) epS.a = nx; e.res?.(!!ok); };
const pWR = isFn(W[K_SR]) ? W[K_SR] : 0;
const onWRes = (a, b) => { const o = isO(a) ? a : 0, id = +(o ? o.id : a), r = o || b; return wPd.has(id) ? (finW(id, r?.ok !== false, r?.epoch), true) : (pWR ? pWR(a, b) : false); };
safe(() => { W[K_SR] = onWRes; });
const syncDock = () => safe(() => wp('Dock')?.sync?.(normCfg(cfg)));
const sendWire = (obj) => new Promise((res) => { let id = 0; try { const send = W[cfg.binding] || wp('Setting') || W.__agClaudeStyleSetting; if (!isFn(send)) return res(false); const ep = nextWriteEpoch(); id = ++wSq; wPd.set(id, { ep, res, t: ST(() => finW(id, 0), 15000) }); const x = send(SJ({ id, ...obj, clientEpoch: ep })); if (isFn(x?.then)) x.then((r) => finW(id, r !== false && r?.ok !== false, r?.epoch), () => finW(id, 0)); } catch { if (id && wPd.has(id)) finW(id, 0); else res(false); } });
const emitWire = (key, value) => { const [wk, wv] = resolveWireSettingPair(key, value); return sendWire({ key: wk, value: wv }); };
const applyLocalPatch=(r)=>{const p={...cfg},c=expAlias(r);O.assign(baseCfg,stripMeta(c));cfg=normCfg({...cfg,...c});writeLsPatch(c);routeConfigDirtyFlags(p,cfg,c);if(lcStarted&&!destroyed)syncBatteryPowerGuard(true);applyRootAttrs();syncDock();};
const persistAndApplyConfigPatch=(r,e=null)=>{const hs=e===null&&isO(r)&&O.hasOwn(r,K_CS);if(!hs)applyLocalPatch(r);let p;if(e!==null)p=emitWire(e,r[e]);else{const m={};for(const[k,v]of O.entries(r||{})){const[wk,wv]=resolveWireSettingPair(k,v);m[wk]=wv;}p=O.keys(m).length?sendWire({action:'patch-batch',entries:m}):Promise.resolve(false);}if(hs)return p.then((ok)=>{if(ok&&!destroyed&&cfg[K_CS]===false){applyLocalPatch(r);scheduleSync();}return ok;});scheduleSync();return p;};

const saveSetting = (key, value) => persistAndApplyConfigPatch({ [key]: value }, key);
const saveSettingsBatch = (patchObj) => (isO(patchObj) ? persistAndApplyConfigPatch(patchObj, null) : Promise.resolve(false));
const saveSettingsBatchWithAck = saveSettingsBatch;

let natT=-1e9,natV='';
const N_EN=/^en(?:$|[-_])/i,trS=(v)=>isS(v)?v.trim():'';
const readNatI18n=()=>{const h=de();if(!h)return'';for(const x of[!ha(h,'data-ag-prism-lang-owned')&&(ga(h,'lang')||h.lang),safe(()=>W.chrome.i18n.getUILanguage())]){const s=trS(x);if(s&&!N_EN.test(s))return s;}if(dNow()-natT<5e3)return natV;natT=dNow();return natV=safe(()=>{const r=byId('root'),k=r&&O.keys(r).find(x=>x.startsWith('__reactContainer$')),q=k?[r[k]]:[];for(let i=0;q.length&&i<120;i++){const f=q.shift(),v=f?.memoizedProps?.value,z=v?.enabled===true&&isA(v.supportedLocales)&&trS(v.locale);if(z)return z;if(f?.child)q.push(f.child);if(f?.sibling)q.push(f.sibling);}})||'';};
const getLang = () => {
let raw = '';
for (const v of [cfg.language, cfg.lang, baseCfg?.language, baseCfg?.lang]) { const t = trS(v); if (t && lcw(t) !== 'auto') { raw = t; break; } }
if (!raw) raw = readNatI18n() || (typeof navigator !== 'undefined' && (navigator.language || navigator.languages?.[0])) || 'en';
if (isFn(i18nCore?.normalizeLanguage)) return i18nCore.normalizeLanguage(raw, 'en');
const low = lcw(raw).trim().replace(/_/g, '-');
return low.startsWith('zh') ? (/tw|hk|mo|hant/.test(low) ? 'zh-TW' : 'zh-CN') : /^pt(?:-|$)/.test(low) ? 'pt-BR' : low.match(/^(en|ja|ko|es|fr|de|tr|vi)(?:-|$)/)?.[1] || 'en';
};

const uiText = (lang = getLang()) => getLocalesMod()?.getUiStrings?.(lang) || {};
const isZh = () => { const l = getLang(); return l === 'zh-CN' || l === 'zh-TW'; };

const getEffPal = () => pickOf(cfg.palette === 'claude' ? 'warm' : cfg.palette, 'obsidian|warm|host', 'obsidian');
const getLightPreset = () => (cfg.lightPreset === 'alabaster' ? 'alabaster' : 'crystal');
const getBaseMotLvl = () => pickOf(cfg.motionLevel, 'off|subtle|standard|ultra', 'ultra');
const getMotLvl = () => (isBatterySavingActive() ? 'off' : getBaseMotLvl());
const curPm = () => normPerfMode(cfg[K_PM]);
const effPm = () => (isBatterySavingActive() ? 'performance' : curPm());
const syncEffBlurCss = (h) => h && tA(h, 'data-ag-cs-blur-p', effPm() === 'performance' && (ha(h, BLUR_ATTR) || ha(h, 'data-ag-pp-open')));
const getTargetFps = () => cfg.targetFps || (curPm() === 'performance' ? '180' : 'native');
const getMinFrameGapMs = () => {
const userGap = ({ native: 0, 60: 15.2, 120: 7.5 })[getTargetFps()] ?? 4.8;
const capGap = Number((gMod('__agPrismPerfCaps'))?.()?.minFrameGapMs || 0);
return capGap > userGap ? capGap : userGap;
};
const telCfg = () => [cfg.telemetryQuotaMode, String(cfg[K_TM] || ''), cfg[K_TSC] === true ? '1' : '0', String(cfg.telemetryCardOrder || '')];
const aoMode = (k) => pickOf(cfg[k], 'on|off', 'auto'), onOffMode = (k) => toOnOff(!isOff(cfg[k])), vmOf = () => (cfg.telemetryVialMode === 'bar' ? 'bar' : 'vial'), tvOf = () => (cfg.thoughtView === 'bilingual' ? 'bilingual' : 'immersive'), ltOf = () => (cfg.linkTarget === 'external' ? 'external' : 'builtin');
const getTelemetryMode = () => cfg.telemetryModule || 'auto', getThoughtTranslateMode = () => cfg.thoughtTranslate || 'off';
const getAccentTone = () => cfg.accentTone || 'follow', getCornerStyle = () => cfg.cornerStyle || 'balanced';
const getAmbientFloat = () => Number(cfg[K_AI] || '100') / 100;

const resolveAuraSpectrumMode = () => {
const acc = getAccentTone(), pal = getEffPal();
return acc !== 'follow' ? acc : pal === 'warm' || (pal === 'obsidian' && !isDarkTheme() && getLightPreset() === 'alabaster') ? 'warm' : 'default';
};

const _extT = (v) => !!(v && v !== 'classic');
const isExtTheme = () => ga(de(), 'data-ag-theme-id') === 'borealis' || _extT(ga(de(), 'data-ag-theme-id')) || _extT(cfg.themeId);
const isMascotEnabled = () => !isExtTheme() && cfg.features?.mascot !== false && cfg.mascot !== 'off' && cfg.mascot !== false, isStudioHome = () => !isExtTheme() && cfg.homeLayout === 'studio', isCompOn = () => !isExtTheme() && cfg.composerRestyle !== false, isPrismRimOn = () => isCompOn() && cfg.composerPrismRim !== false, isCaretOn = () => !isExtTheme() && cfg.smoothCaret !== false;

let _rmFn = null;
let _rmMql = null;
const motionReduced=()=>{if(getMotLvl()==='off'||isBatterySavingActive())return true;if(isFn(wp('ReducedMotion')))return!!wp('ReducedMotion')(D,W);if(cfg.ignoreReducedMotion||ga(de(),'data-ag-cs-ignore-rm')==='1')return false;if(typeof matchMedia!=='function')return false;if(_rmFn!==matchMedia||!_rmMql){_rmFn=matchMedia;_rmMql=matchMedia('(prefers-reduced-motion: reduce)');}return!!_rmMql?.matches;};

const isMotionStandardOrUltra = () => !isExtTheme() && !motionReduced() && incS(['standard', 'ultra'], getMotLvl());
const isMotionUltra = () => !isExtTheme() && !motionReduced() && getMotLvl() === 'ultra';

const canMountRealCanvas = (node) => {
try {
const cv = node?.ownerDocument?.createElement?.('canvas');
return !!(cv?.dataset && isFn(cv.getContext) && cv.getContext('2d'));
} catch { return false; }
};

const THOUGHT_ISOLATED_SELECTOR = '.ag-prism-thought-overlay, .ag-prism-thought-raw-toggle, [data-prism-ignore]';

const isThoughtIsolatedNode = (node) => {
const el = node ? (isElementLike(node) ? node : node[K_PE]) : null;
return !!(el && (clHas(el, 'ag-prism-thought-overlay') || clHas(el, 'ag-prism-thought-raw-toggle') || clHas(el, 'ag-prism-thought-body') || ha(el, 'data-prism-ignore') || cl(el, THOUGHT_ISOLATED_SELECTOR)));
};

const isMutAll = (m, fn) => {
if (!m) return false;
if (fn(m.target)) return true;
const a = m.addedNodes, r = m.removedNodes, al = a ? a.length : 0, rl = r ? r.length : 0;
if (!al && !rl) return false;
for (let i = 0; i < al; i++) if (!fn(a[i])) return false;
for (let i = 0; i < rl; i++) if (!fn(r[i])) return false;
return true;
};
const isThoughtMutationRecord = (m) => isMutAll(m, isThoughtIsolatedNode);

const isManagedThoughtPanel = (panel) => !!(isElementLike(panel) && (ha(panel, 'data-op-zh-ready') || ha(panel, 'data-op-zh-pending') || qs(panel, '.ag-prism-thought-overlay')));

const takeMo = (b) => (b?.discardMutations ? b.discardMutations() : mainObserver?.takeRecords && mainObserver.takeRecords());
let pendingReplayRecs = [], replayMicroQueued = false, replayBusRef = null;
const flushCoalescedReplay = () => {
  replayMicroQueued = false;
  const batch = pendingReplayRecs;
  const b = replayBusRef;
  pendingReplayRecs = [];
  replayBusRef = null;
  if (!destroyed && batch.length) (b?.replayRecords ? b.replayRecords(batch) : onRootMutations(batch));
};
const runGuardedMut = (fn) => {
const prev = internalDomMutating;
let b, pre;
if (!prev) pre = safe(() => takeMo(b = getDomBus()));
internalDomMutating = true;
try { return fn(); } finally {
if (!prev) safe(() => takeMo(b || (b = getDomBus())));
internalDomMutating = prev;
if (pre?.length) {
  for (let i = 0; i < pre.length; i++) pendingReplayRecs.push(pre[i]);
  if (b) replayBusRef = b;
  if (!replayMicroQueued) {
    replayMicroQueued = true;
    Promise.resolve().then(flushCoalescedReplay).catch(() => {});
  }
}
}
};

const setAttrIfChanged = (el, name, val) => { if (el && ga(el, name) !== val) sa(el, name, val); };
const tA = (e, k, on, v = '1') => { if (e) { if (on) setAttrIfChanged(e, k, v); else if (ha(e, k)) ra(e, k); } };
const isWpOn = () => { const h = de(), l = ga(h, 'data-ag-wp-live'); return ga(h, 'data-ag-prism-wallpaper') === 'on' || l === '1' || l === 'dark' || l === 'light'; };
const thOv = () => cfg.themeOverride || 'auto';
const isDarkTheme = () => {
const ov = thOv(); if (ov !== 'auto') return ov === 'dark';
const es = [D.body, de()], hasC = (s) => es.some((e) => spB(s).some((c) => clHas(e, c)));
if (hasC('theme-light|light-theme|light')) return false;
if (hasC('theme-dark|dark-theme|dark')) return true;
const ss = es.map((e) => csOf(e));
let cs = '';
for (let i = 0; i < 2; i++) cs += ' ' + lcw(es[i]?.style?.colorScheme || gp(es[i], 'color-scheme') || ss[i]?.getPropertyValue?.('color-scheme'));
if (incS(cs, 'light') !== incS(cs, 'dark')) return incS(cs, 'dark');
const mm = (t) => safe(() => W.matchMedia?.(`(prefers-color-scheme: ${t})`))?.matches, md = mm('dark');
if (mm('light') === true && md !== true) return false;
for (const st of ss) {
const m = String(st?.backgroundColor || '').match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
if (m && (m[4] === undefined || +m[4] > 0.05)) return 0.299 * m[1] + 0.587 * m[2] + 0.114 * m[3] < 140;
}
return md ?? true;
};



let cachedSvc = null, cachedStore = null, storeUnsub = null, storeDebounce = null;

const findFiber = (el) => {
const k = el && O.keys(el).find((s) => s.startsWith('__reactFiber$'));
return k ? el[k] : null;
};

const ensureHooks = (allowPartial) => {
if (cachedSvc && cachedStore) return { svc: cachedSvc, store: cachedStore };
const anchors = qaD(`${S_CV},${S_IB},${S_SBR},${_ts('new-conversation-button')},${S_HG}`);
for (const el of anchors) {
for (let f = findFiber(el); f && !(cachedSvc && cachedStore); f = f.return) {
const p = f.memoizedProps;
if (!cachedStore && isFn(p?.store?.getState)) cachedStore = p.store;
for (let d = f.dependencies?.firstContext; d; d = d.next) {
const v = d.memoizedValue;
if (!isO(v)) continue;
if (!cachedSvc && isFn(v.getCascadeTrajectory)) cachedSvc = v;
if (!cachedStore && isFn(v.store?.getState)) cachedStore = v.store;
}
}
if (cachedSvc && cachedStore) break;
}
if (cachedStore && !storeUnsub) {
storeUnsub = cachedStore.subscribe(() => {
if (destroyed || storeDebounce) return;
storeDebounce = ST(() => { storeDebounce = null; if (!destroyed) onStoreChanged(); }, 400);
});
}
return cachedSvc && cachedStore || (allowPartial && (cachedSvc || cachedStore)) ? { svc: cachedSvc, store: cachedStore } : null;
};

const stOf = () => ensureHooks(true)?.store?.getState?.();
const cidOfCs = (cs) => (cs?.type === 'active' ? strNe(cs.cascadeId) : cs?.type === 'subagent' ? strNe(cs.childConversationId) : '');
const getDisplayName = () => { const raw = String(stOf()?.userStatus?.name || '').trim(); return raw ? raw.split(/\s+/)[0] || raw : ''; };

const resolveCascadeId = (inputBox) => {
const cv = inputBox ? cl(inputBox, S_CV) : qsD(S_CV);
if (inputBox && !cv && cl(inputBox, S_HM)) return '';
if (cv) { const attrId = ga(cv, K_CID); if (attrId && attrId !== 'conversation') return attrId; }
const m = location.pathname.match(/\/c\/([0-9a-f-]{36})/i);
if (m) return m[1];
const readCid = (el, maxD) => { for (let f = findFiber(el), d = 0; f && d < maxD; f = f.return, d++) { const id = strNe((f.memoizedProps || f.pendingProps)?.cascadeId); if (id) return id; } return ''; };
const fromIn = readCid(inputBox, 60) || readCid(cv, 35);
if (fromIn) return fromIn;
return cv && !cl(inputBox, _ts('subagent-tab-conversation')) ? cidOfCs(stOf()?.conversation?.convoState) : '';
};

const S_ICB = _ts('input-cancel-button'), isSumRun = (s) => !!(s?.notFullyIdle || s?.hasActivity || s?.status === 2 || s?.hasRunningSubagents);
const sumOf = (st, id) => { const e = id && (st?.trajectorySummaries?.summaries?.[id] ?? st?.cascadeTrajectorySummaries?.[id]); return e?.summary || e || {}; };
let msRoot = null, msRig = null, msAnc = null, msOrch = null, msLastTier, msLastHostSleep = false, msActAt = 0;
const notifyMascot = (eventName, payload) => safe(() => msRig?.notify?.(eventName, payload || {}));
const getLightweightActiveInfo = (card) => {
if (!card) return null;
const inputBox = cl(card, S_IB), cv = cl(card, S_CV), cid = cv ? resolveCascadeId(inputBox) : '';
const sum = cid ? sumOf(stOf(), cid) : null;
const br = cid ? safe(() => gMod('__agPrismConvStateBridge')?.get?.(cid)) : null;
const tr = sum?.latestExecutorTerminationReason;
const isErr = !!(tr === 1 || tr === 'ERROR' || tr === 'EXECUTOR_TERMINATION_REASON_ERROR' || sum?.hasError || br?.state === 'error');
return { r: br?.waiting ? false : (!!qs(card, S_ICB) || isSumRun(sum)), e: isErr };
};

let crabRmT = 0, queuedCrabAnchor = null, lastQueuedRoofH = 48, prevRoofKind = '', hasTt = false;
const A_CA = 'data-ag-cs-crab-anchor', A_HC = 'data-ag-cs-has-crab', OWN_A = [['data-ag-no-i18n', ''], ['data-agi18n-ignore', 'true'], ['data-ag-owned', '1']];
const getMascotHop = () => gMod('__agPrismMascotHop'), syncRigPwr = () => safe(() => msRig?.syncPowerState?.());

const unmountCrab = () => {
crabRmT = cT(crabRmT);
safe(() => getMascotHop()?.cancelForStage?.(msRoot));
safe(() => msRig?.dispose?.());
msRoot?.[K_PE]?.removeChild(msRoot);
const hadCrabAttr = ha(de(), A_HC);
ra(msAnc, A_CA); tA(de(), A_HC, false);
msRoot = msRig = msAnc = msOrch = queuedCrabAnchor = null;
msLastTier = undefined; msLastHostSleep = hasTt = false; lastQueuedRoofH = 48; prevRoofKind = '';
if (hadCrabAttr) notifyComposerGeomDirty('mascot-unmount');
};

const isAttrHid = (e) => !!(e.hidden || ha(e, 'hidden') || ga(e, 'aria-hidden') === 'true');
const isHidSt = (s, z) => s && (s.display === 'none' || s.visibility === 'hidden' || (z ? Number(s.opacity) === 0 : String(s.opacity) === '0'));
const isElHiddenByStyle = (el) => !el || el.hidden || ga(el, 'aria-hidden') === 'true' || isHidSt(el.style, 0) || !!(isFn(W.getComputedStyle) && isHidSt(csOf(el), 1));
const isVisibleInTree = (el) => {
if (!el || el.isConnected === false) return false;
for (let c = el; c && c.nodeType === 1; c = c[K_PE]) {
if (isElHiddenByStyle(c)) return false;
if (c === D.body || c === de()) break;
}
const rs = isFn(el.getClientRects) ? safe(() => el.getClientRects()) : null;
if (rs && rs.length === 0) return false;
const r = rc(el);
return !(r && isF(r.width) && isF(r.height) && (r.width <= 0 || r.height <= 0));
};
const isHostWinterVisible = () => {
for (const ov of qaD(_ts('holiday-snow-overlay')) || []) {
if (!isVisibleInTree(ov)) continue;
if ((ov.children?.length || 0) > 0) {
const cv = qs(ov, 'canvas');
if (cv ? !isVisibleInTree(cv) : qs(ov, _ts('holiday-frost-dismiss-button'))) continue;
}
return true;
}
return false;
};
const syncCrab = (activeCard, activeInfo, modelInfo, yieldMode, roofH = 0, lRes, rRes, preWinter) => {
if (!isMascotEnabled() || isExtTheme()) return unmountCrab();
const html = de(), hop = getMascotHop();
if (!activeCard) {
safe(() => hop?.cancelForStage?.(msRoot));
msRoot?.[K_PE]?.removeChild(msRoot); syncRigPwr();
if (msAnc) { ra(msAnc, A_CA); msAnc = null; }
prevRoofKind = '';
if (ha(html, A_HC)) {
if (!destroyed) { if (!crabRmT) crabRmT = ST(() => { crabRmT = 0; if (!destroyed && !msAnc) runGuardedMut(() => ra(html, A_HC)); }, 220); }
else ra(html, A_HC);
}
return;
}
const winterNow = typeof preWinter === 'boolean' ? preWinter : isHostWinterVisible();
crabRmT = cT(crabRmT);
if (!msRoot) {
msRoot = mkEl('div'); msRoot.className = 'ag-cs-crab ag-cs-dual-stage';
sas(msRoot, [['data-mascot-stage', 'true'], ['aria-hidden', 'true'], ...OWN_A]);
}
const hc = queuedCrabAnchor || activeCard, ak = queuedCrabAnchor ? 'queued' : 'composer', prevP = msRoot[K_PE], prevAk = (prevP && ga(prevP, A_CA)) || prevRoofKind;
const commitAnc = () => {
if (msRoot[K_PE] !== hc) { ra(msAnc, A_CA); sa(hc, A_CA, ak); apCh(hc, msRoot); msAnc = hc; return true; }
setAttrIfChanged(hc, A_CA, ak);
return false;
};
let reattached = false;
const pIb = prevP ? cl(prevP, S_IB) : null, hIb = cl(hc, S_IB), sameIb = !!(pIb && hIb && pIb === hIb), hopBase = { stageEl: msRoot, motionLevel: getMotLvl(), reducedMotion: motionReduced(), doc: D, win: W };
const runVert = (fromAnchor, toAnchor, dir, deltaPx) => hop?.runVerticalRoofTransition?.({ ...hopBase, fromAnchor, toAnchor, direction: dir, deltaPx, onComplete: () => { if (!destroyed && dir === 'gravity-land') notifyMascot('roof-land', {}); } });
const isVertRoof = prevP && prevP !== hc && ((prevAk === 'composer' && ak === 'queued' && sameIb) || (prevAk === 'queued' && ak === 'composer' && (sameIb || prevP[K_IC] === false || prevP.hidden)));
const runHop = hop?.runMascotHopTransition, dirOf = (up) => (up ? 'hop-up' : 'gravity-land');
if (isVertRoof && isFn(hop?.runVerticalRoofTransition)) {
reattached = commitAnc();
runVert(prevP, hc, dirOf(ak === 'queued'), roofH > 0 ? roofH : lastQueuedRoofH || 48);
} else if (prevP && prevP !== hc && isFn(runHop)) {
if (!runHop.call(hop, { ...hopBase, fromAnchor: prevP, toAnchor: hc, anchorKind: ak, onCommitAnchor: () => { if (destroyed || !msRoot || isDis(hc)) return false; runGuardedMut(commitAnc); syncRigPwr(); return true; } })?.animated) reattached = commitAnc();
} else {
const ts = prevP === hc && hop?.getTransitionState?.();
if (ts?.active && !incS(['hop-up', 'gravity-land'], ts.phase) && isFn(runHop)) safe(() => runHop.call(hop, { ...hopBase, fromAnchor: prevP, toAnchor: hc }));
reattached = commitAnc();
const dh = M.abs(roofH - lastQueuedRoofH);
if (prevP === hc && ak === 'queued' && roofH > 0 && lastQueuedRoofH > 0 && dh >= 12) runVert(hc, hc, dirOf(roofH > lastQueuedRoofH), dh);
}
if (ak === 'queued' && roofH > 0) lastQueuedRoofH = roofH;
prevRoofKind = ak;
if (html) { const prevCrab = ha(html, A_HC); setAttrIfChanged(html, A_HC, '1'); if (!prevCrab) notifyComposerGeomDirty('mascot-mount'); }
const nextYield = yieldMode === 'peek' || yieldMode === 'leap' ? yieldMode : 'none';
tA(msRoot, 'data-ag-mascot-peek', nextYield === 'peek');
const isOrch = !!(modelInfo?.isOrchestrator), curTier = lcw(modelInfo?.tier), isHi = curTier === 'high' || curTier === 'xhigh';
const nextState = {
camp: modelInfo?.mascotCamp || modelInfo?.camp || 'gemini', mascot: cfg.mascot, streaming: !!(activeInfo?.r),
streamTier: isHi || isOrch ? 3 : 2, hasError: !!(activeInfo?.e), yieldMode: nextYield,
leapOffsetY: 0, popoverRightWidth: 0, leftReserveWidth: lRes || 0, rightReserveWidth: rRes || 0, miniPileEnabled: /minis$|\+m$/.test(cfg.mascot), orchestrator: isOrch, reducedMotion: motionReduced(), winter: winterNow,
};
const rigMod = gMod('__agDualMascotRig'), mountFn = rigMod && (rigMod.mountDualMascotStage || rigMod.createDualMascotRig), rigHash = rigMod?.__prismCodeHash || '';
if (msRig && rigMod && (msRig.__r !== rigMod || (rigHash && msRig.__h !== rigHash))) {
safe(() => (msRig.dispose || msRig.destroy)?.call(msRig));
msRig = null; msRoot[K_TC] = '';
}
if (!msRig && mountFn && canMountRealCanvas(msRoot)) {
msRig = safe(() => { const r = mountFn(msRoot, nextState); if (r) { r.__r = rigMod; r.__h = rigHash; } return r; }) || null;
} else {
safe(() => msRig?.setState?.(nextState));
if (reattached) syncRigPwr();
}
if (!reattached) {
if (msOrch !== null && msOrch !== isOrch) notifyMascot('orchestrator', { on: isOrch });
if (msLastTier !== undefined && msLastTier !== curTier && isHi) notifyMascot('effort-tier', { tier: curTier });
}
msOrch = isOrch; msLastTier = curTier;
const chatSleep = ga(html, 'data-ag-prism-mode') === 'chat';
if (msLastHostSleep !== chatSleep) { msLastHostSleep = chatSleep; notifyMascot('host-sleep', { sleep: chatSleep }); }
};

const mkDel = (res, ks, ext) => { const o = ext ? O.defineProperties({}, O.getOwnPropertyDescriptors(ext)) : {}; for (const k of spB(ks)) o[k] = (...a) => { const c = res(); return isFn(c?.[k]) ? c[k].apply(c, a) : null; }; return o; };
const HS_KS = 'wasHero|getScopeKey|getUsageRecordsCount|hasConnectedPanel|syncGreeting|renderHomePanel|unmountPanelSeat|parkPanelSeat|scheduleUsageRollupRefresh|flushUsageCacheNow|restoreGreetings|dispose';
const homeStudioFallback = { wasHero: () => false, getScopeKey: () => 'local', getUsageRecordsCount: () => 0, hasConnectedPanel: () => false };
const lastChReq = {};
const resolveManagedCtl = (getMod, key, fb, st, disp, cmp, mk) => {
const mod = getMod(), fn = mod?.[key];
if (!isFn(fn)) { if (st.i) disp(); return fb; }
if (st.i && st.m === mod && (!cmp || cmp(st))) return st.i;
if (st.i) disp();
if (destroyed) return fb;
st.m = mod;
return (st.i = fn({ ...baseCtlOpts, ...mk(st) }));
};
const dispCtl = (st, fn) => { const p = st.i; st.i = st.m = null; if ('u' in st) st.u = null; if (p) fn ? fn(p) : dstr(p); };
const hsSt = { m: null, i: null, u: null };
const disposeActiveHomeStudio = () => dispCtl(hsSt, (p) => (isFn(p.dispose) ? safe(() => p.dispose()) : spB('flushUsageCacheNow|unmountPanelSeat|restoreGreetings').forEach((k) => safe(() => p[k]?.()))));
const emitHostAction = (action) => { const fn = W[baseCfg?.binding || cfg?.binding || '__agPrismSetting']; if (isFn(fn)) try { fn(SJ({ action })); return true; } catch {} return false; };
const reqCh = (a, ok) => { const t = dNow(); if (!destroyed && t - (lastChReq[a] || 0) >= 1000 && ok() && emitHostAction(a)) lastChReq[a] = t; };
const reqHsCh = () => reqCh('request-home-studio-panel', () => isStudioHome() && qsD(S_HM));
const baseCtlOpts = { isDestroyed: () => destroyed, isDarkTheme, motionReduced, getMinFrameGapMs, canMountRealCanvas, setAttrIfChanged, runGuardedMut };
const mkCtl = (fn, opts, fb) => (isFn(fn) ? fn({ ...baseCtlOpts, ...opts }) : fb);
const hsMod = () => gMod('__agPrismHomeStudioPanel') || W.__agHomeStudioPanel || GT.__agHomeStudioPanel;
const resolveHomeStudioCtl = () => {
const uc = gMod('__agCsUsageCore') || null;
return resolveManagedCtl(hsMod, 'createHomeStudioPanelController', homeStudioFallback, hsSt, disposeActiveHomeStudio, (s) => s.u === uc || (s.u && !uc), (s) => ({ usageCore: (s.u = uc), storageUsageCacheKey: STORAGE_USAGE_CACHE_KEY, getHomeLayout: () => cfg[K_HL], getLang, uiText, getDisplayName, ensureHooks }));
};
const homeStudioCtl = mkDel(resolveHomeStudioCtl, HS_KS);
const refUsage = () => homeStudioCtl.scheduleUsageRollupRefresh(1800);
const rippleCtl = mkCtl(homeRippleMod?.createHomeRippleController, { rippleCore, isAllowed: () => !isExtTheme() && cfg.homeRipple !== false && cfg[K_HL] !== 'off', isGlowAllowed: () => !isExtTheme() && cfg.homeGlow !== false && cfg[K_HL] !== 'off', isConvAllowed: () => !isExtTheme() && cfg[K_CR] !== 'off', getConvLevel: () => (isExtTheme() ? 'off' : cfg[K_CR]), isConvRunning, getAmbientIntensity: getAmbientFloat, getAccentTone, getEffPal, onPointerPressMascot: (x) => { if (msRig && msRoot) safe(() => { const mr = rc(msRoot); if (mr) notifyMascot('ripple', { x: x - mr.left }); }); } }, {});
const convAuraCtl = mkCtl(convAuraMod?.createConvAuraController, { isHomeRippleEnabled: () => !isExtTheme() && getAmbientFloat() > 0, isMotionStandardOrUltra, getAmbientIntensity: getAmbientFloat, getSpectrumMode: resolveAuraSpectrumMode, isWindowFocused: () => (isFn(D.hasFocus) ? D.hasFocus() : !D.hidden), extPane: true, rippleCore }, { advancePhase: () => 'off' });
const HE_KS = 'sync|onThemeChange|destroy', hostEnhancerFallback = {}, heSt = { m: null, i: null };
const disposeActiveHostEnhancer = () => dispCtl(heSt);
const resolveHostEnhancerCtl = () => resolveManagedCtl(() => gMod('__agPrismHostEnhancer'), 'createHostEnhancerController', hostEnhancerFallback, heSt, disposeActiveHostEnhancer, null, () => ({ doc: D, win: W, getLang, t: (k) => (k ? uiText()[k] : uiText()), isConvRunning, getConfig: () => normCfg(cfg) }));
const hostEnhancerCtl = mkDel(resolveHostEnhancerCtl, HE_KS, { get getDebugState() { const c = resolveHostEnhancerCtl(); return c !== hostEnhancerFallback && isFn(c?.getDebugState) ? () => c.getDebugState() : undefined; } });

function isConvRunning(s, v) {
return !!(convAuraMod && isFn(convAuraMod.isConvRunning) && convAuraMod.isConvRunning(s, v));
}

let prismRimCtl = null;

const NO_PT = { x: -9999, y: -9999 };
const modelGlyphCtl = mkCtl(modelGlyphMod?.createModelGlyphCrystalController, { animatedIcons, getCrystalPrismCore: () => gMod('__agCrystalPrismCore'), isComposerRestyleEnabled: isCompOn, isZh, getLastPointerPos: () => (prismRimCtl ? prismRimCtl.getLastPointerPos() : NO_PT) }, { readButtonLabelWithoutGlyph: () => '', buildBrandMarkSvg: () => '', syncModelSelectorPanel: safe });

prismRimCtl = mkCtl(prismRimMod?.createPrismRimCanvasController, {
isAllowed: () => !isExtTheme(), getActiveCrystalTrack: () => modelGlyphCtl.getActiveCrystalTrack?.(), setCrystalPointerClient: (x, y) => modelGlyphCtl.setCrystalPointerClient?.(x, y),
onPointerActivity: (now) => { if (now - msActAt >= 2500) { msActAt = now; notifyMascot('activity', {}); } },
onComposerRimUpdate: (info) => safe(() => msRig?.setRimLight?.(info)),
}, { getLastPointerPos: () => NO_PT });

const smoothCaretCtl = mkCtl(smoothCaretMod?.createSmoothCaretController, { isEnabled: isCaretOn }, {});

const A_IC = 'data-ag-cs-icon-injected', cloneSvg = (k, s) => modelGlyphCtl.cloneCachedSvgElement?.(k, s);
const hostIcons = mkCtl(animatedIcons?.createHostIconController, {
  doc: D, win: W, getAnimatedIcons: () => gMod('__agAnimatedIcons'), getTpGuard,
  isMotionStandardOrUltra, isThoughtIsolatedNode, perfStats,
  cloneCachedSvgElement: cloneSvg,
  enqueueDeferredIcons: (items) => scCtl.enqueueDeferredIcons?.(items),
  ignoredDialogSel: '#' + SETTINGS_SEC_ID + ',#ag-prism-periodic-picker-root,' + S_DLG,
  effortBarSel: _ts('orchestrator-effort-bar'), inputBoxSel: S_IB, composerCardSel: S_CC,
}, {});
const applySingleHostIcon = (btn, iconName, origSvg, size, eqSig) => hostIcons.applySingle?.(btn, iconName, origSvg, size, eqSig);

const scCtl = mkCtl(streamChoreoMod?.createStreamChoreographyController, {
motionEngine, isMotionStandardOrUltra, isMotionUltra, isConvRunning, isThoughtIsolatedNode, isThoughtMutationRecord, isManagedThoughtPanel,
cloneCachedSvgElement: cloneSvg, buildBrandMarkSvg: (b, sz, tr, m) => modelGlyphCtl.buildBrandMarkSvg(b, sz, tr, m),
applySingleHostIcon, rippleCtl, convAuraCtl, notifyMascot, onComposerGeomChange: (r) => notifyComposerGeomDirty(r),
}, {
heroState: { wasInHome: false, wasInFormalConv: false, lastTriggerOrigin: null },
scheduleTransient: (fn, ms) => ST(fn, ms),
measureSidebarSelectionSnapshot: safe,
});
const scHs = scCtl.heroState, syncMP = (m) => safe(() => modelGlyphCtl.syncModelSelectorPanel?.(m)), syncWf = (s) => scCtl.syncWorkedForAutoUnfold?.(s), syncDs = () => scCtl.syncDualStreamEngine?.(), stSbRun = (r) => (!isExtTheme() ? scCtl.stampSidebarRowRunningImmediate?.(r) : false), trigLift = () => scCtl.triggerHomeLiftoffRippleBurst?.();
let lastThemeKey = '';
let lastAppliedLang = '';
let lastAppliedMotion = '';
let lastAppliedTelemetry = '';
let lastMetricsKey = '';
let lastAbsorbedSyncKey = '';
let lastCrystalPrismCore = null;
const MOTION_OFF_STYLE_ID = 'ag-prism-motion-off-css';

function flattenMainStyleSheet() {
if (typeof CSS !== 'undefined' && CSS.supports?.('selector(&)')) return;
const el = document.getElementById?.('ag-prism-css'), rules = el?.sheet?.cssRules, key = el?.getAttribute?.('data-ag-cs-css-hash') || CODE_HASH || '1';
if (!rules?.length || el.getAttribute?.('data-ag-cs-flat') === key + ':' + (el.textContent || '').length) return;
const scan = (s, st, fn) => { for (let i = st, q = ''; i <= s.length; i++) { const c = s[i]; if (c === '\\') i++; else if (q) { if (c === q) q = ''; } else if (c === '"' || c === "'") q = c; else if (fn(c, i)) return i; } return -1; };
const splitC = (s) => { const o = []; let d = 0, st = 0; scan(s, 0, (c, i) => { if (c === '(' || c === '[') d++; else if (c === ')' || c === ']') d--; else if ((!c || (c === ',' && !d)) && i >= st) { const t = s.slice(st, i).trim(); if (t) o.push(t); st = i + 1; } }); return o; };
const expIs = (s) => {
let br = 0, nd = 0; const stk = [];
const idx = scan(s, 0, (c, i) => { if (!c) return; if (c === '[') br++; else if (c === ']') br && br--; else if (!br) { if (c === '(') { const n = s.slice(i - 4, i) === ':not'; if (n) nd++; stk.push(n); } else if (c === ')') { if (stk.pop()) nd--; } else if (!nd && c === ':' && s.slice(i, i + 4) === ':is(') return 1; } });
if (idx < 0) return [s];
let d = 0;
const end = scan(s, idx + 3, (c) => (c === '(' ? (d++, 0) : c === ')' && !--d)), parts = end < 0 ? 0 : splitC(s.slice(idx + 4, end));
if (!parts?.length || parts.length > 40 || (parts.length === 1 && /[\s>+~]/.test(parts[0]))) return [s];
const pre = s.slice(0, idx), post = s.slice(end + 1), res = [];
for (const p of parts) for (const sub of expIs(pre + p + post)) if (res.push(sub) > 200) return [s];
return res;
};
const expSel = (s) => splitC(s).flatMap(expIs).join(',');
const walk = (rs, ps) => {
const out = [];
for (const r of rs) {
const tp = r.type, sl = r.selectorText, st = r.style?.cssText, cr = r.cssRules;
if (tp === 1) {
const sel = ps ? splitC(ps).flatMap((p) => splitC(sl).map((c) => { const fi = c.indexOf('&'); return fi < 0 ? p + ' ' + c : !fi && c.indexOf('&', 1) < 0 ? p + c.slice(1) : c.replace(/&/g, ':is(' + p + ')'); })).join(',') : sl;
if (st) out.push(expSel(sel) + '{' + st + '}');
if (cr?.length) out.push(...walk(cr, sel));
} else if (tp === 4 || tp === 12) {
const inner = walk(cr || [], ps);
if (inner.length) out.push((tp === 4 ? '@media ' : '@supports ') + r.conditionText + '{' + inner.join('\n') + '}');
} else if (!sl && st && ps) out.push(expSel(ps) + '{' + st + '}');
else if (r.cssText) out.push(r.cssText);
}
return out;
};
try { const flat = walk(rules, '').join('\n'); if (flat) runGuardedMut(() => { el.textContent = flat; el.setAttribute?.('data-ag-cs-flat', key + ':' + flat.length); }); } catch {}
  }

const qCaret = (a, b, c, d) => smoothCaretCtl.queue?.(a, b, c, d);
const invCaretLay = () => { const c = smoothCaretCtl; c.invalidateSelection?.(); (c.invalidateLayout || c.invalidateRects)?.(); };
const syncOwnedStyle = (id, on, css) => {
const el = byId(id);
if (!on) return el?.remove?.();
if (!el && css) {
const s = mkEl('style');
s.id = id; sa(s, 'data-ag-owned', '1');
s.textContent = css;
(D.head || de())?.appendChild?.(s);
}
};
const syncMotionOffStyle = (isOff) => syncOwnedStyle(MOTION_OFF_STYLE_ID, isOff, getDomBus()?.MOTION_OFF_SCOPED_CSS);
const refreshOpenUiForLanguage = () => {
const inHero = !!(qsD(`.agy-home ${S_HG}`));
if (inHero && isStudioHome() && !hsMod()) reqHsCh();
homeStudioCtl.syncGreeting(inHero);
if (inHero && isStudioHome()) { homeStudioCtl.renderHomePanel(true); const hp = qsD('.ag-cs-home-panel'); if (hp) sas(hp, [[A_PB, '1'], [A_PM, '1']]); }
syncComposers(null); ensureSettingsSection();
safe(() => { hostEnhancerCtl.onThemeChange?.(false); hostEnhancerCtl.sync?.(); });
syncAbsorbedModules(); syncMP(latestPrimaryModelInfo); ensurePulseBridge(true);
};
const syncMotionSpringTokens = () => {
const h = de();
if (!isFn(h?.style?.setProperty) || !isFn(motionEngine?.springLinear)) return;
safe(() => { const r = motionEngine.springLinear({ stiffness: 420, damping: 32, mass: 1 }), easing = isS(r) ? r : r?.easing; if (easing) { sp(h, '--ag-spring-sidebar-ease', easing); sp(h, '--ag-spring-sidebar-dur', `${rd((isO(r) && r.durationMs) || 300)}ms`); } });
};
function syncAbsorbedModules(force) {
const tel = getTel(), eff = wp('EffortSlider'), cp = gMod('__agCrystalPrismCore'), th = getTh(), thUi = wp('ThoughtSettingsUi');
const omni = wp('Omni'), meta = wp('OmniServerMeta') || null, sb = wp('Sidebar'), sbMeta = wp('SidebarMeta') || null;
const ctxMenu = getCtx(), hiInst = wp('HostI18n');
ownedCtxMenu = ctxMenu || null;
const motionLv = getMotLvl(), ctxEnabled = !isOff(cfg.contextMenu) && !destroyed, hiMode = aoMode('hostLocalization'), curLang = getLang();
const key = [VERSION, curLang, motionLv, getTelemetryMode(), ...telCfg(), vmOf(), aoMode('effortSliderModule'), onOffMode('effortMemory'), hiMode, +(cfg.compatSeeded === true), getThoughtTranslateMode(), cfg.thoughtTrigger === 'expand' ? 'expand' : 'preload', tvOf(), onOffMode('omniModule'), ltOf(), +(cfg.sidebarStudio === 'on'), +ctxEnabled, meta?.baseUrl || '', sbMeta?.version || '', ...[sbMeta?.serviceReady, tel, eff, cp, hiInst, th, thUi, omni, sb, ctxMenu].map((x) => +!!x)].join('|');
if (!force && key === lastAbsorbedSyncKey) return;
const crystalArrived = !!(cp && cp !== lastCrystalPrismCore);
lastCrystalPrismCore = cp || null;
lastAbsorbedSyncKey = key;
for (const x of [tel, eff, th]) safe(() => x?.sync?.(cfg));
if (crystalArrived) syncMP(latestPrimaryModelInfo);
safe(() => { if ((hiMode !== 'off' && !/^(?:zh-(?:CN|TW)|tr|vi|pt-BR)$/.test(curLang)) || (cfg[K_CS] === true && hiMode === 'off')) { dstr(hiInst); ra(de(), 'data-ag-prism-host-i18n'); } else hiInst?.setMode?.(hiMode); });
safe(() => (onOffMode('omniModule') === 'off' ? dstr(omni) : omni?.sync?.(cfg, meta)));
safe(() => sb?.sync?.(cfg, sbMeta)); safe(() => ctxMenu?.sync?.({ enabled: ctxEnabled, lang: curLang, motionLevel: motionLv }));
safe(() => byId(SETTINGS_SEC_ID)?.__prismMountThoughtUi?.());
}

const markRim = (d) => prismRimCtl.markDirty?.(d), invRim = () => { prismRimCtl.invalidateMetrics?.(); markRim(); };
let geomDirtyQueued = false, geomDirtyReason = '';
const notifyComposerGeomDirty = (reason = 'layout') => {
if (destroyed) return;
geomDirtyReason = reason || 'layout';
if (geomDirtyQueued) return;
geomDirtyQueued = true;
const flush = () => {
geomDirtyQueued = false;
if (destroyed) return;
const why = geomDirtyReason;
safe(() => prismRimCtl.invalidateGeometry?.(why));
safe(() => smoothCaretCtl.invalidateLayout?.());
safe(() => smoothCaretCtl.queue?.(false, false, false, true));
safe(() => wp('SnowEnhancer')?.invalidateRects?.());
const E_GD = 'ag-prism-composer-geom-dirty', d = { detail: { reason: why } };
safe(() => W?.dispatchEvent?.(isFn(W.CustomEvent) ? new W.CustomEvent(E_GD, d) : { type: E_GD, ...d }));
};
if (isFn(GT.queueMicrotask)) queueMicrotask(flush); else Promise.resolve().then(flush);
};
let tbOvTm = 0;
const syncTitleBarOv = (td, defer) => {
  const run = () => safe(() => wMod('__agPrismTitleBarOverlay')?.syncTitleBarOverlay?.({ win: W, doc: D, isDark: isDarkTheme(), palette: getEffPal(), lightPreset: getLightPreset(), teardown: td || isExtTheme() }));
  if (defer && !td && isExtTheme()) { tbOvTm = (cT(tbOvTm), ST(() => { tbOvTm = 0; if (!destroyed) run(); }, 420)); return; }
  tbOvTm = cT(tbOvTm); run();
};
let strictFocusCtl = null;
const syncStrictInputFocus = (active = !destroyed) => safe(() => {
const on = !!(active && !isOff(cfg[K_SIF]));
if (strictFocusCtl) { if (strictFocusCtl.isEnabled?.() !== on) strictFocusCtl.setEnabled?.(on); return; }
if (on) strictFocusCtl = wMod('__agPrismStrictInputFocus')?.mountStrictInputFocus?.({ win: W, doc: D, enabled: true }) || null;
});
let batteryPowerCtl = null, batterySyncDepth = 0;
const isBatterySaverOn = () => isOn(cfg.batterySaver);
const isBatterySavingActive = () => !!(!destroyed && isBatterySaverOn() && batteryPowerCtl?.isSaving?.());
const onBatterySaverStateChange = () => {
if (destroyed || batterySyncDepth > 0) return;
lastRootSig = ''; markAllDirty(); applyRootAttrs(true); syncDock(); runSync(true);
};
const syncBatteryPowerGuard = (active = !destroyed) => safe(() => {
const on = !!(active && isBatterySaverOn()), baseline = { motionLevel: getBaseMotLvl(), performanceMode: curPm() };
batterySyncDepth++;
try {
if (batteryPowerCtl) { batteryPowerCtl.updateBaseline?.(baseline); batteryPowerCtl.setEnabled?.(on); }
else if (on) batteryPowerCtl = wMod('__agPrismBatteryPowerGuard')?.mountBatteryPowerGuard?.({ win: W, doc: D, enabled: true, baseline, onStateChange: onBatterySaverStateChange }) || null;
} finally { batterySyncDepth--; }
});
const syncSnowEnh = () => {
const cur = wp('SnowEnhancer');
if (destroyed || isExtTheme()) return cur && (dstr(cur), delete W.__agPrismSnowEnhancer);
cur && cur.getStatus?.().status !== 'destroyed' ? cur.syncState?.() : (W.__agPrismSnowEnhancer = gMod('__agPrismSnowEnhancerFactory')?.mountHolidaySnowEnhancer?.({ root: W, doc: D, getDomBus: () => getDomBus(), onVisibilityChange: () => { if (!destroyed) qSync('c'); } }));
};
const getThemeKey = () => `${getEffPal()}|${getLightPreset()}|${isDarkTheme() ? 'd' : 'l'}|${thOv()}|${getAccentTone()}|${cfg[K_AI] || '100'}|${cfg.darkAura}|${cfg.darkAuraStyle}|${getCornerStyle()}`;
const CS_BASE_S = 'style|theme|theme-override|palette|light-preset|motion|perf-mode|target-fps|telemetry|telemetry-quota|effort-slider|effort-memory|thought-translate|accent|corners|scroll-bottom|code-font|ligatures|ambient|dark-aura|dark-aura-style|home|composer|logo-ink|sidebar|sidebar-compact|sb-fold|lang|telemetry-metrics|telemetry-speed-card|telemetry-card-order|telemetry-vial-mode|telemetry-vial';
const CS_BASE_K = spB(CS_BASE_S);
let lastRootSig = '', lastExtTheme = false;
const bindMot = () => safe(() => motionEngine?.bindMicroInteractions?.(W)) || null;
function applyRootAttrs(forceAbsorbed) {
const html = de();
if (!html) return;
const lang = getLang(), natL = readNatI18n(), mLv = getMotLvl(), pm = effPm(), themeOv = thOv(), thStr = isDarkTheme() ? 'dark' : 'light';
const tel = getTelemetryMode(), cn = getCornerStyle(), cf = cfg.codeFont || 'default', lig = isOn(cfg.codeLigatures) ? '1' : '0', igRm = !!cfg.ignoreReducedMotion, tvOn = getThoughtTranslateMode() !== 'off', tv = tvOf(), scOn = isCaretOn(), om = onOffMode('omniModule'), lt = ltOf(), vm = vmOf();
const tc = telCfg(), csV = ['1', thStr, themeOv, getEffPal(), getLightPreset(), mLv, pm, getTargetFps(), tel, tc[0], aoMode('effortSliderModule'), onOffMode('effortMemory'), getThoughtTranslateMode(), getAccentTone(), cn, cfg.scrollBottomMotion, cf, lig, String(getAmbientFloat()), cfg.darkAura, cfg.darkAuraStyle, cfg[K_HL], cfg.composer, cfg.logoInk === 'foreground' ? 'foreground' : 'accent', cfg.sidebar, toOnOff(cfg.sidebarCompact), cfg.sidebarNavFold, lang, tc[1], tc[2], tc[3], vm, vm];
const mtKey = [lang, cfg.chatFont, cfg.chatFontCustom, cfg.uiFontSize, cf, cfg.codeFontCustom, lig, cn, +isCompOn(), pm].join('|');
const rootSig = [csV, mtKey, natL, om, lt, cfg.sidebarStudio, +igRm, +isBatterySavingActive(), +tvOn, tv, +scOn, +isExtTheme(), +(cfg[K_SRST] !== false), +ha(html, BLUR_ATTR), +ha(html, 'data-ag-pp-open'), +!!D.hidden, cfg.customCss || ''].join('|');
if (!forceAbsorbed && rootSig === lastRootSig && ga(html, 'data-ag-cs-style') === '1') { syncAbsorbedModules(false); return; }
lastRootSig = rootSig;
runGuardedMut(() => {
const extThNow = isExtTheme();
for (let i = 0; i < CS_BASE_K.length; i++) if (!(extThNow && CS_BASE_K[i] === 'theme-override')) setAttrIfChanged(html, 'data-ag-cs-' + CS_BASE_K[i], csV[i]);
tA(html, 'data-ag-native-i18n', !!natL, natL);
if (D.body) { setAttrIfChanged(D.body, 'data-ag-cs-theme', thStr); setAttrIfChanged(D.body, 'data-ag-cs-theme-override', themeOv); }
for (const [k, v] of [['', VERSION], ['-omni', om], ['-link-target', lt], ['-sidebar-studio', cfg.sidebarStudio]]) setAttrIfChanged(html, 'data-ag-prism' + k, v);
if (cfg[K_SRST] === false) { tA(html, 'data-ag-cs-sidebar-collapsed', false); rmAll('.ag-cs-sidebar-glide-pill'); }
tA(html, 'data-ag-cs-cjk', isFn(i18nCore?.isCjkLanguage) ? i18nCore.isCjkLanguage(lang) : isZh());
tA(html, 'data-ag-cs-battery-saving', isBatterySavingActive());
tA(html, 'data-ag-cs-doc-hidden', !!D.hidden);
syncMotionOffStyle(mLv === 'off');
syncEffBlurCss(html);
if (D.hidden) setAttrIfChanged(html, 'data-ag-cs-blur-p', '1');
getDomBus()?.applyPerformanceMode?.(pm, D, W);
const igFn = wp('ApplyIgnoreReducedMotion');
if (isFn(igFn)) igFn(igRm, D, W);
else tA(html, 'data-ag-cs-ignore-rm', igRm);
safe(() => wMod('__agPrismFontCustomizer')?.applyCustomFonts?.(cfg, D));
safe(() => wMod('__agPrismCssMgr')?.sync?.(cfg));
syncSnowEnh();
syncAbsorbedModules(forceAbsorbed);
tA(html, 'data-ag-prism-thought-view', tvOn, tv);
syncCaretListeners(scOn);
const extTh = isExtTheme();
if (extTh !== lastExtTheme) { lastExtTheme = extTh; safe(() => { rippleCtl.sync?.(); convAuraCtl.sync?.(); if (extTh) { motionBinding?.unbind?.(); motionBinding = null; rmAll('.ag-cs-sidebar-glide-pill'); raCs('sidebar-collapsed|theme-override', html); raAll('data-ag-cs-row-running'); scCtl.flushAllStreamArtifacts?.(true); restoreAllHostAnimatedIcons(); unmountCrab(); homeStudioCtl.unmountPanelSeat?.(); syncTitleBarOv(true); } else { if (lcStarted && !motionBinding && isFn(W.addEventListener)) motionBinding = bindMot(); dirtyFlags.f = true; } invRim(); }); }
if (tel !== lastAppliedTelemetry) { const p = lastAppliedTelemetry; lastAppliedTelemetry = tel; if (p) ensurePulseBridge(tel !== 'off'); }
const rfO = () => { rippleCtl.refreshTheme?.(); convAuraCtl.sync?.(); convAuraCtl.refreshTheme?.(); invRim(); };
const mKey = `${mLv}|${+igRm}|${pm}`;
if (mKey !== lastAppliedMotion) {
const p = lastAppliedMotion; lastAppliedMotion = mKey;
if (p) safe(() => rippleCtl.sync?.());
rfO();
if (p) { dirtyFlags.c = true; syncHostAnimatedIcons(null); syncDs(); syncMP(latestPrimaryModelInfo); }
}
if (lang !== lastAppliedLang) { const p = lastAppliedLang; lastAppliedLang = lang; if (p) refreshOpenUiForLanguage(); }
const tKey = getThemeKey();
if (tKey !== lastThemeKey) { lastThemeKey = tKey; rfO(); safe(() => hostEnhancerCtl.onThemeChange?.()); syncTitleBarOv(false, extTh); }
else if (forceAbsorbed) syncTitleBarOv(false);
if (mtKey !== lastMetricsKey) { const h = lastMetricsKey !== ''; lastMetricsKey = mtKey; if (h) { invRim(); smoothCaretCtl.bumpMetricsEpoch?.(); qCaret(false, true, true); } }
});
}
const T_TK = 'interaction-takeover-card', T_RP = 'running-items-panel', T_QM = 'queued-messages-card', T_SQ = 'side-question-panel', T_SQC = 'side-question-card', T_AQO = 'ask-question-option', T_IN = 'input-box-notification-card', T_IP = 'inline-permission-card', T_CC = 'computer-confirmation-card', T_CP = 'computer-permissions-card', S_RP = _ts(T_RP), S_SUB = `${_ts('subagent-tab-conversation')},${_ts('side-question-tab-conversation')}`, S_OEB = _ts('orchestrator-effort-bar'), S_IGN_DLG = '#' + SETTINGS_SEC_ID + ',#ag-prism-periodic-picker-root,' + S_DLG;
const TK_SEL = `${_ts(T_TK)},${_ts(T_SQ)},.agy-takeover-frame`, S_AQO = _ts(T_AQO), A_Q = 'data-ag-cs-queued', A_QA = 'data-ag-queued-act', A_TK = 'data-ag-cs-takeover', A_TKO = A_TK + '-open', A_TT = 'data-ag-cs-top-toolbar', S_TB = _ts('input-box-bottom-toolbar'), A_PB = 'data-ag-cs-prism-box', A_PM = 'data-ag-cs-prism-mirror';
const findTkCards = (sc) => {
if (!sc) return [];
const out = [], seen = new Set(), add = (e) => { if (e && !seen.has(e)) { seen.add(e); out.push(e); } };
for (const e of qa(sc, TK_SEL)) { if (!e[K_PE] || !cl(e[K_PE], TK_SEL)) add(e); }
for (const o of qa(sc, S_AQO)) { const h = cl(o, TK_SEL) || cl(o, '.agy-takeover-card') || o[K_PE]; if (h && h !== sc && h !== D.body && !qs(h, S_IB)) add(h); }
return out;
};
const seenClrWraps = new WeakSet();
const setClr = (el, a, on, gap = '46px') => {
if (!el) return false;
let chg = false;
if (on) {
seenClrWraps.add(el);
if (ga(el, a) !== '1') { setAttrIfChanged(el, a, '1'); chg = true; }
const mb = gp(el, 'margin-bottom');
if (gap) { if (mb !== gap) { sp(el, 'margin-bottom', gap, 'important'); chg = true; } }
else if (mb) { rp(el, 'margin-bottom'); chg = true; }
} else if (ha(el, a)) { ra(el, a); rp(el, 'margin-bottom'); chg = true; }
return chg;
};
const isRunOpen = (el) => tidOf(el) === T_RP && incS(clsOf(el), 'grid-rows-[1fr]');
const csOf = (el, m) => { if (!el) return null; if (m?.has(el)) return m.get(el); let c = null; try { c = W.getComputedStyle?.(el) || null; } catch {} m?.set(el, c); return c; };
const styV = (el, p, m) => gp(el, p) || csOf(el, m)?.[p] || '';
const isCt = (el, m) => { const d = styV(el, 'display', m); return d === 'contents' || (!d && clHas(el, 'contents')); };
const isHidEl = (el, lay, m) => {
if (!isElementLike(el) || isAttrHid(el) || /(?:^|\s)(?:hidden|sr-only|grid-rows-\[0fr\]|h-0|max-h-0)(?:\s|$)/.test(clsOf(el))) return true;
const sd = gp(el, 'display'), sv = gp(el, 'visibility');
if (sd === 'none' || sv === 'hidden') return true;
const cs = !sd || !sv ? csOf(el, m) : null, dp = sd || cs?.display || '', vs = sv || cs?.visibility || '';
if (dp === 'none' || vs === 'hidden') return true;
if (dp === 'contents' || (!dp && clHas(el, 'contents')) || !lay || isRunOpen(el)) return false;
if (isFn(el.checkVisibility) && !el.checkVisibility()) return true;
const r = rc(el);
return !!(r && (r.height <= 1 || r.width <= 1));
};
const hasVisQ = (el, lay, d = 0, m = null) => {
if (!el || d > 4 || /(?:^|\s)ag-(?:cs|v2|prism|omni|pulse)-/.test(clsOf(el) + ' ' + (el.id || ''))) return false;
if (isHidEl(el, lay, m)) {
const p = lay && !isHidEl(el, false, m) && qs(el, S_RP);
if (!p || !isRunOpen(p)) return false;
for (let c = p; c && c !== el; c = c[K_PE]) if (isHidEl(c, false, m)) return false;
return true;
}
const t = tidOf(el);
if (t === T_RP) return incS(clsOf(el), 'grid-rows-[1fr]');
if (t === T_QM) return true;
const ch = chOf(el), clen = ch ? ch.length : 0;
if (!clen) return !!(el[K_TC] || '').trim() || /^(?:IMG|SVG|CANVAS|INPUT|TEXTAREA|BUTTON)$/.test(tagU(el));
const cn = el.childNodes;
if (cn) for (let i = 0; i < cn.length; i++) if (cn[i]?.nodeType === 3 && String(cn[i].nodeValue || '').trim()) return true;
for (let i = 0; i < clen; i++) if (hasVisQ(ch[i], lay, d + 1, m)) return true;
return false;
};
const findVisQueuedCard = (el, lay, m) => {
if (!el || isHidEl(el, lay, m)) return null;
const q = tidOf(el) === T_QM ? el : qs(el, _ts(T_QM));
if (!q || isHidEl(q, lay, m)) return null;
for (let c = q[K_PE]; c && c !== el; c = c[K_PE]) if (isHidEl(c, lay, m)) return null;
return q;
};
const qsOpenMdl = (d) => {
const ms = W.__agPrismModelSync, r = d || D;
if (ms?.findOpenPanel) return ms.findOpenPanel(r, MODEL_PANEL_SEL);
const ok = (p) => p && !isAttrHid(p) && !ha(p, 'inert') && ga(p, 'data-state') !== 'closed';
for (const p of qa(r, MODEL_PANEL_SEL)) if (ok(p)) return p;
const one = qs(r, MODEL_PANEL_SEL);
return ok(one) ? one : null;
};
const syncModelMenuRootAttrs = (panel) => {
const h = de();
if (panel) { h && setAttrIfChanged(h, 'data-ag-cs-model-menu', '1'); const ov = cl(panel, S_OVL); ov && setAttrIfChanged(ov, 'data-ag-cs-model-overlay', '1'); }
else { ra(h, 'data-ag-cs-model-menu'); raAll('data-ag-cs-model-overlay'); }
};
const measureTopToolbarZone = (tb, card, ib, m) => {
const cr = rc(card) || rc(ib), sw = rd(cr?.width || card?.offsetWidth || 0), spans = [];
if (!tb || !cr || sw <= 0) return [0, 0, 0];
for (const b of qa(tb, 'button,[role="button"],a')) {
const r = !isHidEl(b, false, m) && rc(b);
if (r && r.width > 1 && r.height > 1) {
const l = mx(0, r.left - cr.left), u = mn(sw, r.right - cr.left);
if (u > l + 1) spans.push([mx(0, l - 6), mn(sw, u + 8)]);
}
}
if (!spans.length) return [0, 0, 0];
spans.sort((a, b) => a[0] - b[0]);
let b0 = 0, b1 = 0, bw = 0, cur = 0;
for (const [l, u] of spans) { if (l - cur > bw) { b0 = cur; b1 = l; bw = l - cur; } if (u > cur) cur = u; }
if (sw - cur > bw) { b0 = cur; b1 = sw; bw = sw - cur; }
return bw < 104 ? [0, 0, 1] : [rd(b0), rd(sw - b1), 0];
};
const measureCardClr = (card, ib, isPrimary, m, pTk, skipLay) => {
if (!ib) return null;
const inSub = !!cl(ib, S_SUB), og = !inSub && isPrimary, ea = og && isMascotEnabled() && ga(de(), 'data-ag-prism-mode') !== 'chat';
const mo = !!(ea && qs(ib, '[role="listbox"],[role="option"],' + _ts('slash-command-menu')));
let _lay = skipLay || isExtTheme() ? false : undefined, low = false, visTk = false, queuedAnchor = null, queuedRoofH = 0, ttZ = [0, 0, 0], seenTt = false;
const getLay = () => (_lay ??= (card?.offsetHeight || rc(card)?.height || 0) > 0), sh = cl(card, S_IBX) || card[K_PE], ops = [];
const pushOp = (el, a, on, g = '46px') => ops.push([el, a, on, g]);
const pq = (el, ok) => { const on = ea && ok && !low; pushOp(el, A_Q, on); if (on) low = true; };
if (sh && sh !== ib) {
for (const ch of chOf(sh) || []) {
if (ch === card) break;
const p = tidOf(ch) === T_RP ? ch : qs(ch, S_RP);
if (p) pq(ch, !!(isRunOpen(p) && !isHidEl(ch, false, m) && !isHidEl(p, false, m)));
else {
const tb = tidOf(ch) === 'input-box-bottom-toolbar' ? ch : qs(ch, S_TB), ly = tb ? getLay() : false;
const ttOn = !!(ea && !seenTt && tb && !isHidEl(ch, ly, m) && !isHidEl(tb, ly, m));
if (ttOn) { seenTt = true; if (!skipLay) ttZ = measureTopToolbarZone(tb, card, ib, m); }
pushOp(ch, A_TT, ttOn, '');
}
}
for (const oldTt of qa(sh, '[' + A_TT + ']')) if (!ops.some(([el, a]) => a === A_TT && el === oldTt)) pushOp(oldTt, A_TT, false, '');
}
let stop = sh && sh !== ib ? sh : card;
while (stop?.[K_PE] && stop[K_PE] !== ib) stop = stop[K_PE];
const ibC = chOf(ib), stopIdx = ibC ? AF(ibC).indexOf(stop) : -1;
for (let i = stopIdx - 1; i >= 0; i--) {
const ch = ibC[i];
if (clHas(ch, 'hidden-if-empty') && ch.childNodes?.length === 0) { pq(ch, false); continue; }
const qCard = ea && !low && !queuedAnchor ? findVisQueuedCard(ch, getLay(), m) : null;
if (qCard) {
queuedAnchor = qCard;
if (getLay()) queuedRoofH = rd(qCard.offsetHeight || rc(qCard)?.height || 0);
pushOp(ch, A_Q, false);
continue;
}
pq(ch, hasVisQ(ch, getLay(), 0, m));
}
const slot = clHas(ib[K_PE], 'contents') ? ib[K_PE] : ib, wrap = slot[K_PE], scope = og ? (cl(ib, S_CV) || D) : wrap;
if (scope) {
const seen = new Set();
let all = findTkCards(scope);
if (og && !all.length && scope !== D) all = findTkCards(D).filter((c) => isTkInScope(c, scope));
for (let i = all.length - 1; i >= 0; i--) {
const c = all[i]; if (!inSub && cl(c, S_SUB)) continue;
let tgt = c, hid = false;
for (let cur = c, d = 0; cur && cur !== scope && cur !== D.body && d < 5; cur = cur[K_PE], d++) {
if (isHidEl(cur, false, m)) hid = true;
if (wrap && cur[K_PE] === wrap && cur !== slot && !isCt(cur, m) && !qs(cur, S_IB)) tgt = cur;
}
if (tgt === c) {
const p = c[K_PE];
if (p && p !== scope && p !== wrap && p !== D.body && p !== ib && !tidOf(p) && chOf(p)?.length === 1 && !isCt(p, m) && !qs(p, S_IB)) {
const pos = styV(p, 'position', m);
if (!(pos ? pos === 'absolute' || pos === 'fixed' : /(?:^|\s)(?:absolute|fixed)(?:\s|$)/.test(clsOf(p)))) tgt = p;
}
}
if (!hid) visTk = true;
if (seen.has(tgt)) continue;
const on = ea && !hid && !low;
if (og && on) pTk?.add(tgt);
if (og || !pTk?.has(tgt)) pushOp(tgt, A_TK, on, tgt === c && (tidOf(c) === T_TK || clHas(c, 'agy-takeover-frame')) ? '52px' : '46px');
if (on) low = true;
seen.add(tgt);
}
for (const s of qa(scope, '[' + A_TK + ']')) if (!seen.has(s) && (inSub || !cl(s, S_SUB)) && (og || !pTk?.has(s))) pushOp(s, A_TK, false);
}
return { ib, mo, ops, og, tko: og && ea && visTk, qa: queuedAnchor, qh: queuedRoofH, tt: seenTt, ttZ };
};
const syncCrabClearance = (p) => {
if (!p) return;
tA(p.ib, 'data-ag-cs-menu-open', p.mo);
let chg = false;
for (const [el, a, on, g] of p.ops) if (setClr(el, a, on, g)) chg = true;
if (p.og) tA(de(), A_TKO, p.tko);
if (chg) notifyComposerGeomDirty('mascot-clearance');
};

let actPane = null, activeConvView = null, lastNotifiedPaneCard = null, lastNotifiedConvView = null, lastNotifiedCid = '';
const lastModelByCard = new WeakMap();
const isLmCard = (c) => !isDis(c) && !cl(c, S_SUB) && !c.hidden && c.style?.display !== 'none';
const isLiveMainConv = (v) => isLmCard(v) && !cl(v, S_HM) && !qs(v, S_HM);
const pruneDeadConv = () => { if (!activeConvView || isLiveMainConv(activeConvView)) return; activeConvView = null; };
const isTkInScope = (e, sc) => !cl(e, S_SUB) && !(sc && cl(e, S_CV) && cl(e, S_CV) !== sc);
const findCardForTarget = (t) => {
if (!t?.closest) return null;
const qCC = `${S_IBCC},${S_CC}`, c0 = cl(t, S_CC) || qs(cl(t, S_IB), S_CC);
if (isLmCard(c0)) return c0;
for (const s of [S_CV, '[data-tiling-pane]', '[data-side-panel-body]']) {
const h = cl(t, s), c = h && (s !== S_CV || !cl(h, S_SUB)) ? qs(h, qCC) : null;
if (isLmCard(c)) return c;
}
const tk = cl(t, TK_SEL);
if (tk && !cl(tk, S_SUB)) for (let p = tk[K_PE], d = 0; p && p !== D.body && d < 5; p = p[K_PE], d++) {
const pt = tidOf(p); if (pt === 'aux-pane-split' || pt === 'sidebar-split') break;
const c = qs(p, qCC); if (isLmCard(c)) return c;
}
return null;
};
const findConvForTarget = (t, fb) => {
const cv = cl(t, S_CV) || cl(fb, S_CV) || qs(cl(t, '[data-tiling-pane]'), S_CV) || null;
return isLiveMainConv(cv) ? cv : null;
};
const canHopFocus = (target, targetCard, currentCard, cards) => { const fn = getMascotHop()?.shouldTransferMascotFocus; return !isFn(fn) || !!fn({ target, targetCard, currentCard, cards, doc: D })?.allow; };
const setPbHost = (h) => safe(() => (pbInst || W.__agCsPulseBridgeInst)?.setActiveHost?.(h));
const notifyActivePaneModules = (card, cv, force) => {
const nc = isLmCard(card) ? card : null, nv = isLiveMainConv(cv) ? cv : findConvForTarget(nc, nc);
const nextCid = (nv && (ga(nv, K_CID) || resolveCascadeId(nv))) || (nc && resolveCascadeId(nc)) || '';
const cidChanged = nextCid !== lastNotifiedCid;
if (!force && !cidChanged && nc === lastNotifiedPaneCard && nv === lastNotifiedConvView) return;
lastNotifiedPaneCard = nc; lastNotifiedConvView = nv; lastNotifiedCid = nextCid;
const anc = nv || nc;
if (nv) safe(() => convAuraCtl.setActiveView?.(nv));
if (anc && getTelemetryMode() !== 'off') {
const bar = safe(() => {
const tel = getTel();
if (!tel) return null;
const hit = tel.setActiveBar?.(anc) || tel.getBarForView?.(anc) || null;
if (force || cidChanged) tel.refresh?.({ immediate: true, ...(nextCid ? { cascadeId: nextCid } : {}) });
return hit;
}) || null;
setPbHost(bar || anc);
}
if ((force || cidChanged) && pbInst && isFn(pbInst.sync)) safe(() => void pbInst.sync());
};
const trackActivePaneFromTarget = (t, sched = true) => {
if (destroyed || !t?.closest || cl(t, S_IGN_DLG)) return false;
const nc = findCardForTarget(t), nv = findConvForTarget(t, nc);
if (!nc && !nv) return false;
const chg = (nc && nc !== actPane) || (nv && nv !== activeConvView);
if (!chg) return false;
if (nc && isMascotEnabled() && !canHopFocus(t, nc, actPane || msAnc, AF(qaD(S_IBCC)).filter(isLmCard))) return false;
if (nc) actPane = nc;
if (nv) activeConvView = nv;
notifyActivePaneModules(actPane, activeConvView); if (sched) qSync('c'); return true;
};
const resolveActivePrimaryCard = (cards) => {
if (!cards?.length) { actPane = null; pruneDeadConv(); return null; }
if (actPane && incS(cards, actPane) && isLmCard(actPane)) return actPane;
const hop = getMascotHop(), ac = findCardForTarget(D.activeElement);
const acOk = ac && incS(cards, ac) && canHopFocus(D.activeElement, ac, null, cards);
const pick = (acOk ? ac : null) || cards.find((c) => !cl(c, S_SUB) && !hop?.isSidePanelElement?.(c)) || cards.find((c) => !cl(c, S_SUB)) || cards[0] || null;
actPane = pick && !cl(pick, S_SUB) ? pick : null;
const cv = findConvForTarget(actPane, actPane);
if (cv) activeConvView = cv; else pruneDeadConv();
return pick;
};

let latestPrimaryModelInfo = null, latestPaneModelMap = new Map(), lastSyncedAwaitingDecision = null, lastSyncedHasError = false;
const detDecTk = (m, sc, incAttr) => {
if (sc && isLiveMainConv(sc)) for (const el of findTkCards(sc)) if (!cl(el, S_SUB) && !isHidEl(el, false, m)) return true;
for (const el of incAttr ? [...findTkCards(D), ...qaD(`[${A_TK}="1"]`)] : findTkCards(D)) if (isTkInScope(el, sc) && !isHidEl(el, false, m)) return true;
return false;
};
const measureComposerSnowTops = (cs, skipLay) => {
if (skipLay || !cs?.length) return null;
let out = null, on = isCompOn();
for (const c of cs) {
const sh = cl(c, S_IBX);
if (!sh || !qs(sh, _ts('holiday-snow-overlay'))) continue;
const cr = on && !(isF(c.offsetTop) && (!c.offsetParent || c.offsetParent === sh)) ? rc(c) : 0, sr = cr && rc(sh);
const top = !on ? 0 : cr && sr ? rd(mx(0, cr.top - sr.top)) : isF(c.offsetTop) ? rd(c.offsetTop) : 0;
(out || (out = [])).push([sh, top > 0 ? top + 'px' : '']);
}
return out;
};
const measureCrabClearanceAll = (skipLay) => {
if (isExtTheme()) return null;
const mascotOn = isMascotEnabled();
const cs = AF(qaD(S_IBCC)), pc = resolveActivePrimaryCard(cs), pv = findConvForTarget(pc, pc), m = new Map(), sn = measureComposerSnowTops(cs, skipLay);
if (!mascotOn) return { cs, pc, pv, sn, ad: detDecTk(m, pv) };
const wv = !skipLay ? isHostWinterVisible() : undefined;
const pTk = new Set(), bc = new Map();
for (const c of pc ? [pc, ...cs.filter((x) => x !== pc)] : cs) bc.set(c, measureCardClr(c, cl(c, S_IB), c === pc, m, pTk, skipLay));
const ad = detDecTk(m, pv);
return { cs, pc, pv, sn, bc, ad, awA: ad || detDecTk(m, pv, true), wv };
};
const syncConvAuraSemantics = (activeInfo, preAwaiting) => {
if (!isFn(convAuraCtl.setSemanticState)) return;
const awaitingNow = typeof preAwaiting === 'boolean' ? preAwaiting : detDecTk(), errNow = !!(activeInfo?.e), freshErrorEdge = errNow && !lastSyncedHasError;
lastSyncedHasError = errNow;
if (awaitingNow !== lastSyncedAwaitingDecision || freshErrorEdge) { lastSyncedAwaitingDecision = awaitingNow; convAuraCtl.setSemanticState({ awaitingDecision: awaitingNow ? true : null, hasError: freshErrorEdge }); }
};
const clrPb = (e) => { ra(e, A_PB); rp(e, '--ag-px'); rp(e, '--ag-py'); };
const Q_RIM_SEL = '[data-testid="queued-messages-card"], [data-testid="interaction-takeover-card"]';
const A_TC = 'data-ag-cs-top-card', TOP_CARD_TIDS = new Set([T_IN, T_IP, T_CC, T_CP]);
const TOP_SB_RE = /(?:scroll\s*to\s*top|back\s*to\s*top|\u9876\u90e8|\u9802\u90e8|\u5148\u982d|\ub9e8\s*\uc704|arriba|haut|oben|yukari|len\s*dau|topo)/i;
const isScrollTopBtn = (e) => {
if (!e) return false;
const c = clsOf(e) || String(ga(e, 'class') || '');
if (clHas(e, 'bottom-4') || /\bbottom-\d+\b/.test(c)) return false;
if (clHas(e, 'top-4') || /\btop-\d+\b/.test(c)) return true;
if (TOP_SB_RE.test(`${ga(e, 'aria-label') || ''} ${ga(e, 'title') || ''} ${tidOf(e)}`) || (e.style?.top && !e.style?.bottom)) return true;
const d = ga(qs(e, 'path'), 'd') || '';
return Boolean(d && incS(d, 'L480-780') && !incS(d, 'L480-180'));
};
const A_CO = 'data-ag-cs-comp-overflow', A_CTK = 'data-ag-cs-comp-takeover', S_TK_OV = `${_ts(T_TK)},.agy-takeover-frame`;
let hadQueuedPrism = true, hadOvMirrors = true, hadClassicComp = true;
const syncQueuedPrismBoxes = () => {
const allow = isPrismRimOn() && ga(de(), 'data-ag-prism-mode') !== 'chat', AR = 'data-ag-cs-prism-reflect';
if (!allow && !hadQueuedPrism) return;
const qCards = qaD(`${Q_RIM_SEL},${_ts(T_SQ)},${_ts(T_SQC)},${_ts(T_IN)},${_ts(T_IP)},${_ts(T_CC)},${_ts(T_CP)},.agy-takeover-frame`), sbBtns = qaD('.agy-scroll-bottom');
if (!qCards?.length && !sbBtns?.length) { if (!allow) hadQueuedPrism = false; return; }
let anyNew = false, anyOff = false;
const setBox = (el, on, onFn, offA) => {
if (on) {
if (ga(el, A_PB) !== '1' || ga(el, AR) !== 'bottom') anyNew = true;
onFn?.();
sas(el, [[A_PB, '1'], [AR, 'bottom']]);
} else if (ha(el, A_PB) || ha(el, AR) || (offA && ha(el, offA))) { clrPb(el); ra(el, AR); if (offA) ra(el, offA); anyOff = true; }
};
for (const q of qCards) {
if (q[K_PE] && cl(q[K_PE], S_TK_OV)) { if (ha(q, A_TC)) ra(q, A_TC); continue; }
setBox(q, allow && !cl(q, S_SUB), () => { if (TOP_CARD_TIDS.has(tidOf(q))) setAttrIfChanged(q, A_TC, '1'); }, A_TC);
}
for (const sb of sbBtns) setBox(sb, allow && !isScrollTopBtn(sb), () => { if (ha(sb, A_PM)) ra(sb, A_PM); });
hadQueuedPrism = allow;
if (anyNew) { const mn = prismRimCtl.mountNewBoxes; mn ? mn() : invRim(); }
else if (anyOff) invRim();
};
const isScrollOv = (el) => prismRimMod?.isScrollableBox?.(el) ?? (el.scrollTop > 0 || (el.clientHeight > 0 && el.scrollHeight > el.clientHeight + 2));
const syncPopupOverlayMirrors = () => {
if (!isPrismRimOn()) {
if (hadOvMirrors) {
hadOvMirrors = false;
let cln = 0;
qaE(D, `${S_OVL}[${A_PM}="1"]`, (ov) => { clrPb(ov); ra(ov, A_PM); cln = 1; });
if (cln) markRim();
}
return;
}
const isExt = getTpGuard()?.isForeignPluginNode;
if (isExt) for (const n of qaD('[role="menu"],div[role="dialog"],.ces-ag-effort-row')) if (ga(n, 'data-ag-ext-plugin') !== '1' && isExt(n)) sa(n, 'data-ag-ext-plugin', '1');
const ovs = qaD(S_OVL);
if (!ovs?.length) return;
let touched = false;
for (const ov of ovs) {
if (isExt?.(ov)) { setAttrIfChanged(ov, 'data-ag-ext-plugin', '1'); continue; }
if (ha(ov, 'data-hover-card-popup') || tidOf(ov) === T_MS || (ga(ov, 'role') !== 'menu' && !clHas(ov, 'max-h-48'))) continue;
if (isScrollOv(ov)) { if (ha(ov, A_PB) || ha(ov, A_PM)) { clrPb(ov); ra(ov, A_PM); touched = true; } continue; }
if (ga(ov, A_PB) !== '1' || ga(ov, A_PM) !== '1') { sas(ov, [[A_PB, '1'], [A_PM, '1']]); touched = true; }
hadOvMirrors = true;
}
if (touched) markRim();
};

let hadCrabClearance = true, hasSnowOff = false;
const clearCrabClearance = () => {
let chg = false;
for (const a of [A_Q, A_TK, A_TT]) qaE(D, `[${a}]`, (e) => { if (setClr(e, a, false)) chg = true; });
raAll('data-ag-cs-menu-open');
if (chg) notifyComposerGeomDirty('mascot-clearance-clear');
};
function syncComposers(measured, skipSparks) {
if (isExtTheme()) {
if (hadCrabClearance) { hadCrabClearance = false; clearCrabClearance(); ra(de(), A_TKO); }
if (hadClassicComp) { hadClassicComp = false; qaE(D, `[${A_PB}="1"]`, clrPb); raAll('data-ag-cs-placeholder'); syncQueuedPrismBoxes(); }
if (!measured || measured.sw || measured.cidSwitched || measured.full) {
const pc = resolveActivePrimaryCard(AF(qaD(S_IBCC))), tagFr = getTpGuard()?.tagNativeFooterRight;
if (pc) notifyActivePaneModules(pc, findConvForTarget(pc, pc));
if (tagFr) qaE(D, '.agy-composer-footer', tagFr);
}
return;
}
hadClassicComp = true;
const cp = measured?.cp || measureCrabClearanceAll(), { cs: cards, pc, pv, bc, sn } = cp, ui = uiText(getLang()), mascotOn = !!bc, mg = modelGlyphCtl;
const snCtl = wp('SnowEnhancer');
if (sn) {
let any = 0, chg = 0;
for (const [sh, v] of sn) {
const cur = gp(sh, A_SN);
if (v) { any = 1; if (cur !== v) { sp(sh, A_SN, v); chg = 1; } } else if (cur) { rp(sh, A_SN); chg = 1; }
tA(sh, 'data-ag-cs-snow-off', !!v);
}
hasSnowOff = !!any;
safe(() => { snCtl?.syncOverlays?.(); chg && snCtl?.invalidateRects?.(); });
} else if (!measured?.cp) { hasSnowOff = false; safe(() => snCtl?.syncOverlays?.()); }
if (!bc && hadCrabClearance) { clearCrabClearance(); ra(de(), A_TKO); }
hadCrabClearance = mascotOn;
if (!measured) syncModelMenuRootAttrs(qsOpenMdl(D));
if (!pc || cl(pc, S_SUB)) tA(de(), A_TKO, false);
const inHomeCtx = !!qsD(S_HM), basePathCtx = (inHomeCtx ? 'H:' : 'C:') + (W.location?.pathname || ''), paneModelMap = new Map();
let primaryModelInfo = null, modelShifted = false;
for (const card of cards) {
const inputBox = cl(card, S_IB), zLayer = cl(inputBox, '.z-10'), isPrimary = card === pc, inSubCard = !!cl(card, S_SUB);
if (zLayer) setAttrIfChanged(zLayer, 'data-ag-cs-input-layer', '1');
const wantPrismBox = isPrismRimOn() && isLmCard(card);
if (wantPrismBox) {
if (ga(card, A_PB) !== '1') { sa(card, A_PB, '1'); markRim(); }
} else if (ha(card, A_PB)) {
clrPb(card); invRim();
}
if (bc) syncCrabClearance(bc.get(card));
const p = qs(card, 'div.relative.w-full p.pointer-events-none');
tA(p, 'data-ag-cs-placeholder', isCompOn() && cfg[K_PS] === 'studio', ui.studioPlaceholder || 'How can I help you today?');
const modelBtn = qs(card, _ts('model-selector-trigger')), mInfo = mg.syncModelGlyphOnButton?.(modelBtn);
if (mInfo && !inSubCard) {
if (isPrimary) primaryModelInfo = mInfo;
const cardCv = cl(card, S_CV), cardPane = cl(card, '[data-tiling-pane]'), paneBrand = mInfo.brand || 'gemini';
if (cardCv) paneModelMap.set(cardCv, mInfo);
for (const el of [cardCv, cardPane]) if (el) setAttrIfChanged(el, 'data-ag-cs-pane-camp', paneBrand);
const cleanLbl = mg.readButtonLabelWithoutGlyph(modelBtn);
if (cleanLbl) {
const normLbl = mg.normalizeModelEffortLabel?.(cleanLbl) ?? cleanLbl, modelSig = `${mInfo.brand}:${lcw(normLbl)}`;
const cardCid = ga(cardCv, K_CID) || ga(cl(card, `[${K_CID}]`), K_CID) || '';
const cardCtx = basePathCtx + (cardCid ? '#' + cardCid : '');
const dd = ga(modelBtn, 'data-disabled'), prev = lastModelByCard.get(card);
if (!prev || prev.ctx !== cardCtx || modelSig !== prev.sig) {
lastModelByCard.set(card, { sig: modelSig, ctx: cardCtx });
if (prev && prev.ctx === cardCtx && !(modelBtn.disabled || ha(modelBtn, 'disabled') || ga(modelBtn, 'aria-disabled') === 'true' || (dd != null && dd !== 'false'))) {
if (isPrimary) modelShifted = true;
if (isMotionUltra()) scCtl.triggerHeroDFiberPulse?.(card, modelBtn, mInfo.brand);
}
}
}
}
}
syncQueuedPrismBoxes();
const tagFr = getTpGuard()?.tagNativeFooterRight;
if (tagFr) qaE(D, '.agy-composer-footer', tagFr);
latestPrimaryModelInfo = primaryModelInfo;
latestPaneModelMap = paneModelMap;
if (pc || pv) notifyActivePaneModules(pc, pv);
const pPl = bc?.get(pc), pO = readOpenPulseCardState();
const pCov = !!(pO.o && (!pO.h || !pv || hasIn(pv, pO.h) || hasIn(pc, pO.h)));
const onCardRoof = !pPl?.qa, ttZ = onCardRoof && pPl?.ttZ ? pPl.ttZ : [0, 0, 0];
hasTt = !!(mascotOn && onCardRoof && pPl?.tt);
const mascotShouldPeek = cp.awA || pPl?.tko || pPl?.mo || ttZ[2] || pPl?.ops?.some(([, a, o]) => o && a !== A_TT) || pCov || ga(de(), 'data-ag-pp-open') === '1';
const activeInfoForCrab = getLightweightActiveInfo(pc);
queuedCrabAnchor = pPl?.qa || null;
syncCrab(pc, activeInfoForCrab, primaryModelInfo, mascotShouldPeek ? 'peek' : 'none', pPl?.qh || 0, ttZ[0], ttZ[1], cp?.wv);
syncConvAuraSemantics(activeInfoForCrab, cp.ad);
if (modelShifted) notifyMascot('model-shift');
syncMP(primaryModelInfo);
if (!skipSparks) scCtl.syncThinkingSparks?.(primaryModelInfo, paneModelMap);
measured && 'cl' in measured ? smoothCaretCtl.applyMutations?.(measured.cl, false) : smoothCaretCtl.sync?.(false, false, false);
}



const restoreAllHostAnimatedIcons = () => hostIcons.restoreAll?.();
const syncHostAnimatedIcons = (roots) => (!isExtTheme() ? hostIcons.sync?.(roots) : undefined);
const HOST_BTN_QUERY = 'button,[role="button"],a' + _ts('new-conversation-button');
const isHostButtonCandidate = (el) => {
  if (!isElementLike(el)) return false;
  const tag = tagU(el);
  return tag === 'BUTTON' || ga(el, 'role') === 'button' || (tag === 'A' && tidOf(el) === 'new-conversation-button');
};

const getOverlayPortal = () => {
if (!D.body) return null;
let p = byId('ag-prism-overlay-portal');
if (!p && (p = mkEl('div'))) {
p.id = 'ag-prism-overlay-portal';
sas(p, [['translate', 'no'], ['data-no-translate', 'true'], ...OWN_A, ['data-ag-no-i18n', '1']]);
if (p.style) p.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9990;contain:layout style';
apCh(D.body, p);
}
return p || D.body;
};
const handledGroupClicks = new WeakSet();
let lastGrpPress = null;
const runSettingsGroupGlide = (group, prevBtn, nextBtn, prevRectOv, nextRectOv) => {
if (!group || !prevBtn || !nextBtn || prevBtn === nextBtn || !isMotionStandardOrUltra() || !isFn(motionEngine?.glideIndicator)) return;
const pr = prevRectOv || rc(prevBtn), nr = nextRectOv || rc(nextBtn), pill = mkEl('div');
pill.className = 'ag-cs-pill-glide';
sas(pill, [['aria-hidden', 'true'], ...OWN_A]);
if (nr && nr.width > 0 && nr.height > 0 && pill.style) pill.style.cssText = `position:fixed;left:${rd(nr.left)}px;top:${rd(nr.top)}px;width:${rd(nr.width)}px;height:${rd(nr.height)}px;border-radius:6px;background:rgba(148,163,184,.14);box-shadow:inset 0 1px 0 rgba(255,255,255,.12);pointer-events:none;z-index:9999`;
apCh(getOverlayPortal(), pill);
safe(() => motionEngine.glideIndicator(pill, pr || prevBtn, nr || nextBtn, { durationMs: 220 }));
scCtl.scheduleTransient(() => pill.remove(), 240);
};
const SETTINGS_DLG_TITLES = new Set(spB('Appearance|外观|外觀|外観|외관|모양|Apariencia|Apparence|Darstellung|Erscheinungsbild|Görünüm|Settings|设置|設定|설정|Configuración|Paramètres|Einstellungen|Configurações|Настройки|Ayarlar'));
const S_SMS = _ts('settings-main-scroller'), S_SSB = _ts('settings-sidebar'), isHostSettingsFullPage = (el) => /^(?:settings-(?:main-scroller|sidebar))$/.test(tidOf(el));
const isHostSettingsDialog = (dlg) => {
if (!dlg) return false;
if (isHostSettingsFullPage(dlg) || qs(dlg, '[data-prism-anchor="appearance"]') || qs(dlg, '#' + SETTINGS_SEC_ID) || qs(dlg, S_SMS) || qs(dlg, S_SSB)) return true;
for (const tag of spB('h2|h1|h3')) for (const h of qa(dlg, tag)) if (SETTINGS_DLG_TITLES.has(String(h[K_TC] || '').trim())) return true;
return false;
};
const hasSettingsDialogOpen = () => !!(byId(SETTINGS_SEC_ID) || qsD(S_SMS) || qsD(S_SSB) || AF(qaD(S_DLG)).some(isHostSettingsDialog));
const requestSettingsChannelIfDialogOpen = () => reqCh('request-settings-panel', hasSettingsDialogOpen);
  function ensureSettingsSection() {
    const spm = gMod('__agPrismSettingsPanel');
    if (!spm || !isFn(spm.mountOrSyncSettingsSection) || (gMod('__agSettingsReady') === false)) return requestSettingsChannelIfDialogOpen();
    spm.mountOrSyncSettingsSection({
      version: VERSION, lang: getLang(), getLang, settings: { ...cfg }, document: D, runGuardedMut, runSettingsGroupGlide,
    });
  }



  let pbInst = null, motionBinding = null, wasContextCardOpen = false, pulseBridgeModRef = null;
  const calibratedPulseFooters = new WeakSet(), pulseHealTimers = new Set();
const ID_PB = 'ag-prism-pulse-bar', ID_EPB = 'ag-pulse-status-bar';
const PULSE_HOST_SEL = `#${ID_PB},#${ID_EPB},[data-ag-prism-pulse-bar],[data-ag-prism-fallback="1"],[data-ag-pulse-bar="true"]`;
const collectPulseHosts = () => {
const out = [], seen = new Set(), add = (n) => { if (n && !seen.has(n)) { seen.add(n); out.push(n); } };
safe(() => { for (const b of getTel()?.getBars?.() || []) add(b); });
for (const n of qaD(PULSE_HOST_SEL)) add(n);
add(byId(ID_PB)); add(byId(ID_EPB));
return out;
};
const healBlockedExternalPulseBar = () => {
if (destroyed || getTelemetryMode() === 'off') return;
const list = [...qaD(`#${ID_EPB},[data-ag-pulse-bar="true"]`)], p0 = byId(ID_EPB);
    if (p0 && !incS(list, p0)) list.unshift(p0);
    for (const bar of list) {
      if (!bar || ga(bar, 'data-ag-prism-fallback') === '1' || ga(bar, 'data-layout') !== 'blocked') continue;
      const ft = bar[K_PE];
      if (!ft || !clHas(ft, 'agy-composer-footer') || calibratedPulseFooters.has(ft) || (rc(ft)?.width || 0) < 420) continue;
      calibratedPulseFooters.add(ft);
      const fireResize = () => W.dispatchEvent?.(new Event('resize'));
      const pr = ga(ft, 'role'); sa(ft, 'role', 'banner'); fireResize();
      const t = ST(() => { pulseHealTimers.delete(t); if (destroyed) return; pr ? sa(ft, 'role', pr) : ra(ft, 'role'); fireResize(); }, 220);
      pulseHealTimers.add(t);
    }
  };
  const readOpenPulseCardState = () => {
    const vis = (c, host) => !!(c && (c[K_IC] !== false || host?.[K_IC] === true) && !c.hidden && ga(c, 'aria-hidden') !== 'true' && c.style?.display !== 'none');
    let o = vis(byId('context-card'), null), h = null;
    for (const x of collectPulseHosts()) if (vis(x?.shadowRoot?.getElementById?.('context-card'), x)) { o = true; h = x; break; }
    return { o, h };
  };
  const actPulse = (h) => { safe(() => getTel()?.setActiveBar?.(h)); setPbHost(h); };
  const syncContextCardOpenNotify = () => {
    if (destroyed || getTelemetryMode() === 'off') { wasContextCardOpen = false; return; }
    const { o, h } = readOpenPulseCardState();
    if (h) actPulse(h);
    const changed = o !== wasContextCardOpen;
    if (o && !wasContextCardOpen) notifyMascot('vial-opened');
    wasContextCardOpen = o;
    if (changed && !destroyed) qSync('c');
  };

  function detachPulseBridge() {
    dstr(pbInst);
    pbInst = pulseBridgeModRef = null;
  }
const ensurePulseBridge = (forceSync) => {
    const isOff = destroyed || getTelemetryMode() === 'off';
    if (isOff) { detachPulseBridge(); wasContextCardOpen = false; return; }
    healBlockedExternalPulseBar(); syncContextCardOpenNotify();
    const mod = gMod('__agCsPulseVialBridge');
    if (!isFn(mod?.mountPulseVialBridge)) { detachPulseBridge(); return; }
    if (!pbInst || pulseBridgeModRef !== mod) { detachPulseBridge(); pulseBridgeModRef = mod; pbInst = safe(() => mod.mountPulseVialBridge({ win: W, doc: D })) || null; }
    else if (forceSync && isFn(pbInst.sync)) safe(() => void pbInst.sync());
  };



  let syncQueued = false;
  let syncTimer = null;
  let syncIsRaf = false;

const cancelScheduledSync = () => {
if (syncTimer === null) return;
safe(() => (syncIsRaf ? cAF(syncTimer) : CT(syncTimer)));
syncTimer = null; syncQueued = false;
};

const OWN_PLUGIN_SELECTOR = pfx('.ag-cs-', 'home-panel-seat,ripple-host,conv-aura-host,crab,prism-rim-cv,snow-shed-cv,model-glyph,smooth-caret,pill-glide,stream-chunk,thought-chunk') + ',' + S_OEB + ',.ag-anim-icon,.ag-prism-omni-menu,.ag-prism-omni-pane,[data-ag-prism-omni-owned="1"],[data-ag-prism-sidebar-owned="1"],.ces-ag-section, .ces-set, #ag-codex-effort-slider-styles,#ag-pulse-status-bar,[data-ag-prism-pulse-bar],[data-ag-prism-fallback="1"],#context-card,#' + SETTINGS_SEC_ID + ',' + pfx('#ag-prism-', 'css,omni-css,sidebar-studio-css,periodic-picker-root,periodic-picker-css') + ',.ag-pp-hold-ring,.ag-pp-mini-keycap,#ag-claude-style-css' + (animatedIcons?.EXT_ZH_UI_SEL ? ',' + animatedIcons.EXT_ZH_UI_SEL : '');

  const isOwnPluginNode = (t, selfOnly) => {
    const el = t ? (t.closest ? t : t[K_PE]) : null;
    if (!el?.closest) return false;
    if (cl(el, '[data-ag-owned],[data-prism-ignore]')) return true;
    if (getTpGuard()?.isForeignPluginNode?.(el)) return true;
    return selfOnly && el === t && el.matches ? el.matches(OWN_PLUGIN_SELECTOR) : !!cl(el, OWN_PLUGIN_SELECTOR);
  };
  const isOwnPluginMutation = (m) => isMutAll(m, isOwnPluginNode);

  const FAST_PRUNE_LEAF_TAGS = new Set(spB('SPAN|P|CODE|STRONG|EM|B|I|LI|TD|TH|TR|BR|HR|H1|H2|H3|H4|H5|H6'));

  const syncBgCmdWrapParent = (p) => {
    if (isDis(p) || tagU(p) !== 'DIV') return;
    let hasBg = false;
    const ch = chOf(p);
    if (ch) for (let i = 0; i < ch.length; i++) if (tidOf(ch[i]) === T_BGC) { hasBg = true; break; }
    tA(p, 'data-ag-cs-bg-cmd-wrap', hasBg);
  };

  const stampBgCmdWrap = (scopeOrList) => {
    const arr = isA(scopeOrList);
    for (const el of arr ? scopeOrList : [scopeOrList || D]) {
      if (isDis(el)) continue;
      if (tidOf(el) === T_BGC) { syncBgCmdWrapParent(el[K_PE]); continue; }
      if (ha(el, 'data-ag-cs-bg-cmd-wrap')) syncBgCmdWrapParent(el);
      if (!arr) for (const w of qa(el, '[data-ag-cs-bg-cmd-wrap="1"]')) syncBgCmdWrapParent(w);
      for (const c of qa(el, S_BGC)) syncBgCmdWrapParent(c[K_PE]);
    }
  };

  const A_BL = 'data-ag-cs-bleed', BLEED_TRIGS = new Set([T_TH, 'tool-group-collapsible', T_WF]), bleedEls = new Set(), pendBlVps = new Map();
  let blRaf = 0;
const maxST = (v) => mx(0, (v.scrollHeight || 0) - (v.clientHeight || 0));
const flushBlMap = (src, bus) => {
const ws = [];
if (!destroyed) for (const [vp, pt] of src) if (pt !== null && !isDis(vp)) {
const nm = maxST(vp), cur = vp.scrollTop || 0;
if (M.abs(cur - pt) <= 1 && cur < nm - 1) ws.push([vp, nm]);
}
if (src === pendBlVps) pendBlVps.clear();
if (!ws.length) return;
const ap = () => { if (!destroyed) for (const [vp, nt] of ws) vp.scrollTop = nt; };
isFn(bus?.mutate) ? bus.mutate('bleed-scroll-w', ap) : ap();
};
const A_NTH = 'data-ag-no-thead';
const stampNoTheadTables = (roots) => {
let chg = false;
const mark = (tb) => {
if (isDis(tb)) return;
let hasTh = false;
for (let c = fe(tb); c; c = c.nextElementSibling) if (tagU(c) === 'THEAD') { hasTh = true; break; }
if (ha(tb, A_NTH) !== !hasTh) { tA(tb, A_NTH, !hasTh); chg = true; }
};
if (!roots) { qaE(D, 'table.md-table-el', mark); return chg; }
for (const r of roots) {
if (isDis(r)) continue;
if (tagU(r) === 'TABLE' && clHas(r, 'md-table-el')) mark(r);
else qaE(r, 'table.md-table-el', mark);
}
return chg;
};
const syncBleedTables = (roots) => {
const isInc = isA(roots);
let pruneOld = false;
if (isInc) {
for (const e of bleedEls) if (isDis(e)) { bleedEls.delete(e); pruneOld = true; }
if (!roots.length && !pruneOld) return;
}
let hosts;
if (isInc && !pruneOld) {
const hs = new Set();
for (const r of roots) {
if (isDis(r)) continue;
if (clHas(r, 'md-table-host')) hs.add(r);
else { const ph = cl(r, '.md-table-host'); if (ph) hs.add(ph); }
qaE(r, '.md-table-host', (h) => hs.add(h));
}
hosts = AF(hs);
} else hosts = D.getElementsByClassName ? D.getElementsByClassName('md-table-host') : qaD('.md-table-host');
if (!hosts.length && (!bleedEls.size || (isInc && !pruneOld))) { stampNoTheadTables(isInc ? roots : null); return; }
const isFull = !isInc || pruneOld, targets = new Set(), bleedVps = new Map();
for (const h of hosts) {
if (isDis(h)) continue;
const vp = cl(h, S_VP);
for (let c = h[K_PE]; c && c !== D.body; c = c[K_PE]) {
if (tagU(c) === 'DIV') {
const p = c[K_PE]; let pv = c.previousElementSibling;
if (pv === undefined) { const ch = chOf(p), idx = ch ? AF(ch).indexOf(c) : -1; pv = idx > 0 ? ch[idx - 1] : null; }
if ((vp && clHas(c, 'flex') && clHas(c, 'items-start') && (p === vp || clHas(p, 'flex-col'))) || BLEED_TRIGS.has(tidOf(pv)) || (clHas(c, 'flex') && clHas(c, 'flex-row') && clHas(p, 'flex-col'))) {
targets.add(c);
if (vp && !bleedEls.has(c) && !bleedVps.has(vp) && !pendBlVps.has(vp)) {
const px = maxST(vp), pt = vp.scrollTop || 0;
bleedVps.set(vp, scCtl.isConvEntryPinActive?.(vp) || px - pt <= 1 ? pt : null);
}
}
}
if (c === vp) break;
}
}
let chg = !!stampNoTheadTables(isInc ? roots : null);
if (isFull) for (const e of bleedEls) if (!targets.has(e)) { ra(e, A_BL); bleedEls.delete(e); chg = true; }
for (const e of targets) { if (ga(e, A_BL) !== '1') { sa(e, A_BL, '1'); chg = true; } bleedEls.add(e); }
if (!bleedVps.size) return;
if (!chg) return flushBlMap(bleedVps, null);
for (const [vp, pt] of bleedVps) if (pt !== null && !pendBlVps.has(vp)) pendBlVps.set(vp, pt);
if (!pendBlVps.size) return;
const bus = getDomBus();
if (isFn(bus?.measure)) bus.measure('bleed-scroll', () => flushBlMap(pendBlVps, bus));
else if (!blRaf && !(blRaf = rAF(() => { blRaf = 0; flushBlMap(pendBlVps, null); }))) flushBlMap(pendBlVps, null);
};

const AH_ID = 'ag-prism-host-alert-css', TS_A = 'data-ag-turbo-dedup', TI_A = 'data-ag-turbo-img', RTL_D = ':dir(rtl)', HAS_T = ':h' + 'as(';
const NO_TH_RE = new RegExp('table\\.md-table-el:not\\(' + HAS_T.replace('(', '\\(') + '\\s*>\\s*thead\\s*\\)\\)', 'g');
const TR_STAR_RE = /tr:first-child\s*>\s*\*/g;
let savedAlertCss = '', alCssRtl = false;
const isRtlEl = (e) => e?.dir === 'rtl' || ga(e, 'dir') === 'rtl';
const hasRtlDoc = () => isRtlEl(de()) || isRtlEl(D.body) || !!qsD('[dir="rtl"]');
const hasRH = (s) => incS(s, RTL_D) && incS(s, HAS_T);
const sanitizeAlertCss = (c, keepRtl) => {
if (!c) return c;
let out = !keepRtl && hasRH(c) ? c.replace(/\/\*[\s\S]*?\*\/|([^{};/@][^{};]*)\{([^{}]*)\}/g, (m, h, b) => {
if (!h || !hasRH(h)) return m;
const k = [];
for (let i = 0, d = 0, st = 0; i <= h.length; i++) {
const ch = h[i];
if (ch === '(' || ch === '[') d++; else if (ch === ')' || ch === ']') d--;
else if (!ch || (ch === ',' && !d)) { const t = h.slice(st, i).trim(); if (t && !hasRH(t)) k.push(t); st = i + 1; }
}
return k.length ? k + '{' + b + '}' : '';
}) : c;
if (incS(out, 'md-table-el') && incS(out, HAS_T)) out = out.replace(NO_TH_RE, 'table.md-table-el[' + A_NTH + '="1"]');
if (incS(out, 'tr:first-child')) out = out.replace(TR_STAR_RE, 'tr:first-child>:is(th,td)');
return out;
};
const syncAlertSingleton = (forceRtl) => {
if (!savedAlertCss) return;
const wantRtl = !!(forceRtl || hasRtlDoc());
let g = byId(AH_ID);
if (!g) {
const h = D.head || de(); g = h && mkEl('style'); if (!g) return;
g.id = AH_ID; sas(g, [['data-ag-prism-turbo', '1'], ['data-ag-owned', '1']]);
g[K_TC] = sanitizeAlertCss(savedAlertCss, wantRtl);
alCssRtl = wantRtl; apCh(h, g); return;
}
if (wantRtl && !alCssRtl) { g[K_TC] = sanitizeAlertCss(savedAlertCss, true); alCssRtl = true; }
};
const setStyleDis = (s, on) => { s.disabled = on; safe(() => { if (s.sheet) s.sheet.disabled = on; }); };
const setMed = (s, v) => { s.media = v ?? ''; v != null ? sa(s, 'media', v) : ra(s, 'media'); };
const syncHostTurbo = (roots) => {
let sawRtl = false;
const ds = (s) => {
if (!s || s.id) return;
const t = s[K_TC] || '', ded = ga(s, TS_A) === '1';
if (ded ? !t : !incS(t, 'remark-github-blockquote-alert/alert.css')) return;
if (t && !savedAlertCss) savedAlertCss = t;
syncAlertSingleton(sawRtl);
if (!ded) { s._agM = ha(s, 'media') ? ga(s, 'media') : null; sa(s, TS_A, '1'); }
setMed(s, 'not all'); setStyleDis(s, true);
if (s[K_TC]) s[K_TC] = '';
};
const oi = (m) => {
if (!m || ga(m, TI_A) === '1' || ha(m, 'data-prism-ignore') || cl(m, '[data-prism-ignore]')) return;
const sm = (k, v) => { m[k] = v; sa(m, k, v); };
sm('decoding', 'async');
const ld = ga(m, 'loading'); if (!ld || ld === 'auto') sm('loading', 'lazy');
sa(m, TI_A, '1');
};
for (const el of isA(roots) ? roots : [roots || D]) {
if (isDis(el)) continue;
if (!sawRtl && savedAlertCss && !alCssRtl && (isRtlEl(el) || qs(el, '[dir="rtl"]'))) sawRtl = true;
const tg = tagU(el);
if (tg === 'STYLE') ds(el); else if (tg === 'IMG') oi(el);
else { qaE(el, `style:not([id]):not([${TS_A}])`, ds); qaE(el, `img:not([${TI_A}])`, oi); }
}
if (savedAlertCss && !alCssRtl && (sawRtl || hasRtlDoc())) syncAlertSingleton(true);
};
const restoreHostTurbo = () => {
const css = savedAlertCss || byId(AH_ID)?.[K_TC];
byId(AH_ID)?.remove?.();
for (const s of qaD(`style[${TS_A}]`)) {
if (!s[K_TC] && css) s[K_TC] = css;
setMed(s, s._agM); delete s._agM; setStyleDis(s, false); ra(s, TS_A);
}
raAll(TI_A, `img[${TI_A}]`);
savedAlertCss = ''; alCssRtl = false;
};

  const OFF_A = 'data-ag-offscreen', OFF_S = '[data-ag-cs-row-running="1"],[data-ag-sub-running="1"],' + _ts('status-loading-spinner');
  let offIo = null; const offObs = new Set();
  const syncOffscreenRunningIo = () => {
    if (destroyed) return;
    const cur = new Set(qaD(OFF_S));
    if (!cur.size && !offObs.size) return;
    if (cur.size && !offIo && typeof IntersectionObserver === 'function') offIo = safe(() => new IntersectionObserver((es) => {
      if (!destroyed) runGuardedMut(() => { for (const en of es) { const e = en?.target; if (!isDis(e)) tA(e, OFF_A, !en.isIntersecting); } });
    })) || null;
    for (const e of [...offObs]) if (!cur.has(e) || isDis(e)) { safe(() => offIo?.unobserve?.(e)); offObs.delete(e); !isDis(e) && ra(e, OFF_A); }
    if (offIo) for (const e of cur) if (!offObs.has(e)) safe(() => { offIo.observe(e); offObs.add(e); });
  };

  let axE = null, axO = null, axF = null, axL = null, axTm = 0;
  const AX_A = 'data-ag-cs-aux-dual', RESIZE_ATTR = 'data-ag-cs-resizing', MASCOT_DRAG_ATTR = 'data-ag-cs-mascot-drag', RZ_A = 'data-ag-cs-rz', S_SBS = _ts('sidebar-split');
  let resizeEndTm = 0, spDrag = false;
const isDragSuspendedRoot = () => { const h = de(); return ha(h, RESIZE_ATTR) || ha(h, MASCOT_DRAG_ATTR); };
const finishResizing = (triggerSync = true) => {
resizeEndTm = cT(resizeEndTm);
spDrag = false;
const h = de(), had = ha(h, RESIZE_ATTR);
if (had) runGuardedMut(() => { ra(h, RESIZE_ATTR); raAll(RZ_A); });
if (had && triggerSync && !destroyed) { invCaretLay(); markRim(); qSync(hasTt ? 'ac' : 'a'); }
};
const scheduleResizingEnd = () => { cT(resizeEndTm); resizeEndTm = ST(() => finishResizing(true), 120); };
const markResizingRoot = () => {
const h = de();
if (h && !ha(h, RESIZE_ATTR)) runGuardedMut(() => {
sa(h, RESIZE_ATTR, '1');
const s = (e) => sa(e, RZ_A, '1');
s(fe(qsD(S_SBS)));
qaE(D, '.agy-composer-footer', (f) => { s(f); s(fe(f)); qaE(f, 'button,button>span', s); });
});
};
const bumpResizingPulse = () => {
if (destroyed) return;
markResizingRoot();
if (!spDrag) scheduleResizingEnd();
};
const isSplitResizeHandle = (el) => {
if (!el) return false;
const split = cl(el, `${S_AP},${S_SBS}`);
if (split) {
const sep = chOf(split)?.[1] || null;
if (sep && (el === sep || hasIn(sep, el))) return true;
const rh = cl(el, '[role="separator"],[data-testid*="resize"],[data-testid*="sash"],[data-resize-handle],[class*="resiz"],[class*="sash"]');
if (rh && hasIn(split, rh)) return true;
}
return !!cl(el, `${_ts('bottom-terminal-panel-resize-handle')},${_ts('tiling-splitter')}`);
};
  let axInit = false, axLastStyleAt = 0;
  const maybeBumpAuxResize = () => { const t = pNow(), p = axLastStyleAt; axLastStyleAt = t; if (spDrag || (p > 0 && t - p <= 140)) bumpResizingPulse(); };
  const AX_H = /(?:^|[;\s])(?:width\s*:\s*0(?:\s|;|px|%|!|$)|display\s*:\s*none|position\s*:\s*absolute)/i;
const axV = (e) => { const st = e?.style; return !!(e && tagU(e) === 'DIV' && !isAttrHid(e) && ga(e, 'data-split-overlaid') !== 'true' && st?.display !== 'none' && st?.position !== 'absolute' && st?.width !== '0' && st?.width !== '0px' && !AX_H.test(ga(e, 'style') || '')); };
  const axCh = (s) => { const cs = chOf(s); return [fe(s) !== undefined ? fe(s) : cs?.[0] || null, s.lastElementChild !== undefined ? s.lastElementChild : cs?.[cs.length - 1] || null]; };
const axU = (s, anim) => {
    if (!s || s[K_IC] === false) return false;
    const prev = ha(s, AX_A), [f, l] = axCh(s), tr = ga(s, 'data-split-transition');
    const next = !!(tr !== 'maximizing' && tr !== 'restoring' && tr !== 'closing' && f && l && f !== l && axV(f) && axV(l));
    tA(s, AX_A, next);
    if (next !== prev) { invCaretLay(); if (axInit && anim && !spDrag) scCtl.triggerSplitTransition?.(s, next); }
    axInit = true;
    return next !== prev;
  };
  const rstAx = (cls) => { axTm = cT(axTm); safe(() => { axO?.disconnect?.(); if (cls) ra(axE, AX_A); }); axO = axF = axL = null; axInit = false; axLastStyleAt = 0; };
  const syncAuxSplit = () => {
const s = qsD(S_AP);
if (s !== axE) {
rstAx(false);
if (axE?.[K_IC] !== false) ra(axE, AX_A);
axE = s;
if (s && typeof MutationObserver === 'function') {
const o = { attributes: true, attributeFilter: spB('hidden|aria-hidden|style|class|data-split-overlaid') };
const rb = (f0) => {
if (destroyed || !axO || !axE) return;
const [f, l] = axCh(axE);
if (!f0 && f === axF && l === axL) return;
axF = f; axL = l;
axO.disconnect();
safe(() => { axO.observe(axE, { childList: true, attributes: true, attributeFilter: ['data-split-transition'] }); if (f) axO.observe(f, o); if (l && l !== f) axO.observe(l, o); });
};
axO = new MutationObserver((rs) => {
if (destroyed || !axE) return;
const hasT = (t) => rs?.some?.((r) => r.type === t), c = hasT('childList'), a = hasT('attributes');
if (c && !a) { if (!axTm) axTm = ST(() => { axTm = 0; if (!destroyed && axE) { rb(0); runGuardedMut(() => { axU(axE, true); }); } }, 64); return; }
if (c) rb(0);
let dc = false; runGuardedMut(() => { dc = axU(axE, true); });
if (!dc && rs?.some?.((r) => r.type === 'attributes' && r.attributeName === 'style')) maybeBumpAuxResize();
});
rb(1);
}
}
if (s) axU(s, false);
};

  const HC_A = 'data-hover-card-popup', HC_S = '[data-hover-card-popup]', S_PH = _ts('project-header');
  const SB_SEL = `aside,${S_SBS}>div:first-child,${S_SBR},${S_PH},${HC_S}`;
  const inSbRow = (e) => !!cl(e, `${S_SBR},${S_PH},${_ts('conversation-list-sidebar')}`);
  const isHcEl = (el) => {
    if (!el || el === D.body || el === de()) return false;
    const f = fe(el);
    return !!(ha(el, HC_A) || ha(f, HC_A) || ha(fe(f), HC_A) || (ha(el, 'data-base-ui-portal') && qs(el, HC_S)));
  };
  const isHoverCardNode = (n) => { const e = isElementLike(n) ? n : n?.[K_PE]; return !!(e && (isHcEl(e) || cl(e, HC_S))); };
  const inSbP = (el) => !!cl(el, SB_SEL);

const isPulseHostNode = (n) => !!(n && (n.id === ID_PB || n.id === ID_EPB || ha(n, 'data-ag-prism-pulse-bar') || ga(n, 'data-ag-prism-fallback') === '1' || ga(n, 'data-ag-pulse-bar') === 'true'));
const TK_TIDS = new Set([T_TK, T_QM, T_SQ, T_SQC, T_RP, T_AQO, T_IN, T_IP, T_CC, T_CP, 'agent-loading']);
const COMP_TIDS = new Set([T_IB, 'input-cancel-button', 'stop-button', 'cancel-button', 'send-button', 'input-send-button', 'voice-live-pill', 'voice-start-button', 'model-selector-trigger', ...TK_TIDS]);
const OV_TIDS = new Set(['overview-panel', ...spB(pfx('overview-panel-host-', 'gutter,overlay,sibling'), ','), 'subagent-node', 'running-row', 'background-task-row']);
const OV_SEL = [...OV_TIDS].map(_ts).join(','), S_OVP = _ts('overview-panel');
const COLL_TIDS = new Set([T_WF, T_TH, 'tool-group-collapsible', T_CF, 'sidecar-iframe', 'sidecar-iframe-slot', 'artifact-view']);
const COLL_SEL = [...COLL_TIDS].map(_ts).join(',') + ',pre';
const TK_SUB_SEL = `${TK_SEL},${S_AQO},${_ts(T_QM)},${_ts(T_SQC)},${_ts(T_IN)},${_ts(T_IP)},${_ts(T_CC)},${_ts(T_CP)},.agy-scroll-bottom`;
const S_BGC = _ts(T_BGC), S_SP = _ts(T_SP), S_CFH = _ts(T_CF);
const IN_CONV_PROBE = `${TK_SUB_SEL},${S_RP},${S_BGC},${S_SP},${OV_SEL},.md-table-host,${COLL_SEL},${HOST_BTN_QUERY},${S_AP},[dir="rtl"]`;
const hasCh = (e) => (fe(e) !== undefined ? !!fe(e) : !!(chOf(e)?.length > 0));
const classifyDirtySubtree = (el, ia, pCtx) => {
if (!isElementLike(el)) return;
const df = dirtyFlags, tid = tidOf(el), role = String(ga(el, 'role') || ''), cls = clsOf(el) || String(el.className?.baseVal || ga(el, 'class') || ''), tg = tagU(el);
const hc = hasCh(el), inc = (k) => incS(cls, k);
if (!tid && !role && !el.id && !ha(el, 'dir') && !inc('agy-') && !inc('surface-') && FAST_PRUNE_LEAF_TAGS.has(tg) && !hc) return;
if (isHcEl(el) || (!pCtx && cl(el, HC_S))) return;
if (tid === T_BGC) { if (ia) { df.m = true; dirtyBgCmds.add(el); } return; }
const aConv = pCtx ? pCtx.c : !!cl(el, S_CV);
const aComp = pCtx ? pCtx.p : !!cl(el, S_IB);
const aSide = pCtx ? pCtx.s : inSbP(el);
const aDlg = pCtx ? pCtx.d : !!cl(el, S_DLG);
const aMdl = pCtx ? pCtx.m : !!cl(el, MODEL_PANEL_SEL);
let tb = false, ipd = false, inSbR = false;
const ics = tid !== T_CV && tid !== T_IB && !inc('agy-home') && aConv && !aComp;
const cHit = !ics || aDlg || (hc && !!qs(el, IN_CONV_PROBE));
const q = (s) => hc && cHit && !!qs(el, s);
const fl = (ks) => { for (const k of ks) df[k] = true; };
if (tid === T_AP || q(S_AP)) df.a = true;
const chkDlg = (r) => {
ipd = true;
if (r || (ia && (tg === 'H2' || inc('space-y-2') || q('h2, div.space-y-2')))) df.g = true;
if (ia && (r || inc('agy-overlay'))) df.o = true;
};
const isOv = () => OV_TIDS.has(tid) || inc('agy-overlay') || q(OV_SEL) || cl(el, S_OVP);
if (!ics) {
if (inc('agy-home') || tid === T_CV || tid === 'home-greeting' || q(ia ? `${S_HM},${S_CV},${S_HG}` : `${S_HM},${S_CV}`)) { fl('rcl'); df.tk = df.cf = tb = true; }
const isRc = tid === T_SBR || tid === 'breadcrumb-segment' || tid === 'conversation-row-history' || q(`${S_SBR},${_ts('breadcrumb-segment')},${_ts('conversation-row-history')}`);
const inSR = !isRc && (pCtx ? pCtx.r : inSbRow(el));
if (isRc || aSide || inSR) {
if (inSR) {
inSbR = true;
if (/stop|cancel/.test(tid) || tid === 'status-loading-spinner' || /lucide-(?:square|circle-stop)/.test(cls) || q(`${_ts('status-loading-spinner')},.lucide-square,.lucide-circle-stop`)) df.s = true;
} else { df.s = true; if (ia) tb = true; }
}
if (COMP_TIDS.has(tid) || inc('surface-composer-card') || inc('agy-takeover-') || aComp || q(`${S_IB},${S_ICB},${TK_SUB_SEL},${S_CC}`)) { fl('cr'); if (ia) tb = true; }
const isPulse = isPulseHostNode(el) || el.id === 'context-card' || q('#context-card');
const isMdl = !isPulse && (tid === T_MS || aMdl || q(MODEL_PANEL_SEL));
const isDR = role === 'dialog' || isHostSettingsFullPage(el) || q(`${S_DLG},${S_SMS},${S_SSB}`);
if (isPulse) { fl('co'); if (ia) tb = true; }
else if (isMdl) { if (aMdl) df.mp = true; else df.o = true; }
else if (isDR || aDlg) chkDlg(isDR);
else if (isOv() || (q(S_OVL) && !q(HC_S))) df.o = true;
} else {
if (TK_TIDS.has(tid) || inc('agy-takeover-') || inc('agy-scroll-bottom') || q(`${TK_SUB_SEL},${S_RP}`)) df.c = true;
if (role === 'dialog' || aDlg) chkDlg(role === 'dialog');
else if (isOv()) df.o = true;
}
if (ia && q(S_BGC)) { df.m = true; dirtyBgCmds.add(el); }
if (ia) {
if (tg === 'STYLE' || tg === 'IMG' || (!alCssRtl && savedAlertCss && (ga(el, 'dir') === 'rtl' || q('[dir="rtl"]')))) dTbRts.add(el);
else if (hc) {
if (ics) { const byTag = el.getElementsByTagName; if (isFn(byTag) && (byTag.call(el, 'img').length || byTag.call(el, 'style').length)) dTbRts.add(el); }
else if (qs(el, `style:not([id]):not([${TS_A}]),img:not([${TI_A}])`)) dTbRts.add(el);
}
}
if (tid === T_SP || q(S_SP)) df.o = true;
if (inc('md-table-host') || (tg === 'TABLE' && inc('md-table-el')) || q('.md-table-host,table.md-table-el')) { df.l = true; if (ia) dirtyTableRoots.add(el); else dirtyTableRemoved = true; }
const isTk = tid === T_TH, isCf = tid === T_CF;
if (isTk || isCf || tg === 'PRE' || COLL_TIDS.has(tid)) {
df.l = true;
if (isTk) df.tk = true;
if (isCf) df.cf = true;
if (ia) dColTgt.add(el);
} else if (hc && cHit) {
const ch = qs(el, COLL_SEL);
if (ch) {
df.l = true;
if (ia) dColTgt.add(el);
const ht = tidOf(ch);
if (ht === T_TH || qs(el, S_TKT)) df.tk = true;
if (ht === T_CF || qs(el, S_CFH)) df.cf = true;
}
}
if (ia && (tg === 'SVG' || hc) && !isHostButtonCandidate(el) && !ha(el, 'data-ag-owned')) {
const injBtn = cl(el, `[${A_IC}]`);
if (injBtn && (tg === 'SVG' || !!qs(el, 'svg'))) { df.b = true; dirtyAddedRoots.add(injBtn); }
}
if (!ipd && !inSbR) {
const hb = ia && (tb || isHostButtonCandidate(el) || q(HOST_BTN_QUERY));
if (hb || tb) df.b = true;
if (hb) dirtyAddedRoots.add(el);
}
};

  const measureSyncPhase = (flags, isFullSync) => {
    const inHome = !!(qsD(S_HM)), ih = inHome && !!(qsD(`${S_HM} ${S_HG}`)), sc = scCtl, hs = sc.heroState;
    const formalConv = !inHome ? (isLiveMainConv(activeConvView) ? activeConvView : sc.findFormalConvView?.()) : null;
    const ci = formalConv ? ga(formalConv, K_CID) || resolveCascadeId(qs(formalConv, S_IB) || formalConv) || '' : '';
    const prevDetached = !!(lastFmCv && lastFmCv[K_IC] === false);
    const sw = !!(
      formalConv &&
      ((lastFmCv && formalConv !== lastFmCv && prevDetached) ||
        (ci && lastFormalCascadeId && ci !== lastFormalCascadeId && (!lastFmCv || formalConv === lastFmCv || prevDetached)))
    );
    const cidSwitched = !!(formalConv && ci !== lastFormalCascadeId && (ci || lastFormalCascadeId));
    const ae = !isFullSync && !inHome && !!formalConv && (!hs.wasInFormalConv || sw);
    const extTh = isExtTheme(), msu = isMotionStandardOrUltra();
    const homeComposerSampled = !extTh && inHome && (flags.f || flags.r || flags.c) ? (sc.sampleHomeComposerRect?.(), true) : false;
    const convInputRect = !extTh && hs.routeInitialized && hs.wasInHome && !inHome && formalConv && isMotionUltra() && !sc.isEntryMotionSuppressed?.() ? rc(qs(formalConv, S_IB) || qsD(S_IB)) : null;
    const sidebarSnap = !extTh && cfg.sidebarRestyle !== false && (flags.f || flags.s || flags.r) ? sc.measureSidebarSelectionSnapshot() : null;
    const visibleChangedHeaders = msu && !ae && (flags.f || flags.cf || flags.r) ? sc.measureVisibleChangedHeaders?.() || [] : [];
    const lo = (flags.f || flags.o) && msu ? sc.measureNewLensOverlays?.() || [] : [];
    if (!ae && (flags.f || flags.c) && (flags.a || flags.s || flags.r || sw)) invCaretLay();
    const clList = !ae && (flags.f || flags.c) && isCaretOn() ? smoothCaretCtl.measureSnapshot?.(false, false) : null;
    const mp = isFullSync || flags.c || flags.o ? qsOpenMdl(D) : null;
    const mc = !!(flags.o) && (!!mp || hadModelPanelOpen);
    const cp = isFullSync || flags.c ? measureCrabClearanceAll(sw) : null;
    if (!extTh && (flags.f || flags.r || flags.c || flags.t)) convAuraCtl.prime?.();
    return { inHome, ih, formalConv, ci, sw, cidSwitched, ae, full: isFullSync, homeComposerSampled, convInputRect, sidebarSnap, visibleChangedHeaders, lo, cl: clList, mp, mc, cp, checkCaustics: msu && !ae && !!(flags.f || flags.cf || flags.r) };
  };

  let enhSyncT = 0, enhancerSyncRaf = 0, lastEnhancerSyncAt = 0, enhConv = null;
  const ENH_KEYS = 'frlcbtsgo'.split(''), enhancerDirty = {}, enhRoots = new Set();
  const resetEnhancerDirty = () => { for (const k of ENH_KEYS) enhancerDirty[k] = false; enhRoots.clear(); enhConv = null; };
  resetEnhancerDirty();
  const mergeEnhancerDirty = (src, roots, conv) => {
    if (!src) { enhancerDirty.f = true; enhRoots.clear(); return; }
    for (const k of ENH_KEYS) if (src[k]) enhancerDirty[k] = true;
    if (!isDis(conv)) enhConv = conv;
    if (enhancerDirty.f) enhRoots.clear();
    else if (roots) for (const r of roots) if (!isDis(r) && enhRoots.size < 32) enhRoots.add(r);
  };
  const cancelHostEnhancerSync = () => { enhSyncT = cT(enhSyncT); enhancerSyncRaf = cAF(enhancerSyncRaf); };
  const flushHostEnhancerSync = () => {
    cancelHostEnhancerSync(); if (destroyed) return;
    lastEnhancerSyncAt = dNow();
    const mask = { ...enhancerDirty }, ac = !isDis(enhConv) ? enhConv : (!isDis(activeConvView) ? activeConvView : null);
    if (!mask.f && enhRoots.size) mask.dirtyAddedRoots = AF(enhRoots);
    if (!mask.f && ac) mask.activeConv = ac;
    resetEnhancerDirty();
    safe(() => hostEnhancerCtl.sync?.(mask.f ? undefined : mask));
    if (!destroyed) runGuardedMut(syncOffscreenRunningIo);
  };
  const queueHostEnhancerAsync = () => {
    if (destroyed || enhancerSyncRaf) return;
    if (!D.hidden && (enhancerSyncRaf = rAF(() => { enhancerSyncRaf = 0; flushHostEnhancerSync(); }))) return;
    if (!enhSyncT) enhSyncT = ST(flushHostEnhancerSync, 0);
  };
const scheduleHostEnhancerSync = (immediate, srcFlags, roots, conv) => {
    if (destroyed) return;
    mergeEnhancerDirty(srcFlags, roots, conv);
    const elapsed = dNow() - lastEnhancerSyncAt;
    if (immediate || !isConvRunning(true) || elapsed >= 200) { enhSyncT = cT(enhSyncT); return queueHostEnhancerAsync(); }
    if (!enhSyncT && !enhancerSyncRaf) enhSyncT = ST(() => { enhSyncT = 0; queueHostEnhancerAsync(); }, mx(32, 200 - elapsed));
  };
  let hadModelPanelOpen = false;
  const scanTh = () => getThoughtTranslateMode() !== 'off' && safe(() => getTh()?.scan?.());
  const isConvOuterPinTarget = (e) => isElementLike(e) && tidOf(e) !== 'autoscroll-viewport' && ga(e, 'data-has-browser-hole') !== 'true' && (tidOf(e) === T_CV || ga(e, 'data-tiling-pane') === 'top');
  const pinConvOuterScroll = (el) => { if (isConvOuterPinTarget(el) && typeof el.scrollTop === 'number' && el.scrollTop !== 0) el.scrollTop = 0; };
const readConvPinCtx = (cv, cid) => {
const st = stOf(), sum = cid ? sumOf(st, cid) : null;
return { sp: (cid && st?.conversation?.scrollPositions?.[cid]) || null, running: isSumRun(sum) || !!qs(cv, S_ICB), curSteps: +(sum?.stepCount || sum?.numSteps || 0) };
};
const measureConvPin = (fc) => {
if (isDis(fc)) return null;
const ib = qs(fc, S_IB);
let cw = ib;
while (cw && cw[K_PE] !== fc) cw = cw[K_PE];
if (!cw && ib && chOf(fc)) for (const ch of chOf(fc)) if (ch === ib || hasIn(ch, ib) || qs(ch, S_IB)) { cw = ch; break; }
if (!cw || cw === fc) return { cw: null, ov: false, tk: false };
const tk = !!qs(cw, S_TK_OV), cvH = fc.clientHeight || rc(fc)?.height || 0, cwSH = cw.scrollHeight || rc(cw)?.height || 0, fcSH = fc.scrollHeight || 0;
return { cw, ov: !tk && ((cvH > 160 && cwSH > M.floor(cvH * 0.62)) || (cvH > 0 && fcSH > cvH + 2 && cwSH > mx(120, cvH - 96))), tk };
};
const syncConvPin = (fc, info) => {
if (isDis(fc)) return;
pinConvOuterScroll(fc);
pinConvOuterScroll(cl(fc, '[data-tiling-pane="top"]'));
const cw = info?.cw;
if (cw) { tA(cw, A_CO, !!info.ov); tA(cw, A_CTK, !!info.tk); }
for (const ch of chOf(fc) || []) if (ch !== cw) { if (ha(ch, A_CO)) ra(ch, A_CO); if (ha(ch, A_CTK)) ra(ch, A_CTK); }
};
const runSync = (forceFull) => {
if (destroyed) return;
const t0 = pNow(), sc = scCtl;
if (forceFull) markAllDirty();
const flags = { ...dirtyFlags }, addedRoots = AF(dirtyAddedRoots);
const collapsibleScope = dColTgt.size > 0 ? new Set(dColTgt) : null;
const bgCmdNodes = dirtyBgCmds.size > 0 ? AF(dirtyBgCmds) : null, turboRoots = dTbRts.size > 0 ? AF(dTbRts) : null;
const tableRoots = dirtyTableRoots.size > 0 ? AF(dirtyTableRoots) : [], tableRemoved = dirtyTableRemoved;
dirtyTableRemoved = false;
clrS(); setAllDirty(false);
const prevWasInHome = scHs.wasInHome, prevWasInConv = scHs.wasInFormalConv, effectiveFull = !!(forceFull || flags.f);
const measured = measureSyncPhase(flags, effectiveFull), { inHome, ih, formalConv: fc, ci, sw, cidSwitched, ae: deferHeavyConvWork, mp, mc, sidebarSnap, visibleChangedHeaders: vh, lo } = measured, dhw = deferHeavyConvWork;
const pinCv = fc || (!inHome ? findConvForTarget(qsD(S_CV)) : null);
const convPinInfo = !inHome && pinCv ? measureConvPin(pinCv) : null;
if (inHome) { lastFmCv = null; lastFormalCascadeId = ''; }
else if (fc) { lastFmCv = fc; lastFormalCascadeId = ci; }
if (sw || cidSwitched || (inHome && prevWasInConv)) { sc.cancelDeferredHydration?.(); getDomBus()?.cancelGroup?.('conv:'); }
const actualRouteJump = sw || cidSwitched || inHome !== prevWasInHome || !!fc !== prevWasInConv, routeJumped = effectiveFull || actualRouteJump;
if (actualRouteJump && perfStats.syncCount > 0) getDomBus()?.beginRouteTransition?.(240);
const deferRoutePostSync = !effectiveFull && routeJumped && !dhw && perfStats.syncCount > 0 && isFn(getDomBus()?.scheduleTask);
const { f, r, c, l, o, t, s, g, a, b, m, tk, cf } = flags, frc = !!(f || r || c);
runGuardedMut(() => {
if (!inHome && pinCv) syncConvPin(pinCv, convPinInfo);
syncStrictInputFocus(true);
applyRootAttrs(effectiveFull);
if (effectiveFull || c) getTpGuard()?.syncThirdPartyMutex?.({ doc: D, win: W });
if (actualRouteJump) {
raCs('stage-glide|sonar|caustic');
if (fc && !inHome) sc.armConvEntryBottomPin?.(fc, readConvPinCtx(fc, ci));
}
if (effectiveFull || m) stampBgCmdWrap(effectiveFull ? D : bgCmdNodes);
if (!dhw && (frc || l)) syncBleedTables(effectiveFull || routeJumped || tableRemoved ? null : tableRoots);
if (!deferRoutePostSync && (effectiveFull || turboRoots)) syncHostTurbo(effectiveFull ? D : turboRoots);
if (effectiveFull || r || s || a || isDis(axE)) syncAuxSplit();
const extNow = isExtTheme();
if (isStudioHome() && (ih || inHome) && !hsMod()) reqHsCh();
if (f || r || ih !== homeStudioCtl.wasHero()) {
homeStudioCtl.syncGreeting(ih);
let mr = 1;
if (!isStudioHome()) homeStudioCtl.unmountPanelSeat();
else if (ih) {
homeStudioCtl.renderHomePanel();
const hp = qsD('.ag-cs-home-panel');
mr = hp && (ga(hp, A_PB) !== '1' || ga(hp, A_PM) !== '1') ? (sas(hp, [[A_PB, '1'], [A_PM, '1']]), 1) : 0;
} else homeStudioCtl.parkPanelSeat();
if (mr && !extNow) markRim();
}
if (!extNow && (f || t || (r && (inHome || prevWasInHome || cfg[K_CR] !== 'off' || rippleCtl.getMount?.())))) safe(() => rippleCtl.sync?.());
if (!extNow && (frc || t)) safe(() => convAuraCtl.sync?.(true));
if (effectiveFull || c || o) { hadModelPanelOpen = !!mp; syncModelMenuRootAttrs(mp); }
if (f || c) syncComposers(measured, deferHeavyConvWork);
else {
if (!dhw && !extNow && tk) sc.syncThinkingSparks?.(latestPrimaryModelInfo, latestPaneModelMap);
if (flags.mp) modelGlyphCtl.syncModelSelectorPanel(latestPrimaryModelInfo);
else if (mc) syncMP(latestPrimaryModelInfo);
if (actualRouteJump && fc) notifyActivePaneModules(actPane, fc, true);
}
if (extNow) {
scHs.routeInitialized = true; scHs.wasInHome = inHome; scHs.wasInFormalConv = !!(!inHome && fc);
} else if (frc) sc.syncHeroRouteChoreography?.(measured);
else {
if (s && sidebarSnap) sc.syncSidebarSelectionGlide?.(sidebarSnap);
if (cf) sc.syncHeroCCaustics?.(vh);
}
if (!dhw && (frc || l)) syncDs();
if (f || o) { if (!extNow) sc.syncLensOverlayOrigins?.(lo); syncPopupOverlayMirrors(); }
if (!extNow && (routeJumped || r || c || o)) markRim(sw);
const needTh = !!(f || l || routeJumped || ((flags.s || flags.g || flags.o) && W.__agPrismThought?.getTranslateTitles?.()));
const jr = routeJumped ? [qsD(S_HM), fc, ...addedRoots].filter(Boolean) : addedRoots;
if (dhw) {
const outR = addedRoots.filter((x) => !isDis(x) && (!fc || !hasIn(fc, x)));
if (outR.length) syncHostAnimatedIcons(outR);
const expCid = ci || '';
const verifyConv = () => {
if (destroyed) return null;
const cv = sc.findFormalConvView?.(), cid = cv && (ga(cv, K_CID) || resolveCascadeId(null) || '');
if (!cv || cv !== fc || (expCid && cid && cid !== expCid)) { if (cv) qSync('r'); return null; }
return cv;
};
sc.scheduleDeferredConvEntry?.(() => {
const cv = verifyConv(); if (!cv) return false;
const ex = isExtTheme(), cp = !ex && qs(cv, `${TK_SUB_SEL}, ${S_RP}`) ? measureCrabClearanceAll() : null;
runGuardedMut(() => { if (cp) syncComposers({ cp }, false); stampBgCmdWrap(cv); syncBleedTables(); if (!ex) { sc.syncThinkingSparks?.(latestPrimaryModelInfo, latestPaneModelMap); sc.syncHeroCCaustics?.(); } syncDs(); });
scheduleHostEnhancerSync(false, { f: true }); qCaret(false, false, false);
return true;
}, 140, () => {
const cv = verifyConv(); if (!cv) return;
runGuardedMut(() => syncHostAnimatedIcons([cv]));
syncWf();
scanTh();
});
} else if (deferRoutePostSync) {
const expCi = ci || '', expHome = inHome, snapTurbo = turboRoots;
const snapOff = !!(effectiveFull || s || c || o || r), snapWf = !!(f || routeJumped), snapCol = collapsibleScope;
getDomBus().scheduleTask('ui:route-post-sync', () => {
if (destroyed || scHs.wasInHome !== expHome || (expCi && lastFormalCascadeId && lastFormalCascadeId !== expCi)) return;
runGuardedMut(() => {
if (snapTurbo) syncHostTurbo(snapTurbo);
if (jr.length) syncHostAnimatedIcons(jr);
if (needTh) scanTh();
if (snapOff) syncOffscreenRunningIo();
});
if (snapWf) syncWf(); else if (l) syncWf(snapCol);
}, { priority: 'background' });
} else {
if (f) syncHostAnimatedIcons(null);
else if ((routeJumped || b) && jr.length) syncHostAnimatedIcons(jr);
if (needTh) scanTh();
}
if (f || g) ensureSettingsSection();
if (frc || t || actualRouteJump) ensurePulseBridge(!!(f || t || actualRouteJump));
if (!deferRoutePostSync && (effectiveFull || s || c || o || r)) syncOffscreenRunningIo();
});
if (effectiveFull || c || r || routeJumped) for (const k of ['PeriodicPicker', 'PeriodicStub']) safe(() => wp(k)?.onHostTriggerChanged?.());
if (!dhw) {
if (frc || l || b || t || s || g || o) {
const ef = routeJumped ? { ...flags, f: true } : flags, sr = !ef.f && (addedRoots.length || collapsibleScope) ? [...addedRoots, ...(collapsibleScope || [])] : null;
scheduleHostEnhancerSync(!!(f || (!deferRoutePostSync && routeJumped) || g || o || (t && !isConvRunning(true))), ef, sr, fc || activeConvView);
}
if (!deferRoutePostSync) { if (f || routeJumped) syncWf(); else if (l) syncWf(collapsibleScope); }
}

perfStats.lastSyncMs = +(pNow() - t0).toFixed(3);
perfStats.syncCount += 1;
};

  function scheduleSync() {
    if (destroyed) return;
    const highPri = !!(dirtyFlags.f || dirtyFlags.r || dirtyFlags.t || dirtyFlags.s || dirtyFlags.c || dirtyFlags.o || dirtyFlags.g || dirtyFlags.mp);
    if (syncQueued) {
      if (highPri && !syncIsRaf && !D.hidden && syncTimer) { CT(syncTimer); syncTimer = null; syncQueued = false; }
      else return;
    }
    syncQueued = true;
    const run = () => { syncTimer = null; syncQueued = false; runSync(false); };
    if (!D.hidden && (highPri || !isConvRunning(true)) && (syncTimer = rAF(run))) syncIsRaf = true;
    else { syncIsRaf = false; syncTimer = ST(run, D.hidden ? 50 : 96); }
  }

  let quotaEmail;
function onStoreChanged() {
const st = cachedStore?.getState?.(), email = st?.userStatus?.email;
if (email !== quotaEmail) { quotaEmail = email; hsSt.i?.clearQuota?.(W.__agPrismMetricsLast?.quotaContext); }
if (qsD(S_HM) && isStudioHome()) refUsage();
if (D.hidden) { pendHidS = true; return; }
if (st) {
const cs = st.conversation?.convoState, cid = cidOfCs(cs), sum = sumOf(st, cid);
const snapKey = [location.pathname || '', cs?.type || '', cid, sum.status ?? '', sum.notFullyIdle ? 1 : 0, sum.hasError ? 1 : 0, sum.hasRunningSubagents ? 1 : 0, st.userStatus?.name || ''].join('|');
if (snapKey === lastStoreSnapKey) return;
lastStoreSnapKey = snapKey;
}
qSync('cr');
}



  let blurTm = 0, lbr = 0;
  const clearWinBlur = () => safe(() => {
    blurTm = cT(blurTm);
    const h = de();
    if (ha(h, BLUR_ATTR)) {
      runGuardedMut(() => { ra(h, BLUR_ATTR); syncEffBlurCss(h); });
      syncRigPwr();
      syncSnowState();
      safe(() => { convAuraCtl.wake?.(false); convAuraCtl.sync?.(true); getTel()?.refresh?.(); });
    }
  });
  const wakeWinBlur = () => safe(() => {
    const hasA = ha(de(), BLUR_ATTR);
    if (!hasA && !blurTm) return;
    const t = pNow();
    if (!hasA && blurTm && t - lbr < 400) return;
    lbr = t;
    clearWinBlur();
    if (!hasFoc()) onWinBlur();
  });
  function onWinBlur() {
    safe(() => {
      if (spDrag) { spDrag = false; scheduleResizingEnd(); }
      if (destroyed || blurTm) return;
      lbr = pNow();
      blurTm = ST(() => safe(() => {
        blurTm = 0;
        const h = de();
        if (!destroyed && !hasFoc() && ga(h, BLUR_ATTR) !== '1') { runGuardedMut(() => { sa(h, BLUR_ATTR, '1'); syncEffBlurCss(h); }); syncRigPwr(); syncSnowState(); }
      }), 1200);
    });
  }
  const onWinPointerMove = (ev) => safe(() => { wakeWinBlur(); if (!isDragSuspendedRoot()) prismRimCtl.onPointerMove?.(ev); });
  const onWinPointerUp = () => safe(() => { if (!destroyed) { scCtl.prepareConvPressDip?.(null); if (spDrag) { spDrag = false; scheduleResizingEnd(); } } });
  const onWinResize = () => safe(() => { if (!destroyed) { markRim(); smoothCaretCtl.bumpMetricsEpoch?.(); qCaret(false, false, true); if (hasTt || hasSnowOff) qSync('c'); } });
  const onWinStorage = (ev) => safe(() => { if (!destroyed && (ev?.key === K_PR || ev?.key === K_FCFG)) { if (ev.key === K_FCFG && getWriteEp() <= epS.a) { const f = readLsObj(K_FCFG, true); if (f) O.assign(baseCfg, expAlias(stripMeta(f))); } cfg = loadSettings(baseCfg, null, false, false, true); markAllDirty(); applyRootAttrs(); scheduleSync(); syncDock(); } });
  let wpVarsRaf = 0;
  const onWpVars = () => safe(() => {
    if (destroyed || wpVarsRaf) return;
    const run = () => { wpVarsRaf = 0; if (!destroyed) { syncTitleBarOv(false); prismRimCtl.refreshWpSpec?.(); } }, b = getDomBus();
    wpVarsRaf = !D.hidden ? (isFn(b?.measure) ? (b.measure('ui:wp-vars', run), 1) : rAF(run)) : 0;
    if (!wpVarsRaf) run();
  });
  const cPoll = () => { if (pollTimer !== null) { clearInterval(pollTimer); pollTimer = null; } };
  const onDocVisibilityChange = () => safe(() => {
    if (destroyed) return;
    const h = de();
    runGuardedMut(() => { tA(h, 'data-ag-cs-doc-hidden', !!D.hidden); if (D.hidden) setAttrIfChanged(h, 'data-ag-cs-blur-p', '1'); else syncEffBlurCss(h); });
    syncSnowState();
    if (D.hidden) return cPoll();
    if (hasFoc()) clearWinBlur();
    checkThemeAndHomeHealth();
    if (lcStarted) restartPollTimer();
    if (pendHidS) { pendHidS = false; markAllDirty(); scheduleSync(); }
  });

  const isEditableTarget = (el) => !!el && (/^(?:INPUT|TEXTAREA|SELECT)$/.test(tagU(el)) || ga(el, 'contenteditable') === 'true' || !!(el.isContentEditable || cl(el, `${S_CE},input,textarea,select,[role="textbox"]`)));

  const SLASH_CMD_RE = /^\/(plan|goal|boost|teamwork|swarm|browser|compact|schedule|grill-me|learn)(?:\s|$)/i;
  let lastSlashNotifyAt = 0, lastSlashNotifyCmd = '';
  const isSbAct = (t) => !!cl(t, 'button,[role="button"],input');
const dispatchComposerSubmit = (scopeEl, btn) => {
    if (!cl(scopeEl, S_HM)) scCtl.triggerSendLaunch?.(scopeEl, btn);
    const box = cl(scopeEl, `${S_IB},${S_CC},${_ts(T_SQ)},[data-side-panel-focus-scope="true"]`);
    const ed = (box && qs(box, `${S_CE},textarea,input`)) || scopeEl;
    const rawTxt = String(ed?.innerText ?? ed?.[K_TC] ?? ed?.value ?? '').trim();
    if (rawTxt.length >= 2 && !motionReduced()) safe(() => { const sn = wp('SnowEnhancer'); sn?.markInteraction?.(); sn?.triggerShed?.(scopeEl, { mode: 'burst' }); });
    const m = SLASH_CMD_RE.exec(rawTxt);
    if (m) {
      const cmd = lcw(m[1]), now = dNow();
      if (cmd !== lastSlashNotifyCmd || now - lastSlashNotifyAt >= 800) { lastSlashNotifyCmd = cmd; lastSlashNotifyAt = now; notifyMascot('slash-cmd', { cmd }); }
      return;
    }
    notifyMascot('send', {});
  };

const fireSend = (el, btn) => { if (cl(el, S_HM)) trigLift(); convAuraCtl.triggerStart?.(findConvForTarget(el)); dispatchComposerSubmit(el, btn); };
  const onWinKeyDown = (ev) => safe(() => {
    if (destroyed || !ev) return;
    wakeWinBlur();
    const et = ev.target, noMod = !ev.ctrlKey && !ev.metaKey && !ev.altKey;
    if (ev.key === 'Enter' && !ev.shiftKey && noMod && !ev.isComposing && ev.keyCode !== 229 && cl(et, `${S_IB} ${S_CE}`)) {
      const sm = qsD(_ts('slash-command-menu'));
      if (sm && (sm.getClientRects?.().length ?? 1) > 0) return;
      trackActivePaneFromTarget(et, false);
      return fireSend(et);
    }
    if (ev.key === '[' && noMod && !isEditableTarget(et) && !cl(et, `${S_DLG},.monaco-editor`)) {
      const html = de(), k = 'data-ag-cs-sidebar-collapsed';
      if (!html || cfg[K_SRST] === false || isExtTheme()) return;
      bumpResizingPulse(); invCaretLay();
      ga(html, k) === '1' ? ra(html, k) : sa(html, k, '1');
    }
  });

  const onWinClick = (ev) => safe(() => {
    const t = ev?.target, sc = scCtl;
    if (destroyed || !t?.closest || isThoughtIsolatedNode(t)) return;
    if (getTelemetryMode() !== 'off') {
      const hitPulse = isPulseHostNode(t) ? t : cl(t, PULSE_HOST_SEL) || (isFn(ev.composedPath) ? ev.composedPath().find(isPulseHostNode) : null);
      if (hitPulse) actPulse(hitPulse);
      if (hitPulse || wasContextCardOpen) ST(() => !destroyed && syncContextCardOpenNotify(), 28);
    }
    if (cl(t, S_TKT)) ST(scanTh, 25);
const isEn = (b) => b && !b.disabled;
const sendBtn = cl(t, `${_ts('input-send-button')},${_ts('send-button')}`);
if (isEn(sendBtn)) {
trackActivePaneFromTarget(sendBtn, false);
if (ga(sendBtn, A_IC) === 'arrow-up-launch' && isMotionStandardOrUltra()) safe(() => motionEngine?.triggerIcon?.(sendBtn, 'launch'));
fireSend(sendBtn, sendBtn);
}
const qBtn = cl(t, _ts(T_QM) + ' button');
if (isEn(qBtn) && (/send/i.test(`${ga(qBtn, 'aria-label') || ''} ${qBtn[K_TC] || ''}`) || qs(qBtn, '.lucide-arrow-right,.lucide-arrow-up,.lucide-send'))) sc.triggerSendLaunch?.(qBtn, qBtn);
const sbRow = cl(t, S_SBR);
if (sbRow && !isSbAct(t)) sc.prepareConvSwitchExit?.(sbRow);
const copyBtn = cl(t, `[${A_IC}="copy-check"],pre button,button[aria-label*="Copy" i],button[aria-label*="复制"]`);
if (isEn(copyBtn) && !isThoughtIsolatedNode(copyBtn)) {
if (ga(copyBtn, A_IC) === 'copy-check' && !motionReduced() && isFn(motionEngine?.triggerIcon)) safe(() => motionEngine.triggerIcon(copyBtn, 'check', { revertAfterMs: 1600 }));
notifyMascot('code-copied');
}
    const navTurn = cl(t, `${_ts('conversation-navigator-turn')},${_ts('conversation-navigator-group')}`);
    if (navTurn) sc.triggerHeroESonar?.(navTurn);
    const grpBtn = cl(t, `${S_DLG} [role="group"] button`);
    if (grpBtn && !ha(grpBtn, 'data-ag-cs-key') && !handledGroupClicks.has(ev)) {
      handledGroupClicks.add(ev);
      const grp = cl(grpBtn, '[role="group"]'), gp = lastGrpPress;
      if (gp?.group === grp && gp.prevBtn && gp.prevBtn !== grpBtn) runSettingsGroupGlide(grp, gp.prevBtn, grpBtn, gp.prevRect);
    }
const dlgHit = cl(t, `${S_DLG} button,${S_DLG} [role="tab"],${S_SSB} button,${S_SMS} button`);
if (!byId(SETTINGS_SEC_ID) && dlgHit && !cl(t, '#' + SETTINGS_SEC_ID) && isHostSettingsDialog(cl(dlgHit, `${S_DLG},${S_SMS},${S_SSB}`))) qSync('g');
if (cl(t, S_WF) && isCompOn()) sc.scheduleWorkedForClickSync?.();
const bumpFlag = (k, ms) => { const q = () => { if (!destroyed) qSync(k); }; q(); ST(q, ms); };
if (cl(t, _ts('toggle-overview-panel'))) bumpFlag('o', 80);
if (cl(t, _ts('holiday-frost-dismiss-button'))) bumpFlag('c', 60);
  });

  const onWinFocusIn = (ev) => safe(() => { if (!destroyed) trackActivePaneFromTarget(ev?.target, true); });
  const onDocPointerDown = (ev) => safe(() => {
    wakeWinBlur();
    const t = ev?.target, sc = scCtl;
    if (t?.closest) {
      trackActivePaneFromTarget(t, true);
      const sbRow = cl(t, S_SBR);
      if (sbRow) {
        if (!isExtTheme()) sc.lockSidebarRowRunningOnPointerDown?.(sbRow);
        if (!isSbAct(t)) sc.prepareConvPressDip?.(sbRow);
      }
      if (isSplitResizeHandle(t)) {
        spDrag = true;
        markResizingRoot();
        resizeEndTm = (cT(resizeEndTm), ST(() => finishResizing(true), 10000));
      }
      if (isMotionStandardOrUltra()) {
        if (!cl(t, S_DLG)) {
          const triggerEl = cl(t, 'button, [role="button"], [data-testid]'), hasXY = isF(ev.clientX) && isF(ev.clientY);
          if (triggerEl || hasXY) scHs.lastTriggerOrigin = { el: triggerEl || null, x: hasXY ? ev.clientX : NaN, y: hasXY ? ev.clientY : NaN, at: pNow() };
        } else if (!cl(t, '#' + SETTINGS_SEC_ID)) {
const grp = cl(t, `${S_DLG} [role="group"]`), g = chOf(grp);
if (g) {
const prevBtn = AF(g).find((x) => ga(x, 'aria-pressed') === 'true' || ha(x, 'data-pressed') || ga(x, 'aria-checked') === 'true' || ga(x, 'data-state') === 'on') || null;
lastGrpPress = { group: grp, prevBtn, prevRect: rc(prevBtn) };
}
        }
      }
    }
    notifyMascot('activity', {});
    if (cl(t, S_IB)) safe(() => wp('SnowEnhancer')?.markInteraction?.());
    if (isCaretOn() && cl(t, S_IB)) qCaret(false);
  });
  const MODIFIER_ONLY_KEYS = new Set(spB('Shift|Control|Alt|Meta|CapsLock|NumLock|ScrollLock'));
  let caretTypingFrame = 0, caretTypingEd = null, caretTypingNode = null, caretFrameRaf = 0;
  const typingShedCtl = mkCtl(smoothCaretMod?.createTypingShedBridge, { getSnowEnhancer: () => wp('SnowEnhancer'), getOnUserType: () => msRig?.onUserType, ceSel: S_CE, shellSel: `${S_IBX},${S_CC}` }, null);
  const queueMascotUserType = (ev, tgt) => typingShedCtl?.queue?.(ev, tgt);
  const onDocCaretEvent = (ev) => safe(() => {
    const type = ev?.type || '', ae = D.activeElement, tg = ev?.target;
    if (type === 'focusin') trackActivePaneFromTarget(tg, true);
    if ((type === 'keydown' || type === 'keyup') && ev?.key && MODIFIER_ONLY_KEYS.has(ev.key)) return;
    if (type === 'mouseup' && !cl(tg, S_IB) && !cl(ae, S_IB)) return;
    if (incS('scroll|selectionchange|keydown|keyup', type)) {
      if (!cl(ae, S_IB)) return;
      if (type === 'scroll' && tg && tg !== ae && !hasIn(ae, tg) && (tg === D || tg === de() || tg === D.body || tidOf(tg) === 'autoscroll-viewport' || !hasIn(tg, ae))) return;
    }
    const isInp = type === 'input' || type === 'compositionupdate', isTyping = isInp || type === 'keyup' || type === 'compositionend', isEnt = type === 'keyup' && ev?.key === 'Enter';
    const curEd = isInp || type === 'compositionend' ? cl(tg, S_CE) || tg || ae : ae, curNode = D.getSelection?.()?.focusNode || null;
    if (isEnt) invCaretLay();
    if (!(!isEnt && caretTypingFrame && curEd && curEd === caretTypingEd && (isInp || type === 'keyup' || (type === 'selectionchange' && curNode === caretTypingNode)))) {
      qCaret(isTyping, false, type === 'focusin', type === 'scroll');
      if (isInp) { caretTypingFrame = 1; caretTypingEd = curEd || null; caretTypingNode = curNode; if (!caretFrameRaf) caretFrameRaf = rAF(() => { caretFrameRaf = caretTypingFrame = 0; caretTypingEd = caretTypingNode = null; }); }
    }
    if ((type === 'input' || type === 'compositionend') && cl(tg, S_IB)) queueMascotUserType(ev, tg);
  });
  const onDocTransitionEnd = (ev) => safe(() => {
    const pn = ev?.propertyName || '';
    if (pn && /color|opacity|shadow|fill|stroke|filter|outline/i.test(pn)) return;
    if (ev?.target?.id === 'ag-prism-periodic-picker-root' && pn === 'height') markRim();
    if (isCaretOn() && cl(ev?.target, S_IB)) { invCaretLay(); qCaret(false, false, false); }
  });
const ATTR_OBSERVED_TIDS = new Set([T_CV, T_SBR, T_WF, T_TH, T_CF, T_RP, T_TK, T_SQ, T_SQC, T_QM, T_AQO, T_IN, T_IP, T_CC, T_CP, T_SP, 'holiday-snow-overlay', 'toggle-aux-sidebar', 'toggle-maximize-pane', ...OV_TIDS]);
let tkMicroQueued = false;
const isTkOrQHit = (el) => {
if (!isElementLike(el)) return false;
const tid = tidOf(el), cls = clsOf(el);
return tid === T_TK || tid === T_SQ || tid === T_SQC || tid === T_QM || tid === T_AQO || tid === T_IN || tid === T_IP || tid === T_CC || tid === T_CP || incS(cls, 'agy-takeover-') || incS(cls, 'agy-scroll-bottom') || !!(hasCh(el) && qs(el, TK_SUB_SEL));
};
const syncTakeoverNow = () => {
if (destroyed || tkMicroQueued || isExtTheme()) return;
tkMicroQueued = true;
Promise.resolve().then(() => {
tkMicroQueued = false;
if (destroyed || D.hidden || isExtTheme()) return;
invCaretLay();
const cp = measureCrabClearanceAll(), clList = isCaretOn() ? smoothCaretCtl.measureSnapshot?.(false, false) : null;
runGuardedMut(() => { syncComposers({ cp, cl: clList }, false); });
markRim();
}).catch(() => {});
};
const ROOT_ATTR_FILTER = spB('class|dir|lang|hidden|aria-expanded|data-state|data-ag-queued-act|data-selected|data-cascade-id|data-ag-prism|data-ag-prism-lang-owned|data-ag-theme-id|data-ag-cs-theme|data-ag-cs-corners|data-ag-prism-host-i18n|data-ag-prism-mode|data-ag-pp-open|data-ag-prism-wallpaper|data-ag-wp-live|data-ag-prism-wallpaper-hole|data-ag-wp-tint|data-has-browser-hole|data-has-drawer-browser-hole');
const isHoleA = (an) => an?.charCodeAt(0) === 100 && /^data-has-(?:drawer-)?browser-hole$/.test(an);
const isSkipNode = (n, pS) => isThoughtIsolatedNode(n) || isOwnPluginNode(n, pS) || isHoverCardNode(n);
const syncThAttr = () => { if ((ga(de(), 'data-ag-cs-theme') === 'dark') !== isDarkTheme()) applyRootAttrs(); };
const onRootMutations = (mutations) => safe(() => {
if (destroyed || internalDomMutating || scCtl.isStreamMutating?.() || !mutations?.length) return;
const tpGuard = getTpGuard();
if (D.hidden) {
for (const m of mutations) {
tpGuard?.stampForeignMutation?.(m);
if (!isThoughtMutationRecord(m) && !isOwnPluginMutation(m) && !tpGuard?.isForeignMutation?.(m)) { pendHidS = true; break; }
}
return;
}
let anyRelevant = false, urgentTk = false, convMount = false, caretDirty = false, ctxCache = null, bS = 0, seenAdd = null, seenRem = null;
const hit = (ks) => { for (const k of ks) dirtyFlags[k] = true; anyRelevant = true; };
for (const m of mutations) {
tpGuard?.stampForeignMutation?.(m);
if (tpGuard?.isForeignMutation?.(m)) continue;
const { type: mt, attributeName: an, target: tgt, addedNodes: aN, removedNodes: rN } = m;
if (mt === 'attributes') {
if (an === 'data-ag-prism-host-i18n') { hit('g'); continue; }
if (an === 'dir') { if (!alCssRtl && savedAlertCss && isRtlEl(tgt)) { dTbRts.add(tgt); anyRelevant = true; } continue; }
if (tgt === D.body || tgt === de()) {
if (an === 'lang' || an === 'data-ag-prism-lang-owned') { if (tgt === de()) { natT = -1e9; applyRootAttrs(true); syncDock(); hit('g'); } continue; }
if (an === 'data-ag-pp-open') { runGuardedMut(() => syncEffBlurCss(tgt)); prismRimCtl.markDirty?.(); hit('c'); continue; }
if (/^data-ag-(?:prism-wallpaper|wp-(?:live|tint))/.test(an) || isHoleA(an)) { syncThAttr(); onWpVars(); hit('r'); continue; }
if (an === 'data-ag-prism-mode' || an === 'data-ag-cs-corners') { invRim(); dirtyFlags.c = true; }
if (an === 'data-ag-theme-id') { invRim(); hit('cr'); }
if (an === 'class') syncThAttr();
hit('t'); continue;
}
if (isHoleA(an)) { hit('r'); continue; }
if (tidOf(tgt?.[K_PE]) === T_AP) {
let dc = false;
runGuardedMut(() => { dc = axU(tgt[K_PE], true); });
if (dc) hit('a'); else if (an === 'style') maybeBumpAuxResize();
continue;
}
if (an === A_QA) { if (!isThoughtIsolatedNode(tgt) && !isHoverCardNode(tgt)) hit('c'); continue; }
if (an === 'data-cascade-id') { if (!isOwnPluginNode(tgt)) { convMount = true; hit('rc'); } continue; }
const tid = tidOf(tgt), isClrWrap = (an === 'class' || an === 'hidden') && (ha(tgt, A_TK) || ha(tgt, A_Q) || ha(tgt, A_TT) || seenClrWraps.has(tgt) || clHas(tgt, 'agy-takeover-frame'));
if ((!ATTR_OBSERVED_TIDS.has(tid) && !isClrWrap) || isSkipNode(tgt)) continue;
if (isClrWrap && !ATTR_OBSERVED_TIDS.has(tid)) { hit('c'); continue; }
if (tid === T_SBR) { if (an === 'data-selected') { if (ga(tgt, 'data-selected') === 'true') stSbRun(tgt); hit('s'); } }
else if (tid === T_WF || tid === T_TH || tid === T_CF) { hit('l'); if (tid[0] === 't') dirtyFlags.tk = true; else if (tid[0] === 'c') dirtyFlags.cf = true; dColTgt.add(tgt); }
else if ((TK_TIDS.has(tid) && tid !== 'agent-loading') || tid === 'holiday-snow-overlay') hit('c');
else if (tid === T_SP || OV_TIDS.has(tid)) hit('o');
else if (tid === 'toggle-aux-sidebar' || tid === 'toggle-maximize-pane') hit('a');
continue;
}
if (mt === 'childList') {
if (tagU(tgt) === 'STYLE' && !tgt.id && (ga(tgt, TS_A) !== '1' || tgt[K_TC]) && !tpGuard?.isForeignPluginNode?.(tgt)) { dTbRts.add(tgt); anyRelevant = true; continue; }
let pCtx = null;
if (isElementLike(tgt)) {
pCtx = (ctxCache || (ctxCache = new Map())).get(tgt);
if (!pCtx) {
const p = !isSkipNode(tgt) && !!cl(tgt, `${S_IB},.agy-composer-footer`);
pCtx = isSkipNode(tgt) ? { k: true } : { k: false, c: !!cl(tgt, S_CV), p, e: p && !!cl(tgt, S_CE), s: inSbP(tgt), r: inSbRow(tgt), d: !!cl(tgt, S_DLG), m: !!cl(tgt, MODEL_PANEL_SEL) };
ctxCache.set(tgt, pCtx);
}
if (pCtx.k) continue;
if (tidOf(tgt) === T_AP) hit('a');
}
const inComp = !!(pCtx?.p), inEd = !!(pCtx?.e);
if (inEd && (aN?.length || rN?.length)) caretDirty = true;
const isSibHost = bS < 40 && !!(isElementLike(tgt) && !inComp && !pCtx?.s && !pCtx?.d && tgt !== D.body && tgt !== de() && (!pCtx?.c || tidOf(tgt) === T_CV) && qs(tgt, S_IB));
const scanList = (list, isAdd) => {
if (!list?.length) return;
const seen = mutations.length > 1 ? (isAdd ? (seenAdd || (seenAdd = new Map())) : (seenRem || (seenRem = new Map()))) : null;
for (const node of list) {
if (!isElementLike(node) || isSkipNode(node, !!pCtx)) continue;
if (seen) { if (seen.has(node) && seen.get(node) === pCtx) continue; seen.set(node, pCtx); }
const nt = tidOf(node);
if (inEd && !nt && !isTkOrQHit(node) && !/^(?:BUTTON|STYLE|IMG)$/.test(tagU(node))) continue;
if (isAdd && nt === T_SBR && ga(node, 'data-selected') === 'true') stSbRun(node);
if (!inEd && bS++ >= 40) { hit('rclbosg'); dirtyFlags.tk = dirtyFlags.cf = true; if (isAdd && isElementLike(tgt)) dTbRts.add(tgt); break; }
classifyDirtySubtree(node, isAdd, pCtx);
if (inComp && !inEd) { hit('cr'); caretDirty = true; }
if (nt === T_CV || nt === 'autoscroll-viewport' || (!pCtx?.c && !pCtx?.p && !pCtx?.s && hasCh(node) && qs(node, `${S_CV},${S_VP}`))) { if (isAdd) convMount = true; }
else if (isTkOrQHit(node) || isSibHost) { hit('co'); urgentTk = true; }
anyRelevant = true;
}
};
scanList(aN, true);
if (rN?.length) {
if (isElementLike(tgt) && ha(tgt, 'data-ag-cs-bg-cmd-wrap')) { hit('m'); dirtyBgCmds.add(tgt); }
scanList(rN, false);
}
}
}
if (caretDirty) { invCaretLay(); if (isCaretOn() && !dirtyFlags.c && !caretTypingFrame) qCaret(false); }
if (urgentTk && !convMount) syncTakeoverNow();
if (anyRelevant && (O.values(dirtyFlags).some(Boolean) || dTbRts.size > 0)) scheduleSync();
});
const hasRouteHit = (ls) => {
if (ls) for (const n of ls) {
if (!isElementLike(n) || isSkipNode(n)) continue;
const t = tidOf(n);
if (t === T_CV || t === 'autoscroll-viewport' || t === 'home-studio' || clHas(n, 'agy-home') || ha(n, 'data-tiling-pane') || (hasCh(n) && qs(n, `${S_CV},${S_VP},${S_HM}`))) return true;
}
return false;
};
const onRouteNav = () => safe(() => {
if (destroyed || D.hidden) return;
const pc = resolveActivePrimaryCard(AF(qaD(S_IBCC))), cv = findConvForTarget(pc, pc) || qsD(S_CV);
notifyActivePaneModules(pc, isLiveMainConv(cv) ? cv : null);
qSync('rc');
});
const onRouteMutations = (ms) => safe(() => {
if (destroyed || D.hidden || internalDomMutating || !ms?.length) return;
for (const m of ms) {
const t = m?.target;
if (m && ((m.type === 'attributes' && m.attributeName === K_CID && !isOwnPluginNode(t)) || (m.type === 'childList' && (!t || (!cl(t, S_CV) && !cl(t, S_IB))) && (hasRouteHit(m.addedNodes) || hasRouteHit(m.removedNodes))))) {
pruneDeadConv();
if (actPane && !isLmCard(actPane)) actPane = null;
return onRouteNav();
}
}
});
let rootObsHandle = null;


const CAP_PASSIVE = { capture: true, passive: true };
const onDocScrollPin = (ev) => { if (!destroyed) pinConvOuterScroll(ev?.target); };
const CARET_LISTENERS = spB('keyup:1|mouseup:0|input:1|selectionchange:1|focusin:0|focusout:0|scroll:0|compositionupdate:1|compositionend:1').map((s) => { const [e, c] = spB(s, ':'); return [e, onDocCaretEvent, c === '1' ? true : CAP_PASSIVE]; });
const mkLs = (a, o) => a.map(([e, f, x = o]) => [e, f, x]);
const DOC_LISTENERS = mkLs([['pointerdown', onDocPointerDown], ['scroll', onDocScrollPin], ['transitionend', onDocTransitionEnd], ['visibilitychange', onDocVisibilityChange, true]], CAP_PASSIVE);
let caretListenersBound = false;
const syncCaretListeners = (enabled) => {
const want = !!(enabled && !destroyed && lcStarted);
if (want === caretListenersBound) return;
caretListenersBound = want;
evOp(D, want, CARET_LISTENERS);
if (!want && !destroyed) smoothCaretCtl.teardown?.();
};
const P_PASS = { passive: true };
const WIN_LISTENERS = mkLs([['pointermove', onWinPointerMove, CAP_PASSIVE], ['pointerup', onWinPointerUp], ['pointercancel', onWinPointerUp], ['focusin', onWinFocusIn, CAP_PASSIVE], ['resize', onWinResize], ['keydown', onWinKeyDown, true], ['click', onWinClick, true], ['storage', onWinStorage, false], ['blur', onWinBlur, false], ['focus', clearWinBlur, false], ['popstate', onRouteNav], ['hashchange', onRouteNav], ['ag-prism-wp-vars-updated', onWpVars, false]], P_PASS);
let pollTimer = null, coreTornDown = false;
const teardownCore = () => {
if (coreTornDown) return;
coreTornDown = destroyed = true;
for (const e of wPd.values()) { cT(e.t); e.res?.(false); } wPd.clear();
safe(() => { if (W[K_SR] === onWRes) { if (pWR) W[K_SR] = pWR; else delete W[K_SR]; } });
actPane = activeConvView = lastNotifiedPaneCard = lastNotifiedConvView = lastCrystalPrismCore = null; lastNotifiedCid = ''; latestPaneModelMap.clear();
cancelScheduledSync(); tbOvTm = cT(tbOvTm); scCtl.clearTransientTimers?.();
blRaf = cAF(blRaf); pendBlVps.clear(); clrS(bleedEls); dirtyTableRemoved = false;
clearWinBlur(); finishResizing(false); unmountCrab();
safe(() => offIo?.disconnect?.()); offIo = null; offObs.clear();
for (const t of pulseHealTimers) CT(t);
pulseHealTimers.clear(); syncMotionOffStyle(false); safe(() => { const g = getTpGuard(); g?.cancelCompatSeedProbe?.(); g?.clearThirdPartyMutex?.(D); });
for (const a of [OFF_A, 'data-ag-cs-native-footer-right', 'data-ag-ext-plugin', A_CO, A_CTK]) raAll(a);
scCtl.disconnectStreamObserver?.();
cPoll(); cancelHostEnhancerSync(); resetEnhancerDirty();
storeDebounce = cT(storeDebounce) || null;
pendingReplayRecs = []; replayMicroQueued = false; replayBusRef = null;
caretFrameRaf = cAF(caretFrameRaf); wpVarsRaf = wpVarsRaf > 1 ? cAF(wpVarsRaf) : 0; caretTypingFrame = 0; caretTypingEd = caretTypingNode = null; typingShedCtl?.dispose?.(); lastRootSig = '';
smoothCaretCtl.teardown?.(); prismRimCtl.cancelPendingRaf?.();
safe(() => { storeUnsub?.(); rootObsHandle?.disconnect?.(); motionBinding?.unbind?.(); });
rstAx(true); syncCaretListeners(false);
evOp(D, false, DOC_LISTENERS);
if (isFn(W.removeEventListener)) evOp(W, false, WIN_LISTENERS);
for (const c of [pbInst, hostEnhancerCtl, strictFocusCtl, batteryPowerCtl]) dstr(c);
storeUnsub = rootObsHandle = mainObserver = motionBinding = pbInst = strictFocusCtl = batteryPowerCtl = null;
modelGlyphCtl.teardownCrystalMount?.();
const cln = gCln();
if (isA(cln)) { const idx = cln.indexOf(teardownCore); if (idx >= 0) cln.splice(idx, 1); }
};
const _cln = gCln(); (isA(_cln) ? _cln : (GT.__agCsCleanups = [])).push(teardownCore);
let activePollMs = 0;
const checkThemeAndHomeHealth = () => {
if (destroyed || D.hidden) return;
const expectedThemeKey = getThemeKey();
if (expectedThemeKey !== lastThemeKey || !ha(de(), 'data-ag-prism')) applyRootAttrs();
else if ((W.electronNative?.customWindowControls === true || qsD(_ts('custom-window-controls'))) && !ha(de(), 'data-ag-custom-win-controls')) syncTitleBarOv(false);
if (isStudioHome()) {
if (homeStudioCtl.wasHero()) refUsage();
else if (!hsMod() && qsD(S_HM)) reqHsCh();
}
};
const restartPollTimer = () => {
if (destroyed || D.hidden) return cPoll();
const nextMs = Math.max(30000, Number(cfg.pollIntervalMs || baseCfg.pollIntervalMs) || 30000);
if (pollTimer !== null && activePollMs === nextMs) return;
cPoll(); activePollMs = nextMs;
pollTimer = setInterval(checkThemeAndHomeHealth, nextMs);
};
let lcStarted = false;
const startLifecycle = () => {
const root = de();
if (destroyed || lcStarted || !root) return;
lcStarted = true;
flattenMainStyleSheet();
const domBus = getDomBus(), obsOpts = { childList: true, subtree: true, attributes: true, attributeFilter: ROOT_ATTR_FILTER };
domBus?.attach?.(D, W);
if (isFn(domBus?.subscribe)) {
const subO = (pri, o) => ({ doc: D, win: W, priority: pri, ignoreEditor: true, observeOptions: o });
const unR = domBus.subscribe('ui-runtime-route', onRouteMutations, subO('normal', { childList: true, subtree: true, attributes: true, attributeFilter: [K_CID] }));
const unM = domBus.subscribe('ui-runtime-root', onRootMutations, subO('low', obsOpts));
rootObsHandle = mainObserver = { disconnect: () => { unR(); unM(); }, takeRecords: () => (isFn(domBus.discardMutations) ? domBus.discardMutations() : domBus.drainMutations?.()) };
} else if (typeof MutationObserver === 'function') {
const mo = new MutationObserver(onRootMutations); mo.observe(root, obsOpts); rootObsHandle = mainObserver = mo;
}
evOp(D, true, DOC_LISTENERS);
syncCaretListeners(isCaretOn());
if (isFn(W.addEventListener)) {
evOp(W, true, WIN_LISTENERS);
if (!isExtTheme()) motionBinding = bindMot();
}
syncMotionSpringTokens();
restartPollTimer();
if (!hasFoc()) onWinBlur();
ensureHooks(true);
syncStrictInputFocus(true);
syncBatteryPowerGuard(true);
markAllDirty();
runSync(true);
if (homeStudioCtl.wasHero() && isStudioHome()) refUsage();
if (cfg[K_CS] === false) getTpGuard()?.scheduleCompatSeedProbe?.({ doc: D, win: W, getCfg: () => cfg, isDestroyed: () => destroyed, onApply: saveSettingsBatchWithAck });
};
const isCssLive = () => lcStarted && ga(de(), 'data-ag-cs-style') === '1';
const prismRuntimeApi={
brand:'Obsidian Prism',version:VERSION,codeHash:CODE_HASH,
flattenCss:flattenMainStyleSheet,saveSettingsBatch,saveSettingsBatchWithAck,
refreshConfig(n){
const prevCfg={...cfg};
if(isO(n)){
if(n.__uiSlice)ensureLiteLocalesShim(n.__uiSlice);
const ff=!!n[K_FR],ae=+n.__ackEpoch||0,ce=getWriteEp();
if(ff&&ae>0&&ae<ce)return false;
if(ae>epS.a)epS.a=ae;
if(ae>ce)W[K_WE]=epS.p=ae;
const pL=ff&&ae===0&&ce>epS.a,cn=expAlias(stripMeta(n));
if(!pL){baseCfg={...baseCfg,...cn};if(n.binding!==undefined)baseCfg.binding=n.binding;}
cfg=loadSettings(baseCfg,ff?null:cn,ff,pL);
}else cfg=loadSettings(baseCfg);
if(lcStarted&&!destroyed)restartPollTimer();
if(!destroyed){syncStrictInputFocus(true);syncBatteryPowerGuard(true);}
if(cfg[K_CS]!==false)getTpGuard()?.cancelCompatSeedProbe?.();
if(isCssLive()){
const ch=[];
for(const k of new Set([...O.keys(prevCfg),...O.keys(cfg)]))if(prevCfg[k]!==cfg[k]&&SJ(prevCfg[k])!==SJ(cfg[k]))ch.push(k);
if(!ch.length&&n?.[K_FR]){applyRootAttrs(false);return true;}
if(ch.length===1&&ch[0]==='themeOverride'){dirtyFlags.t=true;applyRootAttrs(false);scheduleSync();return true;}
}
markAllDirty();lastAbsorbedSyncKey='';applyRootAttrs(true);runSync(true);
return true;
},
sync(n){
if(destroyed)return;
const thOnly=isO(n)&&O.keys(n).length>0&&O.keys(n).every((k)=>k==='themeOverride');
if(isO(n))applyLocalPatch(n);
if(thOnly&&isCssLive()){scheduleSync();return;}
lastAbsorbedSyncKey='';runSync(true);syncDock();
},
syncHomeStudio(){if(destroyed)return;resolveHomeStudioCtl();if(!lcStarted)return;markAllDirty();runSync(true);},
detachHomeStudio:disposeActiveHomeStudio,
syncTelemetry(){if(destroyed)return;ensurePulseBridge(true);syncAbsorbedModules(true);},
detachTelemetry:detachPulseBridge,
syncHostEnhancer(){if(destroyed)return;const c=resolveHostEnhancerCtl();safe(()=>{c.onThemeChange?.(false);c.sync?.();});},
detachHostEnhancer:disposeActiveHostEnhancer,
syncAbsorbed:()=>syncAbsorbedModules(true),
getState(){
const ca=convAuraCtl.getInstance?.(),ac=!!ca?.host?.[K_IC],rm=rippleCtl.getMount?.(),rmOn=!!rm?.canvas?.[K_IC];
const tp = getTpGuard();
return{
brand:'Obsidian Prism',version:VERSION,cfg:normCfg(cfg),motionLevel:getMotLvl(),lightPreset:getLightPreset(),
hasThoughtModule:!!getTh(),hasOmniModule:!!wp('Omni'),hasSidebarStudio:!!wp('Sidebar'),
hasContextMenu:!!getCtx(),hasHostEnhancer:isFn(hostEnhancerCtl?.getDebugState),
usageRecordsCount:homeStudioCtl.getUsageRecordsCount(),hasPanel:homeStudioCtl.hasConnectedPanel(),
hasRipple:rmOn,rippleMode:rmOn?rm.mode||'home':'off',rippleSleeping:!rm||!!rm.sleeping,
rippleAura:rm?{...rm.aura}:null,hasConvAura:ac,convAuraPhase:ac?convAuraCtl.advancePhase(pNow()):'off',
convAuraSleeping:!ca||!!ca.sleeping,convAuraDrawCount:ca?ca.drawCount:0,
convAuraCanvasSize:ca?{width:ca.width,height:ca.height}:null,
convAuraOptics:ca?.lastOptics?{...ca.lastOptics}:null,
hasCrab:!!(msRoot&&msRoot[K_IC]),hasDualRig:!!msRig,hasSmoothCaret:!!qsD('.ag-cs-smooth-caret'),
hasPulseBridge:!!pbInst?.getDebugState?.()?.attached,hasStreamObserver:!!scCtl.hasStreamObserver?.(),
titleBarOverlay:wMod('__agPrismTitleBarOverlay')?.getLastOverlay?.()||null,
modelInfo:latestPrimaryModelInfo?{...latestPrimaryModelInfo}:null,perf:{...perfStats},
thirdPartyDiagnostics:tp?.getThirdPartyDiagnostics?.(D,W)||tp?.detectExternalPlugins?.(D,W)||{ctx:[],i18n:[],omni:[],coexistB:[],mutex:[],heavyThemes:[]},
};
},
suppressEntryMotion(ms){scCtl.suppressEntryMotion?.(ms);},
destroy() {
teardownCore();
for (const k of spB('Telemetry|EffortSlider|Thought|Omni|Sidebar|PeriodicStub|PeriodicPicker|ProjectPartitions|HostI18n|Wallpaper|Suggester|SnowEnhancer')) dstr(wp(k));
dW('PrismSnowEnhancer|PrismPeriodicStub|PrismPeriodicStubFactory|PeriodicPendingOpen|PeriodicFullLoaded|PeriodicStubHash', '__ag');
safe(() => wp('InlineDiff')?.unbindHooks?.());
dstr(ownedCtxMenu || getCtx());
const sc = scCtl;
for (const k of spB('cancelDeferredHydration|flushAllStreamArtifacts|clearWorkedForAutoUnfoldAttrs')) safe(() => sc[k]?.());
for (const f of [disposeActiveHomeStudio, restoreAllHostAnimatedIcons, unmountCrab, restoreHostTurbo, () => smoothCaretCtl.teardown?.(), () => prismRimCtl.teardown?.(), () => rippleCtl.unmount?.(), () => convAuraCtl.unmount?.()]) safe(f);
qaE(D, `[${A_PB}]`, clrPb);
qaE(D, '[data-ag-cs-effort]', (e) => e[K_CL].remove('ag-cs-effort-badge'));
clearCrabClearance();
qaE(D, S_IBX, (e) => rp(e, A_SN));
hasSnowOff = false;
qaE(D, '[data-ag-row-stagger]', (e) => { ra(e, 'data-ag-row-stagger'); rp(e, '--ag-row-i'); });
qaE(D, `${S_OVL},.agy-fastpick,${_ts('context-menu-popup')},${_ts('context-menu-submenu-popup')},[data-ag-cs-overview-shell]`, (e) => { rp(e, '--ag-origin-x'); rp(e, '--ag-origin-y'); });
raCs('effort|snow-off|placeholder|orch-active|model-overlay|aux-dual|overview-shell|prism-mirror|prism-reflect|settings-dlg|settings-nav|nav-active|conv-seat|conv-ripple-host|vp-wrap|swapping|vp-live|home-sheet|row-running|menu-open|auto-unfolded|outer-open|caustic|fiber-camp|pane-camp|sonar|stage-glide|liftoff-bubble|thought-streaming|spark-streaming|prism-cv|code-folded|bg-cmd-wrap|input-layer|hdr-open|rich-pre|glide-item|crab-anchor|bleed|rz');
for (const a of spB('has-sep|pv-warn|ag-sp-running|ag-no-thead')) raAll('data-' + a);
for (const m of [getDomBus(), getMascotHop(), ...spB('FontCustomizer|ReducedMotionGuard|StrictInputFocus|BatteryPowerGuard').map((k) => wMod('__agPrism' + k))]) safe(() => m?.dispose?.(D, W));
safe(() => { gMod('__agPrismSettingsPanel')?.destroy?.(D); dW('SettingsReady|OpenSettings|ToggleSettings', '__ag'); });
rmAll(pfx('#ag-prism-', 'theme-toggle,overlay-portal,mascot-hop-style,periodic-picker-css,periodic-picker-root,custom-fonts-style,settings-bridge-css,settings-ext-beta4-css,settings-v101-css,studio-v101-css,omni-css,motion-off-css,periodic-stub-css,project-partitions-css,part-hide-css,wallpaper-root,wallpaper-css,suggester-css') + ',.ag-prism-theme-toast,[data-ag-prism-partitions="1"],.ag-prism-mascot-hop-layer,.ag-pp-hold-ring,.ag-pp-mini-keycap,' + pfx('.ag-', 'omni-dock,omni-menu,prism-omni-menu,prism-omni-pane') + ',[data-ag-prism-omni-owned="1"],' + pfx('.ag-cs-', 'ctx-menu,ctx-toast,sb-more-wrap,code-fold-btn,nav-outline-popover,panel-row-glyph,orbital-backdrop,home-panel,home-panel-seat,liftoff-veil,sidebar-glide-pill,pill-glide,conv-aura-host,conv-glow,prism-rim-cv,snow-shed-cv,model-glyph,thinking-spark,perf-backdrop') + ',' + S_OEB + ',.ag-v2-habitat-prop,#' + SETTINGS_SEC_ID);
if (D.body) raCs('theme|theme-override', D.body);
const html = de();
if (html) {
for (const a of spB('perf-busy|prism-mutex|native-i18n')) ra(html, 'data-ag-' + a);
raCs(CS_BASE_S + '|battery-saving|ignore-rm|stream-active|sidebar-collapsed|has-crab|model-menu|takeover-open|cjk|chat-font|win-blur|blur-p|doc-hidden|resizing|mascot-drag|conv-ripple', html);
for (const s of spB('|thought-view|omni|link-target|sidebar-studio|sidebar-host-sync|project-partitions')) ra(html, 'data-ag-prism' + (s ? '-' + s : ''));
rp(html, '--ag-spring-sidebar-ease'); rp(html, '--ag-spring-sidebar-dur');
}
syncTitleBarOv(true);
},
};
W.__agPrism = W['__agClaudeStyle'] = prismRuntimeApi;
if (de()) startLifecycle();
else if (isFn(D.addEventListener)) {
const onReady = () => { if (de()) { evOp(D, false, rEv); startLifecycle(); } }, rEv = [['readystatechange', onReady], ['DOMContentLoaded', onReady]];
evOp(D, true, rEv);
}
});
