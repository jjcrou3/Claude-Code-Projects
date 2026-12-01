/*
 * Browser smoke test for the dashboard and the compiled web-part code.
 * Needs: Playwright (`npm i -D playwright` or a global install) and a prior `cd spfx && npm run build`.
 * Run from the repo root:  node tests/smoke.js
 * SharePoint mode is tested against a MOCK of the SharePoint REST API, not a real tenant.
 */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');

const ROOTDIR = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.map': 'application/json' };
let failures = 0;
const check = (ok, msg) => { console.log((ok ? '  PASS ' : '  FAIL ') + msg); if (!ok) failures++; };
const ymd = x => x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');

const server = http.createServer((req, res) => {
  const p = path.join(ROOTDIR, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(ROOTDIR) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});

async function commandFlow(page, inRoot) {
  const q = s => inRoot ? page.locator('#host').locator(s) : page.locator(s);   // locators pierce shadow DOM
  const run = async t => { await q('#cmd').fill(t); await q('#cmd').press('Enter'); await page.waitForTimeout(150); };
  const toast = () => q('#toast').innerText();
  const bin = p => q(`.bin[data-p="${p}"]`);

  check(await q('.bin').count() === 4, 'four priority bins');
  check(await q('.card').count() === 7, '7 active, not-done cards shown (demo seed)');

  await run('+ call board chair @legal !1 fri');
  check((await bin('Critical').innerText()).includes('Call board chair'), '"+ call board chair @legal !1 fri" lands in Critical');
  check((await toast()).includes('due '), 'add toast shows due date');

  await run('board deck 80%');
  check((await toast()).includes('Review Q4 board deck → 80%'), '"board deck 80%" updates progress');

  await run('x vendor contract');
  check((await toast()).startsWith('Completed: Approve vendor contract'), '"x vendor contract" completes task');
  check(!(await q('#board').innerText()).includes('Approve vendor contract'), 'completed task hidden by default');

  await run('- all-hands');
  check((await toast()).includes('Dismissed'), '"- all-hands" dismisses');
  await q('#toast button').click(); await page.waitForTimeout(100);
  check((await bin('Low').innerText()).includes('all-hands'), 'Undo restores dismissed task');

  await run('r newsletter');
  check((await toast()).startsWith('Restored: Newsletter'), '"r newsletter" restores');

  await run('budget !hi -> mon');
  check((await bin('High').innerText()).includes('Budget review'), '"budget !hi -> mon" moves to High');

  await run('nonexistent thing 50%');
  check((await toast()).startsWith('No task matches'), 'unknown task reports no match');

  // search box keeps focus while typing
  await q('#q').click(); await page.keyboard.type('audit');
  check(await q('.card').count() === 1, 'search filters to one card');
  const focused = await page.evaluate(() => { const h = document.getElementById('host'); const r = h ? h.shadowRoot : document; return (r.activeElement || {}).id; });
  check(focused === 'q', 'search box keeps focus after re-render');
}

(async () => {
  await new Promise(r => server.listen(8765, r));
  const browser = await chromium.launch();
  const base = 'http://localhost:8765';

  for (const [name, url, inRoot] of [['Standalone dashboard (demo)', '/dashboard/index.html', false],
                                     ['Compiled web part in Shadow DOM (demo)', '/tests/webpart-host.html', true]]) {
    console.log(name);
    const page = await browser.newPage({ viewport: { width: 1500, height: 1000 } });
    const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => m.type() === 'error' && !/404|Failed to load resource/.test(m.text()) && errors.push(m.text()));
    await page.goto(base + url); await page.waitForTimeout(400);
    await commandFlow(page, inRoot);
    if (inRoot) {
      await page.evaluate(() => window.__unmount());
      check(true, 'unmount() runs without error');
    }
    check(errors.length === 0, 'no console errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
    await page.screenshot({ path: path.join(__dirname, `screenshot-${inRoot ? 'webpart' : 'standalone'}.png`) });
    await page.close();
  }

  console.log('Web part in SharePoint mode (mocked REST API)');
  const page = await browser.newPage({ viewport: { width: 1500, height: 1000 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  const now = new Date(), at = (h, m, dayOffset = 0) => { const x = new Date(now); x.setDate(x.getDate() + dayOffset); x.setHours(h, m, 0, 0); return x.toISOString(); };
  const tasks = [
    { Id: 11, Title: 'Sign reinsurance treaty', Source: 'Email', Status: 'Open', Priority: 'High', Progress: 0, DueDate: at(0, 0, 2), Owner: 'Legal', TaskLink: { Url: 'https://outlook.office.com/mail/' }, Dismissed: false },
    { Id: 12, Title: 'Evil <img src=x onerror=alert(1)>', Source: 'Teams<b>', Status: 'Open', Priority: 'Low', Progress: 10, DueDate: null, Owner: '', TaskLink: { Url: 'javascript:alert(1)' }, Dismissed: false }];
  const meetings = [
    { Id: 1, Title: 'Today sync', Start: at(9, 0), End: at(9, 30), Prep: 50, MeetingLink: { Url: 'https://outlook.office.com/calendar/' } },
    { Id: 2, Title: 'Yesterday call', Start: at(9, 0, -1), End: at(10, 0, -1), Prep: 0, MeetingLink: null }];
  const reqs = [];
  await page.route('**/sp/_api/**', async route => {
    const r = route.request(), u = decodeURIComponent(r.url());
    reqs.push({ method: r.method(), url: u, headers: r.headers(), body: r.postData() });
    if (u.endsWith('/_api/contextinfo')) return route.fulfill({ json: { FormDigestValue: 'DIGEST-123' } });
    if (u.includes("getbytitle('ExecMeetings')")) return route.fulfill({ json: { value: meetings } });
    if (r.method() === 'GET') return route.fulfill({ json: { value: tasks } });
    if (r.headers()['x-http-method'] === 'MERGE') return route.fulfill({ status: 204, body: '' });
    return route.fulfill({ json: { Id: 99 } });
  });
  await page.goto(base + '/tests/webpart-host.html?mode=sharepoint&site=' + encodeURIComponent(base + '/sp'));
  await page.waitForTimeout(500);
  const q = s => page.locator('#host').locator(s);
  check((await q('#board').innerText()).includes('Sign reinsurance treaty'), 'tasks loaded from list');
  check((await q('#sync').innerText()).includes('Live'), 'status shows Live');
  check((await q('#meetings').innerText()).includes('Today sync') && !(await q('#meetings').innerText()).includes('Yesterday call'), "only today's meetings shown");
  const mReq = reqs.find(x => x.url.includes("getbytitle('ExecMeetings')"));
  check(/\$filter=Start ge datetime'\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ'/.test(mReq.url), 'meetings query filtered by date: ' + mReq.url.split('?')[1].slice(0, 70));
  check(await page.evaluate(() => !document.getElementById('host').shadowRoot.querySelector('#board img')), 'HTML in titles is escaped');
  check(await q('.card a[href^="javascript"]').count() === 0, 'javascript: links are not rendered');
  check(await q('#toolbar b').count() === 0, 'source names are escaped');

  await q('#cmd').fill('+ call board chair @legal !1 fri'); await q('#cmd').press('Enter'); await page.waitForTimeout(300);
  const create = reqs.find(x => x.method === 'POST' && x.url.endsWith("getbytitle('ExecTasks')/items"));
  const cb = create && JSON.parse(create.body);
  check(!!create && create.headers['x-requestdigest'] === 'DIGEST-123', 'create sends request digest');
  check(cb && cb.Title === 'Call board chair' && cb.Priority === 'Critical' && cb.Owner === 'legal' && cb.Source === 'Manual' && /T12:00:00Z$/.test(cb.DueDate), 'create body: ' + (create && create.body));

  await q('#cmd').fill('treaty 50%'); await q('#cmd').press('Enter'); await page.waitForTimeout(300);
  const merge = reqs.find(x => x.headers['x-http-method'] === 'MERGE');
  check(!!merge && merge.url.includes('/items(11)') && merge.headers['if-match'] === '*', 'update uses MERGE on items(11)');
  check(merge && JSON.stringify(JSON.parse(merge.body)) === '{"Progress":50,"Status":"In Progress"}', 'update body: ' + (merge && merge.body));
  check(reqs.filter(x => x.url.endsWith('/_api/contextinfo')).length === 1, 'digest is cached between writes');
  await page.screenshot({ path: path.join(__dirname, 'screenshot-sharepoint-mock.png') });
  check(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.join(' | ') : ''));

  await browser.close(); server.close();
  console.log(failures ? `\n${failures} check(s) FAILED` : '\nAll checks passed');
  process.exit(failures ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
