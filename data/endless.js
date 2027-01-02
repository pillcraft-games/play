// 무한 러시 (M21, M24 ROUND제): 속도 1.5배 고정, 맵마다 정해진 기계·직원·약사와 함께 라운드를 버틴다. 점수는 약을 받아 간 손님 수
// staff·pharm: 직원·약사가 맡는 일 (ATC는 언제나 내가), disp: 3단계 작업대 순서 (왼쪽 끝이 투약구 옆)
// guide: 처음부터 켜지는 조제 길잡이 단계, guideAfter: 이 라운드(첫 단체 손님)를 버티면 길잡이 2단계가 켜짐 (2027-01-01 사장님 요청)
// atcUp: 이 라운드부터 ATC가 n대로 늘어난다. 그 전에는 흰 천과 자물쇠로 덮여 있다 (2027-01-03 사장님 요청)
// 라운드마다 한 번, 손님 한 명 대신 그 약국의 인연 손님이 온다 (Play.js heroDue). 메디컬빌딩 약사는 인연 손님을 맡지 않는다
// atc: 기계 수, gap: 1라운드 손님 간격(ms, 게임 시간), step: 라운드마다 간격에 곱하는 값, min: 가장 짧은 간격, pat: 인내심 배수, rush: 특별 라운드에 한꺼번에 오는 손님 수
export const MAPS = [
  { id: 's1',  stage: 1, branch: null,  atc: 0, gap: 11000, step: 0.915, min: 2400, pat: 0.69, rush: 5, ko: '봄날약국',        desc: '손조제로 버티는 첫 약국', guideAfter: 5, crew: '혼자서 손조제 · ROUND 6부터 조제 길잡이', bg: 'room_s1' },
  { id: 's2a', stage: 2, branch: 's2a', atc: 1, atcUp: { round: 6, n: 2 }, gap: 6800, step: 0.91, min: 1300, pat: 0.92, rush: 4, ko: '역 앞 상가 약국',   desc: '일반약·숙취해소제 손님이 많아요', staff: ['syrup', 'ext'], guide: 2, crew: 'ATC 1대(ROUND 6부터 2대) · 직원 · 조제 길잡이', bg: 'room_s2a' },
  { id: 's2b', stage: 2, branch: 's2b', atc: 1, atcUp: { round: 6, n: 2 }, gap: 5300, step: 0.912, min: 1250, pat: 0.87, rush: 4, ko: '아파트 단지 약국',  desc: '소아과 시럽 처방이 많아요', staff: ['syrup', 'ext'], guide: 2, crew: 'ATC 1대(ROUND 6부터 2대) · 직원 · 조제 길잡이', bg: 'room_s2b' },
  { id: 's3',  stage: 3, branch: 's3',  atc: 3, gap: 3900, step: 0.95, min: 1200, pat: 1.02, rush: 5, ko: '메디컬빌딩 약국',   desc: '진료과 여섯 곳의 처방이 쏟아져요', staff: ['syrup', 'ext'], pharm: ['otc'], disp: ['powder', 'atc', 'atc2', 'atc3', 'syrup', 'ext', 'hand'], guide: 2, crew: 'ATC 3대 · 직원 · 약사(일반약) · 조제 길잡이', bg: 'bg_medical' },
];
export const mapOf = id => MAPS.find(m => m.id === id) || MAPS[0];
export const LIVES = 3, RUSH_SPEED = 1.5;
export const ROUND_MS = 60000;            // 게임 시간. 1.5배라 실제로는 40초
export const SPECIAL = 5;                 // 5라운드마다 단체 손님. 버티면 하트 하나 회복
export const roundOf = ms => 1 + Math.floor(ms / ROUND_MS);
export const isSpecial = r => r % SPECIAL === 0;
// 난이도 목표 (12-29): 보통 5분, 아무리 잘해도 10분. 로봇 t202의 k50이 보통, k30이 사장님 실력, k10이 거의 완벽
// 막판: LATE라운드(실제 7분 20초)부터 손님이 급해진다. 아무리 잘해도 10분(15라운드 끝) 안에 끝나게
export const LATE = 12, LATE_GAP = 0.85, LATE_PAT = 0.72;
const late = r => Math.max(0, r - LATE + 1);
export const endlessGap = (m, r, rng = Math.random) => Math.max(m.min, m.gap * m.step ** (r - 1)) * LATE_GAP ** late(r) * (0.75 + rng() * 0.5);
// 인연 손님이 오는 때: 라운드의 15~60% 사이 아무 때나
export const heroAt = (r, rng = Math.random) => (r - 1 + 0.15 + rng() * 0.45) * ROUND_MS;
export const rushOf = (m, r) => m.rush + Math.floor(r / SPECIAL) - 1;
// 난이도 일차(알약 종류·일수가 늘고 덜 기다림)와 인내심 배수
export const endlessDay = r => Math.min(20, 3 + r);
export const endlessPat = (m, r) => (m.pat || 1) * Math.max(0.6, 1 - 0.02 * (r - 1)) * LATE_PAT ** late(r);
// 라운드가 오를수록 뜨거워지는 색 (위쪽 띠, 글씨)
const HEAT = [[0x0e4f50, '#8ff0dc'], [0x1f5a7a, '#9fdcff'], [0x4a3f8a, '#cbb8ff'], [0x7a2f6a, '#ffb0e0'], [0x9a3a2a, '#ffc08a'], [0xa81c1c, '#ffe27a']];
export const heatOf = r => HEAT[Math.min(HEAT.length - 1, Math.floor((r - 1) / 2))];
