// 4단계에서만 쓰는 그림: 함께 일하는 사람들, 대학병원 앞 거리, 사장실, 문전약국 내부
// 처음 필요할 때 한 번만 그린다 (게임 시작이 느려지지 않게)
import { bust, bg, vgrad, person, shopFront, FACES } from './art.js';
import { darker } from './ui.js';
import { once } from './artfiles.js';
import { PEOPLE } from '../data/people4.js';

export const texOf = id => PEOPLE[id]?.tex || 'p4_' + id;

export function ensureArt4(scene) {
  if (!once(scene, 'art4')) return;
  for (const id in PEOPLE) {
    const d = PEOPLE[id];
    if (d.tex) continue;   // 오 여사·민재는 3단계 그림 그대로
    FACES.forEach(f => bust(scene, 'p4_' + id + '_' + f, d.look, f));
    person(scene, 'p4_' + id + '_walk', { skin: d.look.skin, hair: d.look.hair, top: 0x3f5f95, pants: d.kind === 'ph' ? 0x2f4a6a : 0x3a3a48, style: d.style, glasses: d.look.glasses, tie: d.look.tie }, d.kind === 'ph');
  }
  // 대학병원 정문 앞: 거대한 병원과 우리 약국
  bg(scene, 'bg_univ', g => {
    vgrad(g, 0, 0, 1280, 720, 0x2a3468, 0xf2a878);
    g.fillStyle(0xdfe6ee).fillRect(60, 20, 1160, 560); g.fillStyle(0xc8d2de).fillRect(60, 20, 260, 560).fillRect(960, 20, 260, 560);
    for (let r = 0; r < 5; r++) for (let k = 0; k < 25; k++) g.fillStyle((r * 7 + k * 5) % 4 ? 0xffe8a8 : 0x8fa8c4).fillRect(80 + k * 45, 34 + r * 30, 32, 18);
    g.fillStyle(0xe0312b).fillRect(632, 30, 16, 48).fillRect(616, 46, 48, 16);
    shopFront(g, 0xc4382e);
    g.fillStyle(0x5a6070).fillRect(0, 580, 1280, 140); g.fillStyle(0x868ea0).fillRect(0, 580, 1280, 12);
    g.fillStyle(0xffffff); for (let k = 0; k < 9; k++) g.fillRect(60 + k * 140, 644, 80, 10);
    g.fillStyle(0xffffff).fillRoundedRect(1030, 610, 170, 74, 10); g.fillStyle(0xe0312b).fillRect(1030, 644, 170, 10).fillRect(1066, 618, 8, 24).fillRect(1058, 626, 24, 8); g.fillStyle(0x2a2e3a).fillCircle(1066, 686, 14).fillCircle(1164, 686, 14);
    g.fillStyle(0xff6b5e).fillRoundedRect(1090, 600, 40, 12, 4);
  });
  // 2층 사장실
  bg(scene, 'bg_office', g => {
    vgrad(g, 0, 0, 1280, 720, 0xf2e8d8, 0xe2d0b4);
    g.fillStyle(0xffffff).fillRect(420, 70, 520, 310); vgrad(g, 434, 84, 492, 282, 0x24305c, 0x8a6a8a);
    g.fillStyle(0x3a4468).fillRect(470, 150, 420, 216); for (let r = 0; r < 6; r++) for (let k = 0; k < 13; k++) g.fillStyle((r * 5 + k * 3) % 4 ? 0xffe2a0 : 0x4a5478).fillRect(484 + k * 31, 164 + r * 32, 20, 18);
    g.lineStyle(10, 0xffffff).lineBetween(680, 80, 680, 370);
    g.fillStyle(0x9a7048).fillRect(60, 110, 250, 420); for (let r = 0; r < 4; r++) { g.fillStyle(0xf4ece0).fillRect(72, 122 + r * 102, 226, 90); for (let k = 0; k < 9; k++) g.fillStyle([0xd9443b, 0x3f8fd8, 0xe8b23a, 0x58b368, 0x9a7bd0][(r * 2 + k) % 5]).fillRect(82 + k * 23, 140 + r * 102 + (k % 3) * 6, 18, 72 - (k % 3) * 6); }
    g.fillStyle(0xffffff).fillRoundedRect(1010, 90, 210, 270, 8); g.lineStyle(2, 0xc8d4d0); for (let r = 1; r < 7; r++) g.lineBetween(1020, 100 + r * 36, 1210, 100 + r * 36); for (let k = 1; k < 6; k++) g.lineBetween(1010 + k * 35, 130, 1010 + k * 35, 350);
    [[0, 1, 0xe0574f], [1, 2, 0x3a78c8], [2, 3, 0x3f9a6a], [3, 1, 0x8a5ac0], [4, 4, 0xd0742a], [1, 5, 0xe0574f]].forEach(([x, y, c]) => g.fillStyle(c).fillRect(1014 + x * 35, 102 + y * 36, 28, 28));
    g.fillStyle(0xa8845c).fillRect(0, 540, 1280, 180);
    g.fillStyle(0x6e4a30).fillRoundedRect(380, 450, 600, 36, 8).fillRect(410, 486, 24, 120).fillRect(926, 486, 24, 120);
    g.fillStyle(0xffffff).fillRect(440, 424, 110, 26).fillRect(448, 414, 110, 12); g.fillStyle(0x23282e).fillRoundedRect(700, 370, 140, 82, 8); g.fillStyle(0x8fd9cb).fillRect(710, 380, 120, 60);
    g.fillStyle(0xe0312b).fillRoundedRect(880, 416, 34, 34, 6);
  });
  // 문전약국 내부 (위에서 본 모습, 주간 영업 화면)
  bg(scene, 'bg_big', g => {
    g.fillStyle(0xe2eaf4).fillRect(0, 0, 1280, 720);
    g.fillStyle(0xf4ead8).fillRect(0, 150, 560, 570); g.fillStyle(0xdcebe6).fillRect(560, 150, 720, 570);
    g.lineStyle(1, 0xffffff, 0.7); for (let x = 0; x <= 1280; x += 64) g.lineBetween(x, 150, x, 720); for (let y = 150; y <= 720; y += 64) g.lineBetween(0, y, 1280, y);
    // 일반약 벽 매대
    [0xe0574f, 0xe8a23a, 0x3f9fd8, 0x58b368, 0x9a7bd0, 0xc9902a, 0xd86a9a].forEach((c, i) => {
      const x = 600 + i * 94; g.fillStyle(0x9a7048).fillRect(x, 76, 88, 96); g.fillStyle(0xf8f2e8).fillRect(x + 5, 90, 78, 78); g.fillStyle(c).fillRoundedRect(x, 70, 88, 18, 5);
      for (let r = 0; r < 2; r++) for (let k = 0; k < 5; k++) g.fillStyle([c, 0xffffff, darker(c, 20)][(r + k) % 3]).fillRect(x + 9 + k * 15, 100 + r * 36, 12, 24);
      g.fillStyle(0x9a7048).fillRect(x + 5, 126, 78, 4);
    });
    // 투약 창구 6개
    g.fillStyle(0xb98a5a).fillRoundedRect(540, 210, 56, 400, 10); g.fillStyle(0xe8d0ac).fillRoundedRect(546, 216, 44, 388, 8);
    for (let k = 0; k < 6; k++) { g.fillStyle(0x23324a).fillRoundedRect(556, 228 + k * 64, 24, 30, 4); g.fillStyle(0x8fd9cb).fillRect(560, 232 + k * 64, 16, 20); }
    // 대기 의자
    for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) { const x = 70 + k * 74, y = 262 + r * 92; g.fillStyle(0x3a6ea8).fillRoundedRect(x, y, 54, 14, 5); g.fillStyle(0x5a94d0).fillRoundedRect(x + 3, y + 12, 48, 22, 6); }
    // 접수대
    g.fillStyle(0x8a5ac0).fillRoundedRect(330, 640, 190, 44, 10); g.fillStyle(0xc8b0e4).fillRoundedRect(336, 644, 178, 20, 6);
    // 조제실: ATC 4대, 시럽대, 작업대
    for (let k = 0; k < 4; k++) { const x = 800 + k * 112; g.fillStyle(0x9aa8b0).fillRoundedRect(x, 566, 96, 100, 8); g.fillStyle(0x1d2b2a).fillRect(x + 12, 578, 72, 34); g.fillStyle(0x7fd3c6).fillRect(x + 18, 584, 60, 22); g.fillStyle(0xffffff).fillRoundedRect(x + 30, 636, 36, 14, 3); }
    [[700, 300], [900, 300], [1090, 300], [700, 440], [900, 440], [1090, 440]].forEach(([x, y], i) => { g.fillStyle(0xb98a5a).fillRoundedRect(x, y, 150, 56, 8); g.fillStyle(0xfaf6ee).fillRoundedRect(x + 4, y + 4, 142, 36, 6); for (let k = 0; k < 6; k++) g.fillStyle([0xf5b8c4, 0x6f9fe0, 0xf2d36b, 0xb8dc8a, 0xf2a65a, 0xb08ee0][(k + i) % 6]).fillCircle(x + 20 + k * 22, y + 21, 7); });
    g.fillStyle(0xcfe4ea).fillRect(0, 420, 14, 120); g.fillStyle(0x6fae5a).fillEllipse(30, 200, 50, 50).fillEllipse(30, 690, 50, 50).fillEllipse(1250, 690, 50, 50);
  });
}

// 지휘 화면의 처방전·약 봉투 (조제실은 손님이 아니라 처방전이 약이 되는 곳)
export function ensureFlowArt(scene) {
  if (scene.textures.exists('rxslip')) return;
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  // 처방전: 흰 종이, 빨간 머리띠, 회색 줄, 접힌 오른쪽 위 모서리
  g.fillStyle(0x000000, 0.18).fillRoundedRect(4, 5, 34, 44, 3);
  g.fillStyle(0xffffff).fillRoundedRect(1, 1, 34, 44, 3).lineStyle(1.5, 0xb8c4c2).strokeRoundedRect(1, 1, 34, 44, 3);
  g.fillStyle(0xe0574f).fillRect(4, 5, 20, 6);
  g.fillStyle(0xb8c4c2).fillRect(5, 16, 25, 2).fillRect(5, 22, 21, 2).fillRect(5, 28, 25, 2).fillRect(5, 34, 16, 2);
  g.fillStyle(0xdfe6e4).fillTriangle(26, 1, 35, 1, 35, 10); g.lineStyle(1.5, 0xb8c4c2).lineBetween(26, 1, 26, 10).lineBetween(26, 10, 35, 10);
  g.generateTexture('rxslip', 40, 50);
  // 약 봉투: 흰 종이봉투, 접힌 윗단, 청록 십자
  g.clear();
  g.fillStyle(0x000000, 0.18).fillRoundedRect(5, 9, 36, 40, 4);
  g.fillStyle(0xffffff).fillRoundedRect(2, 6, 36, 40, 4).lineStyle(1.5, 0xb8c4c2).strokeRoundedRect(2, 6, 36, 40, 4);
  g.fillStyle(0xe8eeec).fillRect(2, 6, 36, 9); g.lineStyle(1.5, 0xb8c4c2).lineBetween(2, 15, 38, 15);
  g.fillStyle(0x2f8f88).fillRect(17, 21, 6, 18).fillRect(11, 27, 18, 6);
  g.generateTexture('medbag', 42, 50);
  g.destroy();
}
