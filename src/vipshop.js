// VIP 패스(VIP): 보라 + 금색 꾸밈 도구 (결제 상점 창은 payshop.js)
//  - vipFrame: 보라 바탕 + 금 테두리 + 반짝이 창
//  - vipButton: 준비 모드 머리띠의 ♛ VIP 버튼 (금빛이 천천히 훑고 지나감)
//  - goldCard: VIP 라운지 안의 금테 카드 버튼
import { t } from './i18n.js';
import { W, H, txt, fitIn, roomy } from './ui.js';
import { sfx } from './audio.js';

export const VIP = { deep: 0x1e0838, mid: 0x3b1466, glow: 0x7a3fc0, gold: 0xe8c15a, goldDark: 0x9a7420, goldCss: '#f3d27a' };

// 금빛 글자 (위아래로 밝은 금 → 진한 금 → 밝은 금)
export function goldText(s, x, y, str, size, extra = {}) {
  const o = txt(s, x, y, str, size, VIP.goldCss, { stroke: '#2a0b45', strokeThickness: Math.max(3, Math.round(size / 7)), ...extra });
  const paint = () => {
    const g = o.context.createLinearGradient(0, 0, 0, o.height);
    g.addColorStop(0, '#fff6c8'); g.addColorStop(0.5, '#e2b23c'); g.addColorStop(1, '#fff0b0');
    o.setFill(g);
  };
  paint();
  return o;
}

// 반짝이 ✦ 몇 개가 천천히 켜졌다 꺼진다
export function sparkles(s, c, x, y, w, h, n = 10) {
  for (let i = 0; i < n; i++) {
    const sp = txt(s, x + Math.random() * w, y + Math.random() * h, Math.random() < 0.5 ? '✦' : '✧', 12 + Math.random() * 14, '#fff3c0').setOrigin(0.5).setAlpha(0);
    c.add(sp);
    s.tweens.add({ targets: sp, alpha: { from: 0, to: 0.9 }, scale: { from: 0.5, to: 1.15 }, yoyo: true, repeat: -1, duration: 900 + Math.random() * 900, delay: Math.random() * 1800,
      onRepeat: () => sp.setPosition(x + Math.random() * w, y + Math.random() * h) });
  }
}

// VIP 창 틀. 반환: { top, bottom } 안쪽 좌표
export function vipFrame(s, c, x, y, w, h, title) {
  c.add(s.add.rectangle(W / 2, H / 2, W, H, 0x0a0016, 0.7).setInteractive());
  const g = s.add.graphics();
  g.fillStyle(0x000000, 0.35).fillRoundedRect(x + 6, y + 10, w, h, 26);
  g.fillStyle(VIP.goldDark).fillRoundedRect(x - 4, y - 4, w + 8, h + 8, 28);
  g.fillStyle(VIP.gold).fillRoundedRect(x, y, w, h, 24);
  g.fillStyle(VIP.deep).fillRoundedRect(x + 6, y + 6, w - 12, h - 12, 20);
  // 위쪽이 밝은 보라로 번지는 빛 (겹친 타원)
  for (let k = 0; k < 6; k++) g.fillStyle(VIP.glow, 0.09).fillEllipse(x + w / 2, y + 40, w * (0.95 - k * 0.12), 200 - k * 26);
  g.fillStyle(VIP.mid, 0.55).fillRoundedRect(x + 6, y + 6, w - 12, 96, { tl: 20, tr: 20, bl: 0, br: 0 });
  g.lineStyle(2, VIP.gold, 0.85).strokeRoundedRect(x + 16, y + 16, w - 32, h - 32, 14);
  // 제목 아래 금줄과 가운데 마름모
  g.lineStyle(2, VIP.gold, 0.9).lineBetween(x + 60, y + 100, x + w / 2 - 18, y + 100).lineBetween(x + w / 2 + 18, y + 100, x + w - 60, y + 100);
  g.fillStyle(VIP.gold).fillTriangle(x + w / 2, y + 92, x + w / 2 + 9, y + 100, x + w / 2, y + 108).fillTriangle(x + w / 2, y + 92, x + w / 2 - 9, y + 100, x + w / 2, y + 108);
  // 네 모서리 장식
  [[x + 16, y + 16], [x + w - 16, y + 16], [x + 16, y + h - 16], [x + w - 16, y + h - 16]].forEach(([cx, cy]) => g.fillStyle(VIP.gold).fillCircle(cx, cy, 6).fillStyle(VIP.deep).fillCircle(cx, cy, 2.5));
  c.add(g);
  const glow = s.add.graphics(); glow.fillStyle(0xffe9a0, 0.18).fillEllipse(x + w / 2, y + 56, Math.min(520, w - 80), 70); c.add(glow);
  s.tweens.add({ targets: glow, alpha: { from: 0.4, to: 1 }, yoyo: true, repeat: -1, duration: 1400 });
  c.add(goldText(s, x + w / 2, y + 56, title, 36).setOrigin(0.5));
  sparkles(s, c, x + 30, y + 24, w - 60, h - 48, 14);
  c.setAlpha(0); s.tweens.add({ targets: c, alpha: 1, duration: 220 });
  return { top: y + 118, bottom: y + h - 24 };
}

// 금테 카드 버튼 (VIP 라운지 안)
export function goldCard(s, x, y, w, h, label, cb, o = {}) {
  const c = s.add.container(x, y), g = s.add.graphics(), on = o.on ?? true;
  const paint = hov => {
    g.clear();
    g.fillStyle(on ? VIP.gold : 0x6a5a7a).fillRoundedRect(-w / 2, -h / 2, w, h, 14);
    g.fillStyle(on ? (hov ? 0x5a2398 : VIP.mid) : 0x3a3048).fillRoundedRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 12);
    g.fillStyle(0xffffff, on ? 0.08 : 0.03).fillRoundedRect(-w / 2 + 3, -h / 2 + 3, w - 6, (h - 6) / 2, { tl: 12, tr: 12, bl: 0, br: 0 });
  };
  paint(false);
  const tx = fitIn(txt(s, 0, 0, (on ? '✦ ' : '') + label, o.size || 20, on ? '#fff3cf' : '#a898b8', { align: 'center' }).setOrigin(0.5), w - 24, h - 6);
  const z = s.add.zone(0, 0, w, h).setInteractive({ useHandCursor: on });
  z.on('pointerover', () => paint(true)).on('pointerout', () => paint(false));
  z.on('pointerdown', (p, lx, ly, ev) => { ev?.stopPropagation?.(); if (!on) return; sfx('click'); s.tweens.add({ targets: c, scale: { from: 0.94, to: 1 }, duration: 160 }); cb(); });
  c.add([g, tx, z]); c.label = tx; c.zone = z;
  return c;
}

// 준비 모드 머리띠의 ♛ VIP 버튼
export function vipButton(s, x, y, w, h, cb) {
  const c = s.add.container(x, y), g = s.add.graphics();
  g.fillStyle(VIP.goldDark).fillRoundedRect(-w / 2 - 2, -h / 2 - 2, w + 4, h + 4, 12);
  g.fillStyle(VIP.gold).fillRoundedRect(-w / 2, -h / 2, w, h, 11);
  g.fillStyle(VIP.mid).fillRoundedRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 9);
  g.fillStyle(VIP.glow, 0.5).fillRoundedRect(-w / 2 + 3, -h / 2 + 3, w - 6, (h - 6) / 2, { tl: 9, tr: 9, bl: 0, br: 0 });
  const shine = s.add.rectangle(-w / 2 + 10, 0, 8, h - 8, 0xffffff, 0.35).setAngle(14);
  const tx = goldText(s, 0, 1, t('vipBtn'), 20).setOrigin(0.5); fitIn(tx, w - 10, h - 6);
  const z = roomy(s.add.zone(0, 0, w, h).setInteractive({ useHandCursor: true }), { r: 14 });
  z.on('pointerdown', (p, lx, ly, ev) => { ev?.stopPropagation?.(); sfx('coin'); cb(); });
  c.add([g, shine, tx, z]); c.zone = z; c.label = tx;
  s.tweens.add({ targets: shine, x: { from: -w / 2 + 10, to: w / 2 - 10 }, duration: 900, repeat: -1, repeatDelay: 1600, ease: 'Sine.inOut' });
  return c;
}
