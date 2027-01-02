// 수입·평판 계산 (순수 로직)
import { find } from '../../data/items.js';

export function basePay(c, B, rxMul = 1, otcMul = 1) {
  if (c.type === 'otc') return Math.round(find('otc', c.items[0].ref).price * otcMul / 100) * 100;
  return Math.round((B.rxBase + c.items.reduce((s, it) => s + B.rxItem[it.kind], 0)) * rxMul / 100) * 100;
}

// frac: 남은 인내심 비율 0~1
export const tipFor = (base, frac, B) => Math.round((base * B.tipMax * frac) / 100) * 100;

export function comboBonus(combo, B) {
  return combo > 1 ? (combo - 1) * B.comboBonus : 0;
}

export const clampRep = r => Math.max(0, Math.min(5, Math.round(r * 100) / 100));

export function repServe(frac, B) {
  return frac >= 0.5 ? B.rep.fast : B.rep.serve;
}
