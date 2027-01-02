// 4단계 한 주 영업 = 동료 지휘 + 사건 해결
// 월~토 하루 30초씩. 처방 손님은 접수에서 처방전을 내고 투약에서 약을 받는다. 처방전은 조제실에 쌓였다가 약 봉투가 되어 투약으로 간다.
// 자리(접수·조제실·투약·일반약·재고)마다 밀린 정도가 보이고, 사장은
//  ① 동료를 끌어서 줄이 긴 자리로 옮기고(그날만)  ② 가끔 뜨는 사건 ❗를 눌러 해결한다.
// 손님 흐름 계산은 src/systems/command.js, 정산은 src/systems/week.js
import { needArt } from '../artfiles.js';
import { sceneKeys } from '../artneeds.js';
import { t, getLang } from '../i18n.js';
import { W, H, C, txt, won, button, fitIn } from '../ui.js';
// 이름표: 영어는 성을 빼고 이름만(Choi Dajeong → Dajeong). 'Mrs. Oh'처럼 호칭이 붙은 이름은 그대로
const tagName = s => getLang() === 'en' && / /.test(s) && !/^(Mrs|Mr|Ms|Dr)\./.test(s) ? s.split(' ').pop() : s;
import { DAYS, PEOPLE } from '../../data/people4.js';
import { incOf } from '../../data/incidents4.js';
import { eventEffect, bossOf } from '../systems/hr.js';
import { settleWeek, startWeek, rollEvents, eventOf, newsOf4, statOf, weekStock, dayDone, WK } from '../systems/week.js';
import { CMD, STATIONS, canWork, startDay, tick, move, waitAt, powerAt, liveInc, lateInc, resolveInc, incRec, endDay, suggest, runDay, canSkill, useSkill, leadToday, bossAuto, bossSkillAuto } from '../systems/command.js';
import { newLifeWeek, defP } from '../systems/life.js';
import { visitDay } from '../systems/life22.js';
import { ensureArt5, partnerTex } from '../art5.js';
import { ensureArt4, texOf, ensureFlowArt } from '../art4.js';
import { LOOKS } from '../art.js';
import { bgm, sfx } from '../audio.js';
import { vipPerks, buyOn } from '../ads.js';
import { weekTags, pickReviews } from '../systems/reviews.js';
import { mailOf, rollLetter } from '../systems/mail.js';
import { achState, award } from '../systems/achieve.js';
import { reviewPanel } from '../reviewpanel.js';
import { doubleButton } from '../doublebtn.js';
import { openPayShop } from '../payshop.js';

// 팀장(관리 약사·실장)의 추천: 돈·평판·만족도·숙련도를 대충 견줘 더 나은 쪽 (큰 돌발 상황용)
const worth = O => (O.money || 0) / 300000 + (O.rep || 0) * 30 + (O.sat || 0) * 0.25 + (O.all || 0) * 0.8 + (O.skill || 0) * 0.4;
const K = 0.6;
// 자리 칸 (화면 좌표)
const BOX = {
  otc: { x: 380, y: 74, w: 530, h: 224 }, stock: { x: 940, y: 74, w: 316, h: 224 },
  desk: { x: 24, y: 318, w: 330, h: 284 }, rx: { x: 380, y: 318, w: 530, h: 284 }, give: { x: 940, y: 318, w: 316, h: 284 },
};
const COL = { desk: 0x8a5ac0, rx: 0xe0574f, give: 0x3a78c8, otc: 0x3f9a6a, stock: 0xd0742a };
const inBox = (b, x, y) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;

export class Week4 extends Phaser.Scene {
  constructor() { super('Week4'); }
  preload() { needArt(this, sceneKeys(this.registry.get('G'), 'Week4')); }   // 이 화면에 필요한 큰 그림만 기다린다

  create() {
    const G = this.G = this.registry.get('G'), s = this.s = G.s4;
    ensureArt4(this); ensureFlowArt(this);
    // 장면 객체는 다시 쓰이므로 매번 새로
    this.d = 0; this.day = null; this.left = weekStock(G); this.res = { days: [], left: this.left };
    this.speed = Math.min(2, this.registry.get('speed4') || 1); this.paused = false; this.awayBox = null; this.wait = false; this.over = false; this.earned = 0;
    this.spr = {}; this.incUI = {}; this.pick = null; this.hintT = 0; this.drag = null; this.sug = null; this.moves = 0; this.flying = 0;
    this.evs = rollEvents(G, Math.random);
    this.add.image(W / 2, H / 2, 'bg_big');
    this.add.rectangle(W / 2, H / 2, W, H, 0xf4f8f7, 0.12);
    this.makeBoxes(); this.makeHUD();
    this.layer = this.add.container(0, 0).setDepth(20);
    this.setupDrag();
    bgm('shop');
    this.cameras.main.fadeIn(300, 0, 0, 0);
    this.beginDay();
    if (!G.hints.cmd4) this.tutorial();
  }

  /* ---------- 화면 틀 ---------- */
  makeBoxes() {
    this.boxG = this.add.graphics().setDepth(5); this.hiG = this.add.graphics().setDepth(6);
    this.boxUI = {};
    for (const st of STATIONS) {
      const b = BOX[st.id], kinds = Object.keys(st.roles).map(k => t(k === 'ph' ? 'cmdPh' : 'cmdSt')).join('·');
      const title = txt(this, b.x + 16, b.y + 22, t('cmdSt_' + st.id), 24, '#ffffff').setOrigin(0, 0.5).setDepth(8);
      txt(this, b.x + 24 + title.width, b.y + 24, kinds, 15, '#ffffffcc').setOrigin(0, 0.5).setDepth(8);
      const info = txt(this, b.x + b.w - 14, b.y + 23, '', 17, '#ffffff').setOrigin(1, 0.5).setDepth(8);
      const more = txt(this, 0, 0, '', 17, C.mute).setOrigin(0, 0.5).setDepth(8);
      this.boxUI[st.id] = { title, info, more, q: [] };
    }
    // 처방 손님 흐름 화살표 (접수 → 조제실 → 투약)
    const a = this.add.graphics().setDepth(7); a.fillStyle(0x0e4f50, 0.7);
    [[354, 460], [910, 460]].forEach(([x, y]) => a.fillTriangle(x + 4, y - 14, x + 4, y + 14, x + 24, y));
    // 화살표 위: 접수 → 조제실은 처방전, 조제실 → 투약은 약 봉투
    this.add.image(367, 428, 'rxslip').setScale(0.55).setDepth(7); this.add.image(923, 428, 'medbag').setScale(0.55).setDepth(7);
    // 왼쪽 위: 오늘 카드
    const g = this.add.graphics().setDepth(5); g.fillStyle(0x0e4f50, 0.92).fillRoundedRect(24, 74, 330, 224, 16);
    this.todayTx = txt(this, 44, 102, '', 26, '#ffd27a').setOrigin(0, 0.5).setDepth(8);
    this.custTx = txt(this, 44, 142, '', 19, '#ffffff').setDepth(8).setOrigin(0, 0.5);
    this.servTx = txt(this, 44, 174, '', 19, '#9be0c0').setDepth(8).setOrigin(0, 0.5);
    this.lostTx = txt(this, 44, 206, '', 19, '#ffb0a0').setDepth(8).setOrigin(0, 0.5);
    txt(this, 44, 258, t('cmdHow'), 15, '#bfe0da', { wordWrap: { width: 296 }, lineSpacing: 3 }).setDepth(8).setOrigin(0, 0.5);
  }

  makeHUD() {
    const g = this.add.graphics().setDepth(50);
    g.fillStyle(0x0b2f30, 0.95).fillRect(0, 0, W, 58);
    txt(this, 18, 29, t('p4Week', { n: this.s.week }), 25, '#ffffff').setOrigin(0, 0.5).setDepth(51);
    this.dayTx = DAYS.map((d, i) => txt(this, 190 + i * 46, 29, d, 23, '#6f9a96').setOrigin(0.5).setDepth(51));
    this.bar = this.add.graphics().setDepth(51);
    this.hMoney = txt(this, 500, 29, '', 24, '#ffffff').setOrigin(0, 0.5).setDepth(51);
    this.spBtns = [1, 2].map((v, i) => button(this, 900 + i * 58, 29, 52, 38, 'x' + v, () => this.setSpeed(v), { fill: 0x2f8f88, size: 19, room: { l: i ? 3 : 44, r: 3, down: 80 } }).setDepth(52));
    this.pauseBtn = button(this, 1018, 29, 52, 38, '❚❚', () => this.togglePause(), { fill: 0x2f8f88, size: 17, room: { l: 4, r: 38, down: 80 } }).setDepth(52);
    this.makeSkip();
    // 아래: 힌트 한 줄과 병원 소식
    const n = newsOf4(this.s.news);
    g.fillStyle(0x0b2f30, 0.9).fillRoundedRect(24, 614, 1232, 44, 12).fillStyle(0x0b2f30, 0.8).fillRoundedRect(24, 666, 1232, 42, 12);
    this.hintTx = txt(this, 44, 636, '', 19, '#ffd27a').setOrigin(0, 0.5).setDepth(51);
    txt(this, 44, 687, t('cmdNews') + '  ' + n.ko + ' · ' + n.desc, 17, '#bfe0da').setOrigin(0, 0.5).setDepth(51);
    this.skBtn = {};
    ['ph', 'st'].filter(k => bossOf(this.s, k)).forEach((k, i, a) => {
      this.skBtn[k] = button(this, 1170 - (a.length - 1 - i) * 178, 687, 168, 34, '', () => this.skill(k), { fill: 0xc9801a, size: 16 }).setDepth(52);
    });
    this.holdTx = txt(this, W / 2, 308, '', 19, '#ffffff', { backgroundColor: '#c9801aee', padding: { x: 16, y: 6 } }).setOrigin(0.5).setDepth(96).setVisible(false);
    this.setSpeed(this.speed);
  }
  // 남은 날 자동으로: VIP 패스·개발자 모드만. 휴대폰 앱에서 안 산 사람은 🔒 (누르면 VIP 패스 안내), 웹은 숨김
  makeSkip() {
    this.skipBtn?.destroy(); this.skipBtn = null;
    if (vipPerks()) this.skipBtn = button(this, 1176, 29, 180, 38, t('cmdSkip'), () => this.skipAll(), { fill: 0x5b726f, size: 16 }).setDepth(52);
    else if (buyOn()) this.skipBtn = button(this, 1176, 29, 180, 38, '🔒 ' + t('cmdSkip'), () => this.vipLocked(), { fill: 0x5a2398, size: 16, stroke: 0xe8c15a }).setDepth(52);
  }
  vipLocked() {
    if (this.over || this.wait) return;
    this.wait = true;
    openPayShop(this, 400, () => { this.wait = false; this.makeSkip(); });
  }
  setSpeed(v) { this.speed = v; this.registry.set('speed4', v); this.spBtns.forEach((b, i) => b.setAlpha([1, 2][i] === v ? 1 : 0.5)); }
  togglePause(v = !this.paused) { this.paused = v; this.pauseBtn.label.setText(v || this.held ? '▶' : '❚❚'); if (v) this.flash(t('cmdPaused')); else { this.awayBox?.destroy(); this.awayBox = null; } }
  // 다른 앱에 다녀온 뒤: 멈춰 있다는 것을 크게 알려 주고, 누르면 이어서 한다. 창이 떠 있을 때는 이미 시간이 멈춰 있다
  autoPause() {
    if (this.paused || this.over || this.wait) return;
    this.togglePause(true);
    const c = this.awayBox = this.add.container(0, 0).setDepth(3000), g = this.add.graphics();
    g.fillStyle(0xffffff).fillRoundedRect(W / 2 - 260, 210, 520, 270, 22);
    c.add([this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.6).setInteractive(), g, txt(this, W / 2, 276, t('pauseTitle'), 44, C.houseCss).setOrigin(0.5), txt(this, W / 2, 324, t('pauseSub'), 18, C.mute).setOrigin(0.5),
      button(this, W / 2, 404, 320, 60, t('pauseResume'), () => this.togglePause(false), { fill: C.red, size: 26 })]);
  }

  // 팀장 특기 버튼: 쓸 수 있음 / 오늘 휴무 / 썼어요
  skillBtns() {
    for (const k in this.skBtn) {
      const b = this.skBtn[k], ok = this.day && canSkill(this.G, this.day, k), off = this.day && !leadToday(this.G, this.day, k);
      b.label.setText(off ? t('skOff_' + k) : this.day?.skill[k] ? t('skUsed_' + k) : t('sk_' + k)); b.setAlpha(ok ? 1 : 0.5);
    }
  }
  bossHint(ms) {
    if (!Object.keys(this.skBtn).length || this.G.hints.boss4) return;
    this.G.hints.boss4 = 1; this.time.delayedCall(ms, () => this.flash(t('skFirst'), '#ffd27a'));
  }
  skill(k) {
    const day = this.day; if (!day || this.wait || this.over) return;
    const lead = leadToday(this.G, day, k);
    if (!lead) return this.flash(t('skOffMsg', { who: PEOPLE[bossOf(this.s, k).id].ko }), '#ffb0a0');
    if (!useSkill(this.G, day, k)) return this.flash(t('skUsedMsg'), '#ffb0a0');
    sfx('fanfare'); this.skillBtns();
    this.say(lead.id, t('skSay_' + k), 2200);
  }
  // 동료 머리 위 말풍선
  say(id, m, ms = 1800) {
    const o = this.spr[id]; if (!o) return;
    this.bub ||= {}; this.bub[id]?.destroy();
    const b = this.bub[id] = txt(this, Math.max(172, Math.min(W - 172, o.x)), o.y - o.im.displayHeight - 22, PEOPLE[id].ko + ': ' + m, 17, C.ink, { backgroundColor: '#fff6d8', padding: { x: 10, y: 6 }, wordWrap: { width: 300 } }).setOrigin(0.5, 1).setDepth(97);
    this.tweens.add({ targets: b, alpha: 0, delay: ms, duration: 400, onComplete: () => b.destroy() });
  }

  /* ---------- 첫 영업 전 안내 (직접 해 보기) ----------
  // 시간이 멈춘 채로 한 단계씩: ① 손님 흐름 ② 일손 막대·빨간 칸 ③ 동료 직접 옮기기 ④ ❗ 눌러 보기 ⑤ 팀장 특기(있을 때) ⑥ 빠르기·멈춤
  // 모두 this.tutBox 안에 그린다 (시험은 tutBox를 지우고 wait=false로 건너뛴다) */
  tutorial() {
    this.wait = true;
    const c = this.tutBox = this.add.container(0, 0).setDepth(300);
    this.tutTw = [];
    c.once('destroy', () => { this.tutTw.forEach(tw => tw.remove()); this.tutTw = []; this.tutDrag = false; });
    const day = this.day, crew = day?.crew || [];
    // 옮겨 볼 동료: 지금 자리 말고 일할 수 있는 칸이 있는 사람 (조제실로 갈 수 있으면 조제실)
    let mv = null;
    for (const cw of [...crew.filter(x => x.id !== 'me'), ...crew.filter(x => x.id === 'me')]) {
      const to = ['rx', 'give', 'desk', 'otc', 'stock'].find(st => st !== cw.st && canWork(cw.id, st));
      if (to) { mv = { id: cw.id, to }; break; }
    }
    this.tutSteps = ['flow', 'bars', mv && 'move', 'inc', Object.keys(this.skBtn).length && 'boss', 'speed'].filter(Boolean);
    this.tutMv = mv;
    this.tutShow(0);
  }
  tutShow(i) {
    const c = this.tutBox; if (!c?.active) return;
    this.tutTw.forEach(tw => tw.remove()); this.tutTw = [];
    c.removeAll(true);
    this.tutI = i; this.tutDrag = false; this.tutFollow = null;
    const k = this.tutSteps[i], n = this.tutSteps.length, last = i === n - 1;
    const dim = (x, y, w, h) => {   // 구멍 하나 남기고 어둡게 (누르기는 막지 않음)
      const g = this.add.graphics(); g.fillStyle(0x001a1a, 0.58);
      g.fillRect(0, 0, W, y).fillRect(0, y + h, W, H - y - h).fillRect(0, y, x, h).fillRect(x + w, y, W - x - w, h);
      const ring = this.add.graphics(); ring.lineStyle(5, 0xffd27a).strokeRoundedRect(x, y, w, h, 16); c.add([g, ring]);
      this.tutTw.push(this.tweens.add({ targets: ring, alpha: { from: 1, to: 0.35 }, yoyo: true, repeat: -1, duration: 600 }));
    };
    const B2 = id => { const b = BOX[id]; return [b.x - 8, b.y - 8, b.w + 16, b.h + 16]; };
    let where = 'top', body = '', mode = 'next';
    if (k === 'flow') { dim(14, 308, 1252, 304); body = t('cmdT1'); }
    else if (k === 'bars') { dim(...B2('rx')); body = t('cmdT2'); }
    else if (k === 'move') {
      const mv = this.tutMv, o = this.spr[mv.id], b = BOX[mv.to];
      mode = 'move'; where = 'card'; this.tutDrag = true;
      body = mv.id === 'me' ? t('cmdT3me', { st: t('cmdSt_' + mv.to) }) : t('cmdT3', { who: PEOPLE[mv.id].ko, st: t('cmdSt_' + mv.to) });
      const g = this.add.graphics(); g.lineStyle(7, 0x3fd08a).strokeRoundedRect(b.x - 4, b.y - 4, b.w + 8, b.h + 8, 18);
      const ring = this.add.graphics(); ring.lineStyle(4, 0xffd27a).strokeEllipse(0, 0, 84, 30).strokeCircle(0, -60, 54);
      const hand = txt(this, 0, 0, '👆', 46, '#ffffff').setOrigin(0.3, 0);
      c.add([g, ring, hand]);
      const follow = () => { if (o?.active) ring.setPosition(o.x, o.y); };
      follow(); this.tutFollow = follow;
      this.tutTw.push(this.tweens.add({ targets: [g, ring], alpha: { from: 1, to: 0.4 }, yoyo: true, repeat: -1, duration: 500 }));
      const ex = b.x + b.w / 2, ey = b.y + b.h / 2;
      this.tutTw.push(this.tweens.add({ targets: hand, x: { from: o.x, to: ex }, y: { from: o.y - 50, to: ey }, alpha: { from: 1, to: 0.2 }, duration: 1500, repeat: -1, repeatDelay: 300, ease: 'Sine.inOut' }));
    } else if (k === 'inc') {
      mode = 'tap';
      const b = BOX.rx, x = b.x + b.w * 0.6, y = b.y + 22;
      dim(x - 54, y - 54, 108, 108);
      const o = this.add.container(x, y), g = this.add.graphics();
      g.fillStyle(0xe0312b).fillCircle(0, 0, 28).lineStyle(4, 0xffffff).strokeCircle(0, 0, 28);
      o.add([g, txt(this, 0, 1, '!', 36, '#ffffff').setOrigin(0.5)]);
      const z = this.add.zone(0, 0, 80, 80).setInteractive({ useHandCursor: true }); o.add(z);
      z.on('pointerdown', (p, lx, ly, ev) => { ev?.stopPropagation?.(); sfx('coin'); this.flash(t('cmdT4ok'), '#9be0c0'); this.tutShow(i + 1); });
      c.add(o); this.tutInc = z;
      this.tutTw.push(this.tweens.add({ targets: o, y: y - 6, yoyo: true, repeat: -1, duration: 420 }));
      body = t('cmdT4');
    } else if (k === 'boss') {
      const xs = Object.values(this.skBtn).map(o => o.x);
      dim(Math.min(...xs) - 96, 662, Math.max(...xs) - Math.min(...xs) + 192, 50); body = t('cmdT5'); where = 'mid';
    } else if (k === 'speed') {
      dim(860, 4, 410, 50); body = t('cmdT6') + (vipPerks() ? ' ' + t('cmdT6vip') : '');
    }
    // 설명 상자
    const R = where === 'card' ? [18, 68, 342, 240] : where === 'mid' ? [W / 2 - 430, 330, 860, 220] : [W / 2 - 430, 70, 860, 228];
    const [px, py, pw, ph] = R, pg = this.add.graphics();
    pg.fillStyle(0x0b2f30, 0.97).fillRoundedRect(px, py, pw, ph, 18).lineStyle(3, 0xffd27a).strokeRoundedRect(px, py, pw, ph, 18);
    const head = txt(this, px + 20, py + 24, t('cmdTutT'), where === 'card' ? 19 : 22, '#ffd27a').setOrigin(0, 0.5);
    const step = txt(this, px + pw - 18, py + 24, t('cmdTutStep', { n: i + 1, m: n }), 17, '#9fc9c3').setOrigin(1, 0.5);
    const tx = txt(this, px + 20, py + 48, body, where === 'card' ? 18 : 21, '#ffffff', { wordWrap: { width: pw - 40 }, lineSpacing: 6 });
    c.add([pg, head, step, tx]);
    if (mode === 'next') c.add(button(this, px + pw - 110, py + ph - 34, 190, 48, last ? t('cmdTutGo') : t('cmdTutNext'), () => last ? this.tutDone() : this.tutShow(i + 1), { fill: last ? C.red : 0x2f8f88, size: 21 }));
    // 다음 단계로 넘어가며 상자가 살짝 떠오르기
    this.tutTw.push(this.tweens.add({ targets: [pg, head, step, tx], alpha: { from: 0, to: 1 }, duration: 200 }));
  }
  tutMoved() {
    if (!this.tutBox?.active || this.tutSteps?.[this.tutI] !== 'move') return;
    this.flash(t('cmdT3ok'), '#9be0c0');
    this.time.delayedCall(500, () => this.tutShow(this.tutI + 1));
  }
  tutDone() {
    this.G.hints.cmd4 = 1;
    this.tutBox?.destroy(); this.tutBox = null; this.tutDrag = false;
    this.wait = false; this.bossHint(600);
  }

  beginDay() {
    this.day = startDay(this.G, this.d); this.day.fly = [];
    for (const k in this.spr) this.spr[k].destroy(); this.spr = {};
    for (const k in this.incUI) this.incUI[k].destroy(); this.incUI = {};
    this.pick = null;
    for (const c of this.day.crew) this.spr[c.id] = this.makeWorker(c);
    this.layout(true);
    this.dayTx.forEach((tx, i) => tx.setColor(i === this.d ? '#ffd27a' : i < this.d ? '#bfe0da' : '#6f9a96').setScale(i === this.d ? 1.2 : 1));
    this.todayTx.setText(t('cmdToday', { d: DAYS[this.d] }));
    this.paint(); this.guest();
    this.banner(t('dayLong', { d: DAYS[this.d] }) + '  ·  ' + t('cmdExpect', { n: this.day.N }));
    this.skillBtns();
    if (this.G.hints.cmd4) this.bossHint(1300);
  }

  // 신혼: 배우자가 놀러 온 날. 오늘 카드 옆에 서서 손님들을 웃겨 준다 (손님이 덜 지친다)
  guest() {
    this.guestIm?.destroy(); this.guestIm = null;
    if (!visitDay(this.G, this.d)) return;
    ensureArt5(this);
    const id = this.G.s4.life.spouse.id, im = this.guestIm = this.add.image(290, 240, partnerTex(id) + '_s').setOrigin(0.5, 1).setDepth(8);
    im.setScale(150 / im.height); this.tweens.add({ targets: im, y: 235, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.flash(t('spVisit', { who: defP(id).ko }), '#ffd1df');
  }

  makeWorker(c) {
    const me = c.id === 'me', df = me ? null : PEOPLE[c.id], o = this.add.container(0, 0);
    const im = this.add.image(0, 0, me ? 'pharm' : texOf(c.id) + '_walk').setOrigin(0.5, 1).setScale(K * (me ? 1.05 : 1));
    const tag = txt(this, 0, 10, me ? t('cmdMe') : tagName(df.ko), 13, '#ffffff', { backgroundColor: me ? '#c4382ecc' : c.p.boss ? '#c9801acc' : df.kind === 'ph' ? '#2f5a9acc' : '#2f8f78cc', padding: { x: 5, y: 2 } }).setOrigin(0.5);
    const mark = txt(this, 18, -80, '', 22, '#3a78c8', { stroke: '#ffffff', strokeThickness: 4 }).setOrigin(0.5);
    const ring = this.add.graphics(); ring.lineStyle(3, 0xffd27a).strokeEllipse(0, 2, 58, 18); ring.setVisible(false);
    fitIn(tag, 84, 30);
    o.add([ring, im, tag, mark]); o.im = im; o.mark = mark; o.ring = ring; o.cid = c.id;
    // 잡는 범위: 머리 위부터 이름표 아래까지. 컨테이너 판정 좌표는 (크기/2)만큼 밀려 있어서 그만큼 더해 준다
    const hw = 72, top = -im.displayHeight - 14, hh = 24 - top;
    o.setSize(hw, hh); o.setInteractive(new Phaser.Geom.Rectangle(0, top + hh / 2, hw, hh), Phaser.Geom.Rectangle.Contains);
    o.input.cursor = 'grab';
    this.input.setDraggable(o);
    this.layer.add(o);
    return o;
  }

  // 자리마다 사람을 줄 세운다
  layout(now) {
    const by = {};
    for (const c of this.day.crew) (by[c.st] ||= []).push(c);
    for (const st in by) {
      const b = BOX[st], L = by[st], step = Math.min(56, (b.w - 44) / Math.max(1, L.length));
      L.forEach((c, i) => {
        const o = this.spr[c.id]; if (!o || o === this.drag) return;
        const x = b.x + 36 + step * i, y = b.y + b.h - 26;
        if (o.tx === x && o.ty === y) return;
        o.tx = x; o.ty = y;
        if (now) o.setPosition(x, y);
        else this.tweens.add({ targets: o, x, y, duration: CMD.walk * 900 / this.speed, ease: 'Sine.inOut' });
      });
    }
  }

  setupDrag() {
    this.input.on('dragstart', (p, o) => { if ((this.wait && !this.tutDrag) || this.over || !this.day) return; this.drag = o; this.layer.bringToTop(o); this.showAllowed(o.cid); this.hold(); });
    this.input.on('drag', (p, o, x, y) => { if (this.drag === o) o.setPosition(x, y); });
    this.input.on('dragend', (p, o) => {
      if (this.drag !== o) return;
      this.drag = null; this.hiG.clear(); this.hold();
      const far = Math.hypot(p.x - p.downX, p.y - p.downY) >= 12, st = far && STATIONS.find(x => inBox(BOX[x.id], p.x, p.y));
      if (st && this.tryMove(o.cid, st.id)) return;
      o.tx = null; this.layout();
      if (!far) this.select(o.cid);   // 거의 안 움직였으면 '고르기' (그다음 자리를 누르면 옮김)
    });
    this.input.on('pointerdown', (p, over) => {
      if (!this.pick || over.length || (this.wait && !this.tutDrag) || !this.day) return;
      const st = STATIONS.find(x => inBox(BOX[x.id], p.x, p.y));
      if (st) this.tryMove(this.pick, st.id); else this.select(null);
    });
  }
  select(id) {
    this.pick = id && this.pick !== id ? id : null;
    this.hiG.clear(); if (this.pick) this.showAllowed(this.pick);
    for (const k in this.spr) this.spr[k].im.setTint(k === this.pick ? 0xfff2a0 : 0xffffff);
    this.hold();
    if (this.pick) this.flash(this.pick === 'me' ? t('cmdPickedMe') : t('cmdPicked', { who: PEOPLE[this.pick].ko }));
  }
  // 끄거나 고른 동안은 시간이 멈춘다 (걷던 동료도 멈춤). 놓으면 다시 흐른다
  hold() {
    const on = !!(this.day && (this.drag || this.pick));
    if (on === !!this.held) return;
    this.held = on;
    for (const k in this.spr) this.tweens.getTweensOf(this.spr[k]).forEach(tw => (on ? tw.pause() : tw.resume()));
    this.holdTx.setText(on ? t(this.drag ? 'cmdHoldDrag' : 'cmdHoldPick') : '').setVisible(on);
    this.pauseBtn.label.setText(on || this.paused ? '▶' : '❚❚');
  }
  showAllowed(id) {
    const g = this.hiG.clear(), c = this.day?.crew.find(x => x.id === id); if (!c) return;
    for (const st of STATIONS) {
      const b = BOX[st.id];
      if (st.id === c.st) continue;
      if (canWork(id, st.id)) g.lineStyle(6, 0x3fd08a).strokeRoundedRect(b.x - 3, b.y - 3, b.w + 6, b.h + 6, 18);
      else g.fillStyle(0x000000, 0.22).fillRoundedRect(b.x, b.y, b.w, b.h, 16);
    }
  }
  tryMove(id, st) {
    const c = this.day?.crew.find(x => x.id === id);
    if (!c) return false;
    if (c.st === st) { this.select(null); this.layout(); return true; }
    if (!canWork(id, st)) { this.flash(id === 'me' ? t('cmdCantMe') : t('cmdCant', { who: PEOPLE[id].ko, st: t('cmdSt_' + st) }), '#ffb0a0'); return false; }
    move(this.day, id, st); this.day.idle = 0; this.pick = null; this.select(null);
    sfx('pick'); this.layout(); this.moves++;
    this.tutMoved();
    return true;
  }

  update(time, delta) {
    if (this.tutDrag && !this.tutBox?.active) this.tutDrag = false;
    if (this.tutBox?.active) this.tutFollow?.();
    if (!!(this.day && (this.drag || this.pick)) !== !!this.held) this.hold();
    if (this.held) this.holdTx.setText(t(this.drag ? 'cmdHoldDrag' : 'cmdHoldPick'));
    if (!this.day || this.wait || this.over || this.paused || this.held) return;   // 끄거나 고른 동안은 시간이 멈춘다
    const G = this.G, day = this.day, dt = Math.min(50, delta) / 1000 * this.speed;
    for (let k = 0; k < 4 && !day.done; k++) tick(day, dt / 4);
    this.flyAll(day);
    // 팀장이 알아서 옮기기
    const a = !day.done && bossAuto(G, day);
    if (a) { this.layout(); sfx('pick'); this.say(a.lead.id, a.id === a.lead.id ? t('autoSaySelf', { st: t('cmdSt_' + a.to) }) : t('autoSay', { who: PEOPLE[a.id].ko, st: t('cmdSt_' + a.to) })); }
    // 사건: 새로 뜬 것은 ❗, 오래 둔 것은 저절로
    for (const e of liveInc(day)) { if (!this.incUI[e.id]) this.incUI[e.id] = this.makeInc(e); this.incUI[e.id].tick(e); }
    for (const e of lateInc(day)) { resolveInc(G, day, e, null); this.incUI[e.id]?.destroy(); delete this.incUI[e.id]; this.flash(t('cmdLate'), '#ffb0a0'); }
    this.paint();
    this.hintT -= dt; if (this.hintT <= 0) { this.hintT = 0.5; this.hint(); }
    if (day.done) this.finishDay();
  }

  // 줄·일손·땀 그리기
  paint() {
    const day = this.day, g = this.boxG.clear();
    for (const st of STATIONS) {
      const id = st.id, b = BOX[id], ui = this.boxUI[id], w = waitAt(day, id);
      const lv = id === 'stock' ? (day.shelf < CMD.lowStock ? 2 : day.shelf < 0.55 ? 1 : 0) : w > 3.2 ? 2 : w > 1.6 ? 1 : 0;
      g.fillStyle(0xffffff, 0.5).fillRoundedRect(b.x, b.y, b.w, b.h, 16).fillStyle(COL[id]).fillRoundedRect(b.x, b.y, b.w, 46, { tl: 16, tr: 16, bl: 0, br: 0 });
      const bo = day.boost[id]; if (bo && bo.t > 0) g.lineStyle(7, 0xffc83a, 0.6 + 0.4 * Math.sin(this.time.now / 90)).strokeRoundedRect(b.x - 4, b.y - 4, b.w + 8, b.h + 8, 18);
      if (lv) g.lineStyle(5, lv === 2 ? 0xe0312b : 0xf0a830, lv === 2 ? 0.55 + 0.45 * Math.sin(this.time.now / 160) : 0.9).strokeRoundedRect(b.x, b.y, b.w, b.h, 16);
      // 일손 막대: 오늘 필요한 일손 대비 지금 일손 (세로 선 = 딱 맞음)
      const f = Math.min(1.5, powerAt(day, id) / Math.max(0.1, day.need[id] * day.dem)), bw = b.w - 32;
      g.fillStyle(0xe3ecea).fillRoundedRect(b.x + 16, b.y + 58, bw, 10, 5).fillStyle(f >= 1 ? 0x3fa070 : f >= 0.7 ? 0xf0a830 : 0xe0574f).fillRoundedRect(b.x + 16, b.y + 58, Math.max(8, bw * f / 1.5), 10, 5);
      g.fillStyle(0x0e4f50, 0.7).fillRect(b.x + 16 + bw / 1.5 - 1, b.y + 53, 3, 20);
      if (id === 'stock') {
        ui.info.setText(t('cmdShelf', { n: Math.round(day.shelf * 100) }));
        g.fillStyle(0xe3ecea).fillRoundedRect(b.x + 16, b.y + 86, bw, 24, 8).fillStyle(lv === 2 ? 0xe0574f : lv ? 0xf0a830 : 0x3fa070).fillRoundedRect(b.x + 16, b.y + 86, Math.max(12, bw * day.shelf), 24, 8);
        ui.more.setPosition(b.x + 18, b.y + 130).setText(lv === 2 ? t('cmdShelfLow') : '').setColor('#c4261f');
      } else {
        const q = day.q[id].length;
        // 조제실: 흰 처방전이 잘 보이게 진한 쟁반 띠를 깐다
        if (id === 'rx' && q) g.fillStyle(0x5a1e1a, 0.55).fillRoundedRect(b.x + 14, b.y + 134 - 66, b.w - 28, 74, 12).lineStyle(2, 0xffffff, 0.5).strokeRoundedRect(b.x + 14, b.y + 134 - 66, b.w - 28, 74, 12);
        ui.info.setText(q ? t(id === 'rx' ? 'cmdWaitRx' : 'cmdWait', { n: q }) : t('cmdFree'));
        this.queue(id, q);
      }
    }
    // 땀·바쁨·추천 표시
    for (const c of day.crew) {
      const o = this.spr[c.id]; if (!o) continue;
      o.mark.setText(c.busy > 0 ? '…' : c.walk > 0 ? '' : c.p && waitAt(day, c.st) > CMD.hot ? '💦' : '');
      o.im.setAlpha(c.walk > 0 || c.busy > 0 ? 0.55 : 1);
      o.ring.setVisible(this.sug?.id === c.id && !this.pick);
    }
    this.custTx.setText(t('cmdCust', { a: day.next, b: day.N }));
    this.servTx.setText(t('cmdServed', { n: day.served })); this.lostTx.setText(t('cmdLost', { n: day.lost }));
    const f = Math.min(1, day.t / CMD.T), est = dayDone(this.G, day, Math.min(1, day.served / Math.max(1, day.N)), { ...this.left }).sales;
    this.hMoney.setText('+' + won(this.earned + est));
    this.bar.clear().fillStyle(0x23514e).fillRoundedRect(166, 48, 280, 5, 2).fillStyle(0xffd27a).fillRoundedRect(166, 48, Math.max(4, 280 * (this.d + f) / 6), 5, 2);
  }
  // 줄 선 손님 (작은 그림, 넘치면 +n)
  // 조제실은 손님 대신 처방전이 쌓인다
  queue(id, n) {
    const b = BOX[id], ui = this.boxUI[id], rx = id === 'rx', gap = rx ? 30 : 26, max = Math.floor((b.w - 80) / gap);
    while (ui.q.length < Math.min(n, max)) ui.q.push(rx ? this.add.image(0, 0, 'rxslip').setOrigin(0.5, 1).setScale(1.08).setAngle(Math.random() * 16 - 8).setDepth(9) : this.add.image(0, 0, 'cust' + Math.floor(Math.random() * LOOKS.length)).setOrigin(0.5, 1).setScale(0.36).setDepth(9));
    while (ui.q.length > Math.min(n, max)) ui.q.pop().destroy();
    const qy = b.y + (b.h < 250 ? 112 : 134);   // 낮은 칸은 일하는 사람 머리 위로
    ui.q.forEach((o, i) => o.setPosition(b.x + 34 + i * gap, qy));
    ui.more.setPosition(b.x + 26 + ui.q.length * gap, qy - 20).setText(n > max ? '+' + (n - max) : '').setColor(rx ? '#ffffff' : C.mute);
  }

  // 넘어가는 처방전(접수 → 조제실)과 약 봉투(조제실 → 투약)가 날아간다. 한 번에 많아야 6개
  flyAll(day) {
    const list = day.fly.splice(0);
    for (const f of list) {
      if (this.flying >= 6) break;
      const a = BOX[f.from], b = BOX[f.to]; if (!a || !b) continue;
      const tex = f.from === 'desk' ? 'rxslip' : f.from === 'rx' ? 'medbag' : null; if (!tex) continue;
      const sx = a.x + a.w - 40, sy = a.y + a.h / 2 + 10, ex = b.x + (f.to === 'rx' ? 40 : 36), ey = b.y + (b.h < 250 ? 112 : 134) - 20;
      const o = this.add.image(sx, sy, tex).setScale(0.7).setDepth(30); this.flying++;
      this.tweens.add({ targets: o, x: ex, y: ey, duration: 650 / Math.max(1, this.speed), ease: 'Sine.easeInOut', onUpdate: tw => o.setY(o.y - Math.sin(tw.progress * Math.PI) * 2.2), onComplete: () => { o.destroy(); this.flying--; } });
    }
  }

  hint() {
    const day = this.day; if (!day) return;
    const m = this.sug = suggest(day, 2.2);
    const long = st => st === 'rx' ? t('cmdLongRx') : t('cmdLong', { st: t('cmdSt_' + st) });
    let s;
    if (liveInc(day).length) s = t('cmdHintInc');
    else if (m?.id) s = t(m.id === 'me' ? 'cmdHintMoveMe' : 'cmdHintMove', { long: long(m.to), st: t('cmdSt_' + m.to), who: m.id === 'me' ? '' : PEOPLE[m.id].ko });
    else if (m) s = t('cmdHintFull', { long: long(m.to) });
    else if (day.shelf < CMD.lowStock) s = t('cmdHintStock');
    else s = t('cmdHintOk');
    this.hintTx.setText('💡 ' + s);
  }

  /* ---------- 사건 ❗ ---------- */
  incSt(e) { return e.st || this.day?.crew.find(c => c.id === e.who)?.st || 'desk'; }
  makeInc(e) {
    const b = BOX[this.incSt(e)], n = Object.keys(this.incUI).length, x = b.x + b.w * 0.6 + n * 64, y = b.y + 22;
    const o = this.add.container(x, y).setDepth(70), g = this.add.graphics(), ring = this.add.graphics();
    g.fillStyle(0xe0312b).fillCircle(0, 0, 28).lineStyle(4, 0xffffff).strokeCircle(0, 0, 28);
    o.add([g, ring, txt(this, 0, 1, '!', 36, '#ffffff').setOrigin(0.5)]);
    const z = this.add.zone(0, 0, 72, 72).setInteractive({ useHandCursor: true }); o.add(z);
    z.on('pointerdown', (p, lx, ly, ev) => { ev?.stopPropagation?.(); this.openInc(e); });
    this.tweens.add({ targets: o, scale: { from: 0.4, to: 1 }, duration: 260, ease: 'Back.out' });
    this.tweens.add({ targets: o, y: y - 6, yoyo: true, repeat: -1, duration: 420 });
    o.tick = ev => ring.clear().lineStyle(5, 0xffd27a).beginPath().arc(0, 0, 34, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, ev.left) / CMD.incWait).strokePath();
    o.ev = e; sfx('ding');
    return o;
  }
  openInc(e) {
    if (this.wait || e.state !== 'on' || !this.day) return;
    this.wait = true;
    const G = this.G, E = incOf(e.id), p = e.who && this.s.people.find(x => x.id === e.who), who = p ? PEOPLE[p.id].ko : '', fill = m => m.replaceAll('{who}', who);
    const c = this.add.container(0, 0).setDepth(200), g = this.add.graphics();
    g.fillStyle(0xffffff).fillRoundedRect(150, 140, 980, 440, 22).fillStyle(0xe0312b).fillRoundedRect(150, 140, 980, 54, { tl: 22, tr: 22, bl: 0, br: 0 }).fillStyle(0xf1f5f4).fillRoundedRect(172, 212, 250, 346, 14);
    c.add([this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.5).setInteractive(), g, txt(this, 176, 167, t('cmdIncTitle', { d: DAYS[this.d], st: t('cmdSt_' + this.incSt(e)) }), 24, '#ffffff').setOrigin(0, 0.5),
      this.add.image(297, 558, p ? texOf(p.id) + '_x' : 'hero_x').setOrigin(0.5, 1).setScale(0.64)]);
    if (E.head) c.add(txt(this, 452, 216, '↩ ' + E.head, 20, '#c9801a'));   // 며칠 전 사건의 뒷이야기
    const body = txt(this, 452, E.head ? 254 : 226, fill(E.t), 24, C.ink, { wordWrap: { width: 640 }, lineSpacing: 8 }); c.add(body);
    const rec = incRec(G, e);
    const opts = ['a', 'b'].map((k, i) => button(this, 772, 418 + i * 74, 640, 60, (rec?.k === k ? '★ ' : '') + fill(E[k].t) + this.costOf(E[k].fx), () => pick(k), { fill: i ? 0x3a78c8 : 0x2f8f88, size: 21 }));
    if (rec) opts.push(txt(this, 1092, 550, t('evRec', { who: PEOPLE[rec.lead.id].ko }), 16, '#c9801a').setOrigin(1, 0.5));
    c.add(opts);
    const pick = k => {
      opts.forEach(o => o.destroy());
      const { fx } = resolveInc(G, this.day, e, k);
      this.incUI[e.id]?.destroy(); delete this.incUI[e.id];
      const L = [];
      if (fx.money) L.push(t(fx.money > 0 ? 'evGain' : 'evPay', { won: won(Math.abs(fx.money)) })); if (fx.rep) L.push(t(fx.rep > 0 ? 'evRepUp' : 'evRepDown'));
      if (fx.sat && p) L.push(t(fx.sat > 0 ? 'evSat' : 'cmdSatDown', { who })); if (fx.all) L.push(t('evAll')); if (fx.skill && p) L.push(t('evSkill', { who }));
      if (fx.cust) L.push(t('cmdMore', { n: fx.cust })); if (fx.shelf > 0) L.push(t('cmdShelfUp'));
      body.setText(fill(E[k].r)); sfx(fx.rep < 0 || fx.sat < 0 ? 'click' : 'coin');
      c.add(txt(this, 452, 400, L.join('   '), 21, '#0f7a5a', { wordWrap: { width: 640 }, lineSpacing: 6 }));
      c.add(button(this, 772, 500, 260, 56, t('evOk'), () => { c.destroy(); this.wait = false; }, { fill: C.red, size: 23 }));
    };
    this.incBox = c; this.incPick = pick;
  }
  // 고르면 잠깐 자리를 비우는지 (버튼에 작게)
  costOf(fx) {
    if (fx.busy) return '  ' + t(fx.busy[0] === 'me' ? 'cmdCostMe' : 'cmdCostWho', { n: fx.busy[1] });
    if (fx.slow) return '  ' + t('cmdCostSlow');
    return '';
  }

  /* ---------- 하루 끝 ---------- */
  finishDay() {
    const G = this.G, day = this.day, r = endDay(G, day), res = dayDone(G, day, r.rate, this.left);
    this.res.days.push(res); this.earned += res.sales;
    this.day = null; this.sug = null; this.pick = null; this.drag = null; this.hiG.clear(); this.hold();
    for (const k in this.incUI) this.incUI[k].destroy(); this.incUI = {};
    for (const id in this.boxUI) { this.boxUI[id].q.forEach(o => o.destroy()); this.boxUI[id].q = []; this.boxUI[id].more.setText(''); }
    sfx('coin');
    const hot = r.hot.map(id => PEOPLE[id].ko);
    this.banner(t('cmdDayEnd', { d: DAYS[this.d], a: res.served, b: res.cust, won: won(res.sales) }) + (hot.length ? '\n' + t('cmdHot', { who: hot.join(', ') }) : ''), '#ffffff', 1500);
    this.d++;
    this.time.delayedCall(1900, () => { if (this.over) return; if (this.d >= 6) this.weekEnd(); else this.beginDay(); });
  }

  // 남은 날을 자동으로 (지휘 없이)
  skipAll() {
    if (this.over || this.wait) return;
    const G = this.G;
    this.wait = true;
    if (this.day) {
      while (!this.day.done) { tick(this.day, 0.25); bossAuto(G, this.day); bossSkillAuto(G, this.day); for (const e of lateInc(this.day)) resolveInc(G, this.day, e, null); }
      const r = endDay(G, this.day); this.res.days.push(dayDone(G, this.day, r.rate, this.left)); this.day = null; this.d++;
    }
    while (this.d < 6) { const { day, r } = runDay(G, this.d); this.res.days.push(dayDone(G, day, r.rate, this.left)); this.d++; }
    for (const k in this.spr) this.spr[k].destroy(); this.spr = {};
    for (const k in this.incUI) this.incUI[k].destroy(); this.incUI = {};
    this.wait = false;
    this.weekEnd();
  }

  weekEnd() {
    if (this.over) return;
    const ev = this.evs.find(e => !e.done);
    if (ev) { ev.done = true; return this.showEvent(ev, () => this.weekEnd()); }
    this.finish();
  }

  banner(m, col = '#ffffff', ms = 1100) {
    const o = txt(this, 645, 300, m, 30, col, { backgroundColor: '#0e4f50ee', padding: { x: 22, y: 12 }, align: 'center', lineSpacing: 6 }).setOrigin(0.5).setDepth(90);
    this.tweens.add({ targets: o, alpha: 0, y: 280, delay: ms, duration: 400, onComplete: () => o.destroy() });
  }
  flash(m, col = '#ffffff') {
    this.fl?.destroy();
    const o = this.fl = txt(this, 645, 584, m, 20, col, { backgroundColor: '#0b2f30ee', padding: { x: 14, y: 6 } }).setOrigin(0.5).setDepth(95);
    this.tweens.add({ targets: o, alpha: 0, delay: 1300, duration: 400, onComplete: () => o.destroy() });
  }

  // 큰 돌발 상황 (주에 0~1번, 정산 직전)
  showEvent(e, done) {
    this.wait = true; sfx('alarm');
    const E = eventOf(e.ev), p = e.who && this.s.people.find(x => x.id === e.who), who = p ? PEOPLE[p.id].ko : '', fill = m => m.replaceAll('{who}', who);
    const c = this.add.container(0, 0).setDepth(200), g = this.add.graphics();
    g.fillStyle(0xffffff).fillRoundedRect(150, 150, 980, 420, 22).fillStyle(0xe0312b).fillRoundedRect(150, 150, 980, 54, { tl: 22, tr: 22, bl: 0, br: 0 }).fillStyle(0xf1f5f4).fillRoundedRect(172, 222, 250, 326, 14);
    c.add([this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.5).setInteractive(), g, txt(this, 176, 177, t('cmdEvTitle'), 24, '#ffffff').setOrigin(0, 0.5),
      this.add.image(297, 548, p ? texOf(p.id) + '_x' : 'hero_x').setOrigin(0.5, 1).setScale(0.62)]);
    const body = txt(this, 452, 236, fill(E.t), 24, C.ink, { wordWrap: { width: 640 }, lineSpacing: 8 }); c.add(body);
    const lead = ['ph', 'st'].includes(E.who) ? bossOf(this.s, E.who) : bossOf(this.s, 'ph') || bossOf(this.s, 'st'), rec = lead ? (worth(E.b) > worth(E.a) ? 'b' : 'a') : null;
    const opts = ['a', 'b'].map((k, i) => button(this, 772, 428 + i * 72, 640, 58, (rec === k ? '★ ' : '') + fill(E[k].t), () => pick(k), { fill: i ? 0x3a78c8 : 0x2f8f88, size: 22 }));
    if (lead) opts.push(txt(this, 1092, 549, t('evRec', { who: PEOPLE[lead.id].ko }), 16, '#c9801a').setOrigin(1, 0.5));
    c.add(opts);
    const pick = k => {
      const O = E[k]; opts.forEach(o => o.destroy());
      eventEffect(this.G, O, p, 1 + statOf(this.G, 'health') * 0.005);
      const L = [];
      if (O.money) L.push(t(O.money > 0 ? 'evGain' : 'evPay', { won: won(Math.abs(O.money)) })); if (O.rep) L.push(t(O.rep > 0 ? 'evRepUp' : 'evRepDown'));
      if (O.sat) L.push(t('evSat', { who })); if (O.all) L.push(t('evAll')); if (O.skill) L.push(t('evSkill', { who }));
      body.setText(fill(O.r)); sfx('coin');
      c.add(txt(this, 452, 400, L.join('   '), 21, '#0f7a5a', { wordWrap: { width: 640 }, lineSpacing: 6 }));
      c.add(button(this, 772, 506, 260, 56, t('evOk'), () => { c.destroy(); this.wait = false; done(); }, { fill: C.red, size: 23 }));
    };
    this.evBox = c; this.evPick = pick; this.evClose = () => { c.destroy(); this.wait = false; done(); };
  }

  /* ---------- 주간 정산 ---------- */
  finish() {
    this.over = true;
    const G = this.G, s = this.s, days = this.res.days, sum = settleWeek(G, this.res, Math.random);
    s.inbox = sum.notes;
    const rate = sum.cust ? sum.served / sum.cust : 1, wk = sum.week, tags = weekTags(rate);
    this.after(G);
    rollLetter(G, ['s4', ...(mailOf(G).list.length >= 4 ? ['mom'] : [])], 5);
    achState(G); if (rate >= 0.95) award('week95', G);
    window.ptSave?.();
    sfx('fanfare'); bgm('night');
    const c = this.add.container(0, 0).setDepth(300), g = this.add.graphics();
    g.fillStyle(0xffffff).fillRoundedRect(110, 50, 1060, 630, 22).fillStyle(C.house).fillRoundedRect(110, 50, 1060, 64, { tl: 22, tr: 22, bl: 0, br: 0 }).fillStyle(0xf1f6f5).fillRoundedRect(640, 134, 506, 456, 14);
    c.add([this.add.rectangle(W / 2, H / 2, W, H, 0x0b2f30, 0.7).setInteractive(), g, txt(this, W / 2, 82, t('settleTitle', { n: sum.week }), 32, '#ffffff').setOrigin(0.5)]);
    // 요일별 응대율
    days.forEach((d, i) => {
      const x = 150 + i * 78, f = d.cust ? d.served / d.cust : 1, col = f >= 0.92 ? 0x3fa070 : f >= 0.8 ? 0xf0a830 : 0xe0574f;
      g.fillStyle(0xe3ecea).fillRoundedRect(x, 134, 66, 42, 8).fillStyle(col).fillRoundedRect(x, 134, Math.max(10, 66 * f), 42, 8);
      c.add([txt(this, x + 33, 146, DAYS[i], 15, '#ffffff', { stroke: '#00000066', strokeThickness: 3 }).setOrigin(0.5), txt(this, x + 33, 165, Math.round(f * 100) + '%', 15, '#ffffff', { stroke: '#00000066', strokeThickness: 3 }).setOrigin(0.5)]);
    });
    const rows = [[t('st4Cust'), t('st4CustV', { a: sum.served, b: sum.cust })], [t('st4Sales'), won(sum.sales)], [t('st4Order'), '−' + won(sum.order), 'm'], [t('st4Wage'), '−' + won(sum.wage), 'm'], [t(sum.rent < WK.rent ? 'rentOpen' : 'st4Rent'), '−' + won(sum.rent), 'm'],
      [t('st4Net'), won(sum.net), sum.net >= 0 ? 'g' : 'b'], [t('repChange'), (sum.rep >= sum.rep0 ? '+' : '−') + Math.abs(sum.rep - sum.rep0).toFixed(2) + '  (★ ' + sum.rep.toFixed(2) + ')'], [t('money'), won(G.money), 'b']];
    rows.forEach(([k, v, m], i) => { const y = 204 + i * 42; c.add([txt(this, 150, y, k, 21, C.mute).setOrigin(0, 0.5), txt(this, 610, y, v, m === 'g' || m === 'b' ? 25 : 21, m === 'm' ? '#b5532a' : m === 'g' ? '#0f7a5a' : m === 'b' ? '#c4261f' : C.ink).setOrigin(1, 0.5)]); });
    const moneyTx = c.list[c.list.length - 1];
    c.add(txt(this, 150, 562, t(sum.short ? 'tipStock' : rate < 0.8 ? 'cmdTipLow' : rate < 0.92 ? 'cmdTipMid' : 'cmdTipGood'), 17, '#8a6a2a', { wordWrap: { width: 470 }, lineSpacing: 5 }).setOrigin(0, 0.5));
    const pp = this.add.container(0, 0), rv = reviewPanel(this, 640, 184, 506, 406, pickReviews(G, tags), G.rep, t('revTab')).setVisible(false), tb = this.add.container(0, 0); c.add([pp, rv, tb]);
    let seen = false;
    const tabs = on => { tb.removeAll(true); pp.setVisible(on === 0); rv.setVisible(on === 1); if (on) seen = true;
      ['settlePeople', 'revTab'].forEach((k, i) => { tb.add(button(this, 768 + i * 250, 158, 238, 40, t(k), () => tabs(i), { fill: on === i ? 0x2f8f88 : 0xa9b8b4, size: 19 })); });
      if (!seen) tb.add(this.add.circle(1130, 142, 8, 0xe0312b).setStrokeStyle(2, 0xffffff)); };
    tabs(0); this.setTabs = tabs;
    s.people.forEach((p, i) => {
      const y = 200 + i * 42, d = PEOPLE[p.id], w = p.was || p, dsk = Math.round(p.skill - w.skill), dsa = Math.round(p.sat - w.sat);
      pp.add([this.add.image(680, y + 18, texOf(p.id) + '_walk').setOrigin(0.5, 1).setScale(0.29), txt(this, 702, y, (p.boss ? '★ ' : '') + d.ko, 18, p.boss ? '#c9801a' : C.ink).setOrigin(0, 0.5),
        txt(this, 846, y, t('skillShort') + ' ' + Math.floor(p.skill) + (dsk ? ' (+' + dsk + ')' : ''), 16, '#3a78c8').setOrigin(0, 0.5),
        txt(this, 994, y, t('satShort') + ' ' + Math.floor(p.sat) + (dsa ? ' (' + (dsa > 0 ? '+' : '−') + Math.abs(dsa) + ')' : ''), 16, dsa < 0 ? '#d0312b' : '#1f9a5a').setOrigin(0, 0.5)]);
    });
    if (!s.people.length) pp.add(txt(this, 893, 350, t('settleNoOne'), 20, C.mute).setOrigin(0.5));
    c.add(button(this, 990, 634, 310, 58, this.nextLabel(), () => this.next(), { fill: C.red, size: 25 }));
    doubleButton(this, 380, 634, 480, 58, G, sum.net, () => moneyTx?.setText(won(G.money)), c);   // 보상형 광고: 이번 주 순이익만큼 한 번 더
  }
  // 정산 뒤: 개인 시간 → 다음 주 계획
  after(G) { G.phase = 'life'; newLifeWeek(G); startWeek(G, Math.random); }
  nextLabel() { return t('toLife'); }
  next() { this.scene.start('Life', {}); }
}
