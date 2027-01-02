// 오늘의 목표 (Phaser 없이 도는 순수 로직)
// end: true인 목표는 영업이 끝날 때까지 지켜야 하고, 나머지는 달성하는 순간 보상
export const GOALS = [
  { id: 'combo',       ko: '{n}연속 콤보',          n: d => (d < 5 ? 4 : d < 9 ? 5 : 6) },
  { id: 'serve',       ko: '손님 {n}명 응대',        n: d => Math.min(20, 9 + d) },
  { id: 'noMiss',      ko: '놓친 손님 0명',          end: true },
  { id: 'noFeverMiss', ko: '피버 중 놓친 손님 0명',   end: true },
  { id: 'noWrong',     ko: '잘못 건넴 0번',          end: true },
  { id: 'noSoldOut',   ko: '품절 손님 0명',          end: true },
];

export const goalReward = day => Math.min(50000, 30000 + 2000 * (day - 1));
export const GOAL_REP = 0.1;

// 피버가 없는 단계(동네 약국)에서는 피버 목표를 뽑지 않는다
export function rollGoal(rng, day, stage = 1) {
  const list = GOALS.filter(g => g.id !== 'noFeverMiss' || stage >= 2);
  const g = list[Math.floor(rng() * list.length)];
  return { id: g.id, day, n: g.n ? g.n(day) : 0, reward: goalReward(day), done: false };
}

export const goalDef = id => GOALS.find(g => g.id === id);
export const goalText = goal => goalDef(goal.id).ko.replace('{n}', goal.n);

// stats: served, missed, feverMissed, wrong, soldOut, bestCombo
// 반환: { cur, max, ok(달성), failed(이미 실패), end(마감 판정형) }
export function goalProgress(goal, s) {
  const d = goalDef(goal.id);
  if (goal.id === 'combo') return { cur: Math.min(goal.n, s.bestCombo || 0), max: goal.n, ok: (s.bestCombo || 0) >= goal.n };
  if (goal.id === 'serve') return { cur: Math.min(goal.n, s.served), max: goal.n, ok: s.served >= goal.n };
  const v = { noMiss: s.missed, noFeverMiss: s.feverMissed || 0, noWrong: s.wrong, noSoldOut: s.soldOut || 0 }[goal.id];
  return { cur: v, max: 0, end: !!d.end, failed: v > 0, ok: v === 0 };
}
