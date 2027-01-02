// 손님 리뷰 고르기 (M21, Phaser 없이 도는 순수 로직)
// dayTags: 그날(1~3단계) 기록 → 묶음 이름, weekTags: 4단계 한 주. pickReviews: 그중 세 개
import { REVIEWS, REVIEWERS } from '../../data/reviews.js';
import { seasonOf } from './weather.js';

const shuffle = (rng, a) => a.map(x => [rng(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);

export const isPerfect = s => s.served >= 10 && !s.missed && !s.wrong && !s.soldOut;

// 눈에 띄는 일부터 차례로 (앞쪽일수록 먼저 뽑힌다)
export function dayTags(day, weather, s) {
  const T = [];
  if (isPerfect(s)) T.push('perfect');
  if (s.missed >= 4) T.push('manymiss'); if (s.missed) T.push('missed');
  if (s.wrong) T.push('wrong'); if (s.soldOut) T.push('soldout');
  if (s.bestCombo >= 8) T.push('combo');
  if (weather === 'rain' || weather === 'snow') T.push(weather);
  if (s.served >= 25) T.push('busy'); else if (s.served <= 7) T.push('quiet');
  if (s.fever) T.push('fever');
  if (Object.values(s.love || {}).some(v => v.served)) T.push('love');
  if (s.pharm) T.push('pharm'); if (s.staff) T.push('staff');
  T.push(seasonOf(day).id);
  return T;
}
export const weekTags = rate => [rate >= 0.92 ? 'w4good' : rate >= 0.8 ? 'w4mid' : 'w4bad'];

// 세 개: 특별한 묶음에서 두 개, 나머지는 아무 날이나 어울리는 것. G.revSeen에 최근 것을 적어 되풀이를 줄인다
export function pickReviews(G, tags, rng = Math.random) {
  const seen = G.revSeen = G.revSeen || [], out = [], names = shuffle(rng, REVIEWERS);
  const take = tag => {
    const list = REVIEWS[tag].map((r, i) => [tag + i, r]).filter(([k]) => !out.some(o => o.k === k));
    const fresh = list.filter(([k]) => !seen.includes(k)), [k, r] = shuffle(rng, fresh.length ? fresh : list)[0] || [];
    if (k) out.push({ k, star: r[0], text: r[1], name: names[out.length] });
  };
  const T = tags.slice(0, 1).concat(shuffle(rng, tags.slice(1)));
  if (T[0]) take(T[0]);
  take(T[1] || T[0] || 'any');
  while (out.length < 3) take('any');
  out.forEach(o => seen.push(o.k));
  G.revSeen = seen.slice(-40);
  return shuffle(rng, out);
}
