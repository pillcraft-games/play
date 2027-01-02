// 손님 생성 (Phaser 없이 돌아가는 순수 로직: Node 시뮬레이션에서도 사용)
import { OTC, SYRUPS, EXTS, PILLS } from '../../data/items.js';
import { openItems } from '../../data/stages.js';

const pick = (rng, a) => a[Math.floor(rng() * a.length)];

// 한 포에 들어갈 알약 조합 (알약 id 배열, 같은 알약이 두 번 들어갈 수 있음)
export function pillCombo(rng, day, B, stage = 1) {
  const n = Math.min(B.pills.max, B.pills.min + Math.floor((day - 1) / B.pills.everyDays));
  const pool = openItems(PILLS, stage).sort(() => rng() - 0.5);
  const out = [];
  for (let i = 0; i < n; i++) out.push(i > 0 && rng() < B.pills.dupChance ? out[i - 1] : pool[i].id);
  return out.sort();
}

// 그날 나올 수 있는 처방 일수 목록
export const rxDaysFor = (day, B) => B.rxDays.filter(r => day >= r.from).pop().days;

// 적응 기간이 지난 뒤 며칠째인지 (난이도 상승에 쓰는 일수)
export const hardDays = (day, B) => Math.max(0, day - (B.easyDays || 0));

// 가중치로 하나 고르기
function pickW(rng, list, w) {
  const ws = list.map(x => w?.[x.id] ?? 1), sum = ws.reduce((a, b) => a + b, 0);
  let r = rng() * sum;
  for (let i = 0; i < list.length; i++) { r -= ws[i]; if (r <= 0) return list[i]; }
  return list[list.length - 1];
}

// mods: 내일의 뉴스 효과 { otc: {품목id: 배수}, rxRate, pedRate, imOral }, stage: 약국 단계
// 일차와 오늘의 배수에 따라 줄어드는 인내심
export const patCut = (day, B, mods = {}) => (1 - Math.min(B.patienceCutMax, hardDays(day, B) * B.patienceDayCut)) * (mods.pat || 1);
export function makeCustomer(rng, day, B, id, looks = 8, mods = {}) {
  const st = mods.stage || 1;
  const cut = patCut(day, B, mods);
  const daysPool = mods.days || rxDaysFor(day, B);
  const look = Math.floor(rng() * looks);
  if (!mods.force && rng() >= (mods.rxRate ?? B.rxRate)) {
    const p = pickW(rng, openItems(OTC, st), mods.otc);
    const max = B.patience.otc * cut;
    return { id, type: 'otc', clinic: null, look, items: [{ kind: 'otc', ref: p.id, status: 'todo' }], max, patience: max };
  }
  // 진료과: 소아과 → 이비인후과 → 내과 순서로 비율 구간을 나눈다 (1단계는 이비인후과 없음)
  // 메디컬빌딩(3단계)은 진료과마다 가중치(mods.clinics), 진료 종료로 몰릴 때는 정해진 과(mods.force)
  let clinic = mods.force;
  if (!clinic && mods.clinics) clinic = pickW(rng, Object.keys(mods.clinics).map(id => ({ id })), mods.clinics).id;
  if (!clinic) { const r = rng(), ped = mods.pedRate ?? B.pedRate, ent = mods.entRate || 0; clinic = r < ped ? 'ped' : r < ped + ent ? 'ent' : 'im'; }
  const items = [];
  const oral = () => { const days = pick(rng, daysPool); items.push({ kind: 'oral', ref: days, packs: days, combo: pillCombo(rng, day, B, st), status: 'todo' }); };
  const ext = ref => items.push({ kind: 'ext', ref, status: 'todo' });
  if (clinic === 'os') {
    oral(); if (rng() < 0.6) ext('patch');
  } else if (clinic === 'derm') {
    const l = ['oint', 'cream', 'lotion'].sort(() => rng() - 0.5);
    ext(l[0]); ext(l[1]); if (rng() < 0.35) oral();
  } else if (clinic === 'eye') {
    ext('eyedrop'); if (rng() < 0.45) ext('eyegel'); if (rng() < 0.25) oral();
  } else if (clinic === 'ent') {
    const days = pick(rng, daysPool);
    items.push({ kind: 'oral', ref: days, packs: days, combo: pillCombo(rng, day, B, st), status: 'todo' });
    items.push({ kind: 'ext', ref: pick(rng, ['nasal', 'gargleR']), status: 'todo' });
  } else if (clinic === 'im') {
    const days = pick(rng, daysPool);
    items.push({ kind: 'oral', ref: days, packs: days, combo: pillCombo(rng, day, B, st), status: 'todo' });
    if (rng() < 0.3) items.push({ kind: 'ext', ref: pick(rng, openItems(EXTS, st)).id, status: 'todo' });
  } else {
    const s = openItems(SYRUPS, st).sort(() => rng() - 0.5);
    const n = rng() < 0.45 ? 2 : 1;
    for (let i = 0; i < n; i++) items.push({ kind: 'syrup', ref: s[i].id, ml: pick(rng, [2, 3, 4, 5, 6, 8]), status: 'todo' });
    // 3단계부터 가루약 처방이 섞임 (시럽 하나 대신)
    if (st >= 3 && mods.powder !== false && rng() < B.powder.chance) { const d = pick(rng, [2, 3]); items[items.length - 1] = { kind: 'powder', ref: d, packs: d, combo: pillCombo(rng, 1, B, st), status: 'todo' }; }
    if (rng() < 0.15) items.push({ kind: 'ext', ref: 'eyedrop', status: 'todo' });
  }
  const max = (B.patience.rx + (items.length - 1) * B.patiencePerItem) * cut;
  return { id, type: 'rx', clinic, look, items, max, patience: max };
}

// mul: 약국 단계 배수 (data/stages.js gapMul)
export function spawnGap(rng, day, B, fever = false, mul = 1) {
  const base = fever ? B.fever.gap : Math.max(B.gapMin, B.gapBase - hardDays(day, B) * B.gapPerDay) * mul;
  return base * (1 - B.gapJitter + rng() * 2 * B.gapJitter);
}

// 피버 타임 구간 [시작ms, 끝ms] 목록
export function feverWindows(day, B, stage = 1, at = B.fever.byStage[stage] || []) {
  return at.map(f => [f * B.dayMs, f * B.dayMs + B.fever.dur]);
}
