// 내일의 뉴스(수요 예보). 준비 모드에서 미리 알려 주고, 다음 날 손님 구성이 바뀐다.
//  otc: 품목별 손님 배수, corner: 코너 전체 배수, rxRate/pedRate: 처방·소아과 비율 덮어쓰기
import { OTC } from './items.js';

export const NEWS = [
  { id: 'dust',   ko: '황사 주의보!',         desc: '마스크·손소독젤·안약 찾는 손님이 늘어요', otc: { mask: 4, sanitizer: 4, nunsiwon: 4, malgeun: 4 } },
  { id: 'flu',    ko: '독감 유행!',           desc: '감기약 손님과 내과 처방이 늘어요',       corner: { cold: 3 }, rxRate: 0.6, pedRate: 0.3 },
  { id: 'heat',   ko: '폭염 특보!',           desc: '쿨파스·모기 크림·멀미약이 잘 팔려요',   otc: { coolpas: 4, mogittuk: 4, meolmi: 4 } },
  { id: 'gut',    ko: '장염 유행!',           desc: '소화·변비 코너 손님이 늘어요',           corner: { digest: 3 } },
  { id: 'expo',   ko: '건강 박람회 개최!',     desc: '영양제 찾는 손님이 늘어요',             corner: { supp: 3 } },
  { id: 'pedOff', ko: '소아과 원장님 휴가',    desc: '소아과 처방이 없는 대신 일반약 손님이 늘어요', pedRate: 0, rxRate: 0.4 },
  { id: 'picnic', ko: '소풍 시즌!',           desc: '멀미약·밴드·모기 크림이 잘 팔려요',     otc: { meolmi: 4, band: 4, mogittuk: 4 } },
];

export const NEWS_FROM = 2;      // 이 일차부터 뉴스가 나옴
export const NEWS_CHANCE = 0.6;  // 뉴스가 나올 확률

export const newsOf = id => NEWS.find(n => n.id === id) || null;

// 손님 생성용 효과
export function newsMods(id) {
  const n = newsOf(id);
  if (!n) return {};
  const otc = {};
  for (const p of OTC) {
    const m = (n.corner?.[p.corner] || 1) * (n.otc?.[p.id] || 1);
    if (m !== 1) otc[p.id] = m;
  }
  return { otc, rxRate: n.rxRate, pedRate: n.pedRate };
}

// 그날 손님 구성: 매물 성격(listing.mods) 위에 뉴스 효과를 얹는다. 뉴스의 처방 비율이 있으면 그걸 쓴다
export function dayMods(newsId, listing, stage = 1) {
  const n = newsMods(newsId), b = listing?.mods || {};
  const otc = { ...(n.otc || {}) };
  if (b.corner) for (const p of OTC) { const m = b.corner[p.corner]; if (m) otc[p.id] = (otc[p.id] || 1) * m; }
  return {
    stage, otc,
    rxRate: n.rxRate ?? b.rxRate, pedRate: n.pedRate ?? b.pedRate,
    entRate: n.pedRate === 0 ? (b.entRate || 0) + (b.pedRate || 0) : b.entRate,
    clinics: b.clinics ? { ...b.clinics, ...(n.pedRate === 0 ? { ped: 0 } : {}), ...(newsId === 'flu' ? { im: b.clinics.im * 2 } : {}) } : undefined,
  };
}

// 수요가 느는 일반약 id 목록 (발주 표의 "수요↑" 표시)
export const boosted = id => new Set(Object.keys(newsMods(id).otc || {}));

// fits: 이 뉴스가 지금 계절에 어울리는지 (src/systems/weather.js newsFits)
export function rollNews(rng, day, fits = () => true) {
  if (day < NEWS_FROM || rng() >= NEWS_CHANCE) return null;
  const list = NEWS.filter(n => fits(n.id));
  return list[Math.floor(rng() * list.length)].id;
}
