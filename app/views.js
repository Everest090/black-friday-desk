// Every piece of markup the site shows. Views take data and return strings;
// nothing here touches the DOM, so the router can render whatever it is handed.

import {
  EDITION,
  boardReadAt,
  boardStats,
  categoryList,
  money,
  moneyShort,
  percentOff,
  readStamp,
  saving,
  signalFor,
  storeList,
} from './data.js';

const esc = (value) =>
  String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);

const savingLabel = (read) => money(saving(read)) + ' off';

function signalPill(read) {
  const signal = signalFor(read);
  return `<span class="signal signal-${signal.tier}" title="${esc(signal.why)}">${esc(signal.label)}</span>`;
}

function stamp(read) {
  return `<span class="stamp"><span class="stamp-dot" aria-hidden="true"></span>Read ${esc(readStamp(read.readAt))}</span>`;
}

/** Open block: what this board is, and the three figures taken from the data. */
function lede() {
  const stats = boardStats();
  return `
    <section class="lede">
      <p class="kicker">${esc(EDITION)}</p>
      <h1>${stats.count} prices, read where they are sold.</h1>
      <p class="standfirst">
        No roundups, no “up to” figures, no borrowed list prices. Each deal below was opened on the
        product's own page at the retailer and the price copied from what that page printed, with the minute it was
        read beside it.
      </p>
      <dl class="figures">
        <div class="figure">
          <dt>Deals on the board</dt>
          <dd>${stats.count}</dd>
        </div>
        <div class="figure">
          <dt>Average cut</dt>
          <dd>${stats.averagePercent}<span class="figure-unit">%</span></dd>
        </div>
        <div class="figure">
          <dt>Saved across all ${stats.count}</dt>
          <dd>${esc(moneyShort(stats.saved))}</dd>
        </div>
      </dl>
      <p class="lede-note">
        ${stats.stores} ${stats.stores === 1 ? 'store' : 'stores'}, ${stats.categories}
        ${stats.categories === 1 ? 'category' : 'categories'}, every price read at
        <strong>${esc(readStamp(boardReadAt))}</strong>.
      </p>
    </section>`;
}

/** One chip group. The "all" chip is first and always present. */
function chips(name, allLabel, values, current) {
  const one = (value, label) =>
    `<button class="chip${current === value ? ' chip-on' : ''}" type="button" data-filter="${name}" data-value="${esc(
      value,
    )}" aria-pressed="${current === value ? 'true' : 'false'}">${esc(label)}</button>`;
  return `<div class="chip-row">${one('all', allLabel)}${values.map((value) => one(value, value)).join('')}</div>`;
}

function toolbar(state) {
  return `
    <section class="toolbar" aria-label="Find a deal">
      <div class="search">
        <label class="field-label" for="q">Search the board</label>
        <input
          id="q"
          type="search"
          name="q"
          autocomplete="off"
          placeholder="headphones, vacuum, kitchen…"
          value="${esc(state.q)}"
        />
      </div>
      <div class="sort">
        <label class="field-label" for="sort">Sort by</label>
        <select id="sort" name="sort">
          <option value="saving"${state.sort === 'saving' ? ' selected' : ''}>Biggest saving</option>
          <option value="percent"${state.sort === 'percent' ? ' selected' : ''}>Biggest discount</option>
          <option value="price"${state.sort === 'price' ? ' selected' : ''}>Lowest price</option>
        </select>
      </div>
      <div class="filters">
        <div class="filter">
          <p class="field-label">Store</p>
          ${chips('store', 'All stores', storeList(), state.store)}
        </div>
        <div class="filter">
          <p class="field-label">Category</p>
          ${chips('category', 'All categories', categoryList(), state.category)}
        </div>
        <div class="filter">
          <p class="field-label">At least</p>
          ${chips('floor', 'Any cut', ['25', '40', '55'], state.floor)}
        </div>
      </div>
    </section>`;
}

/** One deal as a row of the board: rank, name, store, prices, verdict, stamp. */
function row(read, rank) {
  return `
    <li class="row">
      <span class="row-rank" aria-hidden="true">${rank}</span>
      <div class="row-main">
        <p class="row-store">${esc(read.store)} <span class="row-category">${esc(read.category)}</span></p>
        <h2 class="row-name"><a href="#/deal/${esc(read.id)}">${esc(read.product)}</a></h2>
        <p class="row-foot">
          ${signalPill(read)}
          <span class="keep">Keep ${esc(savingLabel(read))}</span>
          ${stamp(read)}
        </p>
      </div>
      <p class="row-price">
        <span class="price">${esc(money(read.sale))}</span>
        <s class="was">${esc(money(read.usual))}</s>
        <span class="off">${percentOff(read)}% off</span>
      </p>
      <a class="row-open" href="#/deal/${esc(read.id)}">
        <span class="row-open-label">Open the read</span>
        <span class="row-open-mark" aria-hidden="true">→</span>
      </a>
    </li>`;
}

/** The board: lede, toolbar, a count line, and the rows. */
export function boardView(state, rows) {
  const list = rows.length
    ? `<ol class="board">${rows.map((read, i) => row(read, i + 1)).join('')}</ol>`
    : `<p class="empty">Nothing on the board matches that. <button class="link-button" type="button" data-clear="1">Clear the filters</button></p>`;
  return `
    ${lede()}
    ${toolbar(state)}
    <p class="count-line" id="count-line" role="status" aria-live="polite">${countLine(rows, state)}</p>
    ${list}`;
}

/** "7 deals, biggest saving first" or "3 of 7 deals, lowest price first". */
export function countLine(rows, state) {
  const total = boardStats().count;
  const order = { saving: 'biggest saving first', percent: 'biggest discount first', price: 'lowest price first' }[
    state.sort
  ];
  const filtered = rows.length !== total;
  const head = filtered ? `${rows.length} of ${total} deals` : `${total} deals`;
  return `${head}, ${order}`;
}

/** One deal in full, with everything needed to act on it. */
export function dealView(read, neighbours) {
  const signal = signalFor(read);
  const also = neighbours.length
    ? `<section class="also">
         <h2 class="also-title">Also read at ${esc(read.store)}</h2>
         <ul class="also-list">
           ${neighbours
             .map(
               (other) =>
                 `<li><a href="#/deal/${esc(other.id)}">${esc(other.product)}</a><span class="also-price">${esc(
                   money(other.sale),
                 )}</span><span class="also-off">${percentOff(other)}% off</span></li>`,
             )
             .join('')}
         </ul>
       </section>`
    : '';
  return `
    <article class="deal">
      <a class="back" href="#/"><span aria-hidden="true">←</span> Back to the board</a>
      <p class="kicker">${esc(read.store)} <span class="kicker-cat">${esc(read.category)}</span></p>
      <h1 class="deal-name">${esc(read.product)}</h1>
      <div class="deal-prices">
        <p class="deal-sale">${esc(money(read.sale))}</p>
        <p class="deal-usual">usual price <s>${esc(money(read.usual))}</s></p>
        <p class="deal-badges">
          <span class="off">${percentOff(read)}% off</span>
          ${signalPill(read)}
        </p>
        <p class="deal-keep">You keep <strong>${esc(money(saving(read)))}</strong> against the usual price.</p>
      </div>
      <a class="buy" href="${esc(read.link)}" rel="noopener noreferrer nofollow" target="_blank">
        <span class="buy-label">Open the product page on ${esc(read.store)}</span>
        <span class="buy-note">the store's own page, no affiliate tag</span>
      </a>
      <dl class="receipt">
        <div class="receipt-row">
          <dt>Where this price was read</dt>
          <dd>${esc(read.seen)}</dd>
        </div>
        <div class="receipt-row">
          <dt>Checked</dt>
          <dd>${esc(readStamp(read.readAt))}</dd>
        </div>
        <div class="receipt-row">
          <dt>Why this reads ${signal.label === 'Thin' ? 'thin' : 'as a ' + esc(signal.label.toLowerCase())}</dt>
          <dd>${esc(signal.why)} Prices move, so this holds only while the retailer shows it.</dd>
        </div>
        <div class="receipt-row">
          <dt>Before you buy</dt>
          <dd>${esc(read.note)}</dd>
        </div>
        <div class="receipt-row">
          <dt>Address</dt>
          <dd class="receipt-address">${esc(read.link)}</dd>
        </div>
      </dl>
      ${also}
    </article>`;
}

/** How the board was made, in the reader's words. */
export function methodView() {
  const stats = boardStats();
  return `
    <article class="method">
      <a class="back" href="#/"><span aria-hidden="true">←</span> Back to the board</a>
      <p class="kicker">Method</p>
      <h1>How these ${stats.count} prices were found.</h1>
      <p class="standfirst">
        The board is short on purpose. A price only gets on it if it was read at the retailer that sells the
        thing, in the same pass as the rest on 27 November 2026, and it comes off when the retailer stops
        showing it.
      </p>
      <ol class="steps">
        <li>
          <h2>Search the retailer, not a roundup</h2>
          <p>
            Every deal starts on the product's own page at the store: ${stats.count} pages across
            ${stats.stores} ${stats.stores === 1 ? 'store' : 'stores'} and ${stats.categories}
            ${stats.categories === 1 ? 'category' : 'categories'}. The price copied is the one the page
            charged beside the list price it printed, never a figure from a deals blog and never a
            headline that says “up to”.
          </p>
        </li>
        <li>
          <h2>Hold both numbers</h2>
          <p>
            Each record keeps the sale price and the usual price, so every percentage on this site is
            arithmetic on two figures you can see, not a number the store supplied. The saving is the
            difference between them, in dollars.
          </p>
        </li>
        <li>
          <h2>Stamp the read</h2>
          <p>
            The board was walked at <strong>${esc(readStamp(boardReadAt))}</strong>. Each row repeats that
            stamp, and each deal page names the page and the line on it both prices came from, so you
            can go and look at the same page.
          </p>
        </li>
        <li>
          <h2>Grade the cut, and claim nothing else</h2>
          <p>
            A deal is marked deep, strong or thin by how far the sale sits below the usual price. This board
            keeps no price history, so it never calls anything a record low or a best ever. It tells you the
            size of the cut and leaves the rest to the store.
          </p>
        </li>
      </ol>
      <section class="method-note">
        <h2>What this board does not do</h2>
        <p>
          Prices move, and a fast one moves within the hour. A deal stays on this board only while the
          retailer shows the price in its record, so check the store first: the store is the only page that
          is current.
        </p>
        <p>
          Links go straight to the product's own page at the retailer, so you land on the listing the price
          was read from, at whatever it now costs. No link carries an affiliate tag.
        </p>
        <p>
          There are no coupons, membership prices or card offers here, because none of those were read at a
          store in that pass. What is here is what was seen.
        </p>
      </section>
      <p class="back-line"><a href="#/">Back to the ${stats.count} reads</a></p>
    </article>`;
}

/** An address that is not a view. */
export function missingView(hash) {
  return `
    <article class="missing">
      <a class="back" href="#/"><span aria-hidden="true">←</span> Back to the board</a>
      <p class="kicker">Not on the board</p>
      <h1>Nothing lives at that address.</h1>
      <p class="standfirst">
        The board holds ${boardStats().count} reads and one method page. This address
        (<code>${esc(hash)}</code>) is neither.
      </p>
      <p><a class="buy" href="#/"><span class="buy-label">Back to the board</span></a></p>
    </article>`;
}
