// 날씨·계절 화면 효과 (M21). 창문 유리 안쪽에만 풍경·비·눈을 넣고, 방 전체에는 옅은 색만 씌운다
import { seasonOf, WEATHERS } from './systems/weather.js';
import { W, H } from './ui.js';

// 배경 그림 속 창문 유리 [왼, 위, 오른, 아래]. top은 3단계(위에서 보는 약국) 벽에 새로 다는 창문
const GLASS = { s1: [77, 204, 264, 338], s2a: [74, 207, 260, 340], s2b: [77, 205, 264, 338], top: [1030, 92, 1132, 194] };

function ensureTex(sc) {
  if (sc.textures.exists('fx_drop')) return;
  const mk = (k, w, h, f) => { const g = sc.make.graphics({ x: 0, y: 0, add: false }); f(g); g.generateTexture(k, w, h); g.destroy(); };
  mk('fx_drop', 3, 14, g => g.fillStyle(0xe6f2ff, 0.95).fillRect(0, 0, 2, 14));
  mk('fx_flake', 8, 8, g => g.fillStyle(0xffffff).fillCircle(4, 4, 3.4));
  mk('fx_petal', 12, 8, g => g.fillStyle(0xffb7cc).fillEllipse(6, 4, 11, 7));
  mk('fx_leaf', 12, 9, g => g.fillStyle(0xe0782a).fillEllipse(6, 4.5, 11, 7).fillStyle(0xb5531a).fillRect(1, 4, 10, 1));
  mk('fx_dust', 5, 5, g => g.fillStyle(0xe8c47a).fillCircle(2.5, 2.5, 2.2));
  // 우산 (손님 머리 위): 색은 tint로
  mk('fx_umb', 92, 62, g => {
    g.fillStyle(0x5b5f6a).fillRect(44, 4, 4, 56);
    g.fillStyle(0xffffff).slice(46, 42, 42, Math.PI, 0, false).fillPath();
    g.fillStyle(0xd9dde4); for (const x of [18, 46, 74]) g.fillEllipse(x, 42, 28, 10);
  });
}

// 날씨 아이콘 (카드·준비 모드 띠). 글꼴에 없는 기호 대신 도형으로 그린다. (x, y)가 가운데
export function weatherIcon(g, x, y, day, weather, k = 1) {
  const cloud = (c, dy = 0) => g.fillStyle(c).fillCircle(x - 9 * k, y + dy, 8 * k).fillCircle(x + 1 * k, y - 5 * k + dy, 10 * k).fillCircle(x + 11 * k, y + dy, 7 * k).fillRect(x - 9 * k, y + dy, 20 * k, 8 * k);
  if (weather === 'rain') { cloud(0x9fb4c8, -4 * k); for (const i of [-8, 1, 10]) g.fillStyle(0x5fb3f0).fillRect(x + i * k, y + 8 * k, 3 * k, 9 * k); return; }
  if (weather === 'snow') { cloud(0xc9d6e4, -4 * k); for (const i of [-8, 1, 10]) g.fillStyle(0xffffff).fillCircle(x + i * k, y + 12 * k, 3 * k); return; }
  if (weather === 'dust') { cloud(0xd9b36a, -3 * k); for (const i of [0, 1]) g.fillStyle(0xe8c47a).fillRect(x - 13 * k + i * 6 * k, y + (9 + i * 5) * k, 22 * k, 2.5 * k); return; }
  // 맑음: 해 + 계절 점 (벚꽃·새잎·단풍·눈결정)
  g.fillStyle(0xffc93a).fillCircle(x, y, 10 * k);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.fillStyle(0xffc93a).fillCircle(x + Math.cos(a) * 16 * k, y + Math.sin(a) * 16 * k, 2.4 * k); }
  const s = seasonOf(day).id;
  g.fillStyle({ spring: 0xff9ab8, summer: 0x58b368, autumn: 0xe0782a, winter: 0xbfe0f5 }[s]).fillCircle(x + 12 * k, y + 12 * k, 5 * k);
}
export const weatherName = (day, weather) => seasonOf(day).ko + ' · ' + WEATHERS[weather || 'sun'].ko;

// 창밖과 방의 색. room: 's1' | 's2a' | 's2b' | 'top'
export function weatherView(sc, day, weather, room) {
  const r = GLASS[room]; if (!r) return null;
  ensureTex(sc);
  const [l, t, R, b] = r, w = R - l, h = b - t, season = seasonOf(day), s = season.id;
  const depth = room === 'top' ? 0.5 : -0.9, g = sc.add.graphics().setDepth(depth), pic = 'win_' + (weather && weather !== 'sun' ? weather : s), art = sc.textures.exists(pic);
  let im = null;
  const framed = room === 'top' && sc.textures.exists('room_s3');   // 3단계 방 그림에는 창틀이 그려져 있다
  if (room === 'top' && !framed) g.fillStyle(0x9fb0c0).fillRoundedRect(l - 7, t - 7, w + 14, h + 14, 5);   // 그림에 창문이 없으니 창틀부터
  if (art) {   // 창밖 풍경 그림(art/win_*)을 유리 크기에 맞춰 가운데를 잘라 끼운다
    im = sc.add.image((l + R) / 2, (t + b) / 2, pic).setDepth(depth);
    const k = Math.max(w / im.width, h / im.height), cw = w / k, ch = h / k; im.setScale(k).setCrop((im.width - cw) / 2, (im.height - ch) / 2, cw, ch);
  } else {   // 그림이 없으면 원래 창문 그대로, 궂은 날만 하늘빛을 옅게
    if (room === 'top' && !framed) {
      g.fillGradientStyle(0xa9d8f7, 0xa9d8f7, 0xe6f5ff, 0xe6f5ff, 1).fillRect(l, t, w, h);
      g.fillStyle(0xd9e4ea).fillRect(l + 8, t + 52, 24, h - 52).fillRect(l + 66, t + 42, 28, h - 42).fillStyle(0xc7d6de).fillRect(l + 34, t + 64, 28, h - 64);
    }
    const sky = { rain: [0x6f8096, 0.4], snow: [0xdfe8f2, 0.4], dust: [0xd9b36a, 0.38] }[weather];
    if (sky) g.fillStyle(sky[0], sky[1]).fillRect(l, t, w, h);
  }
  // 떨어지는 것 (유리 안쪽만 보이게 자른다)
  const kind = weather === 'rain' ? 'drop' : weather === 'snow' ? 'flake' : weather === 'dust' ? 'dust' : { spring: 'petal', autumn: 'leaf' }[s];
  let em = null;
  if (kind) {
    const m = sc.make.graphics({ x: 0, y: 0, add: false }).fillStyle(0xffffff).fillRect(l, t, w, h);
    const fast = kind === 'drop', side = kind === 'dust';
    const zone = side ? new Phaser.Geom.Rectangle(l - 10, t, 6, h) : new Phaser.Geom.Rectangle(l - 20, t - 14, w + 40, 6);
    const life = side ? 3800 : fast ? 420 : 4200;
    em = sc.add.particles(0, 0, 'fx_' + kind, {
      emitZone: { type: 'random', source: zone }, lifespan: life, frequency: fast ? 26 : side ? 130 : kind === 'flake' ? 110 : 420,
      speedY: fast ? { min: 330, max: 400 } : side ? { min: -6, max: 6 } : { min: 30, max: 46 }, speedX: fast ? { min: -40, max: -30 } : side ? { min: 40, max: 70 } : { min: -10, max: 16 },
      rotate: fast ? 6 : side || kind === 'flake' ? 0 : { min: 0, max: 360 }, scale: kind === 'flake' ? { min: 0.5, max: 1 } : 1, alpha: fast ? 0.75 : 0.95, advance: life,
    }).setDepth(depth + 0.01);
    em.setMask(m.createGeometryMask());
    sc.events.once('shutdown', () => m.destroy());
  }
  // 창살은 맨 앞에 다시
  const bars = sc.add.graphics().setDepth(depth + 0.02), bw = room === 'top' ? 4 : 7, my = room === 'top' ? t + h / 2 : t + h * 0.505;
  bars.fillStyle(0xc9cfd3).fillRect(l + w / 2 - bw / 2 - (room === 'top' ? 0 : 1), t, bw, h).fillRect(l, my - bw / 2, w, bw);
  // 방 전체의 옅은 색 (사람과 말풍선보다 뒤)
  const tone = sc.add.graphics().setDepth(4.5);
  if (weather === 'rain') tone.fillStyle(0x1f2d44, 0.13).fillRect(0, 0, W, H);
  else if (weather === 'dust') tone.fillStyle(0xd9b36a, 0.09).fillRect(0, 0, W, H);
  else tone.fillStyle(season.tint, 0.07).fillRect(0, 0, W, H);
  return { g, im, em, bars, tone };
}

// 비·눈 오는 날 손님 우산
const UMB = [0xe0574f, 0x3f8fd8, 0xf2c94c, 0x58b368, 0x9a7bd0, 0x3a4a5a];
export function umbrella(sc, spr) {
  ensureTex(sc);
  return sc.add.image(spr.x, spr.y, 'fx_umb').setOrigin(0.5, 0.75).setTint(UMB[Math.floor(Math.random() * UMB.length)]).setDepth(spr.depth + 0.005);
}
