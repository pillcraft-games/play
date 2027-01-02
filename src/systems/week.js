// 4단계 주간 경영: 손님 수, 수입, 발주, 정산 (Phaser 없이 도는 순수 로직)
import { NEWS4, OPEN4, BUNDLES, LEVELS, EVENTS4, INVEST } from '../../data/events4.js';
import { PEOPLE } from '../../data/people4.js';
import { coverage, ofKind, autoPlan, rollApps, settlePeople, policyHint } from './hr.js';
export { POLICIES, policyHint } from './hr.js';

export const WK = {
  day: [1.22, 1.0, 0.95, 1.0, 1.08, 0.62],   // 요일별 손님 지수
  sum: 5.87,                                  // 위 지수의 합
  cust: 130, spend: 25000,                    // 지수 1일 때 손님 수, 손님 한 명 매출 (M24: 19000 → 25000)
  buy: 19000,                                 // 발주 비용을 정하는 손님 한 명 몫. 매출을 올려도 발주 비용은 그대로 둔다
  rent: 1500000,                              // 주간 임대료·관리비
  carry: 1,                                   // 다음 주로 넘길 수 있는 재고(주 단위)
  boost: 1.3,
  rep: { up: 0.05, mid: 0.01, down: -0.07 },
};
const D6 = [0, 1, 2, 3, 4, 5];
export const newsOf4 = id => NEWS4.find(n => n.id === id) || OPEN4.find(n => n.id === id) || NEWS4[0];
// 첫 6주: 병원이 한 층씩 문을 여는 동안(OPEN4) 손님·발주·임대료가 줄어 있다. 7주차부터 null (정상 운영)
export const openOf4 = G => OPEN4[G.s4.week - 1] || null;
const openK = G => openOf4(G)?.k ?? 1;
export const statOf = (G, k) => G.s4?.life?.stat?.[k] || 0;

export const demandAt = (G, d) => WK.day[d] * (newsOf4(G.s4.news).day?.[d] ?? 1) * (0.84 + 0.05 * G.rep) * openK(G);
// 이번 주에 나갈 양 (보통 발주 = 1)
export const bundleNeed = (G, id) => (newsOf4(G.s4.news).boost === id ? WK.boost : 1) * D6.reduce((a, d) => a + demandAt(G, d), 0) / WK.sum;

const weekBuy = WK.cust * WK.buy * WK.sum;   // 지수 1인 한 주의 발주 기준 금액
// 발주로 들어오는 양 (주 단위). 병원이 다 열리기 전에는 그만큼 적게 주문한다
export const orderQty = (G, lv) => LEVELS[lv].mul * openK(G);
export const orderCost = (G, id, lv = G.s4.order[id]) => { const b = BUNDLES.find(x => x.id === id); return Math.round(weekBuy * b.share * b.cost * orderQty(G, lv) / 10000) * 10000; };
export const orderTotal = G => BUNDLES.reduce((a, b) => a + orderCost(G, b.id), 0);
// 추천 발주: 남은 재고와 소식을 보고 딱 맞는 양 (사장이 이번 주에 직접 고치기 전까지 매번 다시 맞춤)
export function autoOrder(G) {
  for (const b of BUNDLES) { const want = (bundleNeed(G, b.id) * 1.02 - G.s4.stock[b.id]) / openK(G); G.s4.order[b.id] = want <= 0.78 ? 0 : want <= 1.03 ? 1 : 2; }
}

// 근무표와 발주는 기본이 자동: 이번 주 방침(policy)대로 짜고, 직접 고친 사람·발주는 그대로 둔다
export function applyAuto(G) {
  const s = G.s4;
  for (const k of ['ph', 'st']) autoPlan(s, k, d => demandAt(G, d), s.policy || 'bal');
  if (s.handOrder !== s.week) autoOrder(G);
}
// 새 주를 계획하기 전: 소식, 지원자, 맡긴 일 처리
export function startWeek(G, rng) {
  const s = G.s4, pool = NEWS4.flatMap(n => Array(n.w).fill(n)).filter(n => n.id !== s.news);
  s.news = openOf4(G) ? openOf4(G).id : pool[Math.floor(rng() * pool.length)].id;
  rollApps(G, rng, statOf(G, 'net'));
  if (s.heir) { const a = s.apps.find(x => PEOPLE[x.id].kind === s.heir); if (a) { a.bonus += 20; a.heir = true; } s.heir = null; }
  s.policy = policyHint(newsOf4(s.news).day);   // 매주 소식에 맞는 방침으로 시작 (바꾸고 싶으면 근무표 화면에서)
  applyAuto(G);
}

// 이번 주 시작 재고(남은 것 + 발주)
export const weekStock = G => Object.fromEntries(BUNDLES.map(b => [b.id, G.s4.stock[b.id] + orderQty(G, G.s4.order[b.id])]));
// 하루 결과: 손님 dem(지수), 응대 비율 served → 매출 (재고 left에서 빠짐)
export function dayResult(G, dem, served, left, ph = served, st = served, cust = Math.round(WK.cust * dem)) {
  const boost = newsOf4(G.s4.news).boost, unit = WK.sum * WK.cust * WK.spend;
  let sales = 0, want = 0;
  for (const b of BUNDLES) {
    const n = dem * served * (b.id === boost ? WK.boost : 1) / WK.sum, take = Math.min(left[b.id], n);
    left[b.id] -= take; sales += take * unit * b.share; want += n * unit * b.share;
  }
  return { cust, served: Math.round(cust * served), sales: Math.round(sales * (1 + 0.0012 * statOf(G, 'know')) / 1000) * 1000, ph, st, short: sales < want * 0.97 };
}
// 직접 영업한 하루의 결과. 사건으로 더 온 손님(day.N이 늘어남)까지 센다
export const dayDone = (G, day, rate, left) => dayResult(G, day.dem * day.N / Math.max(1, day.N0 || day.N), rate, left, rate, rate, day.N);
// 이번 주 영업 결과를 자동으로 계산 (시험·비교용)
export function simWeek(G, rng) {
  const s = G.s4, days = [], left = weekStock(G);
  for (const d of D6) {
    const dem = demandAt(G, d) * (0.95 + rng() * 0.1), ph = coverage(s, 'ph', d, dem), st = coverage(s, 'st', d, dem);
    const c = ph.rate * 0.6 + st.rate * 0.4;
    days.push(dayResult(G, dem, c >= 1 ? 1 : 0.35 + 0.65 * c, left, ph.rate, st.rate));
  }
  return { days, left };
}

export const rentOf = G => Math.round(WK.rent * (openOf4(G)?.rent ?? 1));
export const wages = G => G.s4.people.reduce((a, p) => a + p.wage, 0);

// 한 주 마감. 돈·재고·사람을 정리하고 정산표와 알림을 돌려줌
export function settleWeek(G, res, rng) {
  const s = G.s4, sales = res.days.reduce((a, d) => a + d.sales, 0), avg = { ph: 0, st: 0 };
  res.days.forEach(d => { avg.ph += d.ph / 6; avg.st += d.st / 6; });
  const order = orderTotal(G), wage = wages(G), rent = rentOf(G), net = sales - order - wage - rent;
  G.money += net; s.total += sales; G.totalRevenue = (G.totalRevenue || 0) + sales;
  for (const b of BUNDLES) s.stock[b.id] = Math.min(WK.carry, Math.max(0, Math.round(res.left[b.id] * 100) / 100));
  const c = avg.ph * 0.6 + avg.st * 0.4, rep0 = G.rep;
  let dr = (c >= 0.92 ? WK.rep.up : c >= 0.72 ? WK.rep.mid : WK.rep.down) + INVEST.reduce((a, v) => a + (s.invest[v.id] && v.rep || 0), 0) + statOf(G, 'charm') * 0.0004;
  if (dr > 0) dr *= Math.min(1, (5 - G.rep) / 1.5);   // 5.0에 가까울수록 천천히
  G.rep = Math.max(1, Math.min(5, Math.round((G.rep + dr) * 100) / 100));
  const week = s.week, notes = settlePeople(G, rng, avg);
  G.day += 7;
  s.last = { week, sales, order, wage, rent, net, avg, rep0, rep: G.rep, served: res.days.reduce((a, d) => a + d.served, 0), cust: res.days.reduce((a, d) => a + d.cust, 0), short: res.days.some(d => d.short), notes };
  return s.last;
}

// 이번 주 큰 돌발 상황 0~1개 (정산 직전): [{ day, at(0~1), ev, who }]
export function rollEvents(G, rng) {
  const s = G.s4, n = rng() < 0.6 ? 1 : 0;
  const ok = e => !e.who || (e.who === 'any' ? s.people.length : ofKind(s, e.who).length);
  let pool = EVENTS4.filter(e => !(s.seen || []).includes(e.id) && ok(e));
  if (pool.length < n) { s.seen = []; pool = EVENTS4.filter(ok); }
  const days = [...D6].sort(() => rng() - 0.5).slice(0, n).sort();
  return pool.sort(() => rng() - 0.5).slice(0, n).map((e, i) => {
    const c = e.who ? (e.who === 'any' ? s.people : ofKind(s, e.who)) : [];
    s.seen = [...(s.seen || []), e.id];
    return { day: days[i], at: 0.3 + rng() * 0.4, ev: e.id, who: c.length ? c[Math.floor(rng() * c.length)].id : null };
  });
}
export const eventOf = id => EVENTS4.find(e => e.id === id);
