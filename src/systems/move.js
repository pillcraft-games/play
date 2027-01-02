// 약국 이전 (Phaser 없이 도는 순수 로직)
import { listingOf } from '../../data/shop.js';
import { customerHeroes, present } from './love.js';
import { KINDS } from './stock.js';
import { B } from '../../data/balance.js';
import { freshS4, newPerson } from './hr.js';
import { startWeek } from './week.js';
import { PEOPLE } from '../../data/people4.js';

// 약국마켓 계약: 돈을 내고, 지금 약국의 히로인과 헤어짐. 실제 이전은 enterStage에서
export function signListing(G, l) {
  G.money -= l.price;
  G.cleared = l.id; G.clearDays = G.day - 1;
  G.moving = l.id;
  const finished = [];
  for (const x of present(G)) { x.h.gone = true; if (x.h.done) finished.push(x); }
  return finished;   // 이별 장면을 볼 히로인
}

// 새 약국으로 단계·매물 바꾸기. 오픈 전날 밤 준비 모드부터 시작한다 (G.day = 오픈하는 날). ATC·신발·의자는 가져가고 꾸미기는 다시, 직원은 새로 뽑는다
export function enterStage(G) {
  const l = listingOf(G.moving || G.cleared);
  if (!l) return;
  G.stage = l.stage; G.branch = l.id;
  if (!G.pharmName) G.pharmName = l.defName;
  G.owned = G.owned || {};
  const old = G.staff;
  G.staff = null; G.pharmacist = null; G.layout = null;
  G.moving = null; G.phase = 'prep'; G.goal = null; G.visit = null; G.deal = null;
  G.stageDay = G.day;   // 이 약국 첫날
  if (l.stage === 3) for (const k in KINDS) KINDS[k].forEach(x => { G.stock[k][x.id] = Math.max(G.stock[k][x.id] || 0, B.stock.open3[k]); });
  if (l.stage === 4) {
    // 문전약국: 주간 경영 시작. 함께 일한 직원(오 여사·민재)은 숙련도 그대로 따라온다
    G.s4 = freshS4(); G.phase = 'plan';
    if (old && PEOPLE[old.id]) { const p = newPerson(old.id, 1, old.skill); p.sat = 70; G.s4.people.push(p); }
    startWeek(G, Math.random);
  }
  customerHeroes(G).forEach((x, i) => { x.h.visitDay = G.day + 1 + i; });   // 이튿날부터 하루에 한 명씩
}

// 새 약국 첫 출근 아침 대본
export const openScript = G => ({ s2a: 'stage2OpenA', s2b: 'stage2OpenB', s3: 'stage3Open', s4: 'stage4Open' })[G.branch];

// 이전 스토리 순서: [이별 장면들] → stage1~3Clear(약국 이름 입력 포함) → 클리어 화면
export function moveStory(G, finished = []) {
  let next = { script: 'stage' + (G.stage || 1) + 'Clear', then: { scene: 'Clear' } };
  for (const x of [...finished].reverse()) next = { script: x.def.farewell.script, love: { id: x.id, bye: true }, then: next };
  return next;
}
