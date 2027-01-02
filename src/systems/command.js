// 4단계 한 주 영업 = 동료 지휘 + 사건 해결 (Phaser 없이 도는 순수 로직, 화면은 Week4.js)
// 하루는 CMD.T초. 처방 손님은 접수에서 처방전을 내고 투약에서 약을 받는다. 그 사이 처방전은 조제실에서 약이 된다
// (계산은 한 줄로: 접수 → 조제실(처방전) → 투약). 일반약 손님은 일반약 코너로. 자리마다 일하는 사람 일손만큼 처리한다.
// 사장(나)은 사람을 다른 자리로 옮기거나(그날만), 사건 ❗를 눌러 해결한다.
import { PEOPLE } from '../../data/people4.js';
import { INCIDENTS, incOf } from '../../data/incidents4.js';
import { HR, roleAt, power, needOf4, bossOf, clamp100 } from './hr.js';
import { visitDay } from './life22.js';
import { LIFE } from '../../data/life.js';
import { WK, openOf4, demandAt, statOf, weekStock, dayDone, orderTotal, wages, rentOf } from './week.js';

export const CMD = {
  T: 30, open: 0.84,          // 하루 길이(초), 손님이 들어오는 시간(하루의 앞 84%)
  walk: 1.5,                  // 옮긴 사람이 새 자리까지 걷는 시간(초)
  patience: 4.5,              // 한 자리에서 이만큼 넘게 기다리면 돌아간다(초)
  speed: 1.05,                // 전체 처리 속도 배수 (simI로 맞춤)
  me: 1.3,                    // 약국장 일손
  stockDrain: 1 / 15,         // 재고 담당이 없을 때 매대가 비는 속도(1/초)
  lowStock: 0.25, lowMul: 0.7,// 매대가 이만큼 아래면 조제실·일반약이 느려짐
  hot: 4,                     // 줄이 이만큼(초) 넘게 밀린 자리에서 일하면 땀
  hotSat: -1.5,               // 하루 끝 만족도: 땀을 오래 흘림 (사장이 사람을 보내 주면 덜어짐)
  inc: [1, 2],                // 하루 사건 수
  incWait: 10,                // 사건을 이만큼(초) 안 누르면 저절로 넘어감
  incRep: 0.35,               // 사건 평판 효과 배수 (사건이 많아서 작게)
  rxAM: 0.97, rxPM: 0.3,      // 처방 손님 비율: 오전 / 오후
  autoIdle: 4, autoMax: 3,    // 팀장이 알아서 옮기기: 사장이 이만큼(초) 손을 안 대면, 하루 팀장마다 최대 몇 번
  autoSkillAt: 4,             // 건너뛸 때 팀장 특기를 쓰는 때: 가장 긴 줄이 이만큼(초) 넘게 밀릴 때
  waveAM: 1.2, wavePM: 0.5,   // 오전·오후 붐비는 세기
};

// 팀장 특기 (하루 한 번). ph 관리 약사: 집중 조제, st 실장: 줄 정리
export const SKILL = {
  ph: { id: 'focus', boost: { rx: [2, 10], give: [2, 10] } },
  st: { id: 'tidy', boost: { desk: [1.5, 8] }, calm: true, shelf: 1 },
};

// 자리: 어떤 조(ph 약사, st 직원)가 무슨 역할로 일하는지
export const STATIONS = [
  { id: 'desk', roles: { st: 'desk' } },
  { id: 'rx', roles: { ph: 'rx', st: 'help' } },
  { id: 'give', roles: { ph: 'give' } },
  { id: 'otc', roles: { ph: 'otc' } },
  { id: 'stock', roles: { st: 'stock' } },
];
export const stationOf = id => STATIONS.find(s => s.id === id);
const ROLE2ST = { desk: 'desk', rx: 'rx', help: 'rx', give: 'give', otc: 'otc', stock: 'stock' };
export const canWork = (pid, st) => pid === 'me' ? st !== 'stock' : !!stationOf(st).roles[PEOPLE[pid].kind];
const FLOW = { rx: ['desk', 'rx', 'give'], otc: ['otc'] };

// 하루 중 손님이 들어오는 세기: 오전에 크게, 오후에 한 번 더 (병원 외래 시간)
const wave = f => 1 + CMD.waveAM * Math.exp(-(((f - 0.22) / 0.13) ** 2)) + CMD.wavePM * Math.exp(-(((f - 0.64) / 0.11) ** 2));
// 처방 손님 비율: 오전은 처방, 오후는 일반약 손님이 늘어남
const rxShare = f => (f < 0.45 ? CMD.rxAM : CMD.rxPM);
// 손님 지수 1인 날, 자리마다 오는 손님 비율 (처방 손님은 접수·조제실·투약을 모두 지남)
function shares() {
  let a = 0, b = 0; for (let i = 0; i < 400; i++) { const f = (i + 0.5) / 400, w = wave(f); a += w; b += w * rxShare(f); }
  const rx = b / a; return { desk: rx, rx, give: rx, otc: 1 - rx, stock: 1 };
}

// 하루 시작
export function startDay(G, d, rng = Math.random) {
  const s = G.s4, dem = demandAt(G, d) * (0.95 + rng() * 0.1), N = Math.round(WK.cust * dem);
  // 손님 도착 시각을 미리 뽑는다
  const A = [], M = 400;
  const cdf = [0]; for (let i = 1; i <= M; i++) cdf.push(cdf[i - 1] + wave((i - 0.5) / M));
  for (let k = 0; k < N; k++) {
    const u = (k + rng()) / N * cdf[M]; let i = 1; while (cdf[i] < u) i++;
    const f = (i - 1 + (u - cdf[i - 1]) / (cdf[i] - cdf[i - 1])) / M * CMD.open;
    A.push({ at: f * CMD.T, kind: rng() < rxShare(f / CMD.open) ? 'rx' : 'otc' });
  }
  // 자리마다 하루 손님 수(예상)와 필요한 일손
  const sh = shares(), vis = Object.fromEntries(STATIONS.map(x => [x.id, WK.cust * sh[x.id]]));   // 일손이 '필요한 만큼'일 때 하루에 처리하는 손님 수
  const needPh = needOf4(s, 'ph', 1), needSt = needOf4(s, 'st', 1);
  const need = { desk: needSt[0], rx: needPh[0] + needSt[1], give: needPh[1], otc: needPh[2], stock: needSt[2] };
  const day = {
    d, dem, N, N0: N, A, next: 0, t: 0, vis, need, done: false,
    q: Object.fromEntries(STATIONS.map(x => [x.id, []])),    // 줄: 손님 {kind, step, w(이 자리에서 기다린 초)}
    credit: Object.fromEntries(STATIONS.map(x => [x.id, 0])),
    slow: {}, boost: {},                                      // 자리별 잠깐 느려짐·빨라짐 {t, mul}
    skill: {}, auto: {}, idle: 0,                             // 팀장 특기 쓴 것, 알아서 옮긴 횟수, 사장이 손 안 댄 시간
    shelf: 1, served: 0, lost: 0, lostAt: Object.fromEntries(STATIONS.map(x => [x.id, 0])),
    crew: [], inc: [], log: [], calm: (visitDay(G, d) ? LIFE.wed.calm : 1) * (openOf4(G)?.pat || 1),   // calm 손님 인내심 배수: 배우자가 놀러 온 날, 병원이 다 열리기 전(첫 6주)
  };
  for (const p of s.people) {
    const r = roleAt(p, s.week, d); if (!r) continue;
    day.crew.push({ id: p.id, p, st: ROLE2ST[r], walk: 0, busy: 0, hot: 0, fav: 0, moved: false });
  }
  // 약국장은 가장 모자란 자리에서 시작
  day.crew.push({ id: 'me', p: null, st: worst(day, true), walk: 0, busy: 0, hot: 0, fav: 0, moved: false });
  // 사건 뽑기
  const back = dueChain(s, day), n = Math.min(openOf4(G)?.inc || 9, CMD.inc[0] + (rng() < 0.5 ? 1 : 0)) - (back ? 1 : 0), used = new Set(s.incSeen || []);
  let pool = INCIDENTS.filter(e => !used.has(e.id) && okInc(day, e));
  if (pool.length < n) { s.incSeen = []; pool = INCIDENTS.filter(e => okInc(day, e)); }
  if (back) day.inc.push({ id: back.id, at: (0.16 + rng() * 0.2) * CMD.T, who: back.who || null, st: incOf(back.id).at, state: 'wait', left: CMD.incWait });   // 뒷이야기는 그날 첫 사건으로
  pool.sort(() => rng() - 0.5).slice(0, n).forEach((e, i) => {
    const at = (back ? 0.5 + rng() * 0.25 : 0.14 + (i + rng() * 0.8) * 0.6 / n) * CMD.T;
    const who = e.who ? pickWho(day, e, rng) : null;
    day.inc.push({ id: e.id, at, who, st: e.at, state: 'wait', left: CMD.incWait });
    s.incSeen = [...(s.incSeen || []), e.id];
  });
  return day;
}
// 며칠 전 사건의 뒷이야기 중 오늘 올 것 하나. 그 동료가 오늘 쉬면 다음 날로, 그만뒀으면 지운다
const absDay = (s, d) => s.week * 6 + d;
function dueChain(s, day) {
  s.chain = (s.chain || []).filter(c => incOf(c.id) && (!c.who || s.people.some(p => p.id === c.who)));
  const c = s.chain.find(x => x.due <= absDay(s, day.d) && (!x.who || day.crew.some(w => w.id === x.who)));
  if (c) s.chain = s.chain.filter(x => x !== c);
  return c;
}
const okInc = (day, e) => !e.who || day.crew.some(c => c.p && (e.who === 'any' || PEOPLE[c.id].kind === e.who) && (!e.at || c.st === e.at || e.who === 'any'));
function pickWho(day, e, rng) {
  const c = day.crew.filter(c => c.p && (e.who === 'any' || PEOPLE[c.id].kind === e.who));
  const at = c.filter(x => x.st === e.at), from = at.length ? at : c;
  return from.length ? from[Math.floor(rng() * from.length)].id : null;
}

// 자리 일손 (지금 이 순간)
export function powerAt(day, st) {
  let v = 0;
  for (const c of day.crew) {
    if (c.st !== st || c.walk > 0 || c.busy > 0) continue;
    if (c.id === 'me') { v += CMD.me; continue; }
    const role = stationOf(st).roles[PEOPLE[c.id].kind]; if (role) v += power(c.p, role);
  }
  return v;
}
// 자리 처리 속도(손님/초): 일손이 필요한 만큼이면 그 자리 하루 손님을 들어오는 시간 안에 처리
export function rateAt(day, st) {
  if (st === 'stock') return 0;
  let r = powerAt(day, st) / day.need[st] * day.vis[st] / (CMD.T * CMD.open) * CMD.speed;
  if ((st === 'rx' || st === 'otc') && day.shelf < CMD.lowStock) r *= CMD.lowMul;
  const sl = day.slow[st]; if (sl && sl.t > 0) r *= sl.mul;
  const bo = day.boost[st]; if (bo && bo.t > 0) r *= bo.mul;
  return r;
}
// 줄이 몇 초째 밀려 있는지 (대충): 줄 길이 ÷ 처리 속도
export const waitAt = (day, st) => (st === 'stock' ? (1 - day.shelf) * 8 : day.q[st].length / Math.max(0.05, rateAt(day, st)));
// 가장 밀린 자리 (약국장 자동 배치·힌트용). init: 하루 시작 전이면 일손 비율로
export function worst(day, init) {
  const ids = ['desk', 'rx', 'give', 'otc'];
  if (init) return ids.map(x => [x, powerAt(day, x) / day.need[x]]).sort((a, b) => a[1] - b[1])[0][0];
  return ids.map(x => [x, waitAt(day, x)]).sort((a, b) => b[1] - a[1])[0][0];
}

// 사람 옮기기 (그날만). 옮기는 동안은 일하지 않는다
export function move(day, id, st) {
  const c = day.crew.find(x => x.id === id);
  if (!c || c.st === st || !canWork(id, st)) return false;
  c.st = st; c.walk = CMD.walk; c.moved = true; c.hot = 0;
  day.crew.forEach(x => { if (x !== c && x.st === st) x.hot = Math.max(0, x.hot - 6); });   // 도우러 오면 그 자리 사람들 땀이 식음
  return true;
}

// dt초 진행. 돌아간 손님 수 등을 돌려줌
export function tick(day, dt) {
  if (day.done) return;
  day.t += dt;
  // 손님 도착
  while (day.next < day.A.length && day.A[day.next].at <= day.t) {
    const a = day.A[day.next++], st = FLOW[a.kind][0];
    day.q[st].push({ kind: a.kind, step: 0, w: 0 });
  }
  for (const c of day.crew) { c.walk = Math.max(0, c.walk - dt); c.busy = Math.max(0, c.busy - dt); }
  for (const k in day.slow) day.slow[k].t -= dt;
  for (const k in day.boost) day.boost[k].t -= dt;
  day.idle += dt;
  // 자리마다 처리
  for (const x of ['give', 'rx', 'desk', 'otc']) {
    const q = day.q[x], r = rateAt(day, x);
    day.credit[x] = q.length ? day.credit[x] + r * dt : 0;
    while (day.credit[x] >= 1 && q.length) {
      day.credit[x] -= 1;
      const u = q.shift(), fl = FLOW[u.kind];
      if (u.step + 1 < fl.length) { day.q[fl[u.step + 1]].push({ kind: u.kind, step: u.step + 1, w: 0 }); day.fly?.push({ from: x, to: fl[u.step + 1] }); }
      else day.served++;
    }
    // 오래 기다린 손님은 돌아간다 (문 닫는 시간 뒤 남은 손님은 끝까지 챙긴다)
    const pat = CMD.patience * (day.calm || 1) * (day.t > CMD.T * CMD.open ? 3 : 1);
    for (let i = q.length - 1; i >= 0; i--) { q[i].w += dt; if (q[i].w > pat) { q.splice(i, 1); day.lost++; day.lostAt[x]++; } }
  }
  // 매대 재고: 재고 담당 일손만큼 채우고, 손님이 나가는 만큼 빈다
  const busyNow = (day.next < day.A.length) ? 1 : 0.3, fill = powerAt(day, 'stock') / day.need.stock;
  day.shelf = Math.max(0, Math.min(1, day.shelf + CMD.stockDrain * (fill - busyNow) * dt));
  // 땀·잘 맞는 자리
  for (const c of day.crew) {
    if (!c.p || c.walk > 0) continue;
    if (waitAt(day, c.st) > CMD.hot) c.hot += dt;
  }
  // 사건: 나타나고, 오래 두면 저절로 넘어감
  for (const e of day.inc) {
    if (e.state === 'wait' && day.t >= e.at) { e.state = 'on'; day.log.push({ k: 'inc', id: e.id }); }
    else if (e.state === 'on') { e.left -= dt; if (e.left <= 0) e.state = 'late'; }
  }
  // 문 닫기: 손님이 다 들어오고 줄이 비었거나, 하루가 끝남
  const empty = STATIONS.every(x => !day.q[x.id].length);
  if (day.t >= CMD.T || (day.next >= day.A.length && empty && day.t >= CMD.T * CMD.open)) {
    for (const x of STATIONS) { day.served += day.q[x.id].length; day.q[x.id] = []; }   // 마감 뒤 남은 손님도 챙겨 보냄
    day.served += day.A.length - day.next; day.next = day.A.length;   // 마감 직전 사건으로 오던 손님도
    day.done = true;
  }
}
export const liveInc = day => day.inc.filter(e => e.state === 'on');
export const lateInc = day => day.inc.filter(e => e.state === 'late');

// 사건 해결. k: 'a' | 'b' | null(시간이 지나 저절로). 결과 효과를 돌려줌
export function resolveInc(G, day, e, k) {
  const E = incOf(e.id), O = k ? E[k] : E[E.def || 'b'], s = G.s4;
  if (O.next) s.chain = [...(s.chain || []).filter(c => c.id !== O.next.id), { id: O.next.id, due: absDay(s, day.d) + O.next.days, who: e.who || null }];
  const p = e.who && s.people.find(x => x.id === e.who), up = v => v * (v > 0 ? 1 + statOf(G, 'health') * 0.005 : 1);
  const fx = { ...O.fx }; if (fx.rep) fx.rep *= CMD.incRep; if (!k) fx.rep = (fx.rep || 0) - 0.003;
  if (fx.rep) G.rep = Math.max(1, Math.min(5, Math.round((G.rep + up(fx.rep) * (fx.rep > 0 ? Math.min(1, (5 - G.rep) / 1.5) : 1)) * 100) / 100));
  if (fx.money) G.money += fx.money;
  if (p && fx.sat) p.sat = clamp100(p.sat + up(fx.sat));
  if (p && fx.skill) p.skill = clamp100(p.skill + up(fx.skill));
  if (fx.all) s.people.forEach(x => { x.sat = clamp100(x.sat + up(fx.all)); });
  // 하루 안에서의 효과
  const who = fx.busy && day.crew.find(c => c.id === (fx.busy[0] === 'who' ? e.who : 'me'));
  if (who) who.busy = Math.max(who.busy, fx.busy[1]);
  if (fx.slow) day.slow[fx.slow[0]] = { t: fx.slow[2], mul: fx.slow[1] };
  if (fx.shelf) day.shelf = Math.max(0, Math.min(1, day.shelf + fx.shelf));
  if (fx.cust) { const t0 = day.t; for (let i = 0; i < fx.cust; i++) day.A.splice(day.next + i, 0, { at: t0 + 0.3 * i, kind: 'rx' }); day.N += fx.cust; }
  e.state = 'done'; e.pick = k;
  return { O, fx, p };
}
// 팀장 추천: 그 조에 관리 약사·실장이 있으면 더 나은 쪽에 ★
export function incRec(G, e) {
  const E = incOf(e.id), kind = e.who && e.who !== 'me' && PEOPLE[e.who] ? PEOPLE[e.who].kind : (E.at === 'desk' || E.at === 'stock' ? 'st' : 'ph');
  const lead = bossOf(G.s4, kind) || bossOf(G.s4, kind === 'ph' ? 'st' : 'ph');
  return lead ? { k: E.best, lead } : null;
}

// 하루 끝: 만족도(땀·잘 맞는 자리)와 그날 결과
export function endDay(G, day) {
  for (const c of day.crew) {
    if (!c.p) continue;
    let v = 0;
    if (c.hot > CMD.T * 0.3) v += CMD.hotSat;
    c.dsat = v; if (v) c.p.sat = clamp100(c.p.sat + v);
  }
  const rate = day.N ? Math.min(1, day.served / day.N) : 1;
  return { cust: day.N, served: day.served, lost: day.lost, rate, lostAt: day.lostAt, hot: day.crew.filter(c => c.dsat < 0).map(c => c.id) };
}

// 화면 없이 하루를 끝까지 돌린다 (자동 넘기기·시험용). bot(day, t): 매 0.25초 부름
export function runDay(G, d, rng = Math.random, bot = null) {
  const day = startDay(G, d, rng), dt = 0.25;
  while (!day.done) {
    tick(day, dt);
    if (bot) bot(G, day);
    bossAuto(G, day); bossSkillAuto(G, day);
    for (const e of lateInc(day)) resolveInc(G, day, e, null);
  }
  return { day, r: endDay(G, day) };
}

// 잘하는 사장 흉내: 가장 밀린 자리로, 옮겨도 덜 밀리는 자리의 사람을 옮김. 사건은 추천대로 바로
const gain = (day, c, st) => (c.id === 'me' ? CMD.me : power(c.p, stationOf(st).roles[PEOPLE[c.id].kind]));
const waitWith = (day, st, dp) => (st === 'stock' ? 0 : day.q[st].length / Math.max(0.05, (powerAt(day, st) + dp) / day.need[st] * day.vis[st] / (CMD.T * CMD.open) * CMD.speed));
// 지금 옮기면 좋은 사람: 가장 밀린 자리로, 옮겨도 덜 밀리는 자리의 사람 (힌트·시험용). 없으면 null
export function suggest(day, min = 2.5, only = null) {
  const ids = ['desk', 'rx', 'give', 'otc'], w = Object.fromEntries(ids.map(x => [x, waitAt(day, x)]));
  const hi = [...ids].sort((a, b) => w[b] - w[a])[0];
  if (w[hi] < min) return null;
  let best = null, bv = 0;
  for (const c of day.crew) {
    if (c.st === hi || c.walk > 0 || c.busy > 0 || !canWork(c.id, hi) || (only && !only(c))) continue;
    if (c.st === 'stock' && day.shelf < 0.7) continue;
    const from = waitWith(day, c.st, -gain(day, c, c.st)), to = waitWith(day, hi, gain(day, c, hi));
    const v = w[hi] - Math.max(from, to);
    if (v > bv + 0.5) { bv = v; best = c; }
  }
  return best ? { id: best.id, to: hi, from: best.st } : { id: null, to: hi };
}
export function smartBot(G, day) {
  for (const e of liveInc(day)) resolveInc(G, day, e, incOf(e.id).best);
  day.cool = (day.cool || 0) - 0.25; if (day.cool > 0) return;
  const m = suggest(day); if (m?.id) { move(day, m.id, m.to); day.cool = 1.5; day.idle = 0; }
}

/* ---------- 관리 약사·실장 ---------- */
// 오늘 일하는 팀장 (쉬는 날이면 null)
export const leadToday = (G, day, kind) => { const b = bossOf(G.s4, kind); return b && day.crew.some(c => c.id === b.id) ? b : null; };
export const canSkill = (G, day, kind) => !!leadToday(G, day, kind) && !day.skill[kind] && !day.done;
// 특기 쓰기
export function useSkill(G, day, kind) {
  if (!canSkill(G, day, kind)) return false;
  const k = SKILL[kind];
  for (const st in k.boost) day.boost[st] = { mul: k.boost[st][0], t: k.boost[st][1] };
  if (k.calm) for (const st in day.q) day.q[st].forEach(u => { u.w = 0; });
  if (k.shelf) day.shelf = Math.max(day.shelf, k.shelf);
  day.skill[kind] = 1;
  return true;
}
// 알아서 옮기기: 사장이 한동안 손을 안 대면, 팀장이 자기 조 사람을 가장 밀린 자리로 (하루 몇 번). 옮겼으면 {lead, id, to}
export function bossAuto(G, day) {
  if (day.idle < CMD.autoIdle) return null;
  for (const kind of ['ph', 'st']) {
    const lead = leadToday(G, day, kind);
    if (!lead || (day.auto[kind] || 0) >= CMD.autoMax) continue;
    const m = suggest(day, 2.5, c => c.p && PEOPLE[c.id].kind === kind);
    if (!m?.id || !move(day, m.id, m.to)) continue;
    day.auto[kind] = (day.auto[kind] || 0) + 1; day.idle = 0;
    return { lead, id: m.id, to: m.to, kind };
  }
  return null;
}
// 건너뛸 때 특기: 팀장 조 자리가 많이 밀리면 한 번
export function bossSkillAuto(G, day) {
  const w = Math.max(...['desk', 'rx', 'give', 'otc'].map(x => waitAt(day, x)));
  if (w < CMD.autoSkillAt) return null;
  const wr = Math.max(waitAt(day, 'rx'), waitAt(day, 'give')), wd = waitAt(day, 'desk');
  for (const kind of wr >= wd ? ['ph', 'st'] : ['st', 'ph']) if (useSkill(G, day, kind)) return kind;
  return null;
}

// 한 주를 화면 없이 (개발용 건너뛰기·시험). 결과는 settleWeek에 그대로 넘길 수 있는 모양
export function autoWeek(G, rng = Math.random, bot = null) {
  const left = weekStock(G), days = [];
  for (let d = 0; d < 6; d++) { const { day, r } = runDay(G, d, rng, bot); days.push({ ...dayDone(G, day, r.rate, left), lost: r.lost, lostAt: r.lostAt }); }
  return { days, left };
}

// 이번 주 예상 손익: 복사본으로 한 주를 지휘 없이 미리 돌려 본다 (진짜 상태는 안 바뀜, 같은 주엔 같은 결과)
export function forecastWeek(G) {
  const copy = JSON.parse(JSON.stringify(G)); let seed = 9173 + (G.s4.week || 0) * 31;
  const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const sales = autoWeek(copy, rng).days.reduce((a, d) => a + d.sales, 0), order = orderTotal(G), wage = wages(G), rent = rentOf(G);
  return { sales, order, wage, rent, net: sales - order - wage - rent };
}
