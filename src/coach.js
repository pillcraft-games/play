// 화면 한 곳을 비추고 짧게 알려 주는 안내창 (M26). 준비 화면 둘러보기와 '처음 나온 기능' 안내가 같이 쓴다
import { W, H, C, txt, button } from './ui.js';

// hole {x,y,w,h}: 비출 자리. open이면 그 자리만 누를 수 있고, 나머지는 막힌다
// face: 말하는 사람 얼굴 그림, step: '2 / 6' 같은 글, next: 다음 버튼 글(없으면 버튼 없음), skip: 건너뛰기 글
export function spotCard(s, { hole, title, body, face, step, next, onNext, skip, onSkip, open = false, depth = 90 }) {
  const c = s.add.container(0, 0).setDepth(depth);
  const x = Math.max(2, hole.x), y = Math.max(2, hole.y), r = Math.min(W - 2, hole.x + hole.w), b = Math.min(H - 2, hole.y + hole.h), w = r - x, h = b - y;
  // 어두운 바탕 네 조각 (가운데 구멍)
  const stop = (p, lx, ly, ev) => ev?.stopPropagation?.();
  for (const [dx, dy, dw, dh] of [[0, 0, W, y], [0, b, W, H - b], [0, y, x, h], [r, y, W - r, h]]) {
    if (dw <= 0 || dh <= 0) continue;
    c.add(s.add.rectangle(dx, dy, dw, dh, 0x001a1a, 0.62).setOrigin(0).setInteractive().on('pointerdown', stop));
  }
  if (!open) c.add(s.add.zone(x, y, w, h).setOrigin(0).setInteractive().on('pointerdown', stop));
  const ring = s.add.graphics(); ring.lineStyle(6, 0xffd27a).strokeRoundedRect(x, y, w, h, 14); c.add(ring);
  // 설명 상자: 구멍이 아래쪽이면 위에, 위쪽이면 아래에
  const pw = 760, left = face ? 118 : 28, cx = Math.max(pw / 2 + 14, Math.min(W - pw / 2 - 14, x + w / 2));
  const bt = txt(s, cx - pw / 2 + left, 0, body, 22, '#ffffff', { wordWrap: { width: pw - left - 28 }, lineSpacing: 6 });
  const foot = next || skip ? 62 : 20, ph = Math.max(face ? 132 : 90, 52 + bt.height + foot);
  const above = y + h / 2 > H / 2, py = above ? Math.max(8, y - 34 - ph) : Math.min(H - ph - 8, b + 34);
  bt.setY(py + 46);
  const g = s.add.graphics();
  g.fillStyle(0x0b2f30, 0.98).fillRoundedRect(cx - pw / 2, py, pw, ph, 18).lineStyle(3, 0xffd27a).strokeRoundedRect(cx - pw / 2, py, pw, ph, 18);
  c.add([g, bt, txt(s, cx - pw / 2 + left, py + 26, title, 22, '#ffd27a').setOrigin(0, 0.5)]);
  if (face && s.textures.exists(face)) { const f = s.add.image(cx - pw / 2 + 60, py + ph - 3, face).setOrigin(0.5, 1).setScale(0.3); f.setCrop(0, 0, 360, Math.min(360, (ph - 8) / 0.3)); c.add(f); }
  if (step) c.add(txt(s, cx + pw / 2 - 20, py + 26, step, 18, '#9fc9c3').setOrigin(1, 0.5));
  if (next) c.add(c.nextBtn = button(s, cx + pw / 2 - 112, py + ph - 34, 190, 46, next, () => onNext?.(), { fill: C.red, size: 21 }));
  if (skip) c.add(button(s, cx + pw / 2 - (next ? 296 : 100), py + ph - 34, 160, 42, skip, () => onSkip?.(), { fill: 0x3f5f5c, size: 18 }));
  // 화살표: 상자에서 구멍 쪽으로
  const ax = Math.max(cx - pw / 2 + 40, Math.min(cx + pw / 2 - 40, x + w / 2)), tri = s.add.graphics({ x: ax, y: above ? y - 6 : b + 6 });
  tri.fillStyle(0xffd27a); if (above) tri.fillTriangle(-16, -26, 16, -26, 0, 0); else tri.fillTriangle(-16, 26, 16, 26, 0, 0);
  c.add(tri);
  // 영업을 멈춘 동안에는 트윈이 서므로 장면 갱신 때 직접 깜빡인다
  const y0 = tri.y, beat = () => { const k = 0.5 + 0.5 * Math.sin(performance.now() / 190); ring.setAlpha(0.45 + 0.55 * k); tri.y = y0 + (above ? -8 : 8) * k; };
  s.events.on('update', beat); c.once('destroy', () => s.events.off('update', beat));
  return c;
}
