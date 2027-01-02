// 추억 앨범: 모든 세이브 슬롯을 합쳐, 만난 히로인과 본 이야기를 다시 보기 (호감도는 바뀌지 않음)
import { needArt } from '../artfiles.js';
import { albumKeys } from '../artneeds.js';
import { t } from '../i18n.js';
import { W, H, C, txt, button } from '../ui.js';
import { HEROINES, ALBUM_SLOTS } from '../../data/love.js';
import { loadAlbum } from '../systems/album.js';
import { defP, partnerVars, PARTNERS } from '../systems/life.js';
import { proposeVars } from '../systems/life22.js';
import { ensureArt5, ensureWed, partnerTex } from '../art5.js';
import { bgm, sfx } from '../audio.js';
import { wantGender, baseKey } from '../gender.js';

export class Album extends Phaser.Scene {
  constructor() { super('Album'); }
  preload() { needArt(this, albumKeys()); }   // 이 화면에 필요한 큰 그림만 기다린다

  create({ from = 'Title', pick = null, route = null } = {}) {
    this.from = from;
    // 남자 약사 편 / 여자 약사 편: 칸과 다시 보기 그림을 그 편으로
    const G = this.registry.get('G');
    this.route = route || (G?.gender === 'f' ? 'f' : 'm'); wantGender(this.game, this.route === 'f');
    const mine = s => (s.route || 'm') === this.route;
    bgm('title');
    this.album = loadAlbum();
    this.add.image(W / 2, H / 2, 'bg_blossom').setTint(0x8a8aa8);
    this.add.rectangle(W / 2, H / 2, W, H, 0x2a1020, 0.45);
    txt(this, 40, 46, '♥ ' + t('albumTitle'), 40, '#ffffff').setOrigin(0, 0.5);
    txt(this, 40, 86, t('albumSub'), 18, '#f7d0dc').setOrigin(0, 0.5);
    button(this, W - 130, 50, 200, 50, t('albumBack'), () => { wantGender(this.game, G?.gender === 'f'); this.scene.start(this.from); }, { fill: 0x5b726f, size: 22 });
    ['m', 'f'].forEach((r, i) => button(this, 640 + i * 190, 50, 180, 44, t('albumRoute_' + r), () => this.scene.restart({ from, route: r }), { fill: r === this.route ? 0xe0507e : 0x7a5a6a, size: 18 }));
    this.detail = this.add.container(0, 0);
    let group = '';
    ALBUM_SLOTS.filter(mine).forEach((slot, i) => {
      const x = 40 + (i % 4) * 196, y = 128 + Math.floor(i / 4) * 192, w = 184, hgt = 182, cx = x + w / 2;
      if (slot.s4) { if (slot.group) group = slot.group; return this.s4Card(slot, x, y, w, hgt, group); }
      const def = slot.id && HEROINES[slot.id], a = slot.id && this.album[slot.id], met = !!a?.met;
      if (slot.group) group = slot.group;
      const g = this.add.graphics();
      g.fillStyle(0xffffff, met ? 1 : 0.72).fillRoundedRect(x, y, w, hgt, 14).lineStyle(3, met ? 0xff5c8a : 0xc8d0d4).strokeRoundedRect(x, y, w, hgt, 14);
      g.fillStyle(met ? (def.role === 'staff' ? 0xf1eafb : 0xfbe3ea) : 0xe6ecea).fillRoundedRect(x + 10, y + 28, w - 20, 94, 10);
      txt(this, cx, y + 16, group, 13, met ? '#9a5a7a' : C.mute).setOrigin(0.5);
      const im = this.add.image(cx, y + 122, met ? def.tex + '_s' : 'sil').setOrigin(0.5, 1).setScale(0.185);
      if (!met) im.setAlpha(0.8);
      txt(this, cx, y + 138, met ? def.ko : t('albumUnknown'), 20, met ? '#e0507e' : C.mute).setOrigin(0.5);
      if (met) {
        const n = a.eps.length + (a.bye ? 1 : 0), tot = def.eps.length + (def.eps.length ? 1 : 0);
        txt(this, cx, y + 163, def.eps.length ? t('albumSeen', { a: n, b: tot }) : t('loveDraftShort'), 16, C.ink).setOrigin(0.5);
        const z = this.add.zone(cx, y + hgt / 2, w, hgt).setInteractive({ useHandCursor: true });
        z.on('pointerdown', () => this.show(slot.id));
      } else txt(this, cx, y + 162, slot.hint || t('stNone'), 12, C.mute, { align: 'center', wordWrap: { width: w - 20 } }).setOrigin(0.5);
    });
    const first = (pick && !/^s4/.test(pick) && pick) || ALBUM_SLOTS.filter(mine).find(s => s.id && this.album[s.id]?.met)?.id;
    if (pick && /^s4/.test(pick)) { const [k, who] = pick.slice(3).split(':'); who ? this.showPartner(who) : this.showS4(k); } else if (first) this.show(first); else if (this.s4List('meet').length) this.showS4('meet'); else this.emptyDetail();
    this.cameras.main.fadeIn(300, 0, 0, 0);
  }

  // 4단계 칸: 만남과 재회 / 결혼사진
  s4List(kind) { return Object.entries(this.album.s4 || {}).filter(([k]) => (kind === 'wed') === k.startsWith('wed_') && ((PARTNERS[k.split('_')[1]] || HEROINES[k.split('_')[1]])?.route || 'm') === this.route).map(([key, e]) => ({ key, id: key.split('_')[1], e })); }
  s4Card(slot, x, y, w, h, group) {
    const list = this.s4List(slot.s4), on = list.length > 0, wed = slot.s4 === 'wed', cx = x + w / 2, g = this.add.graphics();
    g.fillStyle(0xffffff, on ? 1 : 0.72).fillRoundedRect(x, y, w, h, 14).lineStyle(3, on ? (wed ? 0xe8b23a : 0xff5c8a) : 0xc8d0d4).strokeRoundedRect(x, y, w, h, 14).fillStyle(on ? (wed ? 0xfdf4dc : 0xfbe3ea) : 0xe6ecea).fillRoundedRect(x + 10, y + 28, w - 20, 94, 10);
    txt(this, cx, y + 16, group, 13, on ? '#9a5a7a' : C.mute).setOrigin(0.5);
    if (on) { ensureArt5(this); if (wed) ensureWed(this, list[0].id); this.add.image(cx - (wed ? 28 : 0), y + 122, wed ? baseKey(this.game, 'heroW_s', this.route === 'f') : partnerTex(list[0].id) + '_s').setOrigin(0.5, 1).setScale(0.185); if (wed) this.add.image(cx + 28, y + 122, 'w_' + list[0].id + '_s').setOrigin(0.5, 1).setScale(0.185); }
    else this.add.image(cx, y + 122, 'sil').setOrigin(0.5, 1).setScale(0.185).setAlpha(0.8);
    txt(this, cx, y + 138, on ? slot.ko : t('albumUnknown'), 20, on ? '#e0507e' : C.mute).setOrigin(0.5);
    txt(this, cx, y + 163, on ? t(wed ? 'albumWed' : 'albumMeet', { n: list.length }) : slot.hint, on ? 16 : 12, on ? C.ink : C.mute).setOrigin(0.5);
    if (on) this.add.zone(cx, y + h / 2, w, h).setInteractive({ useHandCursor: true }).on('pointerdown', () => this.showS4(slot.s4));
  }
  showS4(kind) {
    const D = this.detail, list = this.s4List(kind).filter((v, i, a) => !v.key.startsWith('ep_') || a.findIndex(o => o.id === v.id) === i).filter((v, i, a) => a.findIndex(o => o.id === v.id) === i), wed = kind === 'wed', two = list.length > 8; this.panelBg();
    D.add([txt(this, 860, 162, wed ? t('albumWedT') : t('albumMeetT'), 32, '#e0507e').setOrigin(0, 0.5), txt(this, 860, 200, t(wed ? 'albumWedS' : 'albumMeetS'), 16, C.mute).setOrigin(0, 0.5)]);
    list.forEach(({ key, id, e }, k) => {
      const d = defP(id); if (!d) return;
      const back = { from: this.from, route: this.route, pick: 's4:' + kind }, as = { name: e.name, shop: e.shop };
      if (!wed && PARTNERS[id]) return D.add(button(this, two ? 944 + (k % 2) * 188 : 1038, 256 + (two ? Math.floor(k / 2) : k) * 54, two ? 180 : 360, 46, '♥ ' + d.ko + ' ' + t('albumEps', { n: this.epsSeen(id).length }), () => this.showPartner(id), { fill: 0xd0508a, size: 17 }));
      D.add(button(this, two ? 944 + (k % 2) * 188 : 1038, 256 + (two ? Math.floor(k / 2) : k) * 54, two ? 180 : 360, 46, '▶ ' + d.ko + ' ' + t(wed ? 'albumWedB' : key.startsWith('mt') ? 'albumMt' : 'albumRe'), () => {
        const v = { ...(wed && e.v?.opt ? proposeVars(id, null, e.v.opt) : partnerVars(id)), ...(e.v || {}) };
        this.scene.start('Story', wed ? { script: 'propose', replay: true, as, vars: v, then: { script: 'wedding', replay: true, as, vars: v, then: { scene: 'Ending', data: { id, replay: { name: e.name, data: back } } } } }
          : { script: key, gender: this.route, replay: true, as, vars: v, then: { scene: 'Album', data: back } });
      }, { fill: wed ? 0xd0982a : 0xe0507e, size: 17 }));
    });
  }

  // 새 인연 한 사람의 이야기 5화 (1화는 첫 만남)
  epsSeen(id) { const s = this.album.s4 || {}; return [1, 2, 3, 4, 5].filter(n => s[n === 1 ? 'mt_' + id : 'ep_' + id + '_' + n]); }
  showPartner(id) {
    const D = this.detail, d = defP(id), s = this.album.s4 || {}; this.panelBg(); ensureArt5(this);
    D.add([this.add.image(1168, 268, partnerTex(id) + '_s').setOrigin(0.5, 1).setScale(0.26), txt(this, 860, 162, d.ko, 36, '#e0507e').setOrigin(0, 0.5), txt(this, 860, 198, t('pInfo', { age: d.age, job: d.job }), 16, C.mute).setOrigin(0, 0.5)]);
    const g = this.add.graphics(); g.fillStyle(0xf6dbe4).fillRect(860, 268, 356, 3); D.add(g);
    d.eps.forEach((ko, k) => {
      const key = k ? 'ep_' + id + '_' + (k + 1) : 'mt_' + id, e = s[key];
      const b = button(this, 1038, 310 + k * 58, 360, 48, e ? '▶ ' + t('albumEpN', { n: k + 1, ko }) : t('albumNotYet'), () => {
        if (e) this.scene.start('Story', { script: key, gender: this.route, replay: true, love: { id }, as: { name: e.name, shop: e.shop }, vars: { ...partnerVars(id), ...(e.v || {}) }, then: { scene: 'Album', data: { from: this.from, route: this.route, pick: 's4:meet:' + id } } });
      }, { fill: e ? 0xe0507e : 0xd0d8d6, size: 19 });
      if (!e) b.setAlpha(0.7);
      D.add(b);
    });
    D.add(button(this, 1038, 640, 220, 46, t('albumList'), () => this.showS4('meet'), { fill: 0x5b726f, size: 18 }));
  }

  panelBg() {
    this.detail.removeAll(true);
    const g = this.add.graphics();
    g.fillStyle(0xffffff, 0.96).fillRoundedRect(836, 128, 404, 564, 18);
    this.detail.add(g);
  }

  emptyDetail() {
    this.panelBg();
    this.detail.add(txt(this, 1038, 400, t('albumEmpty'), 20, C.mute, { align: 'center', wordWrap: { width: 340 } }).setOrigin(0.5));
  }

  // 오른쪽: 고른 히로인의 이야기 목록
  show(id) {
    const def = HEROINES[id], a = this.album[id], D = this.detail;
    this.panelBg();
    D.add(txt(this, 860, 162, def.ko, 36, '#e0507e').setOrigin(0, 0.5));
    D.add(txt(this, 860, 198, def.job, 16, C.mute).setOrigin(0, 0.5));
    if (a.name) D.add(txt(this, 860, 226, t('albumWith', { name: a.name }), 15, '#9a5a7a').setOrigin(0, 0.5));
    if (!def.eps.length) { D.add(txt(this, 1038, 400, t('loveDraft'), 20, C.mute, { align: 'center', wordWrap: { width: 340 } }).setOrigin(0.5)); return; }
    const eps = [...def.eps.map((e, k) => ({ ...e, seen: a.eps.includes(k + 1) })), { ...def.farewell, seen: !!a.bye }];
    eps.forEach((e, k) => {
      const y = 280 + k * 60;
      const b = button(this, 1038, y, 360, 48, e.seen ? '▶ ' + e.ko : t('albumNotYet'), () => {
        if (!e.seen) return;
        this.scene.start('Story', { script: e.script, gender: this.route, replay: true, love: { id }, as: { name: a.name, shop: a.shop }, then: { scene: 'Album', data: { from: this.from, route: this.route, pick: id } } });
      }, { fill: e.seen ? 0xe0507e : 0xd0d8d6, size: 19 });
      if (!e.seen) b.setAlpha(0.7);
      D.add(b);
    });
  }
}
