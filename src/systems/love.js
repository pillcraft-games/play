// 연애: 호감도, 방문 일정, 에피소드 순서 (Phaser 없이 도는 순수 로직)
import { HEROINES, LOVE, inRoute } from '../../data/love.js';
import { pillCombo } from './customers.js';
import { prefMul, prefKind, prefOf } from '../../data/giftpref.js';

// 선물 호감도: 취향에 따라 좋아함 ×2, 싫어함 ×0.5. 받은 뒤에는 그 취향을 알게 된다(h.knowLike·knowHate)
export const giftAffFor = (id, gift) => Math.round(gift.aff * prefMul(id, gift.id));
export function receiveGift(id, h, gift) {
  const k = prefKind(id, gift.id);
  if (k === 'like') { h.knowLike = 1; h.gotLike = 1; } if (k === 'hate') h.knowHate = 1;
  return { n: giftAffFor(id, gift), kind: k, say: k ? prefOf(id)[k + 'Say'] : null };
}

export const freshHeroine = id => ({ aff: 0, ep: 0, done: false, gone: false, visitDay: HEROINES[id]?.firstDay ?? LOVE.firstDay, gift: null, met: false, firstServed: false, bye: false });
export const freshLove = () => Object.fromEntries(Object.keys(HEROINES).map(id => [id, freshHeroine(id)]));

export const clampAff = v => Math.max(0, Math.min(100, Math.round(v)));

// 지금 약국에 속한 히로인인지
const atHere = (G, def) => def.stage === (G.stage || 1) && (!def.branch || def.branch === G.branch) && (def.route || 'm') === (G.gender === 'f' ? 'f' : 'm');   // 이 저장의 편(남·여 주인공)만
const entry = (G, id) => ({ id, def: HEROINES[id], h: G.love?.[id] });

// 지금 약국의 손님 히로인들 { id, def, h } (떠난 사람 제외, 3단계는 두 명)
export const customerHeroes = G => Object.keys(HEROINES)
  .filter(id => HEROINES[id].role === 'customer' && atHere(G, HEROINES[id]) && G.love?.[id] && !G.love[id].gone)
  .map(id => entry(G, id));
// 무한 러시에 들르는 인연 손님들 (이 약국, 이 편). 저장과 호감도에는 아무 영향이 없는 임시 기록을 쓴다
export const rushHeroes = G => Object.keys(HEROINES).filter(id => HEROINES[id].role === 'customer' && atHere(G, HEROINES[id]));
export const rushHero = (id, rng = Math.random) => ({ id, def: HEROINES[id], h: { ...freshHeroine(id), met: true, ep: 1 + Math.floor(rng() * 5) } });
// 오늘 들를 손님 히로인: 하루에 한 명. 가장 오래 기다린 사람부터, 나머지는 다음 날 온다
export const heroToday = G => customerHeroes(G).filter(x => visitsToday(x.h, G.day)).sort((a, b) => a.h.visitDay - b.h.visitDay)[0] || null;
// 채용한 직원 히로인
export function staffHero(G) {
  const id = G.staff?.id, def = id && HEROINES[id], h = id && G.love?.[id];
  if (!def || !h || h.gone || !atHere(G, def)) return null;
  return entry(G, id);
}
// 고용한 약사 히로인 (3단계부터)
export function pharmHero(G) {
  const id = G.pharmacist?.id, def = id && HEROINES[id], h = id && G.love?.[id];
  if (!def || !h || h.gone || !atHere(G, def)) return null;
  return entry(G, id);
}
// 지금 만나는 히로인 모두 (손님 먼저)
export const present = G => [...customerHeroes(G), staffHero(G), pharmHero(G)].filter(Boolean);

// 오늘 영업에 들를지
export const visitsToday = (h, day) => !h.gone && day >= h.visitDay;

// 다음 방문 일차
export function nextVisitDay(rng, day, h) {
  const gap = h.done ? LOVE.doneGap : LOVE.gapMin + Math.floor(rng() * (LOVE.gapMax - LOVE.gapMin + 1));
  return day + gap;
}

// 다음 에피소드 기준 호감도 (루트를 끝냈거나 대본이 없으면 null)
export function nextNeed(def, h) {
  if (h.ep >= def.eps.length) return null;
  return def.eps[h.ep].need;
}

// 하루 영업을 마칠 때(Result): 오늘 만난 인연이 다음 이야기 조건을 채웠으면 표시(h.ready).
// 손님 인연은 1화는 오늘 들렀으면, 2화부터는 오늘 약을 건넸으면. 직원·약사 인연은 오늘 같이 일했으면.
// 이야기 선택지로 호감도가 올라 기준을 넘어도, 영업에서 만나기 전에는 다음 이야기가 나오지 않게 한다
export function markReady(G, todayLove) {
  for (const { id, def, h } of present(G)) {
    const rec = todayLove?.[id];
    if (!rec || h.ep >= def.eps.length) continue;
    const met = rec.staff || (h.ep === 0 ? rec.visited : rec.served);
    const enough = h.ep === 0 ? h.met : h.aff >= def.eps[h.ep].need;
    if (met && enough) h.ready = 1;
  }
}

// 오늘 밤 볼 에피소드 { id, ep(1부터), script } 또는 null. 하룻밤에 하나 (손님 히로인 먼저)
export function dueEpisode(G) {
  for (const { id, def, h } of present(G)) {
    if (h.ep >= def.eps.length || !h.ready) continue;
    if (h.ep === 0) { if (h.met) return { id, ep: 1, script: def.eps[0].script }; continue; }
    if (h.aff >= def.eps[h.ep].need) return { id, ep: h.ep + 1, script: def.eps[h.ep].script };
  }
  return null;
}

// 에피소드를 다 봤을 때
export function finishEpisode(G, id, ep) {
  const h = G.love[id], def = HEROINES[id];
  h.ep = Math.max(h.ep, ep);
  h.ready = 0;   // 다음 이야기는 다시 영업에서 만난 뒤에
  if (h.ep >= def.eps.length && def.eps.length) h.done = true;
}

// 아직 끝까지 못 본 루트 (이전 경고용)
export const unfinished = G => present(G).filter(x => !x.h.done);

export const wantsOf = (def, h) => def.wants ? def.wants[Math.min(h.ep, def.wants.length - 1)] : [];

// 히로인 손님 주문. 첫 방문은 전용 요청, 1화 이후 반반으로 전용 요청 또는 내과 처방
export function heroineOrder(rng, day, B, cur, nid, stage = 1) {
  const { id, def, h } = cur;
  const w = wantsOf(def, h);
  const base = { id: nid, heroine: id, look: -1, tex: def.tex + '_walk' };
  if (h.ep >= 1 && rng() < LOVE.rxChance) {
    const days = [2, 3][Math.floor(rng() * 2)];
    const items = def.rxClinic === 'derm' ? ['oint', 'cream'].map(ref => ({ kind: 'ext', ref, status: 'todo' }))
      : [{ kind: 'oral', ref: days, packs: days, combo: pillCombo(rng, day, B, stage), status: 'todo' }];
    const max = (B.patience.rx + (items.length - 1) * B.patiencePerItem) * LOVE.patienceMul;
    return { ...base, type: 'rx', clinic: def.rxClinic || 'im', items, max, patience: max };
  }
  const ref = w[Math.floor(rng() * w.length)];
  const max = B.patience.otc * LOVE.patienceMul;
  return { ...base, type: 'otc', clinic: null, items: [{ kind: 'otc', ref, status: 'todo' }], max, patience: max };
}

// 방문 결과 호감도 변화. kind: serve | wrong | miss | soldOut, fast: 빨리 건넴
export function visitDelta(kind, fast) {
  if (kind === 'serve') return LOVE.serve + (fast ? LOVE.fast : 0);
  return LOVE[kind] || 0;
}
