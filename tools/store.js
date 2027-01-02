// Pictures for the App Store, from the packed App Store version. node tools/pack.js game --release, then: node tools/store.js <folder> [1 = small test pictures]
const { chromium } = require('playwright-core'), fs = require('fs'), p = require('path'), http = require('http'), web = p.join(__dirname, '../web'), out = process.argv[2], small = process.argv[3] == 1;
// name: width, height (points, 3 pixels each), edges the phone covers
const S = { 'duo-inside': [951, 669, { right: 84, bottom: 34 }], 'duo-outside': [466, 678, { top: 82, bottom: 34 }], 'iphone': [402, 874, { top: 62, bottom: 34 }] };
const T = { html: 'text/html', js: 'text/javascript', png: 'image/png', webmanifest: 'application/manifest+json' };
const srv = http.createServer((q, a) => fs.readFile(p.join(web, q.url.split('?')[0].replace(/\/$/, '/index.html')), (e, b) => { a.writeHead(e ? 404 : 200, { 'content-type': T[q.url.split('?')[0].split('.').pop()] || 'text/html' }); a.end(b || ''); }));
// Each scene: [name, year to start, nation, what to do]
const quiet = ev => ev(() => { G.S.q = []; UI.v = null; });
const days = (ev, n) => ev(n => { for (let i = 0; i < n; i++) { G.day(); G.S.q = []; } UI.v = null; }, n);
// A battle two days in, with the camera and the battle card on it
const battle = (ev, a, b, from, at, zoom) => ev(([a, b, from, at, zoom]) => { const s = G.S; UI.v = null; G.declare(a, b); s.r[from].st[a] = [3, 1, 1, 0]; s.r[at].c = b; s.r[at].st = { [b]: [4, 1, 1, 0] }; s.bat[at] = { d: s.day, att: [{ n: a, u: [6, 2, 2, 0], from, sea: false }], xa: 0, xd: 0, a0: 0, d0: 0 }; G.day(); G.day(); s.q = []; UI.v = null; MV.goTo(at, zoom); if (s.bat[at]) MV.onBat(at); MV.dirty = true; return Object.keys(s.bat); }, [a, b, from, at, zoom]);
const SCENES = [
  ['1-ancient-map', -336, 'RMA', async (pg, ev) => { await days(ev, 20); }],
  ['2-pick-a-start', -336, 'MCD', null],
  ['3-battle', -336, 'RMA', async (pg, ev) => { console.log('battles', await battle(ev, 'RMA', 'GLS', 'ROM', 'MIL', 3)); }],
  ['4-nation', 1936, 'JAP', async (pg, ev, tap) => { await days(ev, 20); await tap('tab:home'); }],
  ['5-technology', 2040, 'USA', async (pg, ev, tap) => { await quiet(ev); await tap('tab:lab'); }],
  ['6-politics', 1950, 'FRA', async (pg, ev, tap) => { await quiet(ev); await tap('tab:politics'); }]];
srv.listen(0, async () => { const b = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
  await Promise.all(Object.entries(S).map(async ([n, [w, h, i]]) => { for (const [name, year, who, go] of SCENES) { if (process.env.ONLY && !name.startsWith(process.env.ONLY)) continue;
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: small ? 1 : 3, hasTouch: true, isMobile: true, serviceWorkers: 'block' }); await c.addInitScript(() => { (localStorage.setItem('duo-title', 'off'), localStorage.setItem('duo-tales', 'off')); localStorage.setItem('duo-news', '999'); localStorage.setItem('duo-guide', 'done'); });
    const pg = await c.newPage(), ev = (f, a) => pg.evaluate(f, a), tap = async a => { if (!await ev(a => { const e = document.querySelector(`[data-a="${a}"]`); e && e.click(); return !!e; }, a)) console.log(n, name, 'no button', a); await pg.waitForTimeout(250); };
    pg.on('pageerror', e => console.log(n, name, 'ERROR', e.message)); const cdp = await c.newCDPSession(pg); await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 0, left: 0, right: 0, bottom: 0, ...i } });
    await pg.goto(`http://localhost:${srv.address().port}/`); await pg.waitForTimeout(700); await tap('ngyear:' + year); await tap('choose:' + who); if (go) { await tap('begin'); await pg.waitForTimeout(500); await go(pg, ev, tap); } await pg.waitForTimeout(+process.env.WAIT || 900);
    await pg.screenshot({ path: p.join(out, `${n}-${name}.${small ? 'jpg' : 'png'}`), ...(small ? { type: 'jpeg', quality: 70 } : {}) }); await c.close(); } })); await b.close(); srv.close(); });
