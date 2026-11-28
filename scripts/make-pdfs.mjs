#!/usr/bin/env node
/**
 * Build one printable PDF per part (cover + overview + modules, bookmarks, page numbers)
 * from the BUILT site, plus a "complete guide" PDF.
 *
 *   npm run build
 *   npx docusaurus serve --port 3210 --no-open &      # serve the build
 *   node scripts/make-pdfs.mjs            # all parts that have content
 *   node scripts/make-pdfs.mjs 1 2        # only parts 1 and 2 (complete guide is rebuilt too)
 *
 * Env: SITE_URL (default http://localhost:3210), CHROME_PATH (default /usr/bin/google-chrome)
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import puppeteer from 'puppeteer-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = process.env.SITE_URL || 'http://localhost:3210';
const CHROME = process.env.CHROME_PATH || '/usr/bin/google-chrome';
const BUILD = path.join(ROOT, 'build');
const OUT_DIR = path.join(ROOT, 'static', 'pdf');
const MANIFEST = path.join(ROOT, 'src', 'data', 'pdfs.json');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// curriculum.js is ESM source inside a CJS package → import a temporary .mjs copy
const tmpCurriculum = path.join(os.tmpdir(), `curriculum-${process.pid}.mjs`);
fs.writeFileSync(tmpCurriculum, fs.readFileSync(path.join(ROOT, 'src/data/curriculum.js'), 'utf8'));
const {PARTS} = await import(tmpCurriculum);

const only = process.argv.slice(2).map(Number);
const built = (url) => fs.existsSync(path.join(BUILD, `${url.replace(/^\//, '')}.html`));
const fontB64 = (w) =>
  fs.readFileSync(path.join(ROOT, `node_modules/@fontsource/inter/files/inter-latin-${w}-normal.woff2`)).toString('base64');
const FONT_CSS = [400, 600, 800, 900]
  .map((w) => `@font-face{font-family:Inter;font-weight:${w};src:url(data:font/woff2;base64,${fontB64(w)}) format('woff2');}`)
  .join('\n');

function coverHtml(part, entries) {
  const today = new Date().toLocaleDateString('en-GB', {day: 'numeric', month: 'long', year: 'numeric'});
  const items = entries
    .filter((e) => e.kind === 'module')
    .map((e) => `<li><span class="n">${e.num}</span>${e.label}</li>`)
    .join('');
  return `<!doctype html><html><head><meta charset="utf-8"><style>
${FONT_CSS}
@page { size: A4; margin: 0; }
* { box-sizing: border-box; }
body { margin: 0; font-family: Inter, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.page { width: 210mm; height: 297mm; padding: 22mm 18mm; color: #fff; position: relative; overflow: hidden;
  background: radial-gradient(circle at 85% 12%, rgba(255,255,255,.28), transparent 42%),
              linear-gradient(140deg, ${part.color}, ${part.color2}); }
.brand { font-weight: 800; letter-spacing: .14em; text-transform: uppercase; font-size: 12pt; opacity: .95; }
.emoji { font-size: 120pt; line-height: 1; margin: 18mm 0 4mm; filter: drop-shadow(0 6px 16px rgba(0,0,0,.25)); }
.kicker { font-weight: 800; font-size: 14pt; letter-spacing: .12em; text-transform: uppercase; opacity: .9; }
h1 { font-size: 40pt; line-height: 1.05; margin: 3mm 0 5mm; font-weight: 900; letter-spacing: -.02em; }
.blurb { font-size: 14pt; max-width: 150mm; opacity: .95; line-height: 1.45; }
.box { margin-top: 12mm; background: rgba(255,255,255,.16); border: 1px solid rgba(255,255,255,.4);
  border-radius: 6mm; padding: 6mm 8mm; }
.box h2 { margin: 0 0 3mm; font-size: 12pt; letter-spacing: .1em; text-transform: uppercase; }
ol { list-style: none; padding: 0; margin: 0; columns: 2; column-gap: 8mm; font-size: 11pt; }
li { break-inside: avoid; margin: 0 0 2.2mm; font-weight: 600; }
.n { display: inline-block; min-width: 11mm; font-weight: 900; }
.foot { position: absolute; left: 18mm; right: 18mm; bottom: 16mm; display: flex; justify-content: space-between;
  font-size: 10pt; opacity: .95; font-weight: 600; }
</style></head><body><div class="page">
<div class="brand">AI &amp; Data Science Mastery · Zero → Agentic AI</div>
<div class="emoji">${part.emoji}</div>
<div class="kicker">${part.num === 15 ? 'Reference' : `Part ${part.num}`}</div>
<h1>${part.title}</h1>
<div class="blurb">${part.blurb}</div>
<div class="box"><h2>Modules in this PDF</h2><ol>${items}</ol></div>
<div class="foot"><span>Notes by V. Vasanthan</span><span>Generated ${today} · real code outputs</span></div>
</div></body></html>`;
}

async function printPage(page, url, file) {
  await page.goto(BASE + url, {waitUntil: 'networkidle0', timeout: 120000});
  // load lazy images, let mermaid + framer-motion settle
  await page.evaluate(() => document.querySelectorAll('img[loading="lazy"]').forEach((i) => (i.loading = 'eager')));
  const height = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < height; y += 700) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await sleep(60);
  }
  await page.evaluate(async () => {
    await Promise.all(
      [...document.images].map((img) => (img.complete ? null : new Promise((r) => { img.onload = img.onerror = r; }))),
    );
  });
  await page
    .waitForFunction(
      () => [...document.querySelectorAll('.docusaurus-mermaid-container')].every((c) => c.querySelector('svg')),
      {timeout: 30000},
    )
    .catch(() => console.warn(`   ⚠️ mermaid not fully rendered on ${url}`));
  await sleep(600);
  await page.pdf({path: file, format: 'A4', printBackground: true, preferCSSPageSize: true});
}


// Shrink PDFs: JPEG-encode large images, recompress streams (qpdf ≥ 10). Skipped if qpdf is missing.
function optimize(file) {
  try {
    const tmp = file + '.opt.pdf';
    execFileSync('qpdf', ['--optimize-images', '--recompress-flate', '--compression-level=9',
      '--object-streams=generate', file, tmp], {stdio: 'ignore'});
    fs.renameSync(tmp, file);
  } catch (e) {
    if (e.status === 3) {               // qpdf exit code 3 = success with warnings
      fs.renameSync(file + '.opt.pdf', file);
    } else {
      console.warn('   (qpdf not available or failed — PDF left unoptimised)');
    }
  }
}

const browser = await puppeteer.launch({executablePath: CHROME, args: ['--no-sandbox', '--disable-gpu']});
const page = await browser.newPage();
await page.setViewport({width: 1100, height: 1400});
const manifest = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8')) : {};
fs.mkdirSync(OUT_DIR, {recursive: true});

for (const part of PARTS) {
  if (only.length && !only.includes(part.num)) continue;
  const entries = [];
  if (built(`/learn/${part.slug}`)) entries.push({kind: 'overview', label: 'Part overview', url: `/learn/${part.slug}`});
  for (const m of part.modules) {
    const url = `/learn/${part.slug}/${m.slug}`;
    if (built(url)) entries.push({kind: 'module', num: m.num, label: m.title, url});
  }
  if (!entries.some((e) => e.kind === 'module')) continue;
  console.log(`📄 Part ${part.num} · ${part.title} — ${entries.length} pages`);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), `pdf-${part.slug}-`));

  const cover = path.join(tmp, '000-cover.pdf');
  const coverPage = await browser.newPage();
  await coverPage.setContent(coverHtml(part, entries), {waitUntil: 'load', timeout: 60000});
  await sleep(800);
  await coverPage.pdf({path: cover, format: 'A4', printBackground: true, preferCSSPageSize: true});
  await coverPage.close();

  const parts = [];
  for (const [i, e] of entries.entries()) {
    const file = path.join(tmp, `${String(i + 1).padStart(3, '0')}.pdf`);
    process.stdout.write(`   → ${e.url} … `);
    await printPage(page, e.url, file);
    console.log('ok');
    parts.push({title: e.kind === 'module' ? `${e.num} · ${e.label}` : e.label, file});
  }
  const out = path.join(OUT_DIR, part.pdf);
  const label = `${part.num === 15 ? 'Appendices' : `Part ${part.num}`} - ${part.title}`;
  const pages = Number(
    execFileSync('python3', [path.join(ROOT, 'scripts/merge_pdfs.py'), out, label, cover, JSON.stringify(parts)]).toString().trim(),
  );
  optimize(out);
  manifest[part.pdf] = {
    pages,
    sizeMB: +(fs.statSync(out).size / 1048576).toFixed(1),
    updated: new Date().toISOString().slice(0, 10),
  };
  console.log(`   ✅ ${part.pdf}: ${pages} pages, ${manifest[part.pdf].sizeMB} MB`);
  fs.rmSync(tmp, {recursive: true, force: true});
}
await browser.close();

// complete guide = every part PDF in order
const available = PARTS.filter((p) => fs.existsSync(path.join(OUT_DIR, p.pdf)));
if (available.length) {
  // Too large to host on the site / in git: written to pdf-dist/ (git-ignored) for GitHub Releases
  const DIST_DIR = path.join(ROOT, 'pdf-dist');
  fs.mkdirSync(DIST_DIR, {recursive: true});
  fs.rmSync(path.join(OUT_DIR, 'ai-ds-mastery-complete.pdf'), {force: true});
  const out = path.join(DIST_DIR, 'ai-ds-mastery-complete.pdf');
  const list = available.map((p) => ({
    title: `${p.num === 15 ? 'Appendices' : `Part ${p.num}`} · ${p.title}`,
    file: path.join(OUT_DIR, p.pdf),
  }));
  const pages = Number(execFileSync('python3', [path.join(ROOT, 'scripts/merge_pdfs.py'), out, '--concat', JSON.stringify(list)]).toString().trim());
  optimize(out);
  manifest['ai-ds-mastery-complete.pdf'] = {
    pages,
    sizeMB: +(fs.statSync(out).size / 1048576).toFixed(1),
    updated: new Date().toISOString().slice(0, 10),
    parts: available.map((p) => p.num),
    hosted: false,
  };
  console.log(`📚 complete guide: ${pages} pages (${available.length} parts)`);
}
fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + '\n');
fs.rmSync(tmpCurriculum, {force: true});
console.log('manifest →', path.relative(ROOT, MANIFEST));
