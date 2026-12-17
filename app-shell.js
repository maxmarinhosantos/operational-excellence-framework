'use strict';
/* App shell (somente mobile, <=699px): telas com barra inferior estilo Material,
   ajuda "?" como gaveta inferior e registro do service worker (PWA).
   Fora do mobile — ou sem este script — a pagina se comporta exatamente como antes. */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
}

const SHELL_SCREENS = {
  inicio: ['ferramenta'],
  metodo: ['pdca', 'dmaic'],
  guia: ['lean', 'ganho', 'rituais'],
  sobre: ['faq', 'autor']
};
const SHELL_ICONS = {
  inicio: '<svg class="i" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>',
  metodo: '<svg class="i" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10" /><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" /></svg>',
  guia: '<svg class="i" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></svg>',
  sobre: '<svg class="i" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>'
};
const SHELL_LABELS = {inicio: 'Início', metodo: 'Método', guia: 'Guia', sobre: 'Sobre'};
const SHELL_ORDER = ['inicio', 'metodo', 'guia', 'sobre'];

const shellMq = matchMedia('(max-width:699px)');
const shellHeader = document.querySelector('body > header');
const shellFooter = document.querySelector('body > footer');
const shellMain = document.querySelector('main');
let shellActive = false;
let shellCurrent = 'inicio';
let shellNav = null;
let shellBackdrop = null;

function shellScreenOf(el) {
  for (const name of SHELL_ORDER) {
    if (SHELL_SCREENS[name].some(id => document.getElementById(id) === el)) return name;
  }
  return null;
}

function shellBuildNav() {
  if (shellNav) return;
  shellNav = document.createElement('nav');
  shellNav.className = 'app-tabbar';
  shellNav.setAttribute('aria-label', 'Navegação principal');
  SHELL_ORDER.forEach(name => {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.screenTarget = name;
    b.innerHTML = SHELL_ICONS[name] + '<span>' + SHELL_LABELS[name] + '</span>';
    b.addEventListener('click', () => shellShow(name));
    shellNav.appendChild(b);
  });
  document.body.appendChild(shellNav);
  shellBackdrop = document.createElement('div');
  shellBackdrop.className = 'sheet-backdrop';
  shellBackdrop.hidden = true;
  shellBackdrop.setAttribute('aria-hidden', 'true');
  shellBackdrop.addEventListener('click', () => { if (window.closeHelp) window.closeHelp(); });
  document.body.appendChild(shellBackdrop);
  document.querySelectorAll('.tip').forEach(tip => {
    new MutationObserver(shellSyncSheet).observe(tip, {attributes: true, attributeFilter: ['hidden']});
  });
}

function shellSyncSheet() {
  if (!shellBackdrop) return;
  const open = shellActive && [...document.querySelectorAll('.tip')].some(t => !t.hidden);
  shellBackdrop.hidden = !open;
  document.body.classList.toggle('sheet-open', open);
}

function shellShow(name, focusEl) {
  shellCurrent = name;
  document.body.dataset.screen = name;
  SHELL_ORDER.forEach(n => {
    const on = n === name;
    SHELL_SCREENS[n].forEach(id => {
      const s = document.getElementById(id);
      if (!s) return;
      s.hidden = !on;
      if (on) s.removeAttribute('data-app-hidden'); else s.setAttribute('data-app-hidden', '');
    });
    const btn = shellNav.querySelector('[data-screen-target="' + n + '"]');
    if (on) btn.setAttribute('aria-current', 'page'); else btn.removeAttribute('aria-current');
  });
  if (shellHeader) shellHeader.hidden = name !== 'inicio';
  if (shellFooter) shellFooter.hidden = name !== 'sobre';
  window.scrollTo(0, 0);
  if (focusEl) focusEl.focus();
  // Componentes que medem geometria (linha de progresso dos steppers) recalculam ao ficar visiveis.
  requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
}

function shellActivate() {
  if (shellActive) return;
  shellActive = true;
  document.documentElement.classList.add('app');
  shellBuildNav();
  shellShow(shellCurrent);
  shellSyncSheet();
}

function shellDeactivate() {
  if (!shellActive) return;
  shellActive = false;
  document.documentElement.classList.remove('app');
  document.querySelectorAll('[data-app-hidden]').forEach(s => {
    s.hidden = false;
    s.removeAttribute('data-app-hidden');
  });
  if (shellHeader) shellHeader.hidden = false;
  if (shellFooter) shellFooter.hidden = false;
  shellSyncSheet();
}

shellMq.addEventListener('change', e => { if (e.matches) shellActivate(); else shellDeactivate(); });
if (shellMq.matches) shellActivate();

/* Links internos que apontam para outra tela trocam de tela em vez de ancorar numa secao oculta. */
document.addEventListener('click', e => {
  if (!shellActive) return;
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const target = document.querySelector(a.hash);
  if (!target) return;
  const section = target.closest('main > section') || (target.id === 'conteudo' ? null : target);
  const screen = section ? shellScreenOf(section) : 'inicio';
  if (screen && screen !== shellCurrent) {
    e.preventDefault();
    shellShow(screen);
    if (section && section.id !== SHELL_SCREENS[screen][0]) {
      requestAnimationFrame(() => section.scrollIntoView());
    }
  }
});
