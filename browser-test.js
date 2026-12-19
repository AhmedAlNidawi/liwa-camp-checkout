// Runs the whole CleanCheck checkout in a real browser and prints PASS or FAIL for each step.
//   npm install playwright && npx playwright install chromium && node browser-test.js
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.wasm': 'application/wasm', '.jpg': 'image/jpeg' };
let failed = 0;
const check = (name, ok) => { console.log(ok ? 'PASS ' : 'FAIL ', name); if (!ok) failed++; };

(async () => {
  const server = http.createServer((q, a) => {
    const name = path.basename(new URL(q.url, 'http://x').pathname) || 'index.html';
    fs.readFile(path.join(__dirname, name), (e, b) => { a.writeHead(e ? 404 : 200, { 'content-type': TYPES[path.extname(name)] || 'application/octet-stream' }); a.end(b); });
  }).listen(0);
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME, args: ['--no-sandbox'] } : {});
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('http://localhost:' + server.address().port + '/');
  const phone = () => page.textContent('#ph'), site = () => page.textContent('#detail');
  const toDeparture = async () => {
    await page.click('#pb'); await page.waitForSelector('#pg');
    await page.click('#pb'); await page.waitForSelector('#shot');
    await page.click('#pb'); await page.waitForFunction(() => /Step 4/.test(document.querySelector('#guide').textContent));
    await page.click('#pb'); await page.waitForSelector('.upb');
  };

  // the quick check at the top of the page
  await page.setInputFiles('#file', path.join(__dirname, 'test-photo.jpg'));
  await page.waitForSelector('#spot:not([hidden])', { timeout: 180000 }); await page.waitForTimeout(1500);
  const count = where => page.locator(where + ' .tally b').innerText();
  check('the real AI finds and counts the bottle in test-photo.jpg', await count('#spot') === '1' && /Bottle/.test(await page.textContent('#spot .cards2')));
  await page.locator('#spot .shotx').click({ position: { x: 60, y: 60 } });
  check('tapping the photo adds something the AI missed', await count('#spot') === '2');
  await page.click('#spot .cd.me [data-x]');
  check('the cross removes it again', await count('#spot') === '1');

  // the full checkout in the app
  await toDeparture();
  await page.setInputFiles('#pf', path.join(__dirname, 'test-photo.jpg'));
  await page.waitForSelector('.ticks', { timeout: 180000 });
  await page.check('.ticks input[value=cig]'); await page.click('#pb'); await page.waitForSelector('.items');
  check('the pick-up list has the bottle and what the camper ticked', /Bottle/.test(await page.textContent('.items')) && /Cigarette ends/.test(await page.textContent('.items')));
  check('the deposit stays held while litter is left', /Held/.test(await site()));

  await page.click('#pb'); await page.click('button.choice[data-k=clean]'); await page.waitForSelector('.ticks');
  await page.click('#pb'); await page.waitForSelector('#ph a[href="#detail"]');
  check('a clean site waits for a ranger, the AI does not approve it', /Waiting for ranger/.test(await site()) && /Held/.test(await site()));
  await page.click('#rvOk');
  check('the deposit comes back only after the ranger approves', /returned/.test(await phone()) && /Refunded/.test(await site()));

  await page.click('#langBtn');
  check('Arabic turns the page right to left', await page.evaluate(() => document.documentElement.dir === 'rtl'));
  check('no page errors', errors.length === 0);
  await browser.close(); server.close();
  console.log(failed ? failed + ' failed' : 'All passed'); process.exit(failed ? 1 : 0);
})();
