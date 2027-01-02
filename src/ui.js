import { sfx } from './audio.js';
export const W = 1280, H = 720;
export const FONT = '"Jua","Noto Sans KR",sans-serif';
export const C = { house: 0x0e4f50, houseCss: '#0e4f50', ink: '#10201f', mute: '#5b726f', red: 0xe0312b, wall: 0xe4f1ec, floor: 0xcfe0db, wood: 0xb98a5a };

export function txt(s, x, y, str, size = 20, color = C.ink, extra = {}) {
  return s.add.text(x, y, str, { fontFamily: FONT, fontSize: size + 'px', color, ...extra }).setResolution(2);
}

export const won = n => (n < 0 ? '−₩' : '₩') + Math.abs(Math.round(n)).toLocaleString('ko-KR');

export function clock(elapsed, dayMs) {
  const m = Math.min(9 * 60, Math.floor((elapsed / dayMs) * 9 * 60));
  const h = 9 + Math.floor(m / 60), mm = Math.floor((m % 60) / 10) * 10;
  return String(h).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
}

// 화면 맨 윗줄 버튼은 손가락에 비해 얇아서 잘 안 눌린다 → 눌리는 자리만 화면 맨 위부터 아래 down까지 넓힌다(보이는 모양은 그대로).
// 누르는 순간의 자리로 따지므로 창 안에 든 버튼은 창이 어디 있든 맞는다. l·r은 옆으로 더 받아 줄 폭
export function roomy(z, { l = 3, r = 3, down = 76 } = {}) {
  z.input.topRow = true;
  z.input.hitAreaCallback = (a, x, y, o) => {
    if (Phaser.Geom.Rectangle.Contains(a, x, y)) return true;
    const m = o.getWorldTransformMatrix(), top = m.ty - o.displayOriginY * m.scaleY;
    if (m.ty > 60 || x < -l || x > o.width + r) return false;
    const gy = top + y * m.scaleY;
    return gy >= -40 && gy <= Math.max(down, top + o.height * m.scaleY + 6);
  };
  return z;
}

// 둥근 버튼: 컨테이너 반환
export function button(s, x, y, w, h, label, cb, o = {}) {
  const fill = o.fill ?? C.house, color = o.color ?? '#ffffff', size = o.size ?? 22;
  const c = s.add.container(x, y);
  const g = s.add.graphics();
  const paint = a => { g.clear(); g.fillStyle(fill, a).fillRoundedRect(-w / 2, -h / 2, w, h, 12); if (o.stroke) g.lineStyle(2, o.stroke).strokeRoundedRect(-w / 2, -h / 2, w, h, 12); };
  paint(1);
  const tx = txt(s, 0, 0, label, size, color, { align: 'center', wordWrap: { width: w - 16 } }).setOrigin(0.5);
  fitIn(tx, w - 12, h - 4);
  const z = roomy(s.add.zone(0, 0, w, h).setInteractive({ useHandCursor: true }), o.room);
  z.on('pointerover', () => paint(0.85)).on('pointerout', () => paint(1));
  z.on('pointerdown', (p, lx, ly, ev) => { ev?.stopPropagation?.(); if (!o.silent) sfx('click'); cb(); });
  c.add([g, tx, z]);
  c.label = tx; c.zone = z;
  return c;
}

// 글자가 상자보다 크면 줄여서 맞춘다 (영어처럼 긴 말에 대비). 글자를 바꿀 때도 다시 맞춘다
export function fitIn(t, mw, mh) {
  const fit = () => { t.setScale(1); const k = Math.min(1, mw / Math.max(1, t.width), mh / Math.max(1, t.height)); if (k < 1) t.setScale(k); };
  fit(); const set = t.setText.bind(t); t.setText = v => { set(v); fit(); return t; };
  return t;
}

export function darker(col, pct = 20) {
  return Phaser.Display.Color.IntegerToColor(col).darken(pct).color;
}

// 움직이지 않는 도형(바닥 타일·진열대 등)은 한 번 그림으로 구워 둔다.
// Phaser 도형은 매 화면 모양을 다시 계산하므로, 수천 개가 모인 3단계 실내는 그것만으로 느려진다.
// 큰 화면에서도 선명하게 두 배 크기로 굽고, 같은 깊이·같은 순서 자리에 그림을 넣는다
let baked = 0;
export function bake(s, g, R = 2) {
  if (window.PT_NOBAKE) return g;   // 시험용: 그림판으로 바꾸지 않은 원래 도형과 비교할 때
  const key = '__bake' + (++baked);
  const dt = s.textures.addDynamicTexture(key, W * R, H * R);
  if (!dt) return g;
  g.setScale(R); dt.draw(g); g.setScale(1);
  const im = s.add.image(0, 0, key).setOrigin(0).setScale(1 / R).setDepth(g.depth);
  const list = s.children.list; list.splice(list.indexOf(im), 1); list.splice(list.indexOf(g), 0, im);
  g.destroy();
  im.once('destroy', () => s.textures.exists(key) && s.textures.remove(key));
  return im;
}
