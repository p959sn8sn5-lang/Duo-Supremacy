// Runs before the game in the Windows version. Talks to Program.cs.
(() => {
if (location.protocol != 'https:' || window.duoApp) return;
const say = m => window.chrome.webview.postMessage(m), mine = () => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('duo')) o[k] = localStorage.getItem(k); } return o; }, $ = id => document.getElementById(id);
// Nothing kept at all: a first start, or the campaigns were lost. Program.cs looks for its copy.
if (!Object.keys(mine()).length) say('empty');
window.duoApp = {
  second: true, // this program can open the second window; older ones cannot
  save: () => { const o = mine(); say('saves:' + (Object.keys(o).length ? JSON.stringify(o) : '')); },
  leave: () => { try { dispatchEvent(new Event('pagehide')); } catch {} duoApp.save(); },
  back: b => { const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b), c => c.charCodeAt(0)))); for (const k in o) localStorage.setItem(k, o[k]); location.reload(); },
  full: () => { const b = $('dfull'); if (b && !document.fullscreenElement) b.click(); },
  // On the start screen a new version opens by itself, in a game the player chooses when.
  fresh: () => { const st = $('start'); if (!st || !st.hidden) return say('update'); if ($('fresh')) return; const b = document.createElement('button'); b.id = 'fresh'; b.textContent = 'New version: click to update'; b.onclick = () => { try { dispatchEvent(new Event('pagehide')); } catch {} say('update'); }; document.body.append(b); },
};
addEventListener('keydown', e => { if (e.key == 'F11' || e.key == 'Enter' && e.altKey) { e.preventDefault(); e.stopImmediatePropagation(); const b = $('dfull'); if (b) b.click(); } }, true);
// A way out: in the menu, and on the start screen when it fills the whole screen.
const quit = (c, id) => { const b = document.createElement('button'); b.className = c; if (id) b.id = id; b.textContent = 'Quit to Windows'; b.onclick = () => say('quit'); return b; };
addEventListener('DOMContentLoaded', () => {
  // For the log: what draws the picture.
  setTimeout(() => { let t = 'the processor, no graphics card'; try { const g = document.createElement('canvas').getContext('webgl'), i = g && g.getExtension('WEBGL_debug_renderer_info'); if (g) t = g.getParameter(i ? i.UNMASKED_RENDERER_WEBGL : g.RENDERER); g && g.getExtension('WEBGL_lose_context')?.loseContext(); } catch {} say('card:' + t + ', ' + innerWidth + 'x' + innerHeight + ' at ' + devicePixelRatio); }, 3000);
  const s = document.createElement('style'); s.textContent = '#dquit{display:none}html:fullscreen body:is(.staged,:has(#start:not([hidden]))):not(:has(#camps:not([hidden]),#hb:not([hidden]),#news:not([hidden]))) #dquit{display:block;position:fixed;z-index:8;top:10px;right:120px;background:#13242cf0;border:1px solid var(--line)}'; document.head.append(s); document.body.append(quit('', 'dquit'));
  new MutationObserver(() => { const w = document.querySelector('#view button.words[data-dk="full"]'); if (w && !w.parentElement.querySelector('.dq')) w.parentElement.append(quit('dq')); }).observe($('view') || document.body, { childList: true, subtree: true });
});
})();
