// main.js — hash router, global controls (currency, search, menu) and the
// event wiring for every control the views render. Re-rendering is cheap:
// the whole page is static strings, so any control just updates state and
// calls render() again.

import { PAGES } from './views.js';
import { INDEX } from './data.js';
import { setCurrency, isUSD } from './format.js';

const app = document.getElementById('app');
const navLinks = [...document.querySelectorAll('.nav-link')];
const menuBtn = document.getElementById('menu-btn');
const nav = document.getElementById('site-nav');
const searchInput = document.getElementById('site-search');
const searchResults = document.getElementById('search-results');
const currencyBtns = [...document.querySelectorAll('[data-currency]')];

// Per-page UI state. Kept in memory only; a fresh load starts from defaults.
const ctx = {
  popYear: 2024,
  chartType: 'bar',
  workChart: 'unemployment',
  compareMetric: 'nominal',
  compareSort: { key: 'nominal', dir: -1 },
  compareHidden: new Set(),
};

const ROUTES = {
  '': 'home',
  '/': 'home',
  '/population': 'population',
  '/economy': 'economy',
  '/work': 'work',
  '/compare': 'compare',
  '/sources': 'sources',
};

function currentRoute() {
  const hash = window.location.hash.replace(/^#/, '') || '/';
  return ROUTES[hash] || 'home';
}

function render() {
  const route = currentRoute();
  const fn = PAGES[route] || PAGES.home;
  app.innerHTML = fn(ctx);
  navLinks.forEach((a) => {
    const on = a.getAttribute('href') === '#/' + (route === 'home' ? '' : route);
    if (on) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  document.title = route === 'home'
    ? 'China in Numbers — China’s 2024 statistics, explained'
    : `China in Numbers — ${document.querySelector('#app h1')?.textContent || route}`;
  window.__shotReady = true;
}

function rerender() {
  window.__shotReady = false;
  render();
  window.scrollTo({ top: 0 });
}

// --- currency ---------------------------------------------------------------
function syncCurrencyButtons() {
  currencyBtns.forEach((b) => {
    const active = (b.dataset.currency === 'USD') === isUSD();
    b.classList.toggle('active', active);
    b.setAttribute('aria-pressed', String(active));
  });
}
currencyBtns.forEach((b) => {
  b.addEventListener('click', () => {
    setCurrency(b.dataset.currency);
    syncCurrencyButtons();
    rerender();
  });
});

// --- mobile menu ------------------------------------------------------------
menuBtn.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', String(open));
});
nav.addEventListener('click', (e) => {
  if (e.target.closest('a')) {
    nav.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
  }
});

// --- search -----------------------------------------------------------------
function closeSearch() {
  searchResults.innerHTML = '';
  searchResults.hidden = true;
}
searchInput.addEventListener('input', () => {
  const q = searchInput.value.trim().toLowerCase();
  if (q.length < 2) { closeSearch(); return; }
  const hits = INDEX.filter((item) =>
    item.term.toLowerCase().includes(q) || item.label.toLowerCase().includes(q),
  ).slice(0, 8);
  if (hits.length === 0) {
    searchResults.innerHTML = '<li class="nohit">No indicator matches that — try “GDP”, “jobs” or “PPP”.</li>';
  } else {
    searchResults.innerHTML = hits.map((h) =>
      `<li><a href="${h.page}">${h.label}</a></li>`,
    ).join('');
  }
  searchResults.hidden = false;
});
searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { closeSearch(); searchInput.blur(); }
});
searchResults.addEventListener('click', (e) => {
  if (e.target.closest('a')) { closeSearch(); searchInput.value = ''; }
});
document.addEventListener('click', (e) => {
  if (!e.target.closest('.search')) closeSearch();
});

// --- in-page controls (event delegation on #app) ----------------------------
app.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  if (action === 'pop-year') {
    ctx.popYear = Number(el.dataset.year);
    rerender();
  } else if (action === 'chart-type') {
    ctx.chartType = el.dataset.type;
    rerender();
  } else if (action === 'work-chart') {
    ctx.workChart = el.dataset.mode;
    rerender();
  } else if (action === 'compare-metric') {
    ctx.compareMetric = el.dataset.metric;
    rerender();
  } else if (action === 'compare-sort') {
    const key = el.dataset.key;
    if (ctx.compareSort.key === key) ctx.compareSort.dir *= -1;
    else ctx.compareSort = { key, dir: key === 'name' ? 1 : -1 };
    rerender();
  }
});

app.addEventListener('change', (e) => {
  const el = e.target.closest('[data-action="compare-country"]');
  if (!el) return;
  if (el.checked) ctx.compareHidden.delete(el.dataset.code);
  else ctx.compareHidden.add(el.dataset.code);
  rerender();
});

window.addEventListener('hashchange', () => {
  window.__shotReady = false;
  render();
  window.scrollTo({ top: 0 });
});

syncCurrencyButtons();
render();
