// 4단계 개인 시간 그림: 새 인연, 친구 태오, 결혼식 예복, 활동과 데이트 장소, 도시 지도
// 처음 필요할 때 한 번만 그린다
import { bust, bg, vgrad, CHARS } from './art.js';
import { darker } from './ui.js';
import { once } from './artfiles.js';
import { PARTNERS } from '../data/partners.js';
import { HEROINES } from '../data/love.js';

export const partnerTex = id => (PARTNERS[id] ? 'l_' + id : id);
const lookOf = id => PARTNERS[id]?.look || CHARS[id];

// 결혼식 예복: 신부는 사람마다 얼굴·머리는 그대로, 드레스와 면사포
export function ensureWed(scene, id) {
  if (once(scene, 'heroW')) ['n', 's', 'x'].forEach(f => { bust(scene, 'heroW_' + f, { ...CHARS.hero, outfit: 'tux' }, f); bust(scene, 'heroFW_' + f, { ...CHARS.heroF, outfit: 'dress', veil: 1 }, f); });
  if (!id || !once(scene, 'w_' + id)) return;
  // 여자 주인공 편의 상대는 신랑: 턱시도
  const groom = (PARTNERS[id] || HEROINES[id])?.route === 'f';
  ['n', 's', 'b'].forEach(f => bust(scene, 'w_' + id + '_' + f, groom ? { ...lookOf(id), outfit: 'tux', glasses: lookOf(id).glasses } : { ...lookOf(id), outfit: 'dress', veil: 1, pencil: 0, braid: lookOf(id).braid }, f));
}

const rnd = i => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5; return v - Math.floor(v); };   // 매번 같은 자리에 흩뿌리기
const win = (g, x, y, w, h, c1, c2) => { g.fillStyle(0xffffff).fillRect(x - 10, y - 10, w + 20, h + 20); vgrad(g, x, y, w, h, c1, c2); };
const bld = (g, x, y, w, h, col, on = 0xffe2a0, off = 0x4a5478, s = 1) => {
  g.fillStyle(col).fillRect(x, y, w, h);
  for (let r = 0; r * 26 + 14 < h - 10; r++) for (let k = 0; k * 24 + 12 < w - 12; k++) g.fillStyle((r * 5 + k * 3 + s) % 4 ? on : off).fillRect(x + 10 + k * 24, y + 12 + r * 26, 13, 14);
};

export function ensureArt5(scene) {
  if (!once(scene, 'art5')) return;
  for (const id in PARTNERS) ['n', 's', 'x', 'b'].forEach(f => bust(scene, 'l_' + id + '_' + f, PARTNERS[id].look, f));
  ['n', 's', 'x', 'b'].forEach(f => bust(scene, 'serinT_' + f, { ...PARTNERS.serin.look, hairStyle: 'topbun', outfit: 'tee', top: 0xcfc6b4, brooch: 0 }, f));   // 쉬는 날의 세린
  ['n', 's', 'x'].forEach(f => bust(scene, 'daeun_' + f, { skin: 0xf6d6c0, hair: 0x6a3a2a, hairStyle: 'long', outfit: 'jacket', top: 0xd0508a, brooch: 0xffffff }, f));   // 여자 주인공 편의 친구 다은
  ['n', 's', 'x'].forEach(f => bust(scene, 'taeo_' + f, { skin: 0xf0c4a0, hair: 0x4a3626, hairStyle: 'part', outfit: 'hoodie', top: 0x3f6a9a, glasses: 1 }, f));
  ['n', 's', 'x'].forEach(f => bust(scene, 'manager_' + f, { skin: 0xf4d0b4, hair: 0x5a2e2a, hairStyle: 'bob', outfit: 'jacket', top: 0xd86a8a, brooch: 0xffffff }, f));

  // VIP 회원의 다른 옷: 무대 드레스, 쉬는 날의 코트 (그림이 오면 바뀐다)
  bust(scene, 'l_yura2_s', { ...PARTNERS.yura.look, hairStyle: 'topbun', outfit: 'jacket', top: 0x1e2658 }, 's');
  bust(scene, 'l_siheon2_s', { ...PARTNERS.siheon.look, outfit: 'jacket', top: 0xb98a58 }, 's');

  // 차려입은 주인공, 새 인연의 가족과 이웃
  ['n', 's', 'x'].forEach(f => {
    bust(scene, 'heroJ_' + f, { ...CHARS.hero, outfit: 'jacket', top: 0x2a3f78 }, f);
    bust(scene, 'heroFJ_' + f, { ...CHARS.heroF, outfit: 'jacket', top: 0x8a3a5a }, f);
    bust(scene, 'sewmom_' + f, { skin: 0xf0c8a6, hair: 0x5a4a46, hairStyle: 'perm', outfit: 'hoodie', top: 0x9a6ab0, wrinkle: 1, glasses: 1 }, f);
    bust(scene, 'toast_' + f, { skin: 0xe6b890, hair: 0xe4e2dc, hairStyle: 'perm', outfit: 'apron', wrinkle: 1 }, f);
    bust(scene, 'gdad_' + f, { skin: 0xe4b48c, hair: 0x9a9a98, hairStyle: 'part', outfit: 'hoodie', top: 0x5a6a5a, mustache: 1, wrinkle: 1 }, f);
  });
  // 민서의 실험실 (밤)
  bg(scene, 'bg_lab', g => {
    vgrad(g, 0, 0, 1280, 720, 0xdfe8ee, 0xc4d2da); win(g, 60, 80, 300, 240, 0x141c3c, 0x2e3a68); [[90, 250], [130, 220], [190, 262], [240, 236], [300, 256]].forEach(([x, y]) => g.fillStyle(0xffd77a).fillRect(x, y, 9, 12)); g.fillStyle(0xf4f1d0).fillCircle(300, 130, 18);
    g.fillStyle(0xffffff).fillRect(430, 90, 420, 230); g.lineStyle(6, 0x9ab0bc).strokeRect(430, 90, 420, 230); g.lineStyle(5, 0x3a78c8); let p = [460, 280]; for (let i = 1; i <= 24; i++) { const q = [460 + i * 15, 280 - 130 * Math.sin(Math.PI * Math.min(1, i / 16) * 0.6)]; g.lineBetween(...p, ...q); p = q; } g.lineStyle(3, 0x8a9aa4).lineBetween(460, 120, 460, 290).lineBetween(460, 290, 830, 290);
    [0xf7a8bc, 0xf2c94c, 0x7fd07a, 0x7ab8e8, 0xf08a3a].forEach((c, i) => g.fillStyle(c).fillRect(700 + (i % 3) * 44, 110 + Math.floor(i / 3) * 44, 36, 36));
    g.fillStyle(0xffffff).fillRect(910, 110, 320, 12).fillRect(910, 210, 320, 12); for (let k = 0; k < 14; k++) { const x = 924 + (k % 7) * 43, y = k < 7 ? 110 : 210, h = 34 + (k * 7) % 26; g.fillStyle([0x8a5a3a, 0x3f8fd8, 0x58b368, 0xe8b23a][k % 4], 0.85).fillRoundedRect(x, y - h, 28, h, 5).fillStyle(0x4a5a64).fillRect(x + 8, y - h - 9, 12, 10); }
    g.fillStyle(0xf8fbfc).fillRect(0, 470, 1280, 30); g.fillStyle(0x8fa4b0).fillRect(0, 500, 1280, 220); for (let k = 0; k < 8; k++) g.fillStyle(0x9eb2bd).fillRoundedRect(14 + k * 160, 520, 144, 180, 6).fillStyle(0x6a7e8a).fillRect(66 + k * 160, 540, 40, 8);
    g.fillStyle(0x2a3442).fillRoundedRect(90, 340, 190, 124, 10).fillRect(170, 460, 30, 14); g.fillStyle(0x6fe0c0, 0.9).fillRect(102, 352, 166, 98);
    g.fillStyle(0x3a4452).fillRoundedRect(1010, 440, 130, 30, 8).fillRect(1100, 320, 24, 130).fillRoundedRect(1030, 300, 94, 36, 10).fillRect(1042, 330, 22, 60); g.fillStyle(0xe8f0f4).fillRect(1020, 400, 80, 10);
    [[560, 0xf48aa4], [610, 0x7ab8e8], [660, 0xf2c94c], [710, 0x7fd07a]].forEach(([x, c]) => { g.fillStyle(0xffffff, 0.8).fillRoundedRect(x, 400, 22, 70, 10); g.fillStyle(c).fillRoundedRect(x + 2, 430, 18, 38, 8); }); g.fillStyle(0xc9a27a).fillRect(545, 440, 205, 10);
    g.fillStyle(0x101838, 0.16).fillRect(0, 0, 1280, 720);
  });
  // 나래의 바위산 (새벽)
  bg(scene, 'bg_rock', g => {
    vgrad(g, 0, 0, 1280, 720, 0x7a9ad8, 0xfcd0a0); g.fillStyle(0xfff0c0).fillCircle(250, 360, 50); g.fillStyle(0xffffff, 0.5).fillEllipse(420, 120, 260, 34).fillEllipse(180, 190, 200, 26);
    g.fillStyle(0x8a9ac0).fillTriangle(-60, 520, 240, 250, 520, 520).fillTriangle(300, 520, 560, 300, 800, 520); g.fillStyle(0x6a86a0).fillTriangle(-100, 560, 90, 360, 330, 560).fillTriangle(220, 560, 420, 400, 660, 560);
    g.fillStyle(0xb8a48e).fillPoints([{ x: 640, y: 600 }, { x: 700, y: 330 }, { x: 790, y: 200 }, { x: 860, y: 60 }, { x: 1000, y: 10 }, { x: 1280, y: 40 }, { x: 1280, y: 620 }], true);
    g.fillStyle(0xd0bea8).fillPoints([{ x: 700, y: 330 }, { x: 790, y: 200 }, { x: 860, y: 60 }, { x: 930, y: 180 }, { x: 860, y: 400 }, { x: 780, y: 600 }, { x: 640, y: 600 }], true); g.fillStyle(0x9a8670).fillTriangle(1080, 30, 1280, 40, 1180, 420).fillTriangle(930, 180, 1010, 320, 860, 400);
    g.lineStyle(4, 0x8a7660); [[820, 160, 860, 290], [960, 90, 1010, 240], [1060, 300, 1020, 460], [1180, 420, 1230, 560], [760, 330, 800, 470]].forEach(a => g.lineBetween(...a));
    g.lineStyle(4, 0xf08a3a); g.lineBetween(930, 40, 950, 330).lineBetween(950, 330, 900, 600); [[930, 60], [944, 240], [946, 400]].forEach(([x, y]) => g.fillStyle(0xd8dce0).fillCircle(x, y, 8).fillStyle(0x5a6470).fillCircle(x, y, 3));
    g.fillStyle(0x6a9a5a).fillRect(0, 560, 1280, 160); g.fillStyle(0x5a8a4c).fillEllipse(200, 570, 520, 60).fillEllipse(1100, 590, 600, 70); for (let i = 0; i < 9; i++) { const x = 30 + rnd(i) * 560, y = 548 + rnd(i + 30) * 30, h = 70 + rnd(i + 60) * 60; g.fillStyle(0x6a4a34).fillRect(x - 4, y - 10, 8, 24); g.fillStyle([0x3f7a4a, 0x4f8a54, 0x356a42][i % 3]).fillTriangle(x - 28, y, x + 28, y, x, y - h).fillTriangle(x - 22, y - h * 0.4, x + 22, y - h * 0.4, x, y - h * 1.25); }
    g.fillStyle(0xe0312b).fillRoundedRect(690, 570, 60, 50, 14); g.fillStyle(0xb8241f).fillRect(700, 590, 40, 18);
  });
  // 가온의 편집실
  bg(scene, 'bg_edit', g => {
    g.fillStyle(0x221e2e).fillRect(0, 0, 1280, 720); for (let r = 0; r < 4; r++) for (let k = 0; k < 10; k++) g.fillStyle((r + k) % 2 ? 0x2c2740 : 0x282338).fillRect(k * 128 + 4, r * 110 + 4, 120, 102);
    [[90, 110, 330, 200], [480, 80, 400, 250], [940, 110, 280, 200]].forEach(([x, y, w, h], i) => { g.fillStyle(0x0e0c16).fillRoundedRect(x - 12, y - 12, w + 24, h + 24, 10); vgrad(g, x, y, w, h, [0x2a3a5a, 0xf8b878, 0x141a2a][i], [0x4a6a8a, 0x8a4a3a, 0x1c2840][i], 20); });
    g.fillStyle(0x4a2a20).fillRect(480, 260, 400, 70).fillStyle(0xe8c8a0).fillCircle(640, 200, 34).fillStyle(0xe4e2dc).fillEllipse(640, 178, 78, 44).fillStyle(0xf0a04a).fillRoundedRect(590, 232, 100, 70, 20).fillStyle(0xffe2a0).fillCircle(800, 150, 20); g.fillStyle(0xffffff).fillTriangle(240, 180, 240, 240, 288, 210);
    for (let r = 0; r < 5; r++) for (let k = 0; k < 6; k++) g.fillStyle([0x58b368, 0x3a78c8, 0xe8b23a, 0xd0508a][(r * 2 + k) % 4]).fillRect(952 + k * 43 + (r % 2) * 8, 128 + r * 34, 22 + (k * 11 + r * 5) % 18, 20); g.fillStyle(0xe0312b).fillRect(1080, 112, 3, 196);
    g.fillStyle(0x4a3a34).fillRect(0, 450, 1280, 34); g.fillStyle(0x382c2a).fillRect(0, 484, 1280, 236); g.fillStyle(0x14121c).fillRoundedRect(440, 424, 340, 34, 8); for (let k = 0; k < 15; k++) g.fillStyle(0x4a4660).fillRect(452 + k * 21, 431, 16, 8).fillRect(452 + k * 21, 443, 16, 8);
    for (let k = 0; k < 4; k++) g.fillStyle(0xe0574f).fillRoundedRect(1042 - (k % 2) * 4, 414 - k * 38, 74, 38, 6).fillStyle(0xffffff).fillRect(1044 - (k % 2) * 4, 424 - k * 38, 70, 8); g.fillStyle(0xffffff).fillRoundedRect(250, 410, 44, 40, 8); g.lineStyle(5, 0xffffff).strokeCircle(298, 430, 12);
    g.fillStyle(0xffd890, 0.1).fillTriangle(180, 60, -40, 470, 420, 470);
  });
  // 세린 어머니의 수선집
  bg(scene, 'bg_sew', g => {
    vgrad(g, 0, 0, 1280, 720, 0xf4e4cc, 0xe4cca8); g.fillStyle(0xa87a50).fillRect(60, 70, 560, 290); g.fillStyle(0xf8eedc).fillRect(72, 82, 536, 266);
    const c = [0xe0312b, 0xf08a3a, 0xf2c94c, 0x58b368, 0x3fa0a0, 0x3a78c8, 0x7a5ac0, 0xd0508a, 0x8a5a3a, 0x3a3a44]; for (let r = 0; r < 4; r++) { g.fillStyle(0xa87a50).fillRect(72, 138 + r * 66, 536, 8); for (let k = 0; k < 13; k++) { const x = 84 + k * 40, y = 98 + r * 66; g.fillStyle(0xd8b890).fillRect(x, y, 28, 5).fillRect(x, y + 35, 28, 5); g.fillStyle(c[(k + r * 3) % 10]).fillRect(x + 3, y + 5, 22, 30); } }
    win(g, 700, 90, 240, 220, 0xbfe4f5, 0xf4efe2); g.fillStyle(0xe0312b).fillRect(700, 250, 240, 60); g.fillStyle(0xffffff, 0.4); for (let k = 0; k < 4; k++) g.fillRect(710 + k * 62, 250, 28, 60);
    g.fillStyle(0x8a8a8a).fillRect(990, 110, 250, 7); [0x4a5a78, 0xd86a8a, 0xf0e4c8, 0x5a7a6a].forEach((k, i) => { g.fillStyle(k).fillRoundedRect(1000 + i * 60, 124, 50, 170 - (i % 2) * 40, 8); g.lineStyle(3, 0x8a8a8a).lineBetween(1025 + i * 60, 112, 1025 + i * 60, 126); });
    g.fillStyle(0xb98a5a).fillRect(0, 590, 1280, 130); g.fillStyle(0x8a5a3a).fillRect(380, 470, 560, 26).fillRect(400, 496, 18, 110).fillRect(900, 496, 18, 110); g.fillStyle(0x2a3a34).fillRoundedRect(560, 440, 230, 32, 8).fillRoundedRect(740, 350, 44, 100, 10).fillRoundedRect(570, 340, 214, 44, 16).fillRect(590, 380, 18, 50); g.fillStyle(0xe8b23a).fillRect(620, 352, 100, 8).fillCircle(786, 366, 17); g.fillStyle(0xd8dce0).fillRect(597, 426, 4, 18);
    g.fillStyle(0x5f7fb8).fillRoundedRect(420, 452, 150, 20, 8); [0xd86a8a, 0xf2c94c, 0x7fb8a0, 0x8a7ac0, 0xe8dcc8].forEach((k, i) => g.fillStyle(k).fillRoundedRect(990 + (i % 2) * 8, 562 - i * 26, 210, 26, 9));
    g.fillStyle(0xffffff); for (let k = 0; k < 5; k++) { const a = k * 1.256; g.fillStyle(0xf48aa4).fillCircle(495 + Math.cos(a) * 7, 462 + Math.sin(a) * 5, 4); } g.fillStyle(0xffd27a).fillCircle(495, 462, 3);
  });
  // 서아의 사무실 (밤, 화환)
  bg(scene, 'bg_law', g => {
    vgrad(g, 0, 0, 1280, 720, 0x4a3a34, 0x5f4a3e); win(g, 440, 80, 400, 290, 0x141c3c, 0x343f70); for (let k = 0; k < 22; k++) g.fillStyle(0xffd77a, 0.5 + rnd(k) * 0.5).fillRect(450 + rnd(k + 9) * 370, 230 + rnd(k + 50) * 130, 7, 10); g.fillStyle(0xffffff).fillRect(634, 80, 12, 290);
    [60, 910].forEach((x, s) => { g.fillStyle(0x7a5238).fillRect(x, 60, 310, 440); for (let r = 0; r < 4; r++) { g.fillStyle(0x3a2820).fillRect(x + 12, 74 + r * 106, 286, 94); for (let k = 0; k < 13; k++) { const h = 64 + (k * 13 + r * 7) % 24; g.fillStyle([0x8a2f3a, 0x2f4a7a, 0x3f6a4a, 0xb8903a, 0x5a3a6a][(k + r * 2 + s) % 5]).fillRect(x + 18 + k * 21, 168 + r * 106 - h, 18, h).fillStyle(0xf0d890).fillRect(x + 20 + k * 21, 182 + r * 106 - h, 14, 4); } } });
    g.fillStyle(0x6a4a34).fillRect(0, 560, 1280, 160); g.fillStyle(0x8a2f3a).fillEllipse(640, 650, 900, 110);
    g.fillStyle(0x8a5a38).fillRoundedRect(400, 470, 480, 34, 6).fillStyle(0x6f4628).fillRect(420, 504, 440, 110); g.fillStyle(0xffffff).fillRect(500, 452, 110, 18).fillRect(506, 440, 100, 12); g.fillStyle(0x2f8f68).fillRoundedRect(720, 410, 90, 26, 12).fillStyle(0xe8b23a).fillRect(761, 434, 8, 36).fillRect(742, 466, 46, 6); g.fillStyle(0xfff0b0, 0.14).fillTriangle(764, 420, 620, 520, 900, 520);
    [[150, 600], [330, 640], [950, 640], [1130, 600], [40, 650], [1240, 650]].forEach(([x, y], i) => { g.lineStyle(6, 0x8a6a48).lineBetween(x, y - 90, x - 30, y + 60).lineBetween(x, y - 90, x + 30, y + 60); g.fillStyle(0x3f7a4a).fillCircle(x, y - 100, 62); for (let k = 0; k < 12; k++) { const a = k * 0.524; g.fillStyle([0xf7a8bc, 0xffffff, 0xf2c94c, 0xe0574f][(k + i) % 4]).fillCircle(x + Math.cos(a) * 46, y - 100 + Math.sin(a) * 46, 15); } g.fillStyle(0xffffff).fillRect(x - 10, y - 90, 20, 100).fillStyle(0xe0312b).fillRect(x - 5, y - 78, 10, 60); });
  });
  // 은채의 작업실
  bg(scene, 'bg_clay', g => {
    vgrad(g, 0, 0, 1280, 720, 0xecd8b8, 0xd8b88c); for (let k = 0; k < 40; k++) g.fillStyle(0xc9a678, 0.35).fillEllipse(rnd(k) * 1280, rnd(k + 40) * 540, 60, 14); win(g, 520, 80, 260, 230, 0xbfe4f5, 0xf8f0d8); g.fillStyle(0x7fb87a).fillEllipse(584, 284, 122, 50).fillEllipse(706, 282, 144, 54); g.fillStyle(0xffffff).fillRect(645, 80, 9, 230);
    const pot = (x, y, w, h, c, t) => { g.fillStyle(c).fillPoints([{ x: x - w / 2 + t, y: y - h }, { x: x + w / 2 + t, y: y - h + t / 2 }, { x: x + w * 0.36, y }, { x: x - w * 0.36, y }], true); g.fillStyle(0xffffff, 0.35).fillRect(x - w * 0.28 + t * 0.5, y - h + 8, 6, h * 0.55); g.fillStyle(0x000000, 0.18).fillEllipse(x + t, y - h + t / 4, w * 0.94, 8); };
    [60, 840].forEach((x0, s) => [170, 270, 370, 470].forEach((y, r) => { g.fillStyle(0x8a6040).fillRect(x0, y, 390, 12); for (let k = 0; k < 6; k++) pot(x0 + 36 + k * 64, y, 40 + rnd(k + r * 9 + s * 50) * 14, 34 + rnd(k + r * 5 + s * 30) * 30, [0x7fa8b0, 0xe8e0d0, 0xb86a48, 0x5a7a8a, 0xd0a860, 0x8fb09a][(k + r * 2 + s) % 6], (rnd(k * 3 + r + s * 8) - 0.5) * 14); })); g.fillStyle(0x8a6040).fillRect(60, 150, 12, 420).fillRect(438, 150, 12, 420).fillRect(840, 150, 12, 420).fillRect(1218, 150, 12, 420);
    g.fillStyle(0xa07850).fillRect(0, 570, 1280, 150); g.fillStyle(0x8a6440); for (let x = 0; x < 1280; x += 150) g.fillRect(x, 570, 4, 150);
    g.fillStyle(0x9a4a34).fillRoundedRect(500, 390, 120, 190, { tl: 60, tr: 60, bl: 0, br: 0 }); g.fillStyle(0x2a1410).fillRoundedRect(524, 460, 72, 90, { tl: 36, tr: 36, bl: 0, br: 0 }); g.fillStyle(0xf08a3a).fillEllipse(560, 534, 52, 24).fillStyle(0xffd27a).fillEllipse(560, 540, 30, 14); g.lineStyle(2, 0x7a3426); for (let r = 0; r < 5; r++) g.lineBetween(502, 430 + r * 30, 522, 430 + r * 30).lineBetween(598, 430 + r * 30, 618, 430 + r * 30);
    g.fillStyle(0x6a7a84).fillRoundedRect(670, 510, 130, 90, 10).fillStyle(0xc8d0d4).fillEllipse(735, 508, 116, 24); pot(735, 506, 66, 48, 0xb08a6a, 5);
  });
  // 강연장
  bg(scene, 'bg_hall', g => {
    vgrad(g, 0, 0, 1280, 720, 0x2a2440, 0x4a3a5a);
    g.fillStyle(0xffffff).fillRect(330, 60, 620, 330); g.fillStyle(0xe8f0fa).fillRect(342, 72, 596, 306);
    g.fillStyle(0x3a78c8).fillRect(380, 104, 300, 26); [160, 196, 232].forEach((y, i) => g.fillStyle(0xa8b8cc).fillRect(380, y, 240 - i * 40, 12));
    [[700, 300, 60], [770, 240, 120], [840, 180, 180]].forEach(([x, y, h], i) => g.fillStyle([0x58b368, 0xe8b23a, 0xe0574f][i]).fillRect(x, y, 48, h));
    g.fillStyle(0x6a4a3a).fillRect(0, 430, 1280, 60); g.fillStyle(0x8a6248).fillRect(0, 430, 1280, 10); g.fillStyle(0x4a3226).fillRoundedRect(1010, 330, 110, 130, 8); g.fillStyle(0xe0312b).fillCircle(1065, 390, 18);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 12; k++) g.fillStyle([0x8a2f3a, 0x7a2834, 0x6a222e][r]).fillRoundedRect(-30 + k * 115 + (r % 2) * 56, 510 + r * 70, 96, 90, 18);
  });
  // 해외 학회: 낯선 도시의 컨벤션 센터
  bg(scene, 'bg_abroad', g => {
    vgrad(g, 0, 0, 1280, 720, 0x5aa8e0, 0xf8e8d0);
    g.fillStyle(0xffffff, 0.8).fillEllipse(220, 110, 220, 50).fillEllipse(980, 80, 260, 50);
    [[40, 300, 130], [180, 250, 110], [960, 270, 120], [1100, 230, 140]].forEach(([x, y, w], i) => bld(g, x, y, w, 330, [0xc8a888, 0xb89878, 0xd0b090, 0xb08868][i], 0xfff4d8, 0x8a98a8, i));
    g.fillStyle(0x8a7a6a).fillRect(620, 90, 40, 90).fillTriangle(600, 180, 680, 180, 640, 40); g.fillStyle(0xe8dcc8).fillRect(590, 180, 100, 200); g.fillStyle(0xffffff).fillCircle(640, 226, 34); g.lineStyle(4, 0x3a3a3a).lineBetween(640, 226, 640, 204).lineBetween(640, 226, 656, 232);
    g.fillStyle(0xf4f0e8).fillRect(330, 360, 620, 230); for (let k = 0; k < 7; k++) g.fillStyle(0xbcd4e4).fillRect(350 + k * 86, 400, 62, 180); g.fillStyle(0x3a78c8).fillRoundedRect(400, 330, 480, 50, 10); g.fillStyle(0xffffff).fillRect(430, 350, 420, 10);
    ['0xe0312b', '0xffd27a', '0x58b368', '0x3a78c8', '0x9a7bd0'].forEach((c, i) => { g.fillStyle(0x8a8a8a).fillRect(360 + i * 140, 270, 4, 64); g.fillStyle(Number(c)).fillRect(364 + i * 140, 272, 44, 26); });
    g.fillStyle(0xc8beb0).fillRect(0, 590, 1280, 130); g.lineStyle(2, 0xb0a694); for (let x = 0; x < 1280; x += 80) g.lineBetween(x, 590, x - 60, 720);
  });
  bg(scene, 'bg_gym', g => {
    g.fillStyle(0x3a4252).fillRect(0, 0, 1280, 720); g.fillStyle(0x9fb8c8, 0.5).fillRect(60, 90, 1160, 330); g.lineStyle(6, 0x5a6478); for (let x = 60; x <= 1220; x += 232) g.lineBetween(x, 90, x, 420);
    g.fillStyle(0xf2c94c).fillRect(0, 50, 1280, 14); g.fillStyle(0x23282f).fillRect(0, 520, 1280, 200); for (let k = 0; k < 16; k++) g.fillStyle(0x2c323b).fillRect(k * 80, 520 + (k % 2) * 60, 78, 58);
    [120, 470, 820].forEach(x => { g.fillStyle(0x1a1e26).fillRoundedRect(x, 490, 260, 34, 10).fillRect(x + 220, 320, 18, 180).fillRoundedRect(x + 180, 300, 70, 46, 8); g.fillStyle(0x6fe0c0).fillRect(x + 188, 308, 54, 28); });
    g.fillStyle(0x9aa4b0).fillRect(1090, 400, 160, 12).fillRect(1090, 470, 160, 12); [[1110, 384, 0xe0312b], [1160, 384, 0x3a78c8], [1210, 384, 0xf2c94c], [1120, 454, 0x58b368], [1190, 454, 0xe0312b]].forEach(([x, y, c]) => g.fillStyle(c).fillCircle(x, y, 18).fillCircle(x + 24, y, 18).fillRect(x, y - 4, 24, 8));
  });
  bg(scene, 'bg_climb', g => {
    g.fillStyle(0xd8d2c6).fillRect(0, 0, 1280, 720); g.fillStyle(0xc4bcae).fillTriangle(0, 0, 420, 0, 0, 560).fillTriangle(1280, 0, 900, 0, 1280, 600); g.fillStyle(0xe6e0d4).fillTriangle(420, 0, 900, 0, 660, 560);
    const c = [0xe0312b, 0x3a78c8, 0x58b368, 0xf2c94c, 0x9a5ac0, 0xf08a3a];
    for (let i = 0; i < 64; i++) { const x = 40 + rnd(i) * 1200, y = 40 + rnd(i + 90) * 490; g.fillStyle(c[i % 6]).fillEllipse(x, y, 34 + (i % 3) * 14, 24 + (i % 2) * 12); g.fillStyle(0x000000, 0.2).fillCircle(x, y, 4); }
    g.fillStyle(0x2f6a9a).fillRect(0, 570, 1280, 150); g.fillStyle(0x3f7fb4).fillRect(0, 570, 1280, 24); g.lineStyle(3, 0x27597f); for (let x = 0; x < 1280; x += 256) g.lineBetween(x, 570, x, 720);
  });
  // 옷가게와 미용실
  bg(scene, 'bg_store', g => {
    vgrad(g, 0, 0, 1280, 720, 0xf8ece4, 0xeed8cc); g.fillStyle(0xd8b8a4).fillRect(0, 560, 1280, 160); g.fillStyle(0xe8cdbc).fillRect(0, 560, 1280, 12);
    g.fillStyle(0xc9a27a).fillRect(80, 180, 420, 10); [0x2a3f78, 0xffffff, 0x8a5a4a, 0x5a7a6a, 0xd86a8a, 0x3a3a44, 0xe8c070].forEach((c, i) => { g.fillStyle(0x8a8a8a).fillRect(112 + i * 56, 182, 4, 16); g.fillStyle(c).fillRoundedRect(92 + i * 56, 196, 46, 150, 10); });
    g.fillStyle(0xc9a27a).fillRect(80, 400, 420, 10); [0x3a3a44, 0x8a5a3a, 0xffffff, 0xe0574f].forEach((c, i) => g.fillStyle(c).fillRoundedRect(100 + i * 100, 370, 70, 30, 12));
    g.fillStyle(0xe8b23a).fillRoundedRect(560, 120, 220, 420, 110); vgrad(g, 576, 160, 188, 360, 0xe4f0f8, 0xc8dcea, 20); g.fillStyle(0xffffff, 0.5).fillTriangle(600, 200, 660, 200, 600, 360);
    g.fillStyle(0x6a3a3a).fillRoundedRect(880, 330, 170, 170, 30).fillRect(950, 500, 30, 60); g.fillStyle(0x8a4a4a).fillRoundedRect(900, 260, 130, 130, 24); win(g, 1080, 140, 150, 260, 0xd8ecf8, 0xf8f0e0);
  });
  bg(scene, 'bg_clinic', g => {
    vgrad(g, 0, 0, 1280, 720, 0xeef6f8, 0xdceaee); g.fillStyle(0xc8dade).fillRect(0, 560, 1280, 160); win(g, 90, 110, 330, 260, 0xa8d8f0, 0xe8f6fb);
    g.fillStyle(0xffffff).fillRoundedRect(500, 120, 320, 200, 16); g.lineStyle(6, 0x8fb8c4).strokeCircle(660, 220, 62).lineBetween(640, 230, 660, 246).lineBetween(660, 246, 682, 230); g.fillStyle(0x8fb8c4).fillCircle(640, 206, 6).fillCircle(680, 206, 6);
    g.fillStyle(0xf4fafb).fillRoundedRect(420, 430, 520, 70, 30); g.fillStyle(0x7fb0bc).fillRect(470, 500, 24, 70).fillRect(860, 500, 24, 70); g.fillStyle(0xffffff).fillRoundedRect(430, 400, 120, 50, 20);
    g.fillStyle(0x9ab0b8).fillRect(1060, 150, 12, 420); g.fillStyle(0xfff4c8).fillEllipse(1030, 160, 170, 60); g.fillStyle(0x58a868).fillEllipse(1200, 430, 100, 160); g.fillStyle(0xe8e0d0).fillRect(1170, 490, 60, 80);
  });
  // 모임: 은은한 불빛의 술집
  bg(scene, 'bg_bar', g => {
    vgrad(g, 0, 0, 1280, 720, 0x3a2420, 0x5a3a2c); g.fillStyle(0x2a1814).fillRect(120, 90, 1040, 300);
    for (let r = 0; r < 3; r++) { g.fillStyle(0x7a5238).fillRect(130, 170 + r * 92, 1020, 10); for (let k = 0; k < 28; k++) { const c = [0x4a7a4a, 0x8a2a3a, 0xd0a040, 0x3a5a7a, 0xb86a3a][(r * 3 + k) % 5]; g.fillStyle(c).fillRoundedRect(146 + k * 36, 116 + r * 92, 18, 54, 5).fillRect(151 + k * 36, 104 + r * 92, 8, 14); } }
    [260, 640, 1020].forEach(x => { g.fillStyle(0x1a1010).fillRect(x - 2, 0, 4, 60); g.fillStyle(0xffd890).fillEllipse(x, 72, 60, 36); g.fillStyle(0xffd890, 0.1).fillTriangle(x, 60, x - 220, 520, x + 220, 520); });
    g.fillStyle(0x8a5a3a).fillRect(0, 500, 1280, 40); g.fillStyle(0x6a4028).fillRect(0, 540, 1280, 180); [[420, 0xd0a040], [520, 0x8a2a3a], [760, 0x8a2a3a], [860, 0xd0a040]].forEach(([x, c]) => { g.fillStyle(0xffffff, 0.5).fillRoundedRect(x, 450, 30, 34, 8).fillRect(x + 13, 484, 4, 16); g.fillStyle(c).fillRoundedRect(x + 3, 464, 24, 18, 6); });
  });
  bg(scene, 'bg_cafe', g => {
    vgrad(g, 0, 0, 1280, 720, 0xf8ecd8, 0xecd4b0); win(g, 120, 90, 460, 330, 0xbfe4f4, 0xf8f0d8); g.fillStyle(0x58a868).fillCircle(220, 400, 60).fillCircle(330, 390, 70).fillCircle(470, 404, 56); g.fillStyle(0xffffff).fillRect(344, 80, 10, 350);
    g.fillStyle(0x3a4a44).fillRoundedRect(700, 90, 380, 220, 10); [120, 160, 200, 240].forEach((y, i) => g.fillStyle(0xf8f0d8, 0.8).fillRect(730, y, 220 - (i % 2) * 50, 10).fillRect(1000, y, 46, 10));
    [640, 1140].forEach(x => { g.fillStyle(0x5a4030).fillRect(x - 2, 0, 4, 70); g.fillStyle(0xe8a23a).fillTriangle(x - 40, 100, x + 40, 100, x, 60); });
    g.fillStyle(0xb98a5a).fillRect(0, 560, 1280, 160); g.fillStyle(0x8a5a3a).fillEllipse(640, 500, 520, 70).fillRect(628, 510, 24, 160); g.fillStyle(0xffffff).fillRoundedRect(520, 440, 60, 42, 10).fillRoundedRect(720, 440, 60, 42, 10).fillEllipse(640, 486, 110, 24); g.fillStyle(0xe0788a).fillTriangle(606, 480, 676, 480, 660, 446); g.fillStyle(0xffffff).fillRect(612, 470, 58, 6);
  });
  bg(scene, 'bg_movie', g => {
    g.fillStyle(0x14101e).fillRect(0, 0, 1280, 720); g.fillStyle(0xffffff, 0.05).fillTriangle(640, 720, 160, 60, 1120, 60); g.fillStyle(0xf4f0e4).fillRect(180, 50, 920, 400);
    vgrad(g, 192, 62, 896, 376, 0xf0905a, 0x5a3a7a, 30); g.fillStyle(0xffe8b0).fillCircle(640, 300, 70); g.fillStyle(0x2a1e3a).fillRect(192, 350, 896, 88); g.fillStyle(0x1a1226).fillEllipse(600, 340, 26, 60).fillCircle(600, 300, 14).fillEllipse(650, 342, 26, 56).fillCircle(650, 306, 13);
    g.fillStyle(0x7a1f2c).fillRect(0, 0, 150, 560).fillRect(1130, 0, 150, 560); g.fillStyle(0x5a1420); [30, 80, 120, 1160, 1200, 1250].forEach(x => g.fillRect(x, 0, 12, 560));
    for (let r = 0; r < 2; r++) for (let k = 0; k < 12; k++) g.fillStyle(r ? 0x4a1822 : 0x5f2130).fillRoundedRect(-30 + k * 115 + r * 56, 540 + r * 80, 98, 130, 20);
  });
  bg(scene, 'bg_river', g => {
    vgrad(g, 0, 0, 1280, 400, 0x3a4a8a, 0xf8a878); g.fillStyle(0xffe0a0).fillCircle(900, 330, 54);
    [[0, 250, 110], [120, 200, 80], [210, 280, 120], [340, 230, 70], [1010, 240, 90], [1110, 190, 80], [1200, 260, 90]].forEach(([x, y, w], i) => bld(g, x, y, w, 160, 0x3a3a64, 0xffd890, 0x50507a, i));
    vgrad(g, 0, 400, 1280, 170, 0xd88a78, 0x4a5a94); g.fillStyle(0xffe8b8, 0.5); for (let i = 0; i < 26; i++) g.fillRect(820 + (i * 53) % 180, 410 + (i * 17) % 150, 40, 3);
    g.fillStyle(0x5a6484).fillRect(0, 380, 1280, 14); for (let x = 60; x < 1280; x += 200) { g.fillRect(x, 390, 20, 50); } g.lineStyle(5, 0x6a7494); for (let x = 70; x < 1200; x += 200) { g.beginPath(); g.arc(x + 100, 382, 100, Math.PI, Math.PI * 2); g.strokePath(); }
    g.fillStyle(0x4a7a52).fillRect(0, 560, 1280, 160); g.fillStyle(0xc8b898).fillRect(0, 620, 1280, 60); g.fillStyle(0x7a5238).fillRect(180, 560, 180, 12).fillRect(180, 590, 180, 12).fillRect(194, 600, 10, 34).fillRect(336, 600, 10, 34); g.fillStyle(0x3a3a44).fillRect(1090, 400, 8, 230); g.fillStyle(0xfff0b8).fillCircle(1094, 394, 18);
  });
  bg(scene, 'bg_drive', g => {
    vgrad(g, 0, 0, 1280, 360, 0xf8b070, 0xfce0b0); g.fillStyle(0xfff4d0).fillCircle(420, 260, 60); vgrad(g, 0, 330, 1280, 150, 0x5aa0c0, 0x3a7a9a, 20); g.fillStyle(0xffffff, 0.5); for (let i = 0; i < 20; i++) g.fillRect((i * 137) % 1280, 344 + (i * 31) % 120, 60, 3);
    g.fillStyle(0x7a9a5a).fillTriangle(760, 480, 1280, 480, 1280, 180); g.fillStyle(0x64864a).fillTriangle(940, 480, 1280, 480, 1280, 260);
    g.fillStyle(0xd8c8a0).fillRect(0, 470, 1280, 30); g.fillStyle(0x5a6070).fillRect(0, 500, 1280, 220); g.fillStyle(0xffffff); for (let k = 0; k < 8; k++) g.fillRect(30 + k * 170, 606, 100, 10); g.fillStyle(0xe8e8e8); for (let k = 0; k < 11; k++) g.fillRect(k * 124, 456, 10, 46); g.fillRect(0, 462, 1280, 8);
  });
  // 집: 방 두 개 아파트, 한강뷰
  const home = (key, view) => bg(scene, key, g => {
    vgrad(g, 0, 0, 1280, 720, view ? 0xe8e4dc : 0xf4ead8, view ? 0xd4ccc0 : 0xe4d2b4); view ? view(g) : win(g, 420, 100, 380, 260, 0x9fd8f5, 0xe8f6fb);
    if (!view) { g.fillStyle(0xd8d0c0).fillRect(440, 240, 70, 120).fillRect(540, 200, 80, 160).fillRect(660, 260, 110, 100); }
    g.fillStyle(view ? 0x8a6a50 : 0xc09a6a).fillRect(0, 550, 1280, 170); g.fillStyle(0xe8dcc8).fillEllipse(640, 640, 700, 90);
    g.fillStyle(view ? 0x4a5a6a : 0x7a9a8a).fillRoundedRect(380, 440, 520, 140, 34).fillRoundedRect(400, 390, 480, 100, 30); g.fillStyle(view ? 0x5f7080 : 0x8fb0a0).fillRoundedRect(430, 450, 200, 70, 18).fillRoundedRect(650, 450, 200, 70, 18); g.fillStyle(0xe8b23a).fillRoundedRect(450, 420, 70, 60, 14);
    g.fillStyle(0x58a868).fillEllipse(1130, 380, 120, 180).fillEllipse(1080, 420, 80, 120); g.fillStyle(0xffffff).fillRect(1090, 470, 80, 90); g.fillStyle(0x3a3a44).fillRect(150, 180, 10, 380); g.fillStyle(0xffe8b0).fillTriangle(90, 230, 220, 230, 155, 140);
  });
  home('bg_home2');
  home('bg_home3', g => {
    g.fillStyle(0xffffff).fillRect(250, 50, 800, 350); vgrad(g, 262, 62, 776, 326, 0x3a3f7a, 0xf8a070, 30); g.fillStyle(0xffe0a0).fillCircle(760, 270, 36);
    [[270, 200, 60], [340, 160, 70], [430, 220, 60], [860, 180, 60], [940, 220, 80]].forEach(([x, y, w], i) => bld(g, x, y, w, 300 - y, 0x3a3a64, 0xffd890, 0x50507a, i)); g.fillStyle(0xc87a78).fillRect(262, 300, 776, 88); g.fillStyle(0xffe8b8, 0.6); for (let i = 0; i < 12; i++) g.fillRect(700 + (i * 29) % 110, 306 + i * 6, 30, 3);
    g.fillStyle(0xffffff).fillRect(514, 50, 10, 350).fillRect(776, 50, 10, 350);
  });
  // 결혼식장: 꽃 아치와 긴 카펫
  bg(scene, 'bg_wedding', g => {
    vgrad(g, 0, 0, 1280, 720, 0xfdf6f0, 0xf4e0dc); [160, 360, 920, 1120].forEach(x => { win(g, x - 60, 70, 110, 300, 0xd8ecf8, 0xfff4e0); });
    g.fillStyle(0xead8cc).fillRect(0, 540, 1280, 180); g.fillStyle(0xffffff).fillPoints([{ x: 560, y: 500 }, { x: 720, y: 500 }, { x: 900, y: 720 }, { x: 380, y: 720 }], true);
    g.lineStyle(16, 0xffffff); g.beginPath(); g.arc(640, 330, 190, Math.PI, Math.PI * 2); g.strokePath(); g.fillStyle(0xffffff).fillRect(442, 330, 16, 190).fillRect(822, 330, 16, 190);
    for (let i = 0; i <= 26; i++) { const a = Math.PI + Math.PI * i / 26, x = 640 + Math.cos(a) * 192, y = 330 + Math.sin(a) * 192; g.fillStyle([0xf7a8bc, 0xffffff, 0xf48aa4, 0xfcd8e0][i % 4]).fillCircle(x, y, 20 + (i % 3) * 5); g.fillStyle(0x7fb87a).fillEllipse(x + 12, y + 14, 16, 9); }
    [[450, 520], [830, 520]].forEach(([x, y]) => { [[0, 0], [-24, 10], [24, 8], [0, 22]].forEach(([dx, dy], k) => g.fillStyle([0xf48aa4, 0xffffff, 0xf7a8bc, 0xfcd8e0][k]).fillCircle(x + dx, y + dy, 22)); });
    for (let s of [-1, 1]) for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) { const x = 640 + s * (250 + r * 30 + k * 130), y = 580 + r * 50; g.fillStyle(0xffffff).fillRoundedRect(x - 34, y - 44, 68, 60, 12); g.fillStyle(0xf7a8bc).fillCircle(x - s * 34, y - 36, 8); }
    g.fillStyle(0xf9c6d4); for (let i = 0; i < 40; i++) g.fillEllipse((i * 173) % 1280, (i * 97) % 700, 11, 7);
  });
  // 유라의 공연장: 객석에서 본 무대
  bg(scene, 'bg_concert', g => {
    vgrad(g, 0, 0, 1280, 720, 0x3a1a22, 0x5a2a2c); vgrad(g, 180, 60, 920, 430, 0xb07a48, 0xe0b070);
    for (let k = 0; k < 11; k++) g.fillStyle(0x8a5a34, 0.35).fillRect(196 + k * 84, 60, 6, 430);
    for (let s of [0, 1]) for (let k = 0; k < 5; k++) g.fillStyle(k % 2 ? 0x7a1a2a : 0x942636).fillRect(s ? 1240 - k * 40 : k * 40, 0, 40, 520);
    g.fillStyle(0x942636).fillRect(0, 0, 1280, 64); for (let k = 0; k < 16; k++) g.fillStyle(0x7a1a2a).fillEllipse(40 + k * 80, 64, 80, 44); g.fillStyle(0xe8b23a).fillRect(0, 58, 1280, 5);
    g.fillStyle(0xc88a50).fillRect(150, 470, 980, 70); g.fillStyle(0x7a4a2a).fillRect(150, 540, 980, 26);
    g.fillStyle(0xfff0c0, 0.2).fillTriangle(640, 40, 420, 520, 860, 520); g.fillStyle(0xfff4d0, 0.4).fillEllipse(640, 506, 420, 44);
    g.fillStyle(0x3a2418).fillRoundedRect(600, 430, 80, 12, 4).fillRect(608, 440, 7, 60).fillRect(665, 440, 7, 60).fillRoundedRect(606, 360, 68, 60, 8);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 14; k++) g.fillStyle([0x6a1826, 0x5a1420, 0x48101a][r]).fillRoundedRect(-30 + k * 98 - r * 22, 574 + r * 48, 88, 90, 18);
  });
  // 공항 (눈 오는 밤)
  bg(scene, 'bg_airport', g => {
    vgrad(g, 0, 0, 1280, 720, 0xdfe6ee, 0xc2ccd8); win(g, 40, 90, 1200, 340, 0x141c3c, 0x4a5a8a);
    g.fillStyle(0xe8eef6).fillRect(40, 380, 1200, 50); g.fillStyle(0xf4f7fb).fillEllipse(560, 318, 460, 62).fillTriangle(720, 300, 800, 220, 800, 312).fillTriangle(500, 322, 610, 322, 470, 372); g.fillStyle(0x3a6ab8).fillRect(360, 326, 410, 7); g.fillStyle(0x2a3a5a); for (let k = 0; k < 13; k++) g.fillCircle(400 + k * 24, 308, 5);
    for (let k = 0; k < 90; k++) g.fillStyle(0xffffff, 0.85).fillCircle(46 + rnd(k) * 1188, 96 + rnd(k + 90) * 326, 2 + rnd(k + 7) * 3); for (let x = 340; x < 1240; x += 300) g.fillStyle(0xffffff).fillRect(x - 6, 90, 12, 340);
    g.fillStyle(0x1c2434).fillRoundedRect(430, 18, 420, 92, 10); for (let r = 0; r < 3; r++) { g.fillStyle(0xf2c94c).fillRect(450, 34 + r * 22, 90, 9).fillRect(560, 34 + r * 22, 130, 9); g.fillStyle(0xf0574f).fillRect(740, 34 + r * 22, 84, 9); }
    g.fillStyle(0xb4bfcc).fillRect(0, 540, 1280, 180); g.fillStyle(0xffffff, 0.25).fillEllipse(640, 620, 1000, 50);
    for (let s = 0; s < 2; s++) for (let k = 0; k < 4; k++) { const x = 90 + s * 640 + k * 116; g.fillStyle(0x3f5f95).fillRoundedRect(x, 440, 104, 76, 12).fillStyle(0x345080).fillRoundedRect(x, 510, 104, 26, 8); g.fillStyle(0x8a96a4).fillRect(x + 14, 536, 8, 40).fillRect(x + 82, 536, 8, 40); }
  });
  // 도시 지도 (개인 시간 화면)
  bg(scene, 'bg_city', g => {
    vgrad(g, 0, 0, 1280, 720, 0xa8dcc0, 0x8accaa); for (let i = 0; i < 60; i++) g.fillStyle(0x7abf98).fillCircle(rnd(i) * 1280, 70 + rnd(i + 70) * 480, 10 + (i % 4) * 5);
    g.fillStyle(0x7ac0e4).fillPoints([{ x: 0, y: 560 }, { x: 380, y: 596 }, { x: 800, y: 560 }, { x: 1280, y: 600 }, { x: 1280, y: 720 }, { x: 0, y: 720 }], true); g.fillStyle(0xffffff, 0.4); for (let i = 0; i < 24; i++) g.fillRect((i * 181) % 1280, 606 + (i * 29) % 100, 44, 3);
    g.lineStyle(52, 0xe8ead8).lineBetween(-20, 340, 1300, 340).lineBetween(340, 40, 340, 580).lineBetween(640, 40, 640, 580).lineBetween(940, 40, 940, 580); g.lineStyle(3, 0xffffff); for (let x = 0; x < 1280; x += 44) g.lineBetween(x, 340, x + 22, 340); for (const x of [340, 640, 940]) for (let y = 60; y < 570; y += 44) g.lineBetween(x, y, x, y + 22);
  });
}
