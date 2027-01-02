// Turns the game folder into the home screen version (web/) and the iPhone app's pages (www/).
// node tools/pack.js [game folder] [--release]     --release takes out the testing tools.
// Run it again whenever the game changes. Nothing in the game folder is touched.
const fs = require('fs'), p = require('path'), crypto = require('crypto'), root = p.join(__dirname, '..');
const args = process.argv.slice(2), release = args.includes('--release'), game = args.find(a => !a.startsWith('--')) || process.env.GAME || p.join(root, '../playtest-1/game');
const cfg = JSON.parse(fs.readFileSync(p.join(root, 'capacitor.config.json'), 'utf8')), NAME = cfg.appName;
const read = f => fs.readFileSync(p.join(game, f), 'utf8'), stop = m => { console.error('STOPPED: ' + m); process.exit(1); };
// Folders whose files stay on their own and are fetched when they are needed. On the phone they are kept for offline, in this order.
const LATER = ['art', 'music']; // Pictures first, then music, then extra sounds, then voices.
// Which years a piece of art or music belongs to: [from, to]. Phones let go of ages that were played and then left alone (sw.js). A piece that isn't listed here always stays, so a missing line costs room and nothing else.
const YEARS = { oldart: [-9999, 1936], spoldart: [-9999, 1936], facea: [-9999, 1800], realmid: [1936, 1990], realart: [1980, 2035], realfut: [2030, 9999], real1: [-9999, 500], real2: [500, 1450], real3: [1450, 1800], real4: [1800, 1936], oldbuild: [-9999, 1936], face1: [1800, 1960], face2: [1960, 9999],
  old1a: [-9999, 500], oldw1: [-9999, 500], old1b: [-9999, 1800], tensea: [-9999, 1800], lossa: [-9999, 1800], old2a: [500, 1800], oldw2: [500, 1450], old3a: [1450, 1936], oldw3: [1450, 1800], old4a: [1800, 1936], calm0a: [1800, 1990], calm0b: [1800, 1990], war0: [1800, 1990], calm1a: [1936, 2030], calm1b: [1936, 2030], war1: [1936, 2030], calm2a: [1980, 2065], calm2b: [1980, 2065], war2: [1980, 2065], calm3a: [2000, 9999], calm3b: [2000, 9999], war3: [2000, 9999], calm4a: [2030, 9999], calm4b: [2030, 9999], war4: [2030, 9999] }, STARTS = [-336, 1936, 1950, 2000, 2040];
// Painted scenes carry their age in the name: filma1, filmw1, filmn1, filmf1. Games from 2040 still borrow some of the n ones.
const FILMS = { a: [-9999, 500], w: [1914, 1990], n: [1990, 9999], f: [2030, 9999] }, years = f => { const n = f.replace(/^.*\/|\.js$/g, ''), m = /^film([a-z])\d+$/.exec(n); return YEARS[n] || m && FILMS[m[1]]; };
const RANK = f => /^art\/(vox|say)_/.test(f) ? 3 : /^art\/(placesfx|themefx)\./.test(f) ? 2 : f.startsWith('music/') ? 1 : f == 'art/satart.js' ? .9 : /^art\/film/.test(f) ? .8 : /^art\/(modelart|troopart|spart|oldart|spoldart)\./.test(f) ? .7 : 0; // satart: only for the satellite map. The five before it: only for the drawn look of units.
let h = read('index.html'); const h0 = h;

// 1. Fonts go inside the file, so nothing is fetched from the internet.
const font = (dir, file, fam, w) => `@font-face{font-family:'${fam}';font-weight:${w};font-display:block;src:url(data:font/woff2;base64,${fs.readFileSync(p.join(root, 'node_modules/@fontsource', dir, 'files', file)).toString('base64')}) format('woff2')}`;
const fonts = [400, 500, 600].map(w => font('barlow', `barlow-latin-${w}-normal.woff2`, 'Barlow', w)).concat([600, 700].map(w => font('barlow-condensed', `barlow-condensed-latin-${w}-normal.woff2`, 'Barlow Condensed', w))).join('');
h = h.replace(/<link[^>]+fonts\.g[^>]+>\s*/g, '').replace(/<meta name="claude:[^>]*>\s*/g, '').replace(/<link rel="icon"[^>]*>\s*/g, '').replace(/<meta name="(apple-mobile-web-app[^"]*|theme-color)"[^>]*>\s*/g, '').replace(/<title>[^<]*<\/title>/, `<title>${NAME}</title>`);

// 2. Testing tools out, for the App Store.
const js = f => { let s = read(f); if (release && f == 'oddart.js') { const a = s.length; s = s.replace(/<div class="card"><h3>Try one now<\/h3>[\s\S]*?<\/div><\/div>(?=`)/, ''); if (s.length == a) stop('could not take out "Try one now". Look at V.odds in oddart.js.'); } return s.replace(/<\/script/gi, '<\\/script'); };

// 3. Everything into one file.
h = h.replace('<link rel="stylesheet" href="style.css">', () => '<style>' + fonts + read('style.css') + '</style>');
h = h.replace(/<script src="([\w./-]+\.js)"(?: async| defer)?><\/script>/g, (_, f) => '<script>' + js(f) + '</script>');
if (/<script src=|<link rel="stylesheet"/.test(h)) stop('a file in index.html was not packed in.');
if (release && /Try one now/.test(h)) stop('testing tools are still in.');
const shim = require('esbuild').buildSync({ entryPoints: [p.join(__dirname, 'shim.js')], bundle: true, minify: true, format: 'iife', target: 'safari16', write: false, define: { VERSION: '"@VERSION@"' } }).outputFiles[0].text;
h = h.replace('</head>', () => '<style>.whole,.whole body{height:100vh;height:100lvh}#fresh{position:fixed;z-index:20;left:50%;transform:translateX(-50%);top:calc(14px + var(--t));background:#f0b85a;color:#1c1405;box-shadow:0 4px 18px #000a}#floor{position:absolute;top:0;left:0;width:1px;height:100vh;height:100lvh;visibility:hidden;pointer-events:none}</style><script>' + shim.replace(/<\/script/gi, '<\\/script') + '</script>\n</head>');
const outside = [...new Set((h.match(/src="https?:\/\/[^"]+"|<link[^>]+href="https?:\/\/[^"]+"|@import[^;]+|url\(https?:[^)]+\)/g) || []))]; if (outside.length) stop('the game would need the internet for: ' + outside.join(', '));

const loose = fs.readdirSync(game).filter(f => f != 'index.html' && f != 'style.css' && !LATER.includes(f) && !h0.includes(`src="${f}"`)); if (loose.length) stop('these game files are not packed in: ' + loose.join(', ') + '. Put sounds or pictures inside a .js file as data, or teach pack.js about them.');

// 4. Write both versions.
const out = d => { const o = p.join(root, d); fs.rmSync(o, { recursive: true, force: true }); fs.mkdirSync(o, { recursive: true }); return (f, x) => fs.writeFileSync(p.join(o, f), x); }, art = f => fs.readFileSync(p.join(root, 'art', f));
const later = LATER.flatMap(d => fs.existsSync(p.join(game, d)) ? fs.readdirSync(p.join(game, d)).sort().map(f => d + '/' + f) : []).sort((a, b) => RANK(a) - RANK(b)); if (later.some(f => !/^\w+\/[\w-]+\.js$/.test(f))) stop('art/ and music/ may only hold .js files with plain names.');
const addLater = d => { for (const f of later) { fs.mkdirSync(p.dirname(p.join(root, d, f)), { recursive: true }); fs.copyFileSync(p.join(game, f), p.join(root, d, f)); } };
const sha = x => crypto.createHash('sha256').update(x).digest('hex').slice(0, 12);
out('www')('index.html', h.replaceAll('@VERSION@', sha(h))); addLater('www');
const web = out('web'), head = `<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n<meta name="apple-mobile-web-app-title" content="${NAME}">\n<meta name="theme-color" content="#13242c">\n<meta name="robots" content="noindex,nofollow">\n<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="icon-180.png">\n<link rel="icon" href="icon-180.png">`;
// iOS keeps a strip beside the camera that a home screen page can't draw on. It fills it with the page's background colour, so use the colour of what is next to it.
// The side panel changes colour with the age, so the page follows it (--strip). A class, not :has(), because searching the page for it is slow.
const strip = '<style>html,body{background:var(--strip,#13242c)}html.edge0,html.edge0 body{background:#0a1419}</style><script>{ const H = document.documentElement; H.classList.add("edge0"); addEventListener("DOMContentLoaded", () => { const L = ["start", "hb"].map(i => document.getElementById(i)).filter(Boolean), f = () => { const on = L.some(e => !e.hidden); if (H.classList.contains("edge0") != on) { H.classList.toggle("edge0", on); setTimeout(look, 300); setTimeout(look, 1200); } }, o = new MutationObserver(f); L.forEach(e => o.observe(e, { attributes: true, attributeFilter: ["hidden"] })); f(); }); let was = ""; const look = () => { const e = document.hidden ? null : document.getElementById("panel"); if (!e) return; const c = getComputedStyle(e).backgroundColor, m = c.match(/^rgba?\\((\\d+), (\\d+), (\\d+)(?:, ([\\d.]+))?\\)$/); if (c == was || !m || m[4] === "0") return; was = c; H.style.setProperty("--strip", `rgb(${m[1]},${m[2]},${m[3]})`); }; setInterval(look, 4000); }</script>';
let page = h.replace('<meta name="viewport"', () => head + '\n<meta name="viewport"').replace('</head>', () => strip + '\n</head>'); if (page == h) stop('index.html has no viewport line.'); const version = sha(page); page = page.replaceAll('@VERSION@', version);
addLater('web'); web('index.html', page); web('icon-180.png', art('icon-180.png')); web('icon-512.png', art('icon-512.png')); web('.nojekyll', ''); web('privacy.html', fs.readFileSync(p.join(__dirname, 'privacy.html'))); web('robots.txt', 'User-agent: *\nDisallow: /\n');
web('manifest.webmanifest', JSON.stringify({ name: NAME, short_name: NAME, start_url: './', scope: './', display: 'standalone', background_color: '#0a1419', theme_color: '#0a1419', icons: [{ src: 'icon-180.png', sizes: '180x180', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }] }));
web('sw.js', fs.readFileSync(p.join(__dirname, 'sw.js'), 'utf8').replace("'duo-VERSION'", `'duo-${version}'`).replace('const AGES = {}', () => 'const AGES = ' + JSON.stringify(Object.fromEntries(later.map(f => [f, years(f)]).filter(x => x[1]).map(([f, [a, b]]) => [f, [a, b, STARTS.filter(y => y >= a && y < b)]])))).replace('const SONGS = []', 'const SONGS = ' + JSON.stringify(later.map(f => `${f}?v=${sha(fs.readFileSync(p.join(game, f)))}`))));
console.log(`Packed ${NAME} (${release ? 'release' : 'playtest'}), ${(h.length / 1048576).toFixed(1)} MB, ${later.filter(f => f.startsWith('art/')).length} art files, ${later.filter(f => f.startsWith('music/')).length} pieces of music, version ${version}`);
