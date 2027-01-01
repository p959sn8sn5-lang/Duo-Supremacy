// The card with a nation's special units: what it has now in each line, what comes next, and the page "Special units". Data: special.js. Loads before ui.js.
'use strict';
globalThis.SU = (() => {
const T = id => TYPES[id] || SHIPS[id], low = s => s[0].toLowerCase() + s.slice(1), lines = n => { const l = SPECIAL.of(n).filter(x => x.length); return l.length ? l : [G.te.mine(n)]; };
const AGE = ['ancient times', 'the Middle Ages', 'the age of sail', 'the age of steam'];
const year0 = () => { const w = G.cast && G.cast.world; return w ? w.yr || +w.id || 1936 : 1936; };
const era0 = () => { const y = year0(); return y < 1950 ? 0 : y < 1990 ? 1 : y < 2030 ? 2 : y < 2065 ? 3 : 4; };
// past, now or later. Without a game (the page where you choose a country) the year of the chosen start decides.
const when = (id, n, early) => { const t = T(id); if (early) { const y = year0(), a = y < 500 ? 1 : y < 1450 ? 2 : y < 1800 ? 3 : y < 1936 ? 4 : 5, b = t.age || 5, had = q => G.te.T[q] && G.te.T[q].y <= y; return b != a ? b < a ? -1 : 1 : t.old && had(t.old) ? -1 : t.need && !had(t.need) ? 1 : 0; }
  const a = G.age(), b = t.age || 5, has = q => G.isP(n) ? G.te.has(n, q) : !!G.te.T[q] && G.year() > G.lin(G.te.T[q].y) + 6; return b != a ? b < a ? -1 : 1 : t.old && has(t.old) ? -1 : t.need && !has(t.need) ? 1 : 0; };
const pic = (id, early) => globalThis.UM ? (TYPES[id] ? UM.typePic(id, 72, early ? era0() : undefined) : UM.shipPic(id, 66, early ? era0() : undefined)) || '' : '';
// the ordinary unit it takes after, and the ground it likes
const GROUND = { mountain: 'mountains', hills: 'hills', forest: 'forests', jungle: 'jungles', desert: 'deserts', plains: 'plains', city: 'cities' };
const like = id => { const t = T(id), o = T(t.like), x = TYPES[id] ? [] : ['a ship']; if (TYPES[id]) { const p = (v, w) => { const q = Math.round((v - 1) * 100); return q >= 5 ? `${w} +${q}%` : q <= -5 ? `${w} ${q}%` : ''; }; x.push(...[p(t.a || 1, 'attack'), p(t.df || 1, 'defence'), p(t.s || 1, 'speed')].filter(Boolean)); if (t.on && t.on.length) x.push('best in ' + t.on.map(g => GROUND[g] || g).join(' and ')); } return `${TYPES[id] ? low(o.name) : 'Like the ' + low(o.name)}${x.length && TYPES[id] ? ': ' + x.join(', ') : ''}.`.replace(/^./, c => c.toUpperCase()); };
const comes = t => t.age ? `in ${AGE[t.age - 1]}` : t.need && G.te.T[t.need] && !(G.S && G.age() < 5) ? `with “${G.te.T[t.need].name}”` : 'from 1936 on';
const line = (l, n, early) => { const w = l.map(id => when(id, n, early)), now = l.filter((x, i) => !w[i]), next = l.filter((x, i) => w[i] > 0), was = l.filter((x, i) => w[i] < 0), show = now.length ? now[now.length - 1] : next[0] || was[was.length - 1]; if (!show) return ''; const t = T(show), rest = next.filter(x => x != show);
  return `<div class="su"><div class="row" style="justify-content:flex-start;align-items:flex-start;gap:12px"><div style="flex:none;width:76px;text-align:center">${pic(show, early)}</div><div style="min-width:0"><b class="${now.length ? 'hi' : ''}">${t.name}</b>${now.length ? '' : ` <span class="tag">${next.length ? 'Comes ' + comes(t) : 'Retired'}</span>`}<div class="sm">${t.d}</div><div class="sm dim">${like(show)}</div></div></div>${rest.length ? `<p class="sm dim"><b>Next:</b> ${T(rest[0]).name}, ${comes(T(rest[0]))}.${rest.length > 1 ? ` Later: ${rest.slice(1, 4).map(x => T(x).name).join(', ')}${rest.length > 4 ? ' and more' : ''}.` : ''}</p>` : ''}</div>`; };
const card = (n, early) => { const l = lines(n).map(x => line(x, n, early)).filter(Boolean), own = !early && G.S && n == G.S.me; return l.length ? `<div class="card"><h3>${early ? 'Special' : own ? 'Your special' : 'Their special'} unit${l.length > 1 ? 's' : ''}</h3><p class="sm dim">Only ${own ? 'you have' : 'this country has'} ${l.length > 1 ? 'them' : 'it'}. A better version comes with every era and takes the place of the old one.</p>${l.join('')}</div>` : ''; };
(G.pages ||= []).push({ g: 'Nation', t: 'Special units', a: 'special', w: 'unique own units ships models', on: () => true });
return { card, when, lines };
})();
