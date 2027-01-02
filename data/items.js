// 게임 속 약품은 모두 가상의 상품명입니다 (실제 상표 사용 안 함).
// ko: 화면 이름. 다른 언어는 같은 자리에 en 등을 추가.
// stage: 이 품목이 처음 나오는 약국 단계 (생략하면 1단계). 2단계 이상 품목은 { ..., stage: 2 }처럼 추가.

export const CORNERS = [
  { id: 'cold',   ko: '감기·진통',     color: 0xe0574f },
  { id: 'digest', ko: '소화·변비',     color: 0xe8a23a },
  { id: 'eye',    ko: '눈·외용',       color: 0x3f9fd8 },
  { id: 'supp',   ko: '영양제·건기식', color: 0x58b368 },
  { id: 'quasi',  ko: '의약외품',      color: 0x9a7bd0 },
  { id: 'hang',   ko: '숙취·피로',     color: 0xc9902a, stage: 2 },
  { id: 'skin',   ko: '피부·미용',     color: 0xd86a9a, stage: 3 },
];

// shape: box | bottle | tube | pouch | jar
export const OTC = [
  { id: 'coldown',  corner: 'cold',   ko: '콜다운',       shape: 'box',    color: 0xd9443b, price: 6000 },
  { id: 'easypen',  corner: 'cold',   ko: '이지펜',       shape: 'box',    color: 0xe86a3a, price: 4500 },
  { id: 'yeolttuk', corner: 'cold',   ko: '열뚝정',       shape: 'box',    color: 0xe0607a, price: 4000 },
  { id: 'mokpyeon', corner: 'cold',   ko: '목편해 트로키', shape: 'pouch',  color: 0xc9403f, price: 5000 },
  { id: 'kossak',   corner: 'cold',   ko: '코싹정',       shape: 'box',    color: 0xb8324a, price: 7000 },
  { id: 'gichim',   corner: 'cold',   ko: '기침멎 시럽',   shape: 'bottle', color: 0x9a4a32, price: 8000 },

  { id: 'sulsul',   corner: 'digest', ko: '소화술술',     shape: 'box',    color: 0xe8b23a, price: 4000 },
  { id: 'sokpyeon', corner: 'digest', ko: '속편해 겔',    shape: 'pouch',  color: 0xf0c75a, price: 5500 },
  { id: 'jangkwae', corner: 'digest', ko: '장쾌변',       shape: 'box',    color: 0xd98a2b, price: 6000 },
  { id: 'wianjeong',corner: 'digest', ko: '위안정 액',    shape: 'bottle', color: 0xe0a040, price: 3500 },
  { id: 'gasttuk',  corner: 'digest', ko: '가스뚝',       shape: 'box',    color: 0xf2a65a, price: 5000 },
  { id: 'meolmi',   corner: 'digest', ko: '멀미엔',       shape: 'box',    color: 0xd9b84a, price: 4500 },

  { id: 'malgeun',  corner: 'eye',    ko: '맑은눈 인공눈물', shape: 'box',  color: 0x6cb8e6, price: 9000 },
  { id: 'nunsiwon', corner: 'eye',    ko: '눈시원 안약',   shape: 'bottle', color: 0x3f8fd8, price: 7000 },
  { id: 'saesal',   corner: 'eye',    ko: '새살돋 연고',   shape: 'tube',   color: 0x3aa0b0, price: 8000 },
  { id: 'mogittuk', corner: 'eye',    ko: '모기뚝 크림',   shape: 'tube',   color: 0x4a7fd0, price: 6000 },
  { id: 'coolpas',  corner: 'eye',    ko: '쿨파스',       shape: 'pouch',  color: 0x5ab0e0, price: 5000 },
  { id: 'mujom',    corner: 'eye',    ko: '무좀싹 크림',   shape: 'tube',   color: 0x2f6fb8, price: 12000 },

  { id: 'vitac',    corner: 'supp',   ko: '비타파워 C',    shape: 'jar',    color: 0xf09a2a, price: 18000 },
  { id: 'omega',    corner: 'supp',   ko: '오메가플러스',  shape: 'jar',    color: 0xd8b02a, price: 25000 },
  { id: 'yusan',    corner: 'supp',   ko: '유산균365',    shape: 'box',    color: 0x58b368, price: 22000 },
  { id: 'multi',    corner: 'supp',   ko: '멀티데일리',    shape: 'jar',    color: 0x4aa080, price: 20000 },
  { id: 'cheolbun', corner: 'supp',   ko: '철분업',       shape: 'box',    color: 0xc0504a, price: 15000 },
  { id: 'lutein',   corner: 'supp',   ko: '루테인아이',    shape: 'jar',    color: 0x7ab84a, price: 24000 },

  { id: 'mask',     corner: 'quasi',  ko: '숨편한 마스크', shape: 'pouch',  color: 0xb0b8c8, price: 3000 },
  { id: 'sanitizer',corner: 'quasi',  ko: '손소독젤',     shape: 'bottle', color: 0x8ab8d0, price: 4000 },
  { id: 'band',     corner: 'quasi',  ko: '튼튼밴드',     shape: 'box',    color: 0xd8a080, price: 3000 },
  { id: 'gargle',   corner: 'quasi',  ko: '구강청결액',    shape: 'bottle', color: 0x3ab0a0, price: 6000 },
  { id: 'floss',    corner: 'quasi',  ko: '치실',         shape: 'box',    color: 0x9a7bd0, price: 3500 },
  { id: 'hotpack',  corner: 'quasi',  ko: '따끈팩',       shape: 'pouch',  color: 0xe07a5a, price: 2000 },

  // 2단계(상가 약국)부터
  { id: 'pyeondo',  corner: 'cold',   ko: '편도싹 스프레이', shape: 'bottle', color: 0xd0605a, price: 9000, stage: 2 },
  { id: 'baepyeon', corner: 'digest', ko: '배편해정',      shape: 'box',    color: 0xe8c060, price: 5000, stage: 2 },
  { id: 'hwasang',  corner: 'eye',    ko: '화상싹 겔',     shape: 'tube',   color: 0x5ac0c8, price: 9000, stage: 2 },
  { id: 'magking',  corner: 'supp',   ko: '마그네슘킹',    shape: 'jar',    color: 0x6a9ad0, price: 19000, stage: 2 },
  { id: 'handcream',corner: 'quasi',  ko: '보들 핸드크림',  shape: 'tube',   color: 0xe0a0c0, price: 7000, stage: 2 },
  { id: 'haejang',  corner: 'hang',   ko: '해장쿨 드링크',  shape: 'bottle', color: 0xe0a020, price: 5000, stage: 2 },
  { id: 'heotgae',  corner: 'hang',   ko: '헛개팡 환',     shape: 'pouch',  color: 0x8a6a3a, price: 4000, stage: 2 },
  { id: 'sukjelly', corner: 'hang',   ko: '숙취싹 젤리',   shape: 'pouch',  color: 0xf08a6a, price: 4500, stage: 2 },
  { id: 'ganbo',    corner: 'hang',   ko: '간보호 밀크씨',  shape: 'jar',    color: 0x7ab07a, price: 26000, stage: 2 },
  { id: 'pirossak', corner: 'hang',   ko: '피로싹 드링크',  shape: 'bottle', color: 0xd8b830, price: 3000, stage: 2 },
  { id: 'ampoule',  corner: 'hang',   ko: '에너지업 앰플',  shape: 'box',    color: 0xe06a3a, price: 12000, stage: 2 },

  // 3단계(메디컬빌딩 약국)부터
  { id: 'momsal',   corner: 'cold',   ko: '몸살훅 차',     shape: 'pouch',  color: 0xd87a4a, price: 8000, stage: 3 },
  { id: 'yeokryu',  corner: 'digest', ko: '역류막 정',     shape: 'box',    color: 0xc8942a, price: 8000, stage: 3 },
  { id: 'anyeon',   corner: 'eye',    ko: '온열 안대',     shape: 'pouch',  color: 0x7a9ad8, price: 9000, stage: 3 },
  { id: 'kanjeol',  corner: 'supp',   ko: '관절튼튼',      shape: 'jar',    color: 0x3f8f7a, price: 32000, stage: 3 },
  { id: 'wristband',corner: 'quasi',  ko: '손목 보호대',   shape: 'box',    color: 0x6a7a9a, price: 12000, stage: 3 },
  { id: 'cooljelly',corner: 'hang',   ko: '졸음싹 젤리',   shape: 'pouch',  color: 0x5ab08a, price: 4000, stage: 3 },
  { id: 'suncream', corner: 'skin',   ko: '햇빛막 선크림',  shape: 'tube',   color: 0xf2b84a, price: 18000, stage: 3 },
  { id: 'trouble',  corner: 'skin',   ko: '뾰루지 패치',   shape: 'pouch',  color: 0x8ac8a0, price: 5000, stage: 3 },
  { id: 'scar',     corner: 'skin',   ko: '흉터싹 겔',     shape: 'tube',   color: 0xd88ab0, price: 15000, stage: 3 },
  { id: 'lipbalm',  corner: 'skin',   ko: '촉촉 립밤',     shape: 'tube',   color: 0xe0607a, price: 6000, stage: 3 },
  { id: 'collagen', corner: 'skin',   ko: '콜라겐 스틱',   shape: 'box',    color: 0xf09ac0, price: 28000, stage: 3 },
  { id: 'scalp',    corner: 'skin',   ko: '두피시원 샴푸',  shape: 'bottle', color: 0x4a90a8, price: 16000, stage: 3 },
];

// 손 조제용 알약 (모양+색으로 구분). shape: round | oval | capsule | half
export const PILLS = [
  { id: 'w', ko: '흰 원형',   shape: 'round',   color: 0xf6f6f2 },
  { id: 'p', ko: '분홍 타원', shape: 'oval',    color: 0xf5b8c4 },
  { id: 'y', ko: '노랑 반쪽', shape: 'half',    color: 0xf2d36b },
  { id: 'b', ko: '파랑 캡슐', shape: 'capsule', color: 0x6f9fe0 },
  { id: 'o', ko: '주황 원형', shape: 'round',   color: 0xf2a65a },
  { id: 'g', ko: '연두 타원', shape: 'oval',    color: 0xb8dc8a },
  { id: 'v', ko: '보라 캡슐', shape: 'capsule', color: 0xb08ee0, stage: 2 },
  { id: 's', ko: '하늘 원형', shape: 'round',   color: 0x9fd4f0, stage: 2 },
  { id: 'r', ko: '빨강 캡슐', shape: 'capsule', color: 0xe0605a, stage: 3 },
  { id: 'm', ko: '민트 반쪽', shape: 'half',    color: 0x8fd8c0, stage: 3 },
];

// 처방 조제용 시럽 (색으로 구분)
export const SYRUPS = [
  { id: 'fever',   ko: '해열 시럽',  color: 0xf08cab },
  { id: 'cough',   ko: '기침 시럽',  color: 0x8a5a3a },
  { id: 'anti',    ko: '항생 시럽',  color: 0xf2efe0 },
  { id: 'nose',    ko: '콧물 시럽',  color: 0xf2d14b },
  { id: 'phlegm',  ko: '가래 시럽',  color: 0x9ab86a, stage: 2 },
  { id: 'gutS',    ko: '정장 시럽',  color: 0xf0b8a0, stage: 2 },
];

// 처방 외용제 (챙기기만)
export const EXTS = [
  { id: 'eyedrop', ko: '안약',     shape: 'bottle', color: 0x4a9fe0 },
  { id: 'oint',    ko: '연고',     shape: 'tube',   color: 0x3aa07a },
  { id: 'patch',   ko: '파스',     shape: 'pouch',  color: 0xe0b04a },
  { id: 'gargleR', ko: '가글',     shape: 'bottle', color: 0x3ab0b0 },
  { id: 'nasal',   ko: '코 스프레이', shape: 'bottle', color: 0x8a7ad0 },
  { id: 'cream',   ko: '보습 크림', shape: 'jar',    color: 0xe08aa0 },
  { id: 'inhaler', ko: '흡입기',   shape: 'bottle', color: 0x5a7fc0, stage: 2 },
  { id: 'eyegel',  ko: '안과 겔',  shape: 'tube',   color: 0x6ac0e8, stage: 3 },
  { id: 'lotion',  ko: '피부 로션', shape: 'bottle', color: 0xf0c8a0, stage: 3 },
];

// 메디컬빌딩 층별 안내판: 진료과가 있는 층
export const FLOORS = [['eye', 7], ['derm', 6], ['im', 5], ['ent', 4], ['os', 3], ['ped', 2]];

export const CLINICS = {
  im:  { ko: '내과' },
  ped: { ko: '소아과' },
  ent: { ko: '이비인후과' },
  os:   { ko: '정형외과' },
  derm: { ko: '피부과' },
  eye:  { ko: '안과' },
};

const all = [...OTC.map(x => ['otc', x]), ...SYRUPS.map(x => ['syrup', x]), ...EXTS.map(x => ['ext', x])];
export const byId = Object.fromEntries(all.map(([k, x]) => [k + ':' + x.id, x]));
export const find = (kind, id) => byId[kind + ':' + id];
