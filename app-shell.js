'use strict';
/* App shell v2 (somente mobile, <=699px): moldura FIXA de aplicativo.
   O documento nunca rola (html/body travados no CSS em 100dvh/overflow hidden);
   barra superior e inferior sao filhas diretas do body e position:fixed;
   cada tela ocupa exatamente o palco entre as barras e o conteudo e paginado
   (uma coisa por tela/cartao, espacamento de aplicativo). Fora do mobile — ou
   sem este script — a pagina se comporta exatamente como antes: todos os nos
   movidos sao restaurados ao lugar original. */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
}

const BRAND = 'Excelência Operacional';
const ICONS = {
  inicio: '<svg class="i" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>',
  metodo: '<svg class="i" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10" /><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" /></svg>',
  guia: '<svg class="i" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></svg>',
  sobre: '<svg class="i" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>'
};
const LABELS = {inicio: 'Início', metodo: 'Método', guia: 'Guia', sobre: 'Sobre'};
const ORDER = ['inicio', 'metodo', 'guia', 'sobre'];
const mq = matchMedia('(max-width:699px)');

let built = false, active = false;
let topbar, tabbar, backdrop, mainEl, titleEl;
const views = {};
let currentView = 'inicio';
const moves = [], tweaks = [], gens = [], classAdds = [], observers = [], cleanups = [];
const dynHidden = new Set();

function h(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
}
function gen(e) { gens.push(e); return e; }
function move(node, parent) {
  if (!node) return;
  moves.push({node, parent: node.parentNode, next: node.nextSibling});
  parent.appendChild(node);
}
function observe(el, fn, opts) {
  const o = new MutationObserver(fn);
  o.observe(el, opts);
  observers.push(o);
  return o;
}
function setH(el, val) { if (el) { tweaks.push({el, prop: 'hidden', val: el.hidden}); el.hidden = val; } }
function setOpen(el, val) { tweaks.push({el, prop: 'open', val: el.open}); el.open = val; }
function addClass(el, cls) { if (el && !el.classList.contains(cls)) { classAdds.push([el, cls]); el.classList.add(cls); } }
function dynHide(el, val) { el.hidden = val; dynHidden.add(el); }
const $ = s => document.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- moldura / vistas / telas ---------- */
function makeView(name) {
  const el = gen(h('div', 'app-view'));
  el.dataset.view = name;
  const wrap = h('div', 'app-screens');
  el.appendChild(wrap);
  mainEl.appendChild(el);
  const view = {name, el, wrap, screens: {}, current: null, subnav: null, subnavMap: {}};
  views[name] = view;
  return view;
}
function makeScreen(view, id, title) {
  const el = gen(h('div', 'app-screen'));
  el.dataset.screen = id;
  const body = h('div', 'app-screen-body');
  el.appendChild(body);
  view.wrap.appendChild(el);
  const scr = {id, title, el, body, view};
  view.screens[id] = scr;
  return scr;
}
function setTitle(t) { if (titleEl) titleEl.textContent = t; }
function showScreen(view, id) {
  const scr = view.screens[id];
  if (!scr) return;
  Object.values(view.screens).forEach(s => s.el.classList.toggle('active', s === scr));
  view.current = id;
  Object.entries(view.subnavMap).forEach(([sid, btn]) => {
    if (sid === id) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });
  if (views[currentView] === view) setTitle(scr.title || LABELS[view.name]);
}
function showView(name) {
  currentView = name;
  ORDER.forEach(n => views[n].el.classList.toggle('active', n === name));
  $$('.app-tabbar button').forEach(b => {
    if (b.dataset.screenTarget === name) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
  const v = views[name];
  const scr = v.screens[v.current] || Object.values(v.screens)[0];
  if (scr) setTitle(scr.title || LABELS[name]);
  closeSheets();
}
function makeSubnav(view, items) {
  const nav = gen(h('div', 'app-subnav'));
  items.forEach(([screenId, label]) => {
    const b = h('button', '', label);
    b.type = 'button';
    b.addEventListener('click', () => showScreen(view, screenId));
    nav.appendChild(b);
    view.subnavMap[screenId] = b;
  });
  view.el.insertBefore(nav, view.wrap);
  view.subnav = nav;
}
function makeBackbar(screen, view, title, backScreen) {
  const bar = gen(h('div', 'app-backbar'));
  const b = h('button', '', '‹ Guia');
  b.type = 'button';
  b.addEventListener('click', () => showScreen(view, backScreen));
  bar.append(b, h('span', 'bb-title', title));
  screen.el.insertBefore(bar, screen.body);
  return bar;
}
/* ---------- pager generico ---------- */
function makePager(screen, spec) {
  const bar = gen(h('div', 'app-pager'));
  const prev = h('button', '', '‹'); prev.type = 'button'; prev.setAttribute('aria-label', 'Anterior');
  const next = h('button', '', '›'); next.type = 'button'; next.setAttribute('aria-label', 'Próximo');
  const count = h('span', 'pg-count');
  bar.append(prev, count, next);
  screen.el.appendChild(bar);
  let i = 0;
  function normalize(p) {
    if (Array.isArray(p)) return {count: () => p.length, show: j => p.forEach((el, k) => { el.hidden = j !== k; })};
    return p;
  }
  let ctl = normalize(spec);
  function go(n) {
    const total = ctl.count();
    i = Math.max(0, Math.min(Math.max(total - 1, 0), n));
    ctl.show(i);
    count.textContent = total > 1 ? (i + 1) + ' de ' + total : '';
    prev.disabled = i === 0;
    next.disabled = i >= total - 1;
    bar.style.display = total > 1 ? '' : 'none';
  }
  prev.addEventListener('click', () => go(i - 1));
  next.addEventListener('click', () => go(i + 1));
  go(0);
  return {go, idx: () => i, setPages(p) { ctl = normalize(p); go(0); }, bar};
}
function wrapPg(parent, nodes) {
  const pg = gen(h('div', 'app-pg'));
  parent.appendChild(pg);
  nodes.forEach(n => move(n, pg));
  return pg;
}
function rawPg(parent, nodes) {
  const pg = h('div', 'app-pg');
  parent.appendChild(pg);
  nodes.forEach(n => { if (n) pg.appendChild(n); });
  return pg;
}
/* ---------- gaveta de ajuda ---------- */
function syncBackdrop() {
  if (!backdrop) return;
  const tipOpen = $$('.tip').some(t => !t.hidden);
  const open = active && tipOpen;
  backdrop.hidden = !open;
  document.body.classList.toggle('sheet-open', open);
}
function closeSheets() { if (window.closeHelp) window.closeHelp(); syncBackdrop(); }
/* ---------- steppers ---------- */
function enhanceStepper(section, subpage) {
  const stepper = section.querySelector('.stepper');
  if (!stepper) return;
  const nodes = $$(':scope > .mobile-node', stepper);
  const panels = $$(':scope > [role=tabpanel]', stepper);
  const rail = gen(h('div', 'app-nodes'));
  const wrap = gen(h('div', 'app-panels'));
  stepper.append(rail, wrap);
  nodes.forEach(n => move(n, rail));
  panels.forEach(p => move(p, wrap));
  if (!subpage) return;
  const bar = gen(h('div', 'app-subpager'));
  const prev = h('button', '', '‹'); prev.type = 'button'; prev.setAttribute('aria-label', 'Parte anterior');
  const next = h('button', '', '›'); next.type = 'button'; next.setAttribute('aria-label', 'Próxima parte');
  const label = h('span', 'sp-label');
  bar.append(prev, label, next);
  stepper.appendChild(bar);
  let sub = 0;
  function parts(panel) {
    const dg = panel.querySelector('.detail-grid');
    if (!dg || dg.children.length < 2) return null;
    return [dg.children[0], dg.children[1]];
  }
  function partName(el) {
    const hd = el.querySelector('h4,h3');
    return hd ? hd.textContent.trim() : 'Parte';
  }
  function sync(reset) {
    const panel = panels.find(p => !p.hidden) || panels[0];
    const pp = parts(panel);
    if (!pp) { bar.style.display = 'none'; return; }
    if (reset) sub = 0;
    sub = Math.max(0, Math.min(1, sub));
    pp.forEach((el, k) => dynHide(el, k !== sub));
    label.textContent = partName(pp[sub]) + ' · ' + (sub + 1) + ' de 2';
    prev.disabled = sub === 0;
    next.disabled = sub === 1;
    bar.style.display = '';
  }
  prev.addEventListener('click', () => { sub--; sync(false); });
  next.addEventListener('click', () => { sub++; sync(false); });
  panels.forEach(p => observe(p, () => sync(true), {attributes: true, attributeFilter: ['hidden']}));
  sync(true);
}

/* ================= CONSTRUCAO (OpEx) ================= */
function build() {
  built = true;
  mainEl = document.querySelector('main');
  topbar = gen(h('div', 'app-topbar'));
  topbar.innerHTML = '<span class="tb-brand">' + BRAND + '</span>';
  titleEl = h('span', 'tb-title', LABELS.inicio);
  topbar.appendChild(titleEl);
  document.body.appendChild(topbar);
  tabbar = gen(h('nav', 'app-tabbar'));
  tabbar.setAttribute('aria-label', 'Navegação principal');
  ORDER.forEach(name => {
    const b = h('button', '', ICONS[name] + '<span>' + LABELS[name] + '</span>');
    b.type = 'button';
    b.dataset.screenTarget = name;
    b.addEventListener('click', () => showView(name));
    tabbar.appendChild(b);
  });
  document.body.appendChild(tabbar);
  backdrop = gen(h('div', 'sheet-backdrop'));
  backdrop.hidden = true;
  backdrop.setAttribute('aria-hidden', 'true');
  backdrop.addEventListener('click', closeSheets);
  document.body.appendChild(backdrop);
  $$('.tip').forEach(tip => observe(tip, syncBackdrop, {attributes: true, attributeFilter: ['hidden']}));

  const vInicio = makeView('inicio'), vMetodo = makeView('metodo'), vGuia = makeView('guia'), vSobre = makeView('sobre');
  const ferramenta = $('#ferramenta');
  const ganhoOut = $('#ganho-resultado');
  const checkOut = $('#checklist-resultado');
  const invitation = $('#result-invitation');

  /* ----- Inicio: capa / ferramentas / resultado ----- */
  const capa = makeScreen(vInicio, 'capa', 'Início');
  capa.body.classList.add('app-capa', 'app-padded');
  move(document.querySelector('body > header'), capa.body);
  const toolHead = gen(h('div', 'tool-head'));
  capa.body.appendChild(toolHead);
  ['.section-label', 'h2', 'p'].forEach(sel => { const n = ferramenta.querySelector(':scope > ' + sel); if (n) move(n, toolHead); });
  const cta = gen(h('div', 'app-cta'));
  const ctaBtn = h('button', 'cta-primary', 'Abrir as ferramentas');
  ctaBtn.type = 'button';
  ctaBtn.addEventListener('click', () => showScreen(vInicio, 'assistente'));
  cta.appendChild(ctaBtn);
  capa.body.appendChild(cta);

  const assist = makeScreen(vInicio, 'assistente', 'Ferramentas');
  move(ferramenta, assist.body);
  addClass(ferramenta, 'tool-screen-pad');

  const res = makeScreen(vInicio, 'resultado', 'Resultado');
  const backRes = gen(h('div', 'app-backbar'));
  const backResBtn = h('button', '', '‹ Ferramentas');
  backResBtn.type = 'button';
  backResBtn.addEventListener('click', () => showScreen(vInicio, 'assistente'));
  backRes.append(backResBtn, h('span', 'bb-title', 'Resultado'));
  res.el.insertBefore(backRes, res.body);
  const deck = gen(h('div', 'app-deck'));
  res.body.appendChild(deck);
  move(ganhoOut, deck);
  move(checkOut, deck);
  move(invitation, deck);
  addClass(invitation, 'app-pg');
  const privNote = document.querySelector('#ferramenta > p.privacy');
  if (privNote) invitation.appendChild(privNote);
  let resPager = null;
  function unwrap(out) {
    $$(':scope > .app-pg', out).forEach(pg => {
      [...pg.childNodes].forEach(n => out.appendChild(n));
      pg.remove();
    });
  }
  function normalizeGanho() {
    unwrap(ganhoOut);
    const grid = ganhoOut.querySelector('.metric-grid');
    if (grid) {
      $$('article.metric', ganhoOut).forEach(a => { if (a.parentNode !== grid) grid.appendChild(a); });
      grid.hidden = false;
    }
  }
  function stagePages(out) {
    /* resultado em etapas guiadas: uma pagina por .result-stage; demais filhos vao com a etapa vizinha */
    const kids = [...out.children];
    if (!kids.some(el => el.classList.contains('result-stage'))) return null;
    const stray = kids.find(el => el.classList.contains('lead-extra'));
    const lastStage = [...kids].reverse().find(el => el.classList.contains('result-stage'));
    if (stray && lastStage) lastStage.appendChild(stray);
    const pages = [];
    let cur = null; const pending = [];
    kids.forEach(el => {
      if (el.classList.contains('result-stage')) {
        cur = rawPg(out, pending.splice(0).concat(el)); pages.push(cur);
        const extra = el.querySelector(':scope > .lead-extra');
        if (extra) { cur = rawPg(out, [extra]); pages.push(cur); }
      } else if (cur) cur.appendChild(el);
      else pending.push(el);
    });
    if (pending.length && pages.length) pending.forEach(n => pages[pages.length - 1].appendChild(n));
    return pages;
  }
  function buildGanhoPages() {
    normalizeGanho();
    let pages = stagePages(ganhoOut);
    if (!pages) {
      const grid = ganhoOut.querySelector('.metric-grid');
      const arts = grid ? [...grid.children] : [];
      const callout = ganhoOut.querySelector(':scope > p.callout');
      const buttons = ganhoOut.querySelector(':scope > .buttons');
      pages = arts.map(a => rawPg(ganhoOut, [a]));
      pages.push(rawPg(ganhoOut, [callout, buttons]));
      setH(grid, true);
    }
    pages.push(invitation);
    if (!resPager) resPager = makePager(res, pages);
    else resPager.setPages(pages);
  }
  function buildCheckPages() {
    unwrap(checkOut);
    let pages = stagePages(checkOut);
    if (!pages) {
      pages = [];
      [...checkOut.children].forEach(el => {
        if (el.classList.contains('compact-grid')) {
          [...el.children].forEach(a => pages.push(rawPg(checkOut, [a])));
          setH(el, true);
        } else pages.push(rawPg(checkOut, [el]));
      });
    }
    pages.push(invitation);
    if (!resPager) resPager = makePager(res, pages);
    else resPager.setPages(pages);
  }
  function normalizeCheck() {
    unwrap(checkOut);
    const grid = checkOut.querySelector('.compact-grid');
    if (grid) {
      $$(':scope > article.compact', checkOut).forEach(a => grid.appendChild(a));
      grid.hidden = false;
    }
  }
  cleanups.push(() => { normalizeGanho(); normalizeCheck(); });
  const calcForm = $('#calculadora');
  const toolLayoutEl = calcForm.closest('.tool-layout');
  let lastOut = null;
  function syncResults() {
    if (!checkOut.hidden && lastOut === 'check') { buildCheckPages(); showScreen(vInicio, 'resultado'); }
    else if (!ganhoOut.hidden && lastOut === 'ganho' && !calcForm.hidden) showScreen(vInicio, 'assistente');
    else if (!ganhoOut.hidden) { buildGanhoPages(); showScreen(vInicio, 'resultado'); }
    else if (!checkOut.hidden) { buildCheckPages(); showScreen(vInicio, 'resultado'); }
    else showScreen(vInicio, 'assistente');
  }
  observe(ganhoOut, () => { if (!ganhoOut.hidden) lastOut = 'ganho'; syncResults(); }, {attributes: true, attributeFilter: ['hidden']});
  observe(checkOut, () => { if (!checkOut.hidden) lastOut = 'check'; syncResults(); }, {attributes: true, attributeFilter: ['hidden']});
  observe(calcForm, syncResults, {attributes: true, attributeFilter: ['hidden']});
  if (toolLayoutEl) observe(toolLayoutEl, syncResults, {attributes: true, attributeFilter: ['hidden']});
  [[ganhoOut, buildGanhoPages], [checkOut, buildCheckPages]].forEach(([out, buildFn]) =>
    observe(out, () => {
      const kids = [...out.children].filter(k => !k.hidden);
      if (kids.length && kids.every(k => k.classList.contains('app-pg'))) return;
      if (!out.hidden) buildFn();
    }, {childList: true}));

  /* ----- Metodo: PDCA / DMAIC ----- */
  makeSubnav(vMetodo, [['pdca', 'PDCA'], ['dmaic', 'DMAIC']]);
  [['pdca', 'O ciclo PDCA'], ['dmaic', 'O roteiro DMAIC']].forEach(([id, title]) => {
    const scr = makeScreen(vMetodo, id, title);
    const sec = document.getElementById(id);
    move(sec, scr.body);
    const pg = wrapPg(sec, [sec.querySelector('.stepper'), sec.querySelector('.cycle-return')].filter(Boolean));
    makePager(scr, [sec.querySelector('.section-head'), pg]);
    enhanceStepper(sec, true);
  });

  /* ----- Guia: indice + secoes ----- */
  const sIndex = makeScreen(vGuia, 'indice', 'Guia');
  sIndex.body.classList.add('app-padded');
  const idxHead = gen(h('div', 'app-index-head', '<span class="eyebrow">Guia</span><h2>O que você quer consultar?</h2>'));
  const idx = gen(h('div', 'app-index'));
  const idxList = gen(h('div', 'app-index-list'));
  idx.appendChild(idxList);
  sIndex.body.append(idxHead, idx);
  [['lean', 'Sistema Lean'], ['ganho', 'Como a conta funciona'], ['rituais', 'Rituais e papéis']].forEach(([secId, label]) => {
    const sec = document.getElementById(secId);
    let desc = sec.querySelector('.section-head p')?.textContent.trim() || '';
    if (desc.length > 110) desc = desc.slice(0, 110).replace(/\s+\S*$/, '') + '…';
    const b = h('button', '', '<strong>' + label + '</strong><span>' + desc.slice(0, 110) + '</span>');
    b.type = 'button';
    b.addEventListener('click', () => showScreen(vGuia, secId));
    idxList.appendChild(b);
  });

  /* lean: stepper + atalho para o checklist */
  const sLean = makeScreen(vGuia, 'lean', 'Sistema Lean');
  const secLean = $('#lean');
  move(secLean, sLean.body);
  makeBackbar(sLean, vGuia, secLean.querySelector('h2').textContent.trim(), 'indice');
  const leanPg = wrapPg(secLean, [secLean.querySelector('.stepper')].filter(Boolean));
  const leanEnd = wrapPg(secLean, [secLean.querySelector('.callout'), secLean.querySelector(':scope > a')].filter(Boolean));
  makePager(sLean, [secLean.querySelector('.section-head'), leanPg, leanEnd]);
  enhanceStepper(secLean, true);

  /* ganho (guia): blocos da conta, um por pagina */
  const sGanho = makeScreen(vGuia, 'ganho', 'Como a conta funciona');
  const secGanho = $('#ganho');
  move(secGanho, sGanho.body);
  makeBackbar(sGanho, vGuia, secGanho.querySelector('h2').textContent.trim(), 'indice');
  const gAcc = secGanho.querySelector('.accordion');
  const fGrid = secGanho.querySelector('.formula-grid');
  const ganhoPages = [secGanho.querySelector('.section-head'),
                      ...[...fGrid.children].map(c => wrapPg(secGanho, [c])),
                      ...$$('details', gAcc).map(d => wrapPg(gAcc, [d]))];
  setH(fGrid, true);
  makePager(sGanho, ganhoPages);
  ganhoPages.forEach(pg => {
    const d = pg.querySelector('details');
    if (d) observe(pg, () => setOpen(d, !pg.hidden), {attributes: true, attributeFilter: ['hidden']});
  });

  /* rituais: linha do ciclo + um cartao por pagina */
  const sRit = makeScreen(vGuia, 'rituais', 'Rituais e papéis');
  const secRit = $('#rituais');
  move(secRit, sRit.body);
  makeBackbar(sRit, vGuia, secRit.querySelector('h2').textContent.trim(), 'indice');
  const ritPages = [secRit.querySelector('.section-head'),
                    wrapPg(secRit, [secRit.querySelector('.timeline')]),
                    ...$$('.compact-grid .compact', secRit).map(c => wrapPg(secRit, [c]))];
  setH(secRit.querySelector('.compact-grid'), true);
  makePager(sRit, ritPages);

  /* ----- Sobre ----- */
  makeSubnav(vSobre, [['faq', 'Dúvidas'], ['autor', 'Autor']]);
  const sFaq = makeScreen(vSobre, 'faq', 'Dúvidas');
  const secFaq = $('#faq');
  move(secFaq, sFaq.body);
  const faqHead = secFaq.querySelector(':scope > div');
  const faqPages = [wrapPg(secFaq, [faqHead.querySelector('.callout')])];
  const faqItems = secFaq.querySelector('.faq-items');
  $$('details', faqItems).forEach(d => faqPages.push(wrapPg(faqItems, [d])));
  makePager(sFaq, faqPages);
  faqPages.forEach(pg => {
    const d = pg.querySelector('details');
    if (!d) return;
    observe(pg, () => setOpen(d, !pg.hidden), {attributes: true, attributeFilter: ['hidden']});
  });

  const sAutor = makeScreen(vSobre, 'autor', 'Autor');
  move($('#autor'), sAutor.body);
  move(document.querySelector('body > footer'), sAutor.body);

  /* rotas de ancoras internas */
  const routes = {
    conteudo: () => showView('inicio'),
    ferramenta: () => { showView('inicio'); if (ganhoOut.hidden && checkOut.hidden) showScreen(vInicio, 'assistente'); else syncResults(); },
    pdca: () => { showView('metodo'); showScreen(vMetodo, 'pdca'); },
    dmaic: () => { showView('metodo'); showScreen(vMetodo, 'dmaic'); },
    lean: () => { showView('guia'); showScreen(vGuia, 'lean'); },
    ganho: () => { showView('guia'); showScreen(vGuia, 'ganho'); },
    rituais: () => { showView('guia'); showScreen(vGuia, 'rituais'); },
    faq: () => { showView('sobre'); showScreen(vSobre, 'faq'); },
    autor: () => { showView('sobre'); showScreen(vSobre, 'autor'); }
  };
  document.addEventListener('click', e => {
    if (!active) return;
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const r = routes[a.hash.slice(1)];
    if (r) { e.preventDefault(); r(); }
  });

  showView('inicio');
  showScreen(vInicio, 'capa');
  showScreen(vMetodo, 'pdca');
  showScreen(vGuia, 'indice');
  showScreen(vSobre, 'faq');
}

/* ================= ATIVACAO / RESTAURO ================= */
function activate() {
  if (active) return;
  if (!built) build();
  active = true;
  document.documentElement.classList.add('app');
  showView(currentView);
  syncBackdrop();
}
function deactivate() {
  if (!active) return;
  active = false;
  closeSheets();
  document.documentElement.classList.remove('app');
  document.body.classList.remove('sheet-open');
  cleanups.forEach(fn => fn());
  dynHidden.forEach(el => { el.hidden = false; });
  dynHidden.clear();
  for (let i = tweaks.length - 1; i >= 0; i--) { const t = tweaks[i]; t.el[t.prop] = t.val; }
  tweaks.length = 0;
  classAdds.forEach(([el, cls]) => el.classList.remove(cls));
  classAdds.length = 0;
  for (let i = moves.length - 1; i >= 0; i--) {
    const m = moves[i];
    if (!m.parent) { m.node.remove(); continue; }
    if (m.next && m.next.parentNode === m.parent) m.parent.insertBefore(m.node, m.next);
    else m.parent.appendChild(m.node);
  }
  moves.length = 0;
  observers.forEach(o => o.disconnect());
  observers.length = 0;
  gens.forEach(e => e.remove());
  gens.length = 0;
  cleanups.length = 0;
  built = false;
  window.dispatchEvent(new Event('resize'));
}
mq.addEventListener('change', e => { if (e.matches) activate(); else deactivate(); });
if (mq.matches) activate();
