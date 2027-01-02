// Several campaigns and the backup file, on the real Duo layouts. TITLE=1 node tools/camps.js  Pictures: /tmp/camps-*.png
process.env.TITLE = '1'; process.env.ANY = '1'; const fs = require('fs');
const S = { open: [951, 669, { right: 84, bottom: 34 }], closed: [461, 678, { top: 82, bottom: 34 }], closedside: [678, 461, { right: 82, bottom: 21 }], upright: [669, 951, { top: 82, bottom: 34 }] };
require('./shot')(async open => {
  const start = async (n, seedSave) => { const [w, h, i] = S[n], p = await open(w, h), cdp = await p.context().newCDPSession(p); await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 0, left: 0, right: 0, bottom: 0, ...i } });
    const ev = (f, a) => p.evaluate(f, a), W = ms => p.waitForTimeout(ms), ok = (t, v, x = '') => console.log(v ? 'ok  ' : 'FAIL', n, t, v ? '' : JSON.stringify(x)), q = async a => { await p.locator(`[data-a="${a}"]:visible`).first().click({ timeout: 4000 }); await W(350); }, pic = x => p.screenshot({ path: `/tmp/camps-${n}-${x}.png` });
    const again = async () => { await p.reload({ waitUntil: 'domcontentloaded' }); await W(900); };
    if (seedSave) { await ev(() => { G.fresh('JAP', 4, { w: 1936 }); for (let i = 0; i < 400; i++) { G.day(); G.S.q = []; } const t = JSON.stringify(G.S); G.fresh = 0; localStorage.setItem('duo1936-1', t); }); await again(); }
    return { p, ev, W, ok, q, pic, again }; };
  const T = process.argv[2] ? [process.argv[2]] : Object.keys(S);
  for (const n of T) { const t = await start(n, 1), { p, ev, W, ok, q, pic, again } = t;
    const raw = await ev(() => localStorage.getItem('duo1936-1')); ok('old save has no number', !/"cid"/.test(raw)); await pic('title');
    const cut = await ev(() => [...document.querySelectorAll('#title .acts button,#title h1')].filter(e => { const r = e.getBoundingClientRect(); return r.top < 0 || r.bottom > innerHeight; }).length); ok('title fits', !cut, cut);
    await q('cont'); ok('old save opens', await ev(() => G.S.me == 'JAP')); const before = await ev(() => { G.S.q = []; const s = { ...G.S }; return JSON.stringify([s.n, s.r, s.day]); });
    // a new game keeps it
    await q('tab:home'); await q('menu'); await pic('menu'); await q('new'); await q('ngyear:-336'); await q('begin'); await W(500);
    ok('new game runs', await ev(() => G.S.cast.w == -336)); ok('old one waits', await ev(() => CP.list().length == 1), await ev(() => CP.list().length)); ok('not on the shelf as unfinished', await ev(() => !HB.shelf().length));
    await ev(() => { globalThis.TU && TU.stop(); for (let i = 0; i < 60; i++) G.day(); G.S.q = []; G.S.tp = 900; });
    await ev(() => CP.open()); await W(300); await pic('two'); const wide = await ev(() => { const c = document.getElementById('camps'); return [c.scrollWidth, c.clientWidth]; }); ok('nothing sticks out', wide[0] <= wide[1], wide);
    const spill = await ev(() => [...document.querySelectorAll('#camps button')].filter(b => { const r = document.createRange(); r.selectNodeContents(b); return r.getBoundingClientRect().width > b.getBoundingClientRect().width; }).map(b => b.textContent)); ok('words fit their buttons', !spill.length, spill);
    const id = await ev(() => CP.list()[0].id); await q('cp:play:' + id); ok('Japan is back, unchanged', await ev(() => JSON.stringify([G.S.n, G.S.r, G.S.day])) == before); ok('the other waits', await ev(() => CP.list().length == 1 && CP.list()[0].from == -336));
    if (n != 'open') { await p.context().close(); continue; }
    await again(); ok('title continues Japan', await ev(() => /Continue/.test(document.getElementById('title').textContent) && CP.active().me == 'JAP'));
    // backup, by download
    await q('cp:open'); const dl = p.waitForEvent('download'); await q('cp:save'); const f = await (await dl).path(); fs.copyFileSync(f, '/tmp/backup.json'); const B = JSON.parse(fs.readFileSync('/tmp/backup.json', 'utf8')); ok('backup holds both', B.camps.length == 2 && B.camps[0].s.me == 'JAP', B.camps.length); await pic('saved');
    const bring = async (pp, file) => { const fc = pp.waitForEvent('filechooser'); await pp.locator('[data-a="cp:pick"]:visible').click(); await (await fc).setFiles(file); await pp.waitForTimeout(900); return pp.evaluate(() => document.querySelector('#camps [role=status]').textContent); };
    let say = await bring(p, '/tmp/backup.json'); ok('same backup adds nothing', /were already here/.test(say) && await ev(() => CP.list().length == 1), say);
    for (const [nm, txt] of [['words', 'hello'], ['other', '{"a":1}'], ['half', fs.readFileSync(f, 'utf8').slice(0, 9000)]]) { fs.writeFileSync('/tmp/bad.json', txt); say = await bring(p, '/tmp/bad.json'); ok('refuses ' + nm, /not a Duo Supremacy backup/.test(say), say); }
    const evil = JSON.parse(JSON.stringify(B)); evil.camps[0].s.cast = { ...evil.camps[0].s.cast, nm: '<img src=x onerror=alert(1)>' }; evil.camps[1].s.n = {}; fs.writeFileSync('/tmp/bad.json', JSON.stringify(evil)); say = await bring(p, '/tmp/bad.json'); ok('refuses spoiled games', /2 campaigns in the file could not be read/.test(say) && await ev(() => CP.list().length == 1), say);
    // remove asks first
    const r = await ev(() => CP.list()[0].id); await q('cp:del:' + r); ok('asks first', await ev(() => CP.list().length == 1)); await pic('sure'); await q('cp:del2:' + r); ok('removed', await ev(() => !CP.list().length)); say = await bring(p, '/tmp/backup.json'); ok('comes back from the file', /1 campaign brought back/.test(say) && await ev(() => CP.list().length == 1), say);
    // play on, then an older backup: a copy, the newer game stays
    await q('cp:cont'); await ev(() => { for (let i = 0; i < 40; i++) G.day(); G.S.q = []; }); const d = await ev(() => G.S.day); await ev(() => CP.open()); say = await bring(p, '/tmp/backup.json'); ok('older backup becomes a copy', await ev(() => CP.list().length == 2 && CP.list().some(m => m.back)) && await ev(() => G.S.day) == d, say); say = await bring(p, '/tmp/backup.json'); ok('only once', await ev(() => CP.list().length == 2), say);
    // save and restore right away in a running game, as J did: nothing is added. After an order on the same day it is another game
    const quick = async () => { const d2 = p.waitForEvent('download'); await q('cp:save'); fs.copyFileSync(await (await d2).path(), '/tmp/quick.json'); }; await q('cp:cont'); await W(300); await ev(() => CP.open()); await quick(); await W(1200); say = await bring(p, '/tmp/quick.json'); ok('a running game is recognised', /were already here/.test(say) && !/brought/.test(say) && await ev(() => CP.list().length == 2), say);
    await ev(() => { const c = G.regs('JAP')[0]; G.S.r[c].st.JAP[0] += 1; }); say = await bring(p, '/tmp/quick.json'); ok('a changed day is kept as a copy', /1 campaign brought back/.test(say), say); await ev(() => localStorage.removeItem('duo-camp-' + CP.list().sort((a, b) => b.day - a.day)[0].id));
    // full phone: nothing lost
    await ev(() => { let x = 2e6; while (x > 1e3) { try { localStorage.setItem('big' + x + Math.random(), 'x'.repeat(x)); } catch { x /= 2; } } }); await q('cp:new'); await q('begin'); await W(400); ok('full phone refuses a new game', await ev(() => !document.getElementById('camps').hidden && /no room|could not be saved/.test(document.getElementById('camps').textContent) && CP.active().me == 'JAP' && CP.list().length == 2)); await pic('full');
    await ev(() => { for (const k of Object.keys(localStorage)) if (k.startsWith('big')) localStorage.removeItem(k); });
    // a new phone
    const u = await start('closed', 0); await u.q('cp:open'); say = await bring(u.p, '/tmp/backup.json'); u.ok('new phone gets both', /2 campaigns brought back/.test(say) && await u.ev(() => CP.active().me == 'JAP' && CP.list().length == 1), say); await u.pic('newphone'); await u.q('cp:close'); u.ok('title offers Continue', await u.ev(() => /Continue/.test(document.getElementById('title').textContent))); await u.q('cont'); u.ok('it plays', await u.ev(() => G.S.me == 'JAP'));
    // the phone's own sharing sheet
    await u.ev(() => { navigator.canShare = () => true; navigator.share = async o => { window.sent = o.files[0].name + o.files[0].size; }; CP.open(); }); await u.q('cp:save'); u.ok('shares a file', await u.ev(() => /^Duo Supremacy 20.*json\d+$/.test(window.sent)), await u.ev(() => window.sent));
    await u.ev(() => { G.S.ch = { id: 'x' }; }); u.ok('a challenge is left alone', await u.ev(() => { const k = localStorage.getItem('duo1936-1'); CP.park(); return localStorage.getItem('duo1936-1') == k; }));
    await u.p.context().close(); await p.context().close(); }
});
