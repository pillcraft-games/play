// 3단계(메디컬빌딩)부터 쓰는 영업 화면: 위에서 내려다보며 상하좌우로 움직인다
// 손님·재고·조제·투약 규칙은 Play 그대로 쓰고, 여기서는 배경·이동·고용 약사·층별 안내판·가루약만 다룬다
import { Play } from './Play.js';
import { CORNERS, OTC, SYRUPS, EXTS, PILLS, CLINICS, FLOORS, find } from '../../data/items.js';
import { B } from '../../data/balance.js';
import { openItems } from '../../data/stages.js';
import { COUNTER, ISLANDS, FLOOR, SOLID } from '../../data/layout3.js';
import { mapOf } from '../../data/endless.js';
import { findPath, walkable, nearestFree } from '../systems/grid.js';
import { EFFECT } from '../../data/shop.js';
import { PHARM, STAFF_TALK } from '../../data/staff.js';
import { HEROINES, STAFF_LOVE } from '../../data/love.js';
import { pharmWorks, canDo, levelOf, clampSkill, lerpSkill } from '../systems/staff.js';
import { pharmHero, receiveGift } from '../systems/love.js';
import { t } from '../i18n.js';
import { W, H, C, txt, darker, fitIn, bake } from '../ui.js';
import { sfx } from '../audio.js';
import { fxLow } from '../juice.js';
import { adSign, wallTv } from '../shopfx.js';

// 3단계 방과 가구 그림 (tools/art/fit.mjs가 만든 것)
const FUR = ['room_s3', 's3_chair', 's3_shelf', 's3_island', 's3_counter', 's3_hand', 's3_atc', 's3_syrup', 's3_ext', 's3_powder'];

export class PlayTop extends Play {
  constructor() { super('PlayTop'); }

  create(data = {}) {
    this.ph = null; this.rush = [];
    super.create(data);
    // 진료 종료가 임박하는 과를 아침에 정해 둠 (같은 날 서로 다른 과)
    const w = this.mods.clinics || {}, pool = FLOORS.map(f => f[0]).filter(id => (w[id] ?? 1) > 0).sort(() => Math.random() - 0.5);
    this.rush = this.fevers.map((_, i) => pool[i % pool.length]);
    if (pharmWorks(this.G)) this.makePharm();
  }

  /* ---------- 위치와 이동 ---------- */
  get K() { return 0.74; }
  tagY(spr) { return spr.y - 30; }
  footY(spr) { return spr.fy ?? spr.y; }
  settle(spr, lift = 0) { spr.y = spr.fy - lift * this.K; spr.setDepth(5 + spr.fy / 1000); }
  placeActor(spr, at) { spr.fy = at.y; spr.setPosition(at.x, at.y).setScale(this.K); this.settle(spr); return spr; }
  makePlayer() { return this.placeActor(this.add.image(0, 0, 'pharm').setOrigin(0.5, 1), { x: COUNTER.x + 40, y: COUNTER.y + 40 }); }
  doorPt() { return this.L.door; }
  payPt() { return COUNTER.pay; }
  exitPt() { return { x: -40, y: this.L.door.y }; }
  counterPt() { return { x: COUNTER.x, y: COUNTER.y }; }
  stationPt(s) { return { x: s.x, y: s.y }; }
  staffHomePt() { return this.L.staffHome; }
  basketPt() { return { x: COUNTER.bx, y: COUNTER.by + 58 }; }
  atcTop(s) { return s.by - 66; }
  stationRect(s) { return { x: s.bx - s.w / 2 - 8, y: s.by - s.h / 2 - 8, w: s.w + 16, h: s.h + 16 }; }
  coachRect(kind, o) { return kind === 'board' ? { x: 8, y: 164, w: 234, h: 148 } : super.coachRect(kind, o); }
  comboAt() { return { x: 1186, y: 366, s: 0.8 }; }

  // 손님은 곧장, 직원과 약사(walker)는 가구를 돌아서
  stepTo(spr, to, sp) {
    let path = [to];
    if (spr.walker) {
      const key = to.x + ',' + to.y;
      if (spr.goalKey !== key) { spr.goalKey = key; spr.path = findPath(FLOOR, SOLID, { x: spr.x, y: spr.fy }, to) || [to]; }
      path = spr.path;
    }
    return this.follow(spr, path, sp);
  }
  follow(spr, path, sp) {
    let left = sp;
    while (path.length && left > 0) {
      const p = path[0], dx = p.x - spr.x, dy = p.y - spr.fy, d = Math.hypot(dx, dy);
      if (d <= left) { spr.x = p.x; spr.fy = p.y; left -= d; path.shift(); }
      else { spr.x += dx / d * left; spr.fy += dy / d * left; left = 0; }
    }
    return !path.length;
  }

  floorClick(p) { this.goTo({ x: p.x, y: p.y }, null); }
  goTo(to, cb) {
    if (this.paused || this.overlay) return;
    const path = findPath(FLOOR, SOLID, { x: this.player.x, y: this.player.fy }, to);
    if (path) this.target = { path, cb };
  }

  updPlayer(dt) {
    if (this.overlay) { this.fx.walk(false, 0); return; }
    const px0 = this.player.x;
    const k = this.keys, pl = this.player;
    const dx = (k.D.isDown || k.RIGHT.isDown ? 1 : 0) - (k.A.isDown || k.LEFT.isDown ? 1 : 0);
    const dy = (k.S.isDown || k.DOWN.isDown ? 1 : 0) - (k.W.isDown || k.UP.isDown ? 1 : 0);
    const sp = B.walk.top * this.walkMul() * dt / 1000;
    let moving = false;
    if (dx || dy) {
      this.target = null;
      const m = Math.hypot(dx, dy), mx = dx / m * sp, my = dy / m * sp;
      // 벽에 닿으면 미끄러지듯 한 방향으로만
      const ok = (x, y) => walkable(FLOOR, SOLID, x, y);
      if (!ok(pl.x, pl.fy)) { const q = nearestFree(FLOOR, SOLID, { x: pl.x, y: pl.fy }); if (q) { pl.x = q.x; pl.fy = q.y; } }
      if (mx && ok(pl.x + mx, pl.fy)) { pl.x += mx; moving = true; }
      if (my && ok(pl.x, pl.fy + my)) { pl.fy += my; moving = true; }
    } else if (this.target) {
      moving = true;
      if (this.follow(pl, this.target.path, sp)) { const cb = this.target.cb; this.target = null; cb && cb(); }
    }
    this.walkT = moving ? this.walkT + dt / 1000 : 0;
    this.settle(pl, Math.abs(Math.sin(this.walkT * 12)) * 6);
    this.fx.walk(moving, Math.sign(pl.x - px0));
  }

  interactNear() {
    let best = null, bd = 66;
    for (const s of this.L.stations) { const d = Math.hypot(s.x - this.player.x, s.y - this.player.fy); if (d < bd) { bd = d; best = s; } }
    if (best) this.useStation(best);
  }

  /* ---------- 배경 ---------- */
  // 방 그림(room_s3)과 가구 그림(s3_*)이 모두 있으면 그림으로, 하나라도 없으면 아래 도형으로 그린다
  drawRoom() {
    this.pic = FUR.every(k => this.textures.exists(k));
    this.shopProps();
    if (this.pic) return this.drawRoomPic();
    const g = this.add.graphics().setDepth(0), o = this.own;
    g.fillStyle(0xe9edf6).fillRect(0, 0, W, 216);
    g.fillStyle(0xd3dbea).fillRect(0, 204, W, 12);
    // 바닥: 대기실 / 안쪽
    g.fillStyle(0xf1e6d3).fillRect(0, 216, 398, H - 216);
    g.fillStyle(0xdde9ea).fillRect(398, 216, W - 398, H - 216);
    for (let y = 216, r = 0; y < H; y += 38, r++) for (let x = r % 2 ? 38 : 0; x < W; x += 76) g.fillStyle(0xffffff, x < 398 ? 0.28 : 0.35).fillRect(x, y, 38, 38);
    g.fillStyle(0xb9c6d6).fillRect(394, 216, 6, 154);
    // 문
    g.fillStyle(0xbfe0ea).fillRect(0, 556, 12, 84); g.lineStyle(3, 0x8aa6b4).strokeRect(-2, 556, 14, 84);
    g.fillStyle(0x9a8a6a, 0.55).fillRoundedRect(14, 574, 54, 50, 6);
    // 의자 12개
    for (const s of this.L.spots) {
      g.fillStyle(0x000000, 0.1).fillEllipse(s.x, s.y + 2, 56, 16);
      g.fillStyle(0x3a6a9a).fillRoundedRect(s.x - 25, s.y - 36, 50, 14, 6);
      g.fillStyle(0x5a8fc0).fillRoundedRect(s.x - 25, s.y - 24, 50, 24, 7);
      if (o.chair) g.fillStyle(0xf2a65a).fillRoundedRect(s.x - 19, s.y - 21, 38, 17, 6);
    }
    // 간판
    g.fillStyle(0x6a4fb0).fillRoundedRect(560, 168, 440, 40, 10);
    g.fillStyle(0xffffff, 0.2).fillRoundedRect(560, 168, 440, 8, 4);
    txt(this, 780, 189, this.shopName(), 26, '#ffffff').setOrigin(0.5).setDepth(1);
    // 통로 진열대
    for (const s of ISLANDS) {
      const x = s.x - s.w / 2, y = s.y - s.h / 2;
      g.fillStyle(0x000000, 0.12).fillRoundedRect(x + 3, y + 6, s.w, s.h, 10);
      g.fillStyle(0xb98a5a).fillRoundedRect(x, y, s.w, s.h, 10).fillStyle(0xf7f1e6).fillRoundedRect(x + 5, y + 4, s.w - 10, s.h - 14, 7);
      for (let i = 0; i < 9; i++) g.fillStyle([0xd9443b, 0x3f8fd8, 0xe8b23a, 0x58b368, 0xd86a9a][i % 5]).fillRoundedRect(x + 13 + i * 19, y + 9 + (i % 2) * 5, 14, 18, 3);
      if (o.light) g.lineStyle(4, 0xffe066, 0.8).strokeRoundedRect(x - 3, y - 3, s.w + 6, s.h + 6, 12).fillStyle(0xfff1a8, 0.18).fillRoundedRect(x - 10, y - 10, s.w + 20, s.h + 20, 16);   // 진열대 조명 (M21)
    }
    bake(this, g);
    this.drawBoard();
  }

  // 가구는 배치 순서대로 한 상자에 담아 마지막에 그림 한 장으로 굽는다 (매 화면 다시 계산하지 않게)
  layer(depth) {
    const c = this.add.container(0, 0).setDepth(depth);
    const gfx = () => { const g = this.make.graphics({ x: 0, y: 0, add: false }); c.add(g); return g; };
    const img = (key, x, y, w, h) => { const im = this.make.image({ x, y, key, add: false }).setOrigin(0).setDisplaySize(w, h); c.add(im); return im; };
    return { c, gfx, img };
  }
  // 상점 물건 (M27): 대기실 TV와 광고판
  shopProps() {
    const o = this.own;
    if (o.chair) wallTv(this, 780, 109, 124, 0.7, this.weather);   // 약국 간판 바로 위 한가운데. 손님이 많으면 주문표에 가려진다
    if (o.light) adSign(this, 446, 186, 82, 0.6);   // 층별 안내판과 약국 간판 사이
  }
  drawRoomPic() {
    const o = this.own, L = this.layer(0);
    this.add.image(W / 2, H / 2, 'room_s3').setDepth(-1);
    let g = L.gfx();
    for (const s of this.L.spots) g.fillStyle(0x3a4a5a, 0.13).fillEllipse(s.x, s.y + 4, 54, 13);
    for (const s of this.L.spots) L.img('s3_chair', s.x - 25, s.y - 38, 50, 44);
    g = L.gfx();
    if (o.chair) for (const s of this.L.spots) g.fillStyle(0xf2a65a).fillRoundedRect(s.x - 18, s.y - 22, 36, 15, 6).fillStyle(0xffffff, 0.3).fillRoundedRect(s.x - 14, s.y - 20, 16, 3, 1.5).lineStyle(1.2, 0x8a5420).strokeRoundedRect(s.x - 18, s.y - 22, 36, 15, 6);
    // 간판
    g.fillStyle(0x3a4a5a, 0.16).fillRoundedRect(562, 172, 440, 40, 10);
    g.fillStyle(0x553c98).fillRoundedRect(560, 168, 440, 41, 10).fillStyle(0x7357bd).fillRoundedRect(560, 168, 440, 36, 9).fillStyle(0xffffff, 0.22).fillRoundedRect(570, 171, 420, 5, 2.5);
    g.lineStyle(1.6, 0x38276b).strokeRoundedRect(560, 168, 440, 41, 10);
    txt(this, 780, 187, this.shopName(), 26, '#ffffff').setOrigin(0.5).setDepth(1);
    // 통로 진열대
    for (const s of ISLANDS) {
      const x = s.x - s.w / 2, y = s.y - s.h / 2;
      if (o.light) g.fillStyle(0xfff1a8, 0.4).fillRoundedRect(x - 10, y - 10, s.w + 20, s.h + 20, 16);   // 진열대 조명 (M21)
      g.fillStyle(0x3a4a5a, 0.13).fillRoundedRect(x + 2, y + 7, s.w, s.h, 10);
      L.img('s3_island', x, y, s.w, s.h);
    }
    if (o.light) { g = L.gfx(); for (const s of ISLANDS) g.lineStyle(3, 0xffd84d, 0.9).strokeRoundedRect(s.x - s.w / 2 - 3, s.y - s.h / 2 - 3, s.w + 6, s.h + 6, 12); }
    bake(this, L.c);
    this.drawBoard();
  }
  makeStationPics() {
    const L = this.layer(1), shade = L.gfx();
    for (const s of this.L.stations) {
      const x = s.bx, y = s.by, w = s.w, h = s.h, l = x - w / 2, tp = y - h / 2;
      if (s.type === 'otc') {
        const cn = CORNERS.find(c => c.id === s.corner), prods = openItems(OTC, this.stage).filter(p => p.corner === s.corner);
        shade.fillStyle(0x3a4a5a, 0.13).fillRoundedRect(l + 2, tp + h - 6, w, 12, 5);
        L.img('s3_shelf', l - 2, tp - 4, w + 4, h + 4);
        const g = L.gfx();
        for (let r = 0; r < 2; r++) for (let k = 0; k < 6; k++) {   // 칸마다 약 상자 6개
          const p = prods[(r * 6 + k) % prods.length], bx = l + 9.5 + k * 19, by = tp + 29.5 + r * 33.5;
          g.fillStyle(p.color).fillRoundedRect(bx, by, 15, 22, 2).fillStyle(0xffffff, 0.28).fillRect(bx + 1, by + 1, 13, 3).fillStyle(0xffffff, 0.88).fillRect(bx + 0.6, by + 9, 13.8, 6);
          g.lineStyle(1, darker(p.color, 45)).strokeRoundedRect(bx, by, 15, 22, 2);
        }
        g.fillStyle(cn.color).fillRoundedRect(l - 2, tp - 4, w + 4, 25, 6).fillStyle(0xffffff, 0.25).fillRoundedRect(l + 4, tp - 2, w - 8, 4, 2).lineStyle(1.4, darker(cn.color, 45)).strokeRoundedRect(l - 2, tp - 4, w + 4, 25, 6);
        fitIn(txt(this, x, tp + 9, cn.ko, cn.ko.length > 5 ? 15 : 18, '#ffffff').setOrigin(0.5).setDepth(2), w - 4, 26);
      } else if (s.type === 'counter') {
        shade.fillStyle(0x3a4a5a, 0.13).fillRoundedRect(l + 4, tp + 6, w, h, 8);
        L.img('s3_counter', l, tp, w, h);
        L.gfx().fillStyle(0xe0312b).fillRoundedRect(x - 34, tp - 14, 68, 26, 8).fillStyle(0xffffff, 0.25).fillRoundedRect(x - 28, tp - 12, 56, 4, 2).lineStyle(1.4, 0x7d1512).strokeRoundedRect(x - 34, tp - 14, 68, 26, 8);
        txt(this, x, tp - 1, t('counterSign'), 17, '#ffffff').setOrigin(0.5).setDepth(2);
      } else {
        const owned = s.type !== 'atc' || this.atcOwned(s);
        shade.fillStyle(0x3a4a5a, 0.13).fillRoundedRect(l + 2, tp + 5, w, h, 7);
        L.img('s3_' + s.type, l, tp, w, h).setAlpha(owned ? 1 : 0.5);
        const g = L.gfx();
        if (!owned) { g.lineStyle(4, 0x4a5a60).beginPath(); g.arc(x, tp + 28, 7, Math.PI, 0); g.strokePath(); g.fillStyle(0x4a5a60).fillRoundedRect(x - 12, tp + 28, 24, 18, 4); }
        g.fillStyle(owned ? 0x2f8f88 : 0x9ab0ae).fillRoundedRect(x - 38, tp + h - 25, 76, 22, 6).fillStyle(0xffffff, 0.2).fillRoundedRect(x - 33, tp + h - 23, 66, 3, 1.5);
        txt(this, x, tp + h - 14, s.ko, 15, '#ffffff').setOrigin(0.5).setDepth(2);
      }
      this.stationZone(s);
    }
    bake(this, L.c);
  }
  // 작업대를 누르면 걸어가서 쓴다
  stationZone(s) {
    const z = this.add.zone(s.bx, s.by, s.w + 4, s.h + 6).setInteractive({ useHandCursor: true }).setDepth(3);
    z.on('pointerdown', (p, lx, ly, ev) => { ev.stopPropagation(); this.goTo(this.stationPt(s), () => this.useStation(s)); });
  }

  // 층별 안내판 (왼쪽 위 벽)
  drawBoard() {
    const g = this.add.graphics().setDepth(1);
    g.fillStyle(0x23324a).fillRoundedRect(12, 168, 226, 140, 10).lineStyle(3, 0x9ab0c8).strokeRoundedRect(12, 168, 226, 140, 10);
    txt(this, 125, 184, t('boardTitle'), 16, '#ffd27a').setOrigin(0.5).setDepth(2);
    this.boardGfx = this.add.graphics().setDepth(1.5); this.boardKey = null;
    this.boardRows = FLOORS.map(([id, n], i) => {
      const x = 20 + (i % 2) * 108, y = 198 + Math.floor(i / 2) * 35;
      const tx = fitIn(txt(this, x + 8, y + 15, n + 'F ' + CLINICS[id].ko, CLINICS[id].ko.length > 4 ? 13 : 15, '#dce8f4').setOrigin(0, 0.5).setDepth(2), 88, 28);
      return { id, n, x, y, tx };
    });
  }

  // 곧 끝날 과(경고)와 몰려오는 과(피버)에 불을 켬
  updBoard() {
    const g = this.boardGfx;
    const e = this.elapsed, blink = Math.sin(this.time.now / 110) > 0;
    let on = null, warn = null;
    this.fevers.forEach(([a, b], i) => { if (e >= a && e < b) on = this.rush[i]; else if (e >= a - this.warnMs() && e < a) warn = this.rush[i]; });
    const key = on + ',' + warn + ',' + (warn ? blink : '');
    if (key === this.boardKey) return;   // 켜짐 상태가 바뀔 때만 다시 그림
    this.boardKey = key; g.clear();
    for (const r of this.boardRows) {
      const hot = r.id === on || (r.id === warn && blink);
      g.fillStyle(hot ? 0xe0312b : 0x33455f).fillRoundedRect(r.x, r.y, 102, 30, 6);
      r.tx.setColor(hot ? '#ffffff' : r.id === warn ? '#ffd27a' : '#dce8f4');
    }
  }

  warnMs() { return B.rush.warn; }
  warnFever(i) { const r = this.boardRows.find(b => b.id === this.rush[i]); if (r) this.toast(t('rushSoon', { n: r.n, clinic: CLINICS[r.id].ko })); }
  spawnMods() {
    const i = this.inFever ? this.fevers.findIndex(([a, b]) => this.elapsed >= a && this.elapsed < b) : -1;
    return i >= 0 && Math.random() < B.rush.share ? { ...this.mods, force: this.rush[i] } : this.mods;
  }

  makeStations() {
    if (this.pic) return this.makeStationPics();
    const g = this.add.graphics().setDepth(1);
    for (const s of this.L.stations) {
      const x = s.bx, y = s.by, w = s.w, h = s.h, l = x - w / 2, tp = y - h / 2;
      if (s.type === 'otc') {
        const cn = CORNERS.find(c => c.id === s.corner), prods = openItems(OTC, this.stage).filter(p => p.corner === s.corner);
        g.fillStyle(0x000000, 0.12).fillRect(l + 3, tp + h - 4, w, 8);
        g.fillStyle(C.wood).fillRoundedRect(l, tp, w, h, 5).fillStyle(0xf7f1e6).fillRect(l + 5, tp + 24, w - 10, h - 29);
        for (let r = 0; r < 2; r++) {
          const sy = tp + 52 + r * 31;
          g.fillStyle(darker(C.wood, 10)).fillRect(l + 5, sy, w - 10, 4);
          for (let k = 0; k < 6; k++) { const p = prods[(r * 6 + k) % prods.length]; g.fillStyle(p.color).fillRoundedRect(l + 9 + k * 19, sy - 23, 15, 23, 2).fillStyle(0xffffff, 0.8).fillRect(l + 9 + k * 19, sy - 15, 15, 5); }
        }
        g.fillStyle(cn.color).fillRoundedRect(l - 2, tp - 4, w + 4, 26, 6);
        fitIn(txt(this, x, tp + 9, cn.ko, cn.ko.length > 5 ? 15 : 18, '#ffffff').setOrigin(0.5).setDepth(2), w - 4, 26);
      } else if (s.type === 'counter') {
        g.fillStyle(0x000000, 0.12).fillRoundedRect(l + 4, tp + 6, w, h, 8);
        g.fillStyle(C.wood).fillRoundedRect(l, tp, w, h, 8).fillStyle(0xead6b8).fillRoundedRect(l + 4, tp + 4, w - 8, h - 14, 6);
        g.fillStyle(0x1d2b2a).fillRoundedRect(x - 15, y - 30, 30, 24, 3).fillStyle(0x8fd9cb).fillRect(x - 12, y - 27, 24, 16);
        g.fillStyle(0xe0312b).fillRoundedRect(x - 34, tp - 14, 68, 26, 8);
        txt(this, x, tp - 1, t('counterSign'), 17, '#ffffff').setOrigin(0.5).setDepth(2);
      } else this.drawDesk(g, s, x, y, l, tp, w, h);
      this.stationZone(s);
    }
    bake(this, g);
  }

  drawDesk(g, s, x, y, l, tp, w, h) {
    const owned = s.type !== 'atc' || this.atcOwned(s);
    g.fillStyle(0xb8c8cc).fillRoundedRect(l, tp, w, h, 6).fillStyle(0xf4f8f7).fillRoundedRect(l + 3, tp + 3, w - 6, h - 30, 5);
    if (s.type === 'hand') {
      g.fillStyle(0xffffff).lineStyle(2, 0xc8d4d4).fillRoundedRect(l + 12, tp + 12, 46, 30, 4).strokeRoundedRect(l + 12, tp + 12, 46, 30, 4);
      for (let i = 0; i < 6; i++) g.fillStyle([0xf5b8c4, 0xf2d36b, 0x6f9fe0][i % 3]).fillCircle(l + 22 + (i % 3) * 13, tp + 20 + Math.floor(i / 3) * 13, 4);
      g.fillStyle(0xe8e0d0).fillCircle(l + w - 24, tp + 27, 14).fillStyle(0xffffff).fillCircle(l + w - 24, tp + 27, 6);
    } else if (s.type === 'atc') {
      g.fillStyle(0x9aa8b0, owned ? 1 : 0.45).fillRoundedRect(l + 8, tp + 4, w - 16, h - 32, 5);
      g.fillStyle(0x1d2b2a, owned ? 1 : 0.4).fillRect(x - 22, tp + 16, 44, 30);
      if (!owned) { g.fillStyle(0x5b726f).fillRoundedRect(x - 12, tp + 28, 24, 18, 4); g.lineStyle(4, 0x5b726f).beginPath(); g.arc(x, tp + 28, 7, Math.PI, 0); g.strokePath(); }
    } else if (s.type === 'syrup') {
      openItems(SYRUPS, this.stage).forEach((sy, i) => { const bx = l + 9 + i * 15; g.fillStyle(0xc8d8d8).fillRoundedRect(bx, tp + 8, 12, 38, 4).fillStyle(sy.color).fillRoundedRect(bx + 1, tp + 20, 10, 25, 3); });
    } else if (s.type === 'ext') {
      openItems(EXTS, this.stage).forEach((e, i) => g.fillStyle(e.color).fillRoundedRect(l + 10 + (i % 5) * 18, tp + 8 + Math.floor(i / 5) * 21, 14, 17, 3));
    } else if (s.type === 'powder') {
      g.fillStyle(0xe6e0d4).fillCircle(x - 12, tp + 27, 21).fillStyle(0xffffff).fillCircle(x - 12, tp + 27, 15).fillStyle(0xf0d8c0).fillCircle(x - 12, tp + 28, 8);
      g.lineStyle(7, 0xb89a78).lineBetween(x - 6, tp + 22, x + 26, tp + 8);
    }
    g.fillStyle(owned ? 0x2f8f88 : 0x9ab0ae).fillRoundedRect(x - 38, tp + h - 25, 76, 22, 6);
    txt(this, x, tp + h - 14, s.ko, 15, '#ffffff').setOrigin(0.5).setDepth(2);
  }

  makeBubble(c) {
    super.makeBubble(c);
    c.bubble.setPosition(c.spr.x, this.up(c.spr, 148)).setScale(0.74).setDepth(8 + c.spr.fy / 1000);
  }

  makeStaff() { super.makeStaff(); this.staff.spr.walker = true; this.staffTag.setScale(0.85); }

  update(time, delta) {
    super.update(time, delta);
    if (this.paused || this.ending) return;
    this.updBoard();
    this.updPharm(this.dtOf(delta));
  }

  /* ---------- 고용 약사: 일반약 전담 ---------- */
  makePharm() {
    const G = this.G, id = G.pharmacist.id, def = HEROINES[id];
    const spr = this.placeActor(this.add.image(0, 0, def.tex + '_walk').setOrigin(0.5, 1), this.L.pharmHome);
    spr.walker = true;
    this.ph = { id, def, spr, state: 'idle', jobs: [], i: 0, t: 0, dur: 0, idleT: 900, walkT: 0 };
    this.phTag = this.nameTag(spr.x, def.ko + ' · ' + t('pharmTag'), 0x3a5a9a).setScale(0.85);
    this.phBar = this.add.graphics().setDepth(9); this.phBarKey = null;
    this.stats.pharm = { id, from: G.pharmacist.skill, to: G.pharmacist.skill, tasks: 0, lv0: levelOf(G.pharmacist.skill, PHARM) };
    // 호감도: 오늘 기록. 들고 있는 선물은 출근할 때 건넴
    this.sHero = pharmHero(G);
    if (!this.sHero) return;
    this.sAct = this.ph;
    const h = this.sHero.h, talk = STAFF_TALK[id];
    this.stats.love[id] = { from: h.aff, to: h.aff, visited: true, staff: true };
    const gift = h.gift; h.gift = null;
    this.time.delayedCall(3300, () => {
      if (!gift) { const hint = this.hintFor(id, h); return this.staffSay(hint || talk.morning, hint ? 3600 : 1800, this.ph); }
      const r = receiveGift(id, h, gift);
      this.staffSay(r.say || talk.gift, 2400, this.ph); this.addStaffAff(r.n); this.doki(this.ph.spr, this.player, r.kind === 'hate' ? 3 : 8);
    });
  }

  // 무한 러시는 맵에 정해진 일만 (data/endless.js의 pharm)
  pharmCan(id) { const only = this.endless && mapOf(this.endless).pharm; return canDo(this.G.pharmacist.skill, id, PHARM) && (!only || only.includes(id)); }
  // 응대할 손님 고르기: 히로인 손님과 이미 약사(플레이어)가 약을 들고 있는 손님은 남겨 둠
  pharmPick() {
    const tray = this.tray.filter(it => it.kind === 'otc').map(it => it.ref);
    const list = this.custs.filter(c => {
      if (c.state !== 'wait' || c.d.type !== 'otc' || c.d.heroine || c.d.items[0].status !== 'todo') return false;
      const i = tray.indexOf(c.d.items[0].ref);
      if (i >= 0) { tray.splice(i, 1); return false; }
      return true;
    });
    if (list.length) return [{ c: list[0], kind: 'otc', got: false }];
    if (this.pharmCan('rx')) {
      const c = this.custs.find(c => c.state === 'wait' && c.d.type === 'rx' && !c.d.heroine && c.d.items.every((it, idx) => this.basket.some(b => b.cid === c.d.id && b.idx === idx)));
      if (c) return [{ c, kind: 'rx', got: true }];
    }
    // 숙련도 80: 가루약 대신 갈기 (인연 손님 것은 남겨 둠)
    if (this.pharmCan('powder')) {
      const k = this.tasks('powder').find(k => !k.c.d.heroine);
      if (k) return [{ c: k.c, kind: 'powder', it: k.it, idx: k.idx, got: false }];
    }
    return null;
  }

  updPharm(dt) {
    const p = this.ph; if (!p) return;
    const skill = this.G.pharmacist.skill, talk = STAFF_TALK[p.id], sp = lerpSkill(PHARM.walk, skill) * dt / 1000;
    // 손님이 떠났거나 플레이어가 먼저 건넸으면 그 손님은 놓음
    if (p.jobs.some(j => j.c.state !== 'wait')) {
      const cur = p.jobs[p.i]; p.jobs = p.jobs.filter(j => j.c.state === 'wait'); p.i = 0;
      if (!p.jobs.length) { p.state = 'idle'; p.idleT = 250; } else if (cur && !p.jobs.includes(cur)) p.state = 'plan';
    }
    let moving = false;
    if (p.state === 'idle') {
      p.idleT -= dt;
      if (p.idleT <= 0) {
        p.idleT = 300;
        const jobs = this.pharmPick();
        if (jobs) {
          p.jobs = jobs; p.state = 'plan';
          jobs.forEach(j => { if (j.kind === 'otc') j.c.d.items[0].status = 'pharm'; else if (j.kind === 'powder') j.it.status = 'pharm'; });
          this.pharmSay(talk[jobs[0].kind], 1300); this.ticketsDirty = true;
        }
      }
      if (p.state === 'idle') moving = !this.stepTo(p.spr, this.L.pharmHome, sp);
    }
    if (p.state === 'plan') {
      const next = p.jobs.findIndex(j => !j.got);
      p.i = Math.max(0, next);
      const nj = p.jobs[next];
      p.at = !nj ? { x: COUNTER.x, y: COUNTER.y - 70 } : nj.kind === 'powder' ? this.stationPt(this.ST.powder) : this.stationPt(this.ST['otc_' + find('otc', nj.c.d.items[0].ref).corner]);
      p.state = next >= 0 ? 'toShelf' : 'toCounter';
    }
    if (p.state === 'toShelf' || p.state === 'toCounter') {
      if (this.stepTo(p.spr, p.at, sp)) { p.t = 0; p.dur = lerpSkill(p.state === 'toCounter' ? PHARM.give : p.jobs[p.i]?.kind === 'powder' ? PHARM.powder : PHARM.pick, skill); p.state = p.state === 'toShelf' ? 'pick' : 'give'; }
      else moving = true;
    } else if (p.state === 'pick' || p.state === 'give') {
      p.t += dt;
      if (p.t >= p.dur) {
        if (p.state === 'pick' && p.jobs[p.i]?.kind === 'powder') this.pharmPowderDone(p.jobs.splice(p.i, 1)[0]);
        else if (p.state === 'pick') { p.jobs[p.i].got = true; p.state = 'plan'; }
        else this.pharmGive(p.jobs.shift());
      }
    }
    p.walkT = moving ? p.walkT + dt / 1000 : 0;
    this.settle(p.spr, Math.abs(Math.sin(p.walkT * 12)) * 5);
    this.phTag.setPosition(p.spr.x, this.tagY(p.spr));
    p.say?.setPosition(Phaser.Math.Clamp(p.spr.x, p.say.halfW, W - p.say.halfW), this.up(p.spr, 176));
    const g = this.phBar;
    const bx = Math.round(p.spr.x), bf = (p.state === 'pick' || p.state === 'give') ? Math.round(46 * Math.min(1, p.t / p.dur)) : -1;
    const held = p.jobs.map(j => j.got && j.kind === 'otc' ? j.c.d.items[0].ref : '').join(',');
    const key = (bf < 0 && !held.replace(/,/g, '')) ? '' : bx + ',' + Math.round(p.spr.y) + ',' + Math.round(p.spr.fy) + ',' + bf + ',' + held;
    if (key === this.phBarKey) return;   // 모양이 바뀔 때만 다시 그림
    this.phBarKey = key; g.clear();
    if (bf >= 0) { g.fillStyle(0x1d2b2a).fillRoundedRect(bx - 24, p.spr.fy - 94, 48, 8, 4); if (bf > 0) g.fillStyle(0x7fb0f0).fillRect(bx - 23, p.spr.fy - 93, bf, 6); }
    // 챙긴 약을 손에 든 모습
    p.jobs.forEach((j, k) => { if (j.got && j.kind === 'otc') g.fillStyle(find('otc', j.c.d.items[0].ref).color).fillRoundedRect(bx - 16 + k * 18, p.spr.y - 20, 14, 16, 3); });
  }

  pharmGive(j) {
    const p = this.ph, G = this.G, c = j.c;
    if (j.kind === 'rx') this.basket = this.basket.filter(b => b.cid !== c.d.id);
    this.serve(c, 0, true);
    this.ticketsDirty = true;
    this.pharmLearn();
    this.pharmSay(Phaser.Utils.Array.GetRandom(STAFF_TALK[p.id].done), 1200);
    p.state = p.jobs.length ? 'plan' : 'idle'; p.idleT = 250;
  }

  // 가루약을 다 갈면 완성 바구니에 둠 (건네기는 약국장 또는 숙련도 40의 처방약 건네기)
  pharmPowderDone(j) {
    const p = this.ph, c = j.c, it = j.it;
    if (c.state === 'wait' && it.status === 'pharm') {
      it.status = 'ready';
      this.basket.push({ kind: 'powder', ref: it.ref, cid: c.d.id, idx: j.idx });
      this.pharmLearn();
      this.pharmSay(STAFF_TALK[p.id].powderDone, 1400);
    }
    this.ticketsDirty = true;
    p.state = p.jobs.length ? 'plan' : 'idle'; p.idleT = 250;
  }

  pharmLearn() {
    const p = this.ph, G = this.G, lv = levelOf(G.pharmacist.skill, PHARM);
    G.pharmacist.skill = clampSkill(G.pharmacist.skill + PHARM.perTask);
    this.stats.pharm.to = G.pharmacist.skill; this.stats.pharm.tasks++;
    if (levelOf(G.pharmacist.skill, PHARM) > lv) this.toast(t('pharmLevelUp', { name: p.def.ko, skill: PHARM.skills[lv].ko }));
    if (this.sAct === p) this.staffLove(Math.min(1, STAFF_LOVE.itemMax - (this.staffItemLove || 0)));
  }

  // 약사 말풍선. force(인연 손님 안내)는 잠시 다른 말로 덮이지 않게 함
  pharmSay(s, ms, force) {
    const p = this.ph; if (!p || !s) return;
    if (!force && this.time.now < (p.quiet || 0)) return;
    if (force) p.quiet = this.time.now + ms;
    this.staffSay(s, ms, p);
  }

  // 인연 손님이 오면 고용 약사가 약국장에게 넘김
  heroineArrive(c) {
    super.heroineArrive(c);
    if (!this.ph) return;
    this.time.delayedCall(1100, () => { if (this.ph && c.state !== 'leave' && !this.ending) this.pharmSay(STAFF_TALK[this.ph.id].boss, 3000, true); });
  }

  /* ---------- 가루약: 막자를 돌려 곱게 갈기 ---------- */
  powderGame(task) {
    const d = task.c.d, it = task.it, P = Object.fromEntries(PILLS.map(p => [p.id, p])), cfg = B.powder;
    const o = this.panel(t('powderTitle', { id: d.id, days: it.ref }), 820, 470);
    this.holdTask(task);
    const hint = txt(this, o.px + 24, o.py + 58, t('powderHint'), 18, C.mute); o.add(hint);
    const cx = o.px + 300, cy = o.py + 270, R = 130;
    const bowl = this.add.graphics(), top = this.add.graphics(), gauge = this.add.graphics();
    bowl.fillStyle(0x000000, 0.1).fillCircle(cx + 5, cy + 9, R + 12).fillStyle(0x9a8c78).fillCircle(cx, cy, R + 12).fillStyle(0xc9bda8).fillCircle(cx, cy, R - 6);
    const gx = o.px + 520, label = txt(this, gx, o.py + 150, '', 34, C.houseCss), say = txt(this, gx, o.py + 250, t('powderSlow'), 22, C.mute, { wordWrap: { width: 270 } });
    o.add([bowl, top, gauge, label, say]);
    let spilled = 0, fine = 0, ang = -0.8, last = null, speed = 0, lastKey = null, over = false, spillT = 0;
    const col = P[it.combo[0]].color, col2 = P[it.combo[it.combo.length - 1]].color;
    const draw = () => {
      const f = fine / cfg.turns; top.clear();
      // 알약 조각이 점점 작은 가루가 됨
      const n = Math.round(8 + f * 60), r = 12 * (1 - f) + 2.2;
      for (let i = 0; i < n; i++) { const a = i * 2.4 + ang * 0.25, q = Math.sqrt((i + 0.5) / n) * (R - 34); top.fillStyle(i % 2 ? col : col2, 0.95).fillCircle(cx + Math.cos(a) * q, cy + Math.sin(a) * q, r * (0.8 + (i % 3) * 0.15)); }
      const px = cx + Math.cos(ang) * 62, py = cy + Math.sin(ang) * 62;
      top.lineStyle(24, 0x8a6a48).lineBetween(px, py, px + 70, py - 96).fillStyle(0xb89a78).fillCircle(px, py, 24).fillStyle(0xd0b898).fillCircle(px - 5, py - 5, 11);
      gauge.clear().fillStyle(0xe6ecea).fillRoundedRect(gx, o.py + 200, 250, 24, 12).fillStyle(speed > cfg.tooFast ? 0xe0312b : 0x3fbf7f).fillRoundedRect(gx, o.py + 200, Math.max(12, 250 * f), 24, 12);
      label.setText(t('powderFine', { p: Math.floor(f * 100) }));
    };
    const turn = da => {   // da: 돌린 각도(바퀴)
      if (over) return;
      ang += da * Math.PI * 2;
      speed = Math.min(8, speed + Math.abs(da) * 6);
      const foc = this.focus?.on;   // 집중 모드: 두 배로 곱게 갈리고 쏟지 않음
      if (speed > cfg.tooFast && !foc) { fine = Math.max(0, fine - Math.abs(da) * 0.6); if (spillT <= 0) { spillT = 500; spilled++; sfx('fail'); if (!fxLow()) this.cameras.main.shake(80, 0.002); } }
      else fine += Math.abs(da) * (foc ? 2 : 1);
      if (fine >= cfg.turns) {
        fine = cfg.turns; over = true; if (!spilled) this.grade('perfect', d); else sfx('packDone'); say.setText(t('powderDone')).setColor('#0f7a5a'); draw();
        this.time.delayedCall(350, () => {
          if (!o.scene) return;
          if (task.c.state === 'wait') { it.status = 'carry'; this.addTray({ kind: 'powder', ref: it.ref, cid: d.id, idx: task.idx }); this.toast(t('powderDone')); }
          this.closeOverlay();
        });
      }
    };
    let grindT = 0;
    o.turn = turn;   // 자동 테스트용
    o.tick = dt => {
      speed = Math.max(0, speed - speed * 6 * dt / 1000); spillT -= dt;
      const p = this.input.activePointer, dx = p.x - cx, dy = p.y - cy, r = Math.hypot(dx, dy);
      if (r > 18 && r < R + 60) {
        const a = Math.atan2(dy, dx);
        if (last !== null) { const da = Phaser.Math.Angle.Wrap(a - last); if (Math.abs(da) > 0.01) { turn(da / (Math.PI * 2)); grindT -= dt; if (grindT <= 0 && !over) { grindT = 190; sfx('tick'); } } }
        last = a;
      } else last = null;
      if (over) return;
      say.setText(t(speed > cfg.tooFast ? 'powderFast' : speed > 0.4 ? 'powderGood' : 'powderSlow')).setColor(speed > cfg.tooFast ? '#e0312b' : speed > 0.4 ? '#0f7a5a' : C.mute);
      draw();
    };
    o.onKey = (ev, down) => {
      if (!down || ev.repeat || !['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(ev.code)) return;
      const k = ev.code === 'ArrowLeft' || ev.code === 'KeyA' ? 'l' : 'r';
      if (k === lastKey) return;
      lastKey = k; turn(0.28); sfx('tick');
    };
    draw();
  }
}
