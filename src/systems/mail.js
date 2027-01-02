// 감사 편지 (M21, Phaser 없이 도는 순수 로직)
// G.mail = { list: [{ id, day, read }], next: 다음 편지가 올 수 있는 일차 }. 1~3단계는 사흘에 한 번쯤, 4단계는 매주
import { LETTERS } from '../../data/letters.js';
import { isPerfect } from './reviews.js';

export const mailOf = G => (G.mail = G.mail || { list: [], next: 3 });
export const letterOf = id => LETTERS.find(l => l.id === id);
export const unread = G => mailOf(G).list.filter(m => !m.read && letterOf(m.id)).length;
export const MAIL_REP = 0.05;

export function mailTags(weather, s, G) {
  const T = [];
  if (isPerfect(s)) T.push('perfect');
  if (s.missed >= 3 || s.wrong >= 2) T.push('rough');
  if (weather === 'rain') T.push('rain'); if (weather === 'snow') T.push('cold');
  if (s.served >= 25) T.push('busy');
  if (s.ped >= 4) T.push('peds'); if (s.otc >= 9) T.push('otc');
  if (Object.values(s.love || {}).some(v => v.visited || v.staff) && Object.values(G.love || {}).some(h => h.ep >= 3)) T.push('love');
  if (mailOf(G).list.length >= 4) T.push('mom');
  return T;
}

// 편지 한 통을 편지함에 넣는다. 받은 적 없는 편지 중 오늘 기록에 맞는 것 먼저, 없으면 아무 날이나 어울리는 것
export function rollLetter(G, tags, gap = 3, rng = Math.random) {
  const m = mailOf(G);
  if (G.day < m.next) return null;
  const left = tag => LETTERS.filter(l => l.tag === tag && !m.list.some(x => x.id === l.id));
  const fit = tags.flatMap(left), any = left('any'), pool = fit.length && (rng() < 0.75 || !any.length) ? fit : any;
  if (!pool.length) return null;
  const l = pool[Math.floor(rng() * pool.length)];
  m.list.push({ id: l.id, day: G.day, read: 0 }); m.next = G.day + gap;
  return l;
}
