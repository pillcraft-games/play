import { tx } from '../i18n.js';
// 4단계 개인 시간: 능력치, 데이트, 재회, 결혼 조건 (Phaser 없이 도는 순수 로직)
import { REST, STATS, ACTS, HOMES, CARS, DATES, LIFE } from '../../data/life.js';
import { PARTNERS, REUNION } from '../../data/partners.js';
import { HEROINES, GIFTS } from '../../data/love.js';
import { prefMul, prefKind, prefOf } from '../../data/giftpref.js';
import { PEOPLE } from '../../data/people4.js';

const clamp = v => Math.max(0, Math.min(100, Math.round(v * 10) / 10));
export const freshLife = () => ({ stat: { know: 0, health: 0, charm: 0, net: 0 }, used: 0, home: 0, car: 0, agency: 0, intro: 0, introWeek: 0, seen: {}, love: {}, weds: [], sess: 0, sessWeek: 0, spouse: null });
// 저장에 빠진 값 채우기
export function ensureLife(s4) {
  const f = freshLife(), l = s4.life || {};
  s4.life = { ...f, ...l, stat: { ...f.stat, ...(l.stat || {}) } };
  return s4.life;
}
const L = G => G.s4.life;
const boss = (G, kind) => G.s4.people.find(p => p.boss && PEOPLE[p.id].kind === kind);

// 능력치 장소에서 만나는 사람 (남자 편 partner, 여자 편 partnerF)
export const statPartner = (G, s) => (G?.gender === 'f' ? s.partnerF : s.partner);
export const defP = id => (PARTNERS[id] ? { ...PARTNERS[id], isNew: true } : REUNION[id] ? { ...REUNION[id], ko: HEROINES[id].ko } : null);

/* ---------- 시간 ---------- */
export const slotsOf = G => LIFE.slots + (boss(G, 'ph') ? LIFE.perBoss : 0) + (boss(G, 'st') ? LIFE.perBoss : 0);
export const slotsLeft = G => Math.max(0, slotsOf(G) - L(G).used);
export function newLifeWeek(G) { L(G).used = 0; L(G).refill = 0; }
// 광고 보고 남은 시간 다시 채우기: 다 썼을 때만, 한 주에 한 번
export const canRefill = G => slotsLeft(G) < 1 && !L(G).refill;
export function refillSlots(G) { if (!canRefill(G)) return false; L(G).used = 0; L(G).refill = 1; return true; }

/* ---------- 능력치 활동 ---------- */
export const gainOf = (G, act, st) => Math.round(act.gain * HOMES[L(G).home].mul * (L(G).stat[st] >= LIFE.high ? LIFE.highMul : 1) * 10) / 10;
// 활동하기. 새로 볼 이야기 이름들을 함께 돌려줌 (할 수 없으면 null)
export function doAct(G, st, act) {
  const l = L(G), a = l.stat[st];
  if (slotsLeft(G) < 1 || G.money < act.price || a < act.need) return null;
  const gain = gainOf(G, act, st), stories = [];
  G.money -= act.price; l.used++;
  const b = l.stat[st] = clamp(a + gain);
  const once = id => { if (!l.seen[id]) { l.seen[id] = G.s4.week; stories.push(id); } };
  once(st + '1');
  const p = statPartner(G, STATS.find(s => s.id === st));
  if (b >= LIFE.meetAt && !l.love[p] && !l.spouse) { meet(G, p); once('mt_' + p); }
  if (b >= 50) once(st + '50');
  if (b >= 100) once(st + '100');
  return { gain: Math.round((b - a) * 10) / 10, from: a, to: b, stories };
}
const meet = (G, id, aff = LIFE.startAff) => { L(G).love[id] = { aff, met: G.s4.week, last: null, gift: 0, no: 0, ended: false, hot: false }; };

// 개인 시간을 열 때 먼저 볼 이야기
export function openStory(G) {
  const l = L(G), w = G.s4.week;
  const once = id => { if (l.seen[id]) return null; l.seen[id] = w; return id; };
  if (!l.seen.sunday) return once('sunday');
  if (l.spouse) return null;   // 신혼 중에는 새 인연 이야기를 열지 않는다
  if (w > LIFE.boxWeek && finished(G).length && !l.seen.oldbox) return once('oldbox');
  if (w > LIFE.agencyWeek && !l.seen.momAgency) return once('momAgency');
  return null;
}

/* ---------- 연락처 ---------- */
// 끝까지 본 히로인 / 중간에 헤어진 히로인
export const finished = G => Object.keys(REUNION).filter(id => G.love?.[id]?.done && G.love[id].gone);
export const lost = G => Object.keys(REUNION).filter(id => G.love?.[id]?.met && !G.love[id].done && G.love[id].gone);
export const keepsakes = G => finished(G).map(id => REUNION[id].keep).join(tx(', 그리고 '));
// { id, st: 'on' 연락 중 | 'old' 다시 연락할 수 있음 | 'lost' 연락이 닿지 않음 }
export function contacts(G) {
  const l = L(G), on = Object.keys(l.love).sort((a, b) => l.love[b].aff - l.love[a].aff).map(id => ({ id, st: 'on', p: l.love[id] }));
  if (!l.seen.oldbox) return on;
  return [...on, ...finished(G).filter(id => !l.love[id]).map(id => ({ id, st: 'old' })), ...lost(G).map(id => ({ id, st: 'lost' }))];
}
export function reunion(G, id) {
  if (slotsLeft(G) < 1 || L(G).love[id] || !finished(G).includes(id)) return null;
  L(G).used++; meet(G, id, LIFE.reunionAff); L(G).seen['re_' + id] = G.s4.week;
  return 're_' + id;
}

/* ---------- 데이트와 선물 ---------- */
export const dateOpen = (G, d) => !(d.car && !L(G).car) && !(d.home && !L(G).home);
export function dateAff(G, id, d) {
  const p = L(G).love[id];
  return Math.round(d.aff * CARS[L(G).car].mul * (defP(id).fav === d.id ? LIFE.favMul : 1) * (p.last === d.id ? LIFE.againMul : 1));
}
const rise = (p, n) => { const a = p.aff; p.aff = clamp(a + n); return { aff: p.aff, n: Math.round(p.aff - a), max: a < 100 && p.aff >= 100 }; };
export function doDate(G, id, d, mul = 1) {
  const l = L(G), p = l.love[id];
  if (!p || slotsLeft(G) < 1 || G.money < d.price || !dateOpen(G, d)) return null;
  const n = Math.max(1, Math.round(dateAff(G, id, d) * mul)), again = p.last === d.id;
  G.money -= d.price; l.used++; p.last = d.id; p.n = (p.n || 0) + 1;
  return { ...rise(p, n), again };
}
// 4단계 선물: 값은 준비 모드의 10배, 호감도는 취향 배수(좋아함 ×2, 싫어함 ×0.5). 취향은 받은 뒤나 힌트를 들은 뒤 알게 된다
export const giftPrice4 = g => g.price * LIFE.giftPrice;
export const giftAff = (g, id) => Math.round(g.aff * LIFE.giftMul * (id ? prefMul(id, g.id) : 1));
// 이 선물의 취향을 아는지 (1~3단계에서 알게 된 것도 이어짐)
export const prefKnown = (G, id, g) => { const k = prefKind(id, g.id), p = L(G).love[id] || {}, h = G.love?.[id] || {}; return k === 'like' ? !!(p.knowLike || h.knowLike) : k === 'hate' ? !!(p.knowHate || h.knowHate) : false; };
// 데이트를 한 뒤 인연이 흘리는 취향 힌트 (한 번 보여 주면 알게 됨). 첫 데이트 뒤 좋아하는 것, 세 번째 데이트 뒤 싫어하는 것
export function prefHint4(G, id) {
  const pf = prefOf(id), p = L(G).love[id], h = G.love?.[id] || {};
  if (!pf || !p || !p.n) return null;
  if (!p.knowLike && !h.knowLike) { p.knowLike = 1; return pf.hintLike; }
  if (p.n >= 3 && !p.knowHate && !h.knowHate) { p.knowHate = 1; return pf.hintHate; }
  return null;
}
export const canGift = (G, id) => L(G).love[id].gift !== G.s4.week;
export function giveGift4(G, id, g) {
  const p = L(G).love[id], price = giftPrice4(g);
  if (!canGift(G, id) || G.money < price) return null;
  G.money -= price; p.gift = G.s4.week;
  const k = prefKind(id, g.id); if (k === 'like') p.knowLike = 1; if (k === 'hate') p.knowHate = 1;
  return { ...rise(p, giftAff(g, id)), kind: k, say: k ? prefOf(id)[k + 'Say'] : null };
}
export { GIFTS };

/* ---------- 새 인연의 개별 이야기 (1화는 첫 만남) ---------- */
export const epOf = p => p.ep || 1;
export const inLove = (G, id) => !PARTNERS[id] || epOf(L(G).love[id]) >= PARTNERS[id].eps.length;   // 5화까지 보면 연인 (재회한 사람은 처음부터)
// 지금 볼 수 있는 다음 화 번호 (없으면 0)
export function epDue(G, id) { const p = L(G).love[id], n = p && PARTNERS[id] ? epOf(p) + 1 : 99; return n <= 5 && p.aff >= LIFE.epAt[n - 1] ? n : 0; }
export function epAff(G, id, d) { const p = L(G).love[id]; if (!p) return 0; p.aff = clamp(p.aff + d); return Math.floor(p.aff); }
export function epDone(G, id, n) { const p = L(G).love[id]; if (p) p.ep = Math.max(epOf(p), n); }

/* ---------- 결혼정보회사 ---------- */
const INTROS = { m: ['seoa', 'eunchae'], f: ['doha', 'yeonwoo'] };   // 결혼정보회사 소개 순서 (편마다)
export const agencyOpen = G => !!L(G).seen.momAgency;
export function joinAgency(G) { if (L(G).agency || G.money < LIFE.agency) return false; G.money -= LIFE.agency; L(G).agency = 1; return true; }
// 소개받을 수 있는 사람: { id } | { wait: 남은 주 } | { end: true }
export function nextIntro(G) {
  const l = L(G), id = INTROS[G.gender === 'f' ? 'f' : 'm'][l.intro];
  if (!id) return { end: true };
  const wait = l.intro ? l.introWeek + LIFE.agencyGap - G.s4.week : 0;
  return wait > 0 ? { wait } : { id };
}
// VIP 회원: VIP 패스를 산 사람만 만난다. 소개 순서·기다리는 주와 상관없이 가입하면 바로. 이미 만났으면 null
export const VIP_MEMBER = { m: 'yura', f: 'siheon' };
export const vipMember = G => { const id = VIP_MEMBER[G.gender === 'f' ? 'f' : 'm']; return L(G).love[id]?.met ? null : id; };
export function takeVip(G, owner) {
  const l = L(G), id = vipMember(G);
  if (!owner || !l.agency || !id || slotsLeft(G) < 1) return null;
  l.used++; meet(G, id); l.seen['mt_' + id] = G.s4.week;
  return 'mt_' + id;
}
export function takeIntro(G) {
  const l = L(G), n = nextIntro(G);
  if (!l.agency || !n.id || slotsLeft(G) < 1) return null;
  l.used++; l.intro++; l.introWeek = G.s4.week; meet(G, n.id); l.seen['mt_' + n.id] = G.s4.week;
  return 'mt_' + n.id;
}

/* ---------- 집과 자동차 ---------- */
export function buyHome(G, id) { const x = HOMES[id]; if (id <= L(G).home || G.money < x.price) return false; G.money -= x.price; L(G).home = id; return true; }
export function buyCar(G, id) { const x = CARS[id]; if (id <= L(G).car || G.money < x.price) return false; G.money -= x.price; L(G).car = id; return true; }

// 남은 시간은 집에서 쉰다
export function restAll(G) { const n = slotsLeft(G); L(G).used += n; L(G).stat.health = clamp(L(G).stat.health + n * LIFE.rest); return n; }

// 휴일의 우리 약국에서 잠깐 쉬기. 오른 건강을 돌려줌 (할 수 없으면 0)
export function restShop(G) {
  const l = L(G), a = l.stat.health; if (slotsLeft(G) < 1 || a >= 100) return 0;
  l.used++; l.stat.health = clamp(a + REST.gain); return Math.round((l.stat.health - a) * 10) / 10;
}

/* ---------- 결혼 ---------- */
export function marryCond(G) {
  const l = L(G);
  const ph = !!boss(G, 'ph'), st = !!boss(G, 'st'), apt = l.home >= 2, car = l.car >= 3;   // 한강뷰 아파트(HOMES 2)·스포츠카(CARS 3)
  return { stat: STATS.some(s => l.stat[s.id] >= 100), ph, st, boss: ph && st, apt, car, rich: (apt && car) || l.weds.length > 0, free: !(apt && car) && l.weds.length > 0, love: Object.keys(l.love).filter(id => l.love[id].aff >= 100 && (inLove(G, id) || l.love[id].ended)) };
}
export const canMarry = (G, id) => { const c = marryCond(G); return c.stat && c.boss && c.rich && c.love.includes(id); };
// 물어볼 사람: 아직 한 번도 묻지 않은 사람 (거절했거나 엔딩을 본 사람은 연락처에서 다시)
export const askMarry = G => { const l = L(G); return l.spouse ? null : marryCond(G).love.find(id => canMarry(G, id) && !l.love[id].no && !l.love[id].ended) || null; };
export function declineMarry(G, id) { L(G).love[id].no = G.s4.week; }
export const retryIn = (G, id) => { const p = L(G).love[id]; return p.ended || !p.no ? 0 : Math.max(0, p.no + LIFE.retry - G.s4.week); };

// 이야기 장면에 넘길 값 (Story의 vars)
export function partnerVars(id, G = null) {
  const d = defP(id), w = d.wed || {}, ph = G && (boss(G, 'ph') || G.s4.people.find(p => PEOPLE[p.id].kind === 'ph')), st = G && boss(G, 'st');
  const tex = x => PEOPLE[x].tex || 'p4_' + x;
  return { who: d.ko, job: d.job, fresh: !!PARTNERS[id], p: PARTNERS[id] ? 'l_' + id : id, w: 'w_' + id, wed: id, myhome: HOMES[G ? G.s4.life.home : 1].bg, ...w, bg: w.bg === 'home' ? HOMES[Math.max(1, G?.s4?.life?.home || 1)].bg : w.bg,
    phBoss: ph ? PEOPLE[ph.id].ko : tx('관리 약사'), stBoss: st ? PEOPLE[st.id].ko : tx('실장'), phb: ph ? tex(ph.id) : 'p4_doyun', stb: st ? tex(st.id) : 'p4_sodam' };
}
export { REST, STATS, ACTS, HOMES, CARS, DATES, LIFE, PARTNERS, REUNION };
