// 무한 러시 (M21): 맵 고르기 → 영업(Play/PlayTop의 endless 모드) → 결과와 순위
import { needArt } from '../artfiles.js';
import { t } from '../i18n.js';
import { W, H, C, txt, fitIn } from '../ui.js';
import { MAPS, mapOf, LIVES } from '../../data/endless.js';
import { pill, capsule } from '../pills.js';
import { mapOpen, seenNew, bestOf, saveBest, rankOn, signedIn, signIn, submit, top } from '../rank.js';
import { award } from '../systems/achieve.js';
import { openShare } from '../sharecard.js';
import { store } from '../store.js';
import { bgm, sfx } from '../audio.js';
import { adBeforeRush } from '../ads.js';

const GKEY = 'pharmacy-tycoon-endless-who';
const mmss = sec => Math.floor(sec / 60) + ':' + String(Math.floor(sec % 60)).padStart(2, '0');

export class Endless extends Phaser.Scene {
  constructor() { super('Endless'); }
  preload() { needArt(this, MAPS.map(m => m.bg)); }   // 이 화면에 필요한 큰 그림만 기다린다

  create({ map = 's1', result = null } = {}) {
    window.ptEndlessEnd?.();
    this.map = mapOpen(mapOf(map)) || result ? map : (MAPS.find(mapOpen) || MAPS[0]).id; this.going = false; seenNew(); this.who = store.get(GKEY) === 'f' ? 'f' : 'm';
    this.cameras.main.fadeIn(300, 0, 0, 0);
    if (result) this.result(result); else this.pick();
  }

  /* ---------- 맵 고르기 ---------- */
  pick() {
    bgm('ready');
    this.children.removeAll(true);
    this.add.image(W / 2, H / 2, 'bg_bomnal').setTint(0x6a5a78);
    this.add.rectangle(W / 2, H / 2, W, H, 0x200a18, 0.55);
    txt(this, W / 2, 50, t('endlessTitle'), 44, '#ffd27a', { stroke: '#5a1410', strokeThickness: 8 }).setOrigin(0.5);
    fitIn(txt(this, W / 2, 98, t('endlessRule', { n: LIVES }), 21, '#ffffff').setOrigin(0.5), W - 80, 30);
    MAPS.forEach((m, i) => {
      const x = 28 + i * 308, y = 128, w = 296, h = 352, open = mapOpen(m), on = open && m.id === this.map, g = this.add.graphics();
      g.fillStyle(on ? 0xfff6dc : 0xf4f8f7).fillRoundedRect(x, y, w, h, 18);
      const f = this.textures.get(m.bg).getSourceImage(), k = 160 / f.height, cw = 272 / k;   // 방 그림 가운데를 잘라 보여 준다
      this.add.image(x + w / 2, y + 92, m.bg).setScale(k).setCrop((f.width - cw) / 2, 0, cw, f.height).setTint(open ? 0xffffff : 0x4a4452);
      g.lineStyle(on ? 6 : 2, on ? 0xe0312b : 0xb8c8c4).strokeRoundedRect(x, y, w, h, 18);
      fitIn(txt(this, x + w / 2, y + 200, m.ko, 25, C.ink).setOrigin(0.5), w - 30, 34);
      fitIn(txt(this, x + w / 2, y + 240, m.desc, 17, C.mute, { align: 'center', wordWrap: { width: w - 40 }, lineSpacing: 4 }).setOrigin(0.5), w - 36, 46);
      g.fillStyle(0x0e4f50, 0.1).fillRoundedRect(x + 22, y + 270, w - 44, 30, 15); fitIn(txt(this, x + w / 2, y + 285, m.crew, 17, '#0e4f50').setOrigin(0.5), w - 64, 26);   // 함께하는 기계·사람
      if (!open) return this.lockedCard(m, x, y, w, h);
      const b = bestOf(m.id);
      txt(this, x + w / 2, y + 325, b ? t('endlessBest', { n: b }) : t('endlessNoBest'), 21, b ? '#b5732a' : '#8a9a96').setOrigin(0.5);
      this.add.zone(x + w / 2, y + h / 2, w, h).setInteractive({ useHandCursor: true }).on('pointerdown', () => { sfx('click'); this.map = m.id; this.pick(); });
    });
    // 주인공 고르기
    ['m', 'f'].forEach((r, i) => {
      const x = 92 + i * 108, on = this.who === r, g = this.add.graphics(), key = r === 'f' && this.textures.exists('pharmF') ? 'pharmF' : 'pharm';
      g.fillStyle(on ? 0xfff6dc : 0xffffff, on ? 1 : 0.35).fillRoundedRect(x - 48, 500, 96, 190, 16); if (on) g.lineStyle(5, 0xe0507e).strokeRoundedRect(x - 48, 500, 96, 190, 16);
      const im = this.add.image(x, 682, key).setOrigin(0.5, 1); im.setScale(164 / im.height);
      this.add.zone(x, 595, 96, 190).setInteractive({ useHandCursor: true }).on('pointerdown', () => { sfx('click'); this.who = r; store.set(GKEY, r); this.pick(); });
    });
    capsule(this, W / 2 + 20, 594, t('endlessGo'), () => this.go(), { w: 400, h: 92, size: 42, col: 0xe0312b, hot: 0xf2523f, ink: '#8a1410' });
    pill(this, W - 180, 556, 280, 'cup', t('endlessRank'), () => this.rankBox(), 0xe0982a, { h: 56, size: 24 });
    pill(this, W - 180, 634, 280, 'home', t('endTitle'), () => this.scene.start('Title'), 0x2f9f94, { h: 56, size: 24 });
  }
  // 아직 영업해 보지 않은 단계: 자물쇠와 여는 방법
  lockedCard(m, x, y, w, h) {
    const g = this.add.graphics(), cx = x + w / 2, cy = y + 88;
    g.fillStyle(0xe4e0e8, 0.55).fillRoundedRect(x + 4, y + 176, w - 8, h - 180, 14);
    g.fillStyle(0x2a2230, 0.8).fillCircle(cx, cy, 36).lineStyle(3, 0xffe08a).strokeCircle(cx, cy, 36);
    g.lineStyle(5, 0xffe08a).beginPath().arc(cx, cy - 6, 10, Math.PI, 0).strokePath(); g.fillStyle(0xffe08a).fillRoundedRect(cx - 16, cy - 5, 32, 23, 5); g.fillStyle(0x2a2230).fillCircle(cx, cy + 5, 4);
    const s = fitIn(txt(this, cx, y + 325, t('endlessLockMap', { n: m.stage }), 18, '#8a3a5a').setOrigin(0.5), w - 24, 40);
    this.add.zone(cx, y + h / 2, w, h).setInteractive({ useHandCursor: true }).on('pointerdown', () => { sfx('wrong'); this.tweens.killTweensOf(s); s.x = cx; this.tweens.add({ targets: s, x: cx + 7, duration: 50, yoyo: true, repeat: 3 }); });
  }
  // 휴대폰 앱: 차례가 되면 광고가 먼저 나오고, 닫히면 러시 시작 (src/ads.js)
  go() {
    if (this.going || !mapOpen(mapOf(this.map))) return; this.going = true;
    adBeforeRush(() => { window.ptEndless(mapOf(this.map), this.who); this.scene.start(mapOf(this.map).stage === 3 ? 'PlayTop' : 'Play', { endless: this.map }); });
  }
  rankBox() {
    const c = this.add.container(0, 0).setDepth(500);
    c.add(this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.7).setInteractive());
    c.add(this.rankPanel(W / 2 - 300, 40, 600, 560)); c.add(pill(this, W / 2, 652, 240, 'close', t('textClose'), () => c.destroy(), 0xe0507e, { h: 56, size: 24 }));
    this.rbox = c;
  }

  /* ---------- 결과 ---------- */
  result(r) {
    const m = mapOf(this.map), newBest = saveBest(m.id, r.served), best = bestOf(m.id);
    bgm('title'); sfx(newBest ? 'fanfare' : 'stop');
    if (r.served >= 60) award('endless60', null);
    this.add.image(W / 2, H / 2, m.bg).setDisplaySize(W, H).setTint(0x6a5a78);
    this.add.rectangle(W / 2, H / 2, W, H, 0x200a18, 0.5);
    const g = this.add.graphics(); g.fillStyle(0xffffff).fillRoundedRect(40, 40, 560, 640, 22).fillStyle(0xe0312b).fillRoundedRect(40, 40, 560, 72, { tl: 22, tr: 22, bl: 0, br: 0 });
    txt(this, 320, 76, t('endlessOver'), 33, '#ffffff').setOrigin(0.5);
    fitIn(txt(this, 320, 144, m.ko, 24, C.mute).setOrigin(0.5), 500, 32);
    const n = txt(this, 320, 224, '0', 96, '#e0312b').setOrigin(0.5);
    this.tweens.addCounter({ from: 0, to: r.served, duration: 900, ease: 'Quad.out', onUpdate: tw => n.setText(Math.round(tw.getValue())) });
    txt(this, 320, 296, t('endlessUnit'), 22, C.mute).setOrigin(0.5);
    txt(this, 320, 338, newBest ? t('endlessNew') : t(best ? 'endlessBest' : 'endlessNoBest', { n: best }), newBest ? 29 : 23, newBest ? '#c9801a' : '#5b726f').setOrigin(0.5);
    [[t('endlessRound'), 'ROUND ' + (r.round || 1)], [t('endlessTime'), mmss(r.sec)], [t('endlessCombo'), String(r.combo)]].forEach(([k, v], i) => { txt(this, 110, 376 + i * 30, k, 21, C.mute).setOrigin(0, 0.5); txt(this, 530, 376 + i * 30, v, 22, C.ink).setOrigin(1, 0.5); });
    capsule(this, 320, 502, t('endlessAgain'), () => this.go(), { w: 380, h: 72, size: 33, col: 0xe0312b, hot: 0xf2523f, ink: '#8a1410' });
    pill(this, 192, 578, 236, 'map', t('endlessMaps'), () => this.scene.restart({ map: this.map }), 0x3f7fc0, { h: 52 });
    pill(this, 448, 578, 236, 'share', t('cardBtn'), () => openShare(this, { kind: 'endless', hero: this.who === 'f' ? 'pharmF' : 'pharm', bg: m.bg, title: t('endlessTitle') + ' · ' + m.ko, score: r.served, rows: [[t('endlessTime'), mmss(r.sec)], [t('endlessCombo'), String(r.combo)], [t('endlessBestRow'), String(best)]] }), 0xe0507e, { h: 52 });
    pill(this, 320, 642, 300, 'home', t('endTitle'), () => this.scene.start('Title'), 0x2f9f94, { h: 50 });
    const panel = this.rankPanel(630, 40, 610, 640, submit(m.id, r.served));
    this.panel = panel;
  }

  /* ---------- 순위표: 주간 / 역대 ---------- */
  rankPanel(x, y, w, h, wait = null) {
    const c = this.add.container(0, 0), map = this.map, g = this.add.graphics(); let span = 'week', turn = 0;
    g.fillStyle(0xfdf6ea).fillRoundedRect(x, y, w, h, 22).fillStyle(0xc9801a).fillRoundedRect(x, y, w, 62, { tl: 22, tr: 22, bl: 0, br: 0 });
    c.add([g, fitIn(txt(this, x + 24, y + 31, t('rankTitle') + ' · ' + mapOf(map).ko, 24, '#ffffff').setOrigin(0, 0.5), w - 48, 34)]);
    const body = this.add.container(0, 0), tabs = this.add.container(0, 0); c.add([body, tabs]);
    const note = (s, extra) => { body.removeAll(true); body.add(txt(this, x + w / 2, y + h / 2 - 20, s, 21, C.mute, { align: 'center', wordWrap: { width: w - 80 }, lineSpacing: 8 }).setOrigin(0.5)); if (extra) body.add(extra); };
    const mine = () => t(bestOf(map) ? 'endlessBest' : 'endlessNoBest', { n: bestOf(map) });
    const load = async () => {
      const my = ++turn, live = () => my === turn && c.active;
      if (!rankOn(map)) return note(t(window.Capacitor?.isNativePlatform?.() ? 'rankSoon' : 'rankApp') + '\n\n' + mine());
      note(t('rankLoading'));
      if (wait) { await wait; wait = null; }
      const ok = await signedIn(); if (!live()) return;
      if (!ok) return note(t('rankLogin'), pill(this, x + w / 2, y + h / 2 + 90, 360, 'cup', t('rankLoginBtn'), async () => {
        note(t('rankLoading')); const yes = await signIn(); if (!live()) return;
        if (yes) { await submit(map, bestOf(map)); load(); } else note(t('rankFail'));
      }, 0x2f9f94, { h: 56 }));
      const r = await top(map, span); if (!live()) return;
      if (!r) return note(t('rankFail'));
      body.removeAll(true);
      if (!r.rows.length) return note(t('rankEmpty'));
      const y0 = y + 142, rh = (h - 142 - 66) / 10, q = this.add.graphics(); body.add(q);
      r.rows.slice(0, 10).forEach((o, i) => {
        const yy = y0 + i * rh + rh / 2, col = ['#c9801a', '#7a8690', '#a5662f'][o.rank - 1] || C.mute;
        q.fillStyle(o.me ? 0xffe3ec : i % 2 ? 0xf6ecd9 : 0xffffff).fillRoundedRect(x + 18, yy - rh / 2 + 2, w - 36, rh - 4, 10);
        body.add([txt(this, x + 58, yy, o.rank, 22, col).setOrigin(0.5), fitIn(txt(this, x + 100, yy, o.name, 20, C.ink).setOrigin(0, 0.5), w - 250, rh - 8), txt(this, x + w - 38, yy, t('rankScore', { n: o.score }), 21, '#c4261f').setOrigin(1, 0.5)]);
      });
      q.fillStyle(0x0e4f50).fillRoundedRect(x + 18, y + h - 58, w - 36, 44, 12);
      body.add(fitIn(txt(this, x + w / 2, y + h - 36, r.me ? t('rankMe', { r: r.me.rank, n: r.me.score }) : t('rankMeNone'), 21, '#ffd27a').setOrigin(0.5), w - 60, 34));
    };
    const drawTabs = () => {
      tabs.removeAll(true);
      [['week', 'rankWeek'], ['all', 'rankAll']].forEach(([k, l], i) => tabs.add(pill(this, x + w / 2 + (i ? 1 : -1) * (w / 4 - 8), y + 100, w / 2 - 34, i ? 'cup' : 'cal', t(l), () => { span = k; drawTabs(); load(); }, span === k ? 0xe0312b : 0x9a8f88, { cream: span === k ? 0xfff8ec : 0xe6ddd2, h: 48 })));
    };
    drawTabs(); load();
    return c;
  }
}
