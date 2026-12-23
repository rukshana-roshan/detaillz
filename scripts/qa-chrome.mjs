import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const ROOT = process.cwd();
const SHOT_DIR = process.env.SHOT_DIR || path.join(ROOT, 'docs', 'screenshots');
fs.mkdirSync(SHOT_DIR, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8'
};

// 1. Minimal static server inside same process
const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0].split('#')[0];
  if (urlPath.endsWith('/send.php')) {
    res.writeHead(501, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: false, message: 'PHP mail server not running in static preview.' }));
    return;
  }
  let filePath = path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath);
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, 'index.html');
  }
  if (!fs.existsSync(filePath)) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not found: ' + urlPath);
    return;
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;
const baseUrl = `http://127.0.0.1:${port}`;
console.log(`Static preview listening at ${baseUrl}`);

// 2. Launch headless Chrome with CDP
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const userData = path.join(process.env.TEMP || path.join(ROOT, 'tmp-chrome'), 'dtz-cdp-' + Date.now());
fs.mkdirSync(userData, { recursive: true });

const cdpPort = 9222 + Math.floor(Math.random() * 600);
const chrome = spawn(chromePath, [
  '--headless=new',
  `--remote-debugging-port=${cdpPort}`,
  `--user-data-dir=${userData}`,
  '--no-first-run',
  '--no-default-browser-check',
  '--disable-gpu',
  '--disable-background-networking',
  '--disable-dev-shm-usage',
  '--window-size=1440,900',
  'about:blank'
], { stdio: 'ignore' });

const waitForJson = async (url, tries = 40) => {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url);
      if (r.ok) return r.json();
    } catch {}
    await new Promise(r => setTimeout(r, 200));
  }
  throw new Error('Chrome CDP did not start in time');
};

const targets = await waitForJson(`http://127.0.0.1:${cdpPort}/json/list`);
const pageTarget = targets.find(t => t.type === 'page') || targets[0];
const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

let msgId = 0;
const pending = new Map();
const consoleErrors = [];
const failedRequests = [];

ws.onmessage = ev => {
  const data = JSON.parse(ev.data);
  if (data.id && pending.has(data.id)) {
    const { res, rej } = pending.get(data.id);
    pending.delete(data.id);
    if (data.error) rej(new Error(data.error.message));
    else res(data.result);
    return;
  }
  if (data.method === 'Runtime.exceptionThrown') {
    consoleErrors.push(data.params.exceptionDetails?.text || 'Runtime exception');
  }
  if (data.method === 'Log.entryAdded' && data.params.entry?.level === 'error') {
    const txt = data.params.entry.text || '';
    if (!txt.includes('send.php') && !txt.includes('501')) consoleErrors.push(txt);
  }
  if (data.method === 'Network.responseReceived') {
    const { status, url } = data.params.response;
    if (status >= 400 && !url.includes('send.php')) {
      failedRequests.push(`${status} ${url}`);
    }
  }
};

const send = (method, params = {}) => new Promise((res, rej) => {
  const id = ++msgId;
  pending.set(id, { res, rej });
  ws.send(JSON.stringify({ id, method, params }));
});

const evalJs = async expr => {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.text + ' in: ' + expr.slice(0, 80));
  return r.result?.value;
};

const setViewport = async (width, height, mobile = false) => {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: mobile ? 2 : 1, mobile });
};

const goto = async rel => {
  await send('Page.navigate', { url: `${baseUrl}/${rel}` });
  await new Promise(r => setTimeout(r, 900));
  await evalJs('new Promise(r => document.readyState === "complete" ? r() : addEventListener("load", r))');
  await new Promise(r => setTimeout(r, 500));
};

const shot = async (name, fullPage = false) => {
  const res = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: fullPage });
  fs.writeFileSync(path.join(SHOT_DIR, name), Buffer.from(res.data, 'base64'));
  console.log('SAVED:', name);
};

await send('Page.enable');
await send('Runtime.enable');
await send('Network.enable');
await send('Log.enable');

const checks = [];
const ok = (label, pass, detail = '') => {
  checks.push({ label, pass, detail });
  console.log(`${pass ? 'PASS' : 'FAIL'}: ${label}${detail ? ' — ' + detail : ''}`);
};

try {
  // ---- DESKTOP 1440x900 ----
  await setViewport(1440, 900, false);

  // 1. Homepage
  await goto('index.html');
  await shot('home-desktop-hero.png', false);

  // Verify hero human photo auto side carousel (clean, no overlay bar)
  const heroImgsOk = await evalJs(`[...document.querySelectorAll('#hero-carousel img')].every(i => i.complete && i.naturalWidth > 0)`);
  ok('Hero human photo carousel images loaded cleanly', heroImgsOk);
  const heroClean = await evalJs(`!document.querySelector('#hero-carousel figcaption') && !document.querySelector('.hero-gallery-controls')`);
  ok('Hero carousel captions and control bar removed', heroClean);

  // Verify removed items stay removed
  const removedGone = await evalJs(`!document.querySelector('.hero-sublink') && !document.querySelector('.eco-bar') && !document.querySelector('.hero-foot') && !document.querySelector('#promise-ticker')`);
  ok('Removed marked hero sublink, pills, hero footer & ticker', removedGone);

  // Test Mega-menu open & Escape
  await evalJs(`document.querySelector('[data-mega-trigger]').click()`);
  await new Promise(r => setTimeout(r, 200));
  const megaOpen = await evalJs(`!document.querySelector('#services-mega').hidden && document.querySelector('#services-mega').classList.contains('open')`);
  ok('Desktop Services mega-menu opens', megaOpen);
  await shot('home-desktop-megamenu.png', false);
  await evalJs(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))`);
  await new Promise(r => setTimeout(r, 150));
  const megaClosed = await evalJs(`document.querySelector('#services-mega').hidden`);
  ok('Desktop Services mega-menu closes on Escape', megaClosed);

  // Scroll captures on homepage (Pulse bands)
  await evalJs(`document.querySelector('.pulse-impact').scrollIntoView({ block: 'start' })`);
  await new Promise(r => setTimeout(r, 400));
  await shot('pulse-impact-brand.png', false);

  await evalJs(`document.querySelector('#pulse-case-switcher').scrollIntoView({ block: 'start' })`);
  await new Promise(r => setTimeout(r, 400));
  await evalJs(`document.querySelector('[data-case-id="lumen"]').click()`);
  await new Promise(r => setTimeout(r, 250));
  const pcTitle = await evalJs(`document.querySelector('#pc-title').textContent`);
  ok('Pulse case study switcher swaps to Lumen', pcTitle.toLowerCase().includes('lumen'), pcTitle);
  await shot('pulse-cases.png', false);

  await evalJs(`document.querySelector('#capabilities').scrollIntoView()`);
  await new Promise(r => setTimeout(r, 500));
  await evalJs(`document.querySelector('[data-cap-tab="artificial-intelligence"]').click()`);
  await new Promise(r => setTimeout(r, 350));
  const capActive = await evalJs(`document.querySelector('[data-cap-panel="artificial-intelligence"]').classList.contains('is-active')`);
  ok('Capabilities Spotlight tab switches to AI', capActive);
  await shot('home-v2-spotlight.png', false);

  await evalJs(`document.querySelector('#journey-interactive').scrollIntoView({ block: 'center' })`);
  await new Promise(r => setTimeout(r, 450));
  await evalJs(`document.querySelector('[data-stage-btn="3"]').click()`);
  await new Promise(r => setTimeout(r, 250));
  const jTitle = await evalJs(`document.querySelector('#journey-detail h3').textContent`);
  ok('Interactive Growth Journey switches to stage 03', jTitle.includes('Make it easy'), jTitle);
  await shot('home-v2-journey.png', false);

  const pfOrder = await evalJs(`document.querySelector('.hero').nextElementSibling.id === 'portfolio-carousel'`);
  ok('Portfolio carousel sits directly under hero section', pfOrder);

  await evalJs(`document.querySelector('#portfolio-carousel').scrollIntoView({ block: 'start' })`);
  await new Promise(r => setTimeout(r, 900));
  const pfTx1 = await evalJs(`document.querySelector('#pf-track').style.transform`);
  await new Promise(r => setTimeout(r, 700));
  const pfTx2 = await evalJs(`document.querySelector('#pf-track').style.transform`);
  ok('Portfolio carousel auto-scrolls horizontally', pfTx1 !== pfTx2, `${pfTx1} -> ${pfTx2}`);
  const pfImgsOk = await evalJs(`[...document.querySelectorAll('#pf-track img')].every(i => i.complete && i.naturalWidth > 0)`);
  ok('All portfolio carousel images loaded cleanly', pfImgsOk);
  await shot('home-v3-portfolio-carousel.png', false);
  const removedTopAndControls = await evalJs(`!document.querySelector('.hero-meta-strip') && !document.querySelector('.pf-controls')`);
  ok('Hero eyebrow strip and portfolio controls removed', removedTopAndControls);

  await evalJs(`document.querySelector('#services-overview').scrollIntoView()`);
  await new Promise(r => setTimeout(r, 400));
  await evalJs(`window.scrollBy(0, 1200)`);
  await new Promise(r => setTimeout(r, 400));
  await shot('home-desktop-services.png', false);

  // Homepage Pricing toggle
  await evalJs(`document.querySelector('[data-billing-toggle] [data-bill="year"]').click()`);
  const homeAmts = await evalJs(`[...document.querySelectorAll('.amt')].map(el => el.textContent).join(',')`);
  ok('Homepage pricing yearly 15% discount', homeAmts === '$425,$1,020,$2,125', homeAmts);

  // Scroll bottom for footer screenshot
  await evalJs(`window.scrollTo(0, document.body.scrollHeight)`);
  await new Promise(r => setTimeout(r, 400));
  await shot('home-desktop-footer.png', false);

  // 2. Services hub + Individual service page
  await goto('services.html');
  await evalJs(`window.scrollTo(0, 560)`);
  await new Promise(r => setTimeout(r, 350));
  await shot('services-hub-desktop.png', false);
  await goto('services/websites.html');
  await shot('service-websites-desktop.png', false);
  const svcH1 = await evalJs(`document.querySelector('h1').textContent`);
  ok('Individual service page loads', svcH1.toLowerCase().includes('website'), svcH1);
  await goto('services/automation.html');
  await shot('service-automation-desktop.png', false);

  // 3. Work page + filters
  await goto('work.html');
  await shot('work-desktop.png', false);
  await evalJs(`document.querySelector('.work').scrollIntoView({ block: 'start' })`);
  await new Promise(r => setTimeout(r, 350));
  await shot('work-desktop-grid.png', false);
  await evalJs(`document.querySelector('[data-filter-service="automation"]').click()`);
  const wCount = await evalJs(`document.querySelector('#work-count').textContent`);
  ok('Work filter updates count', wCount.includes('2 of 6'), wCount);
  await evalJs(`document.querySelector('[data-filter-industry="interiors"]').click()`);
  const wEmpty = await evalJs(`!document.querySelector('#work-empty').hidden`);
  ok('Work empty state shows when no match', wEmpty);
  await evalJs(`document.querySelector('#work-reset').click()`);
  const wReset = await evalJs(`document.querySelector('#work-count').textContent`);
  ok('Work reset restores all 6 projects', wReset.includes('all 6'), wReset);

  // 4. Detaillz Studio Demo
  await goto('studio.html');
  await evalJs(`document.querySelector('#demo-workspace').scrollIntoView()`);
  await new Promise(r => setTimeout(r, 400));
  await shot('studio-desktop-overview.png', false);
  await evalJs(`document.querySelector('[data-studio-tab="approvals"]').click()`);
  await evalJs(`document.querySelector('[data-approve="c1"]').click()`);
  const toastShown = await evalJs(`!!document.querySelector('.studio-toast')`);
  ok('Studio demo Approve triggers toast with Undo', toastShown);
  await evalJs(`document.querySelector('[data-studio-tab="leads"]').click()`);
  await evalJs(`const el = document.querySelector('#studio-lead-search'); el.value = 'Sara'; el.dispatchEvent(new Event('input', { bubbles: true }));`);
  const leadsMatch = await evalJs(`document.querySelectorAll('#studio-view tbody tr').length`);
  ok('Studio demo Leads search filters rows', leadsMatch === 1, String(leadsMatch));
  await evalJs(`document.querySelector('[data-studio-tab="whitelabel"]').click()`);
  await evalJs(`document.querySelector('[data-preset="Clinic"]').click()`);
  const brandTitle = await evalJs(`document.querySelector('#studio-brand-name').textContent`);
  ok('Studio demo White-label preset updates workspace', brandTitle.includes('Clinic'), brandTitle);
  await shot('studio-desktop-whitelabel.png', false);

  // 5. Pricing page
  await goto('pricing.html');
  await evalJs(`document.querySelector('[data-billing-toggle] [data-bill="year"]').click()`);
  const pAmts = await evalJs(`[...document.querySelectorAll('.amt')].map(el => el.textContent).join(',')`);
  ok('Pricing page yearly 15% discount', pAmts === '$425,$1,020,$2,125', pAmts);
  await shot('pricing-desktop.png', false);
  await evalJs(`document.querySelector('#packages').scrollIntoView({ block: 'start' })`);
  await new Promise(r => setTimeout(r, 400));
  await shot('pricing-desktop-packages.png', false);

  // 6. Project Configurator (all 6 steps!)
  await goto('build.html');
  await evalJs(`document.querySelector('[data-clear-draft]')?.click()`);
  await evalJs(`document.querySelector('input[name="cfg-goal"][value="launch"]').click()`);
  await evalJs(`document.querySelector('[data-next]').click()`);
  await evalJs(`document.querySelector('input[name="cfg-svc"][value="websites"]').click()`);
  await evalJs(`document.querySelector('input[name="cfg-svc"][value="seo"]').click()`);
  const sumText = await evalJs(`document.querySelector('.cfg-total-box strong').textContent`);
  ok('Configurator calculates published sum ($2,300)', sumText.includes('$2,300'), sumText);
  await shot('build-desktop-step2.png', false);
  await evalJs(`document.querySelector('[data-next]').click()`);
  const hasWebQs = await evalJs(`!!document.querySelector('[data-d="webPages"]')`);
  ok('Configurator shows dynamic Website fields in Step 3', hasWebQs);
  await evalJs(`document.querySelector('[data-next]').click()`);
  await evalJs(`document.querySelector('input[name="cfg-budget"][value="$2,500 – $5,000"]').click()`);
  await evalJs(`document.querySelector('input[name="cfg-timeline"][value="Within 1–2 months"]').click()`);
  await evalJs(`document.querySelector('[data-next]').click()`);
  await evalJs(`document.querySelector('[data-next]').click()`);
  // Try empty submit validation
  await evalJs(`document.querySelector('#cfg-submit-form').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }))`);
  const cfgErr = await evalJs(`document.querySelector('#cfg-err').textContent`);
  ok('Configurator rejects empty contact submit', cfgErr.length > 0, cfgErr);
  // Submit valid details -> must truthfully show non-sent fallback (501 from static preview)
  await evalJs(`document.querySelector('#cfg-name').value = 'Test Owner'; document.querySelector('#cfg-email').value = 'owner@example.com'; document.querySelector('#cfg-submit-form').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));`);
  await new Promise(r => setTimeout(r, 600));
  const honestFallback = await evalJs(`document.querySelector('[data-cfg-sent]').hidden && !document.querySelector('[data-cfg-unsent]').hidden`);
  ok('Configurator truthfully shows unsent fallback when PHP unavailable', honestFallback);

  // 7. Blog & Article
  await goto('blog.html');
  await evalJs(`document.querySelector('[data-blog-filter="SEO"]').click()`);
  const bCount = await evalJs(`document.querySelector('#blog-count').textContent`);
  ok('Blog category filter works', bCount.includes('1 article'), bCount);
  await goto('website-cost.html');
  await evalJs(`window.scrollTo(0, 500)`);
  await new Promise(r => setTimeout(r, 200));
  const readBarW = await evalJs(`document.querySelector('#read-progress').style.width`);
  ok('Article reading progress bar updates', parseFloat(readBarW) > 0, readBarW);

  // 8. Contact quick form
  await goto('contact.html#need-branding');
  const prechecked = await evalJs(`document.querySelector('#need-branding').checked`);
  ok('Contact hash preselection works', prechecked);
  await shot('contact-desktop.png', false);

  // ---- RESPONSIVE OVERFLOW MATRIX (8 breakpoints on homepage!) ----
  const widths = [320, 375, 390, 430, 768, 1024, 1440, 1920];
  for (const w of widths) {
    await setViewport(w, 844, w <= 640);
    await goto('index.html');
    const ov = await evalJs(`document.documentElement.scrollWidth > window.innerWidth`);
    const sw = await evalJs(`document.documentElement.scrollWidth`);
    ok(`No horizontal overflow index.html @ ${w}px`, !ov, `scrollWidth=${sw} inner=${w}`);
  }

  // ---- MOBILE 390x844 SCREENSHOTS & DRAWER CHECK ----
  await setViewport(390, 844, true);
  await goto('index.html');
  await shot('home-mobile.png', false);
  await evalJs(`document.querySelector('.menu').click()`);
  await new Promise(r => setTimeout(r, 250));
  const drawerOpen = await evalJs(`document.querySelector('#mobile-drawer').classList.contains('open')`);
  ok('Mobile drawer opens cleanly at 390px', drawerOpen);
  await shot('mobile-drawer.png', false);
  await evalJs(`document.querySelector('.drawer-acc-btn').click()`);
  const subOpen = await evalJs(`!document.querySelector('#drawer-services-sub').hidden`);
  ok('Mobile drawer Services accordion expands', subOpen);

  for (const p of ['studio.html', 'pricing.html', 'build.html', 'work.html', 'contact.html']) {
    await goto(p);
    const ov = await evalJs(`document.documentElement.scrollWidth > window.innerWidth + 1`);
    ok(`No horizontal overflow ${p} @ 390px`, !ov);
    if (p === 'studio.html') await shot('studio-mobile.png', false);
    if (p === 'build.html') await shot('build-mobile.png', false);
  }

  ok('Zero console errors', consoleErrors.length === 0, consoleErrors.join(' | '));
  ok('Zero failed network requests (excl. expected static send.php 501)', failedRequests.length === 0, failedRequests.join(' | '));

  const passed = checks.filter(c => c.pass).length;
  const failed = checks.filter(c => !c.pass).length;
  console.log(`\nQA SUMMARY: ${passed} passed, ${failed} failed.`);
  if (failed > 0) process.exitCode = 1;
} finally {
  ws.close();
  chrome.kill();
  server.close();
  try { fs.rmSync(userData, { recursive: true, force: true }); } catch {}
}
