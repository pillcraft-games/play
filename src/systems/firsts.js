// 처음 나온 기능 안내 (M26): 영업 중 그 순간에 한 번만 멈추고 짚어 준다. 본 것은 저장(G.hints.c_<id>)
import { stageDays } from '../../data/stages.js';

// 이 기능이 생기기 전의 저장: 이미 써 봤을 것은 본 것으로 친다 (hints.cv가 없는 저장에 한 번)
export function seedFirsts(G) {
  const h = G.hints, st = G.stage || 1, d = stageDays(G), seen = id => { h['c_' + id] = 1; };
  h.cv = 1;
  if ((G.owned || {}).atc > 0 && (st > 1 || d > 1)) seen('atc');
  if (st > 2 || st === 2 && d > 1) seen('fever');
  if (G.staff) seen('staff');
  if (G.pharmacist) seen('pharm');
  if (st > 3 || st === 3 && d > 3) seen('board');
  if (st > 3 || st === 3 && d > 6) seen('powder');
}

// 지금 알려 줄 것 하나: [이름, 비출 자리] 또는 null. s: 영업 장면
export function firstDue(s) {
  const h = s.G.hints, not = id => !h['c_' + id];
  if (!h.focus && s.focus?.full) return ['focus', s.coachRect('focus')];
  if (not('board') && s.boardRows && s.fevers.some(([a, b]) => s.elapsed >= a - s.warnMs() && s.elapsed < b)) return ['board', s.coachRect('board')];
  if (not('fever') && s.inFever && !s.boardRows) return ['fever', s.coachRect('fever')];
  if (not('atc') && s.tasks('oral').length) { const a = s.atcStations().find(x => s.atcOwned(x) && !s.atcs[x.id]); if (a) return ['atc', s.coachRect('station', a)]; }
  if (not('powder') && s.ST.powder && s.tasks('powder').length) return ['powder', s.coachRect('station', s.ST.powder)];
  if (not('staff') && s.staff && s.elapsed > 7000) return ['staff', s.coachRect('actor', s.staff.spr)];
  if (not('pharm') && s.ph && s.elapsed > 9000) return ['pharm', s.coachRect('actor', s.ph.spr)];
  return null;
}
