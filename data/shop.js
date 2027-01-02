// 준비 모드 상점 물건과 약국마켓 매물. 이름·가격·효과는 여기서 바꾼다.

export const SHOP = [
  { id: 'atc',   ko: 'ATC 자동 조제기', price: 1000000, desc: '알약 처방을 맡기면 혼자 포장해요. 그동안 다른 일을 할 수 있어요.' },
  // 두 번 사서 키우는 물건 (levels). G.owned.guide = 산 단계
  { id: 'guide', ko: '조제 길잡이', price: 200000, desc: '손 조제 때 넣을 알약 통에 금색 테두리가 켜져요.',
    levels: [{ price: 200000, desc: '손 조제 때 넣을 알약 통에 금색 테두리가 켜져요.' }, { price: 500000, desc: '3포만 직접 만들면 나머지 포는 저절로 채워져요.' }] },
  { id: 'chair', ko: '대기 의자·TV',    price: 300000,  desc: '손님이 25% 더 오래 기다려 줘요.' },
  { id: 'shoes', ko: '편한 신발',       price: 150000,  desc: '약사 이동 속도가 20% 빨라져요.' },
  { id: 'light', ko: '진열대 조명·광고판', price: 400000, desc: '일반약 손님이 10% 늘고, 일반약을 10% 비싸게 팔아요.' },
];
// M21: '약국 꾸미기'를 뺐다. 예전에 산 저장은 불러올 때 쓴 돈을 돌려준다 (src/main.js norm)
export const OLD_DECOR = [100000, 200000, 400000];

export const EFFECT = {
  chairPatience: 1.25,  // 손님 인내심 배수
  shoesWalk: 1.2,       // 약사 이동 속도 배수
  lightOtc: 1.1,        // 진열대 조명: 일반약 손님 배수
  lightPrice: 1.1,      // 진열대 조명: 일반약 값 배수
  guidePacks: 3,        // 조제 길잡이 Lv2: 이만큼 직접 만들면 나머지 포는 저절로
  atcBase: 6000,        // ATC 작업 시간 = 기본 + 포당
  atcPerPack: 1000,
};

// 약국마켓(가상의 매물 사이트). stage 2 매물을 사면 1단계 클리어
// defName: 약국 이름을 비워 두면 쓰는 이름, bg: 대사 장면 배경
// mods: 손님 구성 (rxRate 처방 비율, pedRate·entRate 처방 중 소아과·이비인후과 비율, corner 코너별 손님 배수)
export const LISTINGS = [
  { id: 's2a', stage: 2, ko: '역 앞 상가 1층 약국', area: '지하철역 3번 출구 앞 · 23평', feat: '유동 인구 많음 · 일반약·숙취해소제 손님 ↑', price: 2400000, color: 0x5a8fd0,
    defName: '새봄약국', bg: 'bg_station', mods: { rxRate: 0.45, pedRate: 0.25, entRate: 0.4, corner: { hang: 2 } } },
  { id: 's2b', stage: 2, ko: '아파트 단지 상가 약국', area: '1,200세대 단지 정문 · 20평', feat: '단골 손님 많음 · 소아과 처방 ↑', price: 2200000, color: 0x58b368,
    defName: '봄빛약국', bg: 'bg_apt', mods: { rxRate: 0.6, pedRate: 0.6, entRate: 0.1 } },
  { id: 's3',  stage: 3, ko: '메디컬빌딩 1층 약국', area: '병원 6곳이 입점한 8층 건물 · 60평', feat: '처방 손님 아주 많음 · 약사 고용 · 넓은 약국', price: 9000000, color: 0x9a7bd0,
    defName: '한마음약국', bg: 'bg_medical', mods: { rxRate: 0.6, clinics: { im: 1, ped: 0.9, ent: 0.7, os: 1, derm: 0.8, eye: 0.7 } } },
  { id: 's4',  stage: 4, ko: '대학병원 문전약국', area: '대학병원 정문 바로 앞 · 200평', feat: '직접 조제하는 대신 여러 약사·직원을 이끌어요', price: 12000000, color: 0xe0574f,
    defName: '큰마음약국', bg: 'bg_univ' },
];
export const listingOf = id => LISTINGS.find(l => l.id === id) || null;
