// 업적 (M21): 기기 단위 기록. 달성하면 알림을 띄우고 지금 저장에 돈을 준다
// 저장: { d: { 업적id: 1 }, n: { 셈이름: 횟수 }, s: 해 본 계절 비트, p: 아직 못 준 돈(저장이 없을 때 달성) }
import { store } from '../store.js';
import { ACHS } from '../../data/achievements.js';
import { HEROINES } from '../../data/love.js';
import { SHOP } from '../../data/shop.js';
import { loadAlbum } from './album.js';
import { isPerfect } from './reviews.js';
import { seasonIdx } from './weather.js';

const KEY = 'pharmacy-tycoon-ach';
let shown = null;                       // 알림을 띄우는 함수 (src/achview.js가 넣음)
export const onAch = f => { shown = f; };
export function achLoad() { try { return { d: {}, n: {}, s: 0, p: 0, ...JSON.parse(store.get(KEY)) }; } catch (e) { return { d: {}, n: {}, s: 0, p: 0 }; } }
const save = a => store.set(KEY, JSON.stringify(a));
export const achCount = () => { const a = achLoad(); return ACHS.filter(x => a.d[x.id]).length; };

// 조건이 맞은 업적들을 달성 처리하고, 이번에 받은 돈을 돌려준다
function give(a, G, ids) {
  const got = ACHS.filter(x => ids.includes(x.id) && !a.d[x.id]);
  got.forEach(x => { a.d[x.id] = 1; a.p += x.won; });
  let won = 0;
  if (a.p && G?.slot) { won = a.p; G.money += won; a.p = 0; }
  if (got.length || won) save(a);
  if (got.length) shown?.(got);
  return won;
}

// 셈 하나 올리기 (밤 문자 답장, 편지 읽기)
export function bump(k, G, n = 1) {
  const a = achLoad(); a.n[k] = (a.n[k] || 0) + n; save(a);
  return give(a, G, [a.n.text >= 20 && 'text20', a.n.letter >= 20 && 'letter20'].filter(Boolean));
}
export const award = (id, G) => give(achLoad(), G, [id]);

// 하루 영업을 마쳤을 때 (결산 화면, 날짜가 바뀌기 전)
export function achDay(G, s) {
  const a = achLoad(), perfect = isPerfect(s), wet = G.weather === 'rain' || G.weather === 'snow';
  a.s |= 1 << seasonIdx(G.day);
  if (perfect) a.n.perfect = (a.n.perfect || 0) + 1;
  if (G.goal?.done && G.goal.day === G.day) a.n.goal = (a.n.goal || 0) + 1;
  save(a);
  return give(a, G, [
    s.served > 0 && 'firstDay', s.served >= 30 && 'served30', s.served >= 50 && 'served50',
    s.bestCombo >= 10 && 'combo10', s.bestCombo >= 20 && 'combo20',
    perfect && 'perfect', a.n.perfect >= 5 && 'perfect5', perfect && wet && 'rainPerfect',
    a.s === 15 && 'seasons', s.fast > 0 && 'fast', s.fever > 0 && !s.feverMissed && 'fever',
    a.n.goal >= 10 && 'goal10', s.staff && 'hire',
  ].filter(Boolean));
}

// 저장 상태만 보고 아는 것 (준비 모드·4단계 화면을 열 때)
export function achState(G) {
  const st = G.stage || 1, own = G.owned || {}, L = Object.values(G.love || {}), al = loadAlbum();
  const routes = Object.keys(HEROINES).filter(id => HEROINES[id].eps.length && (al[id]?.eps || []).length >= HEROINES[id].eps.length).length;
  const skill = Math.max(G.staff?.skill || 0, G.pharmacist?.skill || 0, ...(G.s4?.people || []).map(p => p.skill || 0));
  return give(achLoad(), G, [
    own.atc && 'atc', SHOP.every(i => own[i.id]) && 'shopAll', skill >= 100 && 'skill100',
    G.rep >= 4.5 && 'rep45', G.money >= 1e7 && 'rich', st >= 2 && 'stage2', st >= 3 && 'stage3', st >= 4 && 'stage4',
    L.some(h => h.ep >= 1) && 'firstEp', routes >= 1 && 'route', routes >= 5 && 'route5', L.some(h => h.gotLike) && 'giftLike',
  ].filter(Boolean));
}
