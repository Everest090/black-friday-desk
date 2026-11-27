// Hash router and the board's search, filter and sort. State lives in the query
// string of the hash (#/?q=vacuum&store=Walmart) so a view can be linked to and
// the back button walks a shopper's own steps.

import { reads, findRead, percentOff, saving } from './data.js';
import { boardView, countLine, dealView, methodView, missingView } from './views.js';

const root = document.querySelector('#main');

const BLANK = { q: '', store: 'all', category: 'all', floor: 'all', sort: 'saving' };

/** Read the hash into { path, params }. */
function parseHash() {
  const raw = location.hash.replace(/^#/, '') || '/';
  const split = raw.indexOf('?');
  const path = (split === -1 ? raw : raw.slice(0, split)) || '/';
  const query = new URLSearchParams(split === -1 ? '' : raw.slice(split + 1));
  return { path, query };
}

function stateFrom(query) {
  const pick = (key, allowed, fallback) => {
    const value = query.get(key);
    return allowed.includes(value) ? value : fallback;
  };
  return {
    q: query.get('q') ?? BLANK.q,
    store: query.get('store') ?? BLANK.store,
    category: query.get('category') ?? BLANK.category,
    floor: pick('floor', ['25', '40', '55'], BLANK.floor),
    sort: pick('sort', ['saving', 'percent', 'price'], BLANK.sort),
  };
}

function queryFrom(state) {
  const query = new URLSearchParams();
  if (state.q) query.set('q', state.q);
  if (state.store !== 'all') query.set('store', state.store);
  if (state.category !== 'all') query.set('category', state.category);
  if (state.floor !== 'all') query.set('floor', state.floor);
  if (state.sort !== BLANK.sort) query.set('sort', state.sort);
  const text = query.toString();
  return text ? '?' + text : '';
}

const COMPARE = {
  saving: (a, b) => saving(b) - saving(a),
  percent: (a, b) => percentOff(b) - percentOff(a),
  price: (a, b) => a.sale - b.sale,
};

/** Apply search, the three filters and the sort. */
export function selectRows(state) {
  const needle = state.q.trim().toLowerCase();
  const floor = state.floor === 'all' ? 0 : Number(state.floor);
  const rows = reads.filter((read) => {
    if (state.store !== 'all' && read.store !== state.store) return false;
    if (state.category !== 'all' && read.category !== state.category) return false;
    if (percentOff(read) < floor) return false;
    if (!needle) return true;
    const hay = `${read.product} ${read.store} ${read.category} ${read.note}`.toLowerCase();
    return hay.includes(needle);
  });
  return rows.sort(COMPARE[state.sort]);
}

/** Write the state into the hash without a full re-render of the router. */
function pushState(state, replace) {
  const next = '#/' + queryFrom(state);
  if (location.hash === next) return;
  if (replace) history.replaceState(null, '', next);
  else history.pushState(null, '', next);
}

/** Re-render only the board list, so typing never loses the search box. */
function refreshBoard(state) {
  const rows = selectRows(state);
  root.querySelector('.board')?.remove();
  root.querySelector('.empty')?.remove();
  const line = root.querySelector('#count-line');
  if (line) line.textContent = countLine(rows, state);
  const host = document.createElement('div');
  host.innerHTML = boardView(state, rows);
  const fresh = host.querySelector('.board, .empty');
  line?.after(fresh);
  for (const button of root.querySelectorAll('[data-filter]')) {
    const on = state[button.dataset.filter] === button.dataset.value;
    button.classList.toggle('chip-on', on);
    button.setAttribute('aria-pressed', on ? 'true' : 'false');
  }
  const sort = root.querySelector('#sort');
  if (sort && sort.value !== state.sort) sort.value = state.sort;
}

function wireBoard() {
  const search = root.querySelector('#q');
  search?.addEventListener('input', () => {
    const query = new URLSearchParams(location.hash.split('?')[1] ?? '');
    if (search.value) query.set('q', search.value);
    else query.delete('q');
    const state = stateFrom(query);
    state.q = search.value;
    pushState(state, true);
    refreshBoard(state);
  });

  root.querySelector('#sort')?.addEventListener('change', (event) => {
    const query = new URLSearchParams(location.hash.split('?')[1] ?? '');
    const state = stateFrom(query);
    state.sort = event.target.value;
    pushState(state, true);
    refreshBoard(state);
  });

  root.addEventListener('click', (event) => {
    const chip = event.target.closest('[data-filter]');
    if (chip) {
      const query = new URLSearchParams(location.hash.split('?')[1] ?? '');
      const state = stateFrom(query);
      state[chip.dataset.filter] = chip.dataset.value;
      pushState(state, true);
      refreshBoard(state);
      return;
    }
    if (event.target.closest('[data-clear]')) {
      location.hash = '#/';
    }
  });
}

function render() {
  const { path, query } = parseHash();
  const deal = path.match(/^\/deal\/([a-z0-9-]+)$/);
  if (path === '/' || path === '') {
    const state = stateFrom(query);
    root.innerHTML = boardView(state, selectRows(state));
    wireBoard();
  } else if (deal) {
    const read = findRead(deal[1]);
    if (read) {
      const neighbours = reads.filter((other) => other.store === read.store && other.id !== read.id);
      root.innerHTML = dealView(read, neighbours);
    } else {
      root.innerHTML = missingView(path);
    }
  } else if (path === '/method') {
    root.innerHTML = methodView();
  } else {
    root.innerHTML = missingView(path);
  }
  root.scrollTo?.(0, 0);
  window.scrollTo(0, 0);
  document.title =
    path === '/method'
      ? 'Method — Checked Board'
      : deal && findRead(deal[1])
        ? `${findRead(deal[1]).product} — Checked Board`
        : 'Checked Board — Black Friday deals read at the store';
}

window.addEventListener('hashchange', render);
render();
