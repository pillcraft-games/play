import { layout3 } from './layout3.js';

// 약국 배치 (게임 화면 1280×720 기준 x 좌표). 단계마다 따로 둔다
export const FEET = 652;   // 캐릭터 발 위치
export const WALL = 600;   // 벽과 바닥 경계

// 1단계 동네 약국
export const LAYOUT = {
  name: '봄날약국',   // 어머니 약국 이름 (도입부 스토리에 등장)
  door: 36,
  spots: [108, 161, 215, 268, 336, 392, 448, 504],   // 대기 자리 (앞 4개는 의자, 나머지는 서서 대기)
  chairs: 4,
  seatY: 573,   // 그림 속 의자 좌석 윗면 (손님이 앉는 높이)
  stations: [
    { id: 'otc_cold',   type: 'otc', corner: 'cold',   x: 336, w: 88 },
    { id: 'otc_digest', type: 'otc', corner: 'digest', x: 430, w: 88 },
    { id: 'otc_eye',    type: 'otc', corner: 'eye',    x: 524, w: 88 },
    { id: 'otc_supp',   type: 'otc', corner: 'supp',   x: 618, w: 88 },
    { id: 'otc_quasi',  type: 'otc', corner: 'quasi',  x: 712, w: 88 },
    { id: 'counter',    type: 'counter', x: 826, w: 112 },
    { id: 'hand',       type: 'hand',    x: 968, w: 92 },
    { id: 'atc',        type: 'atc',     x: 1058, w: 78, n: 0 },
    { id: 'syrup',      type: 'syrup',   x: 1142, w: 80 },
    { id: 'ext',        type: 'ext',     x: 1228, w: 82 },
  ],
  partition: 900,
};

// 2단계 상가 약국: 일반약 코너 6개, ATC 2대, 직원 자리. 간판은 플레이어가 지은 약국 이름
export const LAYOUT2 = {
  name: null,
  door: 36,
  spots: [102, 148, 195, 242, 336, 392, 448, 504],
  chairs: 4,
  seatY: 580,
  stations: [
    { id: 'otc_cold',   type: 'otc', corner: 'cold',   x: 300, w: 80 },
    { id: 'otc_digest', type: 'otc', corner: 'digest', x: 384, w: 80 },
    { id: 'otc_eye',    type: 'otc', corner: 'eye',    x: 468, w: 80 },
    { id: 'otc_supp',   type: 'otc', corner: 'supp',   x: 552, w: 80 },
    { id: 'otc_quasi',  type: 'otc', corner: 'quasi',  x: 636, w: 80 },
    { id: 'otc_hang',   type: 'otc', corner: 'hang',   x: 720, w: 80 },
    { id: 'counter',    type: 'counter', x: 818, w: 100 },
    { id: 'hand',       type: 'hand',    x: 924, w: 76 },
    { id: 'atc',        type: 'atc',     x: 1000, w: 64, n: 0 },
    { id: 'atc2',       type: 'atc',     x: 1070, w: 64, n: 1 },
    { id: 'syrup',      type: 'syrup',   x: 1146, w: 74 },
    { id: 'ext',        type: 'ext',     x: 1232, w: 80 },
  ],
  partition: 880,
  staffHome: 1110,   // 직원이 쉬는 자리
};

// 3단계부터는 위에서 내려다보는 배치 (custom: 준비 모드에서 바꾼 자리)
export const layoutOf = (stage, custom) => (stage >= 3 ? layout3(custom) : stage >= 2 ? LAYOUT2 : LAYOUT);
// 영업 장면 이름: 1·2단계는 옆에서 보는 화면, 3단계부터 위에서 보는 화면
export const playScene = G => ((G?.stage || 1) >= 3 ? 'PlayTop' : 'Play');
