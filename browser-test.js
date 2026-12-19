const { chromium } = require('playwright'),
  http = require('http'),
  fs = require('fs'),
  path = require('path');
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.wasm': 'application/wasm',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
};
let failed = 0;
const check = (name, ok) => {
  console.log(ok ? 'PASS ' : 'FAIL ', name);
  if (!ok) failed++;
};

(async () => {
  const server = http
    .createServer((q, a) => {
      const name = decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html');
      fs.readFile(path.join(__dirname, path.normalize(name)), (e, b) => {
        a.writeHead(e ? 404 : 200, { 'content-type': TYPES[path.extname(name)] || 'application/octet-stream' });
        a.end(b);
      });
    })
    .listen(0);
  const site = 'http://localhost:' + server.address().port + '/';
  const browser = await chromium.launch(
    process.env.CHROME ? { executablePath: process.env.CHROME, args: ['--no-sandbox'] } : {},
  );
  const errors = [];
  const newPhone = async (url) => {
    const c = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
    await c.addInitScript(() => {
      if (!localStorage.getItem('cc5_lang')) localStorage.setItem('cc5_lang', '"en"');
      localStorage.setItem('cc5_closer', 'false');
    });
    const p = await c.newPage();
    p.on('pageerror', (e) => errors.push(e.message));
    await p.goto(url);
    return p;
  };
  const camper = await newPhone(site);
  const count = async () => {
    await camper.waitForTimeout(1600);
    return camper.locator('#n').innerText();
  };
  const home = (p) => p.locator('.home h1').innerText();

  await camper.click('#start');

  await camper.click('#arrive');
  await camper.setInputFiles('#file', path.join(__dirname, 'test-photo.jpg'));
  await camper.waitForSelector('#n', { timeout: 180000 });
  await camper.waitForTimeout(1600);
  check('an arrival photo records what was already there', (await camper.locator('#n').innerText()) === '1');
  await camper.click('#main');
  check('the app remembers it for later', /1 item was here/.test(await camper.locator('.home p').innerText()));

  await camper.click('#main');
  await camper.setInputFiles('#file', path.join(__dirname, 'test-photo.jpg'));
  await camper.waitForSelector('#n', { timeout: 180000 });
  check(
    'our AI finds the bottle in a real photo',
    (await count()) === '1' && /Bottle/.test(await camper.textContent('.kinds')),
  );
  const box = await camper.locator('.box').boundingBox();
  await camper.mouse.click(box.x + 40, box.y + box.height - 40);
  check('tapping the photo adds something the AI missed', (await count()) === '2');
  await camper.click('.pin.mine');
  await camper.click('.tip button');
  check('tapping a mark can remove it', (await count()) === '1');
  await camper.click('#cx');

  await camper.click('#main');
  await camper.setInputFiles('#file', path.join(__dirname, 'sample-before.jpg'));
  await camper.waitForSelector('#n', { timeout: 60000 });
  check('our AI counts all 8 items in the sample campsite', (await count()) === '8');
  await camper.click('#main');
  await camper.locator('.pin:not(.got)').first().click();
  check('picking one up leaves 7 to go', (await camper.locator('#n').innerText()) === '7');
  await camper.click('#main');
  await camper.setInputFiles('#file', path.join(__dirname, 'sample-before.jpg'));
  await camper.waitForSelector('#wr', { timeout: 60000 });
  check(
    'if the litter is still there, the camper cannot continue without picking it up or disagreeing',
    (await camper.locator('#main').innerText()) === 'Pick these up',
  );
  await camper.click('#main');
  await camper.click('#all');
  await camper.click('#main');
  await camper.setInputFiles('#file', path.join(__dirname, 'sample-after.jpg'));
  await camper.waitForSelector('.ba', { timeout: 60000 });
  check('the clean photo passes, with before and after side by side', (await camper.locator('.ba img').count()) === 2);
  await camper.click('#main');
  await camper.waitForSelector('.pass svg');

  const ranger = await newPhone(await camper.evaluate(() => passLink()));
  const facts = await ranger.innerText('.facts');
  check('the pass opens on a second phone', /Found\s*8/.test(facts));
  check('the ranger sees what was there on arrival', /arrival\s*1/.test(facts));
  await ranger.click('#yes');
  const code = (await ranger.innerText('.big')).trim();
  const type = async (v) => {
    for (let i = 0; i < 4; i++) await camper.locator('.code input').nth(i).fill(v[i]);
    await camper.waitForTimeout(300);
  };
  await type(code === '1111' ? '2222' : '1111');
  check('a wrong code does not return the deposit', (await home(camper)) !== 'Your AED 100 is back');
  await type(code);
  check('the ranger’s code returns the (pretend) deposit', (await home(camper)) === 'Your AED 100 is back');
  await camper.click('#main');
  check(
    'the trip report shows what the litter was made of',
    (await camper.locator('.rep b').innerText()) === '8' && (await camper.locator('.bars li').count()) > 1,
  );
  check('it gives one thing to change next time', (await camper.locator('.tipc p').innerText()).length > 10);
  await camper.click('[data-k=trips]');
  check('the trip is saved', (await camper.locator('.list .row').count()) === 1);
  await camper.click('[data-k=guide]');
  await camper.locator('.pk button').first().click();
  check('the packing list remembers ticks', /1\/10/.test(await camper.locator('summary').first().innerText()));
  await camper.click('[data-k=camp]');
  await camper.click('#new');
  await camper.click('#repo');
  await camper.setInputFiles('#file', path.join(__dirname, 'sample-before.jpg'));
  await camper.waitForSelector('#loc', { timeout: 60000 });
  await camper.waitForTimeout(1600);
  check('a litter report counts litter that is not yours', (await camper.locator('#n').innerText()) === '8');
  await camper.click('#cx');
  await camper.click('[data-do=lang]');
  check('Arabic turns the app right to left', (await camper.evaluate(() => document.documentElement.dir)) === 'rtl');
  check('no page errors', !errors.length);
  if (errors.length) console.log(errors);
  await browser.close();
  server.close();
  console.log(failed ? failed + ' failed' : 'All passed');
  process.exit(failed ? 1 : 0);
})().catch((e) => {
  console.error('FAIL ', e.message);
  process.exit(1);
});
