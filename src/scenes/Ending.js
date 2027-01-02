// 결혼 엔딩: 봄날약국 앞 단체 사진 → 크레딧과 기록 → 청혼 직전으로 돌아가 이어 하기
import { needArt } from '../artfiles.js';
import { endingKeys } from '../artneeds.js';
import { t } from '../i18n.js';
import { W, H, C, txt, won, button } from '../ui.js';
import { ensureArt4, texOf } from '../art4.js';
import { ensureArt5, ensureWed } from '../art5.js';
import { HOMES, CARS, STATS, defP } from '../systems/life.js';
import { PEOPLE } from '../../data/people4.js';
import { STAFF, PHARM } from '../../data/staff.js';
import { LAYOUT } from '../../data/layout.js';
import { bgm, sfx } from '../audio.js';
import { HEROINES } from '../../data/love.js';
import { PARTNERS } from '../../data/partners.js';
import { partnerTex } from '../art5.js';
import { startWed, undoWed } from '../systems/life22.js';
import { markEnding } from '../rank.js';
import { award } from '../systems/achieve.js';
import { openShare } from '../sharecard.js';

export class Ending extends Phaser.Scene {
  constructor() { super('Ending'); }
  preload() { needArt(this, endingKeys(this.registry.get('G'), this.sys.settings.data?.id)); }   // 이 화면에 필요한 큰 그림만 기다린다

  create({ id, replay = null } = {}) {
    const G = this.G = this.registry.get('G'); this.id = id; this.replay = replay;
    ensureArt4(this); ensureArt5(this); ensureWed(this, id);
    const l = G.s4?.life, car = replay ? 0 : l?.car || 0;
    bgm('wedding');
    if (!replay) { markEnding(); award('wedding', G); }   // 무한 러시 열림 + 업적
    const P = this.pic = this.add.container(0, 0);
    P.add([this.add.image(W / 2, H / 2, 'bg_bomnal'), txt(this, 640, 266, LAYOUT.name, 54, '#ffffff').setOrigin(0.5)]);
    // 차에는 리본
    let carG = null;
    if (car && this.textures.exists('car' + car)) {
      const k = this.add.container(145, 712), im = this.add.image(0, 0, 'car' + car).setOrigin(0.5, 1).setScale(1.4), b = this.add.graphics();
      b.fillStyle(0xffffff).fillTriangle(-28, -98, 0, -88, -28, -78).fillTriangle(28, -98, 0, -88, 28, -78).fillStyle(0xf48aa4).fillCircle(0, -88, 9);   // 리본
      k.add([im, b]); carG = k;
    } else if (car) { const g = this.add.graphics(), c = CARS[car].color; g.setPosition(10, 74); g.fillStyle(c).fillRoundedRect(20, 560, 230, 54, 22).fillRoundedRect(66, 518, 134, 60, 24).fillStyle(0xbcd8e8).fillRoundedRect(80, 528, 48, 30, 8).fillRoundedRect(138, 528, 48, 30, 8).fillStyle(0x23282e).fillCircle(74, 616, 24).fillCircle(196, 616, 24).fillStyle(0xffffff).fillTriangle(24, 560, 136, 596, 24, 590).fillTriangle(248, 560, 136, 596, 248, 590).fillStyle(0xf48aa4).fillCircle(136, 592, 13); carG = g; }
    // 뒷줄: 함께 일한 사람들, 앞줄: 엄마·태오·두 사람
    const crew = replay ? ['doyun', 'mirae', 'sodam', 'oh', 'bada', 'minjae'] : (G.s4?.people || []).map(p => p.id);
    const at = [420, 860, 320, 960, 220, 1060, 120, 1160, 30];
    crew.slice(0, 9).map((x, i) => [at[i], x]).sort((a, b) => a[0] - b[0]).forEach(([x, k]) => P.add(this.add.image(x, 606, texOf(k) + '_s').setOrigin(0.5, 1).setScale(0.44)));
    // 뒷줄 사람들 허리 아래가 잘린 자리를 꽃 덤불로 가린다
    const hedge = this.add.graphics();
    for (let x = 100; x < 1182; x += 30) { const y = 608 + ((x * 7) % 9), w = 50 + ((x * 11) % 22); hedge.fillStyle(0x4f8a45).fillEllipse(x, y + 4, w + 6, 46).fillStyle(0x6fa45a).fillEllipse(x, y, w, 40).fillStyle(0x8cc070).fillEllipse(x - 7, y - 9, w * 0.55, 20); }
    for (let x = 104; x < 1178; x += 23) { const y = 596 + ((x * 13) % 17); hedge.fillStyle([0xf7b6c8, 0xffffff, 0xf48aa4][x % 3]).fillCircle(x, y, 5).fillStyle(0xffe08a).fillCircle(x, y, 1.6); }
    P.add(hedge);
    if (carG) P.add(carG);
    P.add([this.add.image(345, 724, 'mom_s').setOrigin(0.5, 1).setScale(0.58), this.add.image(935, 724, 'taeo_s').setOrigin(0.5, 1).setScale(0.58), this.add.image(535, 736, 'heroW_s').setOrigin(0.5, 1).setScale(0.82), this.add.image(745, 736, 'w_' + id + '_s').setOrigin(0.5, 1).setScale(0.82)]);
    for (let i = 0; i < 46; i++) { const q = this.add.ellipse(Phaser.Math.Between(0, W), -20, 12, 7, [0xf9c6d4, 0xffffff, 0xf7a8bc][i % 3]); P.add(q); this.tweens.add({ targets: q, y: H + 20, x: '+=' + Phaser.Math.Between(-140, 140), angle: 360, duration: Phaser.Math.Between(4200, 8000), delay: i * 130, repeat: -1 }); }
    const say = txt(this, W / 2, 60, t('endSay'), 34, '#ffffff', { backgroundColor: '#0e4f50dd', padding: { x: 22, y: 10 } }).setOrigin(0.5); P.add(say);
    this.cameras.main.fadeIn(600, 0, 0, 0);
    [t('end3'), t('end2'), t('end1')].forEach((m, i) => this.time.delayedCall(1800 + i * 900, () => say.setText(m)));
    this.time.delayedCall(4700, () => { say.destroy(); this.cameras.main.flash(500, 255, 255, 255); sfx('caption'); this.polaroid(); });
  }

  // 찰칵! 사진이 되어 작아지고 크레딧이 올라간다
  polaroid() {
    const name = this.replay?.name || this.G.name, d = defP(this.id), g = this.add.graphics();
    g.fillStyle(0xffffff).fillRect(-26, -26, W + 52, H + 170); this.pic.addAt(g, 0); this.pic.add(txt(this, W / 2, H + 72, name + ' ♥ ' + d.ko, 64, '#c4506a').setOrigin(0.5));
    const b = this.add.rectangle(W / 2, H / 2, W, H, 0x1a2430).setDepth(-5);
    // 꽃잎은 사진 밖으로 나가지 않게 멈춘다
    this.pic.list.filter(o => o.type === 'Ellipse').forEach(o => { this.tweens.killTweensOf(o); if (o.y < 0 || o.y > H || o.x < 8 || o.x > W - 8) o.destroy(); });
    this.tweens.add({ targets: this.pic, scale: 0.42, x: 70, y: 130, angle: -4, delay: 900, duration: 900, ease: 'Cubic.easeInOut', onComplete: () => (this.replay ? this.buttons() : this.credits()) });
    b.setAlpha(1);
  }

  credits() {
    const G = this.G, s = G.s4, l = s.life, d = defP(this.id), past = Object.keys({ ...STAFF, ...PHARM }).filter(x => G.love?.[x]?.met).map(x => ({ ...STAFF, ...PHARM }[x]?.ko || defP(x)?.ko)).filter(Boolean);
    const crew = [...new Set([...past, ...s.people.map(p => PEOPLE[p.id].ko), ...s.gone.map(x => PEOPLE[x]?.ko)])].filter(Boolean);
    const top = STATS.filter(x => l.stat[x.id] >= 100).map(x => x.ko).join(', ');
    const rows = [['', t('crTitle'), 40, '#ffd27a'], ['', G.pharmName + ' · ' + G.name, 26, '#ffffff'], ['gap'], [t('crDays'), t('crDaysV', { n: G.day, w: s.week - 1 })], [t('crMoney'), won(G.totalRevenue || 0)], [t('crRep'), '★ ' + G.rep.toFixed(2)], [t('crStat'), top], [t('crHome'), HOMES[l.home].ko + ' · ' + CARS[l.car].ko], ['gap'],
      ['', t('crCrew'), 24, '#ffd27a'], ['', crew.join('  '), 20, '#ffffff'], ['gap'], ['', t('crWith'), 24, '#ffd27a'], ['', d.ko, 32, '#ff9ab8'], ['', d.wed.end.replaceAll('{shop}', G.pharmName), 20, '#ffffff'], ['gap'], ['', t('crMom'), 20, '#bfe0da'], ['gap'], ['', t('crEnd'), 34, '#ffffff']];
    const c = this.add.container(930, H + 20); let y = 0;
    for (const [k, v, sz, col] of rows) {
      if (k === 'gap') { y += 44; continue; }
      const o = k ? [txt(this, -260, y, k, 21, '#9fc9c2'), txt(this, 260, y, v, 22, '#ffffff').setOrigin(1, 0)] : [txt(this, 0, y, v, sz, col, { align: 'center', wordWrap: { width: 560 }, lineSpacing: 8 }).setOrigin(0.5, 0)];
      // 이름과 값이 한 줄에 안 들어가면(영어 등) 값을 다음 줄로
      if (k && o[0].width + o[1].width > 500) { o[1].setY(y + o[0].height + 2); }
      c.add(o); y += (k && o[0].width + o[1].width > 500 ? o[0].height + 2 + o[1].height : Math.max(...o.map(q => q.height))) + 16;
    }
    this.parade(y * 17);
    this.roll = this.tweens.add({ targets: c, y: H / 2 - y + 40, duration: y * 17, onComplete: () => this.buttons() });
    this.input.on('pointerdown', () => { if (this.roll) { this.roll.timeScale = this.roll.timeScale === 1 ? 4 : 1; if (this.walk) this.walk.timeScale = this.roll.timeScale; } });
    this.fastTx = txt(this, W - 20, 20, t('crFast'), 15, '#7f9a96').setOrigin(1, 0.5);
  }

  // 크레딧 아래로 그동안 만난 사람들이 줄지어 걸어간다. 맨 끝은 두 사람 (M21)
  parade(ms) {
    const G = this.G, s = G.s4, L = s.life?.love || {}, all = { ...STAFF, ...PHARM }, keys = [];
    const add = (base, id) => { if (id !== this.id && base && !keys.includes(base) && (this.textures.exists(base + '_walk') || this.textures.exists(base + '_s'))) keys.push(base); };
    Object.keys(HEROINES).filter(x => G.love?.[x]?.met && !all[x]).forEach(x => add(HEROINES[x].tex, x));
    Object.keys(all).filter(x => G.love?.[x]?.met).forEach(x => add(HEROINES[x]?.tex || x, x));
    [...s.people.map(p => p.id), ...s.gone].filter(x => PEOPLE[x]).forEach(x => add(texOf(x), x));
    Object.keys(L).filter(x => PARTNERS[x] && L[x].met).forEach(x => add(partnerTex(x), x));
    add('taeo'); add('mom');
    const GAP = 98, lead = 1040, n = keys.length, c = this.line = this.add.container(0, 0).setDepth(20), g = this.add.graphics().setDepth(19), f = this.add.graphics().setDepth(21);
    g.fillGradientStyle(0x1a2430, 0x1a2430, 0x1a2430, 0x1a2430, 0, 0, 1, 1).fillRect(0, 560, W, 50).fillStyle(0x1a2430).fillRect(0, 610, W, 110).fillStyle(0x4f8a45).fillRect(0, 692, W, 28);
    for (let x = 0; x < W + 20; x += 26) { f.fillStyle(0x5d9a50).fillEllipse(x, 706, 40, 20 + (x * 7) % 9); if ((x / 26) % 2 < 1) f.fillStyle([0xf7b6c8, 0xffffff, 0xf48aa4][x % 3]).fillCircle(x + 6, 698, 3.4); }
    f.fillStyle(0x4f8a45).fillRect(0, 706, W, 14);
    this.band = [g, f];
    const put = (key, x, h) => { const im = this.add.image(x, 702, key).setOrigin(0.5, 1); im.setScale(h / im.height); c.add(im); this.tweens.add({ targets: im, y: 697, angle: { from: -2, to: 2 }, duration: 260 + (x % 5) * 14, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }); return im; };
    keys.forEach((k, i) => put(this.textures.exists(k + '_walk') ? k + '_walk' : k + '_s', lead + (n - 1 - i) * GAP, 100));
    put('w_' + this.id + '_s', 44, 128); put('heroW_s', -44, 128);
    const from = -40 - lead - (n - 1) * GAP, to = 320;
    c.x = from;
    this.walk = this.tweens.add({ targets: c, x: to, duration: ms, onComplete: () => {
      for (let i = 0; i < 26; i++) { const q = this.add.ellipse(to + Phaser.Math.Between(-190, 190), Phaser.Math.Between(500, 580), 11, 7, [0xf9c6d4, 0xffffff, 0xf7a8bc][i % 3]).setDepth(22); this.tweens.add({ targets: q, y: 706, x: '+=' + Phaser.Math.Between(-40, 40), angle: 300, alpha: { from: 1, to: 0.2 }, delay: i * 130, duration: 2200, repeat: -1 }); }
    } });
  }

  buttons() {
    if (this.done) return; this.done = true;
    if (this.replay) return button(this, 930, 380, 360, 64, t('albumBack'), () => this.scene.start('Album', this.replay.data || {}), { fill: 0x2f8f88, size: 24 });
    const G = this.G, d = defP(this.id);
    this.fastTx?.destroy();
    [button(this, 625, 648, 250, 58, t('cardBtn'), () => openShare(this, { kind: 'wed', id: this.id, names: G.name + ' ♥ ' + d.ko, shop: G.pharmName, rows: [[t('crDays'), t('crDaysV', { n: G.day, w: G.s4.week - 1 })], [t('crMoney'), won(G.totalRevenue || 0)], [t('crRep'), '★ ' + G.rep.toFixed(2)]] }), { fill: 0xe0507e, size: 22 }),
      button(this, 740, 578, 340, 58, t('endWed'), () => { undoWed(G); startWed(G, this.id); this.leave('Life'); }, { fill: 0xe0507e, size: 22 }),
      button(this, 1095, 578, 340, 58, t('endBack'), () => { undoWed(G); this.leave('Life'); }, { fill: C.red, size: 21 }),
      button(this, 1170, 648, 180, 58, t('endTitle'), () => this.leave('Title'), { fill: 0x5b726f, size: 21 })].forEach(b => b.setDepth(30));
  }
  leave(sc) { this.done = false; this.roll = null; window.ptSave?.(); this.scene.start(sc, {}); }
  // 장면을 다시 열 때를 위해 초기화
  init() { this.done = false; this.roll = null; }
}
