import { needArt } from '../artfiles.js';
import { sceneKeys } from '../artneeds.js';
import { CORNERS, OTC, SYRUPS, EXTS, PILLS, CLINICS, find } from '../../data/items.js';
import { B } from '../../data/balance.js';
import { layoutOf, LAYOUT, FEET, WALL } from '../../data/layout.js';
import { LIVES, ROUND_MS, RUSH_SPEED, endlessGap, endlessDay, endlessPat, heatOf, heroAt, isSpecial, LATE, mapOf, roundOf, rushOf } from '../../data/endless.js';
import { bestOf, markPlayed } from '../rank.js';
import { openItems, stageOf, rampOf, stageDays } from '../../data/stages.js';
import { makeCustomer, patCut, spawnGap, feverWindows } from '../systems/customers.js';
import { basePay, tipFor, comboBonus, clampRep, repServe } from '../systems/economy.js';
import { LOOKS } from '../art.js';
import { Tutorial } from '../systems/tutorial.js';
import { firstDue } from '../systems/firsts.js';
import { spotCard } from '../coach.js';
import { openHelp, startPractice } from '../helpbook.js';
import { needOf, canTake, apply, emptyBag, bagCount } from '../systems/stock.js';
import { EFFECT, listingOf } from '../../data/shop.js';
import { weatherMods, greetOf } from '../systems/weather.js';
import { weatherView, weatherIcon, weatherName, umbrella } from '../weatherfx.js';
import { dayMods, newsOf } from '../../data/events.js';
import { rollGoal, goalProgress, goalText, GOAL_REP } from '../systems/goals.js';
import { t, tx } from '../i18n.js';
import { rushHeroes, rushHero, heroToday, staffHero, visitsToday, nextVisitDay, heroineOrder, visitDelta, clampAff, nextNeed, receiveGift } from '../systems/love.js';
import { LOVE, STAFF_LOVE, HEROINES } from '../../data/love.js';
import { prefOf } from '../../data/giftpref.js';
import { ALL_LINES } from '../../data/story/index.js';
import { STAFF, STAFF_TALK } from '../../data/staff.js';
import { works, canDo, taskTime, clampSkill, levelOf, workerDef, learnOf } from '../systems/staff.js';
import { W, H, C, txt, won, clock, button, darker, fitIn, bake, roomy } from '../ui.js';
import { bgm, sfx, duckBgm } from '../audio.js';
import { adSign, wallTv } from '../shopfx.js';
import { openSettings } from '../settings.js';
import { asSize } from '../hires.js';
import { Guide, guideOn } from '../systems/guide.js';
import { Focus, F as FOCUS } from '../systems/focus.js';
import { Juice, FocusButton, fxLow } from '../juice.js';

const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
// 주문표 표시: carry 약사가 듦 · ready 완성 바구니 · atc ATC 작동 · staff 직원이 만드는 중
const DONE = new Set(['carry', 'ready']);

// 새 실내 그림(room_*)의 판·기계 가운데. 없는 칸은 data/layout.js의 x 그대로
const PICFIT = {
  s1: { y: 311 },
  s2a: { y: 314, x: { otc_cold: 299, otc_digest: 384, otc_eye: 469, otc_supp: 554, otc_quasi: 638, otc_hang: 723, counter: 824, hand: 935, atc: 1011, atc2: 1079, syrup: 1155, ext: 1236 } },
  s2b: { y: 312, x: { otc_cold: 299, otc_digest: 384, otc_eye: 469, otc_supp: 552, otc_quasi: 637, otc_hang: 721, counter: 821, hand: 931, atc: 1006, atc2: 1073, syrup: 1150, ext: 1234 } },
};

const LAYOUT_SIGN = { x: 868, y: 226, w: 112 };   // 진열대 조명·광고판을 사면 거는 광고판 자리 (약국 간판과 조제실 판 사이)

export class Play extends Phaser.Scene {
  constructor(key = 'Play') { super(key); }
  preload() { const G = this.registry.get('G'); needArt(this, sceneKeys(this.sys.settings.data?.tutorial ? { ...G, stage: 1, branch: null } : G, 'Play')); }   // 이 화면에 필요한 큰 그림만 기다린다

  get CX() { return this.ST.counter.x; }

  /* ---------- 위치와 이동 (3단계 PlayTop이 상하좌우용으로 바꿔 씀) ---------- */
  get K() { return 1.2; }                        // 캐릭터 크기 배수 (그림은 64×128 기준)
  tagY(spr) { return FEET + 6; }                 // 이름표는 발밑 (얼굴을 가리지 않게)
  footY() { return FEET; }                       // 발 높이
  up(spr, h) { return this.footY(spr) - h * this.K; }   // 발에서 h만큼 위
  settle(spr, lift = 0) { spr.y = FEET - lift; } // 발 위치에 세우기 (lift: 통통 튀는 높이)
  placeActor(spr) { return spr.setScale(this.K); }
  // 말풍선 높이: 옆 손님과 겹치지 않게 한 칸씩 엇갈리고, 인물이 커진 만큼 올린다
  bubY(c) { return FEET - (c.high ? 222 : 150) - 150 * (this.K - 1) - (c.legs ? 16 : 0); }
  // 의자에 앉히기: 걷기 그림을 엉덩이에서 나눠 윗몸은 좌석 위에, 다리는 짧게 접어 (발이 살짝 뜬 앉은 모습)
  sit(c) {
    const s = c.spr, f = s.frame, w = f.width, h = f.height, hip = h * 0.66, foot = h * 0.965, sy = s.scaleY, k = 0.62, Y = this.L.seatY;
    s.setCrop(0, 0, w, hip); s.y = Y + 3 + (h - hip) * sy;
    c.legs = this.add.image(s.x, Y + 1 + (h - hip) * sy * k, s.texture.key).setOrigin(0.5, 1).setScale(s.scaleX, sy * k).setCrop(0, hip, w, foot - hip).setDepth(s.depth - 0.001);
  }
  stand(c) { if (!c.legs) return; c.legs.destroy(); c.legs = null; c.spr.setCrop(); }
  doorPt() { return { x: this.L.door, y: FEET }; }
  spotPt(i) { return this.L.spots[i]; }
  payPt() { return this.CX - 70; }
  exitPt() { return -50; }
  counterPt() { return this.CX; }
  stationPt(s) { return s.x; }
  staffHomePt() { return this.L.staffHome || this.ST.syrup.x; }
  // to 쪽으로 sp만큼 걷기. 도착하면 true
  stepTo(spr, to, sp) {
    const dx = to - spr.x;
    if (Math.abs(dx) <= sp) { spr.x = to; return true; }
    spr.x += Math.sign(dx) * sp; return false;
  }
  spawnMods() { return this.mods; }
  goCounter(c) { if (this.guide) this.guide.usedTicket = true; this.goTo(this.counterPt(), () => this.deliver(c)); }

  create(data = {}) {
    this.G = this.registry.get('G');
    const G = this.G, tutMode = !!data.tutorial, stage = tutMode ? 1 : G.stage || 1;   // 연습은 늘 봄날약국에서
    this.stage = stage; this.replay = !!data.replay; this.coachBox = this.helpBox = null; this.coachT = 0;
    const en = this.endless = data.endless || null;   // 무한 러시 (M21): 맵 이름. 하루가 끝나지 않고 세 명을 놓치면 끝
    if (!en && !tutMode && markPlayed(stage)) G.rushNew = 1;   // 무한 러시에 이 단계 약국이 열린다. 영업이 끝난 밤에 한 번 알려 준다
    this.L = layoutOf(stage, G.layout);
    this.ST = Object.fromEntries(this.L.stations.map(s => [s.id, s]));
    this.listing = stage >= 2 ? listingOf(G.branch) : null;
    this.time.paused = false; this.tweens.resumeAll();
    this.elapsed = 0; this.closed = false; this.ending = false; this.paused = false;
    // 장면 객체는 날마다 재사용되므로 전날 값을 비움
    this.basketTx = null; this.vipToday = false; this.sHero = null; this.sAct = null; this.staffItemLove = 0; this.highFived = false; this.pauseBox = null; this.quitBox = null;
    this.custs = []; this.tray = []; this.basket = []; this.nextId = 1; this.hBarK = null;
    this.spawnT = B.firstSpawn; this.combo = 0; this.lastServe = -1e9;
    this.stats = { served: 0, missed: 0, wrong: 0, revenue: 0, tips: 0, fever: 0, soldOut: 0, bestCombo: 0, feverMissed: 0, goalPaid: 0, rep0: G.rep, love: {} };
    // 오늘의 손님 구성(뉴스 + 매물 성격)과 약국 단계
    this.mods = tutMode ? { stage } : dayMods(G.news, this.listing, stage);
    // 메디컬빌딩은 며칠째인지에 따라 손님 수·진료과·몰림이 달라진다 (data/stages.js RAMP3)
    this.ramp = tutMode ? null : rampOf(G);
    if (this.ramp) {
      const r = this.ramp;
      Object.assign(this.mods, { pat: r.pat, days: r.days, powder: r.powder });
      if (r.clinics) this.mods.clinics = Object.fromEntries(Object.entries(this.mods.clinics).filter(([id]) => r.clinics.includes(id)));
    }
    this.round = 0; this.burst = 0; this.healed = 0; this.roundCard = null; this.rBarK = this.enK = null; this.pat0 = this.mods.pat || 1;   // 무한 러시 ROUND
    this.gapMul = stageOf(stage).gapMul * (this.ramp?.gap || 1);
    // 계절과 날씨 (M21): 손님 간격과 품목별 손님 수에 얹는다
    this.weather = tutMode || en ? 'sun' : G.weather || 'sun';
    if (!tutMode && !en) { const wm = weatherMods(G.day, this.weather); this.gapMul *= wm.gap; const o = this.mods.otc = { ...(this.mods.otc || {}) }; for (const k in wm.otc) o[k] = (o[k] || 1) * wm.otc[k]; }
    // 진열대 조명 (M21): 일반약 손님만 10% 더 온다 (처방 손님 수는 그대로)
    if ((G.owned || {}).light && !tutMode) { const r = this.mods.rxRate ?? B.rxRate, f = 1 + (EFFECT.lightOtc - 1) * (1 - r); this.mods.rxRate = r / f; this.gapMul /= f; }
    if (!tutMode && !en && (!G.goal || G.goal.day !== G.day)) G.goal = rollGoal(Math.random, G.day, stage);
    this.goal = tutMode || en || data.skip ? null : G.goal;
    this.used = emptyBag(); this.atcs = {};
    this.focus = tutMode ? null : new Focus(stage);   // 집중 모드 (M25)
    this.own = tutMode ? {} : G.owned || {};
    this.overlay = null; this.target = null; this.ticketsDirty = true;
    this.fevers = tutMode || en ? [] : feverWindows(G.day, B, stage, this.ramp?.rush); this.inFever = false; this.feverWarned = {};
    this.hero = tutMode || en ? null : heroToday(G); this.hAt = null; this.hSpawned = false;
    this.rushIds = en ? rushHeroes(G) : []; this.rushN = Math.floor(Math.random() * 2); this.rushAt = null; this.atcCovers = [];   // 무한 러시: 인연 손님 차례와 잠긴 ATC
    if (this.hero && !data.skip && visitsToday(this.hero.h, G.day)) {
      this.hAt = (LOVE.at[0] + Math.random() * (LOVE.at[1] - LOVE.at[0])) * B.dayMs;
      this.stats.love[this.hero.id] = { from: this.hero.h.aff, to: this.hero.h.aff, visited: false };
    }
    this.drawRoom();
    if (!tutMode) this.wfx = weatherView(this, G.day, this.weather, this.L.top ? 'top' : this.pic ? (stage < 2 ? 's1' : G.branch) : null);
    this.makeStations();
    this.player = this.makePlayer();
    this.walkT = 0;
    this.tutMode = tutMode;
    this.comboMs = B.comboWindow;
    this.makeHUD();
    this.fx = new Juice(this, tutMode ? { x: 1206, y: 196, s: 0.8 } : this.comboAt());   // 연습 때는 엄마 대사창 오른쪽
    this.focusBtn = this.focus ? new FocusButton(this, () => this.useFocus()) : null;
    this.makeInput();
    this.cameras.main.fadeIn(400, 0, 0, 0);
    this.staff = null;
    if (tutMode) { G.hints.hintRx = G.hints.hintOtc = 1; this.hBar.setVisible(false); this.tut = new Tutorial(this); }
    else {
      this.tut = null; if (!en) this.dayCard();
      G.phase = 'play';
      // 어젯밤 주문한 약 도착
      if (G.pending && bagCount(G.pending)) {
        const n = bagCount(G.pending);
        apply(G.stock, G.pending, 1); G.pending = null;
        this.time.delayedCall(2000, () => this.toast(t('arrived', { n })));
      }
      // 아침에 저장: 영업 중에는 저장하지 않으므로, 중간에 나가면 이 아침부터 다시 한다
      window.ptSave?.();
      if (works(G)) this.makeStaff();
    }
    this.atcGfx = this.add.graphics().setDepth(4);
    this.basketGfx = this.add.graphics().setDepth(4);
    this.atcBg = this.add.graphics().setDepth(4); this.atcBgKey = null;
    this.children.bringToTop(this.atcGfx);
    this.atcKey = this.basketKey = this.staffBarKey = null;   // 장면은 날마다 다시 쓰이므로 '지난 모양' 기억을 비움
    // 처음 3일 안내 (1단계)
    this.guide = guideOn(G, tutMode) && !data.skip && !en ? new Guide(this) : null;
    duckBgm(false); bgm(en ? 'fever' : 'shop');
    // 개발용 하루 건너뛰기: 아침 처리(주문 도착·직원 출근)만 하고 손님 없이 바로 마감
    if (data.skip) { this.elapsed = B.dayMs; this.closed = true; }
  }

  makePlayer() { return this.add.image(this.CX + 40, FEET, 'pharm').setOrigin(0.5, 1).setDepth(6).setScale(this.K); }

  comboAt() { return { x: 150, y: 221, s: 0.94 }; }   // 콤보 숫자 자리 (창문 위쪽)
  shopName() { return this.stage >= 2 ? (this.G.pharmName || this.listing?.defName || '') : LAYOUT.name; }

  // 영업 시작 안내: "N일차 · 약국 이름"
  // 아침 장면 (M21): 셔터가 올라가고, 오늘 날짜·날씨 인사·뉴스·목표 카드. 누르면 건너뛴다 (모두 3초 안)
  dayCard() {
    const sh = this.add.container(0, 0).setDepth(1300), sg = this.add.graphics();
    sg.fillStyle(0x8f9aa3).fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 36) sg.fillStyle(0xa9b4bc).fillRect(0, y, W, 24).fillStyle(0xc3ccd2).fillRect(0, y, W, 5).fillStyle(0x6d7880).fillRect(0, y + 32, W, 4);
    sg.fillStyle(0x4d565d).fillRect(0, H - 30, W, 30).fillStyle(0xd8dee2).fillRoundedRect(W / 2 - 60, H - 22, 120, 12, 6);
    sh.add(sg); sfx('door');
    this.tweens.add({ targets: sh, y: -H, delay: 150, duration: 650, ease: 'Cubic.easeIn', onComplete: () => sh.destroy() });
    const news = newsOf(this.G.news), goal = this.goal, day = this.G.day;
    const c = this.add.container(W / 2, H / 2 - 60).setDepth(1200);
    const g = this.add.graphics(); g.fillStyle(0x0b2f30, 0.94).fillRoundedRect(-350, -96, 700, 272, 20);
    c.add([g, txt(this, 0, -52, t('day', { n: day }), 52, '#ffffff').setOrigin(0.5), txt(this, 0, 0, t('dayOpen', { name: this.shopName() }), 23, '#ffd27a').setOrigin(0.5)]);
    // 날씨 줄: 아이콘 + 인사 한마디
    const greet = txt(this, 0, 46, greetOf(day, this.weather), 20, '#ffffff', { wordWrap: { width: 560 } }).setOrigin(0.5);
    greet.setX(24); weatherIcon(g, 24 - greet.width / 2 - 34, 46, day, this.weather, 1.1);
    c.add([greet, txt(this, 0, 90, news ? t('newsToday', { ko: news.ko }) + ' ' + news.desc : t('newsNone'), 18, news ? '#8fd0f0' : '#7fa9a3', { align: 'center', wordWrap: { width: 640 } }).setOrigin(0.5)]);
    if (goal) c.add(txt(this, 0, 138, t('goalToday', { text: goalText(goal), won: won(goal.reward) }), 20, '#ffffff').setOrigin(0.5));
    let gone = false;
    const close = () => { if (gone) return; gone = true; this.tweens.add({ targets: c, alpha: 0, duration: 260, onComplete: () => c.destroy() }); };
    this.time.delayedCall(2700, close);
    this.time.delayedCall(350, () => this.input.once('pointerdown', close));
    if (this.ramp && stageDays(this.G) === this.ramp.from) this.time.delayedCall(3300, () => this.noticeCard(t('rampTitle', { n: this.ramp.from }), t(this.ramp.note)));
  }

  // 오늘부터 새로 생기는 일 안내 (영업은 멈추지 않음, 누르면 닫힘)
  /* ---------- 무한 러시 (M21) ---------- */
  // 라운드 시작: 난이도를 올리고 크게 알린다. 조제 창이 열려 있으면 손을 가리지 않게 위쪽에 작게
  startRound(r) {
    const m = mapOf(this.endless), sp = isSpecial(r), [bar, ink] = heatOf(r), prev = r - 1;
    this.round = r; this.G.day = endlessDay(r); this.mods.pat = this.pat0 * endlessPat(m, r);
    if (prev > 0 && isSpecial(prev) && this.livesLeft() < LIVES) {   // 특별 라운드를 버텼다: 하트 하나 회복
      this.healed++; sfx('heart');
      const h = txt(this, W / 2, 210, t('roundHeal'), 34, '#ff8fb0', { stroke: '#5a1030', strokeThickness: 8 }).setOrigin(0.5).setDepth(1210);
      this.tweens.add({ targets: h, y: 160, alpha: 0, delay: 1300, duration: 700, onComplete: () => h.destroy() });
    }
    if (m.guideAfter && prev >= m.guideAfter && !this.own.guide) this.guideOn();
    if (m.atcUp && r >= m.atcUp.round && this.own.atc < m.atcUp.n) this.atcOpen(m.atcUp.n);
    this.rushAt = heroAt(r);
    if (sp) { this.burst = rushOf(m, r); this.spawnT = Math.min(this.spawnT, 900); }
    // 위쪽 띠 색
    this.heat.clear().fillStyle(bar).fillRect(0, 0, W, 50); this.roundInk = ink; this.hDay.setColor(ink);
    if (sp || r > 1) this.cameras.main.flash(sp ? 420 : 220, ...(sp ? [255, 70, 50] : [255, 250, 220]), true);
    sfx(sp ? 'roundRush' : 'round');
    if (sp) this.tweens.add({ targets: this.feverFrame.setVisible(true).setAlpha(1), alpha: 0.15, duration: 260, yoyo: true, repeat: 7, onComplete: () => this.feverFrame.setAlpha(1).setVisible(false) });
    // ROUND n
    this.roundCard?.destroy();
    const small = !!this.overlay, c = this.roundCard = this.add.container(W / 2, small ? 104 : 300).setDepth(1200), g = this.add.graphics(), sub = sp ? t('roundRush') : r === 1 ? t('endlessRule', { n: LIVES }) : r === LATE ? t('roundLate') : '', hh = sub ? 200 : 150;
    g.fillStyle(sp ? 0x7a0f12 : 0x0b2f30, 0.88).fillRect(-W, -hh / 2, W * 2, hh).fillStyle(sp ? 0xff5a3c : Phaser.Display.Color.HexStringToColor(ink).color).fillRect(-W, -hh / 2, W * 2, 5).fillRect(-W, hh / 2 - 5, W * 2, 5);
    const big = txt(this, 0, sub ? -24 : 0, 'ROUND ' + r, 92, sp ? '#ffe27a' : ink, { stroke: '#10201e', strokeThickness: 12 }).setOrigin(0.5);
    c.add([g, big]);
    if (sub) c.add(fitIn(txt(this, 0, 54, sub, r === 1 ? 24 : 32, '#ffffff').setOrigin(0.5), 1100, 44));
    c.setScale(small ? 0.42 : 1); g.scaleY = 0; big.setScale(2.4).setAlpha(0);
    this.tweens.add({ targets: g, scaleY: 1, duration: 180, ease: 'Cubic.easeOut' });
    this.tweens.add({ targets: big, scale: 1, alpha: 1, duration: 330, ease: 'Back.easeOut' });
    this.tweens.add({ targets: c, alpha: 0, x: W / 2 - 160, delay: r === 1 ? 2900 : sub ? 2100 : 1500, duration: 300, ease: 'Cubic.easeIn', onComplete: () => { c.destroy(); if (this.roundCard === c) this.roundCard = null; } });
  }
  // 첫 단체 손님을 버틴 뒤 조제 길잡이 2단계가 켜진다. 아래쪽에 잠깐 알리고, 누르는 것을 막지 않는다
  guideOn() {
    this.own.guide = 2; this.rushNote(t('guideOn'));
  }
  rushNote(s) {
    this.time.delayedCall(700, () => { if (!this.ending) sfx('coin'); });
    const b = fitIn(txt(this, 0, 0, '★ ' + s, 23, '#5a3a00').setOrigin(0.5), 760, 34), w = b.displayWidth + 48, g = this.add.graphics();
    g.fillStyle(0xffd23a, 0.96).fillRoundedRect(-w / 2, -22, w, 44, 22).lineStyle(3, 0xffffff, 0.9).strokeRoundedRect(-w / 2, -22, w, 44, 22);
    const c = this.guideNote = this.add.container(W / 2, H - 62).setDepth(1205).setAlpha(0); c.add([g, b]);
    this.tweens.add({ targets: c, alpha: 1, y: H - 92, duration: 260, ease: 'Back.easeOut' });
    this.tweens.add({ targets: c, alpha: 0, delay: 4200, duration: 400, onComplete: () => { c.destroy(); this.guideNote = null; } });
  }
  // 잠겨 있던 ATC가 열린다: 자물쇠가 튀고 흰 천이 위로 걷힌다
  atcOpen(n) {
    this.own.atc = n; this.rushNote(t('atcUpOn', { n }));
    for (const c of this.atcCovers) {
      this.tweens.add({ targets: c, x: c.x + 4, duration: 50, yoyo: true, repeat: 5 });
      this.tweens.add({ targets: c, y: c.y - 60, alpha: 0, delay: 620, duration: 520, ease: 'Cubic.easeIn', onComplete: () => c.destroy() });
      this.time.delayedCall(900, () => { if (this.ending) return; sfx('ready'); this.fx.ring(c.cx, 460, 0xffd23a, 1.8, 1014); this.fx.burst(c.cx, 440, 16); });
    }
    this.atcCovers = [];
  }
  // 인연 손님 차례인지. 앞의 인연 손님이 아직 있으면 기다린다
  heroDue() {
    if (this.rushAt === null || !this.rushIds.length || this.elapsed < this.rushAt || this.custs.some(c => c.d.heroine)) return false;
    this.hero = rushHero(this.rushIds[this.rushN % this.rushIds.length]); return true;
  }
  livesLeft() { return Math.max(0, LIVES - this.stats.missed + this.healed); }
  tickEndless() { const r = roundOf(this.elapsed); if (r !== this.round) this.startRound(r); }
  nextGap() {
    if (this.burst > 0) { this.burst--; return 750; }
    return endlessGap(mapOf(this.endless), this.round || 1);
  }
  updEndless() {
    // 다음 라운드까지 남은 막대 (위쪽 띠 바로 아래)
    const f = (this.elapsed % ROUND_MS) / ROUND_MS, px = Math.round(W * f);
    if (px !== this.rBarK) { this.rBarK = px; const sp = isSpecial((this.round || 1) + 1); this.rBar.clear().fillStyle(0x10201e, 0.75).fillRect(0, 48, W, 6).fillStyle(sp ? 0xff5a3c : Phaser.Display.Color.HexStringToColor(this.roundInk || '#8ff0dc').color).fillRect(0, 48, px, 6).fillStyle(0xffffff, 0.9).fillRect(Math.max(0, px - 4), 47, 4, 8); }
    const sec = Math.floor(this.elapsed / 1000 / RUSH_SPEED), left = this.livesLeft(), k = this.stats.served + '/' + left + '/' + sec + '/' + this.round;
    if (k === this.enK) return; this.enK = k;
    this.hDay.setText('ROUND ' + (this.round || 1));
    this.hClock.setText(Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0')).setX(this.hDay.x + this.hDay.width + 22);
    this.hMoney.setText(t('endlessServed', { n: this.stats.served })).setX(this.hClock.x + 78);
    this.hRep.setText('♥'.repeat(left) + '♡'.repeat(LIVES - left)).setColor(left > 1 ? '#ff8fb0' : '#ffd0c8').setX(this.hMoney.x + this.hMoney.width + 26);
    const best = Math.max(bestOf(this.endless), this.stats.served);
    this.hGoal.setVisible(true).setText(t(best ? 'endlessBest' : 'endlessNoBest', { n: best }));
  }
  endlessOver() {
    this.ending = true; this.closeOverlay(); this.target = null; sfx('stop');
    const r = { served: this.stats.served, sec: this.elapsed / 1000 / RUSH_SPEED, combo: this.stats.bestCombo, round: this.round || 1 };
    this.roundCard?.destroy(); this.roundCard = null;
    txt(this, W / 2, H / 2 - 40, t('endlessOver'), 76, '#ffffff', { stroke: '#8a1410', strokeThickness: 14 }).setOrigin(0.5).setDepth(1500);
    this.time.delayedCall(1600, () => this.scene.start('Endless', { map: this.endless, result: r }));
  }
  noticeCard(title, body) {
    const c = this.add.container(W / 2, 100).setDepth(1150);
    const b = txt(this, 0, 16, body, 20, '#ffffff', { align: 'center', wordWrap: { width: 640 }, lineSpacing: 6 }).setOrigin(0.5, 0);
    const h = b.height + 74;
    const g = this.add.graphics(); g.fillStyle(0x0b2f30, 0.94).fillRoundedRect(-350, -36, 700, h, 18).lineStyle(3, 0xffd27a).strokeRoundedRect(-350, -36, 700, h, 18);
    const z = this.add.zone(0, h / 2 - 36, 700, h).setInteractive({ useHandCursor: true });
    z.on('pointerdown', (p, x, y, ev) => { ev.stopPropagation(); c.destroy(); });
    c.add([g, txt(this, 0, -8, title, 22, '#ffd27a').setOrigin(0.5), b, z]);
    c.setAlpha(0);
    this.tweens.add({ targets: c, alpha: 1, duration: 250 });
    this.tweens.add({ targets: c, alpha: 0, delay: 7500, duration: 500, onComplete: () => c.destroy() });
    this.notice = c;
  }

  // 실내 그림마다 판 위치가 몇 px씩 달라서 이름표만 그림에 맞춘다 (y: 진열장 위 판 가운데, x: 그림 속 판·기계 가운데)
  labelPos(s) { const f = this.fit; return [f?.x?.[s.id] ?? s.x, f ? f.y : 317]; }

  /* ---------- 배경 ---------- */
  // 실내 그림(room_s1, room_s2a, room_s2b)이 있으면 그림을 깔고 글자와 산 물건만 그린다. 가구 자리는 data/layout.js와 같아야 한다
  drawRoom() {
    const g = this.add.graphics().setDepth(0);
    this.sign = [300, 196, 740, 252];   // 코드로 그린 간판 자리
    const pic = 'room_' + (this.stage < 2 ? 's1' : this.G.branch);
    this.pic = this.textures.exists(pic);
    this.fit = this.pic ? PICFIT[pic.slice(5)] || null : null;
    if (this.pic) {
      this.add.image(W / 2, H / 2, pic).setDepth(-1);
      // 그림 속 간판 판 [왼, 위, 오른, 아래] (글자는 판 면 가운데에서 살짝 위: 아래쪽 두꺼운 테두리 몫)
      this.sign = { s1: [301, 194, 741, 249], s2a: [297, 196, 745, 250], s2b: [298, 195, 743, 249] }[pic.slice(5)] || this.sign;
      const [l, tp, r, bt] = this.sign;
      txt(this, (l + r) / 2, (tp + bt) / 2 - 3, this.shopName(), 34, '#ffffff').setOrigin(0.5).setDepth(1);
      const [dx, dy] = { s1: [1089, 273], s2a: [1086, 276], s2b: [1080, 273] }[pic.slice(5)] || [this.L.partition + 190, 279];   // 그림 속 청록 판 가운데
      txt(this, dx, dy, t('dispensary'), 22, '#ffffff').setOrigin(0.5).setDepth(1);
      this.drawUpgrades(g);
      bake(this, g);   // 움직이지 않는 도형은 그림 한 장으로 (매 화면 다시 계산하지 않게)
      return;
    }
    const br = this.G.branch, wall = br === 's2a' ? 0xe4ecf6 : br === 's2b' ? 0xf4eedf : C.wall;
    g.fillStyle(wall).fillRect(0, 0, W, WALL);
    g.fillStyle(br === 's2b' ? 0xeee2c8 : 0xd6ebe4).fillRect(0, WALL - 70, W, 70);
    g.fillStyle(C.floor).fillRect(0, WALL, W, H - WALL);
    for (let i = 0; i < 18; i++) g.lineStyle(1, 0xffffff, 0.5).lineBetween(i * 80, WALL, i * 80 - 50, H);
    g.lineStyle(3, 0xb8cfc8).lineBetween(0, WALL, W, WALL);
    // 창문과 창밖 풍경 (동네 / 역 앞 / 아파트)
    g.fillStyle(0xffffff).fillRoundedRect(70, 200, 200, 150, 6);
    g.fillGradientStyle(0x6cc2ec, 0x6cc2ec, 0xd9f2fb, 0xd9f2fb).fillRect(78, 208, 184, 134);
    if (br === 's2a') {
      g.fillStyle(0x8a9aae).fillRect(90, 250, 150, 92);
      g.fillStyle(0x2f6fb8).fillRoundedRect(120, 262, 90, 24, 6);
      g.fillStyle(0xffffff).fillRect(150, 268, 30, 12);
      g.fillStyle(0x3a4250); for (let i = 0; i < 6; i++) g.fillRoundedRect(92 + i * 26, 312, 12, 30, 5);
    } else if (br === 's2b') {
      g.fillStyle(0xe8dcc8).fillRect(84, 236, 56, 106).fillRect(150, 220, 56, 122).fillRect(214, 250, 48, 92);
      g.fillStyle(0x9fb7c4); for (let r = 0; r < 6; r++) for (let k = 0; k < 3; k++) { g.fillRect(90 + k * 16, 244 + r * 16, 10, 8); g.fillRect(156 + k * 16, 228 + r * 16, 10, 8); }
      g.fillStyle(0xf2c94c).fillRoundedRect(96, 322, 60, 18, 6);
    } else {
      g.fillStyle(0x9fb7c4, 0.8).fillRect(78, 290, 40, 52).fillRect(122, 270, 34, 72).fillRect(160, 300, 50, 42).fillRect(214, 280, 48, 62);
    }
    g.lineStyle(5, 0xffffff).lineBetween(170, 208, 170, 342).lineBetween(78, 275, 262, 275);
    g.fillStyle(0xbfd9e0, 0.7).fillRect(0, 380, 62, 220);
    g.lineStyle(4, 0x9ab0ae).strokeRect(2, 380, 60, 220);
    g.fillStyle(0x9ab0ae).fillRect(48, 480, 6, 30);
    // 간판
    g.fillStyle(br === 's2a' ? 0x2f6fb8 : br === 's2b' ? 0x3a9a5a : C.red).fillRoundedRect(300, 196, 440, 56, 12);
    g.fillStyle(0xffffff, 0.2).fillRoundedRect(300, 196, 440, 10, 5);
    txt(this, 520, 224, this.shopName(), 34, '#ffffff').setOrigin(0.5).setDepth(1);
    // 의자
    for (let i = 0; i < this.L.chairs; i++) {
      const x = this.L.spots[i];
      g.fillStyle(0x2f8f88).fillRoundedRect(x - 24, 590, 48, 14, 5).fillRoundedRect(x - 24, 548, 10, 48, 4);
      g.fillStyle(0x1f5f5a).fillRect(x - 18, 604, 5, 40).fillRect(x + 13, 604, 5, 40);
    }
    this.drawUpgrades(g);
    // 조제실 칸막이
    const px = this.L.partition;
    g.fillStyle(0xffffff, 0.45).fillRect(px, 300, 8, WALL - 300);
    g.fillStyle(0xd0e4e0).fillRect(px, 300, W - px, 8);
    g.fillStyle(0x2f8f88).fillRoundedRect(px + 120, 262, 140, 34, 8);
    txt(this, px + 190, 279, t('dispensary'), 22, '#ffffff').setOrigin(0.5).setDepth(1);
    bake(this, g);
  }

  // 상점에서 산 물건 보이기: 의자·TV, 화분, 조명, 새 간판
  drawUpgrades(g) {
    const o = this.own;
    if (o.chair) {
      for (let i = 0; i < this.L.chairs; i++) { const x = this.L.spots[i]; g.fillStyle(0xf2a65a).fillRoundedRect(x - 20, this.pic && this.L.seatY ? this.L.seatY - 4 : 584, 40, 10, 4); }
      const s0 = this.L.stations.find(q => q.type === 'otc'), l = this.labelPos(s0)[0] - s0.w / 2;
      wallTv(this, (64 + l) / 2, 438, 130, 0.7, this.weather);   // 대기실 TV (M27): 문과 첫 진열장 사이 한가운데
    }
    // 진열대 조명·광고판 (M21): 진열대 위 조명과 은은한 빛, 그 위로 가끔 반짝임
    // 진열대 조명·광고판 (M21): 진열대 위 조명과 은은한 빛, 그 위로 가끔 반짝임
    if (o.light) {
      for (const st of this.L.stations.filter(q => q.type === 'otc')) {
        const x = this.labelPos(st)[0];
        g.fillStyle(0xfff1a8, 0.16).fillTriangle(x, 284, x - st.w / 2 - 6, 590, x + st.w / 2 + 6, 590);
        if (this.textures.exists('prop_lamp')) this.add.image(x, 273, 'prop_lamp').setDisplaySize(st.w - 2, (st.w - 2) * 0.23).setDepth(2);
        else g.fillStyle(0x3a3f4a).fillRoundedRect(x - 14, 276, 28, 9, 3).fillStyle(0xffe066).fillRoundedRect(x - 10, 284, 20, 4, 2);
      }
      adSign(this, LAYOUT_SIGN.x, LAYOUT_SIGN.y, LAYOUT_SIGN.w);
      this.time.addEvent({ delay: 700, loop: true, callback: () => {
        const sh = Phaser.Utils.Array.GetRandom(this.L.stations.filter(q => q.type === 'otc')); if (!sh) return;
        const sp = this.add.image(sh.x + Phaser.Math.Between(-30, 30), Phaser.Math.Between(340, 560), 'spark').setDepth(3).setScale(0.6).setAlpha(0.9);
        this.tweens.add({ targets: sp, alpha: 0, scale: 0.2, duration: 800, onComplete: () => sp.destroy() });
      } });
    }
  }

  // 벽에 거는 빛나는 광고판: 뒤에서 은은하게 밝아졌다 어두워진다

  atcStations() { return this.L.stations.filter(s => s.type === 'atc'); }
  atcOwned(s) { return (this.own.atc || 0) > (s.n || 0); }

  makeStations() {
    const g = this.add.graphics().setDepth(1);
    for (const s of this.L.stations) {
      const x = s.x, w = s.w;
      if (this.pic) this.picStation(g, s);
      else if (s.type === 'otc') {
        const cn = CORNERS.find(c => c.id === s.corner), prods = openItems(OTC, this.stage).filter(p => p.corner === s.corner);
        const sp = (w - 14) / 4;
        g.fillStyle(C.wood).fillRect(x - w / 2, 330, w, WALL - 330);
        g.fillStyle(0xf7f1e6).fillRect(x - w / 2 + 5, 340, w - 10, WALL - 345);
        for (let r = 0; r < 4; r++) {
          const y = 395 + r * 66;
          g.fillStyle(darker(C.wood, 10)).fillRect(x - w / 2 + 5, y, w - 10, 6);
          for (let k = 0; k < 4; k++) {
            const p = prods[(r * 4 + k) % prods.length];
            g.fillStyle(p.color).fillRoundedRect(x - w / 2 + 9 + k * sp, y - 30, sp - 4, 30, 2);
            g.fillStyle(0xffffff, 0.8).fillRect(x - w / 2 + 9 + k * sp, y - 20, sp - 4, 6);
          }
        }
        g.fillStyle(cn.color).fillRoundedRect(x - w / 2 - 2, 300, w + 4, 34, 6);
        fitIn(txt(this, x, 317, cn.ko, cn.ko.length > 5 && w < 88 ? 13 : cn.ko.length > 4 || w < 88 ? 15 : 18, '#ffffff').setOrigin(0.5).setDepth(2), w - 6, 26);
      } else if (s.type === 'counter') {
        g.fillStyle(0xead6b8).fillRoundedRect(x - w / 2 - 6, 486, w + 12, 14, 3);
        g.fillStyle(C.wood).fillRect(x - w / 2, 500, w, WALL - 500);
        g.fillStyle(0x000000, 0.12).fillRect(x - w / 2, 500, w, 6);
        g.fillStyle(0x1d2b2a).fillRoundedRect(x + 8, 446, 40, 40, 4);
        g.fillStyle(0x8fd9cb).fillRect(x + 12, 450, 32, 22);
        g.fillStyle(0xffffff).fillRoundedRect(x - 44, 300, 88, 32, 8);
        txt(this, x, 316, t('counterSign'), 20, C.houseCss).setOrigin(0.5).setDepth(2);
      } else if (s.type === 'hand') {
        g.fillStyle(0xdfe8e6).fillRect(x - w / 2, 500, w, WALL - 500);
        g.fillStyle(0xf4f8f7).fillRoundedRect(x - w / 2 - 4, 490, w + 8, 12, 3);
        g.fillStyle(0xffffff).fillRoundedRect(x - 34, 470, 40, 20, 4);
        for (let i = 0; i < 6; i++) g.fillStyle([0xf2f2f2, 0xf5d0d0, 0xd0e0f5][i % 3]).fillCircle(x - 28 + i * 6, 480, 3);
        g.fillStyle(0xe8e0d0).fillCircle(x + 22, 474, 13);
        g.fillStyle(0xffffff).fillCircle(x + 22, 474, 5);
        this.stationLabel(x, tx('손 조제'), w);
      } else if (s.type === 'atc') {
        const owned = this.atcOwned(s);
        g.fillStyle(owned ? 0x9aa8b0 : 0xc8d0d4, owned ? 1 : 0.6).fillRoundedRect(x - w / 2, 380, w, WALL - 380, 6);
        g.fillStyle(0x1d2b2a, owned ? 1 : 0.4).fillRect(x - 22, 400, 44, 30);
        g.fillStyle(0x7a8890, owned ? 1 : 0.4).fillRect(x - w / 2 + 7, 450, w - 14, 100);
        if (!owned) {
          g.fillStyle(0x5b726f).fillRoundedRect(x - 14, 470, 28, 22, 4);
          g.lineStyle(4, 0x5b726f).beginPath(); g.arc(x, 470, 8, Math.PI, 0); g.strokePath();
        }
        const label = (s.n ? 'ATC' + (s.n + 1) : 'ATC') + (owned || s.w < 80 ? '' : ' ' + t('locked'));
        this.stationLabel(x, label, w);
      } else if (s.type === 'syrup') {
        const list = openItems(SYRUPS, this.stage), sp = (w - 8) / list.length;
        g.fillStyle(0xdfe8e6).fillRect(x - w / 2, 500, w, WALL - 500);
        g.fillStyle(0xf4f8f7).fillRoundedRect(x - w / 2 - 4, 490, w + 8, 12, 3);
        list.forEach((sy, i) => {
          const bx = x - w / 2 + 4 + i * sp;
          g.fillStyle(0xc8d8d8).fillRoundedRect(bx, 448, sp - 3, 42, 4);
          g.fillStyle(sy.color).fillRoundedRect(bx + 1, 462, sp - 5, 26, 3);
        });
        this.stationLabel(x, '시럽', w);
      } else if (s.type === 'ext') {
        const list = openItems(EXTS, this.stage);
        g.fillStyle(C.wood).fillRect(x - w / 2, 400, w, WALL - 400);
        g.fillStyle(0xf7f1e6).fillRect(x - w / 2 + 5, 408, w - 10, WALL - 412);
        for (let r = 0; r < 3; r++) {
          const y = 460 + r * 46;
          g.fillStyle(darker(C.wood, 10)).fillRect(x - w / 2 + 5, y, w - 10, 5);
          for (let k = 0; k < 3; k++) { const e = list[(r * 3 + k) % list.length]; g.fillStyle(e.color).fillRoundedRect(x - w / 2 + 12 + k * 22, y - 24, 16, 24, 3); }
        }
        this.stationLabel(x, '외용제', w);
      }
      const z = this.add.zone(x, 465, w, 300).setInteractive({ useHandCursor: true }).setDepth(3);
      z.on('pointerdown', (p, lx, ly, ev) => { ev.stopPropagation(); this.goTo(this.stationPt(s), () => this.useStation(s)); });
    }
  }

  // 실내 그림 위의 작업대 이름표
  picStation(g, s) {
    const [x, y] = this.labelPos(s), w = s.w;
    if (s.type === 'otc') { const ko = CORNERS.find(c => c.id === s.corner).ko; fitIn(txt(this, x, y, ko, ko.length > 5 ? 13 : ko.length > 4 || w < 88 ? 15 : 18, '#ffffff').setOrigin(0.5).setDepth(2), w - 6, 26); }
    else if (s.type === 'counter') txt(this, x, y, t('counterSign'), 20, C.houseCss).setOrigin(0.5).setDepth(2);
    else if (s.type === 'atc') {
      const owned = this.atcOwned(s);
      if (!owned) {   // 아직 안 산 기계는 흰 천을 덮어 둔다
        const up = this.endless && mapOf(this.endless).atcUp;
        if (up) { const c = this.add.container(0, 0).setDepth(1.6); g = this.add.graphics(); c.cx = x; c.add(g); c.add(fitIn(txt(this, x, 432, 'ROUND\n' + up.round, 17, '#c4261f', { align: 'center' }).setOrigin(0.5), w - 8, 44)); this.atcCovers.push(c); }
        g.fillStyle(0xeef3f2, 0.93).fillRoundedRect(x - w / 2 - 3, 376, w + 6, WALL - 374, 8);
        g.lineStyle(2, 0xb9c8c5).strokeRoundedRect(x - w / 2 - 3, 376, w + 6, WALL - 374, 8);
        for (const k of [-24, -8, 10, 25]) g.lineBetween(x + k, 400 + Math.abs(k), x + k * 1.12, WALL - 6);
        g.fillStyle(0x5b726f).fillRoundedRect(x - 14, 470, 28, 22, 4);
        g.lineStyle(4, 0x5b726f).beginPath(); g.arc(x, 470, 8, Math.PI, 0); g.strokePath();
      }
      this.stationLabel(x, 'ATC' + (s.n ? s.n + 1 : '') + (owned || w < 80 && this.stage > 1 ? '' : ' ' + t('locked')), w);
    } else this.stationLabel(x, tx({ hand: '손 조제', syrup: '시럽', ext: '외용제' }[s.type]), w);
  }

  stationLabel(x, s, w = 88) {
    const bw = Math.min(80, w - 4);
    const g = this.add.graphics().setDepth(1);
    g.fillStyle(0x2f8f88).fillRoundedRect(x - bw / 2, 340, bw, 28, 6);
    txt(this, x, 354, s, s.length > 4 || bw < 70 ? 14 : 17, '#ffffff').setOrigin(0.5).setDepth(2);
  }

  /* ---------- HUD ---------- */
  makeHUD() {
    const g = this.add.graphics().setDepth(50);
    g.fillStyle(C.house).fillRect(0, 0, W, 50);
    g.fillStyle(0x0b3e3f).fillRect(0, H - 48, W, 48);
    this.hDay = txt(this, 18, 25, '', 26, '#ffffff').setOrigin(0, 0.5).setDepth(51);
    this.hClock = txt(this, 150, 25, '', 26, '#ffffff').setOrigin(0, 0.5).setDepth(51);
    this.hMoney = txt(this, 290, 25, '', 26, '#ffffff').setOrigin(0, 0.5).setDepth(51);
    this.hRep = txt(this, 520, 25, '', 26, '#ffd27a').setOrigin(0, 0.5).setDepth(51);
    this.hBar = this.add.graphics().setDepth(51);
    this.hGoal = fitIn(txt(this, 676, 25, '', 19, '#bfe0da').setOrigin(0, 0.5).setDepth(51), 244, 30);
    txt(this, 18, H - 24, t('carrying'), 20, '#bfe0da').setOrigin(0, 0.5).setDepth(51);
    this.trayBox = this.add.container(0, 0).setDepth(51);
    this.ticketBox = this.add.container(0, 0).setDepth(40);
    this.toastText = txt(this, W / 2, 182, '', 24, '#ffffff', { backgroundColor: '#0e4f50ee', padding: { x: 16, y: 8 } }).setOrigin(0.5).setDepth(1100).setAlpha(0);
    this.tipText = txt(this, W / 2, 182, '', 24, '#ffffff', { backgroundColor: '#7a4a00f0', padding: { x: 16, y: 8 }, align: 'center', wordWrap: { width: 1100 } }).setOrigin(0.5).setDepth(1120).setAlpha(0);
    // 피버 타임 표시: 상단 문구 + 화면 테두리
    this.feverText = txt(this, 800, 25, t('feverLabel'), 28, '#ff6b5e', { stroke: '#3a0f0c', strokeThickness: 4 }).setOrigin(0.5).setDepth(52).setVisible(false);
    this.feverFrame = this.add.graphics().setDepth(45).setVisible(false);
    this.feverFrame.lineStyle(14, 0xe0312b, 0.8).strokeRect(7, 57, W - 14, H - 112);
    // 배속 버튼 (F 키): 1배 → 1.2배 → 1.5배. 연습에서는 배속을 배울 때만 눌린다
    this.time.timeScale = this.tweens.timeScale = 1; this.speed = 1; this.hSpeed = null; this.minSpeed = null;
    if (this.endless) {   // 무한 러시: 1.5배 고정, 위쪽 띠는 라운드 색으로
      this.heat = this.add.graphics().setDepth(50.5); this.rBar = this.add.graphics().setDepth(50.6);
      this.setSpeed(RUSH_SPEED, true);
    }
    if (!this.endless) {
      const sb = this.add.container(958, 25).setDepth(61), sg = this.add.graphics();
      sg.fillStyle(0xffffff, 0.18).fillRoundedRect(-30, -17, 60, 34, 8);
      this.hSpeed = txt(this, 0, 0, '', 18, '#ffffff').setOrigin(0.5);
      const sz = roomy(this.add.zone(0, 0, 60, 34).setInteractive({ useHandCursor: true }), { l: 40, r: 4, down: 88 });
      sz.on('pointerdown', (p, lx, ly, ev) => { ev.stopPropagation(); this.nextSpeed(); });
      sb.add([sg, this.hSpeed, sz]);
      this.setSpeed(this.tutMode ? 1 : this.G.speed || 1, true);
    }
    // 일시정지 버튼 (P 키, 작업창이 없을 때는 ESC도)
    const pb = this.add.container(1018, 25).setDepth(61);
    const pg = this.add.graphics();
    pg.fillStyle(0xffffff, 0.18).fillRoundedRect(-22, -17, 44, 34, 8);
    pg.fillStyle(0xffffff).fillRoundedRect(-9, -9, 6, 18, 2).fillRoundedRect(3, -9, 6, 18, 2);
    const pz = roomy(this.add.zone(0, 0, 44, 34).setInteractive({ useHandCursor: true }), { l: 4, r: 44, down: 88 });
    pz.on('pointerdown', (p, lx, ly, ev) => { ev.stopPropagation(); this.pause(); });
    pb.add([pg, pz]);
    this.pauseBtn = pb;
    this.renderTray();
  }

  updHUD() {
    if (this.endless) { this.updEndless(); if (this.ticketsDirty) { this.ticketsDirty = false; this.renderTickets(); } this.renderPatience(); return; }
    this.hDay.setText(t('day', { n: this.G.day }));
    this.hClock.setText(this.tut ? t('tutClock') : this.closed ? t('closedSign') : clock(this.elapsed, B.dayMs));
    this.hMoney.setText(won(this.G.money));
    this.hRep.setText(t('rep') + ' ★ ' + this.G.rep.toFixed(1));
    this.updGoalText();
    const hk = Math.round(200 * Math.min(1, this.elapsed / B.dayMs)) + '/' + this.fevers.length;
    if (this.hBarK !== hk) { this.hBarK = hk; this.drawDayBar(); }
    if (this.ticketsDirty) { this.ticketsDirty = false; this.renderTickets(); }
    this.renderPatience();
  }

  // 하루 진행 막대: 한 점 움직일 때만 다시 그림
  drawDayBar() {
    this.hBar.clear();
    this.hBar.fillStyle(0xffffff, 0.2).fillRoundedRect(W - 220, 19, 200, 12, 6);
    for (const [a, b] of this.fevers) this.hBar.fillStyle(0xe0312b, 0.85).fillRect(W - 220 + 200 * a / B.dayMs, 19, 200 * (b - a) / B.dayMs, 12);
    this.hBar.fillStyle(0xffd27a, 0.9).fillRoundedRect(W - 220, 19, 200 * Math.min(1, this.elapsed / B.dayMs), 12, 6);
  }

  // 팁: 따로 된 칸에 5초. 떠 있는 동안 일반 문구는 팁 아래로 내려 가리지 않는다
  tip(s) {
    this.tipText.setText(s).setAlpha(1);
    this.tweens.killTweensOf(this.tipText);
    this.tweens.add({ targets: this.tipText, alpha: 0, delay: 5000, duration: 400 });
  }

  // 떠 있는 팁 창(엄마 튜토리얼·주인공 혼잣말·첫 손님 팁) 중 가장 아래 끝. 없으면 0 (약 고르는 창이 열려 있으면 팁 창은 숨으므로 0)
  tipBottom() {
    if (this.overlay) return 0;
    let b = 0;
    if (this.tipText?.alpha > 0) b = Math.max(b, 182 + this.tipText.height / 2);
    const gb = this.guide?.box;
    if (gb?.visible) b = Math.max(b, gb.y + gb.hgt / 2);
    if (this.tut && !this.tut.done && this.tut.box.visible) b = Math.max(b, 278);
    return b;
  }

  toast(s) {
    const b = this.tipBottom();
    // 팁 창이 떠 있으면 아래쪽 바닥(들고 있는 약 줄 바로 위)에: 팁 창도, 화살표가 가리키는 코너 이름표도 가리지 않게
    this.toastText.setY(b ? H - 92 : 182);
    this.toastText.setText(s).setAlpha(1);
    this.tweens.killTweensOf(this.toastText);
    this.tweens.add({ targets: this.toastText, alpha: 0, delay: 1800, duration: 400 });
  }

  floatText(x, y, s, col = '#0f7a5a') {
    const o = txt(this, x, y, s, 26, col, { stroke: '#ffffff', strokeThickness: 5 }).setOrigin(0.5).setDepth(800);
    o.setX(Phaser.Math.Clamp(o.x, o.width / 2 + 10, Math.max(o.width / 2 + 10, W - o.width / 2 - 10)));   // 화면 밖으로 잘리지 않게
    this.tweens.add({ targets: o, y: y - 60, alpha: 0, duration: 1300, onComplete: () => o.destroy() });
  }

  itemLabel(it) {
    if (it.kind === 'otc') return find('otc', it.ref).ko;
    if (it.kind === 'oral' || it.kind === 'powder') return t(it.kind, { days: it.ref });
    if (it.kind === 'syrup') return find('syrup', it.ref).ko + ' ' + it.ml + 'mL';
    return find('ext', it.ref).ko;
  }
  itemTex(it) {
    return it.kind === 'otc' ? 'otc_' + it.ref : it.kind === 'oral' || it.kind === 'powder' ? it.kind : it.kind === 'syrup' ? 'syr_' + it.ref : 'ext_' + it.ref;
  }

  // 주문표: 손님마다 한 장씩 기억해 두고, 내용이 바뀐 것만 다시 만든다 (글자를 새로 굽는 일이 손님이 몰릴 때 렉의 주원인이었음)
  renderTickets() {
    const waiting = this.custs.filter(c => (c.state === 'wait' || c.state === 'enter') && !c.d.soldOut);
    const step = waiting.length > 8 ? Math.floor(1264 / waiting.length) : 158, tw = step - 8;
    const keep = new Set();
    waiting.forEach((c, i) => {
      const sig = tw + '|' + c.d.items.map(it => it.status + ':' + this.itemLabel(it)).join('|');
      let tk = c.ticket;
      if (!tk || !tk.active || tk.sig !== sig) { tk?.destroy(); tk = c.ticket = this.makeTicket(c, tw); tk.sig = sig; this.ticketBox.add(tk); }
      tk.setPosition(10 + i * step, 56);
      keep.add(tk);
    });
    this.ticketBox.list.slice().forEach(o => { if (!keep.has(o)) o.destroy(); });
  }

  makeTicket(c, tw) {
    const h = 104, col = c.d.heroine ? 0xe0507e : c.d.type === 'rx' ? C.red : 0x2f8f88;
    // 바탕은 같은 모양끼리 한 번만 그려 그림으로 굽는다 (도형을 매 프레임 다시 계산하지 않게)
    const key = 'tk_' + tw + '_' + col + (c.d.heroine ? 'h' : '');
    if (!this.textures.exists(key)) {
      const g = this.make.graphics({ add: false });
      g.fillStyle(0xffffff).fillRoundedRect(2, 2, tw, h, 10);
      g.fillStyle(col).fillRoundedRect(2, 2, tw, 26, { tl: 10, tr: 10, bl: 0, br: 0 });
      if (c.d.heroine) g.lineStyle(4, 0xff5c8a).strokeRoundedRect(2, 2, tw, h, 10);
      g.setScale(2).generateTexture(key, (tw + 4) * 2, (h + 4) * 2); g.destroy(); asSize(this, key, tw + 4, h + 4);   // 큰 화면에서도 선명하게 두 배로
    }
    const head = c.d.heroine ? '♥ ' + HEROINES[c.d.heroine].ko + ' · ' + (c.d.type === 'rx' ? CLINICS[c.d.clinic].ko : t('otcTag'))
      : '#' + c.d.id + ' ' + (c.d.type === 'rx' ? (tw < 140 ? '' : t('rxTag') + ' · ') + CLINICS[c.d.clinic].ko : t('otcTag'));
    const parts = [this.add.image(-2, -2, key).setOrigin(0), fitIn(txt(this, 10, 13, head, tw < 140 ? 14 : CLINICS[c.d.clinic]?.ko.length > 3 ? 15 : 17, '#ffffff').setOrigin(0, 0.5), tw - 14, 30)];
    c.d.items.forEach((it, k) => {
      const done = DONE.has(it.status);
      const mark = done ? '✔ ' : it.status === 'atc' ? t('atcTag') + ' ' : it.status === 'staff' || it.status === 'pharm' ? '◆ ' : it.status === 'hand' ? '✎ ' : '· ';
      const col = done ? '#0f7a5a' : it.status === 'atc' ? '#5b6f8a' : it.status === 'staff' ? '#8a5ac0' : it.status === 'pharm' ? '#3a5a9a' : C.ink;
      parts.push(fitIn(txt(this, 10, 34 + k * 22, mark + this.itemLabel(it), tw < 120 ? 13 : tw < 140 ? 14 : 16, col), tw - 14, 21));   // 칸보다 긴 이름(영어 등)은 글자를 줄여 맞춤
    });
    // 처음 3일: 일반약은 어느 코너에 있는지
    if (this.guide && c.d.type === 'otc') { const [s, col] = this.guide.ticketLine(c.d.items[0].ref); parts.push(fitIn(txt(this, 10, 64, s, tw < 140 ? 14 : 16, col), tw - 14, 30)); }
    const z = this.add.zone(tw / 2, h / 2, tw, h).setInteractive({ useHandCursor: true });
    z.on('pointerdown', (p, lx, ly, ev) => { ev.stopPropagation(); this.goCounter(c); });
    parts.push(z);
    return this.add.container(0, 0, parts);
  }

  trayStep() { return !this.focus ? 182 : this.tray.length > 5 ? 155 : 186 - 2; }
  renderTray() {
    this.trayBox.removeAll(true);
    if (!this.tray.length) { this.trayBox.add(txt(this, 150, H - 24, t('trayEmpty'), 17, '#7fa9a3').setOrigin(0, 0.5)); return; }
    const st = this.trayStep();
    this.tray.forEach((it, i) => {
      const x = 150 + i * st;
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 0.12).fillRoundedRect(x, H - 42, st - 8, 36, 8);
      const im = this.add.image(x + 18, H - 24, this.itemTex(it)).setScale(0.45);
      const tag = (it.cid ? '#' + it.cid + ' ' : '') + this.itemLabel(it);
      const tx = fitIn(txt(this, x + 36, H - 24, tag, 16, '#ffffff').setOrigin(0, 0.5), st - 48, 34);
      const z = this.add.zone(x + st / 2 - 4, H - 24, st - 8, 36).setInteractive({ useHandCursor: true });
      z.on('pointerdown', (p, lx, ly, ev) => { ev.stopPropagation(); this.discard(i); });
      this.trayBox.add([g, im, tx, z]);
    });
  }

  discard(i) {
    const it = this.tray[i];
    if (!it) return;
    if (it.cid) { const c = this.custs.find(c => c.d.id === it.cid); if (c) c.d.items[it.idx].status = 'todo'; }
    this.tray.splice(i, 1);
    this.renderTray(); this.ticketsDirty = true;
  }

  addTray(it) {
    if (this.tray.length >= B.trayMax) { this.toast(t('trayFull')); return false; }
    this.tray.push(it); this.renderTray(); this.ticketsDirty = true;
    sfx('pick');
    return true;
  }

  /* ---------- 입력 ---------- */
  makeInput() {
    this.keys = this.input.keyboard.addKeys('A,D,W,S,E,SPACE,LEFT,RIGHT,UP,DOWN,ESC,P');
    this.input.keyboard.on('keydown', ev => {
      if (this.paused) { if (ev.code === 'Escape' || ev.code === 'KeyP') this.resume(); return; }
      if (ev.code === 'KeyP') return this.pause();
      if (ev.code === 'KeyF' && !this.overlay) return this.nextSpeed();
      if (ev.code === 'KeyQ') return this.useFocus();
      if (this.overlay) { if (ev.code === 'Escape' && this.overlay.closable !== false) this.closeOverlay(); else this.overlay.onKey?.(ev, true); return; }
      if (ev.code === 'Escape') return this.pause();
      if (this.tut?.block && ['Space', 'Enter', 'KeyE'].includes(ev.code)) return this.tut.click();   // 튜토리얼 대사 넘기기
      if (ev.code === 'KeyE' || ev.code === 'Space') this.interactNear();
    });
    this.input.keyboard.on('keyup', ev => { if (this.overlay && !this.paused) this.overlay.onKey?.(ev, false); });
    this.input.on('pointerdown', (p, over) => {
      if (this.paused || this.overlay || over.length) return;
      if (p.y > 60 && p.y < H - 48) this.floorClick(p);
    });
  }

  floorClick(p) { this.goTo(Phaser.Math.Clamp(p.x, 30, W - 30), null); }

  interactNear() {
    let best = null, bd = 60;
    for (const s of this.L.stations) { const d = Math.abs(s.x - this.player.x); if (d < bd) { bd = d; best = s; } }
    if (best) this.useStation(best);
  }

  walkMul() { return (this.own.shoes ? EFFECT.shoesWalk : 1) * (this.focus?.on ? FOCUS.walk : 1); }
  goTo(x, cb) { if (this.paused || this.overlay || this.tut?.block || this.tut?.lock) return; this.target = { x, cb }; }

  updPlayer(dt) {
    if (this.overlay) { this.fx.walk(false, 0); return; }
    const k = this.keys, left = k.A.isDown || k.LEFT.isDown, right = k.D.isDown || k.RIGHT.isDown;
    const sp = B.walk.player * this.walkMul() * dt / 1000, px0 = this.player.x;
    let moving = false;
    if (left || right) {
      this.target = null;
      this.player.x = Phaser.Math.Clamp(this.player.x + (right ? sp : -sp), 30, W - 30);
      moving = true;
    } else if (this.target) {
      const dx = this.target.x - this.player.x;
      if (Math.abs(dx) <= sp) {
        this.player.x = this.target.x;
        const cb = this.target.cb; this.target = null;
        cb && cb();
      } else { this.player.x += Math.sign(dx) * sp; moving = true; }
    }
    this.walkT = moving ? this.walkT + dt / 1000 : 0;
    this.player.y = FEET - Math.abs(Math.sin(this.walkT * 12)) * 5;
    this.fx.walk(moving, Math.sign(this.player.x - px0));
  }

  /* ---------- 배속 ---------- */
  // 하루 전체(손님·걸음·조제·시계·애니메이션)가 같은 비율로 빨라진다
  setSpeed(v, quiet) {
    this.speed = [1, 1.2, 1.5].includes(v) ? v : 1;
    if (!this.tutMode) this.G.speed = this.speed;
    this.time.timeScale = this.speed; this.tweens.timeScale = this.speed;
    this.hSpeed?.setText('▶ ' + this.speed + 'x').setColor(this.speed > 1 ? '#ffd27a' : '#ffffff');
    if (!quiet) {
      sfx('click');
      if (this.tut) return this.tut.onSpeed(this.speed);
      const fresh = (this.minSpeed ?? 1.5) === 1.5;   // 오늘 아직 1.5배 아래로 내린 적 없음 (하루 시작 전 포함)
      this.toast(this.speed === 1.5 ? t(fresh ? 'speedFast' : 'speedFastLate') : t('speedNow', { n: this.speed }));
    }
  }
  nextSpeed() { if (this.tut && !this.tut.speeding || this.endless || this.paused || this.ending) return; this.setSpeed({ 1: 1.2, 1.2: 1.5, 1.5: 1 }[this.speed] || 1); }
  // 빠른 손 보너스: 하루를 처음부터 끝까지 1.5배로 하면 오늘 팁·콤보의 10%를 더 준다
  fastBonus() {
    if (this.tut || this.minSpeed !== 1.5) return;
    const n = Math.round(this.stats.tips * B.fastTip / 100) * 100;
    if (n <= 0) return;
    this.G.money += n; this.stats.fast = n;
  }
  dtOf(delta) { return Math.min(delta, 100) * (this.tut ? 1 : this.speed || 1); }

  /* ---------- 일시정지 ---------- */
  pause() {
    if (this.paused || this.ending) return;
    this.paused = true;
    this.time.paused = true; this.tweens.pauseAll();
    this.target = null;
    const c = this.add.container(0, 0).setDepth(3000);
    const dim = this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.6).setInteractive();
    duckBgm(true);
    const g = this.add.graphics(); g.fillStyle(0xffffff).fillRoundedRect(W / 2 - 260, 130, 520, 500, 22);
    c.add([dim, g, txt(this, W / 2, 190, t('pauseTitle'), 44, C.houseCss).setOrigin(0.5), txt(this, W / 2, 236, t('pauseSub'), 18, C.mute).setOrigin(0.5)]);
    c.add(button(this, W / 2, 310, 320, 60, t('pauseResume'), () => this.resume(), { fill: C.red, size: 26 }));
    c.add(button(this, W / 2, 390, 320, 56, t('pauseHelp'), () => this.pauseHelp(), { fill: 0x2f8f88, size: 23 }));
    c.add(button(this, W / 2, 470, 320, 56, t('pauseSettings'), () => openSettings(this, 3500), { fill: 0x2f8f88, size: 23 }));
    c.add(button(this, W / 2, 550, 320, 56, t(this.endless ? 'endlessMaps' : 'pauseTitleBtn'), () => this.askQuit(), { fill: 0x5b726f, size: 23 }));
    this.pauseBox = c;
  }

  resume() {
    if (!this.paused) return;
    this.coachBox?.destroy(); this.coachBox = null; this.helpBox?.destroy(); this.helpBox = null;
    this.pauseBox?.destroy(); this.pauseBox = null;
    this.settingsBox?.destroy(); this.settingsBox = null;
    duckBgm(false);
    this.paused = false;
    this.time.paused = false; this.tweens.resumeAll();
  }

  // 도움말 책. 연습을 다시 하면 오늘은 아침부터 다시 하므로 먼저 묻는다
  pauseHelp() { openHelp(this, { depth: 3100, stage: this.stage, practice: this.tut || this.endless ? null : () => this.askPractice() }); }
  askPractice() {
    const c = this.add.container(0, 0).setDepth(3200);
    const g = this.add.graphics(); g.fillStyle(0xffffff).fillRoundedRect(W / 2 - 320, 230, 640, 250, 18).lineStyle(3, 0x2f8f88).strokeRoundedRect(W / 2 - 320, 230, 640, 250, 18);
    c.add([this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.5).setInteractive(), g, txt(this, W / 2, 312, t('helpPracticeAsk'), 23, C.ink, { align: 'center', lineSpacing: 8, wordWrap: { width: 580 } }).setOrigin(0.5)]);
    c.add(button(this, W / 2 - 120, 424, 210, 56, t('helpPracticeGo'), () => { duckBgm(false); startPractice(this, true); }, { fill: C.red, size: 22 }));
    c.add(button(this, W / 2 + 120, 424, 210, 56, t('cancel'), () => c.destroy(), { fill: 0x5b726f, size: 22 }));
    this.quitBox = c;
  }

  askQuit() {
    const c = this.add.container(0, 0).setDepth(3100);
    const dim = this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.4).setInteractive();
    const g = this.add.graphics(); g.fillStyle(0xffffff).fillRoundedRect(W / 2 - 320, 230, 640, 250, 18);
    c.add([dim, g, txt(this, W / 2, 310, t(this.endless ? 'quitAskEndless' : this.tut ? 'quitAskTut' : 'quitAsk'), 24, C.ink, { align: 'center', lineSpacing: 8, wordWrap: { width: 560 } }).setOrigin(0.5)]);
    c.add(button(this, W / 2 - 120, 420, 210, 56, t(this.endless ? 'endlessMaps' : 'pauseTitleBtn'), () => this.quitToTitle(), { fill: C.red, size: 22 }));
    c.add(button(this, W / 2 + 120, 420, 210, 56, t('cancel'), () => c.destroy(), { fill: 0x5b726f, size: 22 }));
    this.quitBox = c;
  }

  // 그날 아침 저장으로 되돌리고 타이틀로
  quitToTitle() {
    this.time.paused = false; this.tweens.resumeAll();
    this.paused = false; this.ending = true;
    duckBgm(false);
    if (this.endless) { window.ptEndlessEnd?.(); return this.scene.start('Endless', { map: this.endless }); }
    window.ptReload?.();
    this.scene.start('Title');
  }

  /* ---------- 손님 ---------- */
  spawnPreset(p) { return this.trySpawn(p); }

  // preset: 튜토리얼처럼 정해진 손님 (인내심 무한)
  trySpawn(preset, heroine = false) {
    const used = new Set(this.custs.filter(c => c.state !== 'leave').map(c => c.spot));
    const free = this.L.spots.map((x, i) => i).filter(i => !used.has(i));
    if (!free.length) return null;
    const d = preset ? { ...JSON.parse(JSON.stringify(preset)), id: this.nextId++, max: 1e9, patience: 1e9 }
      : heroine ? heroineOrder(Math.random, this.G.day, B, this.hero, this.nextId++, this.stage)
      : makeCustomer(Math.random, this.G.day, B, this.nextId++, LOOKS.length, this.spawnMods());
    if (heroine && this.endless) { d.max *= patCut(this.G.day, B, this.mods); d.patience = d.max; this.rushAt = null; this.rushN++; }   // 다른 손님처럼 라운드가 오를수록 급해진다
    if (!preset) {
      if (this.own.chair) { d.max *= EFFECT.chairPatience; d.patience = d.max; }
      // 아파트 약국 단골 정숙 여사 (현서 엄마): 하루 한 번쯤 내과 처방을 들고 옴
      if (!heroine && this.G.branch === 's2b' && d.type === 'rx' && d.clinic === 'im' && !this.vipToday && Math.random() < 0.25) { d.tex = 'jeongsuk_walk'; d.vip = t('vipJeongsuk'); this.vipToday = true; }
      // 재고 예약: 모자라면 품절 손님 (들어왔다가 바로 돌아감)
      const need = needOf(d);
      if (canTake(this.G.stock, need)) { apply(this.G.stock, need, -1); d.need = need; }
      else d.soldOut = true;
    }
    const spot = free[0], door = this.doorPt();
    const spr = this.placeActor(this.add.image(door.x, door.y, d.tex || 'cust' + d.look).setOrigin(0.5, 1).setDepth(5 + spot * 0.01), door);
    const c = { d, spr, spot, state: 'enter', bubble: null };
    if (!this.L.top && (this.weather === 'rain' || this.weather === 'snow')) c.umb = umbrella(this, spr);
    if (d.heroine) this.heroineArrive(c);
    else if (d.vip) c.vtag = this.nameTag(spr.x, d.vip, 0x9a6a3a);
    spr.setInteractive({ useHandCursor: true }).on('pointerdown', (p, lx, ly, ev) => { ev.stopPropagation(); this.goCounter(c); });
    this.custs.push(c);
    sfx('door');
    const hint = d.type === 'rx' ? 'hintRx' : 'hintOtc';
    if (!d.soldOut && !d.heroine && !this.G.hints[hint]) { this.G.hints[hint] = 1; this.tip(t(hint)); }
    return c;
  }

  nameTag(x, s, col) {
    const tag = this.add.container(x, -200).setDepth(9);
    const tx = txt(this, 0, 0, s, 16, '#ffffff').setOrigin(0.5);
    const g = this.add.graphics(); g.fillStyle(col).fillRoundedRect(-tx.width / 2 - 8, -12, tx.width + 16, 24, 12).lineStyle(2, 0xffffff).strokeRoundedRect(-tx.width / 2 - 8, -12, tx.width + 16, 24, 12);
    tag.add([g, tx]);
    return tag;
  }

  // 말풍선 바탕은 모양마다 그림 하나로 구워 두고 같이 쓴다 (도형은 매 화면 다시 계산돼 손님이 많으면 무거움)
  bubbleTex(corner, hero, line) {
    const key = 'bub_' + corner + '_' + (hero ? 1 : 0) + (line ? 1 : 0);
    if (this.textures.exists(key)) return key;
    const g = this.make.graphics({ x: 0, y: 0, add: false }).translateCanvas(56, 62);
    g.fillStyle(0xffffff).fillRoundedRect(-52, -58, 104, 62, 10).fillTriangle(-8, 4, 8, 4, 0, 14);
    if (hero) { g.lineStyle(4, 0xff5c8a).strokeRoundedRect(-52, -58, 104, 62, 10); if (corner !== null) g.lineStyle(2, corner).strokeRoundedRect(-48, -54, 96, 54, 8); }
    else if (corner !== null) g.lineStyle(4, corner).strokeRoundedRect(-52, -58, 104, 62, 10);
    else g.lineStyle(2, C.red).strokeRoundedRect(-52, -58, 104, 62, 10);
    if (line) g.lineStyle(2, 0xffffff).lineBetween(0, 14, 0, 76);
    g.generateTexture(key, 112, line ? 140 : 80); g.destroy();
    return key;
  }

  makeBubble(c) {
    // 머리 바로 위에 띄운다. 바로 옆자리와 겹칠 때만 levelBubbles가 한 칸 올린다
    c.high = false;
    const b = this.add.container(c.spr.x, this.bubY(c)).setDepth(8);
    // 일반약은 코너 색 테두리(진열대 칸 색과 같음). 히로인은 바깥 분홍 + 안쪽 코너 색
    const corner = c.d.type === 'otc' ? CORNERS.find(x => x.id === find('otc', c.d.items[0].ref).corner)?.color ?? 0x2f8f88 : null;
    b.add(this.add.image(-56, -62, this.bubbleTex(corner, !!c.d.heroine, false)).setOrigin(0));
    if (c.d.type === 'otc') {
      const it = c.d.items[0];
      b.add(this.add.image(-30, -27, this.itemTex(it)).setScale(0.62));
      b.add(fitIn(txt(this, 10, -27, find('otc', it.ref).ko, 15, C.ink, { align: 'center', wordWrap: { width: 58 } }).setOrigin(0.5), 62, 42));   // 긴 단어(영어)는 줄여 맞춤
    } else {
      const ck = CLINICS[c.d.clinic].ko;
      b.add(this.add.image(-30, -27, 'rxpaper').setScale(0.62));
      b.add(fitIn(txt(this, 12, -36, ck, ck.length > 3 ? 13 : 17, '#c4261f').setOrigin(0.5), 62, 22));
      b.add(fitIn(txt(this, 12, -16, (c.d.items.length === 1 ? t('kinds1') : t('kindsN', { n: c.d.items.length })), 15, C.mute).setOrigin(0.5), 62, 22));
    }
    if (c.d.heroine) b.add(this.add.image(48, -56, 'heart').setScale(0.8));
    if (!this.textures.exists('pbarFill')) {   // 한 번만: 2배 크기로 만들어 반으로 줄여 씀(선명하게)
      const m = this.make.graphics({ add: false });
      m.fillStyle(0xe6ecea).fillRoundedRect(0, 0, 176, 14, 6).generateTexture('pbarBg', 176, 14);
      m.clear().fillStyle(0xffffff).fillRoundedRect(0, 0, 176, 14, 6).generateTexture('pbarFill', 176, 14); m.destroy();
    }
    b.barBg = this.add.image(-44, -8, 'pbarBg').setOrigin(0).setScale(0.5);
    b.bar = this.add.image(-44, -8, 'pbarFill').setOrigin(0).setScale(0.5);
    b.add([b.barBg, b.bar]);
    if (c.d.soldOut) {
      const st = txt(this, 0, -30, t('soldOutTag'), 26, '#e0312b', { stroke: '#ffffff', strokeThickness: 5 }).setOrigin(0.5).setAngle(-14);
      b.add(st);
    }
    c.bubble = b; b.corner = corner;
  }
  // 붙어 앉은 손님끼리만 말풍선을 아래·위로 엇갈린다. 되도록 지금 높이를 지키고, 옆이 비면 머리 바로 위로 내려온다
  levelBubbles(key) {
    const list = this.custs.filter(c => c.bubble?.active).sort((a, b) => a.spot - b.spot), runs = [];
    for (const c of list) { const r = runs[runs.length - 1]; if (r && c.spot - r[r.length - 1].spot === 1) r.push(c); else runs.push([c]); }
    this.bubKey = key;
    for (const r of runs) {
      const cost = s => r.filter((c, i) => c.high !== ((i + s) % 2 === 1)).length, s = r.length > 1 && cost(1) < cost(0) ? 1 : 0;
      r.forEach((c, i) => {
        const h = (i + s) % 2 === 1; if (c.high === h) return;
        c.high = h; c.bubble.list[0].setTexture(this.bubbleTex(c.bubble.corner, !!c.d.heroine, h));
        this.tweens.add({ targets: c.bubble, y: this.bubY(c), duration: 180, ease: 'Sine.easeOut' });
      });
    }
  }

  renderPatience() {
    if (!this.L.top) { let k = ''; for (const c of this.custs) if (c.bubble?.active) k += c.spot + ','; if (k !== this.bubKey) this.levelBubbles(k); }   // 손님이 오거나 갔을 때만
    for (const c of this.custs) {
      if (!c.bubble?.active) continue;   // 장면이 바뀌는 순간 이미 지워진 말풍선은 건너뛴다
      const f = Math.max(0, c.d.patience / c.d.max);
      const col = f > 0.5 ? 0x3fbf7f : f > 0.25 ? 0xf0b64a : 0xe0312b, k = Math.round(f * 88);
      if (c.bubble.barK === k) continue;   // 한 점이라도 줄었을 때만 다시 그림
      c.bubble.barK = k;
      c.bubble.bar.setCrop(0, 0, 176 * f, 14).setTint(col);
    }
  }

  updCust(c, dt) {
    const sp = B.walk.cust * dt / 1000;
    if (c.tag) this.updHeroineTag(c, dt);
    if (c.say?.active) {   // 인연 손님의 한마디: 걸어가는 동안 따라가고, 주문 말풍선이 뜨면 그 위로
      const hh = c.say.list[1].height / 2, y = c.bubble?.active ? c.bubble.y - 48 * c.bubble.scaleY - hh - 14 : this.up(c.spr, 150);
      c.say.setPosition(Phaser.Math.Clamp(c.spr.x, c.say.halfW, W - c.say.halfW), Math.max(70 + hh, y));
    }
    if (c.vtag) c.vtag.setPosition(c.spr.x, this.tagY(c.spr)).setAlpha(c.state === 'leave' ? Math.max(0, c.vtag.alpha - dt / 600) : 1);
    // 우산: 걸어 들어올 때만 편다 (나갈 때는 아직 실내라 접은 채로)
    if (c.umb) c.umb.setVisible(c.state === 'enter').setPosition(c.spr.x, c.spr.y - c.spr.displayHeight + 14);
    if (c.state === 'enter') {
      if (this.stepTo(c.spr, this.spotPt(c.spot), sp)) {
        if (c.spot < this.L.chairs && this.L.seatY && this.pic) this.sit(c); else this.settle(c.spr, c.spot < this.L.chairs ? 8 : 0);
        this.makeBubble(c); this.ticketsDirty = true;
        if (c.d.soldOut) { c.state = 'sorry'; c.sorryT = 1600; } else c.state = 'wait';
      } else this.settle(c.spr);
    } else if (c.state === 'wait') {
      c.d.patience -= dt;
      if (c.d.patience <= 0) this.leave(c, false);
    } else if (c.state === 'sorry') {
      c.sorryT -= dt;
      if (c.sorryT <= 0) this.soldOutLeave(c);
    } else if (c.state === 'leave' || c.state === 'pay') {
      if (c.legs) this.stand(c);
      const there = this.stepTo(c.spr, c.state === 'pay' ? this.payPt() : this.exitPt(), sp * 1.6);
      this.settle(c.spr, Math.abs(Math.sin(this.time.now / 80)) * 3);
      if (there) {
        if (c.state === 'pay') c.state = 'leave';
        else { c.spr.destroy(); c.umb?.destroy(); c.tag?.destroy(); c.vtag?.destroy(); this.custs.splice(this.custs.indexOf(c), 1); this.ticketsDirty = true; }
      }
    }
  }

  leave(c, happy) {
    c.bubble?.destroy(); c.bubble = null;
    c.state = happy ? 'pay' : 'leave';
    this.ticketsDirty = true;
    if (!happy) {
      // 이 손님 몫의 ATC·직원 작업·완성 바구니 정리
      for (const id in this.atcs) if (this.atcs[id].task.c === c) { delete this.atcs[id]; this.toast(t('atcCancel')); }
      if (this.staff?.job?.task?.c === c) this.staffCancel();
      this.basket = this.basket.filter(it => it.cid !== c.d.id);
      if (c.d.need) { apply(this.G.stock, c.d.need, 1); c.d.need = null; }
      this.stats.missed++;
      sfx('angry');
      if (this.inFever) this.stats.feverMissed++;
      this.G.rep = clampRep(this.G.rep + B.rep.miss);
      this.floatText(c.spr.x, this.up(c.spr, 170), t('left'), '#c4261f');
      c.spr.setTint(0xb0b0b0);
      if (c.d.heroine) this.loveHit(c, 'miss', this.lines().miss);
      this.tray = this.tray.filter(it => it.cid !== c.d.id);
      this.renderTray();
      this.combo = 0; this.fx.breakCombo();
    }
  }

  soldOutLeave(c) {
    c.bubble?.destroy(); c.bubble = null;
    c.state = 'leave';
    this.stats.soldOut++;
    sfx('soldout');
    this.G.rep = clampRep(this.G.rep + B.rep.soldOut);
    this.floatText(c.spr.x, this.up(c.spr, 170), t('soldOutSay'), '#8a5a2b');
    c.spr.setTint(0xb0b0b0);
    if (c.d.heroine) this.loveHit(c, 'soldOut', this.lines().soldOut);
    this.ticketsDirty = true;
  }

  /* ---------- 투약 ---------- */
  // 처방약은 약사가 든 약 + 직원이 완성 바구니에 둔 약을 합쳐서 확인
  held(cid) { return [...this.tray.filter(it => it.cid === cid), ...this.basket.filter(it => it.cid === cid)]; }

  readyFor(c) {
    if (c.d.type === 'otc') return this.tray.some(it => it.kind === 'otc' && it.ref === c.d.items[0].ref);
    const mine = this.held(c.d.id);
    return c.d.items.every((it, idx) => mine.some(x => x.idx === idx));
  }

  deliver(c) {
    if (c.state !== 'wait') return;
    const d = c.d;
    if (d.type === 'otc') {
      const want = d.items[0].ref;
      const i = this.tray.findIndex(it => it.kind === 'otc' && it.ref === want);
      if (i >= 0) { this.tray.splice(i, 1); return this.serve(c); }
      const corner = find('otc', want).corner;
      const w = this.tray.findIndex(it => it.kind === 'otc' && find('otc', it.ref).corner === corner);
      if (w >= 0) { this.tray.splice(w, 1); this.renderTray(); return this.wrong(c); }
      return this.toast(t('notPicked'));
    }
    const mine = this.held(d.id);
    const bad = mine.filter(it => it.wrong);
    if (bad.length) {
      bad.forEach(it => { d.items[it.idx].status = 'todo'; });
      this.tray = this.tray.filter(it => !it.wrong || it.cid !== d.id);
      this.renderTray(); this.ticketsDirty = true;
      return this.wrong(c);
    }
    if (mine.length < d.items.length) return this.toast(t('notReady', { a: mine.length, b: d.items.length }));
    const fromStaff = this.basket.filter(it => it.cid === d.id).length;
    this.tray = this.tray.filter(it => it.cid !== d.id);
    this.basket = this.basket.filter(it => it.cid !== d.id);
    this.serve(c, fromStaff);
  }

  deliverAny() {
    const c = this.custs.find(c => c.state === 'wait' && this.readyFor(c));
    if (c) this.deliver(c); else this.toast(t('noneReady'));
  }

  // byPharm: 고용 약사가 건넴 (콤보는 그대로 두고 매출만)
  serve(c, fromStaff = 0, byPharm = false) {
    if (this.tut) {
      const hy = this.up(c.spr, 110);
      sfx('coin'); this.fx.burst(c.spr.x, hy, 8); this.fx.coins(c.spr.x, hy, 2);   // 연습에서도 영업 때와 같은 소리와 반짝임
      this.floatText(c.spr.x, this.up(c.spr, 170), t('thanks')); this.renderTray(); this.leave(c, true); this.tut.onServe(c); return;
    }
    const frac = Math.max(0, c.d.patience / c.d.max);
    const raw = basePay(c.d, B, stageOf(this.stage).rxMul, this.own.light ? EFFECT.lightPrice : 1), base = this.inFever ? Math.round(raw * B.fever.payMul / 100) * 100 : raw;
    // 팁: 집중하는 동안 2배, 내가 PERFECT로 만든 약마다 조금 더
    const tip = tipFor(base, frac, B) * (this.focus?.on && !byPharm ? FOCUS.tip : 1) + (c.d.perfect || 0) * B.perfectTip;
    if (this.inFever) this.stats.fever += base - raw;
    const now = this.elapsed;
    if (!byPharm) {
      this.combo = now - this.lastServe <= B.comboWindow ? this.combo + 1 : 1;
      this.lastServe = now;
      this.stats.bestCombo = Math.max(this.stats.bestCombo, this.combo);
    }
    const bonus = byPharm ? 0 : comboBonus(this.combo, B);
    this.G.money += base + tip + bonus;
    if (c.d.need) apply(this.used, c.d.need, 1);
    this.stats.revenue += base; this.stats.tips += tip + bonus; this.stats.served++;
    if (c.d.type === 'otc') this.stats.otc = (this.stats.otc || 0) + 1; else if (c.d.clinic === 'ped') this.stats.ped = (this.stats.ped || 0) + 1;
    this.G.rep = clampRep(this.G.rep + repServe(frac, B));
    this.floatText(c.spr.x, this.up(c.spr, 170), '+' + won(base + tip + bonus));
    sfx('coin'); if (this.combo > 1 && !byPharm) sfx('combo', this.combo);
    const hy = this.up(c.spr, 110);
    this.fx.burst(c.spr.x, hy, byPharm ? 5 : 8 + Math.min(12, this.combo)); this.fx.coins(c.spr.x, hy, byPharm ? 2 : 2 + Math.floor(this.combo / 4));
    if (!byPharm) { this.fx.combo(this.combo, bonus); if (this.focus?.serve(this.combo)) this.focusReady(); }
    if (this.combo > 1 && !byPharm) this.guide?.tip('combo');
    this.renderTray();
    if (c.d.heroine) this.loveServe(c, frac);
    if (fromStaff && this.sAct === this.staff) this.staffLove(Math.min(fromStaff, STAFF_LOVE.itemMax - (this.staffItemLove || 0)), 'item');
    if (this.sAct && !byPharm && this.combo === STAFF_LOVE.comboAt && !this.highFived) this.highFive();
    this.leave(c, true);
    this.checkGoal(false);
  }

  /* ---------- 집중 모드 (M25) ---------- */
  focusReady() {
    sfx('ready'); this.fx.ring(this.focusBtn.x, this.focusBtn.y, 0xffc83a, 1.8, 1014);
  }
  // 튜토리얼: 게이지를 가득 채워 준다. 연습이라 누른 뒤에도 약을 건넬 때까지 줄지 않는다
  practiceFocus() {
    this.focus = new Focus(1); this.focus.v = this.focus.max;
    this.focusBtn = new FocusButton(this, () => this.useFocus()); this.focusReady();
  }

  /* ---------- 처음 나온 기능 안내 (M26) ---------- */
  // 영업을 멈추고 그 자리를 비춘다. 누르면 이어서 영업
  checkFirsts(dt) {
    if ((this.coachT -= dt) > 0) return; this.coachT = 300;
    if (this.endless || this.ending || this.paused || this.overlay || this.elapsed < 4500) return;   // 아침 카드가 걷힌 뒤부터
    const due = firstDue(this); if (!due) return;
    const [id, hole] = due, h = this.G.hints;
    h[id === 'focus' ? 'focus' : 'c_' + id] = 1; this.coachT = 5000;
    this.paused = true; this.time.paused = true; this.tweens.pauseAll(); duckBgm(true); sfx('ready');
    this.coachBox = spotCard(this, { hole, title: t(id === 'focus' ? 'focusTitle' : 'coach_' + id), body: t(id === 'focus' ? 'focusHelp' : 'coach_' + id + '_b', { mul: B.fever.payMul }), next: t('coachOk'), onNext: () => this.resume(), depth: 2900 });
  }
  coachRect(kind, o) {
    if (kind === 'focus') return { x: this.focusBtn.x - 118, y: H - 84, w: 212, h: 80 };
    if (kind === 'fever') { const f = this.feverText; return { x: f.x - f.width / 2 - 16, y: 3, w: f.width + 32, h: 46 }; }
    if (kind === 'actor') return { x: o.x - o.displayWidth / 2 - 14, y: o.y - o.displayHeight - 14, w: o.displayWidth + 28, h: o.displayHeight + 28 };
    return this.stationRect(o);
  }
  stationRect(s) { const w = Math.max(84, s.w + 8); return { x: this.labelPos(s)[0] - w / 2, y: 332, w, h: WALL - 326 }; }
  useFocus() {
    if (!this.focus || this.paused || this.ending) return;
    if (!this.focus.start()) { if (!this.focus.on) this.toast(t('focusNotYet')); return; }
    this.notice?.destroy?.();
    sfx('focus'); if (!this.endless && !this.inFever) bgm('fever');
    const p = this.player; this.fx.ring(p.x, this.up(p, 60), 0xffc83a, 4); this.fx.burst(p.x, this.up(p, 60), 26);
    if (!fxLow()) this.cameras.main.flash(200, 255, 220, 120, true);
  }
  updFocus(dt) {
    if (!this.focus) return;
    if (this.focus.on) this.lastServe += dt;   // 집중하는 동안 콤보 시간은 멈춤
    if (this.focus.tick(dt) && !this.endless && !this.inFever) bgm('shop');
    this.focusBtn.update(this.focus);
  }
  // PERFECT·GOOD: 손님 몫에 적어 두고(팁) 게이지를 채운다
  grade(kind, d) {
    this.fx.grade(kind);
    if (this.tut || !this.focus) return;
    if (kind === 'perfect') { d.perfect = (d.perfect || 0) + 1; this.stats.perfect = (this.stats.perfect || 0) + 1; }
    if (this.focus.add(kind === 'perfect' ? FOCUS.perfect : FOCUS.good)) this.focusReady();
  }

  /* ---------- 오늘의 목표 ---------- */
  // final: 영업 종료 판정 ("0명·0번" 목표는 끝까지 지켜야 달성)
  checkGoal(final) {
    const g = this.goal;
    if (!g || g.done) return;
    const p = goalProgress(g, this.stats);
    if ((p.end && final && p.ok) || (!p.end && p.ok)) {
      g.done = true;
      this.G.money += g.reward; this.G.rep = clampRep(this.G.rep + GOAL_REP);
      this.stats.goalPaid = g.reward;
      sfx('goal');
      this.toast(t('goalDone', { won: won(g.reward) }));
      this.floatText(this.player.x, this.up(this.player, 200), t('goalDone', { won: won(g.reward) }), '#c4261f');
    }
  }

  updGoalText() {
    const g = this.goal;
    if (!g || this.inFever) { this.hGoal.setVisible(false); return; }
    this.hGoal.setVisible(true);
    const p = goalProgress(g, this.stats);
    const mark = g.done ? ' ✔' : p.end ? (p.failed ? ' ✖' : '') : ' (' + p.cur + '/' + p.max + ')';
    this.hGoal.setText(t('goalLabel') + ': ' + goalText(g) + mark).setColor(g.done ? '#7fe0a8' : p.failed ? '#ff8a80' : '#bfe0da');
  }

  wrong(c) {
    if (this.tut) { sfx('wrong'); this.toast(t('wrongItem')); this.tut.onWrong(); return; }
    this.stats.wrong++;
    sfx('wrong');
    this.G.rep = clampRep(this.G.rep + B.rep.wrong);
    this.combo = 0; this.fx.breakCombo();
    this.toast(t('wrongItem'));
    this.floatText(c.spr.x, this.up(c.spr, 170), '✖', '#c4261f');
    if (!fxLow()) this.cameras.main.shake(150, 0.004);
    if (c.d.heroine) this.loveHit(c, 'wrong', this.lines().wrong);
  }

  /* ---------- 작업대 ---------- */
  tasks(kind) {
    const out = [];
    for (const c of this.custs) if (c.state === 'wait') c.d.items.forEach((it, idx) => { if (it.kind === kind && it.status === 'todo') out.push({ c, idx, it }); });
    return out;
  }
  // 고르는 사이에 직원이 가져갔거나 손님이 떠났는지
  stillTodo(task) { return task.it.status === 'todo' && task.c.state === 'wait'; }

  // 작업창을 연 처방은 약사 몫으로 잡아 둠 (직원이 가져가지 않게). 끝내지 않고 닫으면 되돌림
  holdTask(task) {
    task.it.status = 'hand'; this.ticketsDirty = true;
    this.overlay.onClose = () => { if (task.it.status === 'hand') task.it.status = 'todo'; this.ticketsDirty = true; };
  }

  // 안전장치: 실제 작업이나 실물이 없는데 "작업 중·완성"으로 남은 처방을 할 일로 되돌림
  healTasks() {
    const inAtc = new Set(Object.values(this.atcs).map(j => j.task.it));
    for (const c of this.custs) {
      if (c.state !== 'wait') continue;
      c.d.items.forEach((it, idx) => {
        const has = list => list.some(x => x.cid === c.d.id && x.idx === idx);
        const ok = it.status === 'atc' ? inAtc.has(it)
          : it.status === 'staff' ? this.staff?.job?.task?.it === it
          : it.status === 'carry' || it.status === 'ready' ? has(this.tray) || has(this.basket)
          : it.status === 'pharm' ? !!this.ph?.jobs.some(j => j.c === c)
          : it.status === 'hand' ? !!this.overlay : true;
        if (!ok) { it.status = 'todo'; this.ticketsDirty = true; }
      });
    }
  }

  staffDoing(kind) { return this.custs.some(c => c.state === 'wait' && c.d.items.some(it => it.kind === kind && it.status === 'staff')); }

  useStation(s) {
    if (this.paused || this.overlay || this.tut?.block || this.tut?.lock) return;
    if (s.type === 'otc') return this.openOtc(s.corner);
    if (s.type === 'counter') return this.deliverAny();
    if (s.type === 'atc') return this.openAtc(s);
    const kind = { hand: 'oral', syrup: 'syrup', ext: 'ext', powder: 'powder' }[s.type];
    const list = this.tasks(kind);
    if (!list.length) {
      const who = this.staffDoing(kind) ? this.staff.def.ko : this.ph?.jobs.some(j => j.it?.kind === kind) ? this.ph.def.ko : null;
      return this.toast(who ? t('staffDoing', { name: who }) : t('noTask'));
    }
    if (this.tray.length >= B.trayMax) return this.toast(t('trayFull'));
    const run = task => ({ hand: () => this.handGame(task), syrup: () => this.syrupGame(task), ext: () => this.extGame(task), powder: () => this.powderGame(task) })[s.type]();
    if (list.length === 1) run(list[0]); else this.chooseTask(list, run);
  }

  panel(title, w = 820, h = 440) {
    this.closeOverlay();
    const o = this.add.container(0, 0).setDepth(1000);
    const dim = this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.45).setInteractive();
    dim.on('pointerdown', () => { if (o.closable !== false) this.closeOverlay(); });
    const px = W / 2 - w / 2, py = H / 2 - h / 2 + 24;
    const bg = this.add.rectangle(W / 2, py + h / 2, w, h, 0xffffff).setInteractive();
    const g = this.add.graphics(); g.fillStyle(0xffffff).fillRoundedRect(px - 2, py - 2, w + 4, h + 4, 18);
    const tt = txt(this, px + 24, py + 20, title, 28, C.houseCss);
    const x = txt(this, px + w - 22, py + 16, '✕', 30, '#8a9a98').setOrigin(1, 0);
    x.setInteractive({ hitArea: new Phaser.Geom.Rectangle(-34, -26, x.width + 56, x.height + 52), hitAreaCallback: Phaser.Geom.Rectangle.Contains, useHandCursor: true });   // 글자는 작아도 누르는 곳은 약 90×90
    x.on('pointerdown', () => { if (o.closable !== false) this.closeOverlay(); });
    o.add([dim, g, bg, tt, x]);
    Object.assign(o, { px, py, w, h, closeBtn: x });
    this.overlay = o;
    return o;
  }

  closeOverlay() { const o = this.overlay; if (o) { this.overlay = null; o.onClose?.(); o.destroy(); } }

  chooseTask(list, run) {
    const o = this.panel(t('chooseTask'), 700, 120 + Math.min(6, list.length) * 62);
    list.slice(0, 6).forEach((task, i) => {
      const label = '#' + task.c.d.id + ' ' + (task.c.d.clinic ? CLINICS[task.c.d.clinic].ko + ' · ' : '') + this.itemLabel(task.it);
      o.add(button(this, W / 2, o.py + 100 + i * 62, 600, 50, label, () => { this.closeOverlay(); if (!this.stillTodo(task)) return this.toast(t('taskTaken')); run(task); }, { fill: 0xeef6f3, color: C.ink, size: 21 }));
    });
  }

  // 일반약·외용제 고르기 창: 6개까지 3열, 그보다 많으면 4열. 숫자키 1~9로도 고른다 (화면에는 안내하지 않음: 모바일 대비, 키는 Steam용으로 남김)
  // 일반약·외용제 고르기 창: 6개까지 3열, 그보다 많으면 4열. 숫자키 1~9로도 고른다 (화면에는 안내하지 않음: 모바일 대비, 키는 Steam용으로 남김)
  pickGrid(o, list, tex, onPick, marked = null) {
    const cols = list.length > 6 ? 4 : 3, step = cols === 4 ? 194 : 250, cw = cols === 4 ? 182 : 220, x0 = o.px + (cols === 4 ? 78 : 90);
    const label = p => fitIn(txt(this, 0, 0, p.ko, cols === 4 ? 18 : 20, C.ink, { wordWrap: { width: cw - 100 } }), cw - 100, 108);
    const below = list.some(p => { const l = label(p), small = l.scale < 0.85; l.destroy(); return small; });   // 긴 영어 이름이 있으면 이름을 그림 아래로
    list.forEach((p, i) => {
      const x = x0 + (i % cols) * step, y = o.py + 160 + Math.floor(i / cols) * 140;
      const g = this.add.graphics(); g.fillStyle(0xf4f8f7).fillRoundedRect(x - 62, y - 60, cw, 120, 12);
      const mid = x - 62 + cw / 2, im = this.add.image(below ? mid : x - 8, below ? y - 16 : y - 4, tex + p.id).setScale((cols === 4 ? 1.2 : 1.4) * (below ? 0.88 : 1));
      const tx = below ? fitIn(txt(this, mid, y + 42, p.ko, cols === 4 ? 18 : 20, C.ink).setOrigin(0.5), cw - 14, 28) : label(p).setPosition(x + 32, y).setOrigin(0, 0.5);
      const z = this.add.zone(x - 62 + cw / 2, y, cw, 120).setInteractive({ useHandCursor: true });
      z.on('pointerdown', () => onPick(p));
      o.add([g, im, tx, z]);
      if (marked?.has(p.id)) this.guide.markCard(o, x - 62, y - 60, cw, 120);   // 처음 3일: 찾는 약
    });
    o.onKey = (ev, down) => {
      if (!down || ev.repeat) return;
      const n = parseInt(ev.key, 10);
      if (n >= 1 && n <= Math.min(9, list.length)) onPick(list[n - 1]);
    };
  }

  openOtc(corner) {
    const cn = CORNERS.find(c => c.id === corner);
    const o = this.panel(t('otcTitle', { corner: cn.ko }));
    o.add(txt(this, o.px + 24, o.py + 58, t('otcHint'), 18, C.mute));
    this.pickGrid(o, shuffle(openItems(OTC, this.stage).filter(p => p.corner === corner)), 'otc_', p => {
      if (this.addTray({ kind: 'otc', ref: p.id })) { this.toast(t('picked', { name: p.ko })); this.closeOverlay(); }
    }, this.guide ? this.guide.wantedOtc() : null);
    this.guide?.tip('color');
  }

  /* ---------- ATC (단계마다 최대 대수가 다름) ---------- */
  openAtc(s) {
    if (!this.atcOwned(s)) {
      const up = this.endless && mapOf(this.endless).atcUp;
      if (up) return this.toast(t('atcUpLock', { n: up.round }));
      const o = this.panel(t('atcTitle'), 640, 240);
      o.add(txt(this, o.px + 24, o.py + 70, this.endless ? t('atcRush') : s.n ? t('atcLocked2', { n: tx(s.n === 1 ? '두' : '세') }) : t('atcLockedNew'), 20, C.ink, { wordWrap: { width: 590 } }));
      return;
    }
    const j = this.atcs[s.id];
    if (j && j.done) {
      if (j.claimed) return this.toast(t('staffOnIt', { name: this.staff?.def.ko || '' }));
      if (!this.addTray({ kind: 'oral', ref: j.task.it.ref, cid: j.task.c.d.id, idx: j.task.idx })) return;
      j.task.it.status = 'carry';
      delete this.atcs[s.id]; this.ticketsDirty = true;
      return this.toast(t('atcGot'));
    }
    if (j) return this.toast(t('atcBusy', { s: Math.ceil((j.dur - j.t) / 1000) }));
    const list = this.tasks('oral');
    if (!list.length) return this.toast(t('noTask'));
    if (list.length === 1) return this.startAtc(s, list[0]);
    this.chooseTask(list, task => this.startAtc(s, task));
  }

  startAtc(s, task, byStaff = false) {
    if (this.atcs[s.id]) { if (!byStaff) this.toast(t('atcTaken')); else if (task.it.status === 'staff') task.it.status = 'todo'; return; }
    // 약사가 먼저: 직원이 이 ATC로 오던 중이면 그 일을 놓고 다른 일을 찾음
    const sj = this.staff?.job;
    if (!byStaff && sj?.kind === 'atcLoad' && sj.st === s) this.staffCancel();
    task.it.status = 'atc';
    this.atcs[s.id] = { task, t: 0, dur: EFFECT.atcBase + task.it.packs * EFFECT.atcPerPack, done: false, staff: byStaff };
    sfx('atc');
    this.ticketsDirty = true;
    if (!byStaff) this.toast(t('atcStart'));
  }

  updAtc(dt) {
    const g = this.atcGfx, draws = [];
    for (const s of this.atcStations()) {
      const j = this.atcs[s.id]; if (!j) continue;
      if (j.task.c.state !== 'wait') { delete this.atcs[s.id]; continue; }
      if (!j.done) {
        j.t += dt;
        if (j.t >= j.dur) {
          j.done = true; sfx('ding');
          this.toast(this.staff && this.staffCan('atc') ? t('atcDoneStaff') : t('atcDone'));
          this.floatText(this.labelPos(s)[0], this.atcTop(s), t('ding'), '#2f6fb8');
        }
      }
      const x = this.labelPos(s)[0], bw = Math.min(72, s.w + 4), y = this.atcTop(s) + 16;   // 그림 속 ATC 자리
      const f = Math.round(Math.min(1, j.t / j.dur) * (bw - 4)) / (bw - 4);   // 1px 단위로만 바뀜
      const p = j.done ? Math.round((0.5 + 0.5 * Math.sin(this.time.now / 120)) * 8) / 8 : Math.round(((j.t / 400) % 1) * 10) / 10;
      draws.push([x, y, bw, f, j.done, p]);
    }
    const bgKey = draws.map(d => d[0] + ',' + d[1] + ',' + d[2]).join('|');
    if (bgKey !== this.atcBgKey) {   // 둥근 바탕: 돌아가는 ATC가 바뀔 때만
      this.atcBgKey = bgKey; this.atcBg.clear();
      for (const [x, y, bw] of draws) this.atcBg.fillStyle(0x1d2b2a).fillRoundedRect(x - bw / 2, y, bw, 14, 7);
    }
    const key = draws.join('|');
    if (key === this.atcKey) return;
    this.atcKey = key; g.clear();
    for (const [x, y, bw, f, done, p] of draws) {
      if (f > 0) g.fillStyle(done ? 0x3fbf7f : 0x6f9fe0).fillRect(x - bw / 2 + 3, y + 3, (bw - 6) * f, 8);
      if (done) g.fillStyle(0x3fbf7f, 0.35 + 0.5 * p).fillCircle(x, y + 39, 14);
      else g.fillStyle(0x8fd9cb).fillRect(x - 20, y + 26, 40 * p, 26);
    }
  }
  atcTop() { return 360; }

  // 알약 하나 그리기 (모양+색)
  // 알약 하나. 받은 그림(base_* 모양에 약 색을 입힌 pill_*)이 있으면 그림을, 없으면 코드로 그린다.
  // 그림은 g가 든 상자에서 g 바로 위에 끼우고, g.pillIms에 모아 clearPills로 지운다
  drawPill(g, x, y, pill, s = 1) {
    if (this.textures.exists('base_' + pill.shape) && this.textures.exists('pill_' + pill.id)) {
      const im = this.add.image(x, y, 'pill_' + pill.id).setScale(0.95 * s), box = g.parentContainer;
      g.pillIms = g.pillIms || [];
      if (box) box.addAt(im, box.getIndex(g) + 1 + g.pillIms.length);
      g.pillIms.push(im);
      return;
    }
    const ln = darker(pill.color, 30);
    g.lineStyle(2, ln);
    if (pill.shape === 'round') { g.fillStyle(pill.color).fillCircle(x, y, 13 * s).strokeCircle(x, y, 13 * s); g.lineBetween(x - 7 * s, y, x + 7 * s, y); }
    else if (pill.shape === 'oval') { g.fillStyle(pill.color).fillEllipse(x, y, 34 * s, 20 * s).strokeEllipse(x, y, 34 * s, 20 * s); }
    else if (pill.shape === 'capsule') {
      g.fillStyle(0xffffff).fillRoundedRect(x - 18 * s, y - 8 * s, 36 * s, 16 * s, 8 * s);
      g.fillStyle(pill.color).fillRoundedRect(x - 18 * s, y - 8 * s, 18 * s, 16 * s, { tl: 8 * s, bl: 8 * s, tr: 0, br: 0 });
      g.strokeRoundedRect(x - 18 * s, y - 8 * s, 36 * s, 16 * s, 8 * s);
    } else { // half
      g.fillStyle(pill.color); g.beginPath(); g.arc(x, y + 5 * s, 14 * s, Math.PI, 2 * Math.PI); g.closePath(); g.fillPath(); g.strokePath();
    }
  }

  clearPills(g) { (g.pillIms || []).forEach(im => im.destroy()); g.pillIms = []; }

  // 손 조제: 예시 1포와 똑같이 알약을 담아 정해진 포 수를 채운다
  handGame(task) {
    const d = task.c.d, it = task.it, combo = it.combo, packs = it.packs;
    const pills = openItems(PILLS, this.stage);
    const o = this.panel(t('handTitle', { id: d.id, days: it.ref, packs }), 900, 470);
    this.holdTask(task);
    const hint = txt(this, o.px + 24, o.py + 58, t('handHint'), 18, C.mute);
    o.add(hint);
    // 조제 길잡이(상점): Lv1 넣을 알약 통에 금색 테두리, Lv2 몇 포를 만들면 나머지는 저절로
    let guide = this.own.guide || 0;   // 무한 러시에서는 조제 창이 열려 있는 동안 켜질 수도 있다
    let light = () => {};
    const P = Object.fromEntries(PILLS.map(p => [p.id, p]));
    const need = {}; combo.forEach(id => need[id] = (need[id] || 0) + 1);
    // 예시 카드
    const g = this.add.graphics(); o.add(g);
    const ex = { x: o.px + 40, y: o.py + 100, w: 220, h: 170 };
    g.fillStyle(0xfff6e0).fillRoundedRect(ex.x, ex.y, ex.w, ex.h, 14).lineStyle(3, 0xe8b23a).strokeRoundedRect(ex.x, ex.y, ex.w, ex.h, 14);
    o.add(txt(this, ex.x + ex.w / 2, ex.y + 22, t('handExample'), 22, '#9a6200').setOrigin(0.5));
    g.fillStyle(0xffffff).fillRoundedRect(ex.x + 20, ex.y + 46, ex.w - 40, 104, 10);
    const pos = n => { const cols = Math.min(n, 2); return Array.from({ length: n }, (_, i) => [((i % cols) - (cols - 1) / 2) * 62, n > 2 ? (Math.floor(i / 2) - 0.5) * 46 : 0]); };
    pos(combo.length).forEach(([dx, dy], i) => this.drawPill(g, ex.x + ex.w / 2 + dx, ex.y + 98 + dy, P[combo[i]], 1.3));
    // 작업 중인 포
    const cur = { x: o.px + 330, y: o.py + 100, w: 300, h: 170 };
    const pg = this.add.graphics(); o.add(pg);
    const prog = txt(this, cur.x + cur.w / 2, cur.y + 22, '', 22, C.houseCss).setOrigin(0.5); o.add(prog);
    // 완성된 포
    const done = this.add.graphics(); o.add(done);
    let made = 0, inPack = [], miss = 0, auto = false, from = null;
    const paint = (bad = false) => {
      pg.clear(); this.clearPills(pg);
      pg.fillStyle(bad ? 0xfde2e0 : 0xf4f8f7).fillRoundedRect(cur.x, cur.y, cur.w, cur.h, 14);
      pg.lineStyle(3, bad ? 0xe0312b : 0x9ab0ae).strokeRoundedRect(cur.x + 30, cur.y + 46, cur.w - 60, 104, 10);
      pos(Math.max(inPack.length, 1)).forEach(([dx, dy], i) => { if (inPack[i]) this.drawPill(pg, cur.x + cur.w / 2 + dx, cur.y + 98 + dy, P[inPack[i]], 1.3); });
      prog.setText(t('handPack', { a: made + 1 > packs ? packs : made + 1, b: packs }));
      done.clear(); this.clearPills(done);
      for (let i = 0; i < packs; i++) {
        // 완성된 포: 최대 7개, 4열 격자
        const x = o.px + 652 + (i % 4) * 58, y = o.py + 104 + Math.floor(i / 4) * 54;
        done.fillStyle(i < made ? 0xffffff : 0xeef3f2).fillRoundedRect(x, y, 52, 46, 6).lineStyle(2, i < made ? 0x3fbf7f : 0xd0d8d6).strokeRoundedRect(x, y, 52, 46, 6);
        if (i < made) pos(combo.length).forEach(([dx, dy], k) => this.drawPill(done, x + 26 + dx * 0.3, y + 23 + dy * 0.36, P[combo[k]], 0.38));
      }
      light();
    };
    // 지금 저절로 채워지는 중인지: 집중 모드(1포 뒤) 또는 조제 길잡이 Lv2(3포 뒤)
    const autoOn = () => made < packs && ((!!this.focus?.on && made >= 1) || (guide >= 2 && made >= EFFECT.guidePacks));
    const add = id => {
      if (made >= packs) return;
      const have = inPack.filter(x => x === id).length;
      if (have >= (need[id] || 0)) {
        miss++; this.toast(t('handWrong')); paint(true); sfx('wrong');
        if (!fxLow()) this.cameras.main.shake(100, 0.003);
        inPack = []; this.time.delayedCall(250, () => o.scene && paint());
        return;
      }
      inPack.push(id); paint(); sfx('pill');
      // 알약이 통에서 포로 날아가 담긴다
      const im = pg.pillIms?.[inPack.length - 1];
      if (im && from?.[id] && !auto) { const tx = im.x, ty = im.y; im.setPosition(from[id].x, from[id].y); this.tweens.add({ targets: im, x: tx, duration: 110, ease: 'Linear' }); this.tweens.add({ targets: im, y: ty, duration: 110, ease: 'Back.easeIn' }); }
      if (inPack.length === combo.length) {
        made++; inPack = []; sfx('packDone', made);
        this.fx.ring(o.px + 678 + ((made - 1) % 4) * 58, o.py + 127 + Math.floor((made - 1) / 4) * 54, 0x3fbf7f, 0.7, 1005);
        this.time.delayedCall(auto ? 40 : 120, () => o.scene && paint());
        if (made === packs) { if (!miss) this.grade('perfect', d); else sfx('ok'); }
        if (made === packs) this.time.delayedCall(350, () => {
          if (!o.scene) return;
          if (task.c.state !== 'wait') return this.closeOverlay();
          it.status = 'carry';
          this.addTray({ kind: 'oral', ref: it.ref, cid: d.id, idx: task.idx });
          this.closeOverlay();
        });
      }
    };
    // 손으로 누르기. 저절로 채워지는 동안의 헛손질은 틀린 것으로 치지 않는다
    const press = id => { if (!autoOn()) add(id); };
    // 알약 통 (숫자키 1~6, 상가 약국부터 1~8). 번호는 주황 원에 흰 글씨
    from = {};
    const ten = pills.length > 8, many = pills.length > 6, step = ten ? 86 : many ? 106 : 142, bw = ten ? 80 : many ? 98 : 124;
    pills.forEach((p, i) => {
      const x = o.px + (ten ? 63 : many ? 74 : 95) + i * step, y = o.py + 380; from[p.id] = { x, y };
      const bg = this.add.graphics();
      bg.fillStyle(0xeef3f2).fillRoundedRect(x - bw / 2, y - 56, bw, 112, 14);
      bg.fillStyle(0xdbe6e3).fillEllipse(x, y + 8, bw - 24, 50);
      o.add(bg);
      [[-26, 10], [0, 18], [24, 8], [-12, -4], [14, -6]].forEach(([dx, dy]) => this.drawPill(bg, x + dx * (ten ? 0.7 : many ? 0.8 : 1), y + dy, p, ten ? 0.68 : 0.8));
      const z = this.add.zone(x, y, bw, 112).setInteractive({ useHandCursor: true });
      z.on('pointerdown', () => press(p.id));
      o.add(z);
    });
    if (guide || this.endless) {
      const hl = this.add.graphics(), tags = {}; o.add(hl);
      pills.forEach(p => { tags[p.id] = txt(this, from[p.id].x + bw / 2 - 17, from[p.id].y - 45, '', 17, '#5a3a00').setOrigin(0.5).setVisible(false); o.add(tags[p.id]); });
      light = () => {
        if (!guide) return;
        hl.clear(); o.lit = {};
        const off = made >= packs || autoOn();
        pills.forEach(p => {
          const left = off ? 0 : (need[p.id] || 0) - inPack.filter(x => x === p.id).length, { x, y } = from[p.id];
          tags[p.id].setVisible(left > 1);
          if (left < 1) return;
          o.lit[p.id] = left;
          hl.lineStyle(9, 0xffd23a, 0.35).strokeRoundedRect(x - bw / 2, y - 56, bw, 112, 14).lineStyle(4, 0xe8a200).strokeRoundedRect(x - bw / 2, y - 56, bw, 112, 14);
          if (left > 1) { hl.fillStyle(0xffd23a).fillRoundedRect(x + bw / 2 - 34, y - 58, 34, 26, 10); tags[p.id].setText('×' + left); }
        });
        hint.setText(t(autoOn() ? 'guideAuto' : 'guideHint'));
      };
    }
    o.onKey = (ev, down) => {
      if (!down) return;
      const n = ev.key === '0' ? 10 : parseInt(ev.key, 10);
      if (n >= 1 && n <= pills.length) press(pills[n - 1].id);
    };
    // 집중 모드·조제 길잡이 Lv2: 나머지 포는 저절로 채워진다
    let autoT = 0;
    o.tick = dt => {
      if (guide !== (this.own.guide || 0)) { guide = this.own.guide || 0; paint(); }
      auto = autoOn(); if (!auto) return;
      autoT -= dt; if (autoT > 0) return; autoT = 60;
      const left = Object.keys(need).find(id => inPack.filter(x => x === id).length < need[id]);
      if (left) add(left);
    };
    o.addPill = add; // 자동 테스트용
    paint();
  }

  syrupGame(task) {
    const d = task.c.d, sy = find('syrup', task.it.ref), ml = task.it.ml;
    const list = openItems(SYRUPS, this.stage), many = list.length > 4;
    const o = this.panel(t('syrupTitle', { id: d.id, name: sy.ko, ml }));
    this.holdTask(task);
    const tip = txt(this, o.px + 24, o.py + 58, t('syrupPick', { name: sy.ko }), 18, C.mute);
    o.add(tip);
    const step1 = [], picks = [];
    shuffle(list).forEach((s, i) => {
      const x = o.px + (many ? 90 + i * 128 : 130 + i * 190), y = o.py + 230;
      const im = this.add.image(x, y, 'syr_' + s.id).setScale(many ? 1.7 : 2.2).setInteractive({ useHandCursor: true });
      const tx = txt(this, x, y + (many ? 90 : 110), s.ko, many ? 18 : 21, C.ink).setOrigin(0.5);
      const pick = () => {
        if (s.id !== sy.id) { sfx('wrong'); this.toast(t('syrupWrong')); this.tweens.add({ targets: im, x: x + 8, yoyo: true, repeat: 2, duration: 50 }); return; }
        step1.forEach(e => e.destroy()); pour();
      };
      im.on('pointerdown', pick); picks.push(pick);
      step1.push(im, tx); o.add([im, tx]);
    });
    o.onKey = (ev, down) => { if (!down || ev.repeat) return; const n = parseInt(ev.key, 10); if (n >= 1 && n <= Math.min(9, picks.length)) picks[n - 1](); };
    const pour = () => {
      tip.setText(t('syrupHint'));
      const tol = B.syrupTol;
      const cx = o.px + 260, top = o.py + 110, hgt = 280, bw = 90;
      const y = v => top + hgt - (v / B.syrupMax) * hgt;
      const g = this.add.graphics();
      g.fillStyle(0xeef6f3).fillRoundedRect(cx - bw / 2 - 6, top - 6, bw + 12, hgt + 12, 10);
      g.fillStyle(0x3fbf7f, 0.35).fillRect(cx - bw / 2, y(ml + tol), bw, y(ml - tol) - y(ml + tol));
      g.fillStyle(0xffb400, 0.75).fillRect(cx - bw / 2, y(ml + B.syrupPerfect), bw, y(ml - B.syrupPerfect) - y(ml + B.syrupPerfect));   // PERFECT 자리
      for (let v = 0; v <= B.syrupMax; v++) {
        g.lineStyle(2, 0x8a9a98).lineBetween(cx + bw / 2 - (v % 5 ? 14 : 26), y(v), cx + bw / 2, y(v));
        if (v % 2 === 0) o.add(txt(this, cx + bw / 2 + 10, y(v), v + 'mL', 15, C.mute).setOrigin(0, 0.5));
      }
      const liq = this.add.graphics();
      o.add([g, liq]);
      o.add(this.add.image(cx + 220, top + 70, 'syr_' + sy.id).setScale(1.6).setAngle(-35));
      let level = 0, on = false;
      const draw = () => { liq.clear().fillStyle(sy.color, 0.95).fillRect(cx - bw / 2, y(level), bw, y(0) - y(level)).lineStyle(2, darker(sy.color, 25)).lineBetween(cx - bw / 2, y(level), cx + bw / 2, y(level)); };
      const release = () => {
        if (!on) return; on = false;
        if (this.focus?.on && Math.abs(level - ml) <= tol) level = ml;
        if (level > ml + tol) { sfx('fail'); this.toast(t('syrupOver')); level = 0; draw(); return; }
        if (level >= ml - tol) {
          if (task.c.state !== 'wait') return this.closeOverlay();
          task.it.status = 'carry';
          this.addTray({ kind: 'syrup', ref: sy.id, ml, cid: d.id, idx: task.idx });
          this.grade(Math.abs(level - ml) <= B.syrupPerfect ? 'perfect' : 'good', d);
          this.closeOverlay();
        } else this.toast(t('syrupMore'));
      };
      const b = button(this, o.px + 600, o.py + 330, 280, 74, t('syrupPour'), () => { on = true; sfx('pour'); }, { fill: C.red, size: 24, silent: true });
      b.zone.on('pointerup', release).on('pointerout', release);
      o.add(b);
      o.tick = dt => {
        if (!on) return;
        level = Math.min(B.syrupMax, level + B.pourRate * dt / 1000);
        if (this.focus?.on && level >= ml && level < ml + tol) { level = ml; draw(); return release(); }   // 집중 모드: 눈금에서 저절로 멈춤
        draw();
      };
      o.onKey = (ev, down) => { if (ev.code === 'Space' || ev.code === 'KeyE') { if (down && !ev.repeat) { on = true; sfx('pour'); } else if (!down) release(); } };
      draw();
    };
  }

  extGame(task) {
    const d = task.c.d, need = find('ext', task.it.ref);
    const o = this.panel(t('extTitle', { id: d.id }), 820, openItems(EXTS, this.stage).length > 8 ? 560 : 440);
    this.holdTask(task);
    o.add(txt(this, o.px + 24, o.py + 58, t('extNeed', { name: need.ko }), 22, '#c4261f'));
    this.pickGrid(o, shuffle(openItems(EXTS, this.stage)), 'ext_', e => {
      if (e.id !== need.id) { sfx('fail'); return this.toast(t('extWrong', { name: need.ko })); }   // 다른 외용제는 챙기지 않음
      task.it.status = 'carry';
      this.addTray({ kind: 'ext', ref: e.id, cid: d.id, idx: task.idx });
      this.toast(t('picked', { name: e.ko }));
      this.closeOverlay();
    });
  }

  /* ---------- 피버 타임 ---------- */
  warnMs() { return B.fever.warn; }
  warnFever() { this.toast(t('feverSoon')); }

  updFever() {
    const e = this.elapsed;
    this.fevers.forEach(([a], i) => {
      if (!this.feverWarned[i] && e >= a - this.warnMs() && e < a) { this.feverWarned[i] = 1; this.warnFever(i); sfx('alarm'); }
    });
    const on = !this.closed && this.fevers.some(([a, b]) => e >= a && e < b);
    if (on === this.inFever) {
      if (on) { const p = 0.5 + 0.5 * Math.sin(this.time.now / 160); this.feverFrame.setAlpha(0.35 + 0.65 * p); this.feverText.setScale(1 + 0.08 * p); }
      return;
    }
    this.inFever = on;
    this.feverText.setVisible(on); this.feverFrame.setVisible(on);
    if (on) { this.toast(t('feverStart', { mul: B.fever.payMul })); this.spawnT = Math.min(this.spawnT, 400); bgm('fever'); }
    else { this.toast(t('feverEnd')); if (!this.focus?.on) bgm('shop'); }
  }

  /* ---------- 루프 ---------- */
  update(time, delta) {
    if (this.paused) return;
    const dt = this.dtOf(delta);
    if (this.tut) {   // 튜토리얼: 시계·피버·자동 손님 없음
      for (const c of [...this.custs]) this.updCust(c, dt);
      this.overlay?.tick?.(dt); this.updPlayer(dt); this.fx.update(dt); this.updHUD(); this.tut.update(); this.focusBtn?.update(this.focus);
      return;
    }
    this.elapsed += dt;
    if (!this.closed) this.minSpeed = Math.min(this.minSpeed ?? this.speed, this.speed || 1);
    if (this.endless) this.tickEndless();
    else if (!this.closed && this.elapsed >= B.dayMs) { this.closed = true; this.toast(t('closing')); }
    this.updFever();
    if (!this.closed) {
      this.spawnT -= dt;
      if (this.spawnT <= 0) { this.trySpawn(null, this.heroDue()); this.spawnT = this.endless ? this.nextGap() : spawnGap(Math.random, this.G.day, B, this.inFever, this.gapMul); }
      if (this.hAt !== null && !this.hSpawned && this.elapsed >= this.hAt && this.trySpawn(null, true)) this.hSpawned = true;
    }
    for (const c of [...this.custs]) this.updCust(c, dt);
    this.overlay?.tick?.(dt);
    this.updAtc(dt);
    this.updStaff(dt);
    this.healT = (this.healT || 0) - dt;
    if (this.healT <= 0) { this.healT = 500; this.healTasks(); }
    this.updPlayer(dt);
    this.updFocus(dt);
    this.checkFirsts(dt);
    if (this.combo && this.elapsed - this.lastServe > this.comboMs) { this.combo = 0; this.fx.breakCombo(); }
    this.fx.update(dt);
    this.updHUD();
    this.guide?.update(dt);
    if (this.endless && !this.ending && !this.livesLeft()) return this.endlessOver();
    if (this.closed && !this.custs.length && !this.ending) {
      this.ending = true;
      this.G.used = this.used;
      this.checkGoal(true);
      this.fastBonus();
      this.time.delayedCall(900, () => { this.closeOverlay(); this.scene.start('Result', { stats: this.stats }); });
    }
  }

  /* ---------- 직원 ---------- */
  makeStaff() {
    const G = this.G, id = G.staff.id, def = workerDef(id), home = this.staffHomePt();
    const spr = this.placeActor(this.add.image(home.x ?? home, FEET, def.tex + '_walk').setOrigin(0.5, 1).setDepth(5.9), home);
    this.staff = { id, def, spr, state: 'idle', job: null, t: 0, dur: 0, idleT: 600, walkT: 0 };
    this.staffTag = this.nameTag(spr.x, def.ko + ' · ' + t('staffTag'), 0x8a5ac0).setDepth(9);
    this.staffBar = this.add.graphics().setDepth(9); this.staffBarKey = null;
    this.stats.staff = { id, from: G.staff.skill, to: G.staff.skill, tasks: 0, lv0: levelOf(G.staff.skill) };
    this.staffItemLove = 0; this.highFived = false;
    // 직원 히로인 호감도: 오늘 기록. 들고 있는 선물은 아침 출근할 때 건넴
    this.sHero = staffHero(G);
    if (this.sHero) {
      const h = this.sHero.h;
      this.sAct = this.staff;
      this.stats.love[id] = { from: h.aff, to: h.aff, visited: true, staff: true };
      if (h.gift) {
        const gift = h.gift; h.gift = null;
        const r = receiveGift(id, h, gift);
        this.time.delayedCall(3300, () => { this.staffSay(r.say || STAFF_TALK[id].gift, 2400); this.addStaffAff(r.n); this.doki(this.staff.spr, this.player, r.kind === 'hate' ? 3 : 8); });
      } else { const hint = this.hintFor(id, h); this.time.delayedCall(3300, () => this.staffSay(hint || STAFF_TALK[id].morning, hint ? 3600 : 1600)); }
    } else this.time.delayedCall(3300, () => this.staffSay(STAFF_TALK[id].morning));
  }

  staffSay(s, ms = 1600, st = this.staff) {
    if (!st) return;
    st.say?.destroy();
    const b = this.add.container(st.spr.x, this.up(st.spr, 150)).setDepth(9);
    const tx = txt(this, 0, 0, s, 16, C.ink, { align: 'center', wordWrap: { width: 200 } }).setOrigin(0.5);
    const g = this.add.graphics();
    g.fillStyle(0xf4ecff).fillRoundedRect(-tx.width / 2 - 10, -tx.height / 2 - 6, tx.width + 20, tx.height + 12, 10).lineStyle(2, 0x8a5ac0).strokeRoundedRect(-tx.width / 2 - 10, -tx.height / 2 - 6, tx.width + 20, tx.height + 12, 10);
    b.add([g, tx]);
    b.halfW = tx.width / 2 + 16;
    b.setX(Phaser.Math.Clamp(st.spr.x, b.halfW, W - b.halfW));
    st.say = b;   // 손님의 주문 말풍선(bubble)과 따로 둔다: 같은 칸을 쓰면 서로 지운다
    this.time.delayedCall(ms, () => { if (st.say === b) { b.destroy(); st.say = null; } });
  }

  // 숙련도로 열린 일인지. 무한 러시는 맵마다 맡는 일이 정해져 있다 (data/endless.js의 staff)
  staffCan(id) { const only = this.endless && mapOf(this.endless).staff; return canDo(this.G.staff.skill, id) && (!only || only.includes(id)); }
  // 지금 할 일 고르기: ATC 수거 → ATC 맡기기 → 시럽 → 외용제 (맡을 수 있는 것만)
  staffPick() {
    const skill = this.G.staff.skill, talk = STAFF_TALK[this.staff.id];
    if (this.staffCan('atc')) {
      for (const s of this.atcStations()) {
        const j = this.atcs[s.id];
        if (j && j.done && !j.claimed) { j.claimed = true; return { kind: 'atcPick', st: s, at: this.stationPt(s), dur: taskTime('atcPick', skill), say: talk.pick, task: j.task }; }
      }
      const free = this.atcStations().find(s => this.atcOwned(s) && !this.atcs[s.id]);
      const task = free && this.tasks('oral')[0];
      if (task) { task.it.status = 'staff'; return { kind: 'atcLoad', st: free, at: this.stationPt(free), dur: taskTime('atcLoad', skill), say: talk.atc, task }; }
    }
    if (this.staffCan('syrup')) {
      const task = this.tasks('syrup')[0];
      if (task) { task.it.status = 'staff'; return { kind: 'syrup', at: this.stationPt(this.ST.syrup), dur: taskTime('syrup', skill), say: talk.syrup, task }; }
    }
    if (this.staffCan('ext')) {
      const task = this.tasks('ext')[0];
      if (task) { task.it.status = 'staff'; return { kind: 'ext', at: this.stationPt(this.ST.ext), dur: taskTime('ext', skill), say: talk.ext, task }; }
    }
    return null;
  }

  staffCancel() {
    const st = this.staff, j = st?.job;
    if (!j) return;
    if (j.kind === 'atcPick') { const a = this.atcs[j.st.id]; if (a) a.claimed = false; }
    else if (j.task.it.status === 'staff') j.task.it.status = 'todo';
    st.job = null; st.state = 'idle'; st.idleT = 300;
    this.ticketsDirty = true;
  }

  updStaff(dt) {
    const st = this.staff;
    if (!st) return;
    const G = this.G, sp = STAFF.walk * dt / 1000;
    let moving = false;
    if (st.state === 'idle') {
      st.idleT -= dt;
      if (st.idleT <= 0 && !this.closed || st.idleT <= 0 && this.custs.length) {
        st.idleT = 350;
        const job = this.staffPick();
        if (job) { st.job = job; st.state = 'walk'; this.staffSay(job.say); this.ticketsDirty = true; }
      }
      if (st.state === 'idle') moving = !this.stepTo(st.spr, this.staffHomePt(), sp);
    } else if (st.state === 'walk') {
      if (this.stepTo(st.spr, st.job.at, sp)) { st.state = 'work'; st.t = 0; } else moving = true;
    } else if (st.state === 'work') {
      st.t += dt;
      if (st.t >= st.job.dur) this.staffFinish();
    }
    // 손님이 떠났으면 그만둠
    if (st.job && st.job.task && st.job.task.c.state !== 'wait') this.staffCancel();
    st.walkT = moving ? st.walkT + dt / 1000 : 0;
    this.settle(st.spr, Math.abs(Math.sin(st.walkT * 12)) * 4);
    this.staffTag.setPosition(Math.min(st.spr.x, W - 64), this.tagY(st.spr));
    st.say?.setPosition(Phaser.Math.Clamp(st.spr.x, st.say.halfW || 60, W - (st.say.halfW || 60)), this.up(st.spr, 150));
    const g = this.staffBar;
    const wf = st.state === 'work' ? Math.round(Math.min(1, st.t / st.job.dur) * 58) : -1;
    const sk = wf < 0 ? '' : wf + ',' + Math.round(st.spr.x) + ',' + Math.round(this.up(st.spr, 140));
    if (sk !== this.staffBarKey) {   // 막대 모양이 바뀔 때만 다시 그림
      this.staffBarKey = sk; g.clear();
      if (wf >= 0) {
        const x = Math.round(st.spr.x), y = Math.round(this.up(st.spr, 140));
        g.fillStyle(0x1d2b2a).fillRoundedRect(x - 30, y, 60, 10, 5);
        if (wf > 0) g.fillStyle(0xb08ee0).fillRect(x - 28, y + 2, wf * 56 / 58, 6);
      }
    }
    this.renderBasket();
  }

  staffFinish() {
    const st = this.staff, j = st.job, G = this.G;
    st.job = null; st.state = 'idle'; st.idleT = 250;
    if (j.kind === 'atcLoad') {
      if (j.task.c.state === 'wait') this.startAtc(j.st, j.task, true);
    } else if (j.kind === 'atcPick') {
      const a = this.atcs[j.st.id];
      if (!a || !a.done) return;
      a.task.it.status = 'ready';
      this.basket.push({ kind: 'oral', ref: a.task.it.ref, cid: a.task.c.d.id, idx: a.task.idx });
      delete this.atcs[j.st.id];
    } else {
      if (j.task.c.state !== 'wait') return;
      const it = j.task.it;
      it.status = 'ready';
      this.basket.push({ kind: j.kind, ref: it.ref, ml: it.ml, cid: j.task.c.d.id, idx: j.task.idx });
    }
    this.ticketsDirty = true;
    // 숙련도
    const lv = levelOf(G.staff.skill);
    G.staff.skill = clampSkill(G.staff.skill + STAFF.perTask * learnOf(st.id));
    this.stats.staff.to = G.staff.skill; this.stats.staff.tasks++;
    if (levelOf(G.staff.skill) > lv) {
      const sk = STAFF.skills[levelOf(G.staff.skill) - 1];
      this.toast(t('staffLevelUp', { name: st.def.ko, skill: sk.ko }));
    }
    if (j.kind !== 'atcLoad') this.staffSay(STAFF_TALK[st.id].done, 1100);
  }

  basketPt() { return { x: this.CX - 30, y: 474 }; }

  // 완성 바구니: 투약구 옆. 직원이 만든 약 개수
  renderBasket() {
    const g = this.basketGfx;
    if (!this.staff) return;
    const { x, y } = this.basketPt(), n = this.basket.length;
    if (this.basketKey === n) return;   // 개수가 바뀔 때만 다시 그림
    this.basketKey = n; g.clear();
    g.fillStyle(0xc9a274).fillRoundedRect(x - 24, y, 48, 14, 4).lineStyle(2, 0x8a6a48).strokeRoundedRect(x - 24, y, 48, 14, 4);
    for (let i = 0; i < Math.min(n, 4); i++) g.fillStyle(0xffffff).fillRoundedRect(x - 20 + i * 10, y - 10, 9, 12, 2);
    if (n) { g.fillStyle(0x8a5ac0).fillCircle(x + 22, y - 10, 10); }
    if (!this.basketTx) this.basketTx = txt(this, 0, 0, '', 14, '#ffffff').setOrigin(0.5).setDepth(5);
    this.basketTx.setText(n ? String(n) : '').setPosition(x + 22, y - 10);
  }

  /* ---------- 두근 효과 (손님 히로인·직원 히로인 공통) ---------- */
  doki(a, b, n = 6) {
    sfx('heart');
    for (const [spr, k] of [[a, n], [b, 6]]) for (let i = 0; i < k; i++) {
      const im = this.add.image(spr.x + Phaser.Math.Between(-20, 20), this.up(spr, 120), 'heart').setDepth(820).setScale(0.5 + Math.random() * 0.6);
      this.tweens.add({ targets: im, x: im.x + Phaser.Math.Between(-50, 50), y: this.up(spr, 200) - Math.random() * 120, alpha: 0, delay: i * 70, duration: 1100, ease: 'Cubic.easeOut', onComplete: () => im.destroy() });
    }
    const mid = (a.x + b.x) / 2;
    const dk = txt(this, mid, Math.max(200, this.up(a, 250)), t('doki'), 44, '#ff5c8a', { stroke: '#ffffff', strokeThickness: 8 }).setOrigin(0.5).setDepth(830).setScale(0.4);
    this.tweens.add({ targets: dk, scale: 1.15, duration: 220, yoyo: true, repeat: 2, onComplete: () => this.tweens.add({ targets: dk, alpha: 0, y: dk.y - 30, duration: 400, onComplete: () => dk.destroy() }) });
    const fr = this.add.graphics().setDepth(46).setAlpha(0);
    fr.lineStyle(26, 0xff8fb0, 0.85).strokeRect(13, 63, W - 26, H - 124);
    this.tweens.add({ targets: fr, alpha: 1, duration: 260, yoyo: true, repeat: 1, onComplete: () => fr.destroy() });
  }

  // 직원 히로인 호감도 올리기 (오늘 기록 포함)
  addStaffAff(d) {
    const sh = this.sHero; if (!sh || !d) return;
    const from = sh.h.aff;
    sh.h.aff = clampAff(from + d);
    if (this.stats.love[sh.id]) this.stats.love[sh.id].to = sh.h.aff;
    this.floatText(Phaser.Math.Clamp(this.sAct.spr.x - 40, 200, W - 200), Math.max(190, this.up(this.sAct.spr, 290)), t('affUp', { d, a: from, b: sh.h.aff }), '#b05ab0');
  }

  // 직원이 만든 약이 잘 건네짐 (하루 최대치까지)
  staffLove(n) {
    if (!this.sHero || n <= 0) return;
    this.staffItemLove = (this.staffItemLove || 0) + n;
    this.addStaffAff(n * STAFF_LOVE.item);
  }

  highFive() {
    this.highFived = true;
    if (!this.sHero) return;
    this.staffSay(STAFF_TALK[this.sHero.id].high, 1800, this.sAct);
    this.doki(this.sAct.spr, this.player, 6);
    this.addStaffAff(STAFF_LOVE.highFive);
  }

  /* ---------- 히로인 손님 ---------- */
  lines() { return ALL_LINES[this.hero?.id] || ALL_LINES.chorong; }

  // 선물 취향 힌트: 아직 모르는 취향이 있으면 가끔 한마디 (좋아하는 것 먼저, 싫어하는 건 2화를 본 뒤부터). 들으면 알게 됨
  hintFor(id, h) {
    const p = prefOf(id);
    if (!p || Math.random() > 0.4) return null;
    if (!h.knowLike) { h.knowLike = 1; return p.hintLike; }
    if (!h.knowHate && h.ep >= 2) { h.knowHate = 1; return p.hintHate; }
    return null;
  }

  heroineArrive(c) {
    const h = this.hero.h;
    if (!h.met) { h.met = true; h.aff = Math.max(h.aff, LOVE.met); }
    h.visitDay = nextVisitDay(Math.random, this.G.day, h);
    const rec = this.stats.love[this.hero.id];
    if (rec && !rec.visited) { rec.visited = true; rec.from = rec.to = h.aff; }
    // 이름표 + 반짝이
    c.tag = this.nameTag(c.spr.x, (HEROINES[c.d.heroine]?.ko || this.hero.def.ko) + ' ♥', 0xe0507e); c.sparkT = 0;
    this.toast(this.lines().enter);
  }

  updHeroineTag(c, dt) {
    c.tag.setPosition(c.spr.x, this.tagY(c.spr));
    if (c.state === 'leave') { c.tag.setAlpha(Math.max(0, c.tag.alpha - dt / 600)); return; }
    c.sparkT -= dt;
    if (c.sparkT > 0) return;
    c.sparkT = 260;
    const sp = this.add.image(c.spr.x + Phaser.Math.Between(-34, 34), this.up(c.spr, Phaser.Math.Between(20, 120)), Math.random() < 0.3 ? 'heart' : 'spark').setDepth(7).setScale(Math.random() < 0.3 ? 0.45 : 0.9);
    this.tweens.add({ targets: sp, y: sp.y - 40, alpha: 0, duration: 900, onComplete: () => sp.destroy() });
  }

  // 올바르게 건넴: 호감도 + 두근 효과 (영업은 멈추지 않음)
  loveServe(c, frac) {
    if (this.endless) {   // 무한 러시에는 호감도가 없으니 두근 효과와 한마디만
      const x = c.spr.x, y = this.up(c.spr, 200), s = Phaser.Utils.Array.GetRandom(this.lines().thanks); this.doki(c.spr, this.player, 6);
      return this.time.delayedCall(500, () => { if (!this.ending) this.floatText(Math.max(160, x), Math.max(230, y), s + ' ♥', '#e0507e'); });
    }
    const h = this.hero.h, from = h.aff;
    let d = visitDelta('serve', frac >= 0.5);
    const gift = h.gift, gr = gift ? receiveGift(this.hero.id, h, gift) : null;
    if (gift) { d += gr.n; h.gift = null; }
    h.aff = clampAff(from + d);
    if (h.ep === 0) h.firstServed = true;
    const rec = this.stats.love[this.hero.id]; if (rec) { rec.to = h.aff; rec.served = true; }
    const hx = c.spr.x;
    this.doki(c.spr, this.player, gift ? 10 : 6);
    // 호감도와 한마디
    const nx = nextNeed(this.hero.def, h);
    const top = this.up(c.spr, 300), say = this.up(c.spr, 200);
    this.floatText(Math.max(230, hx), Math.max(190, top), t('affUp', { d, a: from, b: h.aff }) + (nx && h.aff < nx ? ' ' + t('affNext', { n: nx }) : ''), '#e0507e');
    const L = this.lines();
    const line = gift ? (gr.say || L.gift) : Phaser.Utils.Array.GetRandom(h.done ? L.thanksDone : L.thanks);
    const hint = gift ? null : this.hintFor(this.hero.id, h);   // 가끔 선물 취향 힌트 (말풍선)
    this.time.delayedCall(500, () => hint ? this.staffSay(hint, 3600, c) : this.floatText(Math.max(160, hx), Math.max(230, say), line, '#e0507e'));
  }

  // 놓침·품절·잘못 건넴
  loveHit(c, kind, line) {
    if (this.endless) return this.time.delayedCall(400, () => { if (!this.ending) this.floatText(Math.max(270, c.spr.x), Math.max(200, this.up(c.spr, 240)), line, '#9a5a7a'); });
    const h = this.hero.h, d = visitDelta(kind);
    h.aff = clampAff(h.aff + d);
    const rec = this.stats.love[this.hero.id]; if (rec) rec.to = h.aff;
    this.time.delayedCall(400, () => this.floatText(Math.max(270, c.spr.x), Math.max(200, this.up(c.spr, 240)), line + '  ♥ ' + d, '#9a5a7a'));
  }
}
