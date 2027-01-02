// 상점 물건이 영업 화면에서 살아 보이게 (M27): 광고판, 대기실 TV. 진열대 조명은 빛을 넣어 봤다가 사장님 의견으로 예전 모습으로 되돌렸다
// 그림은 처음에 한 번 만들어 돌려 쓰고, 움직임은 투명도·위치만 바꾼다. 설정 '화면 효과: 약하게'면 깜빡임 없이 켜져만 있다
import { fxLow } from './juice.js';

const ADD = Phaser.BlendModes.ADD;
function canvas(sc, key, w, h, f) {
  if (sc.textures.exists(key)) return;
  const tx = sc.textures.createCanvas(key, w, h); f(tx.getContext(), w, h); tx.refresh();
}
function makeTex(sc) {
  canvas(sc, 'sf_glow', 128, 128, (q, w) => { const g = q.createRadialGradient(w / 2, w / 2, 2, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(255,240,190,1)'); g.addColorStop(0.25, 'rgba(255,214,130,.55)'); g.addColorStop(1, 'rgba(255,190,90,0)'); q.fillStyle = g; q.fillRect(0, 0, w, w); });
  canvas(sc, 'sf_sheen', 64, 128, (q, w, h) => { const g = q.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(0, 0, w, h); });
}
const breathe = (sc, o, lo, ms, delay = 0) => { if (!fxLow()) sc.tweens.add({ targets: o, alpha: lo, duration: ms, delay, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }); };

// 광고판: 은은한 후광, 테두리 전구가 번갈아 켜지고, 몇 초마다 빛이 스친다
export function adSign(sc, x, y, w, depth = 1) {
  if (!sc.textures.exists('prop_sign')) return;
  makeTex(sc);
  const h = w * 0.49, low = fxLow();
  const glow = sc.add.image(x, y, 'sf_glow').setDisplaySize(w * 1.7, h * 2.5).setDepth(depth - 0.02).setAlpha(0.75);
  breathe(sc, glow, 0.4, 1200);
  sc.add.image(x, y, 'prop_sign').setDisplaySize(w, h).setDepth(depth);
  const pts = [], nx = 9, ny = 3, ix = w / 2 - w * 0.045, iy = h / 2 - h * 0.09;
  for (let i = 0; i < nx; i++) { const px = -ix * 0.9 + (2 * ix * 0.9) * i / (nx - 1); pts.push([px, -iy]); }
  for (let i = 0; i < ny; i++) pts.push([ix, -iy * 0.55 + iy * 1.1 * i / (ny - 1)]);
  for (let i = nx - 1; i >= 0; i--) { const px = -ix * 0.9 + (2 * ix * 0.9) * i / (nx - 1); pts.push([px, iy]); }
  for (let i = ny - 1; i >= 0; i--) pts.push([-ix, -iy * 0.55 + iy * 1.1 * i / (ny - 1)]);
  const set = [0, 1].map(k => pts.filter((_, i) => i % 2 === k).map(([dx, dy]) => sc.add.image(x + dx, y + dy, 'sf_glow').setDisplaySize(w * 0.13, w * 0.13).setBlendMode(ADD).setDepth(depth + 0.01)));
  if (low) return;
  let on = 0; const flip = () => { on ^= 1; set.forEach((s, k) => s.forEach(o => o.setAlpha(k === on ? 1 : 0.12))); };
  flip(); sc.time.addEvent({ delay: 520, loop: true, callback: flip });
  const bw = w * 0.2, l = x - w / 2 + 4, s = sc.add.image(l, y - h / 2 + 4, 'sf_sheen').setOrigin(0).setDisplaySize(bw, h - 8).setBlendMode(ADD).setDepth(depth + 0.02).setAlpha(0);
  sc.time.addEvent({ delay: 3600, loop: true, callback: () => { s.x = l; sc.tweens.add({ targets: s, x: x + w / 2 - 4 - bw, duration: 700, ease: 'Sine.easeInOut' }); sc.tweens.add({ targets: s, alpha: 0.6, duration: 280, yoyo: true, hold: 120 }); } });
}

/* ---------- 대기실 TV: 얇은 벽걸이 TV에 방송 네 가지가 돌아가며 나온다 ---------- */
const TW = 256, TH = 144, CH_SEC = 7;
const rr = (q, x, y, w, h, r) => { q.beginPath(); q.roundRect ? q.roundRect(x, y, w, h, r) : q.rect(x, y, w, h); };
// 그림 가운데를 잘라 칸에 채운다. sx: 옆으로 흐르는 정도 0~1
function cover(q, im, x, y, w, h, sx = 0.5, zoom = 1.25) { const k = Math.max(w / im.width, h / im.height) * zoom, cw = w / k, ch = h / k; q.drawImage(im, (im.width - cw) * sx, (im.height - ch) * 0.5, cw, ch, x, y, w, h); }
// 전신 그림에서 머리와 어깨만 크게
function bust(q, im, cx, by, h) { const ch = im.height * 0.46, k = h / ch; q.drawImage(im, 0, 0, im.width, ch, cx - im.width * k / 2, by - h, im.width * k, h); }
const heart = (q, x, y, s, c) => { q.fillStyle = c; q.beginPath(); q.moveTo(x, y + s * 0.35); q.bezierCurveTo(x - s, y - s * 0.4, x - s * 0.45, y - s, x, y - s * 0.4); q.bezierCurveTo(x + s * 0.45, y - s, x + s, y - s * 0.4, x, y + s * 0.35); q.fill(); };
const cloud = (q, x, y, s) => { q.beginPath(); q.arc(x - s * 0.6, y, s * 0.45, 0, 7); q.arc(x, y - s * 0.3, s * 0.6, 0, 7); q.arc(x + s * 0.65, y, s * 0.45, 0, 7); q.fill(); q.fillRect(x - s * 0.6, y - 2, s * 1.25, s * 0.45 + 2); };
const sky = (q, a, b) => { const g = q.createLinearGradient(0, 0, 0, TH); g.addColorStop(0, a); g.addColorStop(1, b); q.fillStyle = g; q.fillRect(0, 0, TW, TH); };
const CHANNELS = [
  // 날씨 뉴스: 오늘 날씨와 진행자, 아래 자막 띠
  (q, t, im, o) => {
    sky(q, '#2f7fd0', '#8fd0f4');
    if (o.weather === 'sun') { q.save(); q.translate(62, 54); q.rotate(t * 0.5); q.fillStyle = '#ffd23f'; for (let i = 0; i < 10; i++) { q.rotate(Math.PI / 5); q.fillRect(-4, -44, 8, 14); } q.beginPath(); q.arc(0, 0, 25, 0, 7); q.fill(); q.fillStyle = '#ffe98a'; q.beginPath(); q.arc(-6, -6, 12, 0, 7); q.fill(); q.restore(); }
    q.fillStyle = '#ffffff'; cloud(q, 104 + Math.sin(t) * 8, 74, 26);
    if (o.weather !== 'sun') { cloud(q, 58 + Math.sin(t * 0.8) * 6, 52, 32); for (let i = 0; i < 8; i++) { const y = 74 + (t * 50 + i * 23) % 34; q.fillStyle = o.weather === 'dust' ? '#d9a860' : o.weather === 'snow' ? '#ffffff' : '#1f5fa8'; o.weather === 'rain' ? q.fillRect(28 + i * 13, y, 3, 10) : (q.beginPath(), q.arc(28 + i * 13, y, 3.4, 0, 7), q.fill()); } }
    if (im[0]) bust(q, im[0], 196, 118 + Math.sin(t * 3) * 1.5, 104);
    q.fillStyle = '#e0312b'; q.fillRect(0, 116, TW, 28); q.fillStyle = '#ffffff'; q.fillRect(0, 116, 54, 28); q.fillStyle = '#e0312b'; q.beginPath(); q.arc(27, 130, 6 + (Math.sin(t * 4) > 0 ? 1.5 : 0), 0, 7); q.fill();
    q.fillStyle = 'rgba(255,255,255,.85)'; q.save(); q.beginPath(); q.rect(58, 116, TW, 28); q.clip(); for (let i = 0; i < 9; i++) { const x = 58 + ((i * 46 - t * 34) % 414 + 414) % 414 - 40; q.fillRect(x, 127, 34 - (i % 3) * 8, 6); } q.restore();
  },
  // 여행 방송: 풍경이 천천히 흐른다
  (q, t, im) => {
    if (im[2]) cover(q, im[2], 0, 0, TW, TH, 0.5 + Math.sin(t * 0.45) * 0.45, 1.45); else sky(q, '#7fd0f0', '#bfeec0');
    q.fillStyle = 'rgba(14,79,80,.82)'; rr(q, 12, 104, 96, 26, 13); q.fill(); q.fillStyle = '#ffd27a'; q.beginPath(); q.moveTo(30, 126); q.arc(30, 114, 7, 2.6, 6.8); q.closePath(); q.fill(); q.fillStyle = '#ffffff'; q.fillRect(46, 114, 48, 6);
  },
  // 건강 체조: 알약 친구들이 박자에 맞춰 체조
  (q, t) => {
    sky(q, '#ffe3ec', '#ffc9da'); q.fillStyle = '#f6a5bf'; q.fillRect(0, 112, TW, 32); q.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 6; i++) { q.beginPath(); q.arc(20 + i * 46, 24 + (i % 2) * 18, 7, 0, 7); q.fill(); }
    [['#e0507e', 58], ['#2f9f94', 128], ['#e0982a', 198]].forEach(([c, x], i) => {
      const b = Math.abs(Math.sin(t * 3.2 + i * 0.25)), up = Math.sin(t * 1.6) > 0 ? 1 : -1;
      q.fillStyle = 'rgba(120,30,60,.18)'; q.beginPath(); q.ellipse(x, 124, 24 - b * 5, 5, 0, 0, 7); q.fill();
      q.save(); q.translate(x, 86 - b * 14); q.rotate(up * 0.16);
      q.strokeStyle = '#4a2a38'; q.lineWidth = 5; q.lineCap = 'round'; for (const s of [-1, 1]) { q.beginPath(); q.moveTo(s * 18, 0); q.lineTo(s * 33, s === up ? -20 : 10); q.stroke(); q.beginPath(); q.moveTo(s * 8, 28); q.lineTo(s * 10, 40); q.stroke(); }
      rr(q, -20, -32, 40, 64, 20); q.fillStyle = '#fff8ec'; q.fill(); q.save(); q.clip(); q.fillStyle = c; q.fillRect(-20, 4, 40, 32); q.restore(); q.lineWidth = 3; rr(q, -20, -32, 40, 64, 20); q.stroke();
      q.fillStyle = '#4a2a38'; q.beginPath(); q.arc(-7, -10, 2.8, 0, 7); q.arc(7, -10, 2.8, 0, 7); q.fill(); q.lineWidth = 2.4; q.beginPath(); q.arc(0, -7, 5, 0.3, 2.84); q.stroke(); q.restore();
    });
  },
  // 저녁 드라마: 두 사람이 마주 보고 하트가 커진다
  (q, t, im) => {
    sky(q, '#5a3f8a', '#f0a07a'); q.fillStyle = '#ffd9a0'; q.beginPath(); q.arc(128, 104, 34, 0, 7); q.fill(); q.fillStyle = 'rgba(60,30,80,.5)'; q.fillRect(0, 112, TW, 32);
    if (im[1]) bust(q, im[1], 66 + Math.min(10, (t % CH_SEC) * 2), 144, 116);
    if (im[3]) { q.save(); q.translate(TW, 0); q.scale(-1, 1); bust(q, im[3], 66 + Math.min(10, (t % CH_SEC) * 2), 144, 116); q.restore(); }
    heart(q, 128, 48, 15 + Math.sin(t * 4) * 3, '#ff5f8a'); q.fillStyle = '#120c1a'; q.fillRect(0, 0, TW, 11); q.fillRect(0, 133, TW, 11);
  },
];
// x, y: TV 가운데, w: 폭 (테두리 포함)
export function wallTv(sc, x, y, w, depth = 0.7, weather = 'sun', stand = 0) {
  makeTex(sc);
  const h = w * 0.6, l = x - w / 2, tp = y - h / 2, b = Math.max(3, w * 0.034), g = sc.add.graphics().setDepth(depth);
  const halo = sc.add.image(x, y, 'sf_glow').setTint(0x9fd8ff).setDisplaySize(w * 1.55, h * 1.9).setDepth(depth - 0.01).setAlpha(0.5);
  breathe(sc, halo, 0.3, 1300);
  if (stand) g.fillStyle(0x3a4a5a, 0.18).fillEllipse(x, tp + h + stand + 2, w * 0.62, 13).fillStyle(0x151c22).fillRoundedRect(x - 5, tp + h - 2, 10, stand, 2).fillRoundedRect(x - w * 0.24, tp + h + stand - 6, w * 0.48, 8, 4).fillStyle(0x5a6a78).fillRect(x - 3, tp + h, 2, stand - 8).fillRoundedRect(x - w * 0.24 + 3, tp + h + stand - 5, w * 0.48 - 6, 2, 1);   // 바닥에 세우는 다리
  else g.fillStyle(0x3a4a5a, 0.2).fillRoundedRect(l + 3, tp + 5, w, h, 6);                                   // 벽 그림자
  g.fillStyle(0x151c22).fillRoundedRect(l - 1.5, tp - 1.5, w + 3, h + 3, 7).fillStyle(0x36424e).fillRoundedRect(l, tp, w, h, 6).fillStyle(0x5a6a78).fillRoundedRect(l + 2, tp + 1, w - 4, 2, 1).fillStyle(0x11181e).fillRoundedRect(l + b - 1, tp + b - 1, w - b * 2 + 2, h - b * 2 - 1, 3);
  g.fillStyle(0xff5a4a).fillCircle(l + w - b * 2, tp + h - b * 0.75, 1.4);
  const key = 'sf_tv', tx = sc.textures.exists(key) ? sc.textures.get(key) : sc.textures.createCanvas(key, TW, TH), q = tx.getContext();
  sc.add.image(x, tp + b + (h - b * 2 - 3) / 2, key).setDisplaySize(w - b * 2, h - b * 2 - 3).setDepth(depth + 0.01);
  const src = k => (sc.textures.exists(k) ? sc.textures.get(k).getSourceImage() : null);
  const im = [src('cust6'), src('cust1'), src(weather === 'snow' ? 'win_summer' : 'win_autumn') || src('win_spring'), src('cust3')];
  let t = Math.random() * CH_SEC * 4;
  const draw = () => {
    const ch = Math.floor(t / CH_SEC) % CHANNELS.length, into = t % CH_SEC;
    q.save(); q.clearRect(0, 0, TW, TH); try { CHANNELS[ch](q, t, im, { weather }); } catch (e) {} q.restore();
    if (into < 0.45) { q.fillStyle = `rgba(255,255,255,${0.85 - into * 1.9})`; q.fillRect(0, 0, TW, TH); }        // 채널이 바뀌는 순간
    const s = q.createLinearGradient(0, 0, TW * 0.7, TH); s.addColorStop(0, 'rgba(255,255,255,.26)'); s.addColorStop(0.42, 'rgba(255,255,255,.05)'); s.addColorStop(0.43, 'rgba(255,255,255,0)'); q.fillStyle = s; q.fillRect(0, 0, TW, TH);   // 화면 유리 광택
    tx.refresh();
  };
  draw();
  const dt = fxLow() ? 500 : 160;
  sc.time.addEvent({ delay: dt, loop: true, callback: () => { t += dt / 1000; draw(); } });
  sc.tvAt = ch => { t = ch * CH_SEC + 2; draw(); };   // 시험용
}
