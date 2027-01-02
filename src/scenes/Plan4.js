// 4단계 주간 계획: 스케줄 · 사람 · 채용 · 발주와 투자. 다 정하면 한 주 영업(Week4)으로
import { needArt } from '../artfiles.js';
import { sceneKeys } from '../artneeds.js';
import { t } from '../i18n.js';
import { W, H, C, txt, won, button, darker, fitIn } from '../ui.js';
import { DAYS, ROLES, PEOPLE, MAXP, roleOf } from '../../data/people4.js';
import { BUNDLES, LEVELS, INVEST } from '../../data/events4.js';
import { HR, ofKind, bossOf, hire4, fire4, onVac, workDays, coverage, isHand, answerVac, canRaise, raise, canStudy, study, canDinner, dinner, resolveTalk, promote, canPromote, clamp100 } from '../systems/hr.js';
import { newsOf4, openOf4, orderQty, demandAt, orderCost, orderTotal, bundleNeed, wages, applyAuto, startWeek, settleWeek, simWeek, WK, POLICIES, policyHint, rentOf } from '../systems/week.js';
import { autoWeek, forecastWeek } from '../systems/command.js';
import { newLifeWeek } from '../systems/life.js';
import { ensureArt4, texOf } from '../art4.js';
import { openSettings } from '../settings.js';
import { albumAny } from '../systems/album.js';
import { DEV } from '../dev.js';
import { noteRows, noteDone, ringText } from '../lifeNote.js';
import { bgm, sfx } from '../audio.js';
import { adThenStart, isVip } from '../ads.js';
import { premiumChip } from '../payshop.js';
import { vipFrame, goldCard } from '../vipshop.js';
import { momRescue } from '../systems/mom.js';
import { achState } from '../systems/achieve.js';
import { sideButtons } from '../mailview.js';

const P = { x: 76, y: 128, w: 1128, h: 520 };
const KINDS = ['ph', 'st'];
const KCOL = { ph: 0x2f5a9a, st: 0x2f8f78 };
const lv = r => (r >= 0.92 ? 0 : r >= 0.62 ? 1 : 2);   // 여유 · 빠듯 · 부족
const LVC = ['#1f9a5a', '#c98a1a', '#d0312b'], LVM = ['●', '▲', '✖'];

export class Plan4 extends Phaser.Scene {
  constructor() { super('Plan4'); }
  preload() { needArt(this, sceneKeys(this.registry.get('G'), 'Plan4')); }   // 이 화면에 필요한 큰 그림만 기다린다

  create({ tab = 'sched' } = {}) {
    this.starting = false;
    const G = this.G = this.registry.get('G'), s = this.s = G.s4;
    ensureArt4(this);
    G.phase = 'plan';
    // 돈이 마이너스: 엄마 전화 (밀린 돈 + 10만 원) 뒤에 다시 이 화면으로
    const mom = momRescue(G);
    if (mom) { window.ptSave?.(); return this.scene.start('Story', { script: mom.script, vars: { gift: won(mom.gift) }, then: { scene: 'Plan4', data: { tab } } }); }
    // 예전 저장: 자동 승격 알림은 '승격할 수 있어요' 알림으로 읽는다 (임명은 사장이 버튼으로)
    (s.inbox || []).forEach(n => { if (n.k === 'promo') n.k = 'promoReady'; });
    window.ptSave?.();
    this.tab = tab; this.warned = false; this.box = null; this.pick = this.pick && s.people.some(p => p.id === this.pick) ? this.pick : s.people[0]?.id;
    this.add.image(W / 2, H / 2, 'bg_office').setTint(0x8a90a8);
    this.add.rectangle(W / 2, H / 2, W, H, 0x0b1430, 0.35);
    const g = this.add.graphics();
    g.fillStyle(0x0b2f30, 0.94).fillRect(0, 0, W, 58);
    g.fillStyle(0x1d2b2a).fillRoundedRect(60, 70, 1160, 590, 26);
    g.fillStyle(0xf4f8f7).fillRoundedRect(P.x, P.y, P.w, P.h, 14);
    txt(this, 18, 29, t('p4Head', { n: s.week }), 25, '#ffffff').setOrigin(0, 0.5);
    button(this, 265, 29, 98, 40, '⚙ ' + t('settings'), () => openSettings(this, 600), { fill: 0x2f8f88, size: 16 });
    premiumChip(this, 373, 29, 106, 42, () => this.devPanel(true));   // 프리미엄 상점. VIP 패스를 사면 ♛ VIP 라운지
    if (DEV.cheats && !isVip()) button(this, 1250, 228, 54, 46, t('devBtn'), () => this.devPanel(false), { fill: 0x8a2a2a, size: 18 });
    this.hMoney = txt(this, 440, 29, '', 25, '#ffffff').setOrigin(0, 0.5);
    this.hRep = fitIn(txt(this, 660, 29, '', 24, '#ffd27a').setOrigin(0, 0.5), 118, 30);
    if (albumAny()) button(this, W - 92, 29, 160, 40, '♥ ' + t('album'), () => this.scene.start('Album', { from: 'Plan4' }), { fill: 0xe0507e, size: 18, room: { l: 10, r: 14 } });
    achState(G); sideButtons(this, G, () => { this.hRep.setText(t('rep') + ' ★ ' + G.rep.toFixed(1)); });   // 편지함·업적
    this.tabBar = this.add.container(0, 0);
    this.body = this.add.container(0, 0);
    // 이번 주 대학병원 소식
    const n = newsOf4(s.news), ng = this.add.graphics();
    ng.fillStyle(0x12314f, 0.96).fillRoundedRect(20, 668, 880, 44, 12).fillStyle(0xffd27a).fillRoundedRect(28, 675, 124, 30, 8);
    txt(this, 90, 690, t('news4Label'), 17, '#10201f').setOrigin(0.5);
    txt(this, 166, 690, n.ko + '  ·  ' + n.desc, 19, '#ffffff').setOrigin(0, 0.5);
    button(this, W - 176, 690, 320, 48, t('p4Go'), () => this.go(), { fill: C.red, size: 23 });
    this.toastText = txt(this, W / 2, 654, '', 20, '#ffffff', { backgroundColor: '#0e4f50ee', padding: { x: 14, y: 7 } }).setOrigin(0.5).setDepth(900).setAlpha(0);
    bgm('office');
    this.cameras.main.fadeIn(300, 0, 0, 0);
    this.render();
    if ((s.inbox || []).length) this.showInbox();
    else this.opening();
    // 처음 돈이 마이너스가 된 주: 한 번 알림
    if (G.money < 0 && !G.hints.neg4) { G.hints.neg4 = 1; this.time.delayedCall(400, () => this.toast(t('warn4Toast'))); }
  }

  toast(m) {
    this.toastText.setText(m).setAlpha(1);
    this.tweens.killTweensOf(this.toastText);
    this.tweens.add({ targets: this.toastText, alpha: 0, delay: 2000, duration: 400 });
  }
  save() { window.ptSave?.(); }

  tabs() { return [['sched', t('p4Sched')], ['people', t('p4People')], ['hire', t('tabHire')], ['order', t('p4Order')]]; }
  views() { return { sched: () => this.renderSched(), people: () => this.renderPeople(), hire: () => this.renderHire(), order: () => this.renderOrder() }; }
  needsMe(p) { return !!(p.talk || (p.vac && !p.vac.ok)); }

  render() {
    const G = this.G, s = this.s;
    this.hMoney.setText(won(G.money)).setColor(G.money < 0 ? '#ff8a7a' : '#ffffff'); this.hRep.setText(t('rep') + ' ★ ' + G.rep.toFixed(2));
    this.warnChip(); this.ringChip();
    this.tabBar.removeAll(true);
    const tabs = this.tabs(), tw = 190;
    tabs.forEach(([id, ko], i) => {
      const x = 92 + i * (tw + 8), on = this.tab === id, g = this.add.graphics();
      g.fillStyle(on ? 0xf4f8f7 : 0x2f4a48).fillRoundedRect(x, 80, tw, 48, { tl: 12, tr: 12, bl: 0, br: 0 });
      const dot = id === 'people' ? s.people.some(p => this.needsMe(p)) : id === 'hire' ? KINDS.some(k => ofKind(s, k).length < MAXP[k]) : false;
      if (dot) g.fillStyle(0xe0312b).fillCircle(x + tw - 14, 92, 7);
      const z = this.add.zone(x + tw / 2, 104, tw, 48).setInteractive({ useHandCursor: true });
      z.on('pointerdown', () => { sfx('click'); this.tab = id; this.render(); });
      this.tabBar.add([g, txt(this, x + tw / 2, 104, ko, 22, on ? C.houseCss : '#ffffff').setOrigin(0.5), z]);
    });
    this.body.removeAll(true);
    (this.views()[this.tab] || this.views().sched)();
  }

  /* ---------- 스케줄 표 ---------- */
  renderSched() {
    const G = this.G, s = this.s, S = this.body, X = 300, CW = 104, boost = newsOf4(s.news).day;
    const g = this.add.graphics(); S.add(g);
    if (!s.people.length) {
      S.add(txt(this, W / 2, 330, t('schedEmpty'), 26, C.ink, { align: 'center', lineSpacing: 10 }).setOrigin(0.5));
      return S.add(button(this, W / 2, 430, 260, 56, t('schedToHire'), () => { this.tab = 'hire'; this.render(); }, { fill: 0x2f8f78, size: 22 }));
    }
    // 요일과 예상 손님
    const dem = DAYS.map((_, d) => demandAt(G, d));
    S.add(txt(this, 88, 156, t('schedHint'), 13, C.mute, { lineSpacing: 3 }).setOrigin(0, 0.5));
    DAYS.forEach((d, i) => {
      const x = X + i * CW, hot = boost && (boost[i] >= 1.2 || boost[i] <= 0.7);
      g.fillStyle(hot ? 0xfdf0d0 : 0xe6eeec).fillRoundedRect(x + 2, 134, CW - 4, 44, 8);
      S.add(txt(this, x + 12, 156, d, 22, i === 5 ? '#3a78c8' : C.ink).setOrigin(0, 0.5));
      S.add(txt(this, x + CW - 10, 156, t('schedCust', { n: Math.round(dem[i] * WK.cust) }), 15, hot ? '#b0701a' : C.mute).setOrigin(1, 0.5));
    });
    S.add(txt(this, X + 6 * CW + 12, 156, t('schedDays'), 14, C.mute).setOrigin(0, 0.5));
    S.add(txt(this, X + 6 * CW + 76, 156, t('satShort'), 14, C.mute).setOrigin(0, 0.5));
    let y = 182;
    for (const k of KINDS) {
      const list = ofKind(s, k), boss = bossOf(s, k);
      g.fillStyle(KCOL[k]).fillRoundedRect(84, y, 1112, 28, 6);
      S.add(txt(this, 94, y + 14, t('kind_' + k) + ' ' + list.length + '/' + MAXP[k], 16, '#ffffff').setOrigin(0, 0.5));
      DAYS.forEach((_, i) => {
        const c = coverage(s, k, i, dem[i]), L = lv(c.rate), gap = c.need.map((n, j) => n - c.have[j]), lo = gap.indexOf(Math.max(...gap));
        g.fillStyle(0xffffff).fillRoundedRect(X + i * CW + 4, y + 3, CW - 8, 22, 6);
        S.add(txt(this, X + i * CW + CW / 2, y + 14, LVM[L] + ' ' + t('lv' + L) + (L ? ' · ' + ROLES[k][lo].ko + '↓' : ''), 13, LVC[L]).setOrigin(0.5));
      });
      if (boss) S.add(txt(this, 1188, y + 14, t('lead_' + k, { who: PEOPLE[boss.id].ko }), 14, '#ffd27a').setOrigin(1, 0.5));
      y += 32;
      for (const p of list) { this.schedRow(S, g, p, k, y, X, CW); y += 40; }
      if (list.length < MAXP[k]) {
        g.fillStyle(0xe9efed).fillRoundedRect(84, y, 1112, 30, 8);
        S.add(txt(this, 100, y + 15, '+ ' + t('schedMore', { n: MAXP[k] - list.length, k: t('kind_' + k) }), 15, C.mute).setOrigin(0, 0.5));
        const z = this.add.zone(640, y + 15, 1112, 30).setInteractive({ useHandCursor: true }); z.on('pointerdown', () => { this.tab = 'hire'; this.render(); }); S.add(z);
        y += 34;
      }
      y += 4;
    }
    // 아래: 색 안내와 지난주 그대로
    const by = 626;
    let lx = 92;
    for (const k of KINDS) for (const r of ROLES[k]) { g.fillStyle(r.color).fillRoundedRect(lx, by - 8, 16, 16, 4); const tx = txt(this, lx + 21, by, r.ko, 14, C.mute).setOrigin(0, 0.5); S.add(tx); lx += 32 + tx.width; }
    // 이번 주 방침: 누르면 근무표를 그 방침대로 다시 짠다 (직접 고친 사람은 그대로)
    const cur = s.policy || 'bal', rec = policyHint(newsOf4(s.news).day);
    POLICIES.forEach((id, i) => {
      const on = cur === id;
      S.add(button(this, 556 + i * 168, by - 1, 160, 42, t('policy_' + id) + (rec === id ? ' ' + t('policyRec') : '') + '\n' + t('policyFx_' + id), () => this.setPolicy(id),
        { fill: on ? [0xd0312b, 0x2f6fb8, 0x2f9a6a][i] : 0xd4dedc, color: on ? '#ffffff' : C.ink, size: 14 }));
    });
    S.add(button(this, 1124, by - 1, 136, 36, t('p4Help'), () => this.help(), { fill: 0x2f8f88, size: 17 }));
  }

  setPolicy(id) {
    this.s.policy = id; applyAuto(this.G); sfx('click'); this.save(); this.render(); this.toast(t('policyDone_' + id));
  }

  schedRow(S, g, p, k, y, X, CW) {
    const s = this.s, d = PEOPLE[p.id], n = workDays(p, s.week);
    g.fillStyle(0xffffff).fillRoundedRect(84, y, 1112, 37, 8);
    S.add(this.add.image(104, y + 36, texOf(p.id) + '_walk').setOrigin(0.5, 1).setScale(0.27));
    S.add(txt(this, 122, y + 12, (p.boss ? '★ ' : '') + d.ko, 17, p.boss ? '#c9801a' : C.ink).setOrigin(0, 0.5));
    S.add(txt(this, 122, y + 28, t('schedWho', { fav: roleOf(k, d.fav).ko, off: DAYS[d.off], sk: Math.floor(p.skill) }), 12, C.mute).setOrigin(0, 0.5));
    if (p.quit) S.add(txt(this, 288, y + 12, t('quitTag', { n: p.quit.left }), 12, '#d0312b').setOrigin(1, 0.5));
    else if (this.needsMe(p)) S.add(txt(this, 288, y + 12, '!', 18, '#d0312b').setOrigin(1, 0.5));
    DAYS.forEach((_, i) => {
      const x = X + i * CW, vac = onVac(p, s.week, i), r = p.shift[i] && roleOf(k, p.shift[i]), cg = this.add.graphics();
      if (vac) cg.fillStyle(0xbfe0f0).fillRoundedRect(x + 4, y + 4, CW - 8, 29, 8);
      else if (r) cg.fillStyle(r.color).fillRoundedRect(x + 4, y + 4, CW - 8, 29, 8);
      else cg.fillStyle(0xeef2f1).fillRoundedRect(x + 4, y + 4, CW - 8, 29, 8);
      if (i === d.off) cg.lineStyle(2, 0xf2a0b8).strokeRoundedRect(x + 4, y + 4, CW - 8, 29, 8);
      S.add([cg, txt(this, x + CW / 2, y + 18, vac ? t('vacCell') : r ? r.ko + (r.id === d.fav ? ' ♪' : '') : t('offCell'), 16, vac ? '#2a6a8a' : r ? '#ffffff' : '#9aaba8').setOrigin(0.5)]);
      const z = this.add.zone(x + CW / 2, y + 18, CW - 4, 37).setInteractive({ useHandCursor: !vac });
      z.on('pointerdown', () => this.cycle(p, k, i)); S.add(z);
    });
    S.add(txt(this, X + 6 * CW + 24, y + 18, t('nDays', { n }), 16, n >= 6 ? '#d0312b' : C.ink).setOrigin(0.5));
    // 만족도 막대
    const bx = X + 6 * CW + 62, bw = 130;
    g.fillStyle(0xe2e8e6).fillRoundedRect(bx, y + 13, bw, 12, 6).fillStyle(p.sat < 30 ? 0xd0312b : p.sat < 60 ? 0xe8a020 : 0x3fbf7f).fillRoundedRect(bx, y + 13, Math.max(8, bw * p.sat / 100), 12, 6);
    S.add(txt(this, bx + bw + 8, y + 19, Math.floor(p.sat), 14, C.ink).setOrigin(0, 0.5));
    const z = this.add.zone(190, y + 18, 200, 37).setInteractive({ useHandCursor: true });
    z.on('pointerdown', () => { sfx('click'); this.pick = p.id; this.tab = 'people'; this.render(); }); S.add(z);
    // [직접] = 이번 주에 직접 고친 사람. 누르면 다시 자동으로
    if (isHand(s, p)) {
      const hm = txt(this, 288, y + 28, t('handMark'), 12, '#ffffff', { backgroundColor: '#2f6fb8', padding: { x: 4, y: 1 } }).setOrigin(1, 0.5).setInteractive({ useHandCursor: true });
      hm.on('pointerdown', (pt, lx, ly, ev) => { ev.stopPropagation(); p.hand = 0; applyAuto(this.G); this.save(); this.render(); this.toast(t('handReset', { who: d.ko })); });
      S.add(hm);
    }
  }

  // 칸을 누를 때마다: 역할 1 → 2 → 3 → 휴무
  cycle(p, k, i) {
    if (onVac(p, this.s.week, i)) return this.toast(t('vacLocked', { who: PEOPLE[p.id].ko }));
    const ids = [...ROLES[k].map(r => r.id), null];
    p.shift[i] = ids[(ids.indexOf(p.shift[i]) + 1) % ids.length];
    if (!isHand(this.s, p)) this.toast(t('handSet', { who: PEOPLE[p.id].ko }));
    p.hand = this.s.week;   // 이번 주는 직접 지정: 방침을 바꿔도 이 사람은 그대로
    sfx('click'); this.save(); this.render();
  }

  /* ---------- 사람 ---------- */
  renderPeople() {
    const G = this.G, s = this.s, S = this.body, g = this.add.graphics(); S.add(g);
    if (!s.people.length) return S.add(txt(this, W / 2, 380, t('schedEmpty'), 26, C.ink, { align: 'center' }).setOrigin(0.5));
    s.people.forEach((p, i) => {
      const d = PEOPLE[p.id], y = 138 + i * 50, on = p.id === this.pick;
      g.fillStyle(on ? 0xd8ece8 : 0xffffff).fillRoundedRect(88, y, 300, 46, 8); if (on) g.lineStyle(2, 0x2f8f88).strokeRoundedRect(88, y, 300, 46, 8);
      g.fillStyle(KCOL[d.kind]).fillRoundedRect(88, y, 6, 46, 3);
      S.add(this.add.image(116, y + 44, texOf(p.id) + '_walk').setOrigin(0.5, 1).setScale(0.33));
      S.add(txt(this, 138, y + 15, (p.boss ? '★ ' : '') + d.ko, 18, p.boss ? '#c9801a' : C.ink).setOrigin(0, 0.5));
      S.add(txt(this, 138, y + 34, t('peopleLine', { a: Math.floor(p.skill), b: Math.floor(p.sat) }), 13, C.mute).setOrigin(0, 0.5));
      const ready = canPromote(s, p), tag = ready ? t('readyTag') : p.quit ? t('quitTag', { n: p.quit.left }) : p.talk ? t('talkTag') : p.vac && !p.vac.ok ? t('vacTag') : '';
      if (tag) S.add(txt(this, 378, y + 15, tag, 13, ready ? '#c9801a' : '#d0312b').setOrigin(1, 0.5));
      const z = this.add.zone(238, y + 23, 300, 46).setInteractive({ useHandCursor: true }); z.on('pointerdown', () => { sfx('click'); this.pick = p.id; this.render(); }); S.add(z);
    });
    S.add(button(this, 238, 616, 296, 44, t('dinner', { won: won(HR.dinner.price), n: HR.dinner.sat }), () => {
      if (!dinner(G)) return this.toast(t(s.week - s.dinnerWeek < HR.dinner.gap ? 'dinnerWait' : 'noMoney'));
      sfx('fanfare'); this.save(); this.render(); this.toast(t('dinnerDone', { n: HR.dinner.sat }));
    }, { fill: canDinner(G) ? 0xd0742a : 0xb8c4c2, size: 16 }));
    const p = s.people.find(x => x.id === this.pick) || s.people[0]; this.pick = p.id;
    this.personCard(S, p, 404, 138, 790, 500);
  }

  personCard(S, p, x, y, w, h) {
    const G = this.G, s = this.s, d = PEOPLE[p.id], g = this.add.graphics(); S.add(g);
    const mood = p.sat >= 60 ? '_s' : p.sat < 30 ? '_x' : '_n';
    g.fillStyle(0xffffff).fillRoundedRect(x, y, w, h, 14).fillStyle(d.kind === 'ph' ? 0xe4ecf8 : 0xe2f2ec).fillRoundedRect(x + 14, y + 14, 220, 300, 12);
    S.add(this.add.image(x + 124, y + 314, texOf(p.id) + mood).setOrigin(0.5, 1).setScale(0.56));
    const tx = x + 254;
    S.add(txt(this, tx, y + 18, d.ko, 34, C.ink));
    S.add(txt(this, tx, y + 62, t('personJob', { kind: p.boss ? t('boss_' + d.kind) : t('kind_' + d.kind), age: d.age, trait: d.trait, n: s.week - p.since + 1 }), 17, p.boss ? '#c9801a' : C.mute));
    S.add(txt(this, tx, y + 88, t('personFav', { fav: roleOf(d.kind, d.fav).ko, off: DAYS[d.off] }), 17, '#0f7a5a'));
    S.add(txt(this, tx, y + 114, t('personWage', { won: won(p.wage) }), 17, '#c4261f'));
    const bar = (yy, label, v, col) => {
      g.fillStyle(0xe2e8e6).fillRoundedRect(tx + 70, yy, 340, 18, 9).fillStyle(col).fillRoundedRect(tx + 70, yy, Math.max(12, 340 * v / 100), 18, 9);
      S.add([txt(this, tx, yy + 9, label, 17, C.ink).setOrigin(0, 0.5), txt(this, tx + 424, yy + 9, v >= 100 ? t('max') : Math.floor(v), 18, v >= 100 ? '#c9801a' : C.ink).setOrigin(0, 0.5)]);
    };
    bar(y + 156, t('skillShort'), p.skill, 0x3a78c8); bar(y + 190, t('satShort'), p.sat, p.sat < 30 ? 0xd0312b : p.sat < 60 ? 0xe8a020 : 0x3fbf7f);
    const has = bossOf(s, d.kind);
    if (canPromote(s, p)) {
      S.add(txt(this, tx, y + 232, t('bossReady'), 15, '#8a6a2a').setOrigin(0, 0.5));
      S.add(button(this, tx + 250, y + 274, 300, 46, t('promoBtn_' + d.kind), () => this.doPromote(p), { fill: 0xc9801a, size: 18 }));
    } else S.add(txt(this, tx, y + 226, p.boss ? t('bossNow_' + d.kind) : has ? t('bossTaken', { who: PEOPLE[has.id].ko }) : t('bossNeed_' + d.kind), 15, '#8a6a2a', { wordWrap: { width: 500 }, lineSpacing: 4 }));
    // 부탁과 상황
    const by = y + 330; let line = null;
    if (p.quit) line = [t(p.quit.why === 'life' ? 'quitLifeNow' : 'quitSatNow', { who: d.ko, n: p.quit.left }), []];
    else if (p.talk) line = [t('talkAsk', { who: d.ko }), [[t('talkRaise'), () => resolveTalk(G, p, 'raise')], [t('talkRest'), () => resolveTalk(G, p, 'rest')], [t('talkWish'), () => resolveTalk(G, p, 'wish')]]];
    else if (p.vac && !p.vac.ok) line = [this.vacText(p), [[t('vacYes'), () => answerVac(p, true)], [t('vacLater'), () => answerVac(p, false)]]];
    else if (p.vac?.ok) line = [t('vacPlanned', this.vacVars(p)), []];
    if (line) {
      g.fillStyle(0xfff4dc).fillRoundedRect(x + 14, by - 4, w - 28, 92, 10);
      S.add(txt(this, x + 28, by + 18, line[0], 17, C.ink, { wordWrap: { width: w - 60 } }).setOrigin(0, 0.5));
      line[1].forEach(([label, cb], i) => S.add(button(this, x + 148 + i * 252, by + 62, 240, 38, label, () => { cb(); sfx('coin'); this.save(); this.render(); }, { fill: 0xd0742a, size: 16 })));
    } else S.add(txt(this, x + 28, by + 34, '"' + d.cheer[s.week % d.cheer.length] + '"', 19, C.mute));
    // 사장이 해 줄 수 있는 일
    const ay = y + 456;
    S.add(button(this, x + 140, ay, 250, 46, t('actRaise', { n: HR.raise.sat }), () => {
      if (!canRaise(s, p)) return this.toast(t('raiseWait'));
      raise(s, p); sfx('coin'); this.save(); this.render(); this.toast(t('raiseDone', { who: d.ko, won: won(p.wage) }));
    }, { fill: canRaise(s, p) ? 0x2f8f88 : 0xb8c4c2, size: 17 }));
    S.add(button(this, x + 398, ay, 250, 46, t('actStudy', { won: won(HR.study.price), n: HR.study.skill }), () => {
      if (!study(G, p)) return this.toast(t(p.skill >= 100 ? 'studyMax' : p.studyWeek === s.week ? 'studyWait' : 'noMoney'));
      sfx('coin'); this.save(); this.render(); this.toast(t('studyDone', { who: d.ko, n: HR.study.skill }));
    }, { fill: canStudy(G, p) ? 0x3a78c8 : 0xb8c4c2, size: 17 }));
    if (!p.boss) S.add(button(this, x + 656, ay, 220, 46, t('actFire'), () => this.ask(t('fireAsk', { who: d.ko }), t('actFire'), () => { fire4(G, p.id); this.pick = null; this.save(); this.render(); }), { fill: 0x8a9a98, size: 17 }));
  }

  // 승격 임명: 버튼을 누르면 승격 이야기를 보고 사람 탭으로 돌아온다
  doPromote(p) {
    const G = this.G;
    if (!canPromote(this.s, p)) return;
    sfx('fanfare'); promote(G, p.id); applyAuto(G); this.s.inbox = (this.s.inbox || []).filter(n => !(n.k === 'promoReady' && n.id === p.id)); window.ptSave?.();
    this.scene.start('Story', { script: PEOPLE[p.id].kind === 'ph' ? 'promoPh' : 'promoSt', vars: { who: PEOPLE[p.id].ko, p: texOf(p.id) }, then: { scene: 'Plan4', data: { tab: 'people' } } });
  }

  vacVars(p) { return { who: PEOPLE[p.id].ko, when: p.vac.week === this.s.week ? t('thisWeek') : t('inWeeks', { n: p.vac.week - this.s.week }), days: DAYS[p.vac.from] + '~' + DAYS[p.vac.from + p.vac.n - 1] }; }
  vacText(p) { return t('vacAsk', this.vacVars(p)); }

  /* ---------- 채용 ---------- */
  renderHire() {
    const G = this.G, s = this.s, S = this.body;
    KINDS.forEach((k, c) => {
      const x = 88 + c * 556, g = this.add.graphics(), n = ofKind(s, k).length, full = n >= MAXP[k]; S.add(g);
      g.fillStyle(KCOL[k]).fillRoundedRect(x, 138, 546, 38, 8);
      S.add(txt(this, x + 14, 157, t('hire4Title', { k: t('kind_' + k), a: n, b: MAXP[k] }), 19, '#ffffff').setOrigin(0, 0.5));
      s.apps.filter(a => PEOPLE[a.id].kind === k).forEach((a, i) => {
        const d = PEOPLE[a.id], y = 184 + i * 230, sk = clamp100(d.skill + a.bonus);
        g.fillStyle(0xffffff).fillRoundedRect(x, y, 546, 222, 12).lineStyle(2, a.heir ? 0xe8a020 : 0xd0dcd9).strokeRoundedRect(x, y, 546, 222, 12);
        g.fillStyle(k === 'ph' ? 0xe4ecf8 : 0xe2f2ec).fillRoundedRect(x + 10, y + 10, 140, 202, 10);
        S.add(this.add.image(x + 80, y + 212, texOf(a.id) + '_s').setOrigin(0.5, 1).setScale(0.38));
        S.add(txt(this, x + 166, y + 12, d.ko, 26, C.ink)); S.add(txt(this, x + 530, y + 22, t('appAge', { age: d.age, trait: d.trait }) + (a.heir ? ' · ' + t('appHeir') : ''), 15, a.heir ? '#c9801a' : C.mute).setOrigin(1, 0));
        S.add(txt(this, x + 166, y + 48, d.intro, 16, C.ink, { wordWrap: { width: 366 }, lineSpacing: 4 }));
        S.add(txt(this, x + 166, y + 102, t('personFav', { fav: roleOf(k, d.fav).ko, off: DAYS[d.off] }), 15, '#0f7a5a'));
        S.add(txt(this, x + 166, y + 124, t('appSkill', { n: Math.floor(sk) }) + (d.learn >= 1.2 ? ' · ' + t('appFast') : ''), 15, '#3a78c8'));
        S.add(txt(this, x + 166, y + 146, t('personWage', { won: won(d.wage) }), 15, '#c4261f'));
        S.add(button(this, x + 442, y + 192, 180, 42, full ? t('hireFull') : t('hireGo'), () => {
          if (!hire4(G, a.id, a.bonus)) return this.toast(t('hireFull'));
          this.pick = a.id; applyAuto(G); sfx('cash'); this.save(); this.render(); this.toast(t('hire4Done', { name: d.ko }));
        }, { fill: full ? 0xb8c4c2 : KCOL[k], size: 19 }));
      });
    });
  }

  /* ---------- 발주·투자 ---------- */
  renderOrder() {
    const G = this.G, s = this.s, S = this.body, g = this.add.graphics(), boost = newsOf4(s.news).boost, boss = bossOf(s, 'ph'); S.add(g);
    g.fillStyle(0x2f4a68).fillRoundedRect(88, 138, 660, 38, 8);
    S.add(txt(this, 102, 157, t('order4Title'), 19, '#ffffff').setOrigin(0, 0.5));
    const hand = s.handOrder === s.week;
    if (!hand) S.add(txt(this, 734, 157, t('order4Auto'), 15, '#ffd27a').setOrigin(1, 0.5));
    else S.add(button(this, 668, 157, 140, 28, t('order4Back'), () => { s.handOrder = 0; applyAuto(G); this.save(); this.render(); }, { fill: 0xe8a020, size: 14 }));
    BUNDLES.forEach((b, i) => {
      const y = 184 + i * 88, need = bundleNeed(G, b.id), have = s.stock[b.id] + orderQty(G, s.order[b.id]), short = have < need * 0.98;
      g.fillStyle(0xffffff).fillRoundedRect(88, y, 660, 82, 10);
      S.add(this.add.image(120, y + 41, b.tex).setScale(0.72));
      S.add(txt(this, 152, y + 12, b.ko, 20, C.ink)); if (boost === b.id) S.add(txt(this, 152, y + 56, t('order4Boost'), 14, '#d0312b'));
      // 남은 재고 + 주문 vs 예상 판매
      const bx = 152, bw = 190, sc = bw / 2.4;
      g.fillStyle(0xe2e8e6).fillRoundedRect(bx, y + 38, bw, 12, 6).fillStyle(0x9ab8d8).fillRect(bx, y + 38, Math.min(bw, s.stock[b.id] * sc), 12).fillStyle(short ? 0xe8a020 : 0x3fbf7f).fillRect(bx + s.stock[b.id] * sc, y + 38, Math.min(bw - s.stock[b.id] * sc, LEVELS[s.order[b.id]].mul * sc), 12);
      g.fillStyle(0xd0312b).fillRect(bx + need * sc - 1.5, y + 33, 3, 22);
      LEVELS.forEach((L, j) => {
        const on = s.order[b.id] === L.id;
        S.add(button(this, 424 + j * 116, y + 41, 108, 58, L.ko + '\n' + t('manwon', { n: Math.round(orderCost(G, b.id, j) / 10000) }), () => { s.order[b.id] = L.id; s.handOrder = s.week; this.save(); this.render(); }, { fill: on ? 0x2f6fb8 : 0xd4dedc, color: on ? '#ffffff' : C.ink, size: 16 }));
      });
    });
    S.add(txt(this, 92, 546, t('order4Legend'), 14, C.mute, { wordWrap: { width: 650 }, lineSpacing: 4 }));
    g.fillStyle(0xeaf1f8).fillRoundedRect(88, 586, 660, 54, 10);
    S.add(txt(this, 104, 613, t('order4Sum', { a: won(orderTotal(G)), b: won(wages(G)), c: won(rentOf(G)) + (rentOf(G) < WK.rent ? t('order4Open') : '') }), 17, C.ink).setOrigin(0, 0.5));
    g.fillStyle(0x7a5a2a).fillRoundedRect(762, 138, 434, 38, 8);
    S.add(txt(this, 776, 157, t('invTitle'), 19, '#ffffff').setOrigin(0, 0.5));
    INVEST.forEach((v, i) => {
      const y = 184 + i * 114, own = s.invest[v.id], can = G.money >= v.price;
      g.fillStyle(own ? 0xe8f6ec : 0xffffff).fillRoundedRect(762, y, 434, 106, 10);
      S.add(txt(this, 778, y + 12, v.ko, 21, C.ink)); S.add(txt(this, 778, y + 42, v.desc, 15, C.mute, { wordWrap: { width: 400 } }));
      S.add(txt(this, 778, y + 84, won(v.price), 18, '#c4261f').setOrigin(0, 0.5));
      S.add(button(this, 1126, y + 82, 120, 36, own ? t('bought') : t('buy'), () => {
        if (own) return; if (!can) return this.toast(t('noMoney'));
        G.money -= v.price; s.invest[v.id] = 1; sfx('cash'); this.save(); this.render(); this.toast(t('invDone', { ko: v.ko }));
      }, { fill: own ? 0x3fbf7f : can ? 0x7a5a2a : 0xb8c4c2, size: 17 }));
    });
  }

  /* ---------- 창 ---------- */
  modal(h, title, fill = 0x2f8f88) {
    const c = this.add.container(0, 0).setDepth(400), top = H / 2 - h / 2;
    const g = this.add.graphics(); g.fillStyle(0xffffff).fillRoundedRect(W / 2 - 420, top, 840, h, 20).fillStyle(fill).fillRoundedRect(W / 2 - 420, top, 840, 54, { tl: 20, tr: 20, bl: 0, br: 0 });
    c.add([this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.55).setInteractive(), g, txt(this, W / 2, top + 27, title, 25, '#ffffff').setOrigin(0.5)]);
    c.top = top; c.g = g; this.box?.destroy(); this.box = c;
    return c;
  }
  // 결혼까지 몇 칸 남았는지: 누르면 인생 수첩 네 줄
  // 적자 주의: 돈이 마이너스거나 이번 주 예상 손익이 마이너스면 돈 옆에 ⚠
  // 예상 손익은 근무표·사람·발주가 바뀔 때만 다시 계산
  fc() {
    const s = this.s, k = JSON.stringify([s.week, s.people, s.order, s.stock, s.news, s.policy, s.invest]);
    if (this.fcKey !== k) { this.fcKey = k; this.fcVal = forecastWeek(this.G); }
    return this.fcVal;
  }
  warnChip() {
    const G = this.G; this.warn?.destroy(); this.warn = null;
    const f = this.fc(), x0 = this.hMoney.x + this.hMoney.width + 12;
    if (G.money < 0 || f.net < 0) this.warn = button(this, x0 + 62, 29, 124, 36, t('warn4Chip'), () => this.warnNote(), { fill: 0xc4261f, size: 16 });
    this.hRep.setX(Math.max(660, this.warn ? x0 + 138 : 0));
  }
  warnNote() {
    const G = this.G, f = this.fc(), open = openOf4(G);
    const msg = [t('warn4Calc', { a: won(f.sales), b: won(f.wage), c: won(f.rent), d: won(f.order), e: (f.net < 0 ? '−' : '+') + won(Math.abs(f.net)) })];
    if (G.money < 0) msg.push(t('warn4Neg'));
    if (f.net < 0) msg.push(t(open ? 'warn4Open' : 'warn4Loss'));
    const tx = txt(this, W / 2 - 380, 0, msg.join('\n\n'), 19, C.ink, { wordWrap: { width: 760 }, lineSpacing: 8 });
    const h = Math.round(80 + tx.height + 100), c = this.modal(h, t('warn4Title'), 0xc4261f);
    tx.setY(H / 2 - h / 2 + 76); c.add(tx);
    c.add(button(this, W / 2, H / 2 + h / 2 - 46, 200, 48, t('ok'), () => c.destroy(), { fill: C.red, size: 21 }));
  }
  ringChip() {
    const G = this.G; this.ring?.destroy(); if (!G.s4.life) return;
    const wed = !!G.s4.life.spouse, ready = noteDone(G) >= 4 && !wed, b = this.ring = button(this, 968, 29, 214, 40, ringText(G), () => (wed ? this.toast(t('spPlan')) : this.ringNote()), { fill: ready ? 0xe8a92a : 0xb83a64, size: 17 });
    if (ready) this.tweens.add({ targets: b, scale: 1.06, duration: 600, yoyo: true, repeat: -1 });
  }
  ringNote() {
    const rows = noteRows(this.G), c = this.modal(470, t('ringTitle'), 0xb83a64), x = W / 2 - 380;
    rows.forEach(({ ok, label, sub }, i) => {
      const y = c.top + 76 + i * 76;
      c.g.fillStyle(ok ? 0xe4f6ea : 0xffffff).fillRoundedRect(x, y, 760, 64, 12).lineStyle(2, ok ? 0x3fbf7f : 0xd8e0de).strokeRoundedRect(x, y, 760, 64, 12);
      c.add([txt(this, x + 32, y + 32, ok ? '✔' : '○', 28, ok ? '#1f9a5a' : '#b0bcba').setOrigin(0.5), txt(this, x + 62, y + 21, label, 20, C.ink).setOrigin(0, 0.5), txt(this, x + 62, y + 46, sub, 15, ok ? '#1f9a5a' : C.mute).setOrigin(0, 0.5)]);
    });
    c.add(txt(this, W / 2, c.top + 386, t('ringHow'), 16, '#8a6a2a').setOrigin(0.5));
    c.add(button(this, W / 2, c.top + 430, 200, 46, t('ok'), () => c.destroy(), { fill: C.red, size: 20 }));
  }
  ask(msg, yes, cb) {
    const c = this.modal(240, t('askTitle'));
    c.add([txt(this, W / 2, c.top + 110, msg, 22, C.ink, { align: 'center', wordWrap: { width: 760 }, lineSpacing: 6 }).setOrigin(0.5),
      button(this, W / 2 - 120, c.top + 192, 210, 50, yes, () => { c.destroy(); cb(); }, { fill: C.red, size: 20 }), button(this, W / 2 + 120, c.top + 192, 210, 50, t('cancel'), () => c.destroy(), { fill: 0x5b726f, size: 20 })]);
  }
  // 첫 주: 병원이 한 층씩 문을 연다는 안내 → 도움말. 7주차: 정상 운영 안내 (한 번씩)
  opening() {
    const G = this.G, s = this.s, k = s.week === 1 ? 1 : s.week === 7 ? 7 : 0, help = () => { if (!G.hints.plan4) { G.hints.plan4 = 1; this.save(); this.help(); } };
    if (!k || s.openCard === k) return help();
    s.openCard = k; this.save();
    const tx = txt(this, W / 2, 0, t('open4_' + k), 21, C.ink, { align: 'center', wordWrap: { width: 760 }, lineSpacing: 10 }).setOrigin(0.5, 0), h = Math.round(tx.height + 176), c = this.modal(h, t('open4T_' + k), 0x12314f);
    tx.setY(c.top + 76); c.add(tx);
    c.add(button(this, W / 2, c.top + h - 48, 220, 50, t('ok'), () => { c.destroy(); help(); }, { fill: C.red, size: 22 }));
  }
  help() {
    // 글 길이를 먼저 재서 창 높이와 확인 버튼 자리를 정한다(버튼이 글을 가리지 않게)
    let size = 19, tx;
    for (;;) {
      tx = txt(this, W / 2 - 384, 0, t('help4'), size, C.ink, { wordWrap: { width: 770 }, lineSpacing: size >= 19 ? 9 : 6 });
      if (tx.height + 190 <= H - 24 || size <= 15) break;
      tx.destroy(); size -= 1;
    }
    const h = Math.round(70 + tx.height + 26 + 50 + 26);
    const c = this.modal(h, t('help4Title'));
    tx.setY(c.top + 70); c.add(tx);
    c.add(button(this, W / 2, c.top + h - 51, 220, 50, t('ok'), () => c.destroy(), { fill: C.red, size: 22 }));
  }

  // 지난주에 생긴 일: 휴가 신청·면담·퇴사 예고를 그 자리에서 답할 수 있다
  showInbox() {
    const G = this.G, s = this.s;
    const list = s.inbox.filter(n => PEOPLE[n.id]).slice(0, 5);
    if (!list.length) { s.inbox = []; return; }
    const c = this.modal(140 + list.length * 92, t('inboxTitle'), 0xd0742a);
    list.forEach((n, i) => {
      const y = c.top + 66 + i * 92, d = PEOPLE[n.id], p = s.people.find(x => x.id === n.id), open = p && ((n.k === 'vac' && p.vac && !p.vac.ok) || (n.k === 'talk' && p.talk) || (n.k === 'promoReady' && canPromote(s, p)));
      c.g.fillStyle(0xf6f3ec).fillRoundedRect(W / 2 - 400, y, 800, 84, 10);
      c.add(this.add.image(W / 2 - 360, y + 82, texOf(n.id) + '_walk').setOrigin(0.5, 1).setScale(0.6));
      const msg = n.k === 'vac' && p?.vac ? (p.vac.ok ? t('vacPlanned', this.vacVars(p)) : this.vacText(p)) : t('in_' + n.k, { who: d.ko, n: p?.quit?.left || 0, bye: d.bye, boss: t('boss_' + d.kind) });
      c.add(txt(this, W / 2 - 322, y + (open ? 24 : 42), msg, 17, C.ink, { wordWrap: { width: 700 }, lineSpacing: 3 }).setOrigin(0, 0.5));
      if (open && n.k === 'promoReady') { c.add(button(this, W / 2 + 4, y + 62, 300, 34, t('promoBtn_' + d.kind), () => { s.inbox = []; c.destroy(); this.doPromote(p); }, { fill: 0xc9801a, size: 15 })); return; }
      const bs = !open ? [] : n.k === 'vac' ? [[t('vacYes'), () => answerVac(p, true)], [t('vacLater'), () => answerVac(p, false)]] : [[t('talkRaise'), () => resolveTalk(G, p, 'raise')], [t('talkRest'), () => resolveTalk(G, p, 'rest')], [t('talkWish'), () => resolveTalk(G, p, 'wish')]];
      bs.forEach(([label, cb], j) => c.add(button(this, W / 2 - 214 + j * 224, y + 62, 214, 34, label, () => { cb(); sfx('coin'); this.save(); this.render(); this.showInbox(); }, { fill: 0xd0742a, size: 15 })));
    });
    c.add(button(this, W / 2, c.top + 108 + list.length * 92, 220, 46, t('ok'), () => { s.inbox = []; this.save(); c.destroy(); this.opening(); }, { fill: C.red, size: 21 }));
  }

  /* ---------- 영업 시작 ---------- */
  go() {
    const s = this.s;
    if (!ofKind(s, 'ph').length && !ofKind(s, 'st').length) { this.tab = 'hire'; this.render(); return this.toast(t('goNoOne')); }
    const bad = KINDS.some(k => DAYS.some((_, i) => coverage(s, k, i, demandAt(this.G, i)).rate < 0.45));
    const run = () => {
      if (this.starting) return; this.starting = true;
      this.save();
      adThenStart(this.G, () => { this.save(); this.cameras.main.fadeOut(250, 0, 0, 0); this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Week4')); });
    };
    if (bad && !this.warned) { this.warned = true; return this.ask(t('goShort'), t('goAnyway'), run); }
    run();
  }

  /* ---------- 개발용 ---------- */
  devPanel(vip = false) {
    const G = this.G, s = this.s;
    let c;
    if (vip) {   // ♛ VIP 라운지: 같은 기능, 보라·금색 꾸밈
      c = this.add.container(0, 0).setDepth(400); c.top = H / 2 - 240;
      vipFrame(this, c, W / 2 - 420, c.top, 840, 480, t('vipTitle'));
      c.add(txt(this, W / 2, c.top + 122, t('vipNote'), 16, '#d9c2f5').setOrigin(0.5));
      this.box?.destroy(); this.box = c;
    } else c = this.modal(460, t('devTitle'), 0x8a2a2a);
    const done = m => { this.save(); this.scene.restart({ tab: this.tab }); this.registry.set('devMsg', m); };
    const rows = [[t('dev4Money'), () => { G.money += 10000000; done(); }], [t('dev4Skill'), () => { s.people.forEach(p => { p.skill = clamp100(p.skill + 20); p.sat = clamp100(p.sat + 20); }); done(); }],
      [t('dev4Skip'), () => { const res = autoWeek(G, Math.random), sum = settleWeek(G, res, Math.random); s.inbox = sum.notes; newLifeWeek(G); startWeek(G, Math.random); done(); }], [t('dev4Life'), () => { newLifeWeek(G); this.scene.start('Life', {}); }]];
    rows.forEach(([label, cb], i) => { const x = W / 2 + (i % 2 ? 190 : -190), y = c.top + (vip ? 176 : 96) + Math.floor(i / 2) * (vip ? 70 : 62);
      c.add(vip ? goldCard(this, x, y, 360, 54, label, cb, { size: 19 }) : button(this, x, y, 360, 50, label, cb, { fill: 0x8a2a2a, size: 18 })); });
    c.add(vip ? goldCard(this, W / 2, c.top + 410, 180, 46, t('devClose'), () => c.destroy(), { size: 19 }) : button(this, W / 2, c.top + 420, 180, 44, t('devClose'), () => c.destroy(), { fill: 0x5b726f, size: 19 }));
  }
}
