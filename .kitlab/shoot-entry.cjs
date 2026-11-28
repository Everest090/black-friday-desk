// Captures the four screenshots named in shots.json.
// PLAYWRIGHT_PATH points at the npx-installed playwright package directory.
const { chromium } = require(process.env.PLAYWRIGHT_PATH);
const base = 'http://127.0.0.1:8099/';
const opts = { type: 'jpeg', quality: 84 };

(async () => {
  const browser = await chromium.launch();

  const desktop = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  const page = await desktop.newPage();
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: 'screenshots/1-board.jpg', ...opts });

  await page.evaluate(() => window.scrollTo(0, 640));
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'screenshots/2-board-deals.jpg', ...opts });

  await page.goto(base + '#/deal/sony-wh1000xm6', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: 'screenshots/3-deal.jpg', ...opts });

  const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  const small = await phone.newPage();
  await small.goto(base, { waitUntil: 'networkidle' });
  await small.waitForTimeout(500);
  await small.evaluate(() => window.scrollTo(0, 452));
  await small.waitForTimeout(300);
  await small.screenshot({ path: 'screenshots/4-board-phone.jpg', ...opts });

  await browser.close();
  console.log('wrote 4 screenshots');
})().catch((err) => { console.error(err); process.exit(1); });
