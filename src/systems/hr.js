// 4단계 사람 관리: 채용, 스케줄, 만족도, 휴가, 면담, 퇴사, 승격 (Phaser 없이 도는 순수 로직)
import { PEOPLE, ROLES, MAXP } from '../../data/people4.js';
import { INVEST } from '../../data/events4.js';
import { freshLife } from './life.js';

export const HR = {
  startSat: 60, bossPower: 0.9,       // 약국장(나)이 모자란 약사 일손을 채워 주는 양
  lead: 0.3,                           // 관리 약사·실장이 있으면 그 조의 모자란 일손을 더 메워 줌 (팀장 효과)
  allSat: 60,                          // 총력전: 만족도가 이만큼 넘는 사람은 6일 근무
  perDay: 0.52, favMul: 1.35,            // 근무 하루 숙련도, 잘 맞는 역할이면 배수
  sat: { base: 1, fav: 3, notFav: -1, off: 3, noOff: -1, six: -7, four: 5, short: -3, vac: 10, cheer: 1.5, cheerMax: 2 },
  raise: { pct: 0.1, sat: 15, gap: 6 }, study: { price: 300000, skill: 3 }, dinner: { price: 600000, sat: 5, gap: 2 },
  vacFrom: 6, vacChance: 0.17, vacOk: 3, vacLater: -4,
  talkAt: 30, talkWeeks: 2,
  quitFrom: 7, quitChance: 0.03, quitGap: 8, notice: 4,
  fireSat: -4,
};
export const clamp100 = v => Math.max(0, Math.min(100, Math.round(v * 10) / 10));
const clamp = clamp100;
export const defOf = p => PEOPLE[p.id];
export const ofKind = (s4, kind) => s4.people.filter(p => PEOPLE[p.id].kind === kind);
export const bossOf = (s4, kind) => ofKind(s4, kind).find(p => p.boss) || null;

export function freshS4() {
  return { week: 1, people: [], apps: [], gone: [], news: 'none', order: { rx: 1, syrup: 1, otc: 1, supp: 1 }, stock: { rx: 0.3, syrup: 0.3, otc: 0.3, supp: 0.3 },
    invest: {}, dinnerWeek: -9, quitWeek: 0, auto: { ph: true, st: true }, last: null, total: 0, seen: [], prev: {}, heir: null, inbox: [], hired: 0, life: freshLife() };
}

// 새 사람의 기본 스케줄: 주 5일, 바라는 날 휴무, 잘 맞는 역할
export const baseShift = d => Array.from({ length: 6 }, (_, i) => (i === d.off ? null : d.fav));

export function newPerson(id, week, skill) {
  const d = PEOPLE[id];
  return { id, skill: skill ?? d.skill, sat: HR.startSat, wage: d.wage, since: week, shift: baseShift(d), vac: null, vacWeek: week, boss: false, talk: 0, quit: null, raiseWeek: -9, studyWeek: -9, cheer: 0 };
}
export function hire4(G, id, bonus = 0) {
  const s = G.s4, d = PEOPLE[id];
  if (ofKind(s, d.kind).length >= MAXP[d.kind] || s.people.some(p => p.id === id)) return null;
  const p = newPerson(id, s.week, clamp(d.skill + bonus));
  s.people.push(p); s.apps = s.apps.filter(a => a.id !== id); s.hired = (s.hired || 0) + 1;
  return p;
}
export function fire4(G, id) {
  const s = G.s4;
  s.people = s.people.filter(p => p.id !== id); s.gone.push(id);
  s.people.forEach(p => { p.sat = clamp(p.sat + HR.fireSat); });
}

// 이번 주 지원자: 약사 2, 직원 2. net(인맥 스탯)이 높으면 숙련도 보너스
export function rollApps(G, rng, net = 0) {
  const s = G.s4, have = new Set(s.people.map(p => p.id));
  const pool = kind => Object.keys(PEOPLE).filter(id => PEOPLE[id].kind === kind && !have.has(id) && !s.gone.includes(id) && !['oh', 'minjae'].includes(id));
  const pick = kind => {
    if (pool(kind).length < 2) s.gone = s.gone.filter(id => PEOPLE[id].kind !== kind);   // 사람이 동나면 예전 동료도 다시 지원
    return pool(kind).sort(() => rng() - 0.5).slice(0, 2).map(id => ({ id, bonus: Math.round(rng() * 6 + net * 0.25) }));
  };
  s.apps = [...pick('ph'), ...pick('st')];
}

// 휴가로 빠지는 날인지
export const onVac = (p, week, d) => !!(p.vac && p.vac.ok && p.vac.week === week && d >= p.vac.from && d < p.vac.from + p.vac.n);
export const roleAt = (p, week, d) => (onVac(p, week, d) ? null : p.shift[d]);
export const workDays = (p, week) => [0, 1, 2, 3, 4, 5].filter(d => roleAt(p, week, d)).length;

// 한 사람의 하루 일손
export function power(p, role) {
  const d = PEOPLE[p.id];
  return (0.6 + 0.9 * p.skill / 100) * (role === d.fav ? 1.15 : 1) * (0.85 + 0.25 * p.sat / 100) * (p.boss ? 1.1 : 1);
}
export const needOf4 = (s4, kind, demand) => ROLES[kind].map(r => r.need * demand * (1 - INVEST.reduce((a, v) => a + (s4.invest[v.id] && v.cut?.[r.id] || 0), 0)));

// 그날 그 조(약사/직원)의 일손 비율. 남는 일손은 3분의 1만 다른 일을 돕고, 약사 쪽은 내가 메운다
export function coverage(s4, kind, day, demand) {
  const need = needOf4(s4, kind, demand), have = ROLES[kind].map(() => 0);
  for (const p of ofKind(s4, kind)) { const r = roleAt(p, s4.week, day); if (r) have[ROLES[kind].findIndex(x => x.id === r)] += power(p, r); }
  let fill = 0, extra = 0, short = 0;
  need.forEach((n, i) => { fill += Math.min(n, have[i]); extra += Math.max(0, have[i] - n); short += Math.max(0, n - have[i]); });
  const help = Math.min(short, extra * 0.35 + (kind === 'ph' ? HR.bossPower : 0.3) + (bossOf(s4, kind) ? HR.lead : 0));
  const tot = need.reduce((a, b) => a + b, 0);
  return { rate: tot ? Math.min(1, (fill + help) / tot) : 1, need, have };
}

// 이번 주 방침: all 총력전 · bal 균형 · easy 여유
export const POLICIES = ['all', 'bal', 'easy'];
// 병원 소식에 맞는 방침 추천: 붐비는 주는 총력전, 한가한 주는 여유
export const policyHint = dayMul => { if (!dayMul) return 'bal'; const sum = dayMul.reduce((a, b) => a + b, 0); return sum >= 6.6 ? 'all' : sum <= 5.4 ? 'easy' : 'bal'; };
export const isHand = (s4, p) => p.hand === s4.week;   // 이번 주에 사장이 직접 고친 사람

// 자동 스케줄: 매주 방침에 맞춰 짠다. 이번 주에 직접 고친 사람(hand)은 건드리지 않는다
export function autoPlan(s4, kind, demandOfDay, policy = s4.policy || 'bal') {
  const all = ofKind(s4, kind), ps = all.filter(p => !isHand(s4, p)), R = ROLES[kind], D = [0, 1, 2, 3, 4, 5];
  const dem = D.map(demandOfDay), busy = [...D].sort((a, b) => dem[b] - dem[a]).slice(0, 2), calm = [...D].sort((a, b) => dem[a] - dem[b]);
  // 휴무일: 바라는 날을 우선하되, 같은 날 절반 넘게 쉬지 않게 덜 붐비는 날로 옮긴다
  const offs = Array(6).fill(0);
  all.filter(p => isHand(s4, p)).forEach(p => p.shift.forEach((r, d) => { if (!r) offs[d]++; }));
  for (const p of [...ps].sort((a, b) => a.sat - b.sat)) {
    const d = PEOPLE[p.id]; let off = d.off;
    if (policy === 'all' && p.sat >= HR.allSat) { p.shift = D.map(() => d.fav); continue; }   // 총력전: 여력 있는 사람은 6일
    if (policy === 'all' && busy.includes(off)) off = calm.find(x => !busy.includes(x) && offs[x] < Math.max(1, Math.ceil(all.length / 2))) ?? calm[0];
    else if (offs[off] >= Math.max(1, Math.ceil(all.length / 2))) off = [...D].filter(x => policy !== 'all' || !busy.includes(x)).sort((a, b) => dem[a] + offs[a] * 0.5 - dem[b] - offs[b] * 0.5)[0];
    offs[off]++;
    p.shift = D.map(i => (i === off ? null : d.fav));
  }
  balance(s4, kind, dem, ps);
  // 여유: 일손이 넉넉한 날에는 하루 더 쉬게 한다 (만족도가 낮은 사람부터, 그날 '여유'가 유지될 때만)
  if (policy === 'easy') {
    for (const p of [...ps].sort((a, b) => a.sat - b.sat)) {
      const day = calm.find(x => roleAt(p, s4.week, x)); if (day == null) continue;
      const was = p.shift[day]; p.shift[day] = null;
      if (coverage(s4, kind, day, dem[day]).rate < 0.92) p.shift[day] = was;
    }
    balance(s4, kind, dem, ps);
  }
}

// 그날 모자란 역할로 사람을 옮긴다 (ps: 옮겨도 되는 사람)
function balance(s4, kind, dem, ps) {
  const R = ROLES[kind];
  for (let d = 0; d < 6; d++) {
    const need = needOf4(s4, kind, dem[d]), on = ofKind(s4, kind).filter(p => roleAt(p, s4.week, d)), idx = p => R.findIndex(r => r.id === p.shift[d]);
    for (let k = 0; k < on.length; k++) {
      const have = R.map(() => 0); on.forEach(p => { have[idx(p)] += power(p, p.shift[d]); });
      const gap = need.map((n, i) => n - have[i]), lo = gap.indexOf(Math.max(...gap));
      if (gap[lo] < 0.45) break;
      // 옮겨도 원래 자리가 새 자리보다 덜 비는 사람
      const cand = on.filter(p => ps.includes(p) && idx(p) !== lo && gap[idx(p)] + power(p, p.shift[d]) < gap[lo]).sort((a, b) => gap[idx(a)] - gap[idx(b)] || a.skill - b.skill)[0];
      if (!cand) break;
      cand.shift[d] = R[lo].id;
    }
  }
}

// 주말 정산: 숙련도·만족도·휴가 신청·면담·퇴사. avg: {ph, st} 주간 평균 일손 비율. 알림 목록을 돌려줌
export function settlePeople(G, rng, avg) {
  const s = G.s4, w = s.week, notes = [];
  const restSat = INVEST.reduce((a, v) => a + (s.invest[v.id] && v.sat || 0), 0);
  for (const p of s.people) {
    const d = PEOPLE[p.id], S = HR.sat, days = [0, 1, 2, 3, 4, 5].map(i => roleAt(p, w, i)), n = days.filter(Boolean).length;
    const favN = days.filter(r => r === d.fav).length, was = { skill: p.skill, sat: p.sat };
    p.skill = clamp(p.skill + (favN * HR.favMul + (n - favN)) * HR.perDay * d.learn);
    let v = S.base + restSat;
    if (n) v += favN * 2 >= n ? S.fav : S.notFav;
    if (p.vac && p.vac.ok && p.vac.week === w) { v += S.vac; p.vacWeek = w; p.vac = null; }
    else { if (n >= 6) v += S.six; if (n && n <= 4) v += S.four; v += days[d.off] ? S.noOff : S.off; }   // 주 4일이면 조금 더 쉼
    if (avg[d.kind] < 0.75) v += S.short;
    v += Math.min(S.cheerMax, p.cheer) * S.cheer; p.cheer = 0;
    p.sat = clamp(p.sat + (v > 0 && p.sat > 80 ? v * 0.6 : v));   // 80이 넘으면 천천히 오름
    p.was = was;
  }
  // 퇴사: 예고 기간이 끝난 사람은 떠난다
  for (const p of [...s.people]) {
    if (!p.quit) continue;
    p.quit.left--;
    if (p.quit.left > 0) continue;
    s.people = s.people.filter(x => x !== p); s.gone.push(p.id);
    notes.push({ k: p.quit.why === 'life' ? 'leftLife' : 'leftSat', id: p.id });
    if (p.quit.why === 'life') s.heir = PEOPLE[p.id].kind;   // 후임을 추천하고 간다
  }
  for (const p of s.people) {
    const d = PEOPLE[p.id];
    if (p.boss || p.quit) continue;
    // 승격 조건: 숙련도·만족도 최대, 그 조에 책임자가 아직 없을 때
    // 승격 조건을 채우면 알려 주기만 한다 (임명은 사장이 버튼으로). 한 사람에 한 번
    if (canPromote(s, p)) { if (!p.ready) { p.ready = 1; notes.push({ k: 'promoReady', id: p.id }); } continue; }
    // 면담: 만족도가 낮으면 신청 → 2주 동안 풀어 주지 않으면 퇴사 예고
    if (p.sat < HR.talkAt) { p.talk++; if (p.talk > HR.talkWeeks) { p.quit = { left: 1, why: 'sat' }; notes.push({ k: 'quitSat', id: p.id }); } else notes.push({ k: 'talk', id: p.id }); }
    else p.talk = 0;
  }
  // 개인 사정 퇴사: 드물게, 한 번에 한 명. 승격이 가까운 사람은 제외
  if (w >= HR.quitFrom && w - s.quitWeek >= HR.quitGap && !s.people.some(p => p.quit)) {
    const c = s.people.filter(p => !p.boss && !p.talk && w - p.since >= 6 && p.skill < 85);
    if (c.length && rng() < HR.quitChance * c.length) { const p = c[Math.floor(rng() * c.length)]; p.quit = { left: HR.notice, why: 'life' }; s.quitWeek = w; notes.push({ k: 'quitLife', id: p.id }); }
  }
  s.week++;
  // 휴가 신청: 다음 주 이후 사흘. 답을 안 하면 그대로 승인
  for (const p of s.people) {
    if (p.vac && !p.vac.ok && p.vac.week <= s.week) p.vac.ok = true;
    if (p.vac || p.quit || s.week - p.vacWeek < HR.vacFrom || rng() >= HR.vacChance) continue;
    p.vac = { week: s.week + 1, from: Math.floor(rng() * 4), n: 3, ok: false, moved: false };
    notes.push({ k: 'vac', id: p.id });
  }
  return notes;
}

/* ---------- 사장이 하는 일 ---------- */
export function answerVac(p, ok) {
  if (!p.vac || p.vac.ok) return;
  if (ok) { p.vac.ok = true; p.sat = clamp(p.sat + HR.vacOk); }
  else { p.vac.week += 2; p.vac.ok = true; p.vac.moved = true; p.sat = clamp(p.sat + HR.vacLater); }   // 2주 미루고 그때 꼭 보냄
}
export const canRaise = (s4, p) => s4.week - p.raiseWeek >= HR.raise.gap;
export function raise(s4, p, talk = false) {
  p.wage = Math.round(p.wage * (1 + HR.raise.pct) / 10000) * 10000; p.raiseWeek = s4.week;
  p.sat = clamp(p.sat + HR.raise.sat + (talk ? 12 : 0)); p.talk = 0;
}
export const canStudy = (G, p) => G.money >= HR.study.price && p.studyWeek !== G.s4.week && p.skill < 100;
export function study(G, p) {
  if (!canStudy(G, p)) return false;
  G.money -= HR.study.price; p.studyWeek = G.s4.week; p.skill = clamp(p.skill + HR.study.skill); return true;
}
export const canDinner = G => G.money >= HR.dinner.price && G.s4.week - G.s4.dinnerWeek >= HR.dinner.gap && G.s4.people.length > 0;
export function dinner(G) {
  if (!canDinner(G)) return false;
  G.money -= HR.dinner.price; G.s4.dinnerWeek = G.s4.week; G.s4.people.forEach(p => { p.sat = clamp(p.sat + HR.dinner.sat); }); return true;
}
// 면담에서 고르는 약속: raise 급여 인상 | rest 이번 주 사흘 휴가 | wish 바라는 역할·휴일로
export function resolveTalk(G, p, how) {
  const s = G.s4, d = PEOPLE[p.id];
  if (how === 'raise') raise(s, p, true);
  if (how === 'rest') { p.vac = { week: s.week, from: 3, n: 3, ok: true, moved: true }; p.sat = clamp(p.sat + 22); }
  if (how === 'wish') { p.shift = baseShift(d); p.sat = clamp(p.sat + 18); }
  p.talk = 0;
}
// 승격할 수 있는지: 숙련도·만족도 최대, 그 조에 관리 약사·실장이 아직 없을 때
export const canPromote = (s4, p) => !!p && !p.boss && !p.quit && p.skill >= 100 && p.sat >= 100 && !bossOf(s4, PEOPLE[p.id].kind);
export function promote(G, id) {
  const p = G.s4.people.find(x => x.id === id);
  if (!p || p.boss) return;
  p.boss = true; p.talk = 0; p.quit = null; p.wage = Math.round(p.wage * 1.2 / 10000) * 10000;
  G.s4.auto[PEOPLE[id].kind] = true;
}
// 돌발 상황 결과. mul: 좋은 결과 배수(건강 스탯)
export function eventEffect(G, eff, p, mul = 1) {
  const s = G.s4, up = v => (v > 0 ? v * mul : v);
  if (eff.money) G.money += Math.round(up(eff.money) / 10000) * 10000;
  if (eff.rep) G.rep = Math.max(0, Math.min(5, Math.round((G.rep + up(eff.rep) * (eff.rep > 0 ? Math.min(1, (5 - G.rep) / 1.5) : 1)) * 100) / 100));
  if (eff.all) s.people.forEach(x => { x.sat = clamp(x.sat + up(eff.all)); });
  if (p && eff.sat) p.sat = clamp(p.sat + up(eff.sat));
  if (p && eff.skill) p.skill = clamp(p.skill + up(eff.skill));
}
