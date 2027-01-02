// 3단계(메디컬빌딩 약국) 배치: 위에서 내려다보는 화면 (1280×720 기준 x, y 좌표)
// 매대 자리 7곳(위쪽 벽), 조제 작업대 자리 7곳(아래쪽 벽). 준비 모드 "배치"에서 같은 종류끼리 자리를 바꾼다
const shelf = i => ({ x: 320 + i * 146, y: 332, bx: 320 + i * 146, by: 262, w: 130, h: 92 });
const desk = i => ({ x: 542 + i * 113, y: 566, bx: 542 + i * 113, by: 630, w: 104, h: 84 });

export const DEFAULT_LAYOUT = {
  otc: ['otc_cold', 'otc_digest', 'otc_eye', 'otc_supp', 'otc_quasi', 'otc_hang', 'otc_skin'],
  disp: ['hand', 'atc', 'atc2', 'atc3', 'syrup', 'ext', 'powder'],
};
export const DEF = {
  otc_cold: { type: 'otc', corner: 'cold' }, otc_digest: { type: 'otc', corner: 'digest' }, otc_eye: { type: 'otc', corner: 'eye' },
  otc_supp: { type: 'otc', corner: 'supp' }, otc_quasi: { type: 'otc', corner: 'quasi' }, otc_hang: { type: 'otc', corner: 'hang' }, otc_skin: { type: 'otc', corner: 'skin' },
  hand: { type: 'hand', ko: '손 조제' }, atc: { type: 'atc', n: 0, ko: 'ATC' }, atc2: { type: 'atc', n: 1, ko: 'ATC2' }, atc3: { type: 'atc', n: 2, ko: 'ATC3' },
  syrup: { type: 'syrup', ko: '시럽' }, ext: { type: 'ext', ko: '외용제' }, powder: { type: 'powder', ko: '가루약' },
};
export const stationKo = (id, corners) => DEF[id].ko || corners.find(c => c.id === DEF[id].corner).ko;

// 저장된 배치가 올바르면 쓰고, 아니면 기본 배치
export function cleanLayout(l) {
  const ok = k => Array.isArray(l?.[k]) && l[k].length === DEFAULT_LAYOUT[k].length && DEFAULT_LAYOUT[k].every(id => l[k].includes(id));
  return { otc: [...(ok('otc') ? l.otc : DEFAULT_LAYOUT.otc)], disp: [...(ok('disp') ? l.disp : DEFAULT_LAYOUT.disp)] };
}

export const COUNTER = { x: 468, y: 470, bx: 420, by: 470, w: 46, h: 200, pay: { x: 374, y: 470 } };
// 통로 가운데 진열대 (돌아서 가야 함)
export const ISLANDS = [{ x: 716, y: 446, w: 190, h: 48 }, { x: 1030, y: 446, w: 190, h: 48 }];

const spots = [];
for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) spots.push({ x: 318 - c * 86, y: 446 + r * 107 });

export function layout3(custom) {
  const l = cleanLayout(custom);
  return {
    name: null, top: true, chairs: 12, spots,
    door: { x: -24, y: 600 },
    stations: [
      ...l.otc.map((id, i) => ({ id, ...DEF[id], ...shelf(i) })),
      { id: 'counter', type: 'counter', ...COUNTER },
      ...l.disp.map((id, i) => ({ id, ...DEF[id], ...desk(i) })),
    ],
    staffHome: { x: 880, y: 530 }, pharmHome: { x: 560, y: 372 },
  };
}
// 걸을 수 있는 범위와 막힌 곳
export const FLOOR = { x0: 22, y0: 322, x1: 1258, y1: 664 };
const box = o => ({ x0: o.x - o.w / 2, y0: o.y - o.h / 2, x1: o.x + o.w / 2, y1: o.y + o.h / 2 });
export const SOLID = [
  box({ x: COUNTER.bx, y: COUNTER.by, w: COUNTER.w, h: COUNTER.h }),
  ...ISLANDS.map(box),
  { x0: 490, y0: 588, x1: 1280, y1: 720 },   // 조제 작업대 줄
];
