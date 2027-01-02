// 준비 모드 (밤): 발주 · 상점 · 채용(잠김) · 약국마켓
import { needArt } from '../artfiles.js';
import { sceneKeys } from '../artneeds.js';
import { t } from '../i18n.js';
import { W, H, C, txt, won, button, fitIn, roomy } from '../ui.js';
import { B } from '../../data/balance.js';
import { LAYOUT, playScene } from '../../data/layout.js';
import { APPLICANTS3, WORKERS, STAFF, PHARM, applicantOf, pharmIdOf } from '../../data/staff.js';
import { hire, hirePharm, levelOf, nextSkill, workerDef, wageOf, learnOf, clampSkill } from '../systems/staff.js';
import { cleanLayout, stationKo, layout3, COUNTER, ISLANDS } from '../../data/layout3.js';
import { signListing, moveStory, enterStage, openScript } from '../systems/move.js';
import { markAlbum, albumAny } from '../systems/album.js';
import { CORNERS, OTC, PILLS, SYRUPS, EXTS } from '../../data/items.js';
import { SHOP, LISTINGS, EFFECT, listingOf } from '../../data/shop.js';
import { emptyBag, bagCost, bagCount, suggest, unitCost, apply } from '../systems/stock.js';
import { clampRep } from '../systems/economy.js';
import { newsOf, boosted } from '../../data/events.js';
import { cartCost, priceOf, saleOf, discountOf, dealCovers, haggleScore, HAGGLE } from '../systems/market.js';
import { stageOf, openItems } from '../../data/stages.js';
import { present, nextNeed, wantsOf, unfinished, dueEpisode, clampAff } from '../systems/love.js';
import { PEOPLE } from '../../data/people4.js';
import { bgm, sfx } from '../audio.js';
import { adThenStart, isVip } from '../ads.js';
import { premiumChip } from '../payshop.js';
import { openSettings } from '../settings.js';
import { DEV } from '../dev.js';
import { GIFTS, HEROINES, STAFF_LOVE } from '../../data/love.js';
import { prefKind, prefMul } from '../../data/giftpref.js';
import { weatherIcon, weatherName } from '../weatherfx.js';
import { vipFrame, goldCard } from '../vipshop.js';
import { achState } from '../systems/achieve.js';
import { sideButtons } from '../mailview.js';
import { Tour } from '../systems/tour.js';
import { openHelp, startPractice } from '../helpbook.js';

const TEX = { otc: 'otc_', pill: 'pill_', syrup: 'syr_', ext: 'ext_' };
const PANEL = { x: 76, y: 128, w: 1128, h: 512 };

export class Prep extends Phaser.Scene {
  constructor() { super('Prep'); }
  preload() { const G = this.registry.get('G'), h = G.hints || {}; needArt(this, [...sceneKeys(G, 'Prep'), ...(!h.prep || h.tour ? ['mom_s'] : [])]); }   // 이 화면에 필요한 큰 그림만 기다린다

  create({ tab = 'order' } = {}) {
    this.starting = false;
    const G = this.G = this.registry.get('G');
    if (!G.hints.prep && (G.stage || 1) === 1) G.hints.tour = 1;   // 새 게임의 첫 준비 화면: 둘러보기 (끝낼 때까지 남는다)
    G.hints.prep = 1; G.phase = 'prep'; this.tour = null; this.helpBox = null; this.askBox = null;
    const st = G.stage || 1;
    this.boost = boosted(G.news);
    window.ptSave?.();
    this.subs = [
      ...openItems(CORNERS, st).map(c => ({ id: c.id, ko: c.ko, kind: 'otc', items: openItems(OTC, st).filter(p => p.corner === c.id), color: c.color })),
      { id: 'pill', ko: t('subPill'), kind: 'pill', items: openItems(PILLS, st), color: 0xe0312b },
      { id: 'syrup', ko: t('subSyrup'), kind: 'syrup', items: openItems(SYRUPS, st), color: 0xd06a9a },
      { id: 'ext', ko: t('subExt'), kind: 'ext', items: openItems(EXTS, st), color: 0x2f8f88 },
    ];
    this.unit = { otc: t('unitEa'), ext: t('unitEa'), pill: t('unitPill'), syrup: t('unitMl') };
    this.cart = emptyBag(); this.pick3 = null; this.sub = this.subs[0].id; this.tab = tab;

    // 밤의 약국 + 태블릿
    this.add.image(W / 2, H / 2, st >= 2 ? (listingOf(G.branch)?.bg || 'bg_bomnal') : 'bg_bomnal').setTint(0x5a6688);
    this.add.rectangle(W / 2, H / 2, W, H, 0x0b1430, 0.45);
    const g = this.add.graphics();
    g.fillStyle(0x0b2f30, 0.92).fillRect(0, 0, W, 58);
    g.fillStyle(0x1d2b2a).fillRoundedRect(60, 70, 1160, 586, 26);
    g.fillStyle(0xf4f8f7).fillRoundedRect(PANEL.x, PANEL.y, PANEL.w, PANEL.h, 14);
    txt(this, 18, 29, t('prepHead', { n: G.day }), 26, '#ffffff').setOrigin(0, 0.5);
    this.hMoney = txt(this, 470, 29, '', 26, '#ffffff').setOrigin(0, 0.5);
    this.hRep = txt(this, 720, 29, '', 26, '#ffd27a').setOrigin(0, 0.5);
    this.hLove = txt(this, 870, 29, '', 22, '#ff9ab8').setOrigin(0, 0.5);
    roomy(this.hLove.setInteractive({ useHandCursor: true }), { l: 8, r: 20 }).on('pointerdown', () => { const m = this.met(); if (m.length) { this.tab = 'love:' + m[0].id; this.render(); } });
    if (albumAny()) button(this, W - 92, 29, 160, 40, '♥ ' + t('album'), () => this.scene.start('Album', { from: 'Prep' }), { fill: 0xe0507e, size: 18, room: { l: 14, r: 14 } });
    bgm('night');
    this.devBox = null; this.settingsBox = null;
    button(this, 291, 29, 100, 40, '⚙ ' + t('settings'), () => openSettings(this, 600), { fill: 0x2f8f88, size: 16 });
    premiumChip(this, 400, 29, 106, 42, () => this.devPanel(true));   // 프리미엄 상점. VIP 패스를 사면 ♛ VIP 라운지 (개발 패널과 같은 기능)
    if (DEV.cheats && !isVip()) button(this, 1250, 288, 54, 46, t('devBtn'), () => this.devPanel(false), { fill: 0x8a2a2a, size: 18 });
    achState(G); sideButtons(this, G, () => this.render());   // 편지함·업적
    this.helpIcon();
    this.tabBar = this.add.container(0, 0);
    this.body = this.add.container(0, 0);
    button(this, W - 170, 688, 300, 50, t('startDay', { n: G.day }), () => this.startDay(), { fill: C.red, size: 24 });
    // 내일의 뉴스 띠
    const news = newsOf(G.news);
    const ng = this.add.graphics();
    ng.fillStyle(news ? 0x12314f : 0x1d2b2a, 0.95).fillRoundedRect(20, 664, 900, 48, 12);
    ng.fillStyle(news ? 0xffd27a : 0x5b726f).fillRoundedRect(28, 672, 128, 32, 8);
    txt(this, 92, 688, t('newsLabel'), 18, '#10201f').setOrigin(0.5);
    // 내일 날씨 (M21): 아이콘과 계절 · 날씨
    weatherIcon(ng, 190, 688, G.day, G.weather, 0.85);
    const wn = txt(this, 214, 688, weatherName(G.day, G.weather), 18, '#ffd27a').setOrigin(0, 0.5), nx = 214 + wn.width + 18;
    fitIn(txt(this, nx, 688, news ? news.ko + '  ' + news.desc : t('newsNone'), 19, news ? '#ffffff' : '#9fb7b3').setOrigin(0, 0.5), 910 - nx, 40);
    this.toastText = txt(this, W / 2, 642, '', 21, '#ffffff', { backgroundColor: '#0e4f50ee', padding: { x: 14, y: 7 } }).setOrigin(0.5).setDepth(100).setAlpha(0);
    this.cameras.main.fadeIn(300, 0, 0, 0);
    this.render();
    if (G.visit) this.time.delayedCall(450, () => this.salesVisit());
    else if (G.hints.tour) this.time.delayedCall(450, () => { this.tour = new Tour(this); });
    // M21: 없어진 '약국 꾸미기' 값을 돌려받았으면 한 번 알림
    if (G.rushNew && !G.hints.tour && !G.visit) { delete G.rushNew; window.ptSave?.(); this.time.delayedCall(700, () => this.toast(t('endlessOpened'), 3600)); }
    if (G.decorRefund) { const n = G.decorRefund; delete G.decorRefund; window.ptSave?.(); this.time.delayedCall(700, () => this.toast(t('decorRefund', { won: won(n) }))); }
  }

  // 도움말 (편지함·업적 아래 '?')
  helpIcon() {
    const y = 228, g = this.add.graphics().setDepth(20);
    g.fillStyle(0x000000, 0.3).fillRoundedRect(1225, y - 21, 50, 50, 14).fillStyle(0x2f8f88).fillRoundedRect(1225, y - 25, 50, 50, 14).lineStyle(2, 0xffffff, 0.8).strokeRoundedRect(1225, y - 25, 50, 50, 14);
    txt(this, 1250, y, '?', 32, '#ffffff').setOrigin(0.5).setDepth(20);
    this.add.zone(1250, y, 58, 58).setDepth(20).setInteractive({ useHandCursor: true }).on('pointerdown', () => { sfx('click'); openHelp(this, { depth: 700, stage: this.G.stage || 1, practice: () => startPractice(this, false) }); });
  }
  tabRect(id) { const r = this.tabPos?.[id] || { x: 92, w: 196 }; return { x: r.x - 6, y: 74, w: r.w + 12, h: 58 }; }

  toast(s, ms = 1800) {
    this.toastText.setText(s).setAlpha(1);
    this.tweens.killTweensOf(this.toastText);
    this.tweens.add({ targets: this.toastText, alpha: 0, delay: ms, duration: 400 });
  }

  startDay() {
    if (this.starting) return; this.starting = true;
    // 휴대폰 앱: 차례가 되면 전체 화면 광고가 먼저 나오고, 닫히면 영업 시작 (src/ads.js)
    adThenStart(this.G, () => {
      this.cameras.main.fadeOut(300, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(playScene(this.G), { tutorial: false }));
    });
  }

  render() {
    this.hMoney.setText(won(this.G.money));
    this.hRep.setText(t('rep') + ' ★ ' + this.G.rep.toFixed(1));
    const met = this.met(), st = this.G.stage || 1;
    this.hLove.setText(met.length ? '♥ ' + met.map(x => x.def.ko + ' ' + x.h.aff).join(' · ') : '').setFontSize(met.length > 2 ? 16 : 22);
    this.tabBar.removeAll(true);
    const tabs = [['order', t('tabOrder')], ['shop', t('tabShop')], ['hire', t('tabHire')], ...(st >= 3 ? [['layout', t('tabLayout')]] : []), ['market', t('tabMarket')]];
    met.forEach(x => tabs.push(['love:' + x.id, t('tabLove', { name: x.def.ko })]));
    const tw = Math.min(196, Math.floor(1128 / tabs.length) - 8);
    tabs.forEach(([id, ko], i) => {
      const x = 92 + i * (tw + 8), on = this.tab === id, love = id.startsWith('love:');
      (this.tabPos ??= {})[id] = { x, w: tw };
      const g = this.add.graphics();
      g.fillStyle(on ? 0xf4f8f7 : love ? 0x8a3a5a : 0x2f4a48).fillRoundedRect(x, 80, tw, 48, { tl: 12, tr: 12, bl: 0, br: 0 });
      const tx = txt(this, x + tw / 2, 104, ko, tw < 180 ? 21 : 24, on ? (love ? '#e0507e' : C.houseCss) : '#ffffff').setOrigin(0.5);
      const parts = [g, tx];
      if (id === 'hire' && st < 2) { tx.setX(x + tw / 2 - 10); parts.push(this.add.image(x + tw - 40, 104, 'lock').setScale(0.28)); }
      if (id === 'hire' && st >= 2 && (!this.G.staff || st >= 3 && !this.G.pharmacist)) g.fillStyle(0xe0312b).fillCircle(x + tw - 14, 90, 7);
      const z = this.add.zone(x + tw / 2, 104, tw, 48).setInteractive({ useHandCursor: true });
      z.on('pointerdown', () => { this.tab = id; this.render(); });
      parts.push(z);
      this.tabBar.add(parts);
    });
    this.body.removeAll(true);
    if (this.tab.startsWith('love:') && !met.some(x => 'love:' + x.id === this.tab)) this.tab = 'order';
    if (this.tab.startsWith('love:')) return this.renderLove(met.find(x => 'love:' + x.id === this.tab));
    ({ order: () => this.renderOrder(), shop: () => this.renderShop(), hire: () => this.renderHire(), layout: () => this.renderLayout(), market: () => this.renderMarket() })[this.tab]();
  }

  // 이 약국에서 만난 히로인 (손님 먼저)
  met() { return present(this.G).filter(x => x.h.met);
  }

  /* ---------- 발주 ---------- */
  renderOrder() {
    const G = this.G, S = this.body;
    const sw = Math.min(130, Math.floor(1100 / this.subs.length) - 8);
    this.subs.forEach((s, i) => {
      const x = 92 + i * (sw + 8), w = sw, on = s.id === this.sub;
      const low = s.items.some(it => (G.stock[s.kind][it.id] || 0) + (G.pending?.[s.kind]?.[it.id] || 0) < B.stock.min[s.kind]);
      const sale = s.items.some(it => discountOf(s.kind, it.id, G.sale, G.deal) > 0);
      const g = this.add.graphics();
      g.fillStyle(on ? s.color : 0xe2ebe8).fillRoundedRect(x, 140, w, 40, 10);
      if (low) g.fillStyle(0xe0312b).fillCircle(x + w - 8, 144, 7);
      const parts = [g, txt(this, x + w / 2, 160, s.ko, s.ko.length > 5 || w < 120 ? 15 : 18, on ? '#ffffff' : C.ink).setOrigin(0.5)];
      if (sale) { g.fillStyle(0xffd27a).fillRoundedRect(x + 2, 128, 34, 18, 6); parts.push(txt(this, x + 19, 137, '%', 14, '#b5532a').setOrigin(0.5)); }
      const z = this.add.zone(x + w / 2, 160, w, 40).setInteractive({ useHandCursor: true });
      z.on('pointerdown', () => { this.sub = s.id; this.render(); });
      parts.push(z);
      S.add(parts);
    });
    const s = this.subs.find(x => x.id === this.sub), k = s.kind, u = this.unit[k], step = B.stock.unit[k];
    const COL = { name: 175, stock: 545, used: 625, tom: 720, cost: 828, minus: 940, qty: 1006, plus: 1072 };
    [[t('colItem'), 120, 0], [t('colStock'), COL.stock, 0.5], [t('colUsedShort'), COL.used, 0.5], [t('colTomorrow'), COL.tom, 0.5], [t('colCost'), COL.cost, 0.5], [t('colQty'), COL.qty, 0.5]]
      .forEach(([h, x, o]) => S.add(txt(this, x, 208, h, 18, C.mute).setOrigin(o, 0.5)));
    const rh = s.items.length > 6 ? Math.floor(300 / (s.items.length - 1)) : 52, bh = Math.min(38, rh - 6);
    s.items.forEach((it, i) => {
      const y = (s.items.length > 6 ? 244 : 254) + i * rh;
      const g = this.add.graphics(); g.fillStyle(i % 2 ? 0xf4f8f7 : 0xffffff).fillRoundedRect(96, y - rh / 2 + 2, 1088, rh - 4, 8);
      const n = G.stock[k][it.id] || 0, pend = G.pending?.[k]?.[it.id] || 0, used = G.used?.[k]?.[it.id] || 0, q = this.cart[k][it.id] || 0;
      const tom = n + pend + q, low = n + pend < B.stock.min[k];
      const disc = discountOf(k, it.id, G.sale, G.deal);
      const name = txt(this, COL.name, y, it.ko, 21, C.ink).setOrigin(0, 0.5);
      const parts = [g, this.add.image(140, y, TEX[k] + it.id).setScale(Math.min(k === 'syrup' ? 0.5 : 0.62, (rh - 3) / (k === 'syrup' ? 72 : 52))), name];
      let bx = COL.name + name.width + 10;
      const tag = (label, fill) => { const tg = this.add.graphics(); const tt = txt(this, bx + 8, y, label, 15, '#ffffff').setOrigin(0, 0.5); tg.fillStyle(fill).fillRoundedRect(bx, y - 12, tt.width + 16, 24, 7); parts.push(tg, tt); bx += tt.width + 22; };
      if (disc) tag(t('saleTag', { p: disc }), 0xe0312b);
      if (k === 'otc' && this.boost.has(it.id)) tag(t('boostTag'), 0x2f6fb8);
      for (const x of this.met()) if (k === 'otc' && x.def.role === 'customer' && wantsOf(x.def, x.h).includes(it.id)) tag(t('wantTag', { name: x.def.ko }), 0xe0507e);
      const price = priceOf(k, it.id, B, G.sale, G.deal) * step;
      parts.push(
        txt(this, COL.stock, y, n + u, 21, low ? '#e0312b' : C.ink).setOrigin(0.5),
        txt(this, COL.used, y, used + u, 19, C.mute).setOrigin(0.5),
        txt(this, COL.tom, y, tom > n ? '→ ' + tom + u : tom + u, 21, tom > n ? '#0f7a5a' : C.mute).setOrigin(0.5),
        txt(this, COL.cost, y, won(price) + (step > 1 ? '/' + step + u : ''), 17, disc ? '#e0312b' : C.mute).setOrigin(0.5),
        button(this, COL.minus, y, 44, bh, '−', () => this.addCart(k, it.id, -step), { fill: 0xdfe8e6, color: C.ink, size: 24 }),
        txt(this, COL.qty, y, q + u, 22, q ? '#0f7a5a' : C.mute).setOrigin(0.5),
        button(this, COL.plus, y, 44, bh, '+', () => this.addCart(k, it.id, step), { fill: 0x2f8f88, size: 24 }),
      );
      S.add(parts);
    });
    const { total, saved } = cartCost(this.cart, B, G.sale, G.deal), pend = G.pending ? bagCount(G.pending) : 0;
    const tt = txt(this, 110, 584, t('orderTotal', { won: won(total) }), 26, total > G.money ? '#e0312b' : C.ink).setOrigin(0, 0.5);
    S.add(tt);
    if (saved) S.add(txt(this, 120 + tt.width, 586, t('orderSaved', { won: won(saved) }), 18, '#e0312b').setOrigin(0, 0.5));
    const sub = [];
    if (pend) sub.push(t('orderPending', { n: pend }));
    if (G.deal?.pct) sub.push(t('dealLine', { group: this.groupKo(G.deal.group), p: G.deal.pct }));
    if (sub.length) S.add(txt(this, 110, 619, sub.join('  ·  '), 17, '#0f7a5a').setOrigin(0, 0.5));
    S.add(button(this, 800, 598, 240, 52, t('orderFill'), () => this.fill(), { fill: 0x2f8f88, size: 22 }));
    S.add(button(this, 1062, 598, 220, 52, t('orderGo'), () => this.askOrder(), { fill: C.red, size: 22 }));
  }

  groupKo(gid) {
    return CORNERS.find(c => c.id === gid)?.ko || { pill: t('subPill'), syrup: t('subSyrup'), ext: t('subExt') }[gid] || gid;
  }

  itemKo(k, id) { return ({ otc: OTC, pill: PILLS, syrup: SYRUPS, ext: EXTS })[k].find(x => x.id === id).ko; }

  // 주문 확인: 제품별 내일 아침 재고 (지금 → 내일)
  askOrder() {
    const G = this.G, n = bagCount(this.cart);
    if (!n) return this.toast(t('orderEmpty'));
    const { total, saved } = cartCost(this.cart, B, G.sale, G.deal);
    if (total > G.money) return this.toast(t('noMoney'));
    const lines = [];
    for (const k in this.cart) for (const id in this.cart[k]) {
      const now = G.stock[k][id] || 0, pend = G.pending?.[k]?.[id] || 0, q = this.cart[k][id];
      lines.push(this.itemKo(k, id) + '  ' + (now + pend) + ' → ' + (now + pend + q) + this.unit[k]);
    }
    const c = this.add.container(0, 0).setDepth(200);
    const dim = this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.55).setInteractive();
    // 창 높이는 줄 수에 맞춤 (최대 14줄, 두 열)
    const show = lines.slice(0, 14), rows = Math.ceil(show.length / 2) + (lines.length > 14 ? 1 : 0);
    const bh = 250 + rows * 40, top = Math.round(H / 2 - bh / 2);
    const g = this.add.graphics(); g.fillStyle(0xffffff).fillRoundedRect(W / 2 - 420, top, 840, bh, 18);
    c.add([dim, g, txt(this, W / 2, top + 42, t('orderAsk'), 30, C.houseCss).setOrigin(0.5), txt(this, W / 2, top + 80, t('orderAskSub'), 18, C.mute).setOrigin(0.5)]);
    show.forEach((l, i) => c.add(txt(this, W / 2 - 380 + (i % 2) * 400, top + 112 + Math.floor(i / 2) * 40, '· ' + l, 20, C.ink, { fixedWidth: 380 })));
    if (lines.length > 14) c.add(txt(this, W / 2, top + 112 + 7 * 40 + 10, t('orderMore', { n: lines.length - 14 }), 18, C.mute).setOrigin(0.5));
    c.add(txt(this, W / 2, top + bh - 100, t('orderTotal', { won: won(total) }) + (saved ? '  ' + t('orderSaved', { won: won(saved) }) : ''), 24, C.ink).setOrigin(0.5));
    c.add(button(this, W / 2 - 120, top + bh - 46, 210, 54, t('orderConfirm'), () => { c.destroy(); this.order(); }, { fill: C.red, size: 22 }));
    c.add(button(this, W / 2 + 120, top + bh - 46, 210, 54, t('cancel'), () => c.destroy(), { fill: 0x5b726f, size: 22 }));
    this.askBox = c;
  }

  addCart(k, id, d) {
    this.cart[k][id] = Math.max(0, (this.cart[k][id] || 0) + d);
    if (!this.cart[k][id]) delete this.cart[k][id];
    this.render();
  }

  // 지금 재고 + 도착 예정분을 기준으로 부족한 것 담기
  fill() {
    const have = JSON.parse(JSON.stringify(this.G.stock));
    if (this.G.pending) apply(have, this.G.pending, 1);
    apply(have, this.cart, 1);
    const s = suggest(have, this.G.used, B);
    const n = bagCount(s);
    if (!n) { this.toast(t('orderNone')); return this.tour?.did('fill', 0); }
    apply(this.cart, s, 1);
    this.render();
    this.toast(t('orderFilled', { n }));
    this.tour?.did('fill', n);
  }

  order() {
    const n = bagCount(this.cart), cost = cartCost(this.cart, B, this.G.sale, this.G.deal).total;
    if (!n) return this.toast(t('orderEmpty'));
    if (cost > this.G.money) return this.toast(t('noMoney'));
    this.G.money -= cost;
    this.G.pending = this.G.pending || emptyBag();
    apply(this.G.pending, this.cart, 1);
    this.cart = emptyBag();
    window.ptSave?.();
    this.render();
    this.toast(t('orderDone', { n: bagCount(this.G.pending) }));
    sfx('cash');
    this.tour?.did('order');
  }

  /* ---------- 상점 ---------- */
  renderShop() {
    const G = this.G, S = this.body, own = G.owned = G.owned || {};
    const top = 148;
    SHOP.forEach((it, i) => {
      const step = 1088 / SHOP.length, x = 96 + i * step, w = step - 14, cx = x + w / 2;
      const atcMax = stageOf(G.stage || 1).atcMax;
      // 단계가 있는 물건(조제 길잡이): 다음에 살 단계의 값과 설명을 보여 준다
      const lv = it.levels ? own[it.id] || 0 : 0, nx = it.levels && it.levels[Math.min(lv, it.levels.length - 1)];
      const have = it.id === 'atc' ? (own.atc || 0) >= atcMax : it.levels ? lv >= it.levels.length : !!own[it.id];
      const price = nx ? nx.price : it.price;
      const g = this.add.graphics();
      g.fillStyle(0xffffff).fillRoundedRect(x, top, w, 628 - top, 16).lineStyle(2, have ? 0x3fbf7f : 0xd0dcd9).strokeRoundedRect(x, top, w, 628 - top, 16);
      g.fillStyle(0xeef6f3).fillRoundedRect(x + 20, top + 14, w - 40, 306 - top - 14, 12);
      S.add([g, this.add.image(cx, 236, 'shop_' + it.id), fitIn(txt(this, cx, 336, it.ko, 24, C.ink).setOrigin(0.5), w - 16, 34)]);
      S.add(fitIn(txt(this, cx, 366, (nx || it).desc, 18, C.mute, { align: 'center', wordWrap: { width: w - 22, useAdvancedWrap: true } }).setOrigin(0.5, 0), w - 16, 100));
      if (nx) S.add(txt(this, cx, 484, t('guideLv', { a: lv, b: it.levels.length }), 19, '#0f7a5a').setOrigin(0.5));
      if (it.id === 'atc') S.add(txt(this, cx, 484, t('atcCount', { a: own.atc || 0, b: atcMax }), 19, '#0f7a5a').setOrigin(0.5));
      if (!have) S.add(txt(this, cx, 528, won(price), 26, '#c4261f').setOrigin(0.5));
      const can = !have && G.money >= price;
      S.add(button(this, cx, 584, w - 36, 50, have ? t('bought') : nx && lv ? t('upgrade') : t('buy'), () => { if (!have) this.buy(it, price); },
        { fill: have ? 0x3fbf7f : can ? C.red : 0xb8c4c2, size: 22 }));
    });
  }

  buy(it, price) {
    const G = this.G;
    if (G.money < price) return this.toast(t('noMoney'));
    G.money -= price;
    let name = it.ko;
    if (it.id === 'atc') G.owned.atc = (G.owned.atc || 0) + 1;
    else if (it.levels) { G.owned[it.id] = (G.owned[it.id] || 0) + 1; name += ' Lv' + G.owned[it.id]; }
    else G.owned[it.id] = 1;
    window.ptSave?.();
    this.render();
    sfx('cash');
    this.toast(t('buyDone', { name }));
  }

  /* ---------- 채용 (1단계에선 잠김) ---------- */
  renderHire() {
    const S = this.body;
    if ((this.G.stage || 1) >= 3) return this.renderHire3();
    if ((this.G.stage || 1) >= 2) return this.G.staff ? this.renderStaff() : this.renderApplicant();
    S.add(this.add.image(W / 2, 260, 'lock').setScale(1.3));
    S.add(txt(this, W / 2, 360, t('hireLocked'), 28, C.ink).setOrigin(0.5));
    S.add(txt(this, W / 2, 402, t('hireSub', { pharmacy: LAYOUT.name }), 20, C.mute).setOrigin(0.5));
    [1, 3, 5].forEach((k, i) => S.add(this.add.image(W / 2 - 160 + i * 160, 600, 'cust' + k).setOrigin(0.5, 1).setTint(0x8a9a98).setAlpha(0.45)));
  }

  // 2단계: 지원자 카드 (이 약국의 직원 히로인 한 명)
  renderApplicant() {
    const G = this.G, S = this.body, id = applicantOf(G), def = HEROINES[id];
    const g = this.add.graphics();
    g.fillStyle(0x2f4a48).fillRoundedRect(PANEL.x, PANEL.y, PANEL.w, 58, { tl: 14, tr: 14, bl: 0, br: 0 });
    S.add([g, txt(this, 100, 157, t('hireTitle'), 30, '#ffffff').setOrigin(0, 0.5), txt(this, 300, 159, t('hireBoard'), 18, '#cfe0dc').setOrigin(0, 0.5)]);
    const cg = this.add.graphics();
    cg.fillStyle(0xffffff).fillRoundedRect(160, 206, 960, 400, 18).lineStyle(3, 0x8a5ac0).strokeRoundedRect(160, 206, 960, 400, 18);
    cg.fillStyle(0xf1eafb).fillRoundedRect(180, 226, 300, 360, 14);
    S.add([cg, this.add.image(330, 586, def.tex + '_s').setOrigin(0.5, 1).setScale(0.6)]);
    S.add(txt(this, 520, 250, t('hireApplicant'), 18, '#8a5ac0'));
    S.add(txt(this, 520, 282, def.ko, 40, C.ink));
    S.add(txt(this, 520, 336, def.job, 20, C.mute));
    S.add(txt(this, 520, 374, def.intro, 22, C.ink, { wordWrap: { width: 560 }, lineSpacing: 6 }));
    S.add(txt(this, 520, 452, t('hireWage', { won: won(STAFF.wage) }), 20, '#c4261f'));
    S.add(txt(this, 520, 484, t('hireSkills', { a: STAFF.skills.map(s => s.ko).join(' → ') }), 17, '#0f7a5a', { wordWrap: { width: 560 } }));
    S.add(button(this, 960, 560, 220, 56, t('hireGo'), () => this.doHire(id), { fill: 0x8a5ac0, size: 24 }));
  }

  doHire(id) {
    const G = this.G, h = G.love[id];
    hire(G, id);
    if (!HEROINES[id]) { window.ptSave?.(); sfx('cash'); this.render(); return this.toast(t('hireDone', { name: workerDef(id).ko })); }
    h.met = true; h.aff = Math.max(h.aff, STAFF_LOVE.met);
    markAlbum(id, 'met', G);
    window.ptSave?.();
    // 1화는 채용하는 순간 (면접 장면)
    const ep = HEROINES[id].eps[0];
    if (ep && !h.ep) return this.scene.start('Story', { script: ep.script, love: { id, ep: 1 }, then: 'Prep' });
    this.render();
    this.toast(t('hireDone', { name: HEROINES[id].ko }));
  }

  // 채용 후: 직원 카드 (숙련도와 할 수 있는 일)
  renderStaff() {
    const G = this.G, S = this.body, sf = G.staff, def = HEROINES[sf.id], sk = sf.skill, lv = levelOf(sk), nx = nextSkill(sk);
    const g = this.add.graphics();
    g.fillStyle(0xf1eafb).fillRoundedRect(92, 142, 360, 486, 14);
    S.add([g, this.add.image(272, 628, def.tex + '_s').setOrigin(0.5, 1).setScale(0.6)]);
    S.add(txt(this, 112, 168, def.ko, 34, '#8a5ac0').setOrigin(0, 0.5));
    S.add(txt(this, 112, 204, t('staffSince', { n: sf.hiredDay || sf.startDay }), 16, C.mute).setOrigin(0, 0.5));
    const bx = 500, bw = 640, by = 210;
    S.add(txt(this, bx, 168, t('staffSkill', { n: Math.floor(sk) }), 28, C.ink).setOrigin(0, 0.5));
    const bar = this.add.graphics();
    bar.fillStyle(0xe6ecea).fillRoundedRect(bx, by, bw, 22, 11).fillStyle(0xb08ee0).fillRoundedRect(bx, by, Math.max(12, bw * sk / 100), 22, 11);
    S.add(bar);
    STAFF.skills.forEach(s => { if (!s.at) return; const x = bx + bw * s.at / 100; bar.fillStyle(sk >= s.at ? 0x8a5ac0 : 0x5b726f).fillRect(x - 1.5, by - 5, 3, 32); S.add(txt(this, x, by + 42, String(s.at), 15, sk >= s.at ? '#8a5ac0' : C.mute).setOrigin(0.5)); });
    STAFF.skills.forEach((s, i) => {
      const y = 300 + i * 66, on = i < lv;
      const rg = this.add.graphics(); rg.fillStyle(on ? 0xffffff : 0xeef3f2).fillRoundedRect(bx, y - 26, bw, 54, 10).lineStyle(2, on ? 0xb08ee0 : 0xd0dcd9).strokeRoundedRect(bx, y - 26, bw, 54, 10);
      S.add([rg, txt(this, bx + 24, y, (on ? '✔ ' : '○ ') + s.ko, 22, on ? C.ink : C.mute).setOrigin(0, 0.5), txt(this, bx + bw - 20, y, s.id === 'atc' && on && !G.owned.atc ? t('staffNeedAtc') : t('staffAt', { n: s.at }), 17, on ? '#8a5ac0' : C.mute).setOrigin(1, 0.5)]);
    });
    S.add(txt(this, bx, 512, nx ? t('staffNext', { name: nx.ko, n: Math.ceil(nx.at - sk) }) : t('staffMax'), 20, '#0f7a5a'));
    S.add(txt(this, bx, 548, t('staffHow', { task: STAFF.perTask, day: STAFF.perDay }), 17, C.mute, { wordWrap: { width: bw } }));
    S.add(txt(this, bx, 590, t('hireWage', { won: won(STAFF.wage) }), 18, '#c4261f'));
  }

  // 3단계: 왼쪽은 직원(지원자 2명 중 고르기), 오른쪽은 고용 약사
  renderHire3() {
    const G = this.G, S = this.body;
    const head = (x, w, label, col) => { const g = this.add.graphics(); g.fillStyle(col).fillRoundedRect(x, 140, w, 40, 10); S.add([g, txt(this, x + 16, 160, label, 20, '#ffffff').setOrigin(0, 0.5)]); };
    head(92, 540, t(G.staff ? 'hire3Staff' : 'hire3Pick'), 0x2f8f88);
    if (G.staff) this.skillCard(92, 540, workerDef(G.staff.id), G.staff, STAFF, 0x2f8f88, wageOf(G.staff.id), learnOf(G.staff.id));
    else APPLICANTS3.forEach((id, i) => {
      const def = WORKERS[id], x = 92, y = 190 + i * 222, w = 540, h = 212;
      const g = this.add.graphics(); g.fillStyle(0xffffff).fillRoundedRect(x, y, w, h, 14).lineStyle(2, 0x2f8f88).strokeRoundedRect(x, y, w, h, 14);
      g.fillStyle(0xe4f4ee).fillRoundedRect(x + 12, y + 12, 134, h - 24, 10);
      S.add([g, this.add.image(x + 79, y + h - 12, def.tex + '_s').setOrigin(0.5, 1).setScale(0.36)]);
      S.add(txt(this, x + 162, y + 16, def.ko, 28, C.ink));
      S.add(txt(this, x + 262, y + 26, def.job, 16, C.mute));
      S.add(txt(this, x + 162, y + 56, def.intro, 17, C.ink, { wordWrap: { width: 364 }, lineSpacing: 4 }));
      S.add(txt(this, x + 162, y + 112, t('workerSkill', { n: def.skill }) + (def.learn > 1 ? ' · ' + t('workerFast') : ''), 17, '#0f7a5a'));
      S.add(txt(this, x + 162, y + 138, t('hireWage', { won: won(def.wage) }), 17, '#c4261f'));
      S.add(button(this, x + w - 88, y + h - 32, 150, 42, t('hireGo'), () => this.doHire(id), { fill: 0x2f8f88, size: 20 }));
    });
    const px = 648, pw = 540, def = HEROINES[pharmIdOf(this.G)];
    head(px, pw, t(G.pharmacist ? 'hire3Pharm' : 'hire3PharmAd'), 0x3a5a9a);
    if (G.pharmacist) return this.skillCard(px, pw, def, G.pharmacist, PHARM, 0x3a5a9a, PHARM.wage, 1);
    const g = this.add.graphics(); g.fillStyle(0xffffff).fillRoundedRect(px, 190, pw, 434, 14).lineStyle(2, 0x3a5a9a).strokeRoundedRect(px, 190, pw, 434, 14);
    g.fillStyle(0xe8eef8).fillRoundedRect(px + 14, 204, 200, 406, 10);
    S.add([g, this.add.image(px + 114, 610, def.tex + '_n').setOrigin(0.5, 1).setScale(0.54)]);
    S.add(txt(this, px + 232, 212, def.ko, 36, C.ink));
    S.add(txt(this, px + 232, 260, def.job, 16, C.mute, { wordWrap: { width: 292 } }));
    S.add(txt(this, px + 232, 300, def.intro, 18, C.ink, { wordWrap: { width: 292 }, lineSpacing: 5 }));
    S.add(txt(this, px + 232, 386, t('pharmDoes'), 16, '#3a5a9a', { wordWrap: { width: 292 }, lineSpacing: 4 }));
    S.add(txt(this, px + 232, 516, t('hireWage', { won: won(PHARM.wage) }), 18, '#c4261f'));
    S.add(button(this, px + 400, 580, 220, 50, t('pharmHire'), () => this.doHirePharm(), { fill: 0x3a5a9a, size: 22 }));
  }

  // 직원·약사 숙련도 카드
  skillCard(x, w, def, who, T, col, wage, learn) {
    const S = this.body, sk = who.skill, lv = levelOf(sk, T), nx = nextSkill(sk, T), css = '#' + col.toString(16).padStart(6, '0');
    const g = this.add.graphics(); g.fillStyle(0xffffff).fillRoundedRect(x, 190, w, 434, 14);
    g.fillStyle(0xe8eef4).fillRoundedRect(x + 14, 204, 130, 150, 10);
    S.add([g, this.add.image(x + 79, 354, def.tex + '_s').setOrigin(0.5, 1).setScale(0.3)]);
    S.add(txt(this, x + 160, 212, def.ko, 32, css));
    S.add(txt(this, x + 160, 254, t('staffSince', { n: who.hiredDay || who.startDay }) + ' · ' + t('hireWage', { won: won(wage) }), 15, C.mute));
    S.add(txt(this, x + 160, 284, t('staffSkill', { n: Math.floor(sk) }), 24, C.ink));
    const bx = x + 160, bw = w - 180, by = 320;
    g.fillStyle(0xe6ecea).fillRoundedRect(bx, by, bw, 18, 9).fillStyle(col).fillRoundedRect(bx, by, Math.max(10, bw * sk / 100), 18, 9);
    T.skills.forEach(s => { if (s.at) g.fillStyle(0x1d2b2a).fillRect(bx + bw * s.at / 100 - 1, by - 4, 2, 26); });
    T.skills.forEach((s, i) => {
      const y = 396 + i * 54, on = i < lv;
      g.fillStyle(on ? 0xf4f8fb : 0xeef3f2).fillRoundedRect(x + 14, y - 22, w - 28, 46, 9).lineStyle(2, on ? col : 0xd0dcd9).strokeRoundedRect(x + 14, y - 22, w - 28, 46, 9);
      S.add(txt(this, x + 32, y, (on ? '✔ ' : '○ ') + s.ko, 19, on ? C.ink : C.mute).setOrigin(0, 0.5));
      S.add(txt(this, x + w - 28, y, s.id === 'atc' && on && !this.G.owned.atc ? t('staffNeedAtc') : t('staffAt', { n: s.at }), 15, on ? css : C.mute).setOrigin(1, 0.5));
    });
    S.add(txt(this, x + 18, 538, nx ? t('staffNext', { name: nx.ko, n: Math.ceil(nx.at - sk) }) : t('staffMax'), 17, '#0f7a5a'));
    S.add(txt(this, x + 18, 566, t('staffHow', { task: Math.round(T.perTask * learn * 100) / 100, day: T.perDay * learn }), 15, C.mute, { wordWrap: { width: w - 36 } }));
  }

  doHirePharm() {
    const G = this.G, id = pharmIdOf(G), h = G.love[id];
    hirePharm(G);
    h.met = true; h.aff = Math.max(h.aff, STAFF_LOVE.met);
    markAlbum(id, 'met', G);
    window.ptSave?.();
    if (!h.ep) return this.scene.start('Story', { script: HEROINES[id].eps[0].script, love: { id, ep: 1 }, then: 'Prep' });
    this.render();
    this.toast(t('hireDone', { name: HEROINES[id].ko }));
  }

  /* ---------- 배치 (3단계부터): 같은 종류끼리 두 개를 골라 자리를 맞바꿈 ---------- */
  renderLayout() {
    const G = this.G, S = this.body, l = cleanLayout(G.layout), L = layout3(G.layout);
    const X = x => 92 + x * 0.856, Y = y => 222 + (y - 216) * 0.84;
    S.add(txt(this, 100, 160, t('layoutTitle'), 28, C.ink).setOrigin(0, 0.5));
    S.add(txt(this, 100, 194, t('layoutSub'), 17, C.mute).setOrigin(0, 0.5));
    const g = this.add.graphics(); S.add(g);
    g.fillStyle(0xf1e6d3).fillRoundedRect(X(0), Y(216), 340, 408, 10).fillStyle(0xdde9ea).fillRoundedRect(X(398), Y(216), X(1280) - X(398), 408, 10);
    for (const s of L.spots) g.fillStyle(0x8fb4d0).fillRoundedRect(X(s.x) - 18, Y(s.y) - 22, 36, 24, 6);
    for (const o of ISLANDS) g.fillStyle(0xcdb894).fillRoundedRect(X(o.x - o.w / 2), Y(o.y - o.h / 2), o.w * 0.856, o.h * 0.84, 8);
    g.fillStyle(C.wood).fillRoundedRect(X(COUNTER.bx - COUNTER.w / 2), Y(COUNTER.by - COUNTER.h / 2), COUNTER.w * 0.856, COUNTER.h * 0.84, 8);
    S.add(txt(this, X(COUNTER.bx), Y(COUNTER.by), t('counterSign'), 14, '#ffffff').setOrigin(0.5));
    S.add(txt(this, X(180), Y(300), t('layoutWait'), 16, '#7a6a4a').setOrigin(0.5));
    for (const kind of ['otc', 'disp']) l[kind].forEach((id, i) => {
      const s = L.stations.find(q => q.id === id), on = this.pick3?.id === id, can = this.pick3 && this.pick3.kind === kind && !on;
      const x = X(s.bx), y = Y(s.by), w = s.w * 0.856 - 4, h = s.h * 0.84, cn = CORNERS.find(c => c.id === s.corner);
      const cg = this.add.graphics();
      cg.fillStyle(on ? 0xffe9a8 : 0xffffff).fillRoundedRect(x - w / 2, y - h / 2, w, h, 8).lineStyle(on ? 4 : 2, on ? 0xe0902a : can ? 0x3fbf7f : 0xb8c8c6).strokeRoundedRect(x - w / 2, y - h / 2, w, h, 8);
      cg.fillStyle(cn ? cn.color : 0x2f8f88).fillRoundedRect(x - w / 2 + 6, y - h / 2 + 6, w - 12, 8, 4);
      const ko = stationKo(id, CORNERS), z = this.add.zone(x, y, w, h).setInteractive({ useHandCursor: true });
      z.on('pointerdown', () => this.pickSlot(kind, id));
      S.add([cg, txt(this, x, y + 6, ko, ko.length > 5 ? 14 : 18, C.ink).setOrigin(0.5), z]);
    });
    S.add(button(this, 1084, 168, 190, 44, t('layoutReset'), () => { G.layout = null; this.pick3 = null; window.ptSave?.(); this.render(); this.toast(t('layoutResetDone')); }, { fill: 0x5b726f, size: 18 }));
  }

  pickSlot(kind, id) {
    const p = this.pick3;
    if (!p || p.kind !== kind) { this.pick3 = { kind, id }; sfx('click'); if (p) this.toast(t('layoutKind')); return this.render(); }
    this.pick3 = null;
    if (p.id !== id) {
      const l = cleanLayout(this.G.layout), a = l[kind].indexOf(p.id), b = l[kind].indexOf(id);
      [l[kind][a], l[kind][b]] = [l[kind][b], l[kind][a]];
      this.G.layout = l; window.ptSave?.(); sfx('cash');
      this.toast(t('layoutDone', { a: stationKo(p.id, CORNERS), b: stationKo(id, CORNERS) }));
    }
    this.render();
  }

  /* ---------- 약국마켓 ---------- */
  renderMarket() {
    const G = this.G, S = this.body;
    const g = this.add.graphics();
    g.fillStyle(0x2f6fb8).fillRoundedRect(PANEL.x, PANEL.y, PANEL.w, 58, { tl: 14, tr: 14, bl: 0, br: 0 });
    const mt = txt(this, 100, 157, t('marketTitle'), 30, '#ffffff').setOrigin(0, 0.5);
    S.add([g, mt, txt(this, Math.max(270, 100 + mt.width + 18), 159, t('marketSub'), 18, '#d8e8f8').setOrigin(0, 0.5)]);
    LISTINGS.forEach((l, i) => {
      const x = 100 + (i % 2) * 548, y = 200 + Math.floor(i / 2) * 218, w = 532, h = 206;
      const st = G.stage || 1, locked = l.stage > st + 1, past = l.stage <= st && G.branch !== l.id;
      const mine = G.branch === l.id || G.moving === l.id;
      const c = this.add.container(0, 0);
      const cg = this.add.graphics();
      cg.fillStyle(0xffffff).fillRoundedRect(x, y, w, h, 14).lineStyle(2, mine ? 0x3fbf7f : 0xd0dcd9).strokeRoundedRect(x, y, w, h, 14);
      cg.fillStyle(l.color).fillRoundedRect(x + 16, y + 16, 64, 26, 8);
      const bgk = { s2a: 'bg_station', s2b: 'bg_apt', s3: 'bg_medical', s4: 'bg_univ' }[l.id], photo = bgk && this.textures.exists(bgk)
        ? this.add.image(x + 106, y + 129, bgk).setCrop(160, 40, 960, 540).setScale(0.1875)
        : this.add.image(x + 106, y + 120, 'bld').setScale(0.6).setTint(l.color);
      c.add([cg, photo,
        txt(this, x + 48, y + 29, t('stageTag', { n: l.stage }), 16, '#ffffff').setOrigin(0.5),
        fitIn(txt(this, x + 210, y + 22, l.ko, 24, C.ink), 270, 40),
        fitIn(txt(this, x + 210, y + 58, l.area, 17, C.mute), 306, 24),
        txt(this, x + 210, y + 84, l.feat, 15, locked ? C.mute : '#0f7a5a', { wordWrap: { width: 306 } }),
        txt(this, x + 210, y + 124, won(l.price), 24, '#c4261f')]);
      if (locked) { c.setAlpha(0.5); c.add(this.add.image(x + w - 40, y + 40, 'lock').setScale(0.4)); }
      S.add(c);
      let label, fill, cb = null;
      if (locked) { label = t('marketLocked'); fill = 0xb8c4c2; }
      else if (mine) { label = t('marketDone'); fill = 0x3fbf7f; }
      else if (past || G.moving) { label = past ? t('marketPast') : '—'; fill = 0xb8c4c2; }
      else if (G.money >= l.price) { label = t('marketMove'); fill = C.red; cb = () => this.askMove(l); }
      else { label = t('marketNeed', { won: Math.round(l.price - G.money).toLocaleString('ko-KR') }); fill = 0xb8c4c2; }
      const b = button(this, x + w - 120, y + h - 30, 210, 44, label, () => cb && cb(), { fill, size: 19 });
      if (locked) b.setAlpha(0.6);
      S.add(b);
    });
  }

  askMove(l, warned = false) {
    if (!warned && unfinished(this.G).length) return this.warnMove(l);
    const c = this.add.container(0, 0).setDepth(200);
    const dim = this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.55).setInteractive();
    const g = this.add.graphics(); g.fillStyle(0xffffff).fillRoundedRect(W / 2 - 320, 230, 640, 250, 18);
    c.add([dim, g, txt(this, W / 2, 310, t('marketAsk', { name: l.ko, won: won(l.price) }), 25, C.ink, { align: 'center', lineSpacing: 8 }).setOrigin(0.5)]);
    c.add(button(this, W / 2 - 120, 420, 200, 56, t('marketYes'), () => this.move(l), { fill: C.red, size: 22 }));
    c.add(button(this, W / 2 + 120, 420, 200, 56, t('cancel'), () => c.destroy(), { fill: 0x5b726f, size: 22 }));
  }

  // 히로인 이야기를 끝까지 안 봤을 때 경고
  warnMove(l) {
    const left = unfinished(this.G), name = left.map(x => x.def.ko).join(', ');
    const c = this.add.container(0, 0).setDepth(210);
    const dim = this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.6).setInteractive();
    const g = this.add.graphics(); g.fillStyle(0xffffff).fillRoundedRect(W / 2 - 380, 170, 760, 380, 18).lineStyle(4, 0xff5c8a).strokeRoundedRect(W / 2 - 380, 170, 760, 380, 18);
    c.add([dim, g]);
    left.forEach((x, i) => c.add(this.add.image(W / 2 - 300 + i * 70, 540, x.def.tex + '_n').setOrigin(0.5, 1).setScale(left.length > 1 ? 0.36 : 0.42).setTint(0xb8b8c8)));
    c.add(txt(this, W / 2 + 70, 330, t('moveWarn', { name }), 24, C.ink, { align: 'center', lineSpacing: 10, wordWrap: { width: 560 } }).setOrigin(0.5));
    c.add(button(this, W / 2 - 40, 480, 230, 56, t('moveWarnYes'), () => { c.destroy(); this.askMove(l, true); }, { fill: 0x5b726f, size: 21 }));
    c.add(button(this, W / 2 + 220, 480, 230, 56, t('moveWarnNo'), () => c.destroy(), { fill: 0xe0507e, size: 21 }));
    this.warnBox = c;
  }

  move(l) {
    const G = this.G;
    if (G.money < l.price || G.moving) return;
    // 약국을 옮기면 이 약국의 히로인은 더 이상 못 만남. 루트를 끝냈으면 이별 장면부터
    const next = moveStory(G, signListing(G, l));
    window.ptSave?.();
    this.cameras.main.fadeOut(400, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Story', next));
  }

  /* ---------- 히로인: 상태와 선물 ---------- */
  renderLove(x) {
    this.love = x;
    const G = this.G, S = this.body, { def, h } = x, staff = def.role !== 'customer', pharm = def.role === 'pharm';
    const g = this.add.graphics();
    g.fillStyle(0xfbe3ea).fillRoundedRect(92, 142, 440, 486, 14);
    S.add([g, this.add.image(196, 628, def.tex + (h.done ? '_b' : '_s')).setOrigin(0.5, 1).setScale(0.6)]);
    S.add(txt(this, 112, 168, def.ko, 34, '#e0507e').setOrigin(0, 0.5));
    S.add(txt(this, 112, 204, def.job, 16, C.mute).setOrigin(0, 0.5));
    // 호감도 막대와 에피소드 눈금
    const bx = 112, bw = 400, by = 252;
    S.add(txt(this, bx, by - 18, t('loveAff', { n: h.aff }), 21, C.ink).setOrigin(0, 0.5));
    const bar = this.add.graphics();
    bar.fillStyle(0xffffff).fillRoundedRect(bx, by, bw, 18, 9).fillStyle(0xff5c8a).fillRoundedRect(bx, by, Math.max(10, bw * h.aff / 100), 18, 9);
    S.add(bar);
    def.eps.forEach((e, k) => {
      if (!e.need) return;
      const x = bx + bw * e.need / 100;
      bar.fillStyle(h.ep > k ? 0xe0507e : 0x5b726f).fillRect(x - 1.5, by - 4, 3, 26);
      S.add(txt(this, x, by + 34, t('epShort', { n: k + 1 }), 14, h.ep > k ? '#e0507e' : C.mute).setOrigin(0.5));
    });
    const nx = nextNeed(def, h);
    const line = h.done ? t('loveDone') : nx === null ? t('loveDraft') : h.aff >= nx ? t('loveReady') : t('loveNext', { n: nx - h.aff });
    S.add(txt(this, bx, by + 68, line, 18, h.done ? '#e0507e' : '#0f7a5a', { wordWrap: { width: 400 } }).setOrigin(0, 0.5));
    // 찾는 것, 들고 있는 선물
    const wx = 306;
    if (staff) S.add(txt(this, wx, 372, t(pharm ? 'lovePharmHow' : 'loveStaffHow', { day: STAFF_LOVE.day, item: STAFF_LOVE.item, max: STAFF_LOVE.itemMax * STAFF_LOVE.item, hi: STAFF_LOVE.highFive }), 16, C.ink, { wordWrap: { width: 216 }, lineSpacing: 6 }));
    else S.add(txt(this, wx, 372, t('loveWants'), 17, C.mute));
    if (!staff) wantsOf(def, h).forEach((id, i) => {
      const it = OTC.find(p => p.id === id), n = (G.stock.otc[id] || 0) + (G.pending?.otc?.[id] || 0);
      S.add(this.add.image(wx + 16, 418 + i * 46, 'otc_' + id).setScale(0.5));
      S.add(txt(this, wx + 40, 408 + i * 46, it.ko, 17, C.ink));
      S.add(txt(this, wx + 40, 428 + i * 46, n < B.stock.min.otc ? t('loveLow') : t('loveStock', { n }), 14, n < B.stock.min.otc ? '#e0312b' : C.mute));
    });
    S.add(txt(this, wx, 530, t('giftHold'), 17, C.mute));
    S.add(txt(this, wx, 556, h.gift ? h.gift.ko + ' ' + t('giftAff', { n: h.gift.aff }) : t('giftNone'), 19, h.gift ? '#e0507e' : C.mute));
    // 선물 가게
    S.add(txt(this, 560, 166, t('giftTitle'), 30, '#e0507e').setOrigin(0, 0.5));
    S.add(txt(this, 560, 200, t(staff ? 'giftSubStaff' : 'giftSub', { name: def.ko }), 16, C.mute, { wordWrap: { width: 620 } }).setOrigin(0, 0.5));
    GIFTS.forEach((gf, i) => {
      const x = 560 + i * 212, w = 200, cx = x + w / 2, held = h.gift?.id === gf.id;
      const cg = this.add.graphics();
      cg.fillStyle(0xffffff).fillRoundedRect(x, 228, w, 400, 14).lineStyle(2, held ? 0xff5c8a : 0xd0dcd9).strokeRoundedRect(x, 228, w, 400, 14);
      cg.fillStyle(0xfbe3ea).fillRoundedRect(x + 16, 244, w - 32, 120, 10);
      S.add([cg, this.add.image(cx, 304, 'gift_' + gf.id).setScale(0.9), txt(this, cx, 392, gf.ko, 22, C.ink).setOrigin(0.5)]);
      S.add(txt(this, cx, 418, gf.desc, 15, C.mute, { align: 'center', wordWrap: { width: w - 24 } }).setOrigin(0.5, 0));
      // 취향을 알면 ♥(×2)·✕(×½) 표시와 실제 호감도
      const pk = prefKind(this.love.id, gf.id), known = (pk === 'like' && h.knowLike) || (pk === 'hate' && h.knowHate);
      if (known) {
        cg.fillStyle(pk === 'like' ? 0xe0507e : 0x7a8a88).fillRoundedRect(x + w - 74, 236, 66, 30, 15);
        S.add(txt(this, x + w - 41, 251, pk === 'like' ? t('prefLikeTag') : t('prefHateTag'), 15, '#ffffff').setOrigin(0.5));
      }
      S.add(txt(this, cx, 492, t('giftAff', { n: known ? Math.round(gf.aff * prefMul(this.love.id, gf.id)) : gf.aff }), 24, known && pk === 'hate' ? '#7a8a88' : '#e0507e').setOrigin(0.5));
      S.add(txt(this, cx, 530, won(gf.price), 22, '#c4261f').setOrigin(0.5));
      const can = !h.gift && G.money >= gf.price;
      S.add(button(this, cx, 584, 160, 46, held ? t('bought') : t('buy'), () => this.buyGift(gf), { fill: held ? 0x3fbf7f : can ? 0xe0507e : 0xb8c4c2, size: 20 }));
    });
  }

  buyGift(gf) {
    const G = this.G, { def, h } = this.love;
    if (h.gift) return this.toast(t('giftHave'));
    if (G.money < gf.price) return this.toast(t('noMoney'));
    G.money -= gf.price;
    h.gift = { id: gf.id, ko: gf.ko, aff: gf.aff };
    window.ptSave?.();
    this.render();
    this.toast(t('giftDone', { gift: gf.ko, name: def.ko }));
  }
}

// 개발용 치트 패널 (src/dev.js의 DEV.cheats가 false면 버튼 자체가 안 보임)
// vip: VIP 패스를 산 사람의 ♛ VIP 라운지 (같은 기능, 보라·금색 꾸밈)
Prep.prototype.devPanel = function (vip = this.devVip) {
  this.devBox?.destroy();
  this.devVip = vip;
  const G = this.G;
  const c = this.add.container(0, 0).setDepth(500);
  this.devBox = c;
  if (vip) {
    vipFrame(this, c, W / 2 - 300, 100, 600, 550, t('vipTitle'));
    c.add(txt(this, W / 2, 222, t('vipNote'), 16, '#d9c2f5').setOrigin(0.5));
  } else {
    const dim = this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.62).setInteractive();
    const g = this.add.graphics(); g.fillStyle(0xffffff).fillRoundedRect(W / 2 - 300, 110, 600, 520, 20).lineStyle(4, 0xc4261f).strokeRoundedRect(W / 2 - 300, 110, 600, 520, 20);
    c.add([dim, g, txt(this, W / 2, 152, t('devTitle'), 32, '#c4261f').setOrigin(0.5), txt(this, W / 2, 190, t('devNote'), 17, C.mute).setOrigin(0.5)]);
  }
  const done = msg => { window.ptSave?.(); this.render(); this.devPanel(); this.toast(msg); };
  const met = this.met();
  const btn = (y, label, cb, on = true) => c.add(vip ? goldCard(this, W / 2, 262 + (y - 250) * 60 / 66, 420, 50, label, cb, { on, size: 21 })
    : button(this, W / 2, y, 420, 52, label, on ? cb : () => {}, { fill: on ? 0x8a2a2a : 0xb8c4c2, size: 22 }));
  btn(250, t('devMoney'), () => { G.money += 1000000; sfx('coinBig'); done(t('devMoneyDone')); });
  btn(316, t('devLove') + (met.length ? '' : '  ' + t('devNoHero')), () => {
    met.forEach(x => { x.h.aff = clampAff(x.h.aff + 10); });
    sfx('heart');
    done(t('devLoveDone', { list: met.map(x => x.def.ko + ' ' + x.h.aff).join(' · ') }));
  }, met.length > 0);
  btn(382, t('devSkill') + (G.staff || G.pharmacist ? '' : '  ' + t('devNoStaff')), () => {
    const up = (who, T, ko) => {
      const lv0 = levelOf(who.skill, T); who.skill = clampSkill(who.skill + 20);
      const lv = levelOf(who.skill, T);
      return ko + ' ' + Math.floor(who.skill) + (lv > lv0 ? ' (' + t('skillNew') + ' ' + T.skills[lv - 1].ko + ')' : '');
    };
    const out = [];
    if (G.staff) out.push(up(G.staff, STAFF, workerDef(G.staff.id).ko));
    if (G.pharmacist) out.push(up(G.pharmacist, PHARM, HEROINES[G.pharmacist.id].ko));
    done(t('devSkillDone', { list: out.join(' · ') }));
  }, !!(G.staff || G.pharmacist));
  btn(448, t('devSkip'), () => {
    window.ptSave?.();
    this.cameras.main.fadeOut(300, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(playScene(G), { tutorial: false, skip: true }));
  });
  // 호감도가 다음 이야기 기준을 넘었으면 바로 보기
  const ep = dueEpisode(G);
  if (ep) btn(514, t('devStory', { name: HEROINES[ep.id].ko, n: ep.ep }), () => {
    window.ptSave?.();
    this.scene.start('Story', { script: ep.script, love: { id: ep.id, ep: ep.ep }, then: 'Prep' });
  });
  const small = (x, label, cb, fill) => vip ? goldCard(this, x, 590, 200, 46, label, cb, { size: 18 }) : button(this, x, 590, x === W / 2 ? 160 : 200, 46, label, cb, { fill, size: x === W / 2 ? 20 : 18 });
  if ((G.stage || 1) < 4) c.add(small(W / 2 + 190, t('devStage4'), () => {
    const l = LISTINGS.find(x => x.stage === 4);
    if (G.moving) return;
    G.stage = 3; G.branch = 's3'; G.pharmName = G.pharmName || '한마음약국'; G.money = Math.max(G.money, l.price + 3000000);
    c.destroy(); this.devBox = null; this.move(l);
  }, 0x8a2a2a));
  c.add(small(vip && (G.stage || 1) < 4 ? W / 2 - 40 : W / 2, t('devClose'), () => { c.destroy(); this.devBox = null; }, 0x5b726f));
};

// 도매상 박 과장 방문과 흥정 게임 (Prep에 붙임)
Prep.prototype.salesVisit = function () {
  const G = this.G, group = G.visit, gko = this.groupKo(group);
  const c = this.add.container(0, 0).setDepth(300);
  const dim = this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.6).setInteractive();
  const face = this.add.image(250, 640, 'sales_s').setOrigin(0.5, 1).setScale(0.95);
  const g = this.add.graphics(); g.fillStyle(0x0b2f30, 0.97).fillRoundedRect(430, 140, 800, 470, 18).lineStyle(3, 0x2f6fb8).strokeRoundedRect(430, 140, 800, 470, 18);
  const name = txt(this, 460, 164, t('sales'), 24, '#8fd0f0');
  const say = txt(this, 460, 204, t('salesHi', { group: gko }), 24, '#ffffff', { wordWrap: { width: 740 }, lineSpacing: 6 });
  c.add([dim, face, g, name, say]);
  const stage = this.add.container(0, 0); c.add(stage);
  const close = deal => {
    G.deal = deal; G.visit = null;
    window.ptSave?.();
    this.input.keyboard.off('keydown-SPACE', this.hgKey);
    c.destroy(); this.render();
  };
  const startBtns = [
    button(this, 700, 560, 220, 56, t('haggleGo'), () => { startBtns.forEach(b => b.destroy()); play(); }, { fill: C.red, size: 24 }),
    button(this, 960, 560, 220, 56, t('haggleSkip'), () => close(null), { fill: 0x5b726f, size: 22 }),
  ];
  c.add(startBtns);
  // 흥정: 눈금이 왕복, 3번 멈추기. 번마다 빨라짐
  const play = () => {
    let round = 0, pct = 0, pos = 0, dir = 1, moving = true;
    const BX = 480, BW = 700, BY = 400;
    const bar = this.add.graphics();
    bar.fillStyle(0xe0e6e4).fillRoundedRect(BX, BY - 22, BW, 44, 10);
    bar.fillStyle(0xf2c94c).fillRect(BX + BW * 0.33, BY - 22, BW * 0.34, 44);
    bar.fillStyle(0x3fbf7f).fillRect(BX + BW * 0.43, BY - 22, BW * 0.14, 44);
    const mk = this.add.graphics();
    const title = txt(this, 830, 300, '', 26, '#ffd27a').setOrigin(0.5);
    const hint = txt(this, 830, 456, t('haggleHint'), 17, '#bfe0da').setOrigin(0.5);
    const now = txt(this, 830, 340, '', 22, '#ffffff').setOrigin(0.5);
    stage.add([bar, mk, title, hint, now]);
    const speeds = [0.8, 1.15, 1.6];
    const draw = () => { mk.clear().fillStyle(0x10201f).fillRoundedRect(BX + BW * pos - 5, BY - 34, 10, 68, 4); };
    const label = () => { title.setText(t('haggleTitle', { a: Math.min(round + 1, HAGGLE.rounds), b: HAGGLE.rounds })); now.setText(t('haggleNow', { p: pct })); };
    const stop = () => {
      if (!moving) return;
      moving = false;
      const got = haggleScore(pos);
      sfx('stop');
      pct = Math.min(HAGGLE.max, pct + got);
      const f = txt(this, BX + BW * pos, BY - 60, got ? '+' + got + '%' : '0%', 30, got === HAGGLE.green ? '#7fe0a8' : got ? '#ffd27a' : '#ff8a80').setOrigin(0.5);
      stage.add(f);
      this.tweens.add({ targets: f, y: BY - 100, alpha: 0, duration: 900, onComplete: () => f.destroy() });
      round++; label();
      if (round >= HAGGLE.rounds) return this.time.delayedCall(700, finish);
      this.time.delayedCall(600, () => { moving = true; });
    };
    const stopBtn = button(this, 830, 530, 240, 64, t('haggleStop'), stop, { fill: C.red, size: 28 });
    stage.add(stopBtn);
    this.hgKey = () => stop();
    this.input.keyboard.on('keydown-SPACE', this.hgKey);
    this.hgTick = (time, dt) => {
      if (!moving || !stage.active) return;
      pos += dir * speeds[Math.min(round, speeds.length - 1)] * dt / 1000;
      if (pos >= 1) { pos = 1; dir = -1; } else if (pos <= 0) { pos = 0; dir = 1; }
      draw();
    };
    this.events.on('update', this.hgTick);
    const finish = () => {
      this.events.off('update', this.hgTick);
      stage.removeAll(true);
      say.setText(pct >= HAGGLE.max ? t('haggleMax', { group: gko, p: pct }) : pct > 0 ? t('haggleMid', { group: gko, p: pct }) : t('haggleZero'));
      face.setTexture(pct >= HAGGLE.max ? 'sales_x' : 'sales_s');
      stage.add(button(this, 830, 560, 220, 56, t('haggleOk'), () => close(pct ? { group, pct } : null), { fill: C.red, size: 24 }));
    };
    this.hgStop = stop; this.hgSet = v => { pos = v; };  // 자동 테스트용
    label(); draw();
  };
};

// 단계 클리어 화면 (1→2, 2→3단계)
export class Clear extends Phaser.Scene {
  constructor() { super('Clear'); }
  preload() { needArt(this, sceneKeys(this.registry.get('G'), 'Clear')); }   // 이 화면에 필요한 큰 그림만 기다린다
  create() {
    const G = this.registry.get('G');
    const l = listingOf(G.moving || G.cleared), st = G.stage || 1;
    bgm('title'); sfx('fanfare');
    this.add.image(W / 2, H / 2, listingOf(G.branch)?.bg || 'bg_bomnal');
    this.add.rectangle(W / 2, H / 2, W, H, 0x0b2f30, 0.55);
    const g = this.add.graphics();
    g.fillStyle(0xffffff).fillRoundedRect(W / 2 - 380, 110, 760, 500, 24);
    txt(this, W / 2, 180, t('clearTitle', { n: st }), 60, '#e0312b').setOrigin(0.5);
    txt(this, W / 2, 250, t('clearLine', { name: G.name, days: G.clearDays || G.day - 1, what: t('clearWhat' + st) }), 28, C.ink).setOrigin(0.5);
    [[t('clearPlace'), l ? l.ko : '-'], [t('clearRevenue'), won(G.totalRevenue || 0)]].forEach(([k, v], i) => {
      txt(this, W / 2 - 280, 320 + i * 50, k, 24, C.mute).setOrigin(0, 0.5);
      txt(this, W / 2 + 280, 320 + i * 50, v, 26, C.ink).setOrigin(1, 0.5);
    });
    txt(this, W / 2, 450, t(['', 'clearNext', 'clearNext3', 'clearNext4'][st]), 26, '#0f7a5a').setOrigin(0.5);
    button(this, W / 2, 540, 320, 64, t(['', 'clearGo', 'clearGo3', 'clearGo4'][st]), () => {
      enterStage(G); window.ptSave?.();
      if (G.stage === 4) {   // 따라온 직원이 있으면 이야기에 함께 나온다
        const f = G.s4.people[0];
        return this.scene.start('Story', { script: openScript(G), vars: { follower: !!f, who: f && PEOPLE[f.id].ko, p: f && PEOPLE[f.id].tex }, then: { scene: 'Plan4', data: { tab: 'hire' } } });
      }
      this.scene.start('Story', { script: openScript(G), then: { scene: 'Prep', data: { tab: 'hire' } } });   // 이야기 → 준비 모드 → 첫 영업
    }, { fill: C.red, size: 26 });
    // 꽃가루
    const cols = [0xe0312b, 0xffd27a, 0x3fbf7f, 0x6f9fe0, 0xf5b8c4];
    for (let i = 0; i < 60; i++) {
      const r = this.add.rectangle(Math.random() * W, -20 - Math.random() * 400, 10, 16, cols[i % cols.length]).setAngle(Math.random() * 180);
      this.tweens.add({ targets: r, y: H + 40, angle: r.angle + 360, duration: 3000 + Math.random() * 3000, repeat: -1, delay: Math.random() * 2000 });
    }
    this.cameras.main.fadeIn(400, 0, 0, 0);
  }
}
