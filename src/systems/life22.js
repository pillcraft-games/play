// 4단계 개인 시간 새 규칙 (M22): 데이트 중 선택, 먼저 오는 연락, 프러포즈 준비, 마주침, 능력치 도전, 신혼
// Phaser 없이 도는 순수 로직. 글은 data/dates4.js, 숫자는 data/life.js의 LIFE.*
import { LIFE, STATS } from '../../data/life.js';
import { SITS, WHO4, PLACES4, RINGS, WORDS, CLASH, CHAL, SPOUSE } from '../../data/dates4.js';
import { slotsLeft, defP, partnerVars } from './life.js';
import { tx } from '../i18n.js';

const L = G => G.s4.life;
const clamp = v => Math.max(0, Math.min(100, Math.round(v * 10) / 10));
const rnd = (n, rng) => Math.floor(rng() * n) % n;
// 호감도가 가득 찬 사람은 실수로 떨어지지 않는다 (엔딩 조건이 풀리지 않게)
const drop = (p, n) => { const a = p.aff; if (a >= 100) return 0; p.aff = clamp(a - n); return Math.round(a - p.aff); };

// 개인 시간을 새로 연 횟수(l.sess). 건너뛴 주는 세지 않아서, 약속이 억울하게 깨지지 않는다
export function openSession(G) {
  const l = L(G); if (l.sessWeek === G.s4.week) return false;
  l.sessWeek = G.s4.week; l.sess = (l.sess || 0) + 1;
  // 지난번 약속을 잊었으면 삐친 문자
  if (l.promise && l.promise.sess < l.sess) { const p = l.love[l.promise.id]; if (p && !l.spouse) l.sulk = { id: l.promise.id, n: drop(p, LIFE.promise) }; l.promise = null; }
  return true;
}

/* ---------- 데이트 중 선택 ---------- */
export const toneKind = (id, tone) => (WHO4[id].like === tone ? 'good' : WHO4[id].hate === tone ? 'bad' : 'soso');
export const toneMul = (id, tone) => LIFE.tone[toneKind(id, tone)];
// 아직 안 겪은 상황부터. 다 겪었으면 처음부터 다시
export function pickSit(G, id, date, rng = Math.random) {
  const p = L(G).love[id], n = SITS[date].length, seen = p.sit = p.sit || {};
  let left = [...Array(n).keys()].filter(i => !(seen[date] || []).includes(i));
  if (!left.length) { seen[date] = []; left = [...Array(n).keys()]; }
  const i = left[rnd(left.length, rng)]; seen[date] = [...(seen[date] || []), i];
  return SITS[date][i];
}
export function learnTone(G, id, tone) { const p = L(G).love[id], k = toneKind(id, tone); if (k === 'good') p.toneL = 1; if (k === 'bad') p.toneH = 1; return k; }
// 이미 아는 태도 표시: 'like' | 'hate' | null
export const toneKnown = (G, id, tone) => { const p = L(G).love[id], w = WHO4[id]; return p.toneL && w.like === tone ? 'like' : p.toneH && w.hate === tone ? 'hate' : null; };

/* ---------- 먼저 오는 연락 ---------- */
export function rollAsk(G, rng = Math.random) {
  const l = L(G);
  if (l.spouse || l.promise || l.askDone === l.sess || l.sess - (l.askSess ?? -9) < LIFE.askGap) return null;
  l.askDone = l.sess;
  const c = Object.keys(l.love).filter(id => l.love[id].aff >= LIFE.askAt && l.love[id].aff < 100 && !l.love[id].ended && WHO4[id]);
  if (!c.length || rng() >= LIFE.askChance) return null;
  const id = c[rnd(c.length, rng)], p = l.love[id], i = (p.askN || 0) % 2;
  p.askN = i + 1; l.askSess = l.sess;
  return { id, msg: WHO4[id].ask[i] };
}
export function acceptAsk(G, id) { L(G).promise = { id, sess: L(G).sess + 1 }; }
// 오늘 지켜야 하는 약속 상대 (없으면 null)
export const promiseNow = G => { const p = L(G).promise; return p && p.sess === L(G).sess && L(G).love[p.id] ? p.id : null; };
// 데이트를 하면 약속을 지킨 것. 더 오른 호감도를 돌려줌
export function keepPromise(G, id) {
  if (promiseNow(G) !== id) return 0;
  const l = L(G), p = l.love[id], a = p.aff; l.promise = null; p.aff = clamp(a + LIFE.promise);
  return Math.round(p.aff - a) || 0;
}

/* ---------- 아찔한 마주침 ---------- */
const INSIDE = ['cook', 'trip'];   // 집과 여행지에서는 마주치지 않는다
export function rollClash(G, id, date, rng = Math.random) {
  const l = L(G);
  if (l.spouse || INSIDE.includes(date) || l.sess - (l.clashSess ?? -9) < LIFE.clashGap || l.love[id].aff < LIFE.clashAt) return null;
  const o = Object.keys(l.love).filter(x => x !== id && l.love[x].aff >= LIFE.clashAt && !l.love[x].ended);
  if (!o.length || rng() >= LIFE.clashChance) return null;
  const left = CLASH.map((_, i) => i).filter(i => !(l.clashSeen || []).includes(i)), pool = left.length ? left : CLASH.map((_, i) => i);
  if (!left.length) l.clashSeen = [];
  const i = pool[rnd(pool.length, rng)]; l.clashSeen = [...(l.clashSeen || []), i]; l.clashSess = l.sess;
  return { i, a: id, b: o[rnd(o.length, rng)] };
}
export const clashText = (c, s) => String(s).replaceAll('{a}', defP(c.a).ko).replaceAll('{b}', defP(c.b).ko);
export const excuseChance = G => Math.min(0.95, LIFE.excuse[0] + L(G).stat.charm * LIFE.excuse[1]);
// how: hon | exc | hide → { text, da, db } (떨어진 호감도)
export function solveClash(G, c, how, rng = Math.random) {
  const l = L(G), S = CLASH[c.i], A = l.love[c.a], B = l.love[c.b];
  if (how === 'hon') return { text: clashText(c, S.hon), da: drop(A, 2), db: drop(B, 2) };
  if (how === 'hide') return { text: clashText(c, S.hide), da: drop(A, 4), db: 0 };
  return rng() < excuseChance(G) ? { text: clashText(c, S.ok), da: 0, db: 0, ok: true } : { text: clashText(c, S.no), da: drop(A, 6), db: drop(B, 6) };
}

/* ---------- 능력치 도전 ---------- */
// 지금 열린 도전 { id, week, done }. 4주마다 새로 열리고, 능력치가 높은 것부터 돌아가며 나온다
export function chalNow(G) {
  const l = L(G), w = G.s4.week;
  if (w < LIFE.chal.from) return null;
  if (!l.chal || w - l.chal.week >= LIFE.chal.gap) {
    let left = STATS.filter(s => !(l.chalSeen || []).includes(s.id));
    if (!left.length) { l.chalSeen = []; left = [...STATS]; }
    const s = left.sort((a, b) => l.stat[b.id] - l.stat[a.id])[0];
    l.chal = { id: s.id, week: w, done: false }; l.chalSeen = [...(l.chalSeen || []), s.id];
  }
  return l.chal.done ? null : l.chal;
}
export const chalChance = (G, id, safe) => Math.min(0.97, Math.max(0.1, 0.5 + (L(G).stat[id] - 40) * 0.01) + (safe ? 0.15 : 0));
export function doChal(G, safe, rng = Math.random) {
  const c = chalNow(G), l = L(G); if (!c || slotsLeft(G) < 1) return null;
  const win = rng() < chalChance(G, c.id, safe), C = LIFE.chal, r = { id: c.id, win, money: 0, rep: 0, stat: 0 };
  l.used++; c.done = true;
  if (win) { r.money = C.prize * (safe ? 0.7 : 1.5); const a = G.rep; G.rep = Math.min(5, Math.round((a + C.rep) * 100) / 100); r.rep = Math.round((G.rep - a) * 100) / 100; }
  else { r.money = C.join; const a = l.stat[c.id]; l.stat[c.id] = clamp(a + C.stat); r.stat = Math.round((l.stat[c.id] - a) * 10) / 10; }
  G.money += r.money;
  return { ...r, text: CHAL[c.id][win ? 'win' : 'lose'] };
}

/* ---------- 프러포즈 준비 ---------- */
export const baseOpt = () => ({ place: 'own', ring: 'silver', word: 'own' });
export const ringOk = (G, r) => r.id === 'silver' || G.money >= r.price;
// 고른 장소·반지·말로 청혼 장면의 값을 만든다 (앨범 다시 보기는 G 없이)
export function proposeVars(id, G, opt = baseOpt()) {
  const v = partnerVars(id, G), W4 = WHO4[id], f = s => String(s).replaceAll('{who}', v.who);
  const P = PLACES4.find(x => x.id === opt.place) || PLACES4[0], R = RINGS.find(x => x.id === opt.ring) || RINGS[0], M = WORDS.find(x => x.id === opt.word) || WORDS[0];
  if (P.bg) Object.assign(v, { bg: P.bg, p1: f(P.p1), p2: f(P.p2), p3: W4.p3 });
  if (M.p4) { v.p4 = M.p4; v.p5 = W4.yes; }
  else if (P.bg) { v.p4 = W4.word; v.p5 = W4.yes; }
  v.ring = R.see; v.ringId = R.id; v.wedTalk = (P.wed || tx('청혼한 장소는 두 사람만의 비밀이라고 합니다. 그래도 하나는 알려 드릴게요.')) + ' ' + R.wed;
  v.opt = opt;
  return v;
}

/* ---------- 신혼 ---------- */
export const spouseOf = G => L(G)?.spouse || null;
export const wedWeeks = G => (spouseOf(G) ? G.s4.week - spouseOf(G).week : 0);
export function startWed(G, id) {
  const l = L(G), R = RINGS.find(x => x.id === l.ring) || RINGS[0], pay = Math.max(0, Math.min(G.money, R.price));
  G.money -= pay; l.spouse = { id, week: G.s4.week, ep: 0, help: G.s4.week, paid: pay }; l.promise = null; l.sulk = null;
}
// 청혼 전으로: 반지 값은 돌려받고, 다른 인연도 다시 만날 수 있다
export function undoWed(G) { const s = spouseOf(G); if (!s) return; G.money += s.paid || 0; L(G).spouse = null; G.s4.visit = null; }
export const NW = [1, 3, 6, 10];
export function spouseStory(G) {
  const s = spouseOf(G); if (!s) return null;
  const n = NW[s.ep]; if (!n || wedWeeks(G) < n) return null;
  s.ep++; return 'nw_' + n;
}
// 이번 주 배우자의 도움 (한 주에 한 번) { k, text }
export function spouseHelp(G, rng = Math.random) {
  const s = spouseOf(G), w = G.s4.week; if (!s || s.help >= w) return null;
  s.help = w; const ks = Object.keys(SPOUSE).filter(k => k !== s.last), k = s.last = ks[rnd(ks.length, rng)], T = SPOUSE[k];
  if (k === 'lunch') G.s4.people.forEach(p => { p.sat = clamp(p.sat + LIFE.wed.sat); });
  if (k === 'cheer') G.rep = Math.min(5, Math.round((G.rep + LIFE.wed.rep) * 100) / 100);
  if (k === 'visit') G.s4.visit = { week: w, d: rnd(6, rng) };
  return { k, text: T[rnd(T.length, rng)].replaceAll('{who}', defP(s.id).ko) };
}
// 이날 배우자가 약국에 와 있는지
export const visitDay = (G, d) => !!(spouseOf(G) && G.s4.visit && G.s4.visit.week === G.s4.week && G.s4.visit.d === d);
export { WHO4, PLACES4, RINGS, WORDS, CLASH, CHAL };
