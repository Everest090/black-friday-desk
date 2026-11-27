// Hash-routed deal board. All data is in data.js, so the page renders with no network access.
//
//   #/                the board
//   #/deal/<id>       one deal
//   #/about           how the board is checked
//
// window.__shotReady is false while a page renders and true once it is on screen.

import { deals } from './data.js';
import { about, board, deal, missing } from './views.js';

const outlet = document.getElementById('app');

const state = { query: '', category: 'all', store: 'all', sort: 'off' };

function render() {
  window.__shotReady = false;
  const hash = location.hash || '#/';
  const match = hash.match(/^#\/deal\/([^/?]+)/);

  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Not found'} · The Black Friday Desk`;
    outlet.innerHTML = found ? deal(found, deals) : missing();
  } else if (hash.startsWith('#/about')) {
    document.title = 'How we check · The Black Friday Desk';
    outlet.innerHTML = about();
  } else {
    document.title = 'The Black Friday Desk — checked deals, not hype';
    outlet.innerHTML = board(deals, state);
    wire();
  }

  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function wire() {
  const grid = outlet.querySelector('[data-grid]');
  const count = outlet.querySelector('.count');
  const input = outlet.querySelector('[data-search]');

  // Re-render only the results while typing, so the field keeps focus.
  const refresh = () => {
    outlet.innerHTML = board(deals, state);
    wire();
    const next = outlet.querySelector('[data-search]');
    if (input !== null && document.activeElement === null) next?.focus();
  };

  input?.addEventListener('input', () => {
    state.query = input.value;
    const shown = outlet.querySelector('[data-grid]');
    const total = deals.length;
    const painted = board(deals, state);
    const parsed = new DOMParser().parseFromString(painted, 'text/html');
    shown.innerHTML = parsed.querySelector('[data-grid]').innerHTML;
    const c = parsed.querySelector('.count');
    if (c && count) count.textContent = c.textContent;
    if (outlet.querySelector('.count') && total >= 0) count.setAttribute('aria-live', 'polite');
  });

  for (const chip of outlet.querySelectorAll('[data-category]')) {
    chip.addEventListener('click', () => {
      state.category = chip.dataset.category;
      refresh();
    });
  }

  outlet.querySelector('[data-store]')?.addEventListener('change', (e) => {
    state.store = e.target.value;
    refresh();
  });

  outlet.querySelector('[data-sort]')?.addEventListener('change', (e) => {
    state.sort = e.target.value;
    refresh();
  });

  grid?.addEventListener('click', (e) => {
    const link = e.target.closest('a');
    if (link) e.stopPropagation();
  });
}

window.addEventListener('hashchange', render);
render();
