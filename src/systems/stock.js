// 재고 계산 (Phaser 없이 도는 순수 로직: Node 시뮬레이션에서도 사용)
// 재고 단위: 일반약·외용제 = 개, 알약 = 정, 시럽 = mL
import { OTC, PILLS, SYRUPS, EXTS } from '../../data/items.js';

export const KINDS = { otc: OTC, pill: PILLS, syrup: SYRUPS, ext: EXTS };

export function freshStock(B) {
  const s = {};
  for (const k in KINDS) { s[k] = {}; KINDS[k].forEach(x => { s[k][x.id] = B.stock.start[k]; }); }
  return s;
}

// 빠진 칸 채우기 (예전 저장, 새로 추가된 약)
export function ensureStock(s, B, fill = true) {
  s = s || {};
  for (const k in KINDS) { s[k] = s[k] || {}; KINDS[k].forEach(x => { if (typeof s[k][x.id] !== 'number') s[k][x.id] = fill ? B.stock.start[k] : 0; }); }
  return s;
}

export const emptyBag = () => ({ otc: {}, pill: {}, syrup: {}, ext: {} });

// 손님 한 명에게 필요한 양
export function needOf(d) {
  const n = emptyBag();
  const add = (k, id, q) => { n[k][id] = (n[k][id] || 0) + q; };
  for (const it of d.items) {
    if (it.kind === 'otc') add('otc', it.ref, 1);
    else if (it.kind === 'oral' || it.kind === 'powder') it.combo.forEach(id => add('pill', id, it.packs));
    else if (it.kind === 'syrup') add('syrup', it.ref, it.ml);
    else if (it.kind === 'ext') add('ext', it.ref, 1);
  }
  return n;
}

export function canTake(stock, need) {
  for (const k in need) for (const id in need[k]) if ((stock[k][id] || 0) < need[k][id]) return false;
  return true;
}

// sign -1: 빼기(예약), +1: 되돌리기
export function apply(stock, bag, sign = -1) {
  for (const k in bag) for (const id in bag[k]) stock[k][id] = (stock[k][id] || 0) + sign * bag[k][id];
}

export function unitCost(k, id, B) {
  if (k === 'otc') return Math.round(OTC.find(x => x.id === id).price * B.cost.otcRate);
  return B.cost[k];
}

export function bagCost(bag, B) {
  let s = 0;
  for (const k in bag) for (const id in bag[k]) s += bag[k][id] * unitCost(k, id, B);
  return Math.round(s);
}

// "부족한 것 채우기": 어제 사용량의 fillDays일치 또는 최소량까지, 주문 단위로 올림
export function suggest(stock, used, B) {
  const o = emptyBag();
  for (const k in KINDS) KINDS[k].forEach(x => {
    const u = (used?.[k]?.[x.id]) || 0;
    const target = Math.max(B.stock.min[k], Math.ceil(u * B.stock.fillDays));
    const lack = target - (stock[k][x.id] || 0);
    if (lack > 0) o[k][x.id] = Math.ceil(lack / B.stock.unit[k]) * B.stock.unit[k];
  });
  return o;
}

export const bagCount = bag => Object.values(bag).reduce((s, m) => s + Object.values(m).filter(v => v > 0).length, 0);
