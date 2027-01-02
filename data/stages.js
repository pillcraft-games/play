// 약국 규모(단계)표. 단계가 오를 때마다 ATC를 한 대씩 더 둘 수 있다.
// 품목(data/items.js)의 stage 값이 지금 단계 이하인 것만 손님 주문·발주에 나온다 (stage가 없으면 1단계).
// rent: 하루 임대료·관리비, gapMul: 손님 간격 배수(작을수록 붐빔), rxMul: 조제료 배수(큰 건물일수록 어려운 처방)
export const STAGES = [
  { id: 1, ko: '동네 약국',        atcMax: 1, rent: 30000,  gapMul: 1 },
  { id: 2, ko: '상가 약국',        atcMax: 2, rent: 60000,  gapMul: 0.85, rxMul: 1.95 },
  { id: 3, ko: '메디컬빌딩 약국',  atcMax: 3, rent: 100000, gapMul: 0.68, rxMul: 2.6 },
  { id: 4, ko: '대학병원 문전약국', atcMax: 4, rent: 250000, gapMul: 0.55, rxMul: 1.6 },
];

// 메디컬빌딩(3단계)은 첫날 쉽게 시작해 날이 갈수록 어려워진다
// from: 이 약국에 온 지 며칠째부터, gap: 손님 간격 배수(클수록 한가함), pat: 기다려 주는 시간 배수
// clinics: 처방이 나오는 진료과, rush: 진료 종료로 몰리는 시각(하루 중 비율), powder: 가루약, days: 처방 일수, note: 그날 아침 안내(i18n)
export const RAMP3 = [
  { from: 1,  gap: 1.9,  pat: 1.6,  clinics: ['im', 'ped', 'ent'], rush: [], powder: false, days: [2, 3], note: 'ramp1' },
  { from: 2,  gap: 1.65, pat: 1.4,  clinics: ['im', 'ped', 'ent', 'derm', 'eye'], rush: [], powder: false, days: [2, 3], note: 'ramp2' },
  { from: 3,  gap: 1.42, pat: 1.3,  clinics: null, rush: [0.5], powder: false, days: [2, 3], note: 'ramp4' },
  { from: 6,  gap: 1.22, pat: 1.15, clinics: null, rush: [0.5], powder: true, days: [2, 3, 5], note: 'ramp6' },
  { from: 8,  gap: 1.1,  pat: 1.05, clinics: null, rush: [0.3, 0.72], powder: true, days: [3, 5, 7], note: 'ramp9' },
  { from: 13, gap: 1,    pat: 1,    clinics: null, rush: [0.3, 0.72], powder: true, days: [3, 5, 7], note: 'ramp13' },
];
// 이 약국에 온 지 며칠째인지 (첫 영업일 = 1)
export const stageDays = G => G.day - (G.stageDay ?? 0) + 1;
export const rampOf = G => ((G.stage || 1) === 3 ? RAMP3.filter(r => stageDays(G) >= r.from).pop() || RAMP3[0] : null);

export const stageOf = n => STAGES.find(s => s.id === n) || STAGES[0];
export const openItems = (list, stage = 1) => list.filter(x => (x.stage || 1) <= stage);
