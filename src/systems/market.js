// 도매상 흥정 할인 (Phaser 없이 도는 순수 로직). sale 인자는 예전 저장 호환용
import { OTC, CORNERS } from '../../data/items.js';
import { openItems } from '../../data/stages.js';
import { KINDS, unitCost } from './stock.js';

export const VISIT = { from: 3, gapMin: 3, gapMax: 4 };   // 도매상 방문: 3일차부터 3~4일에 한 번
export const HAGGLE = { rounds: 3, green: 10, yellow: 5, max: 30 };

const key = (k, id) => k + ':' + id;

// 흥정 대상 묶음: 지금 단계의 일반약 코너 + 알약·시럽·외용제
export const dealGroups = (stage = 1) => [...openItems(CORNERS, stage).map(c => c.id), 'pill', 'syrup', 'ext'];
export const DEAL_GROUPS = dealGroups(1);

export function dealCovers(deal, k, id) {
  if (!deal || !deal.pct) return false;
  if (k === 'otc') return OTC.find(p => p.id === id)?.corner === deal.group;
  return deal.group === k;
}

// 특가와 흥정이 겹치면 큰 쪽 하나만
export function discountOf(k, id, sale, deal) {
  return Math.max(sale?.[key(k, id)] || 0, dealCovers(deal, k, id) ? deal.pct : 0);
}

export function saleOf(k, id, sale) { return sale?.[key(k, id)] || 0; }

export function priceOf(k, id, B, sale, deal) {
  return Math.round(unitCost(k, id, B) * (1 - discountOf(k, id, sale, deal) / 100));
}

// 장바구니 금액: { total, saved }
export function cartCost(bag, B, sale, deal) {
  let total = 0, full = 0;
  for (const k in bag) for (const id in bag[k]) {
    full += bag[k][id] * unitCost(k, id, B);
    total += bag[k][id] * priceOf(k, id, B, sale, deal);
  }
  return { total: Math.round(total), saved: Math.round(full - total) };
}

export const visitDue = (G, day) => day >= VISIT.from && day >= (G.nextVisit || VISIT.from);
export const nextVisit = (rng, day) => day + VISIT.gapMin + Math.floor(rng() * (VISIT.gapMax - VISIT.gapMin + 1));

// 흥정 한 번: 눈금 위치(0~1)로 할인 점수. 가운데일수록 좋음
export function haggleScore(pos) {
  const d = Math.abs(pos - 0.5);
  return d <= 0.07 ? HAGGLE.green : d <= 0.17 ? HAGGLE.yellow : 0;
}
