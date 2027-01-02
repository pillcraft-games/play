// 영업 화면의 손맛과 콤보 효과 (M25). 규칙은 바꾸지 않고 보이는 것만 다룬다.
// - 글자 그림(num_0~9, w_combo, w_perfect, w_good, focus_btn)은 받은 그림이 있으면 그것을, 없으면 코드로 만들어 같은 이름으로 쓴다
// - 폰이 버벅이지 않게 그림은 처음에 만들어 두고 돌려 쓴다 (글자를 그때그때 새로 만들지 않음)
import { W, H, FONT, txt, fitIn, won } from './ui.js';
import { t } from './i18n.js';
import { settings, sfx } from './audio.js';

export const fxLow = () => settings.fx === 0;
const TIERS = [[20, 0], [15, 0xffc928], [10, 0xb57bff], [5, 0x4fc0ff], [0, 0xffffff]];   // 20부터 무지개
const tierOf = n => TIERS.findIndex(([a]) => n >= a);
const RAIN = [0xff6b6b, 0xffd23f, 0x5fe08a, 0x5fb8ff, 0xc98bff];

// 두꺼운 테두리 글자 그림. 색은 흰색으로 두고 쓸 때 입힌다
function letter(sc, key, s, size) {
  if (sc.textures.exists(key)) return;
  const m = document.createElement('canvas').getContext('2d'), font = size + 'px ' + FONT; m.font = font;
  const pad = size * 0.2, w = Math.ceil(m.measureText(s).width + pad * 2), h = Math.ceil(size * 1.3);
  const tx = sc.textures.createCanvas(key, w, h), q = tx.getContext();
  q.font = font; q.textBaseline = 'middle'; q.lineJoin = 'round';
  const y = h * 0.53;
  q.strokeStyle = '#14234a'; q.lineWidth = size * 0.26; q.strokeText(s, pad, y);
  const g = q.createLinearGradient(0, h * 0.15, 0, h * 0.9); g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, '#ffffff'); g.addColorStop(1, '#c9d3e6');
  q.fillStyle = g; q.fillText(s, pad, y);
  tx.refresh();
}
function makeTex(sc) {
  for (let i = 0; i < 10; i++) letter(sc, 'num_' + i, '' + i, 110);
  letter(sc, 'w_combo', 'COMBO', 64); letter(sc, 'w_perfect', 'PERFECT', 84); letter(sc, 'w_good', 'GOOD', 84);
  const mk = (k, w, h, f) => { if (sc.textures.exists(k)) return; const g = sc.make.graphics({ add: false }); f(g); g.generateTexture(k, w, h); g.destroy(); };
  mk('fx_coin', 28, 28, g => g.fillStyle(0xb97a10).fillCircle(14, 14, 13).fillStyle(0xffd23f).fillCircle(14, 14, 11).fillStyle(0xffec9a).fillCircle(11, 10, 4));
  mk('fx_ring', 128, 128, g => g.lineStyle(9, 0xffffff).strokeCircle(64, 64, 56));
  mk('fx_puff', 20, 20, g => g.fillStyle(0xffffff, 0.8).fillCircle(10, 10, 9));
  mk('fx_px', 8, 8, g => g.fillStyle(0xffffff).fillRect(0, 0, 8, 8));
  if (!sc.textures.exists('fx_edge')) {   // 화면 가장자리만 물드는 그림 (작게 만들어 늘려 씀)
    const tx = sc.textures.createCanvas('fx_edge', 320, 180), q = tx.getContext(), g = q.createRadialGradient(160, 90, 70, 160, 90, 185);
    q.scale(1, 1); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.55, 'rgba(255,255,255,0.10)'); g.addColorStop(1, 'rgba(255,255,255,0.95)');
    q.fillStyle = g; q.fillRect(0, 0, 320, 180); tx.refresh();
  }
}

export class Juice {
  // at: 콤보 숫자 자리 {x, y, s}
  constructor(sc, at) {
    this.s = sc; this.at = at; this.n = 0; this.gap = 0; this.beat = 0; this.moving = false; this.walkK = 1;
    makeTex(sc);
    const add = sc.add;
    // 콤보: 숫자 두 칸(세 칸까지) + COMBO + 남은 시간 막대
    this.box = add.container(at.x, at.y).setDepth(44).setScale(at.s).setVisible(false);
    this.dig = [0, 1, 2].map(() => add.image(0, 0, 'num_0').setVisible(false));
    this.digBox = add.container(0, -14, this.dig);
    this.word = add.image(0, 46, 'w_combo'); this.word.setScale(34 / this.word.height);
    this.barBg = add.image(0, 72, 'fx_px').setDisplaySize(136, 12).setTint(0x14234a).setAlpha(0.85);
    this.bar = add.image(-65, 72, 'fx_px').setOrigin(0, 0.5).setDisplaySize(130, 7);
    this.pay = txt(sc, 0, 93, '', 21, '#fff3c4', { stroke: '#14234a', strokeThickness: 6 }).setOrigin(0.5);   // 이번 콤보로 더 받은 돈
    this.box.add([this.barBg, this.bar, this.word, this.digBox, this.pay]);
    // 돌려 쓰는 것들
    this.pool = { fx_coin: [], fx_ring: [], fx_puff: [], ghost: [] };
    this.burstEm = add.particles(0, 0, 'spark', { emitting: false, speed: { min: 90, max: 300 }, angle: { min: 0, max: 360 }, gravityY: 320, lifespan: { min: 350, max: 700 }, scale: { start: 1.5, end: 0 }, rotate: { min: 0, max: 360 }, tint: [0xffffff, 0xffe27a, 0xffb0d0, 0x9fe8ff] }).setDepth(790);
    this.edge = add.image(W / 2, H / 2, 'fx_edge').setDisplaySize(W, H).setDepth(43).setTint(0xff2a2a).setAlpha(0);
    this.gold = add.image(W / 2, H / 2, 'fx_edge').setDisplaySize(W, H).setDepth(43.5).setTint(0xffb400).setAlpha(0);
    this.wordFx = add.image(0, 0, 'w_perfect').setDepth(1210).setVisible(false);
  }

  take(kind, key, depth) {
    const im = this.pool[kind].find(o => !o.busy) || (() => { const o = this.s.add.image(0, 0, key); this.pool[kind].push(o); return o; })();
    this.s.tweens.killTweensOf(im); im.busy = true;
    return im.setTexture(key).setVisible(true).setAlpha(1).setScale(1).setAngle(0).setOrigin(0.5).clearTint().setDepth(depth);
  }
  free(im) { im.busy = false; im.setVisible(false); }

  burst(x, y, n = 12) { this.burstEm.explode(fxLow() ? Math.ceil(n / 3) : n, x, y); }
  ring(x, y, tint = 0xffffff, to = 1.6, depth = 780) {
    const im = this.take('fx_ring', 'fx_ring', depth).setPosition(x, y).setTint(tint).setScale(0.2);
    this.s.tweens.add({ targets: im, scale: to, alpha: 0, duration: 380, ease: 'Cubic.easeOut', onComplete: () => this.free(im) });
  }

  // 동전이 위쪽 돈 표시로 날아간다
  coins(x, y, n) {
    const m = this.s.hMoney, k = fxLow() ? 1 : Math.min(6, n);
    for (let i = 0; i < k; i++) {
      const im = this.take('fx_coin', 'fx_coin', 795).setPosition(x, y), mx = x + Phaser.Math.Between(-70, 70), my = y - Phaser.Math.Between(20, 80);
      this.s.tweens.add({ targets: im, x: mx, y: my, duration: 200, ease: 'Quad.easeOut', onComplete: () =>
        this.s.tweens.add({ targets: im, x: m.x + 30, y: 25, scale: 0.6, delay: i * 45, duration: 360, ease: 'Quad.easeIn', onComplete: () => { this.free(im); if (i === k - 1) this.pop(m, 1.18); } }) });
    }
  }
  pop(o, k = 1.2, back = 1) { if (!o?.active) return; this.s.tweens.killTweensOf(o); o.setScale(back * k); this.s.tweens.add({ targets: o, scale: back, duration: 200, ease: 'Back.easeOut' }); }

  // PERFECT / GOOD
  grade(kind, x = W / 2, y = 330) {
    const im = this.wordFx, good = kind === 'good';
    this.s.tweens.killTweensOf(im);
    const base = (good ? 66 : 92) / this.s.textures.getFrame(good ? 'w_good' : 'w_perfect').height;
    im.setTexture(good ? 'w_good' : 'w_perfect').setPosition(x, y).setVisible(true).setAlpha(1).setAngle(good ? 0 : -5).setScale(base * 2).setTint(good ? 0x8fe8b8 : 0xffd23f);
    this.s.tweens.add({ targets: im, scale: base, duration: 170, ease: 'Back.easeOut' });
    this.s.tweens.add({ targets: im, alpha: 0, y: y - 40, delay: 560, duration: 260, onComplete: () => im.setVisible(false) });
    sfx(good ? 'ok' : 'perfect');
    if (!good) { this.burst(x, y, 22); this.ring(x, y, 0xffd23f, 2.6, 1205); if (!fxLow()) this.s.cameras.main.shake(90, 0.003); }
  }

  /* ---------- 콤보 ---------- */
  // pay: 이번에 콤보 덕분에 더 받은 돈
  combo(n, pay = 0) {
    const up = n > this.n, was = tierOf(this.n), now = tierOf(n); this.n = n;
    if (n < 2) return;
    this.breaking = false; this.pay.setText(t('comboPay', { w: won(pay) }));
    const s = '' + Math.min(999, n), k = 92 / this.s.textures.getFrame('num_0').height;
    let w = 0; const ws = [...s].map(c => this.s.textures.getFrame('num_' + c).width * k * 0.86); ws.forEach(v => w += v);
    let x = -w / 2;
    this.dig.forEach((d, i) => { d.setVisible(i < s.length); if (i < s.length) { d.setTexture('num_' + s[i]).setScale(k).setPosition(x + ws[i] / 2, 0).setAngle(0).setAlpha(1); x += ws[i]; } });
    this.paint();
    this.s.tweens.killTweensOf([this.box, this.digBox]);
    this.box.setVisible(true).setAlpha(1).setPosition(this.at.x, this.at.y);
    if (up) {
      this.digBox.setScale(fxLow() ? 1.15 : 1.55).setAngle(n % 2 ? 7 : -7);
      this.s.tweens.add({ targets: this.digBox, scale: 1, angle: 0, duration: 240, ease: 'Back.easeOut' });
    }
    if (up && now < was && n >= 5) {   // 색이 바뀌는 순간
      const c = TIERS[now][1] || 0xffffff;
      this.ring(this.at.x, this.at.y, c, 2.6); this.burst(this.at.x, this.at.y, 26); sfx('tier');
      if (!fxLow()) this.s.cameras.main.flash(140, 255, 245, 210, true);
    }
  }
  paint() {
    const tier = TIERS[tierOf(this.n)], rain = tier[0] === 20, k = Math.floor(this.s.time.now / 130);
    this.dig.forEach((d, i) => { if (!d.visible) return; if (rain) d.setTint(RAIN[(k + i) % 5], RAIN[(k + i + 1) % 5], RAIN[(k + i) % 5], RAIN[(k + i + 1) % 5]); else d.setTint(tier[1]); });
    const c = rain ? RAIN[k % 5] : tier[1]; this.word.setTint(c); this.bar.setTint(c);
  }
  // 콤보가 끊김: 숫자가 흩어지며 사라짐
  breakCombo() {
    if (this.n < 2) { this.n = 0; return; }
    this.n = 0; this.breaking = true;
    this.dig.forEach((d, i) => d.visible && this.s.tweens.add({ targets: d, x: d.x + (i - 0.5) * 50, y: 60, angle: (i ? 1 : -1) * 50, alpha: 0, duration: 420, ease: 'Quad.easeIn', onComplete: () => d.setY(0) }));
    this.s.tweens.add({ targets: this.box, alpha: 0, delay: 120, duration: 320, onComplete: () => { if (this.breaking) this.box.setVisible(false); this.breaking = false; } });
  }

  /* ---------- 걸음 ---------- */
  walk(moving, dir) {
    const p = this.s.player, K = this.s.K;
    if (moving !== this.moving) {
      this.moving = moving; this.s.tweens.killTweensOf(this); this.walkK = moving ? 0.93 : 0.88;
      this.s.tweens.add({ targets: this, walkK: 1, duration: 190, ease: 'Back.easeOut' });
      if (!fxLow()) for (let i = 0; i < 2; i++) {
        const im = this.take('fx_puff', 'fx_puff', p.depth - 0.01).setPosition(p.x + (i ? 12 : -12), this.s.footY(p) - 4).setScale(0.5).setAlpha(0.7);
        this.s.tweens.add({ targets: im, x: im.x + (i ? 16 : -16), y: im.y - 12, scale: 1.1, alpha: 0, duration: 320, onComplete: () => this.free(im) });
      }
    }
    p.setScale(K * (2 - this.walkK), K * this.walkK);
    const lean = moving ? dir * (this.s.focus?.on ? 7 : 3) : 0; p.setAngle(p.angle + (lean - p.angle) * 0.3);
  }
  ghost() {
    const p = this.s.player, im = this.take('ghost', p.texture.key, p.depth - 0.02).setOrigin(p.originX, p.originY).setPosition(p.x, p.y).setScale(p.scaleX, p.scaleY).setAngle(p.angle).setTint(0xffc83a).setAlpha(0.5);
    this.s.tweens.add({ targets: im, alpha: 0, duration: 300, onComplete: () => this.free(im) });
  }

  /* ---------- 매 화면 ---------- */
  update(dt) {
    const s = this.s, now = s.time.now;
    if (this.n >= 2) {
      const f = Math.max(0, 1 - (s.elapsed - s.lastServe) / s.comboMs);
      this.bar.setDisplaySize(130 * f, 7);
      if (this.n >= 20) this.paint();
      this.box.setAngle(f < 0.25 && !fxLow() ? Math.sin(now / 40) * 2 : 0);
    }
    // 곧 떠날 손님: 말풍선이 떨리고 화면 가장자리가 붉어짐
    let hot = 0;
    for (const c of s.custs) {
      const b = c.bubble; if (!b?.active) continue;
      const u = c.state === 'wait' && c.d.patience < c.d.max * 0.25;
      if (u) hot++;
      if (u && !fxLow()) { b.x0 ??= b.x; b.x = b.x0 + Math.sin(now / 28 + c.d.id) * 2.6; } else if (b.x0 !== undefined) { b.x = b.x0; b.x0 = undefined; }
    }
    const want = hot && !s.ending && !s.tut ? Math.min(0.55, 0.2 + hot * 0.1) * (fxLow() ? 0.5 : 0.78 + 0.22 * Math.sin(now / 210)) : 0;
    this.edge.setAlpha(this.edge.alpha + (want - this.edge.alpha) * 0.12);
    this.beat -= dt; if (hot && this.beat <= 0 && !fxLow() && !s.overlay) { this.beat = 900; sfx('beat'); }
    const on = !!s.focus?.on;
    this.gold.setAlpha(this.gold.alpha + ((on ? (fxLow() ? 0.4 : 0.62 + 0.18 * Math.sin(now / 120)) : 0) - this.gold.alpha) * 0.18);
    if (on && this.moving && !fxLow() && (this.gap -= dt) <= 0) { this.gap = 70; this.ghost(); }
  }
}

/* ---------- 집중 버튼 ---------- */
// 아래 줄 오른쪽. 게이지가 차오르고, 가득 차면 커지며 빛난다. 조제 창이 열려 있어도 누를 수 있다
export class FocusButton {
  constructor(sc, use) {
    this.s = sc; this.key = null; this.big = sc.comboAt().s < 0.9 ? 0.92 : 1.14;   // 3단계는 바로 위에 조제대가 있어 작게
    const bw = this.w = 164, x = this.x = W - bw / 2 - 12, y = this.y = H - 25;
    const c = this.c = sc.add.container(x, y).setDepth(1015);
    this.g = sc.add.graphics();
    this.pic = sc.textures.exists('focus_btn') ? sc.add.image(0, 0, 'focus_btn').setVisible(false) : null;
    if (this.pic) this.pic.setScale(Math.min(188 / this.pic.width, 74 / this.pic.height));
    this.tx = fitIn(txt(sc, 0, 0, t('focusBtn'), 22, '#ffffff', { stroke: '#5a2a00', strokeThickness: 5 }).setOrigin(0.5), 116, 34);
    const z = sc.add.zone(0, -4, bw + 14, 62).setInteractive({ useHandCursor: true });
    z.on('pointerdown', (p, lx, ly, ev) => { ev.stopPropagation(); use(); });
    c.add([this.g, ...(this.pic ? [this.pic] : []), this.tx, z]);
  }
  update(f) {
    const w = this.w, k = Math.round(f.rate * (w - 8)), st = f.on ? 'on' : f.full ? 'full' : 'fill', key = st + k;
    if (key !== this.key) {
      this.key = key;
      const g = this.g.clear(), full = st !== 'fill';
      g.fillStyle(0x14312f).fillRoundedRect(-w / 2, -18, w, 36, 18).lineStyle(3, full ? 0xffffff : 0x5f8a86).strokeRoundedRect(-w / 2, -18, w, 36, 18);
      if (k > 26) g.fillStyle(full ? 0xff9a1f : 0xd8862a).fillRoundedRect(-w / 2 + 4, -14, k, 28, 14).fillStyle(0xffe08a, 0.55).fillRoundedRect(-w / 2 + 12, -11, Math.max(6, k - 16), 7, 3.5);
      const show = !!this.pic && st === 'full'; this.pic?.setVisible(show); g.setVisible(!show);
      this.tx.setPosition(show ? 11 : 0, show ? 8 : 0);   // 그림 속 버튼 면의 가운데
      this.tx.setAlpha(full ? 1 : 0.65);
    }
    const p = st === 'full' && !fxLow() ? 0.5 + 0.5 * Math.sin(this.s.time.now / 130) : 0;
    this.c.setScale(st === 'full' ? this.big + p * 0.06 : 1).setPosition(this.x - (st === 'full' ? (this.pic ? (this.big > 1 ? 24 : 4) : 0) : 0), this.y - (st === 'full' ? (this.pic ? (this.big > 1 ? 21 : 12) : 6) : 0));
  }
}
