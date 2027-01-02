// Choices about one game: which ways to win count, a few settings, and playing on after the end. Saved in S.gs, only when something differs from the standard.
// Every other file asks here: G.gs.may(way, country) says whether reaching that goal ends the game. New setting: one line in TUNE, then ask G.gs.x('name') where it matters.
'use strict';
{
const S = () => G.S, me = () => S().me;
const WAYS = ['con', 'pol', 'tech'];
// v: the values of the choices, std: which one is standard. The balance tests play the standard.
const TUNE = {
  odd: { v: [.35, 1, 2.2], std: 1 },   // how often disasters and strange things come
  war: { v: [0, 1, 2], std: 1 },       // how quick the computer powers are to start a war
  lab: { v: [.6, 1, 1.6], std: 1 },    // research speed of everyone
  quiet: { v: [null, 0, 5, 10], std: 0 } }; // years in which no power attacks the player. null: what the difficulty says
const HEAT = [.25, 1, 2], NERVE = [.35, 0, -.15]; // chance of an attack each month, and the extra odds a power wants to see first
const std = () => ({ con: 1, pol: 1, tech: 1, riv: 1, ...Object.fromEntries(Object.entries(TUNE).map(([k, t]) => [k, t.std])) });
const X = () => S() && S().gs || null, get = k => { const x = X(), v = x ? x[k] : undefined; return v ?? (TUNE[k] ? TUNE[k].std : 1); }, x = k => { const t = TUNE[k]; return t.v[get(k)] ?? (k == 'quiet' ? null : t.v[t.std]); };
const own = () => S().gs ||= {}, set = (k, v) => { own()[k] = v; };
// past: the endings this game already had. After the first one rivals can't win any more, and you can still win once in each way.
const past = (s = S()) => s && s.gs && s.gs.past || [], way = o => o.tech ? 'tech' : o.pol ? 'pol' : 'con', won = k => past().find(o => o.win && way(o) == k);
const may = (k, n) => !!get(k) && (n == me() ? !won(k) : !!get('riv') && !past().length);
const live = k => may(k, me()) || !!get(k) && !!get('riv') && !past().length;
// Your country still stands after every ending but the fall of its government. Challenges have their own endings.
const goes = s => !!(s && s.over && !s.ch && !s.over.ch && (s.over.win || s.over.pol || s.over.tech)), open = s => !!s && (!s.over || goes(s));
const resume = () => { const s = S(); if (!goes(s)) return false; (own().past ||= []).push(s.over); if (s.hb) (s.hb.ends ||= []).push(s.over); s.over = null; s.q = []; if (s.sm) { s.sm.lead = null; s.sm.lm = 0; } return true; };
// Inventions ahead of their time take longer, late ones go faster. That pulls everyone back to real history, so it counts half when research is set to fast (ahead) or slow (late).
const drift = ahead => get('lab') == (ahead ? 2 : 0) ? .5 : 1;
G.gs = { drift, WAYS, TUNE, std, get, set, x, past, way, won, may, live, goes, open, resume, heat: () => HEAT[get('war')] ?? 1, nerve: () => NERVE[get('war')] ?? 0 };
}
