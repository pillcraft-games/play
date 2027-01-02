// 계절과 날씨 (M21). Phaser 없이 도는 순수 로직
// 계절: 7일마다 봄 → 여름 → 가을 → 겨울 (1일차가 봄, 봄날약국의 벚꽃)
// 날씨: 결산에서 뉴스와 함께 내일 날씨를 정한다 (G.weather). 황사 뉴스는 '황사', 폭염 뉴스는 '맑음 + 더위'

export const SEASONS = [
  { id: 'spring', ko: '봄',   tint: 0xffd6e4, sky: 0xbfe3ff },
  { id: 'summer', ko: '여름', tint: 0xc8f0c0, sky: 0x9fd8ff },
  { id: 'autumn', ko: '가을', tint: 0xffd9a8, sky: 0xc9dcf0 },
  { id: 'winter', ko: '겨울', tint: 0xd8e6ff, sky: 0xdfe8f2 },
];
export const WEATHERS = { sun: { ko: '맑음' }, rain: { ko: '비' }, snow: { ko: '눈' }, dust: { ko: '황사' } };

export const SEASON_DAYS = 7;
export const seasonIdx = day => Math.floor(Math.max(0, (day || 1) - 1) / SEASON_DAYS) % 4;
export const seasonOf = day => SEASONS[seasonIdx(day)];

// 계절에 어울리는 뉴스만 (폭염은 여름, 소풍은 봄·가을, 독감은 여름 빼고, 황사는 봄·겨울)
const NEWS_SEASON = { heat: ['summer'], picnic: ['spring', 'autumn'], flu: ['spring', 'autumn', 'winter'], dust: ['spring', 'winter'] };
export const newsFits = (id, season) => !NEWS_SEASON[id] || NEWS_SEASON[id].includes(season);

// 비·눈 확률
const WET = { spring: { rain: 0.25 }, summer: { rain: 0.35 }, autumn: { rain: 0.2 }, winter: { snow: 0.35 } };
export function rollWeather(rng, day, newsId) {
  if (newsId === 'dust') return 'dust';
  if (newsId === 'heat') return 'sun';
  const s = seasonOf(day).id, w = WET[s], r = rng();
  if (w.rain && r < w.rain) return 'rain';
  if (w.snow && r < w.snow) return 'snow';
  return 'sun';
}

// 손님 구성에 얹는 효과: gap 손님 간격 배수(클수록 덜 옴), otc 품목별 손님 배수
const SEASON_OTC = {
  spring: { kossak: 1.3, mask: 1.3, nunsiwon: 1.2 },
  summer: { coolpas: 1.5, mogittuk: 1.5, suncream: 1.5, meolmi: 1.2 },
  autumn: { momsal: 1.3, lipbalm: 1.3, handcream: 1.2 },
  winter: { coldown: 1.3, easypen: 1.3, gichim: 1.3, hotpack: 2, handcream: 1.3 },
};
const WEATHER_FX = {
  rain: { gap: 1 / 0.9, otc: { band: 1.5, coldown: 1.2, momsal: 1.2 } },
  snow: { gap: 1 / 0.85, otc: { hotpack: 2.5, coldown: 1.4, easypen: 1.4 } },
};
export function weatherMods(day, weather) {
  const otc = { ...SEASON_OTC[seasonOf(day).id] };
  const w = WEATHER_FX[weather];
  if (w) for (const [k, v] of Object.entries(w.otc)) otc[k] = (otc[k] || 1) * v;
  return { gap: w?.gap || 1, otc };
}

// 아침 인사 한 줄 (날씨 우선, 맑은 날은 계절)
const GREET = {
  rain: ['비가 오네요. 우산꽂이를 꺼내 두자.', '빗소리가 좋다. 손님들 발 미끄러지지 않게 매트를 깔자.', '비 오는 날엔 밴드 찾는 손님이 많더라.'],
  snow: ['눈이다! 약국 앞부터 쓸어 두자.', '첫눈 같은 하얀 아침. 따끈팩을 앞쪽에 꺼내 두자.', '길이 미끄럽다. 오늘은 손님들이 천천히 오겠네.'],
  dust: ['하늘이 뿌옇다. 마스크를 잘 보이는 데 두자.', '황사가 심한 날. 안약 찾는 손님이 많겠다.'],
  spring: ['벚꽃이 한창이다. 오늘도 힘내 보자!', '봄바람이 분다. 코 훌쩍이는 손님이 오겠는걸.', '꽃가루가 날리는 아침. 문은 살짝만 열어 두자.'],
  summer: ['햇볕이 쨍쨍하다. 쿨파스를 앞쪽에 두자.', '매미 소리로 여는 아침. 시원한 물 한 잔 하고 시작!', '모기가 많아지는 계절. 모기 크림 재고 확인!'],
  autumn: ['단풍이 물들었다. 일교차 큰 날엔 감기 조심.', '하늘이 높다. 오늘은 손님이 많을 것 같은 예감.', '낙엽 밟는 소리가 좋은 아침이다.'],
  winter: ['손이 꽁꽁. 따뜻한 약국을 열어 보자.', '입김이 하얗다. 감기약 손님이 많겠다.', '겨울 햇살이 따뜻하다. 오늘도 차근차근.'],
};
export function greetOf(day, weather, rng = Math.random) {
  const list = GREET[weather] || GREET[seasonOf(day).id];
  return list[Math.floor(rng() * list.length)];
}
export { GREET };
