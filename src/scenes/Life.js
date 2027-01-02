// 4단계 개인 시간: 도시 지도에서 장소를 골라 능력치를 올리고, 휴대폰으로 사람을 만난다
import { needArt } from '../artfiles.js';
import { sceneKeys } from '../artneeds.js';
import { prefKind } from '../../data/giftpref.js';
import { t, tx } from '../i18n.js';
import { forGender } from '../gender.js';
import { W, H, C, txt, won, button, fitIn } from '../ui.js';
import { openChat } from '../nighttext.js';
import { drawRing } from '../pills.js';
import { DAYS } from '../../data/people4.js';
import { bossOf } from '../systems/hr.js';
import { TONES, ASK_REPLY } from '../../data/dates4.js';
import { WHO4, PLACES4, RINGS, WORDS, CLASH, CHAL, openSession, pickSit, toneKind, toneMul, toneKnown, learnTone, rollAsk, acceptAsk, promiseNow, keepPromise, rollClash, solveClash, clashText, excuseChance,
  chalNow, chalChance, doChal, baseOpt, ringOk, proposeVars, spouseOf, wedWeeks, spouseStory, spouseHelp, undoWed, NW } from '../systems/life22.js';
import { ensureArt4 } from '../art4.js';
import { ensureArt5, ensureWed, partnerTex } from '../art5.js';
import { STATS, ACTS, HOMES, CARS, DATES, LIFE, GIFTS, REST, restShop, slotsOf, slotsLeft, canRefill, refillSlots, gainOf, doAct, openStory, keepsakes, contacts, reunion, dateOpen, dateAff, doDate, giftAff, canGift, giveGift4, giftPrice4, prefKnown, prefHint4, defP,
  agencyOpen, statPartner, joinAgency, nextIntro, takeIntro, buyHome, buyCar, restAll, marryCond, canMarry, askMarry, declineMarry, retryIn, partnerVars, epOf, epDue, inLove } from '../systems/life.js';
import { markS4 } from '../systems/album.js';
import { noteRows, noteDone, ringText } from '../lifeNote.js';
import { openSettings } from '../settings.js';
import { premiumChip, openPayShop } from '../payshop.js';
import { vipPerks } from '../ads.js';
import { goldCard } from '../vipshop.js';
import { vipMember, takeVip } from '../systems/life.js';
import { DEV } from '../dev.js';
import { refillMode, watchReward } from '../ads.js';
import { achState } from '../systems/achieve.js';
import { bgm, sfx } from '../audio.js';

// 지도 위 장소 [x, y]
const PLACES = [
  { id: 'know', x: 180, y: 218 }, { id: 'health', x: 490, y: 218 }, { id: 'charm', x: 790, y: 218 }, { id: 'net', x: 1100, y: 218 },
  { id: 'agency', x: 180, y: 480 }, { id: 'home', x: 490, y: 480 }, { id: 'car', x: 790, y: 480 },
];
const COL = { know: 0x3a78c8, health: 0x3f9a6a, charm: 0xd0508a, net: 0xc9802a, agency: 0xe0507e, home: 0x8a6248, car: 0x5a6a8a };
const pickOf = a => a[Math.floor(Math.random() * a.length)];

export class Life extends Phaser.Scene {
  constructor() { super('Life'); }
  preload() { needArt(this, sceneKeys(this.registry.get('G'), 'Life')); }   // 이 화면에 필요한 큰 그림만 기다린다

  create({ phone = null, richDone = false } = {}) {
    const G = this.G = this.registry.get('G'); this.l = G.s4.life; this.box = null; this.toastText = null;
    ensureArt4(this); ensureArt5(this);
    achState(G);
    G.phase = 'life'; openSession(G); window.ptSave?.();
    const st = openStory(G);
    if (st) return this.story([st]);
    bgm('life');
    this.add.image(W / 2, H / 2, 'bg_city');
    this.map = this.add.container(0, 0); this.hud = this.add.container(0, 0).setDepth(50);
    this.cameras.main.fadeIn(300, 0, 0, 0);
    this.refilling = false;
    this.render();
    this.time.addEvent({ delay: 1000, loop: true, callback: () => { if (!this.refilling && canRefill(this.G) && refillMode() !== this.rMode) this.render(); } });   // 광고가 늦게 준비되면 그때 버튼이 나온다
    this.welcome(() => {
      const m = askMarry(G);
      if (m) this.askWed(m); else if (phone) this.phone(phone);
      if (richDone) this.time.delayedCall(400, () => this.toast(t('richDone')));
    });
  }
  save() { window.ptSave?.(); }

  // 이야기들을 이어서 보고 다시 여기로
  story(list, then = { scene: 'Life', data: {} }, vars = {}) {
    let nx = then;
    for (const id of [...list].reverse()) {
      const who = id.slice(3), has = /^(mt|re)_/.test(id);
      nx = { script: id, vars: { ...vars, ...(has ? partnerVars(who, this.G) : {}), items: keepsakes(this.G) }, then: nx };
      if (has) markS4(id, this.G);
    }
    this.save();
    this.scene.start('Story', nx);
  }

  // 새 인연의 다음 이야기 보기 (개인 시간은 쓰지 않음). 볼 것이 없으면 false
  playEp(id) {
    const n = epDue(this.G, id); if (!n) return false;
    this.save();
    this.scene.start('Story', { script: 'ep_' + id + '_' + n, vars: partnerVars(id, this.G), love: { id, ep: n }, then: { scene: 'Life', data: { phone: 'people' } } });
    return true;
  }

  toast(m) {
    this.toastText?.destroy();
    const o = this.toastText = txt(this, W / 2, 88, m, 21, '#ffffff', { backgroundColor: '#0e4f50ee', padding: { x: 14, y: 7 } }).setOrigin(0.5).setDepth(900);
    this.tweens.add({ targets: o, alpha: 0, delay: 1800, duration: 400, onComplete: () => o.destroy() });
  }

  // 남은 시간이 없을 때: 다시 채울 수 있으면 위쪽 버튼을 알려 준다
  noSlot() { this.toast(t(canRefill(this.G) ? 'noSlotsAd' : 'noSlots')); }
  refill() {
    if (this.refilling || !canRefill(this.G)) return;
    const rm = refillMode(); if (rm === 'wait') return this.toast(t('refillWait'));
    this.refilling = true;
    (rm === 'free' ? cb => cb(true) : watchReward)(ok => {
      this.refilling = false;
      if (ok && refillSlots(this.G)) this.save();
      if (!this.sys.isActive()) return;
      if (ok) { sfx('fanfare'); this.toast(t('refillDone', { n: slotsLeft(this.G) })); }
      this.render();
    });
  }

  /* ---------- 지도 ---------- */
  render() {
    const G = this.G, l = this.l, M = this.map, U = this.hud; M.removeAll(true); U.removeAll(true);
    const g = this.add.graphics(), u = this.add.graphics(); M.add(g); U.add(u);
    u.fillStyle(0x0b2f30, 0.95).fillRect(0, 0, W, 58);
    U.add([txt(this, 18, 29, t('lifeHead', { n: G.s4.week - 1 }), 25, '#ffffff').setOrigin(0, 0.5), button(this, 289, 29, 98, 40, '⚙ ' + t('settings'), () => openSettings(this, 600), { fill: 0x2f8f88, size: 16 }),
      txt(this, 460, 29, won(G.money), 25, '#ffffff').setOrigin(0, 0.5), txt(this, 720, 29, t('lifeSlots'), 19, '#bfe0da').setOrigin(0, 0.5)]);
    const pay = premiumChip(this, 397, 29, 106, 42); if (pay) U.add(pay);   // 프리미엄 상점
    if (DEV.cheats) U.add(button(this, 48, 84, 78, 40, t('devBtn'), () => this.devPanel(), { fill: 0x8a2a2a, size: 18 }));
    const n = slotsOf(G), left = slotsLeft(G), rm = this.rMode = canRefill(G) ? refillMode() : null;
    if (rm) {   // 다 썼으면 동그라미 자리에 '광고 보고 다시 채우기' 버튼 (한 주에 한 번)
      U.add(fitIn(txt(this, 804, 29, t('lifeLeft', { n: 0 }), 18, '#ff9a8a').setOrigin(0, 0.5), 36, 26));
      const b = this.refillBtn = button(this, 956, 29, 212, 40, t(rm === 'free' ? 'refillFree' : 'refillAd'), () => this.refill(), { fill: 0xc9801a, size: 18, stroke: 0xffd27a, room: { l: 10, r: 6, down: 92 } });
      U.add(b); this.tweens.add({ targets: b, scale: 1.04, duration: 600, yoyo: true, repeat: -1 });
    } else {
      this.refillBtn = null;
      for (let i = 0; i < n; i++) u.fillStyle(i < left ? 0xffd27a : 0x2f5a58).fillCircle(826 + i * 32, 29, 12);
      for (let i = LIFE.slots; i < n; i++) U.add(txt(this, 826 + i * 32, 28, '★', 13, i < left ? '#a8641a' : '#7fa8a5').setOrigin(0.5));   // 팀장 덕분에 늘어난 칸
      U.add(txt(this, 826 + n * 32, 29, t('lifeLeft', { n: left }), 18, '#ffd27a').setOrigin(0, 0.5));
    }
    // 왜 3칸보다 많은지: 팀장(관리 약사·실장)마다 한 칸
    if (n > LIFE.slots) {
      const why = fitIn(txt(this, 852, 75, [t('lifeBase', { n: LIFE.slots }), ...['ph', 'st'].filter(k => bossOf(G.s4, k)).map(k => t('lifeBoss_' + k))].join('  ·  '), 15, '#ffd27a').setOrigin(0.5), 262, 22);
      u.fillStyle(0x0b2f30, 0.88).fillRoundedRect(852 - why.displayWidth / 2 - 10, 62, why.displayWidth + 20, 26, 8); U.add(why);
    }
    const ready = noteDone(G) >= 4 && !spouseOf(G), chip = button(this, 1170, 29, 196, 40, ringText(G), () => this.phone('note'), { fill: ready ? 0xe8a92a : 0xb83a64, size: 17 });
    U.add(chip); if (ready) this.tweens.add({ targets: chip, scale: 1.06, duration: 600, yoyo: true, repeat: -1 });
    PLACES.forEach(p => this.place(M, g, p));
    // 약속 표시: 오늘 지킬 약속은 분홍, 다음 약속은 회색
    const pm = l.promise && l.love[l.promise.id] ? l.promise : null;
    if (pm) { const now = promiseNow(G), b = button(this, 1132, 82, 272, 40, t(now ? 'promNow' : 'promNext', { who: defP(pm.id).ko }), () => this.phone('people', pm.id), { fill: now ? 0xe0507e : 0x5b726f, size: 17 }); U.add(b); if (now) this.tweens.add({ targets: b, scale: 1.05, duration: 600, yoyo: true, repeat: -1 }); }
    // 우리 약국 (쉬는 날이라 닫혀 있음). 그림 위에는 약국 이름을 쓰지 않는다
    const px = 1100, py = 480, shopPic = this.textures.exists('pl_pharm');
    if (shopPic) { g.fillStyle(0x000000, 0.12).fillEllipse(px, py + 76, 220, 34).fillStyle(0x10201f, 0.86).fillRoundedRect(px - 110, py + 74, 220, 52, 12); M.add(this.add.image(px, py + 80, 'pl_pharm').setOrigin(0.5, 1)); }
    else g.fillStyle(0x000000, 0.12).fillEllipse(px, py + 76, 220, 34).fillStyle(0xf8f2e8).fillRect(px - 84, py - 50, 168, 120).fillStyle(0xc4382e).fillRoundedRect(px - 92, py - 70, 184, 34, 6).fillStyle(0xbcd8e8).fillRect(px - 72, py - 22, 56, 56).fillRect(px + 16, py - 22, 56, 56).fillStyle(0x9ab0ae).fillRect(px - 12, py - 10, 24, 80).fillStyle(0x10201f, 0.86).fillRoundedRect(px - 110, py + 74, 220, 52, 12);
    M.add([txt(this, px, py + 90, t('pl_shop'), 21, '#ffffff').setOrigin(0.5), txt(this, px, py + 113, t('plShopSub'), 15, '#ffd27a').setOrigin(0.5), this.add.zone(px, py + 14, 220, 240).setInteractive({ useHandCursor: true }).on('pointerdown', () => { sfx('click'); this.shopRest(); })]);
    // 아래: 능력치와 버튼
    u.fillStyle(0x0b2f30, 0.94).fillRoundedRect(16, 622, 844, 86, 16);
    STATS.forEach((s, i) => {
      const x = 34 + i * 208, v = l.stat[s.id];
      U.add([txt(this, x, 644, s.ko, 20, '#ffffff').setOrigin(0, 0.5), txt(this, x + 188, 644, v >= 100 ? t('max') : Math.floor(v), 20, v >= 100 ? '#ffd27a' : '#ffffff').setOrigin(1, 0.5), txt(this, x, 690, s.help, 13, '#9fc9c2').setOrigin(0, 0.5)]);
      u.fillStyle(0x23514e).fillRoundedRect(x, 660, 188, 14, 7).fillStyle(s.color).fillRoundedRect(x, 660, Math.max(10, 188 * v / 100), 14, 7);
      u.fillStyle(0xffffff, 0.5).fillRect(x + 188 * 0.3, 658, 2, 18);
    });
    const hot = !spouseOf(G) && (contacts(G).some(c => c.st === 'old' || (c.st === 'on' && epDue(G, c.id))) || marryCond(G).love.length);
    U.add(button(this, 962, 665, 180, 72, t('phoneBtn'), () => this.phone('people'), { fill: 0xe0507e, size: 22 }));
    if (hot) { const d = this.add.graphics(); d.fillStyle(0xffd27a).fillCircle(1046, 634, 9); U.add(d); }
    U.add(button(this, 1164, 665, 204, 72, t('lifeNext'), () => this.goPlan(), { fill: C.red, size: 21 }));
  }

  place(M, g, p) {
    const { x, y, id } = p, col = COL[id], s = STATS.find(v => v.id === id), l = this.l, open = id !== 'agency' || agencyOpen(this.G);
    const w = 220, h = 188;
    g.fillStyle(0x000000, 0.12).fillEllipse(x, y + 76, 220, 34);
    // 장소마다 다른 작은 건물: 그림(pl_*)이 있으면 그림, 없으면 코드로 그린 건물
    const pic = id === 'home' ? 'pl_home' + l.home : 'pl_' + id;
    if (this.textures.exists(pic)) {
      const im = this.add.image(x, y + 80, pic).setOrigin(0.5, 1); if (!open) im.setTint(0x9aa8a4); M.add(im);
      if (id === 'car' && this.textures.exists('car' + l.car)) M.add(this.add.image(x, y + 64, 'car' + l.car).setOrigin(0.5, 1).setScale(0.5));   // 쇼룸 앞에 지금 타는 차
    }
    else if (id === 'home') { const bh = [86, 120, 156][l.home]; g.fillStyle([0xe8d0a8, 0xd8dce4, 0xa8c4dc][l.home]).fillRect(x - 62, y + 70 - bh, 124, bh); if (!l.home) g.fillStyle(0xb0523a).fillTriangle(x - 78, y - 16, x + 78, y - 16, x, y - 66); for (let r = 0; r * 26 + 22 < bh - 24; r++) for (let k = 0; k < 4; k++) g.fillStyle(0xffe2a0).fillRect(x - 48 + k * 27, y + 84 - bh + r * 26, 16, 15); g.fillStyle(0x6a4a3a).fillRect(x - 11, y + 40, 22, 30); }
    else if (id === 'car') { g.fillStyle(0xe4eaf0).fillRect(x - 80, y - 40, 160, 110).fillStyle(col).fillRect(x - 86, y - 54, 172, 22).fillStyle(0xbcd8e8).fillRect(x - 70, y - 22, 140, 80); const c = CARS[l.car].color || 0xb8c0c8; g.fillStyle(c).fillRoundedRect(x - 50, y + 22, 100, 26, 10).fillRoundedRect(x - 28, y + 4, 56, 26, 10); g.fillStyle(0x2a2e3a).fillCircle(x - 28, y + 50, 11).fillCircle(x + 28, y + 50, 11); }
    else {
      g.fillStyle(0xf8f2e8).fillRect(x - 76, y - 44, 152, 114).fillStyle(open ? col : 0x9aa8a4).fillRect(x - 84, y - 62, 168, 26);
      for (let k = 0; k < 6; k++) g.fillStyle(k % 2 ? 0xffffff : open ? col : 0x9aa8a4).fillRect(x - 78 + k * 26, y - 36, 26, 14);
      g.fillStyle(0xbcd8e8).fillRect(x - 64, y - 10, 46, 50).fillRect(x + 18, y - 10, 46, 50).fillStyle(0x7a5238).fillRect(x - 12, y - 2, 24, 72);
      g.fillStyle(0xffffff); const cy = y - 82;
      g.fillStyle(open ? col : 0x9aa8a4).fillCircle(x, cy, 24).fillStyle(0xffffff);
      if (id === 'know') g.fillRect(x - 13, cy - 9, 12, 18).fillRect(x + 1, cy - 9, 12, 18);
      if (id === 'health') g.fillRect(x - 10, cy - 3, 20, 6).fillRect(x - 15, cy - 9, 6, 18).fillRect(x + 9, cy - 9, 6, 18);
      if (id === 'charm') g.fillTriangle(x - 14, cy - 10, x + 14, cy - 10, x, cy + 4).fillTriangle(x - 12, cy + 12, x + 12, cy + 12, x, cy - 4);
      if (id === 'net') g.fillCircle(x - 7, cy - 5, 5).fillCircle(x + 7, cy - 5, 5).fillRoundedRect(x - 14, cy + 2, 13, 9, 4).fillRoundedRect(x + 1, cy + 2, 13, 9, 4);
      if (id === 'agency') g.fillCircle(x - 5, cy - 3, 6).fillCircle(x + 5, cy - 3, 6).fillTriangle(x - 11, cy, x + 11, cy, x, cy + 12);
    }
    const name = s ? s.place : t('pl_' + id), sub = s ? t('plStat', { s: s.ko, n: Math.floor(l.stat[id]) }) : id === 'home' ? HOMES[l.home].ko : id === 'car' ? CARS[l.car].ko : open ? t('plAgency') : t('plLocked');
    g.fillStyle(0x10201f, 0.86).fillRoundedRect(x - w / 2, y + 74, w, 52, 12);
    M.add([txt(this, x, y + 90, name, 21, '#ffffff').setOrigin(0.5), txt(this, x, y + 113, sub, 15, '#ffd27a').setOrigin(0.5)]);
    if (s && chalNow(this.G)?.id === id) { const b = fitIn(txt(this, x, y - 96, '★ ' + CHAL[id].ko, 17, '#5a3f00', { backgroundColor: '#ffd24a', padding: { x: 10, y: 5 } }).setOrigin(0.5), 210, 34); M.add(b); this.tweens.add({ targets: b, y: y - 102, duration: 520, yoyo: true, repeat: -1 }); }
    const z = this.add.zone(x, y + 14, w, h + 60).setInteractive({ useHandCursor: true });
    z.on('pointerdown', () => { sfx('click'); if (!open) return this.toast(t('plLocked2')); ({ agency: () => (spouseOf(this.G) ? this.toast(t('spNoAgency')) : this.agency()), home: () => this.estate('home'), car: () => this.estate('car') }[id] || (() => this.acts(s)))(); });
    M.add(z);
  }

  /* ---------- 창 ---------- */
  modal(w, h, title, fill) {
    this.box?.destroy();
    const c = this.box = this.add.container(0, 0).setDepth(300), x = W / 2 - w / 2, y = H / 2 - h / 2, g = this.add.graphics();
    g.fillStyle(0xf8fbfa).fillRoundedRect(x, y, w, h, 20).fillStyle(fill).fillRoundedRect(x, y, w, 56, { tl: 20, tr: 20, bl: 0, br: 0 });
    c.add([this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.5).setInteractive(), g, txt(this, x + 24, y + 28, title, 25, '#ffffff').setOrigin(0, 0.5)]);
    c.add(button(this, x + w - 34, y + 28, 44, 40, '✕', () => this.close(), { fill: 0x10201f, size: 20 }));
    return Object.assign(c, { x0: x, y0: y, g });
  }
  close() { this.box?.destroy(); this.box = null; this.render(); }

  acts(s) {
    const G = this.G, c = this.modal(940, 500, s.place + ' · ' + t('plStat', { s: s.ko, n: Math.floor(this.l.stat[s.id]) }), s.color);
    const met = this.l.love[statPartner(this.G, s)];
    c.add(txt(this, c.x0 + 24, c.y0 + 82, s.help + (met || this.l.stat[s.id] >= LIFE.meetAt ? '' : '  ·  ' + t('actMeet', { n: LIFE.meetAt })), 18, C.mute).setOrigin(0, 0.5));
    if (chalNow(G)?.id === s.id) c.add(button(this, c.x0 + 940 - 210, c.y0 + 28, 270, 40, '★ ' + CHAL[s.id].ko, () => this.chal(s), { fill: 0xe8a92a, size: 18 }));
    ACTS[s.id].forEach((a, i) => {
      const x = c.x0 + 24 + i * 300, y = c.y0 + 108, lock = this.l.stat[s.id] < a.need, can = !lock && G.money >= a.price && slotsLeft(G) > 0;
      c.g.fillStyle(0xffffff).fillRoundedRect(x, y, 288, 368, 14).lineStyle(2, lock ? 0xd0d8d6 : s.color).strokeRoundedRect(x, y, 288, 368, 14);
      const im = this.add.image(x + 144, y + 92, a.bg).setDisplaySize(264, 149); if (lock) im.setTint(0x666666);
      c.add([im, txt(this, x + 144, y + 196, a.ko, 26, C.ink).setOrigin(0.5), txt(this, x + 144, y + 230, lock ? t('actNeed', { s: s.ko, n: a.need }) : s.ko + ' +' + gainOf(G, a, s.id), 21, lock ? C.mute : '#0f7a5a').setOrigin(0.5), txt(this, x + 144, y + 264, won(a.price), 22, '#c4261f').setOrigin(0.5),
        button(this, x + 144, y + 322, 230, 54, lock ? t('locked4') : t('actGo'), () => {
          if (lock) return; if (slotsLeft(G) < 1) return this.noSlot(); if (G.money < a.price) return this.toast(t('noMoney'));
          const r = doAct(G, s.id, a); if (!r) return; this.save();
          this.card(a.bg, 'heroH_s', forGender(this.G, pickOf(a.lines)), s.ko + ' +' + r.gain + (r.to >= 100 ? '  ' + t('max') + '!' : ''), () => (r.stories.length ? this.story(r.stories) : (this.render(), this.acts(s), this.checkWed())));
        }, { fill: can ? s.color : 0xb8c4c2, size: 22 })]);
    });
  }

  // 휴일의 우리 약국: 설명을 보고 한 번 더 눌러야 쉰다
  shopRest() {
    const G = this.G, c = this.modal(900, 440, t('shopRestTitle'), 0x2f8f88), x = c.x0, y = c.y0, full = this.l.stat.health >= 100, can = !full && slotsLeft(G) > 0;
    c.g.fillStyle(0xe8f6f3).fillRoundedRect(x + 460, y + 226, 412, 84, 12);
    c.add([this.add.image(x + 236, y + 194, REST.bg).setDisplaySize(416, 234),
      fitIn(txt(this, x + 460, y + 78, forGender(G, REST.say), 20, C.ink, { wordWrap: { width: 412 }, lineSpacing: 8 }), 412, 138),
      fitIn(txt(this, x + 666, y + 250, full ? t('shopRestMax') : t('shopRestEff', { n: REST.gain }), 24, full ? C.mute : '#0f7a5a').setOrigin(0.5), 390, 32), fitIn(txt(this, x + 666, y + 284, t('shopRestCost'), 17, C.mute).setOrigin(0.5), 390, 24),
      button(this, x + 296, y + 374, 340, 60, t('shopRestDo'), () => {
        if (full) return this.toast(t('shopRestMax')); if (slotsLeft(G) < 1) return this.noSlot();
        const n = restShop(G); if (!n) return; this.save();
        this.card(REST.bg, 'heroH_s', forGender(G, pickOf(REST.lines)), t('shopRestGot', { n }) + (this.l.stat.health >= 100 ? '  ' + t('max') + '!' : ''), () => { this.render(); this.checkWed(); });
      }, { fill: can ? 0x2f8f88 : 0xb8c4c2, size: 23 }), button(this, x + 620, y + 374, 240, 60, t('shopRestNo'), () => this.close(), { fill: 0x5b726f, size: 21 })]);
  }

  // 활동·데이트 한 장면: 배경과 인물, 한마디
  card(bgKey, tex, line, result, done, who = '') {
    this.box?.destroy(); this.box = null;
    const c = this.cardBox = this.add.container(0, 0).setDepth(500), g = this.add.graphics();
    g.fillStyle(0x0b2f30, 0.96).fillRoundedRect(70, 520, 1140, 170, 18).lineStyle(3, 0x2f8f88).strokeRoundedRect(70, 520, 1140, 170, 18);
    const im = this.add.image(who ? 800 : 640, 560, tex).setOrigin(0.5, 1);
    c.add([this.add.rectangle(W / 2, H / 2, W, H, 0x000000), this.add.image(W / 2, H / 2, bgKey), im]);
    if (who) c.add(this.add.image(470, 560, 'heroH_s').setOrigin(0.5, 1));
    c.add(g);
    if (who) { const pg = this.add.graphics(), tx = txt(this, 120, 520, who, 24, '#ffffff').setOrigin(0, 0.5); pg.fillStyle(0xe0507e).fillRoundedRect(100, 498, tx.width + 40, 44, 10); c.add([pg, tx]); }
    const body = txt(this, 110, who ? 556 : 546, line, 27, '#ffffff', { wordWrap: { width: 1060 }, lineSpacing: 8 }), res = txt(this, 110, 660, result, 25, '#ffd27a').setOrigin(0, 0.5).setAlpha(0);
    c.add([body, res, txt(this, 1180, 660, '▼', 22, '#7fd3c6').setOrigin(0.5)]);
    c.setAlpha(0); this.tweens.add({ targets: c, alpha: 1, duration: 250 }); this.tweens.add({ targets: res, alpha: 1, delay: 450, duration: 250, onStart: () => sfx(who ? 'heart' : 'coinBig') });
    const z = this.add.zone(W / 2, H / 2, W, H).setInteractive(); c.add(z);
    let ok = false; this.time.delayedCall(500, () => { ok = true; });
    this.cardDone = () => { if (!c.active) return; c.destroy(); this.input.keyboard.off('keydown', key); done(); };
    const key = e => { if (ok && ['Space', 'Enter'].includes(e.code)) this.cardDone(); };
    z.on('pointerdown', () => ok && this.cardDone()); this.input.keyboard.on('keydown', key);
  }

  /* ---------- 휴대폰 ---------- */
  phone(tab = 'people', pick = null) {
    const G = this.G, c = this.modal(1080, 600, t('phoneTitle'), 0xe0507e), x = c.x0, y = c.y0;
    [['people', t('phPeople')], ['note', t('phNote')]].forEach(([id, ko], i) => c.add(button(this, x + 560 + i * 190, y + 28, 180, 40, ko, () => this.phone(id), { fill: tab === id ? 0xffffff : 0xb83a64, color: tab === id ? '#e0507e' : '#ffffff', size: 18 })));
    if (tab === 'note') return this.note(c);
    const list = contacts(G);
    if (!list.length) return c.add(txt(this, W / 2, H / 2 + 20, t('phEmpty'), 22, C.mute, { align: 'center', lineSpacing: 10 }).setOrigin(0.5));
    const cur = list.find(q => q.id === (pick || this.pick)) || list[0]; this.pick = cur.id;
    const tight = list.length > 14, rh = tight ? 65 : 74, bh = tight ? 59 : 68;   // 16명까지 한 화면에
    list.slice(0, 16).forEach((q, i) => {
      const d = defP(q.id), two = list.length > 7, bw = two ? 190 : 388, bx = x + 20 + (two ? (i % 2) * 198 : 0), by = y + 70 + (two ? Math.floor(i / 2) : i) * rh, on = q === cur;
      c.g.fillStyle(on ? 0xfde4ec : 0xffffff).fillRoundedRect(bx, by, bw, bh, 10).lineStyle(2, on ? 0xe0507e : 0xe0e6e4).strokeRoundedRect(bx, by, bw, bh, 10);
      const im = this.add.image(bx + 34, by + bh - 2, q.st === 'lost' ? 'sil' : partnerTex(q.id) + '_n').setOrigin(0.5, 1).setScale(tight ? 0.117 : 0.135); if (q.st !== 'on') im.setAlpha(0.6);
      c.add([im, txt(this, bx + 66, by + bh * 0.35, d.ko, 20, C.ink).setOrigin(0, 0.5), txt(this, bx + 66, by + bh * 0.71, q.st === 'on' ? '♥ ' + Math.floor(q.p.aff) : t('ct_' + q.st), q.st === 'on' ? 17 : 13, q.st === 'on' ? '#e0507e' : C.mute).setOrigin(0, 0.5)]);
      const z = this.add.zone(bx + bw / 2, by + bh / 2, bw, bh).setInteractive({ useHandCursor: true }); z.on('pointerdown', () => { sfx('click'); this.phone('people', q.id); }); c.add(z);
    });
    this.personBox(c, cur, x + 430, y + 70);
  }

  personBox(c, q, x, y) {
    const G = this.G, id = q.id, d = defP(id), p = q.p, w = 630;
    c.g.fillStyle(0xffffff).fillRoundedRect(x, y, w, 514, 14).fillStyle(0xfdeef2).fillRoundedRect(x + 14, y + 14, 180, 206, 12);
    const im = this.add.image(x + 104, y + 220, q.st === 'lost' ? 'sil' : partnerTex(id) + (p?.aff >= 100 ? '_b' : '_s')).setOrigin(0.5, 1).setScale(0.4); c.add(im);
    c.add([txt(this, x + 214, y + 16, d.ko, 32, '#e0507e'), txt(this, x + 214, y + 58, t('pInfo', { age: d.age, job: d.job }) + (p && d.eps ? '  ·  ' + t('epProg', { n: epOf(p) }) : ''), 17, C.mute)]);
    const sp = spouseOf(G);
    if (sp && sp.id !== id) return c.add(txt(this, x + w / 2, y + 320, t('spFriend', { who: d.ko }), 20, C.mute, { align: 'center', wordWrap: { width: 540 }, lineSpacing: 8 }).setOrigin(0.5));
    if (q.st === 'lost') return c.add(txt(this, x + w / 2, y + 320, t('lostLong', { who: d.ko }), 20, C.mute, { align: 'center', wordWrap: { width: 540 }, lineSpacing: 8 }).setOrigin(0.5));
    if (q.st === 'old') return c.add([txt(this, x + 214, y + 94, t('oldLong', { who: d.ko }), 18, C.ink, { wordWrap: { width: 390 }, lineSpacing: 6 }), button(this, x + w / 2, y + 330, 340, 64, t('oldCall'), () => {
      if (slotsLeft(G) < 1) return this.noSlot();
      const r = reunion(G, id); if (r) { sfx('heart'); this.story([r], { scene: 'Life', data: { phone: 'people' } }); }
    }, { fill: slotsLeft(G) ? 0xe0507e : 0xb8c4c2, size: 24 })]);
    // 호감도
    c.g.fillStyle(0xf6dbe4).fillRoundedRect(x + 214, y + 94, 330, 20, 10).fillStyle(0xe0507e).fillRoundedRect(x + 214, y + 94, Math.max(16, 330 * p.aff / 100), 20, 10);
    c.add([txt(this, x + 556, y + 104, p.aff >= 100 ? t('max') : '♥ ' + Math.floor(p.aff), 20, '#e0507e').setOrigin(0, 0.5),
      fitIn(txt(this, x + 214, y + 130, t('favDate', { d: p.n || d.isNew === undefined ? DATES.find(v => v.id === d.fav).ko : t('favUnknown') }), 16, '#0f7a5a'), 380, 24), txt(this, x + 214, y + 158, '"' + (p.aff >= 100 && inLove(G, id) ? d.max : (this.hint4?.[id] ?? (this.hint4 = { ...this.hint4, [id]: prefHint4(G, id) })[id]) || d.chat[(p.n || 0) % d.chat.length]) + '"', 17, C.ink, { wordWrap: { width: 396 }, lineSpacing: 5 })]);
    // 데이트
    c.add(txt(this, x + 16, y + 240, t('dateTitle'), 18, C.mute).setOrigin(0, 0.5));
    DATES.forEach((v, i) => {
      const open = dateOpen(G, v), can = open && slotsLeft(G) > 0 && G.money >= v.price;
      c.add(button(this, x + 89 + (i % 4) * 152, y + 276 + Math.floor(i / 4) * 54, 146, 48, v.ko + '\n' + (open ? (p.aff >= 100 ? '' : '♥+' + dateAff(G, id, v) + ' ') + (v.price ? t('manwon', { n: v.price / 10000 }) : t('free')) : t(v.car ? 'needCar' : 'needHome')), () => this.date(id, v), { fill: can ? (d.fav === v.id && (p.n || !d.isNew) ? 0xe0507e : 0xd0742a) : 0xb8c4c2, size: 15 }));
    });
    if (sp) return c.add(txt(this, x + w / 2, y + 430, t('spBox', { n: Math.max(1, wedWeeks(G)), h: LIFE.wed.health }), 18, C.mute, { align: 'center', wordWrap: { width: 580 }, lineSpacing: 8 }).setOrigin(0.5));
    // 선물
    c.add(txt(this, x + 16, y + 372, t(canGift(G, id) ? 'giftTitle4' : 'giftDone4'), 18, C.mute).setOrigin(0, 0.5));
    GIFTS.forEach((gf, i) => {
      const price = giftPrice4(gf), can = canGift(G, id) && G.money >= price, kn = prefKnown(G, id, gf), pk = kn ? prefKind(id, gf.id) : null;
      c.add([button(this, x + 114 + i * 202, y + 412, 194, 48, '      ' + (pk === 'like' ? '♥ ' : pk === 'hate' ? '✕ ' : '') + gf.ko + '\n      ♥+' + giftAff(gf, kn ? id : null) + ' ' + t('manwon', { n: price / 10000 }), () => {
        const r = giveGift4(G, id, gf); if (!r) return this.toast(t(canGift(G, id) ? 'noMoney' : 'giftDone4'));
        sfx('heart'); this.save(); this.phone('people', id); this.toast(d.ko + ': "' + (r.say || d.gift) + '"  ♥+' + r.n); if (r.max) this.time.delayedCall(1200, () => this.checkWed());
      }, { fill: can ? (pk === 'like' ? 0xe0507e : 0x8a5ac0) : 0xb8c4c2, size: 14 }), this.add.image(x + 40 + i * 202, y + 412, 'gift_' + gf.id).setScale(0.32)]);
    });
    // 결혼 이야기
    const wait = retryIn(G, id), ready = canMarry(G, id);
    const due = epDue(G, id), next = d.eps && epOf(p) < 5 && !due && p.aff < 100;
    if (due) c.add(button(this, x + w / 2, y + 474, 420, 52, t('epBtn', { n: due, ko: d.eps[due - 1] }), () => this.playEp(id), { fill: 0xe0507e, size: 21 }));
    else if (p.aff >= 100) c.add(button(this, x + w / 2, y + 474, 420, 52, ready ? (wait ? t('wedWait', { n: wait }) : t('wedAsk')) : t('wedNeed'), () => { if (!ready) return this.phone('note'); if (!wait) this.askWed(id); }, { fill: ready && !wait ? C.red : 0xb8a0a8, size: 21 }));
    else c.add(txt(this, x + w / 2, y + 474, (next ? t('epNext', { a: LIFE.epAt[epOf(p)], n: epOf(p) + 1 }) + '\n' : '') + t('dateHint'), 15, C.mute, { align: 'center', lineSpacing: 5 }).setOrigin(0.5));
  }

  // 데이트: 상황이 하나 생기고, 대답하는 태도를 고른다 (M22)
  date(id, v) {
    const G = this.G;
    if (!dateOpen(G, v)) return this.toast(t(v.car ? 'needCar2' : 'needHome2'));
    if (slotsLeft(G) < 1) return this.noSlot();
    if (G.money < v.price) return this.toast(t('noMoney'));
    const sit = pickSit(G, id, v.id), who = defP(id).ko, f = m => forGender(G, m.replaceAll('{who}', who));
    this.choiceCard(this.dateBg(v), id, f(sit[0]), TONES.map((o, i) => ({ o, line: f(sit[i + 1]), kn: toneKnown(G, id, o.id) })), tone => this.dateDone(id, v, tone));
  }
  dateBg(v) { return v.bg === 'home' ? HOMES[this.l.home].bg : v.bg; }
  dateDone(id, v, tone) {
    const G = this.G, d = defP(id), sp = !!spouseOf(G), p = this.l.love[id], first = toneKind(id, tone) === 'good' && !p.toneL, k = learnTone(G, id, tone);
    const r = doDate(G, id, v, toneMul(id, tone)); if (!r) return this.toast(t('noMoney'));
    const was = keepPromise(G, id);
    if (sp) this.l.stat.health = Math.min(100, Math.round((this.l.stat.health + LIFE.wed.health) * 10) / 10);
    this.save();
    const fav = d.fav === v.id, full = p.aff >= 100 && r.max;
    const line = full && inLove(G, id) ? d.max : WHO4[id][k];
    const tags = sp ? [t('spDate', { n: LIFE.wed.health })] : ['♥ +' + (r.n + was), k === 'good' ? t('toneGood') : k === 'bad' ? t('toneBad') : '', first ? t('toneFound') : '', was ? t('promKept') : '', fav ? t('dateFav') : r.again ? t('dateAgain') : ''];
    if (this.hint4) delete this.hint4[id];   // 데이트 뒤 새 힌트가 있으면 다음 화면에서
    this.card(this.dateBg(v), partnerTex(id) + (r.max || k === 'good' ? '_b' : k === 'bad' ? '_x' : '_s'), line, tags.filter(Boolean).join('  ·  '), () => {
      this.pick = id;
      const c = rollClash(G, id, v.id);
      if (c) return this.clash(c, v);
      this.afterDate(id);
    }, d.ko);
  }
  afterDate(id) { if (this.playEp(id)) return; this.render(); this.phone('people', id); this.checkWed(); }

  // 상황 + 대답 셋
  choiceCard(bgKey, id, line, opts, done) {
    this.box?.destroy(); this.box = null;
    const c = this.pickBox = this.add.container(0, 0).setDepth(500), g = this.add.graphics();
    c.add([this.add.rectangle(W / 2, H / 2, W, H, 0x000000).setInteractive(), this.add.image(W / 2, H / 2, bgKey), this.add.image(235, 560, 'heroH_n').setOrigin(0.5, 1), this.add.image(535, 560, partnerTex(id) + '_n').setOrigin(0.5, 1), g]);
    g.fillStyle(0x0b2f30, 0.96).fillRoundedRect(70, 536, 1140, 154, 18).lineStyle(3, 0x2f8f88).strokeRoundedRect(70, 536, 1140, 154, 18);
    c.add(txt(this, 110, 564, line, 26, '#ffffff', { wordWrap: { width: 1060 }, lineSpacing: 8 }));
    opts.forEach(({ o, line: say, kn }, i) => {
      const y = 120 + i * 138, x = 760, w = 480, q = this.add.graphics();
      q.fillStyle(0x000000, 0.25).fillRoundedRect(x + 4, y + 6, w, 122, 18).fillStyle(0xffffff).fillRoundedRect(x, y, w, 122, 18).lineStyle(3, o.color).strokeRoundedRect(x, y, w, 122, 18).fillStyle(o.color).fillRoundedRect(x + 16, y + 12, 176, 32, 16);
      const z = this.add.zone(x + w / 2, y + 61, w, 122).setInteractive({ useHandCursor: true });
      z.on('pointerdown', () => { if (!c.active || c.picked) return; c.picked = true; sfx('choice'); c.destroy(); done(o.id); });
      c.add([q, fitIn(txt(this, x + 104, y + 28, (kn === 'like' ? '♥ ' : kn === 'hate' ? '✕ ' : '') + o.ko, 18, '#ffffff').setOrigin(0.5), 164, 28),
        fitIn(txt(this, x + 20, y + 82, say, 21, C.ink, { wordWrap: { width: w - 40 }, lineSpacing: 4 }).setOrigin(0, 0.5), w - 36, 68), z]);
    });
    c.pickTone = i => { if (!c.active) return; c.destroy(); done(opts[i].o.id); };   // 시험용
    c.setAlpha(0); this.tweens.add({ targets: c, alpha: 1, duration: 250 });
  }

  // 아찔한 마주침 (M22)
  clash(q, v) {
    const G = this.G, A = defP(q.a), B = defP(q.b), c = this.clashBox = this.add.container(0, 0).setDepth(500), g = this.add.graphics();
    this.save(); sfx('phone'); this.cameras.main.shake(260, 0.008);
    c.add([this.add.rectangle(W / 2, H / 2, W, H, 0x000000).setInteractive(), this.add.image(W / 2, H / 2, this.dateBg(v)), this.add.image(230, 560, partnerTex(q.a) + '_n').setOrigin(0.5, 1), this.add.image(490, 560, 'heroH_x').setOrigin(0.5, 1), this.add.image(1080, 560, partnerTex(q.b) + '_x').setOrigin(0.5, 1), g]);
    g.fillStyle(0x3a1430, 0.96).fillRoundedRect(70, 510, 1140, 180, 18).lineStyle(3, 0xe0507e).strokeRoundedRect(70, 510, 1140, 180, 18).fillStyle(0xe0507e).fillRoundedRect(96, 488, 250, 44, 10);
    c.add([fitIn(txt(this, 221, 510, t('clashTitle'), 24, '#ffffff').setOrigin(0.5), 236, 38), txt(this, 104, 548, clashText(q, CLASH[q.i].t), 24, '#ffffff', { wordWrap: { width: 1070 }, lineSpacing: 6 })]);
    const go = how => {
      if (!c.active || c.picked) return; c.picked = true;
      const r = solveClash(G, q, how); this.save(); c.destroy();
      const m = r.da || r.db ? [r.da ? A.ko + ' ♥ −' + r.da : '', r.db ? B.ko + ' ♥ −' + r.db : ''].filter(Boolean).join('  ·  ') : t('clashSafe');
      this.card(this.dateBg(v), 'heroH_' + (r.ok ? 's' : how === 'hon' ? 'n' : 'x'), r.text, m, () => this.afterDate(q.a));
    };
    c.go = go;
    [['hon', 0x3a78c8], ['exc', 0xe08a2a], ['hide', 0x6a7a88]].forEach(([k, col], i) => c.add(button(this, 256 + i * 384, 656, 352, 50, t('clash_' + k) + (k === 'exc' ? ' (' + Math.round(excuseChance(G) * 100) + '%)' : ''), () => go(k), { fill: col, size: 20 })));
    c.setAlpha(0); this.tweens.add({ targets: c, alpha: 1, duration: 200 });
  }

  // 개인 시간을 열 때: 삐친 문자 → 신혼 이야기 → 배우자의 도움 → 먼저 오는 연락
  welcome(done) {
    const G = this.G, l = this.l, sp = spouseOf(G), again = () => { this.render(); this.welcome(done); };
    if (l.sulk && l.love[l.sulk.id]) {
      const { id, n } = l.sulk, d = defP(id); l.sulk = null; this.save();
      return openChat(this, { tex: partnerTex(id), name: d.ko, msg: WHO4[id].sulk, face: 'x', opts: [{ t: t('sulkSorry'), fn: () => ({ note: n ? '♥ −' + n : t('sulkOk'), col: '#5b726f' }) }] }, again);
    }
    const nw = spouseStory(G);
    if (nw) return this.story([nw], { scene: 'Life', data: {} }, partnerVars(sp.id, G));
    const h = spouseHelp(G);
    if (h) { this.save(); return this.card(HOMES[Math.max(1, l.home)].bg, partnerTex(sp.id) + '_s', h.text, t('sp_' + h.k, { d: h.k === 'visit' ? DAYS[G.s4.visit.d] : '' }), again, defP(sp.id).ko); }
    const q = rollAsk(G); this.save();
    if (q) {
      const d = defP(q.id);
      return openChat(this, { tex: partnerTex(q.id), name: d.ko, msg: q.msg, face: 's', opts: [
        { t: ASK_REPLY.yes, fn: () => { acceptAsk(G, q.id); this.save(); return { face: 'b', back: ASK_REPLY.yesBack, note: t('promMade') }; } },
        { t: ASK_REPLY.no, fn: () => ({ face: 'n', back: ASK_REPLY.noBack }) }] }, again);
    }
    done();
  }

  // 능력치 도전 (M22)
  chal(s) {
    const G = this.G, q = chalNow(G); if (!q) return;
    const D = CHAL[q.id], c = this.modal(860, 470, '★ ' + D.ko, s.color), x = c.x0, y = c.y0;
    c.add([this.add.image(x + 196, y + 170, D.bg).setDisplaySize(344, 194), txt(this, x + 392, y + 78, forGender(G, D.t), 21, C.ink, { wordWrap: { width: 440 }, lineSpacing: 9 }),
      fitIn(txt(this, x + 392, y + 236, t('chalStat', { s: s.ko, n: Math.floor(this.l.stat[q.id]) }), 18, '#0f7a5a').setOrigin(0, 0.5), 440, 28)]);
    [true, false].forEach((safe, i) => {
      const bx = x + 24 + i * 412, by = y + 290, pr = LIFE.chal.prize * (safe ? 0.7 : 1.5), col = safe ? 0x2f8f88 : C.red;
      c.g.fillStyle(0xffffff).fillRoundedRect(bx, by, 400, 158, 14).lineStyle(2, col).strokeRoundedRect(bx, by, 400, 158, 14);
      c.add([fitIn(txt(this, bx + 200, by + 26, safe ? D.safe : D.bold, 20, C.ink).setOrigin(0.5), 380, 30), fitIn(txt(this, bx + 200, by + 62, t('chalOdds', { p: Math.round(chalChance(G, q.id, safe) * 100), won: won(pr) }), 17, C.mute).setOrigin(0.5), 380, 26),
        button(this, bx + 200, by + 118, 260, 50, t(safe ? 'chalSafe' : 'chalBold'), () => {
          if (slotsLeft(G) < 1) return this.noSlot();
          const r = doChal(G, safe); if (!r) return; this.save();
          const m = [t(r.win ? 'chalWin' : 'chalLose'), won(r.money), r.rep ? t('rep') + ' +' + r.rep : '', r.stat ? s.ko + ' +' + r.stat : ''].filter(Boolean).join('  ·  ');
          if (r.win) sfx('fanfare');
          this.card(D.bg, 'heroH_' + (r.win ? 's' : 'x'), forGender(G, r.text), m, () => { this.render(); this.checkWed(); });
        }, { fill: slotsLeft(G) ? col : 0xb8c4c2, size: 20 })]);
    });
  }

  // 인생 수첩: 결혼 엔딩까지 남은 것
  note(c) {
    if (spouseOf(this.G)) return this.wedNote(c);
    const l = this.l, x = c.x0 + 60, y = c.y0 + 92;
    c.add(txt(this, x, y, t('noteIntro'), 20, C.ink, { wordWrap: { width: 960 }, lineSpacing: 8 }));
    noteRows(this.G).forEach(({ ok, label: a, sub: b }, i) => {
      const yy = y + 84 + i * 82;
      c.g.fillStyle(ok ? 0xe4f6ea : 0xffffff).fillRoundedRect(x, yy, 960, 70, 12).lineStyle(2, ok ? 0x3fbf7f : 0xd8e0de).strokeRoundedRect(x, yy, 960, 70, 12);
      c.add([txt(this, x + 36, yy + 35, ok ? '✔' : '○', 30, ok ? '#1f9a5a' : '#b0bcba').setOrigin(0.5), txt(this, x + 72, yy + 35, a, 22, C.ink).setOrigin(0, 0.5), txt(this, x + 940, yy + 35, b, 18, ok ? '#1f9a5a' : C.mute).setOrigin(1, 0.5)]);
    });
    c.add(txt(this, x, y + 428, l.weds.length ? t('noteWeds', { who: l.weds.map(id => defP(id).ko).join(', ') }) : t('noteTip'), 18, '#8a6a2a', { wordWrap: { width: 960 }, lineSpacing: 6 }));
  }

  /* ---------- 결혼정보회사, 집, 자동차 ---------- */
  agency() {
    const G = this.G, l = this.l, c = this.modal(760, 440, t('pl_agency') + tx(' "반쪽"'), 0xe0507e), x = c.x0, y = c.y0;
    c.g.fillStyle(0xfdeef2).fillRoundedRect(x + 24, y + 80, 200, 334, 12); c.add(this.add.image(x + 124, y + 414, 'manager_s').setOrigin(0.5, 1).setScale(0.54));
    const n = nextIntro(G), say = !l.agency ? t('agJoin') : n.end ? t('agEnd') : n.wait ? t('agWait', { n: n.wait }) : t('agReady');
    const vip = l.agency && vipMember(G), own = vipPerks();   // VIP 회원: VIP 패스를 산 사람만 만나고, 안 산 사람은 프리미엄 상점으로
    c.add(fitIn(txt(this, x + 250, y + 96, say + (vip && own ? '\n\n' + t('agVipSay') : ''), 21, C.ink, { wordWrap: { width: 480 }, lineSpacing: 10 }), 480, vip ? 170 : 232));
    if (vip) c.add(goldCard(this, x + 490, y + (n.id ? 294 : 360), 340, 56, t(own ? 'agVipMeet' : 'agVipLock'), () => {
      if (!own) return openPayShop(this, 950, () => { if (vipPerks()) { this.agency(); this.render(); } });
      const s = takeVip(G, vipPerks()); if (!s) return this.noSlot();
      this.story([s], { scene: 'Life', data: { phone: 'people' } });
    }, { size: 20 }));
    if (!l.agency) c.add(button(this, x + 490, y + 360, 340, 60, t('agJoinBtn', { won: won(LIFE.agency) }), () => { if (!joinAgency(G)) return this.toast(t('noMoney')); sfx('cash'); this.save(); this.agency(); this.render(); }, { fill: G.money >= LIFE.agency ? 0xe0507e : 0xb8c4c2, size: 22 }));
    else if (n.id) c.add(button(this, x + 490, y + 360, 340, 60, t('agMeet'), () => { const s = takeIntro(G); if (!s) return this.noSlot(); this.story([s], { scene: 'Life', data: { phone: 'people' } }); }, { fill: slotsLeft(G) ? 0xe0507e : 0xb8c4c2, size: 22 }));
  }

  estate(kind) {
    const G = this.G, l = this.l, LIST = kind === 'home' ? HOMES : CARS, own = l[kind], n = LIST.length, cw = n === 3 ? 320 : 262, c = this.modal(40 + n * cw, 430, t('pl_' + kind), COL[kind]), y = c.y0 + 74;
    LIST.forEach((v, i) => {
      const x = c.x0 + 20 + i * cw, w = cw - 10, cx = x + w / 2, has = i <= own, can = !has && G.money >= v.price;
      c.g.fillStyle(i === own ? 0xe8f6ec : 0xffffff).fillRoundedRect(x, y, w, 336, 14).lineStyle(2, i === own ? 0x3fbf7f : 0xd8e0de).strokeRoundedRect(x, y, w, 336, 14);
      if (kind === 'home') c.add(this.add.image(cx, y + 88, v.bg).setDisplaySize(w - 24, (w - 24) * 9 / 16));
      else if (this.textures.exists('car' + i)) { c.g.fillStyle(0xe4ecf2).fillRoundedRect(x + 12, y + 12, w - 24, 150, 10); c.add(this.add.image(cx, y + 150, 'car' + i).setOrigin(0.5, 1).setScale(Math.min(1.2, (w - 40) / 180))); }
      else { const g = this.add.graphics(); g.fillStyle(0xe4ecf2).fillRoundedRect(x + 12, y + 12, w - 24, 150, 10); if (v.color) { const s = i === 3; g.fillStyle(v.color).fillRoundedRect(cx - 88, y + 92, 176, 38, 16).fillRoundedRect(cx - (s ? 44 : 52), y + (s ? 72 : 58), s ? 92 : 104, 44, 18); g.fillStyle(0xbcd8e8).fillRoundedRect(cx - 36, y + (s ? 79 : 66), 34, 22, 6).fillRoundedRect(cx + 4, y + (s ? 79 : 66), 34, 22, 6); g.fillStyle(0x23282e).fillCircle(cx - 50, y + 132, 18).fillCircle(cx + 50, y + 132, 18).fillStyle(0xc8d0d8).fillCircle(cx - 50, y + 132, 8).fillCircle(cx + 50, y + 132, 8).fillStyle(0xfff0b8).fillCircle(cx + 82, y + 106, 6); } else { g.fillStyle(0x3a9a5a).fillRoundedRect(cx - 80, y + 46, 160, 82, 12).fillStyle(0xd8f0e0).fillRect(cx - 68, y + 58, 136, 28); g.fillStyle(0x23282e).fillCircle(cx - 46, y + 130, 15).fillCircle(cx + 46, y + 130, 15); } c.add(g); }
      const ty = kind === 'home' ? 190 : 182;
      c.add([txt(this, cx, y + ty, v.ko, 22, C.ink).setOrigin(0.5), txt(this, cx, y + ty + 44, v.desc, 15, C.mute, { align: 'center', wordWrap: { width: w - 24 }, lineSpacing: 3 }).setOrigin(0.5)]);
      if (v.price) c.add(txt(this, cx, y + ty + 82, won(v.price), 19, '#c4261f').setOrigin(0.5));
      c.add(button(this, cx, y + 306, w - 60, 44, i === own ? t('ownNow') : has ? t('ownPast') : t('buy'), () => {
        if (has) return; if (!(kind === 'home' ? buyHome : buyCar)(G, i)) return this.toast(t('noMoney'));
        sfx('fanfare'); this.save();
        if (i === n - 1) return this.story([kind === 'home' ? 'home3' : 'car3'], { scene: 'Life', data: { richDone: marryCond(G).apt && marryCond(G).car } });
        this.render(); this.estate(kind); this.toast(t(kind === 'home' ? 'homeDone' : 'carDone', { ko: v.ko }));
      }, { fill: i === own ? 0x3fbf7f : can ? COL[kind] : 0xb8c4c2, size: 19 }));
      if (i === n - 1) c.add([this.add.graphics().fillStyle(0xf2c94c).fillRoundedRect(x + w - 146, y - 15, 140, 32, 16), fitIn(txt(this, x + w - 76, y + 1, t('noteGoal'), 15, '#5a3f00').setOrigin(0.5), 128, 28)]);   // 인생 수첩 조건(한강뷰·스포츠카). 맨 나중에 넣어야 그림에 안 가린다
    });
  }

  /* ---------- 청혼 ---------- */
  checkWed() { const m = askMarry(this.G); if (m && this.scene.isActive()) this.askWed(m); }
  askWed(id) {
    const d = defP(id), c = this.modal(760, 420, t('wedTitle'), C.red), x = c.x0, y = c.y0; sfx('fanfare');
    c.g.fillStyle(0xfdeef2).fillRoundedRect(x + 24, y + 80, 220, 314, 12); c.add(this.add.image(x + 134, y + 394, partnerTex(id) + '_b').setOrigin(0.5, 1).setScale(0.58));
    c.add([txt(this, x + 500, y + 140, t('wedQ', { who: d.ko }), 30, C.ink, { align: 'center', wordWrap: { width: 470 }, lineSpacing: 10 }).setOrigin(0.5), txt(this, x + 500, y + 222, t('wedQs'), 17, C.mute, { align: 'center', wordWrap: { width: 470 }, lineSpacing: 6 }).setOrigin(0.5),
      button(this, x + 500, y + 296, 400, 58, t('wedYes'), () => this.prepare(id), { fill: C.red, size: 24 }), button(this, x + 500, y + 362, 400, 50, t('wedNo'), () => { declineMarry(this.G, id); this.story(['notyet'], { scene: 'Life', data: {} }, partnerVars(id, this.G)); }, { fill: 0x5b726f, size: 20 })]);
  }
  // 신혼 수첩: 지난 이야기와 '청혼 전으로 돌아가기'
  wedNote(c) {
    const G = this.G, sp = spouseOf(G), d = defP(sp.id), x = c.x0 + 60, y = c.y0 + 84, nx = NW[sp.ep], im = this.add.image(x + 130, y + 470, partnerTex(sp.id) + '_b').setOrigin(0.5, 1);
    c.g.fillStyle(0xfdeef2).fillRoundedRect(x, y, 260, 470, 14); im.setScale(Math.min(0.72, 440 / im.height)); c.add(im);
    c.add([txt(this, x + 300, y + 20, t('spTitle', { who: d.ko, n: Math.max(1, wedWeeks(G)) }), 30, '#e0507e'), txt(this, x + 300, y + 78, t('spInfo'), 20, C.ink, { wordWrap: { width: 640 }, lineSpacing: 10 }),
      txt(this, x + 300, y + 262, nx ? t('spNext', { n: Math.max(1, nx - wedWeeks(G)) }) : t('spAll'), 19, '#0f7a5a', { wordWrap: { width: 640 }, lineSpacing: 6 }),
      button(this, x + 480, y + 400, 360, 54, t('spUndo'), () => this.undoAsk(), { fill: 0x5b726f, size: 20 }), txt(this, x + 300, y + 438, t('spUndoSub'), 15, C.mute, { wordWrap: { width: 640 } })]);
  }
  undoAsk() {
    const c = this.modal(640, 270, t('spUndo'), 0x5b726f);
    c.add([txt(this, W / 2, c.y0 + 120, t('spUndoQ'), 21, C.ink, { align: 'center', lineSpacing: 8, wordWrap: { width: 580 } }).setOrigin(0.5),
      button(this, W / 2 - 130, c.y0 + 216, 240, 54, t('spUndoYes'), () => { undoWed(this.G); this.save(); this.close(); }, { fill: C.red, size: 20 }), button(this, W / 2 + 130, c.y0 + 216, 220, 54, t('spUndoNo'), () => this.phone('note'), { fill: 0x2f8f88, size: 20 })]);
  }

  // 프러포즈 준비 (M22): 장소 · 반지 · 한마디
  prepare(id, opt = baseOpt()) {
    const G = this.G, c = this.modal(1100, 640, t('prepTitle', { who: defP(id).ko }), 0xe0507e), x = c.x0 + 24, y = c.y0 + 66; this.prepOpt = opt;
    const row = (key, title, list, yy, h, cw, draw) => {
      c.add(txt(this, x, yy, title, 19, '#e0507e').setOrigin(0, 0.5));
      list.forEach((v, i) => {
        const bx = x + i * (cw + 12), by = yy + 18, on = opt[key] === v.id, ok = key !== 'ring' || ringOk(G, v);
        c.g.fillStyle(on ? 0xfde4ec : 0xffffff).fillRoundedRect(bx, by, cw, h, 12).lineStyle(on ? 4 : 2, on ? 0xe0507e : 0xd8e0de).strokeRoundedRect(bx, by, cw, h, 12);
        draw(v, bx, by, cw, h, ok);
        const z = this.add.zone(bx + cw / 2, by + h / 2, cw, h).setInteractive({ useHandCursor: true }); z.on('pointerdown', () => { if (!ok) return this.toast(t('noMoney')); sfx('click'); this.prepare(id, { ...opt, [key]: v.id }); }); c.add(z);
      });
    };
    const own = proposeVars(id, G).bg, fit = (o, w, h) => fitIn(o, w, h);
    row('place', t('prepPlace'), PLACES4, y + 6, 146, 254, (v, bx, by, cw) => { c.add([this.add.image(bx + cw / 2, by + 48, v.bg || own).setDisplaySize(cw - 16, 82), fit(txt(this, bx + cw / 2, by + 106, v.ko, 19, C.ink).setOrigin(0.5), cw - 14, 26), fit(txt(this, bx + cw / 2, by + 129, v.desc, 14, C.mute).setOrigin(0.5), cw - 14, 20)]); });
    row('ring', t('prepRing'), RINGS, y + 194, 134, 342, (v, bx, by, cw, h, ok) => { const r = drawRing(this, bx + 66, by + 68, 0.68, v.id); if (!ok) r.setAlpha(0.35); c.add([r, fit(txt(this, bx + 134, by + 32, v.ko, 21, C.ink).setOrigin(0, 0.5), 196, 28), fit(txt(this, bx + 134, by + 64, v.desc, 14, C.mute, { wordWrap: { width: 196 } }).setOrigin(0, 0.5), 200, 38), fit(txt(this, bx + 134, by + 104, won(v.price), 18, ok ? '#c4261f' : '#b0bcba').setOrigin(0, 0.5), 196, 26)]); });
    row('word', t('prepWord'), WORDS, y + 370, 78, 342, (v, bx, by, cw) => { c.add([fit(txt(this, bx + cw / 2, by + 27, v.ko, 20, C.ink).setOrigin(0.5), cw - 16, 28), fit(txt(this, bx + cw / 2, by + 55, v.desc, 15, C.mute).setOrigin(0.5), cw - 16, 22)]); });
    c.add([fit(txt(this, x, y + 516, t('prepHint'), 16, '#8a6a2a', { wordWrap: { width: 620 }, lineSpacing: 4 }).setOrigin(0, 0.5), 640, 50), button(this, x + 880, y + 514, 340, 62, t('prepGo'), () => this.marry(id, opt), { fill: C.red, size: 24 })]);
  }

  // 결혼: 저장은 청혼 직전 상태로 남긴다 (엔딩 뒤에 이어서 할 수 있게)
  marry(id, opt = baseOpt()) {
    const G = this.G, p = this.l.love[id]; p.ended = true; p.no = 0; this.l.ring = opt.ring; this.l.promise = null; if (!this.l.weds.includes(id)) this.l.weds.push(id);
    this.save(); ensureWed(this, id);
    const v = proposeVars(id, G, opt); markS4('wed_' + id, G, v);
    this.scene.start('Story', { script: 'propose', vars: v, then: { script: 'wedding', vars: v, then: { scene: 'Ending', data: { id } } } });
  }

  goPlan() {
    const n = slotsLeft(this.G), go = () => { this.G.phase = 'plan'; this.save(); this.scene.start('Plan4', {}); };
    if (!n) return go();
    const pm = promiseNow(this.G), c = this.modal(620, 260, t('restTitle'), 0x2f8f88);
    c.add([txt(this, W / 2, c.y0 + 116, (pm ? t('promWarn', { who: defP(pm).ko }) + '\n' : '') + t('restAsk', { n, h: n * LIFE.rest }), 21, C.ink, { align: 'center', lineSpacing: 8 }).setOrigin(0.5),
      button(this, W / 2 - 130, c.y0 + 206, 240, 54, t('restYes'), () => { restAll(this.G); go(); }, { fill: C.red, size: 20 }), button(this, W / 2 + 130, c.y0 + 206, 220, 54, t('restNo'), () => this.close(), { fill: 0x5b726f, size: 20 })]);
  }

  devPanel() {
    const G = this.G, l = this.l, c = this.modal(800, 340, t('devTitle'), 0x8a2a2a), done = () => { this.save(); this.scene.restart({}); };
    [[t('dev4Money'), () => { G.money += 10000000; }], [t('dev4Stat'), () => STATS.forEach(s => { l.stat[s.id] = Math.min(100, l.stat[s.id] + 20); })], [t('dev4Aff'), () => Object.values(l.love).forEach(p => { p.aff = Math.min(100, p.aff + 20); })], [t('dev4Slot'), () => { l.used = 0; }]]
      .forEach(([ko, cb], i) => c.add(button(this, W / 2 + (i % 2 ? 190 : -190), c.y0 + 110 + Math.floor(i / 2) * 70, 360, 54, ko, () => { cb(); done(); }, { fill: 0x8a2a2a, size: 19 })));
  }
}
