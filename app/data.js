// The board's reads. Every price here was seen on the retailer's own search page
// at the time in `readAt`, and every `seen` line says where on that page it sat.
// Money is held in whole cents so the arithmetic never drifts.

export const EDITION = 'Black Friday 2026';

/** When the whole board was last walked end to end. */
export const boardReadAt = '2026-11-27T17:35:00Z';

/**
 * One record per product. `sale` and `usual` are cents; `link` opens the
 * retailer's search page, never a tracked product or affiliate URL.
 */
export const reads = [
  {
    id: 'airpods-pro-3',
    product: 'Apple AirPods Pro 3',
    category: 'Audio',
    store: 'Amazon',
    sale: 17900,
    usual: 24900,
    link: 'https://www.amazon.com/s?k=Apple+AirPods+Pro+3',
    readAt: '2026-11-27T17:35:00Z',
    seen: 'Amazon search results for “Apple AirPods Pro 3”, price under the first result',
    note: 'The thinnest cut on this board. Amazon runs several sellers under one listing, so read the seller name before you check out.',
  },
  {
    id: 'ring-doorbell-2k',
    product: 'Ring Battery Doorbell 2K',
    category: 'Smart home',
    store: 'Amazon',
    sale: 3999,
    usual: 9999,
    link: 'https://www.amazon.com/s?k=Ring+Battery+Doorbell+2K',
    readAt: '2026-11-27T17:35:00Z',
    seen: 'Amazon search results for “Ring Battery Doorbell 2K”, price under the first result',
    note: 'A 60% cut on a current doorbell, and the cheapest smart-home item here. Ring wants its own app and a subscription for recordings.',
  },
  {
    id: 'dyson-v9',
    product: 'Dyson V9 cordless stick vacuum',
    category: 'Home',
    store: 'Walmart',
    sale: 26995,
    usual: 59999,
    link: 'https://www.walmart.com/search?q=Dyson+V9',
    readAt: '2026-11-27T17:35:00Z',
    seen: 'Walmart search results for “Dyson V9”, price on the cordless stick listing',
    note: 'The largest cash saving here at $330.04. Walmart sells this through both its own stock and marketplace sellers, so check who ships it.',
  },
  {
    id: 'crock-pot-7qt',
    product: 'Crock-Pot 7-quart slow cooker',
    category: 'Kitchen',
    store: 'Walmart',
    sale: 3198,
    usual: 7999,
    link: 'https://www.walmart.com/search?q=Crock-Pot+7+quart+slow+cooker',
    readAt: '2026-11-27T17:35:00Z',
    seen: 'Walmart search results for “Crock-Pot 7 quart slow cooker”, price on the 7-quart listing',
    note: 'The lowest price on the board and 60% off. Seven quarts feeds a family and the pot goes in the dishwasher.',
  },
  {
    id: 'ninja-flip',
    product: 'Ninja Flip toaster oven and air fryer',
    category: 'Kitchen',
    store: 'Amazon',
    sale: 13995,
    usual: 24999,
    link: 'https://www.amazon.com/s?k=Ninja+Flip+Toaster+Oven+Air+Fryer',
    readAt: '2026-11-27T17:35:00Z',
    seen: 'Amazon search results for “Ninja Flip Toaster Oven Air Fryer”, price under the first result',
    note: 'A toaster oven and an air fryer in one box, 44% off. It flips up against the wall, which is the reason to pick it over a plain air fryer.',
  },
  {
    id: 'beats-solo-4',
    product: 'Beats Solo 4 on-ear headphones',
    category: 'Audio',
    store: 'Best Buy',
    sale: 14999,
    usual: 19999,
    link: 'https://www.bestbuy.com/site/searchpage.jsp?st=Beats+Solo+4',
    readAt: '2026-11-27T17:35:00Z',
    seen: 'Best Buy search results for “Beats Solo 4”, price on the on-ear listing',
    note: 'The smallest percentage cut here at 25%, though it is still $50 off. Best Buy sometimes price-matches at the register, which is worth asking for.',
  },
  {
    id: 'kate-spade-lucy',
    product: 'Kate Spade Lucy wristlet',
    category: 'Fashion',
    store: 'Kate Spade Outlet',
    sale: 2900,
    usual: 13900,
    link: 'https://www.katespadeoutlet.com/search?q=Lucy+wristlet',
    readAt: '2026-11-27T17:35:00Z',
    seen: 'Kate Spade Outlet search results for “Lucy wristlet”, price on the first wristlet result',
    note: 'The deepest cut here at 79%. Outlet colours come and go, so the one you see may not be the one left in stock.',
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

/** "27 Nov 2026, 17:35 UTC" from an ISO stamp. */
export function readStamp(iso) {
  const at = new Date(iso);
  const day = at.getUTCDate();
  const month = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][at.getUTCMonth()];
  const clock = String(at.getUTCHours()).padStart(2, '0') + ':' + String(at.getUTCMinutes()).padStart(2, '0');
  return `${day} ${month} ${at.getUTCFullYear()}, ${clock} UTC`;
}
