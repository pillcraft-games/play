// 알약 모양 버튼 (타이틀·무한 러시). capsule: 큰 캡슐(두근두근), pill: 작은 알약(색 있는 반쪽에 그림, 크림색 반쪽에 글씨)
import { txt, fitIn, roomy } from './ui.js';
import { sfx } from './audio.js';

export function pill(s, x, y, w, icon, label, cb, col, { cream = 0xfff8ec, h = 46, size = 21 } = {}) {
  const r = h / 2, lw = Math.round(h * 1.13), g = s.add.graphics(), dark = Phaser.Display.Color.IntegerToColor(col).darken(35).color;
  const draw = hover => {
    g.clear();
    g.fillStyle(0x0b2f30, 0.35).fillRoundedRect(-w / 2 + 2, -r + 6, w, h, r);
    g.fillStyle(hover ? Phaser.Display.Color.IntegerToColor(col).lighten(8).color : col).fillRoundedRect(-w / 2, -r, lw, h, { tl: r, bl: r, tr: 0, br: 0 });
    g.fillStyle(hover ? 0xffffff : cream).fillRoundedRect(-w / 2 + lw, -r, w - lw, h, { tl: 0, bl: 0, tr: r, br: r });
    g.fillStyle(0xffffff, 0.3).fillRoundedRect(-w / 2 + 14, -r + 6, w - 28, 8, 4);
    g.lineStyle(4, 0xffffff).strokeRoundedRect(-w / 2, -r, w, h, r);
    g.lineStyle(2, dark, 0.5).strokeRoundedRect(-w / 2 - 2.5, -r - 2.5, w + 5, h + 5, r + 2.5);
    pillIcon(g, icon, -w / 2 + lw / 2 + 3, 1, col);
  };
  draw(false);
  const tx = fitIn(txt(s, lw / 2 - 3, 0, label, size, '#' + dark.toString(16).padStart(6, '0')).setOrigin(0.5), w - lw - 18, h - 8);
  const z = roomy(s.add.zone(0, 0, w, h + 6).setInteractive({ useHandCursor: true }), { l: 14, r: 14, down: 84 }), c = s.add.container(x, y, [g, tx, z]).setDepth(5);
  z.on('pointerover', () => draw(true)).on('pointerout', () => { draw(false); c.setScale(1); });
  z.on('pointerdown', (p, lx, ly, ev) => { ev?.stopPropagation?.(); c.setScale(0.96); s.time.delayedCall(110, () => c.setScale(1)); sfx('click'); cb(); });
  return c;
}
export function pillIcon(g, icon, x, y, bg) {
  g.fillStyle(0xffffff);
  if (icon === 'heart') { g.fillCircle(x - 5, y - 3, 6).fillCircle(x + 5, y - 3, 6).fillTriangle(x - 10.6, y - 0.6, x + 10.6, y - 0.6, x, y + 11); }
  else if (icon === 'cup') {
    g.lineStyle(2.6, 0xffffff).strokeCircle(x - 8, y - 5, 4).strokeCircle(x + 8, y - 5, 4);
    g.fillRoundedRect(x - 8, y - 11, 16, 14, { tl: 2, tr: 2, bl: 8, br: 8 }).fillRect(x - 1.8, y + 2, 3.6, 5).fillRoundedRect(x - 7, y + 6, 14, 4, 2);
    g.fillStyle(bg).fillCircle(x, y - 5, 2.6);
  } else if (icon === 'bolt') { g.fillPoints([[3, -13], [-9, 2], [-1, 2], [-4, 13], [9, -3], [1, -3]].map(([a, b]) => ({ x: x + a, y: y + b })), true); }
  else if (icon === 'lock') { g.lineStyle(3.4, 0xffe08a).beginPath().arc(x, y - 4, 6, Math.PI, 0).strokePath(); g.fillStyle(0xffe08a).fillRoundedRect(x - 9.5, y - 3, 19, 14, 3); g.fillStyle(bg).fillCircle(x, y + 3, 2.4).fillRect(x - 1, y + 3, 2, 5); }
  else if (icon === 'home') { g.fillTriangle(x - 12, y - 1, x + 12, y - 1, x, y - 12).fillRect(x - 8, y - 1, 16, 11); g.fillStyle(bg).fillRect(x - 2.5, y + 3, 5, 7); }
  else if (icon === 'mail') { g.fillRoundedRect(x - 12, y - 8, 24, 17, 3); g.lineStyle(2.4, bg).lineBetween(x - 10, y - 6, x, y + 2).lineBetween(x + 10, y - 6, x, y + 2); }
  else if (icon === 'close') { g.lineStyle(4.5, 0xffffff).lineBetween(x - 7, y - 7, x + 7, y + 7).lineBetween(x - 7, y + 7, x + 7, y - 7); }
  else if (icon === 'map') { g.fillCircle(x, y - 4, 8).fillTriangle(x - 7, y, x + 7, y, x, y + 12); g.fillStyle(bg).fillCircle(x, y - 4, 3.2); }
  else if (icon === 'share') { g.lineStyle(2.6, 0xffffff).lineBetween(x - 7, y, x + 7, y - 7).lineBetween(x - 7, y, x + 7, y + 7); g.fillCircle(x - 7, y, 4.4).fillCircle(x + 7, y - 7, 4.4).fillCircle(x + 7, y + 7, 4.4); }
  else if (icon === 'cal') { g.fillRoundedRect(x - 10, y - 8, 20, 18, 3).fillRect(x - 6, y - 12, 3, 6).fillRect(x + 3, y - 12, 3, 6); g.fillStyle(bg).fillRect(x - 7, y - 2, 14, 2.4).fillRect(x - 7, y + 3, 9, 2.4); }
  else { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, p = (r, d) => ({ x: x + Math.cos(a + d) * r, y: y + Math.sin(a + d) * r }); g.fillPoints([p(7, -0.42), p(12, -0.2), p(12, 0.2), p(7, 0.42)], true); } g.fillCircle(x, y, 8.4); g.fillStyle(bg).fillCircle(x, y, 3.6); }
}
export function capsule(s, x, y, label, cb, { w = 340, h = 76, col = 0xe0507e, hot = 0xf0628f, ink = '#a12a55', size = 36 } = {}) {
  const r = h / 2, g = s.add.graphics();
  const draw = hover => {
    g.clear();
    g.fillStyle(0x0b2f30, 0.35).fillRoundedRect(-w / 2 + 2, -h / 2 + 8, w, h, r);   // 그림자
    g.fillStyle(hover ? hot : col).fillRoundedRect(-w / 2, -h / 2, w / 2 + r, h, { tl: r, bl: r, tr: 0, br: 0 });
    g.fillStyle(hover ? 0xffffff : 0xfff8ec).fillRoundedRect(0, -h / 2, w / 2, h, { tl: 0, bl: 0, tr: r, br: r });
    g.fillStyle(0xffffff, 0.35).fillRoundedRect(-w / 2 + 18, -h / 2 + 9, w - 36, 14, 7);   // 윗면 반짝
    g.lineStyle(5, 0xffffff).strokeRoundedRect(-w / 2, -h / 2, w, h, r);
    g.lineStyle(2, Phaser.Display.Color.IntegerToColor(col).darken(35).color, 0.5).strokeRoundedRect(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6, r + 3);
  };
  draw(false);
  const tx = txt(s, 0, 0, label, size, '#ffffff', { stroke: ink, strokeThickness: 13 }).setOrigin(0.5);
  const z = s.add.zone(0, 0, w, h).setInteractive({ useHandCursor: true });
  const c = s.add.container(x, y, [g, tx, z]).setDepth(5);
  z.on('pointerover', () => draw(true)).on('pointerout', () => draw(false));
  z.on('pointerdown', (p, lx, ly, ev) => { ev?.stopPropagation?.(); sfx('click'); cb(); });
  s.tweens.add({ targets: c, scale: 1.05, duration: 760, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  return c;
}

// 청혼 반지 그림 (M22): 코드로 그린다. id: silver 은 · gold 금(벚꽃) · dia 다이아
const COL = { silver: [0xd4dde4, 0x9fb0bd, 0xffffff], gold: [0xf2c14e, 0xc08a1e, 0xfff0b8], dia: [0xe6ebf0, 0xa9b8c6, 0xffffff] };
export function drawRing(s, x, y, k = 1, id = 'silver') {
  const [a, b, hi] = COL[id] || COL.silver, g = s.add.graphics(), c = s.add.container(x, y, [g]);
  // 뒤쪽 빛과 벨벳 상자
  g.fillStyle(0xffffff, 0.55).fillCircle(0, 0, 78).fillStyle(0xffe3ec, 0.6).fillCircle(0, 0, 62);
  g.fillStyle(0x8c2f4a).fillRoundedRect(-52, 34, 104, 34, 9).fillStyle(0xb0476a).fillRoundedRect(-46, 38, 92, 12, 6);
  g.lineStyle(11, b).strokeEllipse(0, 6, 62, 66).lineStyle(6, a).strokeEllipse(0, 5, 62, 66).lineStyle(2, hi).beginPath().arc(0, 5, 31, Math.PI * 1.05, Math.PI * 1.4).strokePath();
  if (id === 'dia') { g.fillStyle(0xbfe9fb).fillTriangle(-24, -40, 24, -40, 0, -10).fillStyle(0xe8f9ff).fillTriangle(-12, -40, 12, -40, 0, -10).fillStyle(0x9bd6f0).fillRect(-24, -46, 48, 6).fillStyle(0xffffff).fillTriangle(-24, -46, -14, -56, -4, -46).fillTriangle(4, -46, 14, -56, 24, -46).fillRect(-14, -56, 28, 10); }
  else if (id === 'gold') { for (let i = 0; i < 5; i++) { const r = -Math.PI / 2 + i * Math.PI * 2 / 5; g.fillStyle(0xf9b8cc).fillCircle(Math.cos(r) * 9, -30 + Math.sin(r) * 9, 7.5); } g.fillStyle(0xfff0b8).fillCircle(0, -30, 5); }
  else { g.fillStyle(0xffffff).fillCircle(0, -28, 6).fillStyle(0xc8d6e0).fillCircle(0, -28, 3.5); }
  // 반짝임
  const n = { silver: 2, gold: 3, dia: 6 }[id] || 2;
  for (let i = 0; i < n; i++) {
    const r = i / n * Math.PI * 2 + 0.6, p = s.add.graphics(); p.setPosition(Math.cos(r) * 52, -18 + Math.sin(r) * 40);
    p.fillStyle(0xffffff).fillTriangle(-3, 0, 3, 0, 0, -11).fillTriangle(-3, 0, 3, 0, 0, 11).fillTriangle(0, -3, 0, 3, -11, 0).fillTriangle(0, -3, 0, 3, 11, 0);
    c.add(p); s.tweens.add({ targets: p, scale: { from: 0.2, to: 1 }, duration: 480, yoyo: true, repeat: -1, delay: i * 140 });
  }
  return c.setScale(k);
}
