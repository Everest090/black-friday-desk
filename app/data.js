// The board. Each deal carries the store, the sale price and the usual price in USD, the retailer link,
// where the price was read, and when.
//
// Every price below was re-read from the retailer's own listing on 27 November 2026, around 17:35 UTC.
// Four deals held within five cents of the roundup; AirPods moved $30, Beats $50 and Kate Spade $3; the
// LEGO advent calendar had risen above its usual price and was dropped rather than repriced. A deal stays
// on the board only while the retailer shows the sale price.

const SEEN = '2026-11-27T17:35:00Z';

export const deals = [
  {
    id: 'airpods-pro-3',
    title: 'Apple AirPods Pro 3',
    store: 'Amazon',
    category: 'Audio',
    price: 179,
    was: 249,
    url: 'https://www.amazon.com/s?k=Apple+AirPods+Pro+3',
    checked: SEEN,
    source: 'Amazon.com search results, read directly',
    note: 'Seventy dollars under Apple’s list price, and the model that replaced the Pro 2 this autumn.',
    tags: ['headphones', 'apple', 'noise cancelling'],
  },
  {
    id: 'ring-doorbell-2k',
    title: 'Ring Battery Doorbell 2K',
    store: 'Amazon',
    category: 'Smart home',
    price: 39.99,
    was: 99.99,
    url: 'https://www.amazon.com/s?k=Ring+Battery+Doorbell+2K',
    checked: SEEN,
    source: 'Amazon.com search results, read directly',
    note: 'Sixty percent off the 2K model, still flagged as a Black Friday deal. Battery means no doorbell wiring.',
    tags: ['doorbell', 'security', 'ring'],
  },
  {
    id: 'dyson-v9',
    title: 'Dyson V9 cordless stick vacuum',
    store: 'Walmart',
    category: 'Home',
    price: 269.95,
    was: 599.99,
    url: 'https://www.walmart.com/search?q=Dyson+V9',
    checked: SEEN,
    source: 'Walmart.com search results, read directly',
    note: 'The steepest absolute saving on the board: $330 off the Motorbar model, still a Black Friday price.',
    tags: ['vacuum', 'dyson', 'cleaning'],
  },
  {
    id: 'crock-pot-7qt',
    title: 'Crock-Pot 7-quart slow cooker',
    store: 'Walmart',
    category: 'Kitchen',
    price: 31.98,
    was: 79.99,
    url: 'https://www.walmart.com/search?q=Crock-Pot+7+quart+slow+cooker',
    checked: SEEN,
    source: 'Walmart.com search results, read directly',
    note: 'A 7-quart manual slow cooker for $32, still on a rollback from $79.99.',
    tags: ['slow cooker', 'cooking'],
  },
  {
    id: 'ninja-flip',
    title: 'Ninja Flip toaster oven and air fryer',
    store: 'Amazon',
    category: 'Kitchen',
    price: 139.95,
    was: 249.99,
    url: 'https://www.amazon.com/s?k=Ninja+Flip+Toaster+Oven+Air+Fryer',
    checked: SEEN,
    source: 'Amazon.com search results, read directly',
    note: 'Flips up against the wall, so it earns counter space back. Forty-four percent off list.',
    tags: ['air fryer', 'oven', 'ninja'],
  },
  {
    id: 'beats-solo-4',
    title: 'Beats Solo 4 on-ear headphones',
    store: 'Best Buy',
    category: 'Audio',
    price: 149.99,
    was: 199.99,
    url: 'https://www.bestbuy.com/site/searchpage.jsp?st=Beats+Solo+4',
    checked: SEEN,
    source: 'Best Buy search results, read directly',
    note: 'Twenty-five percent off, not the half price it was two days ago. Works wired or wireless without a dongle.',
    tags: ['headphones', 'beats'],
  },
  {
    id: 'kate-spade-lucy',
    title: 'Kate Spade Lucy wristlet',
    store: 'Kate Spade Outlet',
    category: 'Fashion',
    price: 29,
    was: 139,
    url: 'https://www.katespadeoutlet.com/search?q=Lucy+wristlet',
    checked: SEEN,
    source: 'Kate Spade Outlet search results, read directly',
    note: 'Seventy-nine percent off the $139 comparable value, with an extra 10% if the outlet promo is still on.',
    tags: ['bag', 'wristlet', 'gift'],
  },
];

export const categories = [...new Set(deals.map((d) => d.category))].sort();
export const stores = [...new Set(deals.map((d) => d.store))].sort();
