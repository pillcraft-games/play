// 결산 화면의 손님 리뷰 판 (M21): 지도 앱 리뷰처럼 별점과 한 줄 평 세 개
import { t } from './i18n.js';
import { txt, fitIn } from './ui.js';

const FACE = [0xf2a7b8, 0x8fc7e8, 0xf4cf7a, 0xa9d8a0, 0xc9b0ea, 0xf0b48a];

export function reviewPanel(s, x, y, w, h, list, rep, title = t('revTitle')) {
  const c = s.add.container(0, 0), g = s.add.graphics();
  g.fillStyle(0xfff8ec).fillRoundedRect(x, y, w, h, 20).fillStyle(0xffd27a).fillRoundedRect(x, y, w, 58, { tl: 20, tr: 20, bl: 0, br: 0 });
  c.add([g, fitIn(txt(s, x + 24, y + 29, title, 25, '#5a3a10').setOrigin(0, 0.5), w - 170, 40), txt(s, x + w - 24, y + 29, '★ ' + rep.toFixed(1), 25, '#b8322a').setOrigin(1, 0.5)]);
  const ch = (h - 58 - 20) / list.length, low = ch < 130, ny = low ? 20 : 30, ty = low ? 40 : 56;   // 칸이 낮으면(4단계) 위아래를 좁힌다
  list.forEach((r, i) => {
    const cy = y + 68 + i * ch, bh = ch - 12, card = s.add.container(0, 0), q = s.add.graphics();
    q.fillStyle(0xffffff).fillRoundedRect(x + 16, cy, w - 32, bh, 14).lineStyle(2, 0xf0dfc0).strokeRoundedRect(x + 16, cy, w - 32, bh, 14);
    q.fillStyle(FACE[(r.name.length * 7 + i) % FACE.length]).fillCircle(x + 46, cy + ny, low ? 14 : 17).fillStyle(0xffffff).fillCircle(x + 46, cy + ny - 5, low ? 5 : 6).fillEllipse(x + 46, cy + ny + (low ? 7 : 9), low ? 17 : 20, low ? 9 : 12);
    card.add([q, fitIn(txt(s, x + 72, cy + ny, r.name, 18, '#5b726f').setOrigin(0, 0.5), w - 230, 26),
      txt(s, x + w - 34, cy + ny, '★'.repeat(r.star), 20, '#f0a830').setOrigin(1, 0.5), ]);
    card.add(fitIn(txt(s, x + 34, cy + ty, r.text, low ? 18 : 20, '#10201f', { wordWrap: { width: w - 70 }, lineSpacing: low ? 2 : 5 }), w - 68, bh - ty - 6));
    card.setAlpha(0).setX(30); c.add(card);
    s.tweens.add({ targets: card, alpha: 1, x: 0, delay: 350 + i * 260, duration: 300, ease: 'Quad.out' });
  });
  return c;
}
