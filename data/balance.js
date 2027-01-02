// 게임 수치 (실제 조제료·약가와 무관). 시뮬레이션으로 조정.
export const B = {
  fastTip: 0.1,          // 빠른 손 보너스: 하루 내내 1.5배면 팁·콤보의 10%
  dayMs: 120000,          // 하루 영업 2분 (09:00~18:00)
  firstSpawn: 2000,
  // 1~easyDays일차는 적응 기간: 손님 간격·인내심이 그대로이고, 그 뒤부터 어려워짐
  easyDays: 4,
  gapBase: 9000, gapMin: 5400, gapPerDay: 700, gapJitter: 0.35,
  // 피버 타임: 약국 단계별로 하루 중 비율 위치에서 시작 (동네 약국은 없음)
  fever: { dur: 15000, gap: 2600, payMul: 1.3, warn: 4000, byStage: { 1: [], 2: [0.45], 3: [0.3, 0.72], 4: [0.25, 0.5, 0.78] } },
  rxRate: 0.55,           // 처방 손님 비율
  pedRate: 0.4,           // 처방 중 소아과 비율
  patience: { otc: 45000, rx: 80000 },
  patiencePerItem: 12000,
  patienceDayCut: 0.02, patienceCutMax: 0.3,
  walk: { player: 420, top: 370, cust: 170 },
  // 손 조제: 한 포의 알약 수 (일차가 지날수록 증가). 포 개수 = 처방 일수
  pills: { min: 2, max: 4, everyDays: 4, dupChance: 0.25 },
  // 일차별로 나올 수 있는 알약 처방 일수 (from 일차부터 적용)
  rxDays: [{ from: 1, days: [2, 3] }, { from: 5, days: [2, 3, 5] }, { from: 9, days: [3, 5, 7] }],
  pourRate: 3.2, syrupMax: 10, syrupTol: 0.6,
  rxBase: 5000, rxItem: { oral: 4500, syrup: 3000, ext: 2000, powder: 5500 },
  // 가루약(3단계부터): 소아과 처방에 섞일 확률, 다 갈 때까지 막자를 돌리는 바퀴 수, 너무 빠른 속도(초당 바퀴)
  powder: { chance: 0.6, turns: 5, tooFast: 3.4 },
  // 메디컬빌딩: 진료 종료 안내판 불이 켜지고 손님이 몰리기까지, 몰리는 손님 중 그 과의 비율
  rush: { warn: 6000, share: 0.7 },
  tipMax: 0.2,
  comboWindow: 15000, comboBonus: 500,
  // 집중 모드 (M25): max 단계별 게이지 크기, serve·combo·perfect 채우는 양, dur 이어지는 시간(ms), walk 걸음 배수, tip 팁 배수
  focus: { max: [120, 170, 240], serve: 9, combo: 1.5, comboMax: 8, perfect: 8, good: 3, dur: 8000, walk: 1.6, tip: 2 },
  perfectTip: 300,        // PERFECT 하나마다 더 받는 팁
  syrupPerfect: 0.22,     // 시럽 PERFECT 범위(±mL). 통과 기준 syrupTol은 그대로
  rep: { start: 3, serve: 0.04, fast: 0.07, miss: -0.25, wrong: -0.12, soldOut: -0.05 },
  trayMax: 6,
  startMoney: 300000,
  rent: 30000,            // 하루 임대료·관리비
  // 원가: 일반약은 판매가 비율, 나머지는 단위(정·mL·개)당 원
  cost: { otcRate: 0.6, pill: 40, syrup: 60, ext: 800 },
  // 재고: 시작량, 주문 단위, "부족한 것 채우기" 최소량과 기준 일수
  stock: {
    start: { otc: 2, pill: 60, syrup: 50, ext: 3 },
    unit:  { otc: 1, pill: 100, syrup: 50, ext: 1 },
    min:   { otc: 2, pill: 60, syrup: 30, ext: 2 },
    fillDays: 2,
    // 메디컬빌딩 첫날: 엄마가 보낸 개업 축하 약 상자 (이만큼보다 적은 약만 채움)
    open3: { otc: 4, pill: 180, syrup: 80, ext: 10 },
  },
};
