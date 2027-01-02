// 임시 그림: 코드로 텍스처를 만듭니다. AI 그림이 준비되면 같은 키로 이미지를 불러오면 교체됩니다.
import { OTC, SYRUPS, EXTS, PILLS } from '../data/items.js';
import { darker } from './ui.js';

export const LOOKS = [
  { skin: 0xf2c9a5, hair: 0x2b2320, top: 0x3d6fb6, pants: 0x2c3440, style: 'short' },
  { skin: 0xe0ac85, hair: 0x4a3426, top: 0xb5546a, pants: 0x3a3340, style: 'long' },
  { skin: 0xf2c9a5, hair: 0xcfcfcf, top: 0x6b8f5e, pants: 0x2c3440, style: 'bald', glasses: 1 },
  { skin: 0xc98e66, hair: 0x1d1a18, top: 0xe07a3a, pants: 0x33415c, style: 'short' },
  { skin: 0xf2c9a5, hair: 0x3a2a20, top: 0xe8a1b0, pants: 0x3a3340, style: 'bun' },
  { skin: 0xe0ac85, hair: 0x6b4a2e, top: 0xd6b25b, pants: 0x23262b, style: 'short', glasses: 1 },
  { skin: 0xf2c9a5, hair: 0xd0d0d0, top: 0x7c6bd6, pants: 0x3a3340, style: 'bun', glasses: 1 },
  { skin: 0xc98e66, hair: 0x2b2320, top: 0x3fa39a, pants: 0x2c3440, style: 'long' },
];

export function person(scene, key, L, gown) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  g.fillStyle(0x000000, 0.18).fillEllipse(32, 125, 46, 8);
  if (L.skirt) g.fillStyle(L.skin).fillRoundedRect(22, 96, 7, 26, 3).fillRoundedRect(35, 96, 7, 26, 3);
  else g.fillStyle(L.pants).fillRoundedRect(19, 86, 12, 36, 5).fillRoundedRect(33, 86, 12, 36, 5);
  g.fillStyle(0x2a2522).fillEllipse(25, 122, 17, 7).fillEllipse(39, 122, 17, 7);
  if (L.style === 'long') g.fillStyle(L.hair).fillRoundedRect(16, 12, 32, 36, 10);
  if (L.style === 'pony') g.fillStyle(L.hair).fillEllipse(50, 30, 10, 30);
  const body = gown ? 0xffffff : L.top;
  g.fillStyle(body).fillRoundedRect(7, 44, 11, 38, 5).fillRoundedRect(46, 44, 11, 38, 5);
  g.fillStyle(L.skin).fillCircle(12, 84, 5).fillCircle(52, 84, 5);
  g.fillStyle(body).fillRoundedRect(14, 40, 36, gown ? 58 : 52, 12);
  if (gown) {
    g.fillStyle(L.tie || 0x2f8f88).fillTriangle(25, 40, 39, 40, 32, 58);
    g.lineStyle(1.5, 0xd5dedc).lineBetween(32, 58, 32, 96);
    g.fillStyle(0xe0312b).fillRect(37, 60, 9, 5);
  }
  g.fillStyle(0x000000, 0.1).fillRoundedRect(36, 40, 14, gown ? 58 : 52, { tl: 0, tr: 12, bl: 0, br: 12 });
  if (L.skirt) { g.fillStyle(L.skirt).fillPoints([{ x: 15, y: 82 }, { x: 49, y: 82 }, { x: 55, y: 106 }, { x: 9, y: 106 }], true); g.fillStyle(0xffffff).fillRect(26, 42, 12, 30); }
  g.fillStyle(L.skin).fillRect(28, 31, 8, 11).fillCircle(32, 21, 15);
  g.fillStyle(L.hair);
  if (L.style === 'bald') { g.fillRoundedRect(15, 16, 5, 10, 2).fillRoundedRect(44, 16, 5, 10, 2); }
  else {
    g.beginPath(); g.arc(32, 20, 16, Math.PI, 2 * Math.PI); g.closePath(); g.fillPath();
    if (L.style === 'bun' || L.style === 'topbun') g.fillCircle(32, 5, 7);
    if (L.style === 'topbun') g.fillRoundedRect(15, 14, 6, 16, 3).fillRoundedRect(43, 14, 6, 16, 3);
    if (L.style === 'bob') g.fillRoundedRect(15, 14, 8, 22, 4).fillRoundedRect(41, 14, 8, 22, 4);
    if (L.style === 'pony') g.fillEllipse(50, 20, 10, 26);
    if (L.style === 'perm') [[18, 10], [26, 5], [38, 5], [46, 10], [16, 20], [48, 20]].forEach(([x, y]) => g.fillCircle(x, y, 6));
  }
  if (L.pin) g.fillStyle(0xffd27a).fillCircle(43, 9, 3.5);
  g.fillStyle(0x222222).fillCircle(27, 22, 1.9).fillCircle(37, 22, 1.9);
  if (L.glasses) { g.lineStyle(1.4, 0x333333).strokeCircle(27, 22, 4.5).strokeCircle(37, 22, 4.5); }
  g.fillStyle(0xff7a7a, 0.35).fillCircle(22, 27, 3).fillCircle(42, 27, 3);
  g.lineStyle(1.6, 0x7a3030); g.beginPath(); g.arc(32, 26, 4, 0.3, Math.PI - 0.3); g.strokePath();
  g.generateTexture(key, 64, 128);
  g.destroy();
}

export function pkg(g, shape, col, ox = 0, oy = 0) {
  const d = darker(col, 22);
  if (shape === 'box') {
    g.fillStyle(col).fillRoundedRect(ox + 6, oy + 10, 44, 50, 4);
    g.fillStyle(0xffffff, 0.9).fillRect(ox + 6, oy + 28, 44, 12);
    g.fillStyle(d).fillRect(ox + 42, oy + 10, 8, 50);
  } else if (shape === 'bottle') {
    g.fillStyle(d).fillRoundedRect(ox + 21, oy + 4, 14, 10, 3);
    g.fillStyle(col).fillRoundedRect(ox + 23, oy + 12, 10, 8, 2).fillRoundedRect(ox + 13, oy + 20, 30, 40, 8);
    g.fillStyle(0xffffff, 0.9).fillRect(ox + 13, oy + 34, 30, 12);
    g.fillStyle(0xffffff, 0.35).fillRoundedRect(ox + 16, oy + 23, 5, 30, 2);
  } else if (shape === 'tube') {
    g.fillStyle(d).fillRoundedRect(ox + 22, oy + 50, 12, 10, 2);
    g.fillStyle(col).fillRoundedRect(ox + 14, oy + 6, 28, 46, { tl: 2, tr: 2, bl: 10, br: 10 });
    g.fillStyle(0xffffff, 0.9).fillRect(ox + 14, oy + 22, 28, 10);
  } else if (shape === 'pouch') {
    g.fillStyle(col).fillRoundedRect(ox + 8, oy + 8, 40, 52, 10);
    g.fillStyle(0xffffff, 0.9).fillRoundedRect(ox + 14, oy + 26, 28, 14, 4);
    g.lineStyle(2, d); for (let i = 0; i < 5; i++) g.lineBetween(ox + 10 + i * 8, oy + 12, ox + 14 + i * 8, oy + 16);
  } else { // jar
    g.fillStyle(d).fillRoundedRect(ox + 9, oy + 10, 38, 11, 3);
    g.fillStyle(col).fillRoundedRect(ox + 11, oy + 20, 34, 40, 8);
    g.fillStyle(0xffffff, 0.9).fillRect(ox + 11, oy + 32, 34, 14);
  }
}

function icon(scene, key, shape, col) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  pkg(g, shape, col);
  g.generateTexture(key, 56, 64);
  g.destroy();
}

function syrup(scene, key, col) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  g.fillStyle(0x6a4a2a).fillRoundedRect(20, 2, 16, 12, 3);
  g.fillStyle(0xc8d8d8, 0.9).fillRoundedRect(22, 12, 12, 10, 2).fillRoundedRect(10, 20, 36, 50, 9);
  g.fillStyle(col).fillRoundedRect(12, 32, 32, 36, 7);
  g.fillStyle(0xffffff, 0.95).fillRect(10, 40, 36, 14);
  g.fillStyle(0xffffff, 0.4).fillRoundedRect(14, 24, 5, 40, 2);
  g.generateTexture(key, 56, 72);
  g.destroy();
}

/* ---------- 대사 장면용 인물 상반신 (360×480) ---------- */
export const CHARS = {
  hero:  { skin: 0xf2c9a5, hair: 0x2b2320, hairStyle: 'hero', outfit: 'gown' },
  heroH: { skin: 0xf2c9a5, hair: 0x2b2320, hairStyle: 'hero', outfit: 'hoodie' },
  // 여자 주인공 편 (진짜 그림이 오기 전 임시)
  heroF:  { skin: 0xf6d4bc, hair: 0x4a3024, hairStyle: 'pony', outfit: 'gown', tie: 0x2f8f88 },
  heroFH: { skin: 0xf6d4bc, hair: 0x4a3024, hairStyle: 'pony', outfit: 'hoodie', top: 0xe8a0b0 },
  haejun:   { skin: 0xe0b08a, hair: 0x1e1a18, hairStyle: 'hero', outfit: 'hoodie', top: 0xc4382e, blush: 1 },              // 소방관
  hansol: { skin: 0xe8bc94, hair: 0x2a2018, hairStyle: 'hero', outfit: 'apron', blush: 1 },                               // 꽃집 사장 (임시)
  taemin:   { skin: 0xf2cfb4, hair: 0x2a2a30, hairStyle: 'part', outfit: 'hoodie', top: 0x5a6a7a, glasses: 1, blush: 1 },  // 개발자
  jeongwoo: { skin: 0xe4b48c, hair: 0x1a1816, hairStyle: 'hero', outfit: 'tee', top: 0xf4f4f0, blush: 1 },                 // 태권도장 관장
  yunho:    { skin: 0xf4d6c0, hair: 0x3a3048, hairStyle: 'part', outfit: 'staff', blush: 1 },                              // 전 프로게이머
  seojin:   { skin: 0xf0ccb0, hair: 0x2a221c, hairStyle: 'hero', outfit: 'staff', glasses: 1, blush: 1 },                 // 공대 휴학생
  geonwoo:  { skin: 0xd8a47c, hair: 0x1a1a1e, hairStyle: 'hero', outfit: 'hoodie', top: 0x1f4f8a, blush: 1 },              // 투수
  ethan:    { skin: 0xfbe3d6, hair: 0xc8a050, hairStyle: 'perm', outfit: 'jacket', top: 0xc8b48a, blush: 1 }, // 여행 영상 크리에이터
  jihan:    { skin: 0xf0cdb0, hair: 0x22262e, hairStyle: 'part', outfit: 'gown', tie: 0x4a5a6a, glasses: 1, blush: 1 },     // 고용 약사
  mom:   { skin: 0xf0c4a0, hair: 0x6b4a3a, hairStyle: 'perm', outfit: 'gown', glasses: 1 },
  boss:  { skin: 0xe8b890, hair: 0x3a3a3a, hairStyle: 'bald', outfit: 'gown', mustache: 1 },
  sales: { skin: 0xeec09a, hair: 0x1e1a18, hairStyle: 'part', outfit: 'suit' },   // 도매상 박 과장
  chorong: { skin: 0xf6d2b4, hair: 0x6b4a32, hairStyle: 'long', outfit: 'cardigan', pin: 1, blush: 1 },   // 동네 약국 히로인
  dasom:   { skin: 0xf8d8c0, hair: 0x9a5a32, hairStyle: 'bob', outfit: 'apron', pin: 1, blush: 1 },        // 동네 약국 두 번째 인연 (꽃집 사장, 임시)
  yubin:   { skin: 0xf7d6bc, hair: 0x2a1c18, hairStyle: 'bob', outfit: 'bank', blush: 1 },        // 역 앞 손님 히로인 (은행원)
  hyunseo: { skin: 0xeec4a0, hair: 0x3a2a22, hairStyle: 'pony', outfit: 'chef', blush: 1 },       // 아파트 손님 히로인 (요리사)
  jeongsuk:{ skin: 0xeec09c, hair: 0x4a3a32, hairStyle: 'perm', outfit: 'apron' },                // 현서 엄마, 단골 정숙 여사
  chaea:   { skin: 0xf8dcc4, hair: 0xb8743a, hairStyle: 'pony', outfit: 'staff', pin: 1, blush: 1 },  // 역 앞 직원 (전 연습생)
  hayun:   { skin: 0xf4d2b8, hair: 0x1e1814, hairStyle: 'bob', outfit: 'staff', glasses: 1, blush: 1 }, // 아파트 직원 (약대 준비생)
  jiwoo:   { skin: 0xf6d6c0, hair: 0x5a3a30, hairStyle: 'topbun', outfit: 'hoodie', top: 0x5aa88a, pencil: 1, blush: 1 },   // 메디컬빌딩 손님 히로인 (웹툰 작가)
  sophie:  { skin: 0xfce4d6, hair: 0xe6c27a, hairStyle: 'long', outfit: 'hoodie', top: 0x7fa8d8, collar: 1, eye: 0x3f78b8, braid: 1, blush: 1 },   // 메디컬빌딩 손님 히로인 (스웨덴)
  halmoni: { skin: 0xe8bc98, hair: 0xd8d8d4, hairStyle: 'perm', outfit: 'apron', wrinkle: 1 },     // 소피 하숙집 할머니
  yunseul: { skin: 0xf8dcc8, hair: 0x20242e, hairStyle: 'long', sleek: 1, outfit: 'gown', tie: 0x2a3f78, blush: 1 },        // 고용 약사 히로인
  oh:      { skin: 0xeec09c, hair: 0x2e2622, hairStyle: 'perm', outfit: 'staff', glasses: 1 },    // 직원 오 여사
  minjae:  { skin: 0xf0c8a4, hair: 0x4a3222, hairStyle: 'hero', outfit: 'staff' },                // 직원 민재
  guest:   { skin: 0xf0c4a0, hair: 0x6b4a3a, hairStyle: 'perm', outfit: 'apron', shades: 1 },     // 몰래 온 엄마
};

export const FACES = ['n', 's', 'x'];
export function bust(scene, key, P, face) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  const cx = 180, hy = 190;
  if (P.veil) g.fillStyle(0xffffff, 0.75).fillRoundedRect(cx - 150, hy - 96, 300, 400, { tl: 140, tr: 140, bl: 20, br: 20 });
  // 긴 머리 뒷부분
  if (P.hairStyle === 'long') g.fillStyle(P.hair).fillRoundedRect(cx - 112, hy - 70, 224, 250, 100);
  if (P.hairStyle === 'pony') { g.fillStyle(P.hair).fillEllipse(cx + 104, hy + 40, 70, 200); g.fillStyle(0x000000, 0.08).fillEllipse(cx + 112, hy + 60, 30, 150); }
  if (P.hairStyle === 'bob') g.fillStyle(P.hair).fillRoundedRect(cx - 112, hy - 70, 224, 180, 80);
  if (P.hairStyle === 'topbun') g.fillStyle(P.hair).fillEllipse(cx + 14, hy - 122, 104, 88).fillRoundedRect(cx - 104, hy - 60, 208, 130, 70);
  // 몸
  if (P.outfit === 'cardigan') {
    g.fillStyle(0xf2a7bf).fillRoundedRect(40, 300, 280, 200, 70);
    g.fillStyle(0xffffff).fillTriangle(cx - 52, 300, cx + 52, 300, cx, 430);
    g.fillStyle(0xffffff).fillTriangle(cx - 52, 300, cx - 4, 300, cx - 30, 336).fillTriangle(cx + 4, 300, cx + 52, 300, cx + 30, 336);
    g.lineStyle(4, 0xd9879f).lineBetween(cx - 52, 300, cx - 6, 470).lineBetween(cx + 52, 300, cx + 6, 470);
    g.fillStyle(0xffffff); [380, 420, 460].forEach(y => g.fillCircle(cx - 14 - (y - 380) * 0.05, y, 5));
  } else if (P.outfit === 'suit') {
    g.fillStyle(0x2b3a5a).fillRoundedRect(40, 300, 280, 200, 70);
    g.fillStyle(0xffffff).fillTriangle(cx - 44, 300, cx + 44, 300, cx, 400);
    g.fillStyle(0xd0312b).fillTriangle(cx - 12, 306, cx + 12, 306, cx, 330).fillTriangle(cx - 14, 328, cx + 14, 328, cx, 410);
    g.lineStyle(4, 0x1d2840).lineBetween(cx - 44, 300, cx - 20, 420).lineBetween(cx + 44, 300, cx + 20, 420);
  } else if (P.outfit === 'jacket') {   // 흰 셔츠에 재킷
    const c = P.top || 0x2a2e3a;
    g.fillStyle(0xffffff).fillRoundedRect(40, 300, 280, 200, 70);
    g.fillStyle(c).fillRoundedRect(40, 304, 280, 196, 70); g.fillStyle(0xffffff).fillTriangle(cx - 46, 300, cx + 46, 300, cx, 430);
    g.fillStyle(darker(c, 12)).fillTriangle(cx - 52, 300, cx - 84, 350, cx - 4, 430).fillTriangle(cx + 52, 300, cx + 84, 350, cx + 4, 430);
    if (P.brooch) g.fillStyle(P.brooch).fillCircle(cx - 76, 388, 11).fillStyle(0xffffff, 0.7).fillCircle(cx - 79, 385, 4);
  } else if (P.outfit === 'tux') {      // 신랑 예복
    g.fillStyle(0x23283a).fillRoundedRect(40, 300, 280, 200, 70); g.fillStyle(0xffffff).fillTriangle(cx - 50, 300, cx + 50, 300, cx, 450);
    g.fillStyle(0x14182a).fillTriangle(cx - 50, 300, cx - 86, 360, cx - 2, 450).fillTriangle(cx + 50, 300, cx + 86, 360, cx + 2, 450);
    g.fillStyle(0x14182a).fillTriangle(cx, 316, cx - 32, 300, cx - 32, 334).fillTriangle(cx, 316, cx + 32, 300, cx + 32, 334).fillCircle(cx, 317, 8);
    [[0, 0], [-11, 5], [11, 5], [0, 12]].forEach(([dx, dy]) => g.fillStyle(0xf7a8bc).fillCircle(cx + 88 + dx, 380 + dy, 10)); g.fillStyle(0x7fb87a).fillEllipse(cx + 88, 404, 10, 18);
  } else if (P.outfit === 'dress') {    // 신부 드레스
    g.fillStyle(P.skin).fillRoundedRect(58, 300, 244, 130, 60); g.fillStyle(0xffffff).fillRoundedRect(72, 366, 216, 140, { tl: 40, tr: 40, bl: 0, br: 0 }).fillEllipse(cx - 92, 370, 70, 52).fillEllipse(cx + 92, 370, 70, 52);
    g.fillStyle(0xf4ecf0); for (let k = 0; k < 7; k++) g.fillCircle(cx - 66 + k * 22, 372, 12); g.fillStyle(0xffffff); for (let k = 0; k < 9; k++) g.fillCircle(cx - 36 + k * 9, 306 + Math.sin((k + 0.5) / 9 * Math.PI) * 22, 5);
    [[-28, 470, 0xf7a8bc], [0, 458, 0xffffff], [28, 470, 0xf48aa4], [-14, 486, 0xfcd8e0], [14, 486, 0xf7a8bc]].forEach(([dx, y, c]) => g.fillStyle(c).fillCircle(cx + dx, y, 19)); g.fillStyle(0x7fb87a).fillEllipse(cx - 48, 486, 26, 12).fillEllipse(cx + 48, 486, 26, 12);
  } else if (P.outfit === 'bank') {
    g.fillStyle(0xffffff).fillRoundedRect(40, 300, 280, 200, 70);
    g.fillStyle(0x24345a).fillRoundedRect(40, 330, 280, 170, { tl: 60, tr: 60, bl: 0, br: 0 });
    g.fillStyle(0xffffff).fillTriangle(cx - 50, 320, cx + 50, 320, cx, 440);
    g.fillStyle(0xe8b23a).fillTriangle(cx - 30, 306, cx + 30, 306, cx, 346).fillCircle(cx, 312, 12);
    g.fillStyle(0xe8e0c0).fillRoundedRect(cx + 70, 380, 54, 22, 4); g.fillStyle(0x24345a).fillRect(cx + 76, 388, 40, 4);
  } else if (P.outfit === 'chef') {
    g.fillStyle(0xfafafa).fillRoundedRect(40, 300, 280, 200, 70);
    g.lineStyle(3, 0xd8dcdc).lineBetween(cx + 20, 330, cx + 20, 500);
    g.fillStyle(0xd0d6d6); [360, 410, 460].forEach(y => g.fillCircle(cx + 44, y, 6).fillCircle(cx - 8, y, 6));
    g.fillStyle(0xe07a2a).fillTriangle(cx - 46, 300, cx + 46, 300, cx, 350);
  } else if (P.outfit === 'apron') {
    g.fillStyle(0xd88aa0).fillRoundedRect(40, 300, 280, 200, 70);
    g.fillStyle(0xf8d0dc); [[90, 350], [250, 360], [120, 440], [270, 450], [180, 330]].forEach(([x, y]) => g.fillCircle(x, y, 10));
    g.fillStyle(0xf4e6c8).fillRoundedRect(cx - 70, 360, 140, 140, 16);
    g.lineStyle(4, 0xe0c890).lineBetween(cx - 60, 360, cx - 40, 300).lineBetween(cx + 60, 360, cx + 40, 300);
  } else if (P.outfit === 'staff') {
    g.fillStyle(0xf0f4f8).fillRoundedRect(40, 300, 280, 200, 70);
    g.fillStyle(0x3f5f95).fillRoundedRect(cx - 96, 340, 192, 160, { tl: 30, tr: 30, bl: 0, br: 0 });
    g.lineStyle(5, 0x345080).lineBetween(cx - 80, 344, cx - 50, 300).lineBetween(cx + 80, 344, cx + 50, 300);
    g.fillStyle(0xffffff).fillRoundedRect(cx + 20, 380, 60, 24, 5); g.fillStyle(0xe0312b).fillRect(cx + 28, 389, 10, 6);
  } else if (P.outfit === 'tee') {      // 목이 늘어난 티셔츠
    const c = P.top || 0xd8d4c8;
    g.fillStyle(c).fillRoundedRect(40, 304, 280, 196, 70); g.fillStyle(P.skin).fillEllipse(cx + 8, 308, 108, 50);
    g.lineStyle(7, darker(c, 18)); g.beginPath(); for (let k = 0; k <= 16; k++) { const a = Math.PI * k / 16, x = cx + 8 + Math.cos(a) * 56, y = 308 + Math.sin(a) * 28 + (k % 3 === 1 ? 4 : 0); k ? g.lineTo(x, y) : g.moveTo(x, y); } g.strokePath();
    g.lineStyle(3, darker(c, 14)).lineBetween(cx - 70, 390, cx - 52, 470).lineBetween(cx + 84, 380, cx + 70, 460); g.fillStyle(darker(c, 10)).fillRoundedRect(cx - 44, 396, 88, 46, 8);
    for (let k = 0; k < 5; k++) g.fillStyle(0xf48aa4).fillCircle(cx + 62 + Math.cos(k * 1.256) * 6, 338 + Math.sin(k * 1.256) * 6, 4.5); g.fillStyle(0xffd27a).fillCircle(cx + 62, 338, 3.5);
  } else if (P.outfit === 'hoodie') {
    const c = P.top || 0x7a828c;
    g.fillStyle(c).fillRoundedRect(40, 300, 280, 200, 70);
    g.fillStyle(darker(c, 14)).fillEllipse(cx, 300, 190, 60);
    if (P.collar) { g.fillStyle(0xffffff).fillEllipse(cx - 34, 312, 84, 40).fillEllipse(cx + 34, 312, 84, 40); g.fillStyle(0xe0507e).fillTriangle(cx, 322, cx - 26, 308, cx - 26, 338).fillTriangle(cx, 322, cx + 26, 308, cx + 26, 338).fillCircle(cx, 322, 8); }
    else g.lineStyle(5, 0xe8e8e8).lineBetween(cx - 26, 320, cx - 30, 390).lineBetween(cx + 26, 320, cx + 30, 390);
  } else {
    g.fillStyle(0xffffff).fillRoundedRect(40, 300, 280, 200, 70);
    g.fillStyle(P.tie || 0x2f8f88).fillTriangle(cx - 40, 300, cx + 40, 300, cx, 380);
    g.lineStyle(3, 0xd5dedc).lineBetween(cx - 40, 300, cx - 70, 480).lineBetween(cx + 40, 300, cx + 70, 480);
    g.fillStyle(0xe0312b).fillRoundedRect(cx + 62, 360, 46, 14, 3);
  }
  g.fillStyle(0x000000, 0.08).fillRoundedRect(200, 300, 120, 200, { tl: 0, tr: 70, bl: 0, br: 0 });
  // 목·머리
  g.fillStyle(P.skin).fillRect(cx - 26, 250, 52, 60).fillCircle(cx, hy, 96);
  g.fillStyle(P.skin).fillCircle(cx - 94, hy + 10, 16).fillCircle(cx + 94, hy + 10, 16);
  g.fillStyle(0x000000, 0.06).fillCircle(cx + 30, hy + 8, 80);
  g.fillStyle(P.skin).fillCircle(cx - 6, hy, 84);
  // 머리카락
  g.fillStyle(P.hair);
  if (P.hairStyle === 'hero') {
    g.beginPath(); g.arc(cx, hy - 6, 100, Math.PI * 1.02, Math.PI * 1.98); g.closePath(); g.fillPath();
    g.fillTriangle(cx - 90, hy - 40, cx - 20, hy - 70, cx - 70, hy + 6);
    g.fillTriangle(cx - 30, hy - 80, cx + 40, hy - 60, cx + 10, hy - 30);
    g.fillTriangle(cx + 20, hy - 80, cx + 98, hy - 30, cx + 70, hy - 10);
  } else if (P.hairStyle === 'long') {
    g.beginPath(); g.arc(cx, hy - 6, 102, Math.PI * 1.0, Math.PI * 2.0); g.closePath(); g.fillPath();
    g.fillTriangle(cx - 96, hy - 30, cx + 30, hy - 96, cx - 80, hy + 20);
    g.fillTriangle(cx + 10, hy - 98, cx + 100, hy - 40, cx + 70, hy - 20);
    g.fillRoundedRect(cx - 118, hy - 20, 40, 200, 18).fillRoundedRect(cx + 78, hy - 20, 40, 200, 18);
    if (P.sleek) g.fillStyle(0x3a5a9a).fillRoundedRect(cx - 98, hy - 34, 12, 34, 4);
    g.fillStyle(0xffffff, 0.22).fillEllipse(cx + 20, hy - 76, 70, 20);
    if (P.braid) { g.fillStyle(darker(P.hair, 14)); for (let k = 0; k < 7; k++) g.fillEllipse(cx - 78 + k * 26, hy - 62 - Math.sin((k + 0.5) / 7 * Math.PI) * 36, 30, 17); }
    if (P.pin) { g.fillStyle(0xffd27a).fillRoundedRect(cx + 50, hy - 72, 34, 12, 5); g.fillStyle(0xffffff, 0.6).fillCircle(cx + 58, hy - 68, 3); }
  } else if (P.hairStyle === 'part') {
    g.beginPath(); g.arc(cx, hy - 10, 98, Math.PI * 1.05, Math.PI * 1.95); g.closePath(); g.fillPath();
    g.fillRoundedRect(cx - 100, hy - 50, 30, 50, 12).fillRoundedRect(cx + 70, hy - 50, 30, 50, 12);
    g.fillStyle(0xffffff, 0.18).fillRect(cx - 30, hy - 104, 6, 40);
  } else if (P.hairStyle === 'bob') {
    g.beginPath(); g.arc(cx, hy - 8, 104, Math.PI * 1.0, Math.PI * 2.0); g.closePath(); g.fillPath();
    g.fillRect(cx - 80, hy - 62, 160, 44);
    g.fillRoundedRect(cx - 116, hy - 30, 44, 150, 20).fillRoundedRect(cx + 72, hy - 30, 44, 150, 20);
    g.fillStyle(0xffffff, 0.2).fillEllipse(cx - 30, hy - 80, 80, 18);
  } else if (P.hairStyle === 'topbun') {
    g.beginPath(); g.arc(cx, hy - 8, 101, Math.PI * 1.0, Math.PI * 2.0); g.closePath(); g.fillPath();
    g.fillTriangle(cx - 96, hy - 20, cx - 10, hy - 90, cx - 50, hy - 2).fillTriangle(cx - 30, hy - 90, cx + 50, hy - 70, cx + 14, hy - 24).fillTriangle(cx + 30, hy - 90, cx + 98, hy - 20, cx + 66, hy - 10);
    g.fillRoundedRect(cx - 104, hy - 20, 20, 84, 10).fillRoundedRect(cx + 84, hy - 20, 20, 70, 10);
    g.fillStyle(0xffffff, 0.2).fillEllipse(cx + 4, hy - 138, 54, 16).fillEllipse(cx - 20, hy - 80, 70, 16);
    if (P.pencil) { g.lineStyle(12, 0xf2c94c).lineBetween(cx - 52, hy - 150, cx + 70, hy - 98); g.lineStyle(12, 0xff9aa8).lineBetween(cx - 64, hy - 155, cx - 52, hy - 150); g.fillStyle(0x3a2a20).fillTriangle(cx + 66, hy - 106, cx + 72, hy - 92, cx + 84, hy - 92); }
  } else if (P.hairStyle === 'pony') {
    g.beginPath(); g.arc(cx, hy - 8, 100, Math.PI * 1.02, Math.PI * 1.98); g.closePath(); g.fillPath();
    g.fillTriangle(cx - 92, hy - 30, cx + 10, hy - 96, cx - 70, hy + 10);
    g.fillRoundedRect(cx - 104, hy - 30, 26, 80, 12).fillRoundedRect(cx + 78, hy - 30, 26, 80, 12);
    g.fillStyle(P.pin ? 0xff7aa8 : 0xe0e0e0).fillCircle(cx + 92, hy - 62, 14);
    g.fillStyle(0xffffff, 0.22).fillEllipse(cx + 10, hy - 82, 70, 18);
  } else if (P.hairStyle === 'perm') {
    [[-80, -40], [-50, -82], [-10, -98], [30, -96], [68, -76], [90, -36], [-92, 0], [96, 4]].forEach(([dx, dy]) => g.fillCircle(cx + dx, hy + dy, 34));
  } else {
    g.fillRoundedRect(cx - 100, hy - 20, 26, 60, 12).fillRoundedRect(cx + 74, hy - 20, 26, 60, 12);
    g.fillStyle(0xffffff, 0.25).fillEllipse(cx - 20, hy - 70, 60, 26);
  }
  // 얼굴
  const ey = hy + 6, ex = 34;
  if (face === 's') {
    g.lineStyle(6, 0x2a2020);
    [-1, 1].forEach(s => { g.beginPath(); g.arc(cx + s * ex, ey + 6, 14, Math.PI * 1.15, Math.PI * 1.85); g.strokePath(); });
  } else if (face === 'x') {
    [-1, 1].forEach(s => { g.fillStyle(0xffffff).fillCircle(cx + s * ex, ey, 17); g.lineStyle(3, 0x2a2020).strokeCircle(cx + s * ex, ey, 17); g.fillStyle(0x2a2020).fillCircle(cx + s * ex, ey, 5); });
    g.fillStyle(0x8fd0f0).fillEllipse(cx + 86, hy - 30, 16, 26).fillTriangle(cx + 78, hy - 34, cx + 94, hy - 34, cx + 86, hy - 52);
  } else if (face === 'b') {
    [-1, 1].forEach(s => { g.fillStyle(0x2a2020).fillEllipse(cx + s * ex - 4, ey + 6, 14, 14); g.fillStyle(0xffffff).fillCircle(cx + s * ex - 1, ey + 3, 3); });
  } else {
    [-1, 1].forEach(s => { g.fillStyle(0x2a2020).fillEllipse(cx + s * ex, ey, 16, 22); if (P.eye) g.fillStyle(P.eye).fillEllipse(cx + s * ex, ey + 2, 12, 17).fillStyle(0x1a2030).fillCircle(cx + s * ex, ey + 1, 4); g.fillStyle(0xffffff).fillCircle(cx + s * ex + 3, ey - 5, 4); });
  }
  if (P.glasses) { g.lineStyle(4, 0x6a4a3a).strokeRoundedRect(cx - ex - 24, ey - 20, 48, 40, 10).strokeRoundedRect(cx + ex - 24, ey - 20, 48, 40, 10).lineBetween(cx - 10, ey, cx + 10, ey); }
  g.lineStyle(4, 0x2a2020).lineBetween(cx - ex - 16, ey - 30 - (face === 'x' ? 8 : 0), cx - ex + 14, ey - 33).lineBetween(cx + ex - 14, ey - 33, cx + ex + 16, ey - 30 - (face === 'x' ? 8 : 0));
  if (face === 'b') {
    g.fillStyle(0xff6f8a, 0.7).fillEllipse(cx - 56, ey + 32, 50, 26).fillEllipse(cx + 56, ey + 32, 50, 26);
    g.lineStyle(3, 0xe0506e); [-1, 1].forEach(s => { for (let k = 0; k < 3; k++) g.lineBetween(cx + s * 56 - 14 + k * 11, ey + 40, cx + s * 56 - 6 + k * 11, ey + 26); });
  } else g.fillStyle(0xff7a7a, face === 's' ? 0.45 : 0.25).fillEllipse(cx - 58, ey + 34, 34, 18).fillEllipse(cx + 58, ey + 34, 34, 18);
  if (P.wrinkle) { g.lineStyle(3, 0xb88a6a); [-1, 1].forEach(s => g.lineBetween(cx + s * 60, ey + 16, cx + s * 72, ey + 10).lineBetween(cx + s * 30, ey + 46, cx + s * 38, ey + 62)); }
  if (P.mustache) g.fillStyle(P.hair).fillEllipse(cx - 16, ey + 52, 34, 12).fillEllipse(cx + 16, ey + 52, 34, 12);
  const my = ey + 64;
  if (face === 's') { g.fillStyle(0x7a2a2a); g.beginPath(); g.arc(cx, my - 6, 22, 0.1, Math.PI - 0.1); g.closePath(); g.fillPath(); g.fillStyle(0xff9a9a).fillEllipse(cx, my + 8, 20, 8); }
  else if (face === 'x') g.fillStyle(0x7a2a2a).fillEllipse(cx, my + 2, 26, 32);
  else if (face === 'b') { g.lineStyle(5, 0x7a2a2a); g.beginPath(); g.arc(cx, my - 8, 12, 0.35, Math.PI - 0.35); g.strokePath(); }
  else g.lineStyle(5, 0x7a2a2a).lineBetween(cx - 14, my, cx + 14, my);
  if (P.veil) { [-60, -36, -12, 12, 36, 60].forEach((dx, i) => g.fillStyle([0xffffff, 0xf7a8bc][i % 2]).fillCircle(cx + dx, hy - 98 + Math.abs(dx) * 0.28, 13).fillStyle(0xffe9a8).fillCircle(cx + dx, hy - 98 + Math.abs(dx) * 0.28, 4)); }
  // 변장한 엄마: 선글라스와 모자
  if (P.shades) {
    g.fillStyle(0x1a1a22).fillRoundedRect(cx - ex - 32, ey - 22, 62, 44, 16).fillRoundedRect(cx + ex - 30, ey - 22, 62, 44, 16).fillRect(cx - 12, ey - 12, 24, 8);
    g.fillStyle(0xffffff, 0.35).fillEllipse(cx - ex - 12, ey - 10, 20, 8).fillEllipse(cx + ex - 10, ey - 10, 20, 8);
    g.fillStyle(0xe8d8b0).fillEllipse(cx, hy - 62, 290, 56).fillRoundedRect(cx - 88, hy - 150, 176, 92, 50); g.fillStyle(0xc4506a).fillRect(cx - 88, hy - 88, 176, 22);
  }
  g.generateTexture(key, 360, 500);
  g.destroy();
}

/* ---------- 대사 장면 배경 (1280×720) ---------- */
// 위→아래 그라데이션 (텍스처로 구울 때는 fillGradientStyle이 그려지지 않아 띠로 칠함)
export function vgrad(g, x, y, w, h, c1, c2, steps = 40) {
  const a = Phaser.Display.Color.IntegerToColor(c1), b = Phaser.Display.Color.IntegerToColor(c2);
  for (let i = 0; i < steps; i++) {
    const c = Phaser.Display.Color.Interpolate.ColorWithColor(a, b, steps - 1, i);
    g.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b)).fillRect(x, y + Math.floor(h * i / steps), w, Math.ceil(h / steps) + 1);
  }
}
export function bg(scene, key, draw) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  draw(g);
  g.generateTexture(key, 1280, 720);
  g.destroy();
}

function shelfWall(g, x0, x1, base) {
  for (let x = x0; x < x1; x += 130) {
    g.fillStyle(0xb98a5a).fillRect(x, 150, 120, base - 150);
    g.fillStyle(0xf2ede4).fillRect(x + 6, 158, 108, base - 164);
    for (let r = 0; r < 4; r++) {
      const y = 230 + r * 80;
      g.fillStyle(0x9a7048).fillRect(x + 6, y, 108, 7);
      for (let k = 0; k < 5; k++) g.fillStyle([0xd9443b, 0x3f8fd8, 0xe8b23a, 0x58b368, 0x9a7bd0][(r + k + x) % 5]).fillRect(x + 12 + k * 20, y - 34, 15, 34);
    }
  }
}

function chart(g, x, y, w, h, up) {
  g.fillStyle(0x10141c).fillRoundedRect(x - 16, y - 16, w + 32, h + 52, 12);
  g.fillStyle(0x161c28).fillRect(x, y, w, h);
  g.lineStyle(1, 0x2a3446); for (let i = 1; i < 5; i++) g.lineBetween(x, y + (h * i) / 5, x + w, y + (h * i) / 5);
  const col = up ? 0xff3b3b : 0x3b7bff;
  let py = up ? y + h * 0.85 : y + h * 0.12;
  for (let i = 0; i < 24; i++) {
    const cx = x + 14 + i * (w - 28) / 23, step = (up ? -1 : 1) * (h * 0.032) + (Math.sin(i * 1.7) * h * 0.04);
    const ny = Phaser.Math.Clamp(py + step, y + 10, y + h - 10);
    g.fillStyle(ny < py ? 0xff3b3b : 0x3b7bff).fillRect(cx - 5, Math.min(py, ny), 10, Math.max(4, Math.abs(ny - py)));
    py = ny;
  }
  g.lineStyle(4, col).lineBetween(x + 10, up ? y + h * 0.8 : y + h * 0.15, x + w - 10, up ? y + 20 : y + h - 20);
  g.fillStyle(0x0c0f15).fillRect(x + w / 2 - 30, y + h + 36, 60, 20);
}

function makeStoryArt(scene) {
  for (const [k, P] of Object.entries(CHARS)) for (const f of P.blush ? ['n', 's', 'x', 'b'] : ['n', 's', 'x']) bust(scene, k + '_' + f, P, f);
  makeLoveArt(scene);
  bg(scene, 'bg_work', g => {
    g.fillStyle(0xdfe6ea).fillRect(0, 0, 1280, 720);
    g.fillStyle(0xf6f9fb).fillRect(0, 0, 1280, 60);
    for (let i = 0; i < 5; i++) g.fillStyle(0xffffff).fillRoundedRect(80 + i * 250, 20, 160, 18, 9);
    shelfWall(g, 30, 1260, 520);
    g.fillStyle(0xc9b28f).fillRect(0, 500, 1280, 40); g.fillStyle(0xa8906c).fillRect(0, 540, 1280, 180);
    g.fillStyle(0x1d2b2a).fillRoundedRect(880, 420, 130, 90, 6); g.fillStyle(0x8fd9cb).fillRect(890, 430, 110, 64);
  });
  bg(scene, 'bg_room', g => {
    vgrad(g, 0, 0, 1280, 720, 0x141a33, 0x252c52);
    g.fillStyle(0x0a0f22).fillRect(60, 60, 380, 300); g.fillStyle(0x1b2a55).fillRect(70, 70, 360, 280);
    g.fillStyle(0x0d1430); [[80, 260, 60, 90], [150, 220, 50, 130], [210, 280, 70, 70], [290, 200, 60, 150], [360, 250, 60, 100]].forEach(r => g.fillRect(...r));
    g.fillStyle(0xffd77a); [[100, 290], [170, 250], [180, 300], [310, 230], [380, 280], [230, 300]].forEach(([x, y]) => g.fillRect(x, y, 6, 8));
    g.fillStyle(0xf4f1d0).fillCircle(380, 120, 22);
    g.fillStyle(0x3a2e2a).fillRect(560, 520, 720, 26); g.fillStyle(0x2a201c).fillRect(600, 546, 20, 174).fillRect(1220, 546, 20, 174);
    chart(g, 700, 220, 460, 260, true);
    g.fillStyle(0xd9443b).fillRoundedRect(600, 470, 70, 50, 8);
  });
  bg(scene, 'bg_crash', g => {
    vgrad(g, 0, 0, 1280, 720, 0x2a0a14, 0x10121f);
    chart(g, 240, 110, 800, 440, false);
    g.fillStyle(0x3b7bff, 0.18).fillRect(0, 0, 1280, 720);
    g.fillStyle(0xe0312b).fillRect(0, 620, 1280, 70);
  });
  bg(scene, 'bg_phone', g => {
    vgrad(g, 0, 0, 1280, 720, 0xf4d9b8, 0xe8c09a);
    g.fillStyle(0xffffff, 0.7).fillRect(80, 60, 360, 320); vgrad(g, 92, 72, 336, 296, 0xfff0c8, 0xffd0a0);
    g.lineStyle(10, 0xffffff).lineBetween(260, 72, 260, 368).lineBetween(92, 220, 428, 220);
    g.fillStyle(0x6b5a4a).fillRect(0, 560, 1280, 160);
    g.fillStyle(0x8a7a8a).fillRoundedRect(700, 420, 520, 160, 40);
    g.fillStyle(0xfbe3e8).fillRoundedRect(740, 380, 160, 80, 30);
    g.fillStyle(0xd0a070).fillRect(320, 470, 160, 12); g.fillStyle(0xf2f2f2).fillEllipse(400, 460, 120, 30); g.fillStyle(0xe8c070).fillEllipse(400, 456, 90, 16);
  });
  bg(scene, 'bg_bomnal', g => {
    vgrad(g, 0, 0, 1280, 720, 0x9fd8f5, 0xe8f6fb);
    g.fillStyle(0xd8d0c4).fillRect(0, 140, 1280, 440);
    g.fillStyle(0xf3efe6).fillRect(260, 170, 760, 410);
    g.fillStyle(0xe0312b).fillRoundedRect(300, 190, 680, 96, 14);
    g.fillStyle(0xffffff, 0.2).fillRoundedRect(300, 190, 680, 14, 7);
    g.fillStyle(0xbfd9e0, 0.9).fillRect(300, 320, 280, 250).fillRect(700, 320, 280, 250);
    g.fillStyle(0xcfe4ea).fillRect(590, 320, 100, 250); g.lineStyle(6, 0x9ab0ae).strokeRect(590, 320, 100, 250);
    g.fillStyle(0x8a8f96).fillRect(0, 580, 1280, 140); g.fillStyle(0xb8bcc2).fillRect(0, 580, 1280, 14);
    g.fillStyle(0x6b4a3a).fillRect(110, 200, 22, 380).fillRect(1150, 220, 22, 360);
    [[60, 170], [120, 130], [170, 190], [90, 230], [150, 250]].forEach(([x, y]) => g.fillStyle(0xf7c6d6).fillCircle(x, y, 60));
    [[1100, 190], [1170, 150], [1220, 210], [1130, 250]].forEach(([x, y]) => g.fillStyle(0xf7c6d6).fillCircle(x, y, 58));
    g.fillStyle(0xf9d8e2); for (let i = 0; i < 40; i++) g.fillEllipse((i * 137) % 1280, 300 + ((i * 89) % 420), 10, 6);
  });
}

export function makeArt(scene) {
  makeStoryArt(scene);
  LOOKS.forEach((L, i) => person(scene, 'cust' + i, L, false));
  person(scene, 'pharm', { skin: 0xf2c9a5, hair: 0x2b2320, top: 0xffffff, pants: 0x2f6d6a, style: 'short', glasses: 1 }, true);
  person(scene, 'chorong_walk', { skin: 0xf6d2b4, hair: 0x6b4a32, top: 0xf2a7bf, pants: 0x000000, skirt: 0x6f86b8, style: 'long', pin: 1 }, false);
  person(scene, 'dasom_walk', { skin: 0xf8d8c0, hair: 0x9a5a32, top: 0xf2c94a, pants: 0x000000, skirt: 0x6aa86a, style: 'bob', pin: 1 }, false);
  person(scene, 'yubin_walk', { skin: 0xf7d6bc, hair: 0x2a1c18, top: 0x24345a, pants: 0x000000, skirt: 0x24345a, style: 'bob' }, false);
  person(scene, 'hyunseo_walk', { skin: 0xeec4a0, hair: 0x3a2a22, top: 0xe8a050, pants: 0x3a4a5a, style: 'pony' }, false);
  person(scene, 'jeongsuk_walk', { skin: 0xeec09c, hair: 0x4a3a32, top: 0xd88aa0, pants: 0x6a5a6a, style: 'perm' }, false);
  person(scene, 'chaea_walk', { skin: 0xf8dcc4, hair: 0xb8743a, top: 0x3f5f95, pants: 0x3a3a48, style: 'pony', pin: 1 }, false);
  person(scene, 'hayun_walk', { skin: 0xf4d2b8, hair: 0x1e1814, top: 0x3f5f95, pants: 0x3a3a48, style: 'bob', glasses: 1 }, false);
  person(scene, 'jiwoo_walk', { skin: 0xf6d6c0, hair: 0x5a3a30, top: 0x5aa88a, pants: 0x3a4456, style: 'topbun' }, false);
  person(scene, 'sophie_walk', { skin: 0xfce4d6, hair: 0xe6c27a, top: 0x7fa8d8, pants: 0x000000, skirt: 0xf2ede4, style: 'long' }, false);
  person(scene, 'yunseul_walk', { skin: 0xf8dcc8, hair: 0x20242e, top: 0xffffff, pants: 0x2a3f78, style: 'long', tie: 0x2a3f78 }, true);
  // 여자 주인공 편: 주인공과 새 인연이 걷는 모습 (임시)
  person(scene, 'pharmF', { skin: 0xf6d4bc, hair: 0x4a3024, top: 0xffffff, pants: 0x2f6d6a, style: 'pony' }, true);
  person(scene, 'haejun_walk', { skin: 0xe0b08a, hair: 0x1e1a18, top: 0xc4382e, pants: 0x2a2e3a, style: 'short' }, false);
  person(scene, 'hansol_walk', { skin: 0xe8bc94, hair: 0x2a2018, top: 0x6a9a5a, pants: 0x3a3a40, style: 'short' }, false);
  person(scene, 'taemin_walk', { skin: 0xf2cfb4, hair: 0x2a2a30, top: 0x5a6a7a, pants: 0x2c3440, style: 'short', glasses: 1 }, false);
  person(scene, 'jeongwoo_walk', { skin: 0xe4b48c, hair: 0x1a1816, top: 0xf4f4f0, pants: 0xf4f4f0, style: 'short' }, false);
  person(scene, 'yunho_walk', { skin: 0xf4d6c0, hair: 0x3a3048, top: 0x3f5f95, pants: 0x3a3a48, style: 'short' }, false);
  person(scene, 'seojin_walk', { skin: 0xf0ccb0, hair: 0x2a221c, top: 0x3f5f95, pants: 0x3a3a48, style: 'short', glasses: 1 }, false);
  person(scene, 'geonwoo_walk', { skin: 0xd8a47c, hair: 0x1a1a1e, top: 0x1f4f8a, pants: 0xe8e8e8, style: 'short' }, false);
  person(scene, 'ethan_walk', { skin: 0xfbe3d6, hair: 0xc8a050, top: 0xc8b48a, pants: 0x6a86b0, style: 'short' }, false);
  person(scene, 'jihan_walk', { skin: 0xf0cdb0, hair: 0x22262e, top: 0xffffff, pants: 0x2a3440, style: 'short', glasses: 1, tie: 0x4a5a6a }, true);
  person(scene, 'oh_walk', { skin: 0xeec09c, hair: 0x2e2622, top: 0x3f5f95, pants: 0x4a3a52, style: 'perm', glasses: 1 }, false);
  person(scene, 'minjae_walk', { skin: 0xf0c8a4, hair: 0x4a3222, top: 0x3f5f95, pants: 0x33415c, style: 'short' }, false);
  OTC.forEach(p => icon(scene, 'otc_' + p.id, p.shape, p.color));
  EXTS.forEach(p => icon(scene, 'ext_' + p.id, p.shape, p.color));
  SYRUPS.forEach(p => syrup(scene, 'syr_' + p.id, p.color));
  // 알약 봉투
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  g.fillStyle(0xffffff).fillRoundedRect(6, 8, 44, 50, 4);
  g.lineStyle(2, 0xd0d8d6).strokeRoundedRect(6, 8, 44, 50, 4);
  g.fillStyle(0xe0312b).fillRoundedRect(20, 22, 16, 16, 3);
  g.fillStyle(0xffffff).fillRect(26, 25, 4, 10).fillRect(23, 28, 10, 4);
  g.generateTexture('oral', 56, 64);
  g.clear();
  g.fillStyle(0xffffff).fillRoundedRect(4, 6, 48, 40, 6).fillTriangle(14, 44, 26, 44, 12, 56);
  g.fillStyle(0xe0312b).fillRoundedRect(10, 12, 36, 10, 3);
  g.generateTexture('rxpaper', 56, 60);
  // 가루약 봉지
  g.clear();
  g.fillStyle(0xfdf6ea).fillRoundedRect(6, 10, 44, 46, 5); g.lineStyle(2, 0xd8c8a8).strokeRoundedRect(6, 10, 44, 46, 5);
  g.fillStyle(0xf0b8a0).fillEllipse(28, 44, 32, 16).fillTriangle(16, 42, 40, 42, 28, 26);
  g.fillStyle(0xffffff, 0.7).fillCircle(24, 38, 2).fillCircle(31, 34, 2).fillCircle(33, 42, 2);
  g.generateTexture('powder', 56, 64);
  g.destroy();
  makePrepArt(scene);
}

// 준비 모드: 알약 아이콘, 상점 물건, 매물 사진 자리, 자물쇠
function makePrepArt(scene) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  const done = (k, w, h) => { g.generateTexture(k, w, h); g.clear(); };
  PILLS.forEach(p => {
    const x = 28, y = 32, ln = darker(p.color, 30);
    g.lineStyle(2, ln);
    if (p.shape === 'round') { g.fillStyle(p.color).fillCircle(x, y, 16).strokeCircle(x, y, 16); g.lineBetween(x - 9, y, x + 9, y); }
    else if (p.shape === 'oval') g.fillStyle(p.color).fillEllipse(x, y, 42, 25).strokeEllipse(x, y, 42, 25);
    else if (p.shape === 'capsule') {
      g.fillStyle(0xffffff).fillRoundedRect(x - 22, y - 10, 44, 20, 10);
      g.fillStyle(p.color).fillRoundedRect(x - 22, y - 10, 22, 20, { tl: 10, bl: 10, tr: 0, br: 0 });
      g.strokeRoundedRect(x - 22, y - 10, 44, 20, 10);
    } else { g.fillStyle(p.color); g.beginPath(); g.arc(x, y + 7, 18, Math.PI, 2 * Math.PI); g.closePath(); g.fillPath(); g.strokePath(); }
    done('pill_' + p.id, 56, 64);
  });
  // ATC
  g.fillStyle(0x9aa8b0).fillRoundedRect(20, 8, 80, 104, 8);
  g.fillStyle(0x1d2b2a).fillRect(34, 20, 52, 30);
  g.fillStyle(0x8fd9cb).fillRect(38, 24, 44, 22);
  g.fillStyle(0x7a8890).fillRect(28, 60, 64, 40);
  g.fillStyle(0xffffff).fillRoundedRect(40, 92, 40, 14, 3);
  done('shop_atc', 120, 120);
  // 의자·TV
  g.fillStyle(0x1d2b2a).fillRoundedRect(20, 6, 80, 50, 5).fillRect(56, 56, 8, 10);
  g.fillStyle(0x5fb3d9).fillRect(26, 12, 68, 38);
  g.fillStyle(0x2f8f88).fillRoundedRect(14, 92, 92, 14, 5).fillRoundedRect(14, 70, 12, 30, 4);
  g.fillStyle(0xf2a65a).fillRoundedRect(28, 86, 74, 10, 4);
  g.fillStyle(0x1f5f5a).fillRect(22, 106, 6, 12).fillRect(92, 106, 6, 12);
  done('shop_chair', 120, 120);
  // 조제 길잡이 (임시 그림: 알약 통 셋 중 둘에 금색 테두리, 위에 반짝이는 별)
  g.fillStyle(0x2f8f88).fillRoundedRect(8, 44, 104, 62, 12); g.fillStyle(0xffffff).fillRoundedRect(14, 50, 92, 50, 8);
  [[29, 0xf5b8c4, 1], [60, 0xdfe6e4, 0], [91, 0x6f9fe0, 1]].forEach(([x, c, on]) => {
    g.fillStyle(on ? 0xfff4cf : 0xf1f5f4).fillRoundedRect(x - 13, 55, 26, 40, 6); if (on) g.lineStyle(4, 0xe8a200).strokeRoundedRect(x - 13, 55, 26, 40, 6);
    g.fillStyle(c).fillRoundedRect(x - 8, 62, 16, 9, 4).fillRoundedRect(x - 8, 78, 16, 9, 4);
  });
  g.fillStyle(0xffd23a).fillTriangle(60, 6, 52, 26, 68, 26).fillTriangle(60, 38, 52, 20, 68, 20).fillCircle(60, 22, 9);
  g.fillStyle(0xffe58a).fillCircle(34, 26, 4).fillCircle(87, 24, 5);
  done('shop_guide', 120, 120);
  // 신발
  g.fillStyle(0xffffff).fillRoundedRect(14, 58, 92, 34, 14);
  g.fillStyle(0x3f9fd8).fillRoundedRect(14, 40, 54, 40, 14);
  g.fillStyle(0x2b6fa8).fillRect(14, 86, 92, 10);
  g.lineStyle(3, 0xffffff).lineBetween(30, 52, 50, 52).lineBetween(30, 62, 50, 62);
  done('shop_shoes', 120, 120);
  // 진열대 조명·광고판 (M21): 노란 조명 아래 반짝이는 진열대와 작은 광고판
  g.fillStyle(0xfff1a8, 0.55).fillTriangle(60, 14, 18, 84, 102, 84);
  g.fillStyle(0x3a3f4a).fillRoundedRect(44, 6, 32, 12, 4); g.fillStyle(0xffe066).fillRoundedRect(48, 16, 24, 6, 3);
  g.fillStyle(0xb98a5a).fillRoundedRect(16, 64, 88, 48, 6); g.fillStyle(0xf7f1e6).fillRect(22, 70, 76, 16).fillRect(22, 90, 76, 16);
  [0xd9443b, 0x3f8fd8, 0xe8b23a, 0x58b368, 0xd86a9a].forEach((c, i) => { g.fillStyle(c).fillRoundedRect(25 + i * 15, 72, 11, 13, 2).fillRoundedRect(25 + i * 15, 92, 11, 13, 2); });
  g.fillStyle(0xe0312b).fillRoundedRect(84, 28, 30, 22, 4); g.fillStyle(0xffffff).fillRect(89, 35, 20, 3).fillRect(89, 41, 14, 3);
  g.fillStyle(0xffffff).fillCircle(24, 40, 3).fillCircle(98, 60, 3).fillCircle(36, 58, 2);
  done('shop_light', 120, 120);
  // 매물 사진 자리(건물). 색은 tint로
  g.fillStyle(0xdfe7ea).fillRect(0, 0, 300, 150);
  g.fillStyle(0xffffff).fillRect(30, 20, 240, 130);
  g.fillStyle(0xc8d6dc);
  for (let r = 0; r < 2; r++) for (let k = 0; k < 6; k++) g.fillRect(44 + k * 38, 32 + r * 34, 28, 24);
  g.fillStyle(0x9ab0ae).fillRect(30, 96, 240, 54);
  g.fillStyle(0xbfe0ea).fillRect(46, 106, 120, 44).fillRect(180, 106, 36, 44);
  g.fillStyle(0x6a7f88).fillRect(30, 86, 240, 12);
  done('bld', 300, 150);
  // 자물쇠
  g.fillStyle(0x5b726f).fillRoundedRect(14, 40, 52, 40, 8);
  g.lineStyle(8, 0x5b726f); g.beginPath(); g.arc(40, 40, 16, Math.PI, 0); g.strokePath();
  g.fillStyle(0xffffff).fillCircle(40, 58, 5).fillRect(38, 58, 4, 12);
  done('lock', 80, 84);
  g.destroy();
}

// 연애: 하트·반짝이, 실루엣, 선물, 배경(마감 후 약국·밤거리·교실·벚꽃길)
function makeLoveArt(scene) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  const done = (k, w, h) => { g.generateTexture(k, w, h); g.clear(); };
  const heart = (x, y, r, col) => { g.fillStyle(col).fillCircle(x - r * 0.5, y, r * 0.56).fillCircle(x + r * 0.5, y, r * 0.56).fillTriangle(x - r * 1.04, y + r * 0.16, x + r * 1.04, y + r * 0.16, x, y + r * 1.2); };
  heart(16, 11, 13, 0xff5c8a); g.fillStyle(0xffffff, 0.6).fillCircle(10, 8, 3); done('heart', 32, 30);
  g.fillStyle(0xfff4c8).fillPoints([{ x: 8, y: 0 }, { x: 10, y: 6 }, { x: 16, y: 8 }, { x: 10, y: 10 }, { x: 8, y: 16 }, { x: 6, y: 10 }, { x: 0, y: 8 }, { x: 6, y: 6 }], true); done('spark', 16, 16);
  // 실루엣 (앨범의 아직 못 만난 히로인)
  g.fillStyle(0x23302f).fillRoundedRect(40, 300, 280, 200, 70).fillRect(154, 250, 52, 60).fillCircle(180, 190, 100);
  done('sil', 360, 500);
  // 선물
  g.fillStyle(0x4f9a52).fillRect(57, 50, 6, 62).fillEllipse(48, 84, 22, 10);
  [[60, 34], [46, 40], [74, 40], [52, 54], [68, 54]].forEach(([x, y]) => g.fillStyle(0xff7aa0).fillCircle(x, y, 11));
  g.fillStyle(0xffd27a).fillCircle(60, 46, 8); done('gift_flower', 120, 120);
  g.fillStyle(0xf9c6d4).fillRoundedRect(28, 30, 64, 70, { tl: 6, tr: 6, bl: 22, br: 22 });
  g.fillStyle(0xffffff, 0.9).fillRect(28, 52, 64, 18); g.fillStyle(0xd96a8a).fillRoundedRect(46, 12, 28, 20, 4); done('gift_cream', 120, 120);
  g.fillStyle(0xf09a2a).fillRoundedRect(20, 40, 80, 66, 8); g.fillStyle(0xe0312b).fillRect(54, 40, 12, 66).fillRect(20, 66, 80, 12);
  g.fillEllipse(48, 34, 30, 18).fillEllipse(72, 34, 30, 18); g.fillStyle(0xffffff, 0.8).fillRect(28, 88, 20, 10); done('gift_vitset', 120, 120);
  g.destroy();

  bg(scene, 'bg_closing', g => {
    g.fillStyle(0xf0e2c8).fillRect(0, 0, 1280, 720);
    shelfWall(g, 30, 860, 520);
    g.fillStyle(0x10204a).fillRect(900, 150, 340, 300); g.fillStyle(0x1d3470).fillRect(912, 162, 316, 276);
    g.fillStyle(0xf4f1d0).fillCircle(1150, 230, 26); g.fillStyle(0xffd77a); [[950, 380], [1000, 360], [1060, 400], [1120, 370]].forEach(([x, y]) => g.fillRect(x, y, 8, 10));
    g.lineStyle(8, 0xffffff).strokeRect(900, 150, 340, 300).lineBetween(1070, 150, 1070, 450);
    g.fillStyle(0xe0312b).fillRoundedRect(300, 40, 680, 70, 12);
    g.fillStyle(0xc9b28f).fillRect(0, 500, 1280, 40); g.fillStyle(0xa8906c).fillRect(0, 540, 1280, 180);
    g.fillStyle(0xffc870, 0.16).fillRect(0, 0, 1280, 720);
  });
  bg(scene, 'bg_night', g => {
    vgrad(g, 0, 0, 1280, 720, 0x0d1430, 0x2a2d55);
    g.fillStyle(0xffffff); [[100, 60], [260, 110], [480, 40], [700, 90], [940, 50], [1180, 100]].forEach(([x, y]) => g.fillCircle(x, y, 2));
    g.fillStyle(0x3a3f55).fillRect(180, 160, 920, 420);
    g.fillStyle(0xe0312b).fillRoundedRect(240, 190, 800, 80, 12); g.fillStyle(0xffffff, 0.25).fillRoundedRect(240, 190, 800, 12, 6);
    g.fillStyle(0x5a6070).fillRect(240, 300, 800, 280); g.lineStyle(3, 0x454a58); for (let y = 310; y < 580; y += 16) g.lineBetween(240, y, 1040, y);
    g.fillStyle(0x23262e).fillRect(0, 580, 1280, 140); g.fillStyle(0x3a3e48).fillRect(0, 580, 1280, 12);
    g.fillStyle(0x2a2d36).fillRect(1140, 200, 12, 390); g.fillStyle(0xfff0b0).fillCircle(1146, 196, 20);
    g.fillStyle(0xfff0b0, 0.12).fillCircle(1146, 300, 200);
    g.fillStyle(0x8a5a3a).fillRoundedRect(120, 540, 300, 18, 6).fillRect(140, 558, 10, 40).fillRect(390, 558, 10, 40);
  });
  bg(scene, 'bg_school', g => {
    g.fillStyle(0xf2ead8).fillRect(0, 0, 1280, 720);
    g.fillStyle(0x8a6a48).fillRect(200, 70, 880, 300); g.fillStyle(0x2f5a45).fillRect(214, 84, 852, 272);
    g.lineStyle(4, 0xe8f0e8, 0.85); g.lineBetween(280, 150, 520, 150); g.lineBetween(280, 200, 640, 200); g.lineBetween(280, 250, 480, 250);
    g.fillStyle(0xffffff, 0.8).fillRect(860, 140, 60, 6).fillRect(880, 120, 6, 46);
    g.fillStyle(0xbfe4f5).fillRect(20, 100, 150, 260).fillRect(1110, 100, 150, 260);
    g.fillStyle(0xc9a274).fillRect(0, 500, 1280, 220);
    for (let r = 0; r < 2; r++) for (let k = 0; k < 6; k++) { const x = 70 + k * 200 + r * 40, y = 540 + r * 90; g.fillStyle(0xd8b070).fillRoundedRect(x, y, 150, 40, 6); g.fillStyle(0x7a6a5a).fillRect(x + 20, y + 40, 8, 40).fillRect(x + 122, y + 40, 8, 40); }
  });
  bg(scene, 'bg_blossom', g => {
    vgrad(g, 0, 0, 1280, 720, 0xbfe4f5, 0xfbe3ea);
    g.fillStyle(0xd9c7a8).fillPoints([{ x: 520, y: 360 }, { x: 760, y: 360 }, { x: 1100, y: 720 }, { x: 180, y: 720 }], true);
    g.fillStyle(0x9fcf8a).fillRect(0, 360, 1280, 0);
    [[60, 300, 1], [260, 280, 0.8], [420, 270, 0.6], [880, 270, 0.6], [1030, 280, 0.8], [1220, 300, 1]].forEach(([x, y, s]) => {
      g.fillStyle(0x6b4a3a).fillRect(x - 10 * s, y, 20 * s, 420 * s);
      [[-70, -40], [0, -90], [70, -40], [-40, 10], [40, 10]].forEach(([dx, dy]) => g.fillStyle(0xf7c6d6).fillCircle(x + dx * s, y + dy * s, 80 * s));
    });
    g.fillStyle(0xffffff, 0.7); for (let i = 0; i < 60; i++) g.fillEllipse((i * 131) % 1280, (i * 71) % 720, 10, 6);
    g.fillStyle(0xf9a8c0); for (let i = 0; i < 50; i++) g.fillEllipse((i * 97 + 40) % 1280, (i * 53 + 30) % 720, 9, 6);
  });
  makeStage2Art(scene);
}

// 상가 약국 외관 (간판 자리 y 190~286은 이야기 장면에서 약국 이름을 씀)
export function shopFront(g, sign) {
  g.fillStyle(0xf3efe6).fillRect(260, 170, 760, 410);
  g.fillStyle(sign).fillRoundedRect(300, 190, 680, 96, 14);
  g.fillStyle(0xffffff, 0.2).fillRoundedRect(300, 190, 680, 14, 7);
  g.fillStyle(0xbfd9e0, 0.9).fillRect(300, 320, 280, 250).fillRect(700, 320, 280, 250);
  g.fillStyle(0xcfe4ea).fillRect(590, 320, 100, 250); g.lineStyle(6, 0x9ab0ae).strokeRect(590, 320, 100, 250);
  g.fillStyle(0xffffff).fillRoundedRect(330, 340, 60, 60, 8); g.fillStyle(0xe0312b).fillRect(352, 348, 16, 44).fillRect(338, 362, 44, 16);
}

function makeStage2Art(scene) {
  // 역 앞 상가: 빌딩 숲, 역 입구, 퇴근 인파
  bg(scene, 'bg_station', g => {
    vgrad(g, 0, 0, 1280, 720, 0x8fc4e8, 0xdcecf6);
    [[0, 40, 200], [190, 80, 160], [1040, 30, 240], [1150, 90, 130]].forEach(([x, y, w]) => { g.fillStyle(0x8a98ac).fillRect(x, y, w, 560); g.fillStyle(0xbfd0e0); for (let r = 0; r < 14; r++) for (let k = 0; k < Math.floor(w / 36); k++) g.fillRect(x + 10 + k * 36, y + 20 + r * 38, 22, 24); });
    g.fillStyle(0xcfc8bc).fillRect(240, 140, 800, 440);
    shopFront(g, 0x2f6fb8);
    g.fillStyle(0x7a8290).fillRect(0, 580, 1280, 140); g.fillStyle(0xb0b6c0).fillRect(0, 580, 1280, 14);
    g.fillStyle(0x2f6fb8).fillRoundedRect(1060, 600, 200, 50, 8); g.fillStyle(0xffffff).fillRect(1080, 618, 60, 14).fillRect(1160, 618, 80, 14);
    g.fillStyle(0x3a4250); [[60, 630], [120, 640], [980, 640], [1030, 632]].forEach(([x, y]) => g.fillRoundedRect(x, y, 22, 60, 10).fillCircle(x + 11, y - 10, 12));
  });
  // 밤의 역 광장: 채아의 버스킹 (채아 4화·이별)
  bg(scene, 'bg_plaza', g => {
    vgrad(g, 0, 0, 1280, 720, 0x0b1230, 0x2a2350);
    g.fillStyle(0xffffff); [[90, 50], [330, 90], [620, 40], [880, 70], [1200, 60]].forEach(([x, y]) => g.fillCircle(x, y, 2));
    [[0, 90, 220], [200, 140, 170], [1010, 70, 270]].forEach(([x, y, w]) => { g.fillStyle(0x262b44).fillRect(x, y, w, 520); for (let r = 0; r < 12; r++) for (let k = 0; k < Math.floor(w / 36); k++) { g.fillStyle((r * 7 + k * 3) % 5 ? 0x3a4060 : 0xffd77a); g.fillRect(x + 10 + k * 36, y + 20 + r * 38, 22, 24); } });
    g.fillStyle(0x3a3f5a).fillRect(420, 200, 560, 380); g.fillStyle(0x1d2238).fillRect(560, 360, 280, 220);
    g.fillStyle(0x2f6fb8).fillRoundedRect(470, 230, 460, 80, 12); g.fillStyle(0xffffff, 0.25).fillRoundedRect(470, 230, 460, 12, 6);
    g.fillStyle(0xffffff).fillRect(620, 258, 160, 24);
    g.fillStyle(0x4a4e5e).fillRect(0, 580, 1280, 140); g.fillStyle(0x6a6e7e).fillRect(0, 580, 1280, 10);
    g.fillStyle(0x2a2d36).fillRect(300, 250, 12, 340); g.fillStyle(0xfff0b0).fillCircle(306, 246, 20); g.fillStyle(0xfff0b0, 0.12).fillCircle(306, 420, 220);
    // 작은 스피커와 마이크 스탠드
    g.fillStyle(0x1a1a1a).fillRoundedRect(1060, 560, 70, 90, 8); g.fillStyle(0x444444).fillCircle(1095, 590, 18).fillCircle(1095, 630, 10);
    g.fillStyle(0x2a2a2a).fillRect(1180, 470, 6, 180).fillRect(1160, 646, 46, 6); g.fillStyle(0x555555).fillCircle(1183, 466, 10);
  });
  // 약국 휴게실 (채아 3화)
  bg(scene, 'bg_backroom', g => {
    g.fillStyle(0xe6dccb).fillRect(0, 0, 1280, 720);
    g.fillStyle(0xd2c6b0).fillRect(0, 0, 1280, 60);
    g.fillStyle(0x9aa6b0).fillRect(60, 120, 260, 420); g.lineStyle(4, 0x7a8690).lineBetween(190, 120, 190, 540);
    g.fillStyle(0x6a7680).fillRect(160, 300, 10, 40).fillRect(210, 300, 10, 40);
    g.fillStyle(0xffffff).fillCircle(760, 150, 46); g.lineStyle(4, 0x3a3a3a).strokeCircle(760, 150, 46).lineBetween(760, 150, 760, 118).lineBetween(760, 150, 784, 160);
    g.fillStyle(0xbfd9e0).fillRect(960, 120, 240, 200); g.lineStyle(8, 0xffffff).strokeRect(960, 120, 240, 200).lineBetween(1080, 120, 1080, 320);
    g.fillStyle(0xa8906c).fillRect(0, 540, 1280, 180);
    g.fillStyle(0x8a6a48).fillRoundedRect(560, 430, 420, 26, 8).fillRect(590, 456, 14, 110).fillRect(936, 456, 14, 110);
    g.fillStyle(0xf4f4f4).fillRoundedRect(620, 380, 60, 50, 8); g.fillStyle(0xe0312b).fillRect(632, 372, 36, 10);
    g.fillStyle(0xffffff).fillRoundedRect(720, 400, 40, 30, 4).fillRoundedRect(840, 396, 70, 34, 6);
    g.fillStyle(0xffc870, 0.12).fillRect(0, 0, 1280, 720);
  });
  // 새벽 고사장 정문 (하윤 4화)
  bg(scene, 'bg_exam', g => {
    vgrad(g, 0, 0, 1280, 720, 0x1d2a55, 0xf0a070);
    g.fillStyle(0xc8c0b0).fillRect(300, 210, 680, 300);
    g.fillStyle(0x8a8478); for (let r = 0; r < 3; r++) for (let k = 0; k < 8; k++) g.fillRect(330 + k * 82, 240 + r * 80, 54, 46);
    g.fillStyle(0xffe6a0); [[412, 240], [658, 320], [822, 240]].forEach(([x, y]) => g.fillRect(x, y, 54, 46));
    g.fillStyle(0x6a6a72).fillRect(0, 470, 1280, 18);
    for (let x = 0; x < 1280; x += 40) g.fillRect(x, 400, 6, 80);
    g.fillStyle(0x9a9488).fillRect(150, 300, 90, 290).fillRect(1040, 300, 90, 290);
    g.fillStyle(0xffffff).fillRect(250, 330, 780, 70); g.lineStyle(4, 0x1d3a6a).strokeRect(250, 330, 780, 70);
    g.fillStyle(0x1d3a6a); for (let k = 0; k < 7; k++) g.fillRect(320 + k * 92, 352, 60, 26);
    g.fillStyle(0x3a3e48).fillRect(0, 590, 1280, 130); g.fillStyle(0x5a5e68).fillRect(0, 590, 1280, 10);
    g.fillStyle(0x2a2e3a); [[60, 610], [110, 620], [470, 615], [520, 608], [900, 612], [1180, 618]].forEach(([x, y]) => g.fillRoundedRect(x, y, 22, 60, 10).fillCircle(x + 11, y - 10, 12));
  });
  // 아파트 단지 상가: 뒤로 아파트 동, 놀이터, 유모차
  bg(scene, 'bg_apt', g => {
    vgrad(g, 0, 0, 1280, 720, 0xa8daf2, 0xeaf6fb);
    [[20, 60], [160, 100], [1060, 50], [1170, 110]].forEach(([x, y]) => { g.fillStyle(0xeee2cc).fillRect(x, y, 120, 520); g.fillStyle(0x9fb7c4); for (let r = 0; r < 13; r++) for (let k = 0; k < 3; k++) g.fillRect(x + 12 + k * 36, y + 20 + r * 38, 22, 20); g.fillStyle(0x3a9a5a).fillRect(x + 30, y + 6, 60, 10); });
    g.fillStyle(0xe8dcc8).fillRect(240, 140, 800, 440);
    shopFront(g, 0x3a9a5a);
    g.fillStyle(0x9aa08a).fillRect(0, 580, 1280, 140); g.fillStyle(0xc8ccb8).fillRect(0, 580, 1280, 14);
    g.fillStyle(0x6fae5a).fillEllipse(80, 600, 180, 60).fillEllipse(1200, 600, 180, 60);
    g.fillStyle(0xf2c94c).fillRoundedRect(1080, 630, 60, 30, 10); g.fillStyle(0x333333).fillCircle(1090, 664, 8).fillCircle(1130, 664, 8); g.fillStyle(0xf28aa0).fillEllipse(1110, 626, 70, 30);
  });
  // 은행 앞 퇴근길
  bg(scene, 'bg_bank', g => {
    vgrad(g, 0, 0, 1280, 720, 0xf2a46a, 0x6a5a8a);
    g.fillStyle(0xd8d4cc).fillRect(140, 120, 1000, 460);
    [300, 500, 700, 900].forEach(x => g.fillStyle(0xeae6de).fillRect(x, 200, 50, 380));
    g.fillStyle(0x24345a).fillRoundedRect(340, 140, 600, 60, 10); g.fillStyle(0xe8b23a).fillCircle(380, 170, 18);
    g.fillStyle(0x3a3a48).fillRect(560, 400, 160, 180); g.fillStyle(0xffd77a, 0.6).fillRect(572, 412, 136, 168);
    g.fillStyle(0x5a5a68).fillRect(0, 580, 1280, 140); g.fillStyle(0x7a7a88).fillRect(0, 580, 1280, 12);
    g.fillStyle(0x2a2a36).fillRect(1180, 260, 12, 330); g.fillStyle(0xfff0b0).fillCircle(1186, 256, 18);
  });
  // 호텔 주방
  bg(scene, 'bg_kitchen', g => {
    g.fillStyle(0xe6eaea).fillRect(0, 0, 1280, 720);
    g.fillStyle(0xd0d8d8); for (let x = 0; x < 1280; x += 64) for (let y = 0; y < 420; y += 40) g.fillRect(x + 2, y + 2, 60, 36);
    g.fillStyle(0xb8c0c4).fillRect(0, 420, 1280, 300);
    g.fillStyle(0x9aa4aa).fillRect(0, 420, 1280, 30);
    g.fillStyle(0x3a3e44).fillRect(120, 450, 400, 270); g.fillStyle(0x22262a); [180, 300, 420].forEach(x => g.fillCircle(x, 500, 30));
    g.fillStyle(0xff8a3a, 0.7); [180, 420].forEach(x => g.fillEllipse(x, 470, 50, 16));
    g.fillStyle(0x8a929a).fillRect(140, 330, 120, 90).fillRect(380, 340, 100, 80);
    g.fillStyle(0xc0c8cc).fillRect(700, 120, 480, 40);
    for (let i = 0; i < 6; i++) g.fillStyle(0x6a7278).fillRect(730 + i * 74, 160, 6, 70).fillStyle(0x9aa2a8).fillEllipse(733 + i * 74, 240, 40, 22);
  });
  // 메디컬빌딩 (3단계): 유리 건물 1층
  bg(scene, 'bg_medical', g => {
    vgrad(g, 0, 0, 1280, 720, 0x8fc8ee, 0xe4f3fb);
    [[0, 220, 170], [1120, 180, 160]].forEach(([x, y, w]) => { g.fillStyle(0xb4c4d4).fillRect(x, y, w, 360); g.fillStyle(0xd4e2ee); for (let r = 0; r < 8; r++) for (let k = 0; k < 4; k++) g.fillRect(x + 12 + k * 38, y + 16 + r * 42, 26, 26); });
    g.fillStyle(0xf2f5f8).fillRect(200, 0, 880, 580);
    for (let r = 0; r < 4; r++) for (let k = 0; k < 11; k++) g.fillStyle((r * 3 + k) % 4 ? 0xa8cfe6 : 0xc8e4f2).fillRect(216 + k * 78, 8 + r * 42, 70, 34);
    shopFront(g, 0x6a4fb0);
    g.fillStyle(0x23324a).fillRoundedRect(1030, 320, 40, 210, 6); for (let i = 0; i < 6; i++) g.fillStyle(i === 2 ? 0xe0312b : 0xbcd0e4).fillRect(1036, 330 + i * 33, 28, 22);
    g.fillStyle(0x9aa2ac).fillRect(0, 580, 1280, 140); g.fillStyle(0xc4cad2).fillRect(0, 580, 1280, 14);
    g.fillStyle(0x6fae5a).fillEllipse(110, 590, 190, 60).fillEllipse(1180, 590, 190, 60);
  });
  // 지우의 작업실 (지우 4화): 벽에 콘티가 가득
  bg(scene, 'bg_studio', g => {
    vgrad(g, 0, 0, 1280, 720, 0xf4e4d0, 0xe8cdb0);
    for (let i = 0; i < 15; i++) { const x = 60 + (i % 5) * 112, y = 60 + Math.floor(i / 5) * 130; g.fillStyle(0xffffff).fillRect(x, y, 94, 112); g.fillStyle(0xf2c9a5).fillCircle(x + 47, y + 50, 20); g.fillStyle(0x2b2320).fillEllipse(x + 47, y + 34, 42, 20); g.fillStyle(0xe8ecec).fillRect(x + 22, y + 74, 50, 30); g.fillStyle([0xe0312b, 0x3f8fd8, 0xe8b23a][i % 3]).fillCircle(x + 47, y + 4, 5); }
    g.fillStyle(0xffffff).fillRect(760, 60, 420, 330); vgrad(g, 774, 74, 392, 302, 0xffb070, 0xffe0b0); g.lineStyle(10, 0xffffff).lineBetween(970, 70, 970, 384);
    g.fillStyle(0xfff0c8, 0.9).fillCircle(1080, 300, 34);
    g.fillStyle(0x8a6a48).fillRect(0, 520, 1280, 30); g.fillStyle(0x6e543a).fillRect(0, 550, 1280, 170);
    g.fillStyle(0x23282e).fillRoundedRect(560, 400, 250, 120, 10); g.fillStyle(0xeaf2f8).fillRect(572, 412, 226, 92); g.lineStyle(3, 0x8a98a8).lineBetween(600, 440, 700, 480).lineBetween(700, 480, 770, 430);
    g.fillStyle(0xe0312b).fillRoundedRect(850, 470, 40, 50, 6); g.fillStyle(0xf2c94c).fillRect(858, 440, 6, 32).fillRect(870, 434, 6, 38);
    g.fillStyle(0xffd8a0, 0.14).fillRect(0, 0, 1280, 720);
  });
  // 건물 옥상의 밤 (지우 5화·이별, 윤슬 5화)
  bg(scene, 'bg_roof', g => {
    vgrad(g, 0, 0, 1280, 720, 0x121a3e, 0x4a4a7e);
    g.fillStyle(0xffffff, 0.14).fillEllipse(260, 130, 360, 60).fillEllipse(900, 90, 420, 56).fillEllipse(640, 190, 300, 40);
    [[0, 330, 150], [140, 270, 110], [260, 360, 170], [440, 300, 120], [570, 370, 160], [740, 290, 130], [880, 350, 160], [1050, 280, 110], [1160, 340, 120]].forEach(([x, y, w], i) => { g.fillStyle(i % 2 ? 0x232a48 : 0x1c2340).fillRect(x, y, w, 300); for (let r = 0; r < 6; r++) for (let k = 0; k < Math.floor(w / 24); k++) if ((r * 5 + k * 3 + i) % 4 === 0) g.fillStyle(0xffd77a).fillRect(x + 8 + k * 24, y + 14 + r * 28, 10, 12); });
    g.fillStyle(0x5a6078).fillRect(0, 560, 1280, 160); g.fillStyle(0x6e748c).fillRect(0, 560, 1280, 12);
    g.lineStyle(6, 0x9aa2ba).lineBetween(0, 430, 1280, 430).lineBetween(0, 490, 1280, 490); for (let x = 20; x < 1280; x += 90) g.lineBetween(x, 430, x, 562);
    g.fillStyle(0x3a4058).fillRoundedRect(1010, 350, 190, 212, 8); g.fillStyle(0x2a3046).fillRect(1060, 420, 80, 142); g.fillStyle(0xfff0b0).fillCircle(1100, 396, 12); g.fillStyle(0xfff0b0, 0.12).fillCircle(1100, 440, 170);
    g.fillStyle(0x8a5a3a).fillRoundedRect(90, 590, 280, 18, 6).fillRect(110, 608, 10, 40).fillRect(340, 608, 10, 40);
  });
  // 소피 하숙집 마당: 장독대와 김장 배추
  bg(scene, 'bg_yard', g => {
    vgrad(g, 0, 0, 1280, 720, 0xc8dcec, 0xf6e6d0);
    g.fillStyle(0xeadcc0).fillRect(120, 210, 900, 350);
    g.fillStyle(0x5a6470).fillPoints([{ x: 60, y: 220 }, { x: 1080, y: 220 }, { x: 980, y: 120 }, { x: 160, y: 120 }], true);
    g.lineStyle(4, 0x48525c); for (let x = 180; x < 980; x += 44) g.lineBetween(x, 122, x - (560 - x) * 0.14, 218);
    g.fillStyle(0x8a6038); for (let x = 140; x < 1020; x += 215) g.fillRect(x, 220, 20, 340);
    for (let k = 0; k < 4; k++) { const x = 176 + k * 215; g.fillStyle(0xfaf4e4).fillRect(x, 262, 160, 230); g.lineStyle(3, 0x9a7048).strokeRect(x, 262, 160, 230); for (let i = 1; i < 4; i++) g.lineBetween(x + i * 40, 262, x + i * 40, 492); for (let j = 1; j < 5; j++) g.lineBetween(x, 262 + j * 46, x + 160, 262 + j * 46); }
    g.fillStyle(0xa87848).fillRect(110, 520, 920, 40);
    g.fillStyle(0xc8b494).fillRect(0, 560, 1280, 160);
    [[1080, 590, 1], [1160, 580, 1.2], [1235, 600, 0.9], [1120, 640, 0.8], [1200, 650, 1]].forEach(([x, y, s]) => { g.fillStyle(0x6a4030).fillEllipse(x, y, 74 * s, 84 * s); g.fillStyle(0x7e5040).fillEllipse(x - 10 * s, y - 10 * s, 24 * s, 40 * s); g.fillStyle(0x4e2e22).fillEllipse(x, y - 40 * s, 52 * s, 15 * s); });
    for (let k = 0; k < 11; k++) { const x = 70 + (k % 6) * 60 + (k > 5 ? 30 : 0), y = k > 5 ? 560 : 606; g.fillStyle(0xe8f0d0).fillEllipse(x, y, 60, 48); g.fillStyle(0x8fbf5a).fillEllipse(x - 12, y - 10, 34, 30).fillEllipse(x + 14, y - 8, 30, 28); }
  });
  // 동네 시장
  bg(scene, 'bg_market', g => {
    vgrad(g, 0, 0, 1280, 720, 0xbfe4f5, 0xf4efe2);
    const cols = [0xe0312b, 0x2f8f88, 0xe8b23a, 0x6f86b8, 0xd06a9a];
    for (let i = 0; i < 5; i++) {
      const x = 20 + i * 256;
      g.fillStyle(0xc9b08a).fillRect(x, 260, 236, 320);
      g.fillStyle(cols[i]).fillPoints([{ x: x - 10, y: 260 }, { x: x + 246, y: 260 }, { x: x + 226, y: 200 }, { x: x + 10, y: 200 }], true);
      g.fillStyle(0xffffff, 0.3); for (let k = 0; k < 6; k++) g.fillRect(x + 10 + k * 40, 204, 18, 52);
      g.fillStyle(0x8a6a48).fillRect(x + 10, 470, 216, 20);
      for (let k = 0; k < 7; k++) g.fillStyle([0xe0503a, 0x7ab84a, 0xf2c94c, 0xe08a3a][(i + k) % 4]).fillCircle(x + 30 + k * 30, 456, 13);
    }
    g.fillStyle(0xb8a888).fillRect(0, 580, 1280, 140);
    g.fillStyle(0x6a5a4a).fillRect(1160, 240, 20, 350);
  });
}
