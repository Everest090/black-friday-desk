// HTML for every page, built from the deal data. Every value is escaped before it reaches the page.

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const usd = (n) => `$${Number(n).toLocaleString('en-US')}`;
const off = (d) => Math.round((1 - d.price / d.was) * 100);
const saved = (d) => Math.round(d.was - d.price);

const when = (iso) =>
  new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) + ' UTC';

const stats = (list) => {
  const total = list.reduce((n, d) => n + saved(d), 0);
  const avg = list.length === 0 ? 0 : Math.round(list.reduce((n, d) => n + off(d), 0) / list.length);
  return [
    { k: String(list.length), v: 'deals on the board' },
    { k: `${avg}%`, v: 'average discount' },
    { k: usd(total), v: 'saved if you bought all of it' },
  ];
};

const card = (d) => `
<article class="card">
  <a class="card-link" href="#/deal/${encodeURIComponent(d.id)}">
    <div class="card-top">
      <span class="store">${esc(d.store)}</span>
      <span class="badge">${off(d)}% off</span>
    </div>
    <h3>${esc(d.title)}</h3>
    <p class="note">${esc(d.note)}</p>
    <div class="prices">
      <span class="now">${usd(d.price)}</span>
      <s class="was">${usd(d.was)}</s>
      <span class="save">save ${usd(saved(d))}</span>
    </div>
    <div class="card-foot">
      <span class="tag">${esc(d.category)}</span>
      <span class="stamp">listed ${when(d.checked)}</span>
    </div>
  </a>
</article>`;

export function board(list, state) {
  const shown = list
    .filter((d) => state.category === 'all' || d.category === state.category)
    .filter((d) => state.store === 'all' || d.store === state.store)
    .filter((d) => {
      const q = state.query.trim().toLowerCase();
      return q === '' || `${d.title} ${d.store} ${d.category} ${d.tags.join(' ')}`.toLowerCase().includes(q);
    })
    .sort((a, b) => {
      if (state.sort === 'price') return a.price - b.price;
      if (state.sort === 'saved') return saved(b) - saved(a);
      if (state.sort === 'recent') return Date.parse(b.checked) - Date.parse(a.checked);
      return off(b) - off(a);
    });

  const chips = ['all', ...new Set(list.map((d) => d.category))]
    .map(
      (c) =>
        `<button class="chip${state.category === c ? ' is-on' : ''}" data-category="${esc(c)}">${
          c === 'all' ? 'Everything' : esc(c)
        }</button>`,
    )
    .join('');

  const options = ['all', ...new Set(list.map((d) => d.store))]
    .map((s) => `<option value="${esc(s)}"${state.store === s ? ' selected' : ''}>${s === 'all' ? 'All stores' : esc(s)}</option>`)
    .join('');

  return `
<section class="hero">
  <p class="kicker">Black Friday 2026 · prices re-read at the retailers ${when(list.map((d) => d.checked).sort().at(-1))}</p>
  <h1>Deals worth the trip,<br><em>with the receipts.</em></h1>
  <p class="lede">A short board, not a landfill. Every deal names the listing its price came from, what the thing usually costs, and the minute that listing was read.</p>
  <div class="stats">
    ${stats(list).map((s) => `<div class="stat"><strong>${s.k}</strong><span>${s.v}</span></div>`).join('')}
  </div>
</section>

<section class="toolbar" aria-label="Filter the board">
  <label class="search">
    <span class="sr">Search deals</span>
    <input type="search" placeholder="Search a product, a store, a tag…" value="${esc(state.query)}" data-search>
  </label>
  <div class="chips">${chips}</div>
  <div class="selects">
    <label><span class="sr">Store</span><select data-store>${options}</select></label>
    <label><span class="sr">Sort</span>
      <select data-sort>
        <option value="off"${state.sort === 'off' ? ' selected' : ''}>Biggest discount</option>
        <option value="saved"${state.sort === 'saved' ? ' selected' : ''}>Most money saved</option>
        <option value="price"${state.sort === 'price' ? ' selected' : ''}>Lowest price</option>
        <option value="recent"${state.sort === 'recent' ? ' selected' : ''}>Most recently checked</option>
      </select>
    </label>
  </div>
</section>

<p class="count" aria-live="polite">${shown.length} of ${list.length} deals</p>
<section class="grid" data-grid>${shown.length === 0 ? '<p class="empty">Nothing on the board matches that. Try another store or clear the search.</p>' : shown.map(card).join('')}</section>`;
}

export function deal(d, all) {
  const similar = all.filter((x) => x.category === d.category && x.id !== d.id).slice(0, 3);
  return `
<p class="crumbs"><a href="#/">&larr; The board</a> <span>/</span> ${esc(d.category)}</p>
<article class="detail">
  <div class="detail-main">
    <span class="store">${esc(d.store)}</span>
    <h1>${esc(d.title)}</h1>
    <p class="lede">${esc(d.note)}</p>
    <div class="big-price">
      <span class="now">${usd(d.price)}</span>
      <s class="was">${usd(d.was)}</s>
      <span class="badge">${off(d)}% off</span>
    </div>
    <a class="cta" href="${esc(d.url)}" rel="noopener noreferrer">Open the listing at ${esc(d.store)} <span aria-hidden="true">↗</span></a>
    <p class="fine">Opens the retailer's own page. We take no commission on it.</p>
  </div>
  <aside class="receipt">
    <h2>The receipt</h2>
    <dl>
      <dt>Sale price</dt><dd>${usd(d.price)}</dd>
      <dt>Usual price</dt><dd>${usd(d.was)}</dd>
      <dt>You save</dt><dd>${usd(saved(d))}</dd>
      <dt>Price listed</dt><dd>${when(d.checked)}</dd>
      <dt>Seen in</dt><dd>${esc(d.source)}</dd>
      <dt>Category</dt><dd>${esc(d.category)}</dd>
    </dl>
    <p class="fine">If the listing no longer shows ${usd(d.price)}, the deal has gone. That is the whole risk of a one-day board.</p>
  </aside>
</article>
${
  similar.length === 0
    ? ''
    : `<section class="also"><h2>Also in ${esc(d.category)}</h2><div class="grid">${similar.map(card).join('')}</div></section>`
}`;
}

export function about() {
  return `
<p class="crumbs"><a href="#/">&larr; The board</a></p>
<article class="prose">
  <h1>How the board is built</h1>
  <p>Most Black Friday "deals" are a price that never moved. This board is deliberately short, and every line on it has been through the same checks.</p>
  <ol>
    <li><strong>Every price has a named source.</strong> Each deal says where the price was seen and when it was read, so you can judge the claim instead of taking it on trust.</li>
    <li><strong>The saving is measured against the real price.</strong> The usual price is what the item sells for the rest of the year, not a list price invented for the weekend.</li>
    <li><strong>The usual price is the real one.</strong> A discount is measured against what the item sells for the rest of the year, not a list price invented for the weekend.</li>
    <li><strong>The link goes to the retailer, not an affiliate redirect.</strong> No commission, no tracking hop: the URL is the store's own.</li>
  </ol>
  <h2>What we do not do</h2>
  <p>No affiliate links, no sponsored placements, no "up to 90% off" headlines. If a deal stops being a deal, it comes off the board.</p>
  <h2>A note on the prices</h2>
  <p>Every price on the board was re-read from the retailer's own listing on 27 November 2026, and the stamp on each deal is that moment. Three deals had moved that day, two of them by $30 or more; one had stopped being a deal and was dropped; the rest held within a few cents. Treat the stamp as when the price was read, not a promise about this minute.</p>
  <h2>What we cannot promise</h2>
  <p>Stock and prices move by the minute on Black Friday. The stamp on each deal is the moment the price was read; between then and now, anything can change. Check the retailer before you buy.</p>
</article>`;
}

export function missing() {
  return `<article class="prose"><h1>Not on the board</h1><p>There is no deal at this address. <a href="#/">See what is on the board</a>.</p></article>`;
}
