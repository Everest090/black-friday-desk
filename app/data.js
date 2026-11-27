// The board's reads, each taken from the product's own page at Amazon on
// 27 November 2026. Every record keeps the price the page charged, the list or
// typical price it printed beside it, and where on the page the pair was read.
// Money is held in whole cents so the arithmetic never drifts.

export const EDITION = 'Black Friday 2026';

/** When the board was walked end to end. */
export const boardReadAt = '2026-11-27T18:50:00Z';

/**
 * One record per product. `sale` and `usual` are cents; `link` opens the
 * product's own page, never a tracked or affiliate URL.
 */
export const reads = [
  {
    id: 'sony-wh1000xm6',
    product: 'Sony WH-1000XM6 wireless headphones',
    category: 'Audio',
    store: 'Amazon',
    sale: 34800,
    usual: 45999,
    link: 'https://www.amazon.com/Sony-WH-1000XM6-Headphones-Microphones-Studio-Quality/dp/B0F3PQHWTZ',
    readAt: '2026-11-27T18:50:00Z',
    seen: 'Amazon product page, black pair: $348.00 beside a $459.99 list price and a 24% saving',
    note: 'The discount is stated on the page as a list-price saving, and the page also carried an end time for the deal.',
  },
  {
    id: 'shark-navigator-av2120',
    product: 'Shark Navigator robot vacuum (AV2120)',
    category: 'Home',
    store: 'Amazon',
    sale: 18999,
    usual: 29999,
    link: 'https://www.amazon.com/Shark-Navigator-Navigation-Self-Cleaning-AV2120/dp/B0F2GSS6Q6',
    readAt: '2026-11-27T18:50:00Z',
    seen: 'Amazon product page: $189.99 beside a $299.99 list price, printed as a 37% saving',
    note: 'Self-emptying base and SmartPath navigation at $110 under list; the same page pitches a renewed unit for less.',
  },
  {
    id: 'ring-indoor-cam-2',
    product: 'Ring Indoor Cam (2nd Gen)',
    category: 'Smart home',
    store: 'Amazon',
    sale: 2999,
    usual: 4999,
    link: 'https://www.amazon.com/Ring-Indoor-Cam-newest-model/dp/B0B6GJBKRK',
    readAt: '2026-11-27T18:50:00Z',
    seen: 'Amazon product page: $29.99 with a $49.99 list price and a 40% saving',
    note: 'The cheapest thing on the board and the one with the firmest list price; Ring recordings need a subscription.',
  },
  {
    id: 'keurig-k-mini',
    product: 'Keurig K-Mini coffee maker',
    category: 'Kitchen',
    store: 'Amazon',
    sale: 7149,
    usual: 9999,
    link: 'https://www.amazon.com/Keurig-K-Mini-Single-Serve-Coffee/dp/B07GV2S1GS',
    readAt: '2026-11-27T18:50:00Z',
    seen: 'Amazon product page: $71.49 beside a $99.99 list price, printed as a 29% saving',
    note: 'Six-to-twelve-ounce single servings for a small counter. The page named Trends Goods as the seller, not Amazon.',
  },
];

/** Cents to "$179.00". */
export function money(cents) {
  return '$' + (cents / 100).toFixed(2);
}

/** Cents to "$179" when the cents are zero, for headline figures. */
export function moneyShort(cents) {
  return cents % 100 === 0 ? '$' + cents / 100 : money(cents);
}

/** Whole percent off, from the two prices themselves. */
export function percentOff(read) {
  return Math.round(((read.usual - read.sale) / read.usual) * 100);
}

/** What the buyer keeps, in cents. */
export function saving(read) {
  return read.usual - read.sale;
}

/**
 * An honest reading of the two prices, and nothing more: this board keeps no
 * price history, so the signal grades the size of the cut, never a claim that
 * the price is a record low.
 */
export function signalFor(read) {
  const pct = percentOff(read);
  if (pct >= 55) {
    return { tier: 'deep', label: 'Deep cut', why: 'More than half off the usual price.' };
  }
  if (pct >= 35) {
    return { tier: 'strong', label: 'Strong drop', why: 'A third or more off the usual price.' };
  }
      return { tier: 'thin', label: 'Thin', why: 'Under a third off: a fair price, not a rush.' };
}

/** The board's headline figures, all computed from the reads above. */
export function boardStats() {
  const count = reads.length;
  const saved = reads.reduce((sum, read) => sum + saving(read), 0);
  const pct = reads.reduce((sum, read) => sum + percentOff(read), 0) / count;
  return {
    count,
    saved,
    averagePercent: Math.round(pct),
    stores: new Set(reads.map((read) => read.store)).size,
    categories: new Set(reads.map((read) => read.category)).size,
  };
}

/** Store names in board order, once each. */
export function storeList() {
  return [...new Set(reads.map((read) => read.store))];
}

/** Category names in board order, once each. */
export function categoryList() {
  return [...new Set(reads.map((read) => read.category))];
}

/** The read with this id, or undefined. */
export function findRead(id) {
  return reads.find((read) => read.id === id);
}

/** "27 Nov 2026, 18:50 UTC" from an ISO stamp. */
export function readStamp(iso) {
  const at = new Date(iso);
  const day = at.getUTCDate();
  const month = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][at.getUTCMonth()];
  const clock = String(at.getUTCHours()).padStart(2, '0') + ':' + String(at.getUTCMinutes()).padStart(2, '0');
  return `${day} ${month} ${at.getUTCFullYear()}, ${clock} UTC`;
}
