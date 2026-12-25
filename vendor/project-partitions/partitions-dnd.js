// Obsidian Prism -- Ch17 S1 Project Partitions Hierarchy Anchor & Direct Pointer DnD (vendor/project-partitions/partitions-dnd.js)
// Direct pointer drag (>5px), 2px accent drop line, 40px edge auto-scroll, #322 auto-assign, 1-click expand/collapse all.
// Pure DOM APIs only, SVG setAttribute('class', ...), pure ASCII CSS, 0 :has(), 100% --ag-prism-*, 11-locale dict (0 CJK in non-CJK).
(function (root) {
'use strict';
const G = root || (typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
if (!G) return;
const STYLE_ID = 'ag-prism-partitions-dnd-css';
const SVG_NS = 'http://www.w3.org/2000/svg';
const DROP_A='data-sidebar-section-drop-id',SHIFT_A='data-ag-pp-shift-item',OWNED_A='data-ag-owned',TP_OWN='data-ag-prism-theme-pack-owned',MAIN_HDR='main-section-header',ROOT_C='ag-prism-partitions-root',ROOT_S='.'+ROOT_C,PART_A='data-part-id',PROJ_A='data-project-id',SEC_S='.ag-prism-part-section',VIRT_A='virtual-after-projects',ANCHOR_A='data-ag-part-anchor',TID_A='data-testid';
const MAIN_SEL=`[${DROP_A}="${MAIN_HDR}"]`,ANCHOR_SEL=`${MAIN_SEL},[${TID_A}="projects-section-header"],[${TID_A}="pinned-section-header"],[${TID_A}="pinned-section"],[data-pinned-section="true"]`;
const ga=(e,k)=>e?.getAttribute?.(k),sa=(e,k,v)=>e?.setAttribute?.(k,v),ra=(e,k)=>e?.removeAttribute?.(k),qs=(e,s)=>e?.querySelector?.(s);
const isOwn=(n,r)=>!n||n===r||ga(n,OWNED_A)==='1'||ga(n,TP_OWN)==='1'||n.classList?.contains?.(ROOT_C);
const hasAnchor=(nl,r,any)=>{for(const n of nl||[])if(n?.nodeType===1&&!isOwn(n,r)&&(any||n.matches?.(ANCHOR_SEL)||qs(n,ANCHOR_SEL)))return true;return false;};
const isAnchorMut=(m,l,r)=>m&&(m.type==='childList'?((!m.addedNodes?.length&&!m.removedNodes?.length)?!isOwn(m.target,r):hasAnchor(m.addedNodes,r,m.target===l)||hasAnchor(m.removedNodes,r,m.target===l)):m.type==='attributes'&&!isOwn(m.target,r)&&(m.attributeName==='style'?(ga(m.target,DROP_A)===MAIN_HDR||Boolean(qs(m.target,MAIN_SEL))):(m.attributeName===DROP_A||m.attributeName===TID_A||m.attributeName==='data-pinned-section')));
const DRAG_THRESHOLD_PX=5,EDGE_ZONE_PX=40,AUTO_ASSIGN_TTL_MS=60000;
const NO_TR=`translate:no,data-no-translate:true,data-ag-localization-skip:true,data-agy-no-translate:true,data-antigravity-zh-skip:1,data-ag-no-i18n:1,data-agi18n-ignore:true,${OWNED_A}:1,${TP_OWN}:1`.split(',').map(s=>s.split(':'));
const SUPPORTED_LOCALES = Object.freeze(['zh-CN', 'zh-TW', 'en', 'ja', 'ko', 'es', 'fr', 'de', 'tr', 'vi', 'pt-BR']);
const I18N=Object.freeze({
'zh-CN':{expandAll:'展开分区内全部项目',collapseAll:'收起分区内全部项目',addProj:'在此分区新建项目',dropOut:'拖出分区（归入未分组）',autoAssigned:'新项目已自动归入「{name}」',draggingPart:'调整分区排序',draggingProj:'拖动项目'},
'zh-TW':{expandAll:'展開分區內全部專案',collapseAll:'收合分區內全部專案',addProj:'在此分區新增專案',dropOut:'拖出分區（歸入未分組）',autoAssigned:'新專案已自動歸入「{name}」',draggingPart:'調整分區排序',draggingProj:'拖曳專案'},
en:{expandAll:'Expand all projects in partition',collapseAll:'Collapse all projects in partition',addProj:'New project in this partition',dropOut:'Remove from partition',autoAssigned:'New project auto-assigned to "{name}"',draggingPart:'Reorder partition',draggingProj:'Move project'},
ja:{expandAll:'パーティション内をすべて展開',collapseAll:'パーティション内をすべて折りたたむ',addProj:'このパーティションに新規プロジェクト',dropOut:'パーティションから外す',autoAssigned:'新規プロジェクトを「{name}」へ自動分類しました',draggingPart:'パーティション並べ替え',draggingProj:'プロジェクトを移動'},
ko:{expandAll:'파티션 내 모든 프로젝트 펼치기',collapseAll:'파티션 내 모든 프로젝트 접기',addProj:'이 파티션에 새 프로젝트 추가',dropOut:'파티션에서 빼기',autoAssigned:'새 프로젝트가 "{name}"에 자동 분류되었습니다',draggingPart:'파티션 순서 변경',draggingProj:'프로젝트 이동'},
es:{expandAll:'Expandir todos los proyectos',collapseAll:'Contraer todos los proyectos',addProj:'Nuevo proyecto en esta particion',dropOut:'Sacar de la particion',autoAssigned:'Proyecto nuevo asignado a "{name}"',draggingPart:'Reordenar particion',draggingProj:'Mover proyecto'},
fr:{expandAll:'Tout deplier dans la partition',collapseAll:'Tout replier dans la partition',addProj:'Nouveau projet dans cette partition',dropOut:'Retirer de la partition',autoAssigned:'Nouveau projet classe dans "{name}"',draggingPart:'Reordonner la partition',draggingProj:'Deplacer le projet'},
de:{expandAll:'Alle Projekte aufklappen',collapseAll:'Alle Projekte einklappen',addProj:'Neues Projekt in dieser Partition',dropOut:'Aus Partition entfernen',autoAssigned:'Neues Projekt zu "{name}" zugeordnet',draggingPart:'Partition sortieren',draggingProj:'Projekt verschieben'},
tr:{expandAll:'Bolumdeki tum projeleri ac',collapseAll:'Bolumdeki tum projeleri kapat',addProj:'Bu bolumde yeni proje',dropOut:'Bolumden cikar',autoAssigned:'Yeni proje "{name}" bolumune atandi',draggingPart:'Bolum sirasini degistir',draggingProj:'Projeyi tasi'},
vi:{expandAll:'Mo rong tat ca du an',collapseAll:'Thu gon tat ca du an',addProj:'Du an moi trong phan vung nay',dropOut:'Bo khoi phan vung',autoAssigned:'Du an moi da tu gan vao "{name}"',draggingPart:'Sap xep phan vung',draggingProj:'Di chuyen du an'},
'pt-BR':{expandAll:'Expandir todos os projetos',collapseAll:'Recolher todos os projetos',addProj:'Novo projeto nesta particao',dropOut:'Remover da particao',autoAssigned:'Novo projeto atribuido a "{name}"',draggingPart:'Reordenar particao',draggingProj:'Mover projeto'},
});
const DND_CSS=['html[data-ag-cs-style]{','& .ag-prism-part-sec-head,& .ag-prism-part-proj-row{touch-action:none;}','& .ag-pp-drag-src{opacity:.42!important;transition:opacity .12s ease;}','& .ag-pp-drop-target{background:var(--ag-prism-accent-soft)!important;box-shadow:inset 0 0 0 1px var(--ag-prism-accent-border);border-radius:var(--ag-cs-r-md,6px);}','& .ag-pp-drop-line{position:fixed;left:0;top:0;z-index:10001;height:2px;border-radius:2px;background:var(--ag-prism-accent);box-shadow:0 0 8px var(--ag-prism-accent-border);pointer-events:none;opacity:0;visibility:hidden;will-change:transform;}','& .ag-pp-drag-ghost{position:fixed;left:0;top:0;z-index:10002;max-width:220px;padding:5px 10px;border-radius:10px;background:var(--ag-prism-bg-popover);border:1px solid var(--ag-prism-border-default);box-shadow:inset 0 1px 0 var(--ag-prism-glass-sheen),var(--ag-prism-shadow-popover);color:var(--ag-prism-text-primary);font:500 12px/1.3 var(--font-sans,system-ui,sans-serif);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;pointer-events:none;will-change:transform;}','& .ag-pp-sec-expall,& .ag-pp-sec-addproj{appearance:none;width:20px;height:20px;padding:0;border:0;border-radius:6px;background:transparent;color:var(--muted-foreground,var(--ag-prism-text-muted));display:inline-flex;align-items:center;justify-content:center;cursor:pointer;transition:background-color .12s ease,color .12s ease;&:hover{background:var(--sidebar-secondary,var(--ag-prism-bg-hover,rgba(255,255,255,.08)));color:var(--foreground,var(--ag-prism-text-primary));}}','& [data-ag-pp-virtual-host="1"]{padding-bottom:var(--ag-pp-shift-y,0px);box-sizing:content-box;}','& [data-ag-pp-shift-item="1"]{margin-top:var(--ag-pp-shift-y,0px)!important;}','& .ag-prism-partitions-root[data-ag-part-anchor="virtual-after-projects"]{position:absolute;left:0;right:0;top:var(--ag-pp-anchor-y,60px);z-index:15;}','}'].join('\n');
const isFn=v=>typeof v==='function',sf=f=>{try{return f();}catch{}};
const markOwned=el=>{if(isFn(el?.setAttribute))for(let i=0;i<NO_TR.length;i++)el.setAttribute(NO_TR[i][0],NO_TR[i][1]);return el;};
function normalizeLang(raw,win){
let s=String(raw||'').trim().toLowerCase().replace(/_/g,'-');
if(!s||s==='auto')s=String(win?.navigator?.language||'en').toLowerCase().replace(/_/g,'-');
if(s==='yue'||s.startsWith('yue-'))return'zh-CN';
if(s.startsWith('zh'))return/tw|hk|mo|hant/.test(s)?'zh-TW':'zh-CN';
for(const[p,l]of[['ja','ja'],['ko','ko'],['es','es'],['fr','fr'],['de','de'],['tr','tr'],['vi','vi'],['pt','pt-BR']])if(s.startsWith(p))return l;
return'en';}
function t(lang,key,vars){
const loc=I18N[lang]?lang:normalizeLang(lang);
let out=(I18N[loc]||I18N.en)[key]||I18N.en[key]||key;
if(vars)for(const k of Object.keys(vars))out=out.split('{'+k+'}').join(String(vars[k]));
return out;}
function mkSvg(doc,paths,sz=13){
if(!isFn(doc?.createElementNS))return doc.createElement('span');
const svg=doc.createElementNS(SVG_NS,'svg');
for(const[k,v]of[['width',sz],['height',sz],['viewBox','0 0 24 24'],['fill','none'],['stroke','currentColor'],['stroke-width','1.7'],['stroke-linecap','round'],['stroke-linejoin','round'],['aria-hidden','true']])svg.setAttribute(k,String(v));
for(const d of paths){const p=doc.createElementNS(SVG_NS,'path');p.setAttribute('d',d);svg.appendChild(p);}
return svg;}
function parseTranslateY(el){const m=String(el?.style?.transform||ga(el,'style')||'').match(/translateY\(\s*(-?\d+(?:\.\d+)?)px\s*\)/i);return m?Number(m[1]):null;}
function findVirtualCanvas(listEl){for(const ch of listEl?.children||[])if(!isOwn(ch)&&qs(ch,`${MAIN_SEL},[${DROP_A}="pinned"],[${TID_A}="pinned-section-header"]`))return ch;return null;}
const findVirtualProjectsHdr=cv=>[...(cv?.children||[])].find(c=>c&&(ga(c,DROP_A)===MAIN_HDR||qs(c,MAIN_SEL)))||null;
const isHiddenBox=el=>el?.offsetHeight===0&&isFn(el?.getBoundingClientRect)&&!(Number(el.getBoundingClientRect()?.height)>0);
function measureVirtualAnchorY(canvas) {
if (!canvas?.children) return 60;
if (isHiddenBox(canvas)) return canvas._agPpAnchorY || 60;
const items = canvas.children, rawH = (el) => Number(el.offsetHeight) || Number(el.getBoundingClientRect?.().height) || 0;
let projBottom = null, pinnedBottom = null;
for (let i = 0; i < items.length; i++) {
const ch = items[i];
if (isOwn(ch)) continue;
let drop = ga(ch, DROP_A) || '', ty = null;
if (!drop) { ty = parseTranslateY(ch); if (ty !== null && ty > 1200) continue; drop = ga(qs(ch, `[${DROP_A}]`), DROP_A) || ''; }
if (drop === MAIN_HDR) {
const py = ty !== null ? ty : parseTranslateY(ch), h = rawH(ch);
if (py === null && canvas._agPpAnchorY > 0) return canvas._agPpAnchorY;
if (h <= 0 && canvas._agPpAnchorY > 0) return canvas._agPpAnchorY;
projBottom = Math.round((py ?? (pinnedBottom ?? 37)) + (h > 0 ? h : 23));
break;
}
if (drop === 'pinned' || (!drop && qs(ch, `[${TID_A}="pinned-section-header"]`))) {
const h = rawH(ch);
if (h > 0) pinnedBottom = Math.round(((ty !== null ? ty : parseTranslateY(ch)) ?? 0) + h);
}
}
const y = projBottom !== null ? projBottom : (pinnedBottom !== null ? pinnedBottom : (canvas._agPpAnchorY || 60));
canvas._agPpAnchorY = y;
return y;
}
const findProjectsHeader = (listEl, doc) => { const s = `[${TID_A}="section-header"][data-section-id="${MAIN_HDR}"]`; return qs(listEl, s) || qs(doc, s) || null; };
function isNativeProjectsCollapsed(listEl, doc) {
const hdr = findProjectsHeader(listEl, doc);
if (!hdr) return false;
if (ga(hdr, 'data-collapsed') === 'true') return true;
const btn = qs(hdr, 'button[aria-expanded]');
return Boolean(btn && ga(btn, 'aria-expanded') === 'false');
}
const rootHeightCache = new WeakMap();
function applyProjectsCollapseState(rootEl, collapsed) {
if (!rootEl) return false;
const c = Boolean(collapsed), nd = c ? 'none' : (rootEl.style?.display === 'none' ? '' : rootEl.style?.display);
if (rootEl.hidden !== c) rootEl.hidden = c;
if (rootEl.style && rootEl.style.display !== nd) rootEl.style.display = nd;
if (c) { if (ga(rootEl, 'data-ag-projects-collapsed') !== '1') rootEl.setAttribute?.('data-ag-projects-collapsed', '1'); } else if (rootEl.hasAttribute?.('data-ag-projects-collapsed')) rootEl.removeAttribute?.('data-ag-projects-collapsed');
return c;
}
const readCssVar = (sty, key) => (sty ? (isFn(sty.getPropertyValue) ? sty.getPropertyValue(key) : sty[key]) : '');
function syncVirtualCanvasShift(canvas, rootEl, anchorY) {
if (!canvas || !rootEl || isHiddenBox(canvas)) return;
const collapsed = ga(rootEl, 'data-ag-projects-collapsed') === '1' || isNativeProjectsCollapsed(canvas.parentElement, rootEl.ownerDocument);
const cachedH = collapsed ? 0 : (rootHeightCache.get(rootEl) || 0), wasHid = rootEl.hidden || rootEl.style?.display === 'none';
const y = Number.isFinite(anchorY) ? anchorY : measureVirtualAnchorY(canvas);
if (wasHid && !collapsed) applyProjectsCollapseState(rootEl, false);
const boxH = collapsed ? 0 : (cachedH > 0 ? cachedH : Math.ceil(Number(rootEl.offsetHeight) || Number(rootEl.getBoundingClientRect?.().height) || 0));
if (!wasHid || collapsed) applyProjectsCollapseState(rootEl, collapsed);
const yPx = y + 'px', shiftH = !collapsed && boxH > 0 ? boxH + 4 : 0, shiftPx = shiftH + 'px';
if (readCssVar(rootEl.style, '--ag-pp-anchor-y') !== yPx) rootEl.style?.setProperty?.('--ag-pp-anchor-y', yPx);
if (rootEl.style && rootEl.style.top !== yPx) rootEl.style.top = yPx;
if (ga(canvas, 'data-ag-pp-virtual-host') !== '1') canvas.setAttribute?.('data-ag-pp-virtual-host', '1');
if (readCssVar(canvas.style, '--ag-pp-shift-y') !== shiftPx) canvas.style?.setProperty?.('--ag-pp-shift-y', shiftPx);
const items = canvas.children || [];
for (let i = 0; i < items.length; i++) {
const ch = items[i];
if(!ch||ch===rootEl||ga(ch,OWNED_A)==='1'||ga(ch,TP_OWN)==='1')continue;
const ty = collapsed ? null : parseTranslateY(ch);
const drop = ty !== null && ty >= y - 1 ? (ga(ch, DROP_A) || ga(qs(ch, `[${DROP_A}]`), DROP_A) || '') : null;
const want = drop !== null && drop !== 'pinned' && drop !== MAIN_HDR;
if (want) { if (ga(ch, SHIFT_A) !== '1') ch.setAttribute?.(SHIFT_A, '1'); }
else if (ch.hasAttribute?.(SHIFT_A)) ch.removeAttribute?.(SHIFT_A);
}
}
function clearVirtualCanvasShift(canvas) {
if (!canvas) return;
canvas.removeAttribute?.('data-ag-pp-virtual-host');
canvas.style?.removeProperty?.('--ag-pp-shift-y');
const items = canvas.children || [];
for (let i = 0; i < items.length; i++) items[i]?.removeAttribute?.(SHIFT_A);
}
// Anchor below Pinned / Projects when explicitly positioned, or peer before-canvas when Projects is sticky (2.40.0).
function resolvePartitionsMountAnchor(listEl) {
if (!listEl?.children) return { parent: listEl, before: listEl?.firstChild || null, anchorKind: 'top-fallback' };
const kids = [...listEl.children];
let afterNode = null, anchorKind = 'top-fallback';
for (let i = 0; i < kids.length; i++) {
const ch = kids[i];
if (isOwn(ch)) continue;
const tid = String(ga(ch, TID_A) || ''), dropId = String(ga(ch, DROP_A) || '');
if (dropId === MAIN_HDR || tid === 'projects-section-header') { afterNode = ch; anchorKind = 'after-projects-header'; break; }
const isPinnedBlock = tid === 'pinned-section-header' || tid === 'pinned-section' || ga(ch, 'data-pinned-section') === 'true' || Boolean(qs(ch, `[${TID_A}="pinned-section-header"]`) && !qs(ch, MAIN_SEL));
if (isPinnedBlock) { afterNode = ch; anchorKind = 'below-pinned'; continue; }
if (anchorKind === 'below-pinned') {
if (ga(ch, 'data-pinned') === 'true' || Boolean(qs(ch, '[data-pinned="true"]')) || tid === 'pinned-conversation-row') { afterNode = ch; continue; }
break;
}
}
if (afterNode) { const idx = kids.indexOf(afterNode); return { parent: listEl, before: idx >= 0 && idx + 1 < kids.length ? kids[idx + 1] : null, anchorKind }; }
const vCanvas = findVirtualCanvas(listEl), mHdr = vCanvas ? findVirtualProjectsHdr(vCanvas) : null;
if (mHdr && parseTranslateY(mHdr) !== null) return { parent: vCanvas, before: null, anchorKind: VIRT_A, canvas: vCanvas, anchorY: measureVirtualAnchorY(vCanvas) };
return { parent: listEl, before: kids.find((ch) => !isOwn(ch)) || null, anchorKind: 'before-canvas' };
}
function mountPartitionsRoot(listEl, rootEl) {
if (!listEl || !rootEl) return 'none';
const info = resolvePartitionsMountAnchor(listEl), { parent, before, anchorKind } = info;
applyProjectsCollapseState(rootEl, anchorKind === VIRT_A ? isNativeProjectsCollapsed(listEl, rootEl.ownerDocument) : false);
sa(rootEl, ANCHOR_A, anchorKind);
if (!(rootEl.parentNode === parent && rootEl.nextSibling === before)) {
if (before && before !== rootEl && before.parentNode === parent && isFn(parent.insertBefore)) parent.insertBefore(rootEl, before);
else if (!before || before !== rootEl) parent.appendChild(rootEl);
}
if (anchorKind === VIRT_A && info.canvas) syncVirtualCanvasShift(info.canvas, rootEl, info.anchorY);
else { clearVirtualCanvasShift(findVirtualCanvas(listEl)); rootEl.style?.removeProperty?.('--ag-pp-anchor-y'); if (rootEl.style) rootEl.style.top = ''; }
return anchorKind;
}
function applyReorderPartition(state,srcId,dstId,before){
const p=state?.partitions;if(!Array.isArray(p))return false;
const from=p.findIndex(x=>x.id===srcId),to0=p.findIndex(x=>x.id===dstId);
if(from<0||to0<0||from===to0)return false;
const[it]=p.splice(from,1),to=p.findIndex(x=>x.id===dstId);
p.splice(before?to:to+1,0,it);return true;}
function applyReorderProject(state,projectOrder,allProjects,normKey,projectId,targetPartId,targetProjectId,before){
const pid=normKey(projectId),tpid=normKey(targetProjectId);
if(!pid||!targetPartId||!state?.partitions?.some?.(p=>p.id===targetPartId))return false;
state.projectToPartition[pid]=targetPartId;
const ord=Array.isArray(projectOrder[targetPartId])?projectOrder[targetPartId].filter(x=>x!==pid):[];
for(const p of allProjects||[]){const id=normKey(p.id);if(id&&id!==pid&&state.projectToPartition[id]===targetPartId&&!ord.includes(id))ord.push(id);}
const ti=tpid?ord.indexOf(tpid):-1;if(ti>=0)ord.splice(before?ti:ti+1,0,pid);else ord.push(pid);
projectOrder[targetPartId]=ord;return true;}
function applyTogglePartitionProjectsAll(state,allProjects,normKey,partId){
const ids=(allProjects||[]).map(p=>normKey(p.id)).filter(id=>id&&state?.projectToPartition?.[id]===partId);
if(!ids.length)return false;
const allOpen=ids.every(id=>Boolean(state.expandedProjects[id]));
for(const id of ids){if(allOpen)delete state.expandedProjects[id];else state.expandedProjects[id]=true;}
return true;}
function sortProjectsByOrder(projectsByPart,projectOrder){
for(const[partId,list]of projectsByPart.entries()){const ord=projectOrder[partId];if(Array.isArray(ord)&&ord.length>1)list.sort((a,b)=>(ord.indexOf(a.id)+1||9999)-(ord.indexOf(b.id)+1||9999));}}
function createPartitionsDndController(opts={}){
const win=opts.win||(typeof window!=='undefined'?window:G);
const doc=opts.doc||win?.document||(typeof document!=='undefined'?document:null);
const getLang=isFn(opts.getLang)?opts.getLang:()=>'en';
const getState=isFn(opts.getState)?opts.getState:()=>({partitions:[],projectToPartition:{},expandedProjects:{}});
const noop=()=>{},onAssign=isFn(opts.onAssign)?opts.onAssign:noop,onReorderPart=isFn(opts.onReorderPart)?opts.onReorderPart:noop;
const onReorderProj=isFn(opts.onReorderProj)?opts.onReorderProj:noop,onTogglePartAll=isFn(opts.onTogglePartAll)?opts.onTogglePartAll:noop;
const onToast=isFn(opts.onToast)?opts.onToast:noop,onCollapseSync=isFn(opts.onCollapseSync)?opts.onCollapseSync:null;
let dead=false,styleEl=null,drag=null,ghostEl=null,lineEl=null,dropHighlightEl=null;
let scrollRaf=0,scrollListEl=null,scrollSpeed=0,moveRaf=0,pendingMove=null,pendingAutoAssign=null;
let vCanvasEl=null,vRootEl=null,vListEl=null,vCanvasMo=null,vRootRo=null,vProjEl=null,vProjMo=null,vShiftRaf=0,vAnchorEl=null,vAnchorMo=null;
const unsubs=[],tr=(k,v)=>t(getLang(),k,v);
function ensureStyle(){
if(dead||!doc?.createElement)return null;
let st=isFn(doc.getElementById)?doc.getElementById(STYLE_ID):null;
if(!st){st=markOwned(doc.createElement('style'));st.id=STYLE_ID;st.textContent=DND_CSS;(doc.head||doc.documentElement||doc.body)?.appendChild?.(st);}
else if(st.textContent!==DND_CSS)st.textContent=DND_CSS;
return(styleEl=st);}
function setDragLock(on){const h=doc?.documentElement;if(h){if(on){sa(h,'data-ag-cs-resizing','1');sa(h,'data-ag-cs-drag-sorting','1');}else{ra(h,'data-ag-cs-resizing');ra(h,'data-ag-cs-drag-sorting');}}sf(()=>(win?.__agPrismDomBus||G.__agPrismDomBus||win?.__agDomBus)?.setDragResizing?.(!!on));sf(()=>win?.__agBorealisBusRouter?.setDragResizing?.(!!on));}
const cpRect=r=>r&&r.height>0?{left:r.left||0,top:r.top||0,right:r.right??((r.left||0)+(r.width||0)),bottom:r.bottom??((r.top||0)+(r.height||0)),width:r.width||0,height:r.height||0}:null;
function buildDragCache(){const listEl=qs(doc,`[${TID_A}="conversation-list-sidebar"]`),listRect=cpRect(listEl?.getBoundingClientRect?.()),secs=[],projs=[],rootEl=qs(listEl||doc,ROOT_S);let real=false;if(rootEl?.querySelectorAll){for(const s of rootEl.querySelectorAll(SEC_S)){const pid=ga(s,PART_A);if(!pid)continue;if(drag?.kind==='partition'&&pid===drag.id){real=true;continue;}const r=cpRect(s.getBoundingClientRect?.());if(r){secs.push({el:s,pid,r});real=true;}}if(drag?.kind!=='partition')for(const p of rootEl.querySelectorAll(`.ag-prism-part-project[${PROJ_A}],.ag-prism-part-proj-row[${PROJ_A}]`)){const id=ga(p,PROJ_A),pid=ga(p.closest?.(SEC_S),PART_A);if(!id||!pid)continue;if(id===drag?.id){real=true;continue;}const r=cpRect(p.getBoundingClientRect?.());if(r){projs.push({el:p,id,pid,r});real=true;}}}return{listEl,listRect,rootEl,secs,projs,real};}
function stopAutoScroll(){scrollSpeed=0;scrollListEl=null;if(scrollRaf){sf(()=>win?.cancelAnimationFrame?.(scrollRaf));scrollRaf=0;}}
function stepAutoScroll(){scrollRaf=0;if(dead||!drag?.active||!scrollListEl||!scrollSpeed)return;const pv=Number(scrollListEl.scrollTop)||0;sf(()=>{scrollListEl.scrollTop=pv+scrollSpeed;});if((Number(scrollListEl.scrollTop)||0)!==pv)drag.cache=buildDragCache();if(isFn(win?.requestAnimationFrame))scrollRaf=win.requestAnimationFrame(stepAutoScroll);}
function readEdgeAutoScroll(cy){const c=drag?.cache,l=c?.listEl,r=c?.listRect;if(!l||!r||r.height<=0)return null;if(cy>=r.top&&cy<r.top+EDGE_ZONE_PX)return{listEl:l,speed:-Math.max(3,Math.round(((r.top+EDGE_ZONE_PX-cy)/EDGE_ZONE_PX)*10))};if(cy<=r.bottom&&cy>r.bottom-EDGE_ZONE_PX)return{listEl:l,speed:Math.max(3,Math.round(((cy-(r.bottom-EDGE_ZONE_PX))/EDGE_ZONE_PX)*10))};return null;}
function applyEdgeAutoScroll(es){if(!es){stopAutoScroll();return;}scrollListEl=es.listEl;scrollSpeed=es.speed;if(!scrollRaf&&isFn(win?.requestAnimationFrame))scrollRaf=win.requestAnimationFrame(stepAutoScroll);}
function cancelMoveRaf(){if(moveRaf){sf(()=>win?.cancelAnimationFrame?.(moveRaf));moveRaf=0;}pendingMove=null;}
function clearVisuals(){cancelMoveRaf();stopAutoScroll();if(drag?.locked){if(drag.captureEl&&drag.pointerId!==undefined)sf(()=>drag.captureEl.releasePointerCapture?.(drag.pointerId));setDragLock(false);}if(drag?.srcEl)drag.srcEl.classList?.remove?.('ag-pp-drag-src');if(dropHighlightEl){dropHighlightEl.classList?.remove?.('ag-pp-drop-target');dropHighlightEl=null;}sf(()=>ghostEl?.remove?.());sf(()=>lineEl?.remove?.());ghostEl=null;lineEl=null;}
function cancelDrag(){clearVisuals();drag=null;}
function hideDropLine(){if(lineEl?.style){lineEl.style.opacity='0';lineEl.style.visibility='hidden';}}
function showDropLine(l,tp,w){if(!doc?.body)return;if(!lineEl){lineEl=markOwned(doc.createElement('div'));lineEl.className='ag-pp-drop-line';doc.body.appendChild(lineEl);}if(lineEl.style){lineEl.style.left='0px';lineEl.style.top='0px';lineEl.style.width=Math.max(40,Math.round(w))+'px';lineEl.style.transform=`translate3d(${Math.round(l)}px,${Math.round(tp)}px,0)`;lineEl.style.opacity='1';lineEl.style.visibility='visible';}}
function setDropHighlight(el){if(dropHighlightEl===el)return;if(dropHighlightEl)dropHighlightEl.classList?.remove?.('ag-pp-drop-target');dropHighlightEl=el||null;if(dropHighlightEl)dropHighlightEl.classList?.add?.('ag-pp-drop-target');}
function hitTestTarget(cx,cy,tn){
if(!drag)return null;const c=drag.cache,inR=r=>cx>=r.left&&cx<=r.right&&cy>=r.top&&cy<=r.bottom;
const mkP=(id,r,el)=>({kind:'partition-order',targetPartId:id,before:cy<r.top+r.height/2,rect:r,el});
const mkJ=(pid,id,r,el)=>({kind:'project-order',targetPartId:pid,targetProjectId:id,before:cy<r.top+r.height/2,rect:r,el});
if(c?.real){
if(drag.kind==='partition'){const s=c.secs.find(x=>x.pid!==drag.id&&inR(x.r));return s?mkP(s.pid,s.r,s.el):null;}
const p=c.projs.find(x=>x.id!==drag.id&&inR(x.r));if(p)return mkJ(p.pid,p.id,p.r,p.el);
const s=c.secs.find(x=>inR(x.r));if(s)return{kind:'project-into-part',targetPartId:s.pid,el:s.el};
return c.listRect&&inR(c.listRect)&&drag.fromPartId?{kind:'project-remove',targetPartId:null,el:c.listEl}:null;
}
const els=isFn(doc?.elementsFromPoint)?doc.elementsFromPoint(cx,cy):null;
const ea=(els&&[...els].find(n=>n&&!n.matches?.('[data-testid="pointer-drag-shield"],.ag-pp-drag-ghost,.ag-pp-drop-line')))||(isFn(doc?.elementFromPoint)?doc.elementFromPoint(cx,cy):null)||tn;
if(!ea)return null;
if(drag.kind==='partition'){const s=ea.closest?.(SEC_S),pid=ga(s,PART_A);return s&&pid&&pid!==drag.id?mkP(pid,s.getBoundingClientRect?.()||{left:10,top:0,width:220,height:32},s):null;}
const pb=ea.closest?.(`.ag-prism-part-project[${PROJ_A}],.ag-prism-part-proj-row[${PROJ_A}]`);
if(pb){const tp=ga(pb,PROJ_A),td=ga(pb.closest?.(SEC_S),PART_A);if(tp&&td&&tp!==drag.id)return mkJ(td,tp,pb.getBoundingClientRect?.()||{left:12,top:0,width:210,height:28},pb);}
const s=ea.closest?.(SEC_S);if(ga(s,PART_A))return{kind:'project-into-part',targetPartId:ga(s,PART_A),el:s};
const sb=ea.closest?.(`[${TID_A}="conversation-list-sidebar"]`);return sb&&!ea.closest?.(ROOT_S)&&drag.fromPartId?{kind:'project-remove',targetPartId:null,el:sb}:null;}
function resolveDragCandidate(tg){
if(!tg||tg.closest?.(`button[${OWNED_A}="1"],button[${TP_OWN}="1"],.ag-prism-part-sec-actions,.ag-prism-part-proj-actions,.ag-pp-sec-expall,.ag-pp-sec-addproj,input,textarea,[data-testid="conversation-row-sidebar"],.ag-pp-cw`))return null;
const sh=tg.closest?.('.ag-prism-part-sec-head');if(sh){const sec=sh.closest?.(SEC_S),pid=ga(sec,PART_A);if(pid)return{kind:'partition',id:pid,fromPartId:pid,label:qs(sh,'.ag-prism-part-sec-title')?.textContent?.trim()||tr('draggingPart'),srcEl:sec,captureEl:tg};}
const pr=tg.closest?.('.ag-prism-part-proj-row'),pb=pr?.closest?.(`.ag-prism-part-project[${PROJ_A}]`)||(ga(pr,PROJ_A)?pr:null);
if(ga(pb,PROJ_A)){const sec=pb.closest?.(SEC_S),lbl=qs(pb,'.ag-prism-part-proj-name')?.textContent?.trim()||pr.textContent?.trim()?.slice(0,36)||tr('draggingProj');return{kind:'project',id:ga(pb,PROJ_A),fromPartId:ga(sec,PART_A)||null,label:lbl,srcEl:pb,captureEl:tg};}
const dr=tg.closest?.(`[${DROP_A}]`);if(dr&&!dr.closest?.(ROOT_S)){const pid=ga(dr,DROP_A)||'',ph=qs(dr,`[${TID_A}="project-header"]`);if(pid&&pid!==MAIN_HDR&&pid!=='standalone'&&ph)return{kind:'project',id:pid,fromPartId:null,label:ga(ph,'data-project-label')||ph.textContent?.trim()?.slice(0,36)||tr('draggingProj'),srcEl:dr,captureEl:tg};}
return null;}
function onPointerDown(ev){if(dead||!ev||(ev.button!==undefined&&ev.button!==0))return;const c=resolveDragCandidate(ev.target);if(c)drag={...c,startX:Number(ev.clientX)||0,startY:Number(ev.clientY)||0,pointerId:ev.pointerId,active:false,locked:false,drop:null,cache:null};}
function flushPendingMove(){
moveRaf=0;const mv=pendingMove;pendingMove=null;if(dead||!drag||!drag.active||!mv)return;
if(!drag.cache)drag.cache=buildDragCache();
const{cx,cy,target}=mv,edge=readEdgeAutoScroll(cy),hit=hitTestTarget(cx,cy,target);
if(!drag.locked){drag.locked=true;if(drag.pointerId!==undefined)sf(()=>drag.captureEl?.setPointerCapture?.(drag.pointerId));setDragLock(true);}
if(!ghostEl){ensureStyle();drag.srcEl?.classList?.add?.('ag-pp-drag-src');if(doc?.body){ghostEl=markOwned(doc.createElement('div'));ghostEl.className='ag-pp-drag-ghost';ghostEl.textContent=drag.label;doc.body.appendChild(ghostEl);}}
if(ghostEl?.style){ghostEl.style.left='0px';ghostEl.style.top='0px';ghostEl.style.transform=`translate3d(${Math.round(cx+12)}px,${Math.round(cy)}px,0) translateY(-50%)`;}
applyEdgeAutoScroll(edge);drag.drop=hit;
if(!hit){hideDropLine();setDropHighlight(null);if(ghostEl)ghostEl.textContent=drag.label;}
else if(hit.kind==='partition-order'||hit.kind==='project-order'){setDropHighlight(null);if(ghostEl)ghostEl.textContent=drag.label;showDropLine(hit.rect.left+6,hit.before?hit.rect.top:hit.rect.bottom,Math.max(80,hit.rect.width-12));}
else if(hit.kind==='project-into-part'){hideDropLine();setDropHighlight(hit.el);if(ghostEl)ghostEl.textContent=drag.label;}
else if(hit.kind==='project-remove'){hideDropLine();setDropHighlight(null);if(ghostEl)ghostEl.textContent=`${drag.label} · ${tr('dropOut')}`;}}
function onPointerMove(ev){if(dead||!drag||!ev)return;const cx=Number(ev.clientX)||0,cy=Number(ev.clientY)||0;if(!drag.active){if(Math.hypot(cx-drag.startX,cy-drag.startY)<=DRAG_THRESHOLD_PX)return;drag.active=true;}ev.preventDefault?.();pendingMove={cx,cy,target:ev.target};if(!isFn(win?.requestAnimationFrame)){flushPendingMove();return;}if(!moveRaf)moveRaf=win.requestAnimationFrame(flushPendingMove);}
function onPointerUp(ev){
if(!drag)return;
const mv=(drag.active&&Number.isFinite(ev?.clientX)&&Number.isFinite(ev?.clientY))?{cx:ev.clientX,cy:ev.clientY,target:ev.target||pendingMove?.target}:pendingMove;
if(mv){cancelMoveRaf();pendingMove=mv;flushPendingMove();}
const d=drag,drop=d.drop;clearVisuals();drag=null;if(!d.active||!drop)return;
if(!d.fromPartId&&(drop.kind==='project-into-part'||drop.kind==='project-order')&&qs(doc,'[data-testid="pointer-drag-shield"]')){const Ev=win?.PointerEvent||win?.Event;if(isFn(Ev))sf(()=>win.dispatchEvent(new Ev('pointercancel')));}
if(drop.kind==='partition-order')onReorderPart(d.id,drop.targetPartId,drop.before);
else if(drop.kind==='project-order')onReorderProj(d.id,drop.targetPartId,drop.targetProjectId,drop.before);
else if(drop.kind==='project-into-part'){if(d.fromPartId!==drop.targetPartId)onAssign(d.id,drop.targetPartId);}
else if(drop.kind==='project-remove')onAssign(d.id,null);}
function onKeyDown(ev){if(drag&&ev?.key==='Escape'){ev.preventDefault?.();cancelDrag();}}
function armNewProjectForPartition(partId){pendingAutoAssign=partId?{partId:String(partId),ts:Date.now()}:null;}
function consumeAutoAssign(ids){
if(!pendingAutoAssign||!Array.isArray(ids)||!ids.length)return false;
if(Date.now()-pendingAutoAssign.ts>AUTO_ASSIGN_TTL_MS){pendingAutoAssign=null;return false;}
const tp=pendingAutoAssign.partId,part=getState()?.partitions?.find?.(p=>p.id===tp);pendingAutoAssign=null;
if(!part)return false;onAssign(ids[0],tp);onToast(tr('autoAssigned',{name:part.name}));return true;}
function clrShiftRaf(){if(vShiftRaf){sf(()=>win?.cancelAnimationFrame?.(vShiftRaf));vShiftRaf=0;}}
const reanchor=(l,r)=>{if(!dead&&l?.isConnected!==false&&r?.isConnected!==false){mountPartitionsRoot(l,r);syncAfterRender(l,r);sf(()=>onCollapseSync?.(l,r));}};
function flushVirtualShift(){
vShiftRaf=0;if(dead)return;
if(vCanvasEl){if(vRootEl?.isConnected===false){detachVirtualObservers();return;}if(!isHiddenBox(vCanvasEl)&&vListEl?.isConnected!==false&&(vRootEl.parentNode!==vCanvasEl||parseTranslateY(findVirtualProjectsHdr(vCanvasEl))===null)){reanchor(vListEl,vRootEl);return;}syncVirtualCanvasShift(vCanvasEl,vRootEl);}
else if(vAnchorMo&&vListEl?.isConnected!==false&&vRootEl?.isConnected!==false&&!isHiddenBox(vListEl)){const info=resolvePartitionsMountAnchor(vListEl);if(info.anchorKind!==ga(vRootEl,ANCHOR_A)||vRootEl.parentNode!==info.parent||vRootEl.nextSibling!==info.before)reanchor(vListEl,vRootEl);}}
function scheduleVirtualShift(){if(dead)return;if(!isFn(win?.requestAnimationFrame)){flushVirtualShift();return;}if(!vShiftRaf)vShiftRaf=win.requestAnimationFrame(flushVirtualShift);}
function detachVirtualObservers(){clrShiftRaf();sf(()=>vCanvasMo?.disconnect?.());sf(()=>vRootRo?.disconnect?.());vCanvasMo=null;vRootRo=null;if(vCanvasEl){clearVirtualCanvasShift(vCanvasEl);vCanvasEl=null;}if(vRootEl){rootHeightCache.delete(vRootEl);vRootEl=null;}}
function detachAnchorObserver(){clrShiftRaf();sf(()=>vAnchorMo?.disconnect?.());vAnchorMo=null;vAnchorEl=null;}
function bindAnchorObserver(listEl){
if(!listEl){detachAnchorObserver();return;}if(vAnchorMo&&vAnchorEl===listEl)return;
detachAnchorObserver();vAnchorEl=listEl;const MO=win?.MutationObserver||G.MutationObserver;if(!isFn(MO))return;
vAnchorMo=new MO(ms=>{if(!dead&&(!ms?.length||ms.some(m=>isAnchorMut(m,vListEl,vRootEl))))scheduleVirtualShift();});
sf(()=>vAnchorMo.observe(listEl,{childList:true,subtree:true,attributes:true,attributeFilter:['style',DROP_A,TID_A,'data-pinned-section']}));}
function detachProjectsHeaderObserver(){if(vProjMo){sf(()=>vProjMo.disconnect());vProjMo=null;}vProjEl=null;}
function bindProjectsHeaderObserver(listEl,rootEl){
const hdr=findProjectsHeader(listEl,doc),collapsed=applyProjectsCollapseState(rootEl,isNativeProjectsCollapsed(listEl,doc));
if(!hdr){detachProjectsHeaderObserver();return collapsed;}
vListEl=listEl;if(vProjEl===hdr&&vProjMo)return collapsed;
detachProjectsHeaderObserver();vProjEl=hdr;vListEl=listEl;const MO=win?.MutationObserver||G.MutationObserver;
if(isFn(MO)){vProjMo=new MO(()=>{if(dead)return;const r=vRootEl||qs(vListEl,ROOT_S)||qs(doc,ROOT_S);if(!r)return;applyProjectsCollapseState(r,isNativeProjectsCollapsed(vListEl,doc));if(vCanvasEl&&r.isConnected!==false)syncVirtualCanvasShift(vCanvasEl,r);sf(()=>onCollapseSync?.(vListEl,r));});sf(()=>vProjMo.observe(hdr,{attributes:true,subtree:true,attributeFilter:['data-collapsed','aria-expanded']}));}
return collapsed;}
function bindVirtualObservers(canvas, rootEl) {
if (!canvas || !rootEl) { detachVirtualObservers(); return; }
if (vCanvasEl === canvas && vRootEl === rootEl) { syncVirtualCanvasShift(canvas, rootEl); return; }
detachVirtualObservers(); vCanvasEl = canvas; vRootEl = rootEl; syncVirtualCanvasShift(canvas, rootEl);
const MO = win?.MutationObserver || G.MutationObserver, RO = win?.ResizeObserver || G.ResizeObserver;
if (isFn(MO)) {
vCanvasMo = new MO((muts) => {
if(dead||(Array.isArray(muts)&&muts.length&&!muts.some((m)=>(m.type==='childList'&&(m.target===canvas||hasAnchor(m.addedNodes,vRootEl)||hasAnchor(m.removedNodes,vRootEl)))||(m.type==='attributes'&&(m.target===canvas||(m.target?.parentNode===canvas&&m.target!==vRootEl&&!isOwn(m.target)))))))return;
scheduleVirtualShift();
});
sf(() => vCanvasMo.observe(canvas, { childList: true, attributes: true, subtree: true, attributeFilter: ['style'] }));
}
if (isFn(RO)) {
let prevH = rootHeightCache.get(rootEl) || 0;
vRootRo = new RO((entries) => {
if (dead || !vCanvasEl || vRootEl?.isConnected === false) return;
const e = Array.isArray(entries) ? entries[entries.length - 1] : null, bs = e?.borderBoxSize ? (Array.isArray(e.borderBoxSize) ? e.borderBoxSize[0] : e.borderBoxSize) : null, h = Number(bs?.blockSize) || Number(e?.contentRect?.height) || 0;
if (h > 0) rootHeightCache.set(vRootEl, Math.ceil(h));
syncVirtualCanvasShift(vCanvasEl, vRootEl);
if (prevH === 0 && h > 0) scheduleVirtualShift();
prevH = h;
});
sf(() => vRootRo.observe(rootEl));
}
}
const pre=(p,c)=>(p.firstChild&&isFn(p.insertBefore)?p.insertBefore(c,p.firstChild):p.appendChild(c));
function syncAfterRender(listEl,rootEl){
if(dead||!rootEl?.querySelectorAll)return;ensureStyle();
const isV=ga(rootEl,ANCHOR_A)===VIRT_A,vCv=isV?findVirtualCanvas(listEl):null;
if(vCv){detachAnchorObserver();bindVirtualObservers(vCv,rootEl);}else{detachVirtualObservers();bindAnchorObserver(listEl);}
vListEl=listEl;vRootEl=rootEl;if(isV)bindProjectsHeaderObserver(listEl,rootEl);else detachProjectsHeaderObserver();
const expMap=getState()?.expandedProjects||{};
for(const sec of rootEl.querySelectorAll(SEC_S)){
const partId=ga(sec,PART_A),actions=qs(sec,'.ag-prism-part-sec-actions');if(!partId||!actions)continue;
let addBtn=qs(actions,'.ag-pp-sec-addproj');const addTip=tr('addProj');
if(!addBtn){addBtn=markOwned(doc.createElement('button'));addBtn.type='button';addBtn.className='ag-pp-sec-addproj';sa(addBtn,'data-ag-pp-addproj',partId);addBtn.addEventListener('click',e=>{e.preventDefault?.();e.stopPropagation?.();armNewProjectForPartition(partId);qs(doc,`[${TID_A}="sidebar-add-project-button"]`)?.click?.();});addBtn.appendChild(mkSvg(doc,['M12 5v14','M5 12h14'],12));pre(actions,addBtn);}
sa(addBtn,'title',addTip);sa(addBtn,'aria-label',addTip);
const rows=sec.querySelectorAll?.(`.ag-prism-part-project[${PROJ_A}],.ag-prism-part-proj-row[${PROJ_A}]`)||[];
let btn=qs(actions,'.ag-pp-sec-expall');if(!rows.length){if(btn)sf(()=>btn.remove());continue;}
let allE=true;for(const r of rows){const pid=ga(r,PROJ_A);if(pid&&!expMap[pid]){allE=false;break;}}
const tip=tr(allE?'collapseAll':'expandAll');
if(!btn){btn=markOwned(doc.createElement('button'));btn.type='button';btn.className='ag-pp-sec-expall';sa(btn,'data-ag-pp-expall',partId);btn.addEventListener('click',e=>{e.preventDefault?.();e.stopPropagation?.();onTogglePartAll(partId);});pre(actions,btn);}
sa(btn,'title',tip);sa(btn,'aria-label',tip);sa(btn,'data-expanded-all',allE?'1':'0');
while(btn.firstChild)btn.removeChild(btn.firstChild);
btn.appendChild(mkSvg(doc,allE?['M7 10l5-5 5 5','M7 19l5-5 5 5']:['M7 5l5 5 5-5','M7 14l5 5 5-5'],12));}}
const bind=(o,ev,fn,cap)=>{if(isFn(o?.addEventListener)){o.addEventListener(ev,fn,cap);unsubs.push(()=>sf(()=>o.removeEventListener?.(ev,fn,cap)));}};
bind(doc,'pointerdown',onPointerDown,true);bind(win,'pointermove',onPointerMove,false);bind(win,'pointerup',onPointerUp,true);
bind(win,'pointercancel',cancelDrag,false);bind(win,'blur',cancelDrag,false);bind(doc,'keydown',onKeyDown,true);
function destroy(){
if(dead)return;dead=true;cancelDrag();pendingAutoAssign=null;detachVirtualObservers();detachProjectsHeaderObserver();detachAnchorObserver();vListEl=null;vRootEl=null;
while(unsubs.length)sf(unsubs.pop());
sf(()=>doc?.querySelectorAll?.('.ag-pp-sec-expall,.ag-pp-sec-addproj')?.forEach?.(n=>n.remove()));
sf(()=>(isFn(doc?.getElementById)?doc.getElementById(STYLE_ID):styleEl)?.remove?.());styleEl=null;}
return{syncAfterRender,armNewProjectForPartition,consumeAutoAssign,cancelDrag,destroy,getPendingAutoAssign:()=>(pendingAutoAssign?{...pendingAutoAssign}:null)};}
function attach(w,d,gl,s,gp,nk,cm,as,ts,oc){
const ord=Object.create(null);let ready=false;
const reorderPartition=(a,b,bef)=>{if(applyReorderPartition(s(),a,b,bef))cm(true);};
const reorderProject=(p,dp,tp,bef)=>{if(applyReorderProject(s(),ord,gp(),nk,p,dp,tp,bef))cm(true);};
const togglePartitionProjectsAll=pid=>{if(applyTogglePartitionProjectsAll(s(),gp(),nk,pid))cm(true);};
const ctl=createPartitionsDndController({win:w,doc:d,getLang:gl,getState:s,onAssign:as,onReorderPart:reorderPartition,onReorderProj:reorderProject,onTogglePartAll:togglePartitionProjectsAll,onToast:ts,onCollapseSync:oc});
return{a:added=>{const r=ready&&added.length>0&&ctl.consumeAutoAssign(added);ready=true;return Boolean(r);},s:m=>sortProjectsByOrder(m,ord),c:(l,r)=>applyProjectsCollapseState(r,isNativeProjectsCollapsed(l,d)),m:(l,r)=>{mountPartitionsRoot(l,r);ctl.syncAfterRender(l,r);},e:ctl.destroy,api:{reorderPartition,reorderProject,togglePartitionProjectsAll,armNewProjectForPartition:ctl.armNewProjectForPartition}};}
const api={STYLE_ID,DND_CSS,SUPPORTED_LOCALES,I18N,normalizeLang,t,isNativeProjectsCollapsed,applyProjectsCollapseState,resolvePartitionsMountAnchor,mountPartitionsRoot,applyReorderPartition,applyReorderProject,applyTogglePartitionProjectsAll,sortProjectsByOrder,createPartitionsDndController,attach};
G.__agPrismPartitionsDnd=api;if(typeof window!=='undefined'&&window&&window!==G)window.__agPrismPartitionsDnd=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this);
