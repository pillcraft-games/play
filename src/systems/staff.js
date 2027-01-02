// 직원 숙련도와 할 수 있는 일 (Phaser 없이 도는 순수 로직)
import { STAFF, PHARM, WORKERS, pharmIdOf } from '../../data/staff.js';
import { HEROINES } from '../../data/love.js';

// 직원 정보 (직원 히로인이거나 3단계 일반 직원)
export const workerDef = id => HEROINES[id] || WORKERS[id];
export const wageOf = id => WORKERS[id]?.wage ?? STAFF.wage;
export const learnOf = id => WORKERS[id]?.learn ?? 1;

export const clampSkill = v => Math.max(0, Math.min(100, Math.round(v * 10) / 10));

// 숙련도로 할 수 있는 일인지
export const canDo = (skill, id, T = STAFF) => T.skills.some(s => s.id === id && skill >= s.at);

// 열린 기능 수, 다음 기능 (없으면 null)
export const levelOf = (skill, T = STAFF) => T.skills.filter(s => skill >= s.at).length;
export const nextSkill = (skill, T = STAFF) => T.skills.find(s => skill < s.at) || null;

// 작업 시간: 숙련도에 따라 빨라짐
export function taskTime(kind, skill) {
  const [a, b] = STAFF.time[kind];
  return Math.round(a + (b - a) * Math.min(1, skill / 100));
}

// 오늘 출근하는지 (채용한 다음 영업일부터)
export const works = (G, day = G.day) => !!(G.staff && day >= G.staff.startDay && (G.stage || 1) >= 2);

// 채용
export function hire(G, id) {
  G.staff = { id, skill: WORKERS[id]?.skill || 0, hiredDay: G.day, startDay: G.day };
}

// 고용 약사 (3단계부터)
export const pharmWorks = (G, day = G.day) => !!(G.pharmacist && day >= G.pharmacist.startDay && (G.stage || 1) >= 3);
export function hirePharm(G) {
  G.pharmacist = { id: pharmIdOf(G), skill: 0, hiredDay: G.day, startDay: G.day };
}
export const lerpSkill = ([a, b], skill) => a + (b - a) * Math.min(1, skill / 100);
