import puppeteer from 'puppeteer-core';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const [,, url, out, w = '1360', h = '900', full = 'no', dark = 'no'] = process.argv;
const browser = await puppeteer.launch({executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-gpu']});
const page = await browser.newPage();
await page.setViewport({width: +w, height: +h, deviceScaleFactor: 1});
if (dark === 'dark') await page.emulateMediaFeatures([{name: 'prefers-color-scheme', value: 'dark'}]);
await page.goto(url, {waitUntil: 'networkidle0', timeout: 60000});
await sleep(2500);
if (full === 'full') {
  // scroll through so whileInView animations fire
  const H = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < H; y += 600) { await page.evaluate((yy) => window.scrollTo(0, yy), y); await sleep(120); }
  await page.evaluate(() => window.scrollTo(0, 0)); await sleep(800);
}
await page.screenshot({path: out, fullPage: full === 'full'});
await browser.close();
