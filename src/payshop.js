// 프리미엄 상점: 실제 돈으로 사는 상품(광고 제거 · VIP 패스)을 한 창에서 판다 (M28, 사장님 요청 2026-12-30)
//  - premiumPill: 타이틀 왼쪽 위의 큰 알약 버튼
//  - premiumChip: 준비 모드(1~4단계)·개인 시간 머리띠의 작은 버튼. VIP 패스를 사면 ♛ VIP 버튼으로 바뀐다
//  - openPayShop: 상점 창. 가격은 스토어가 알려 주는 글자를 쓴다(스토어 규칙). 웹에서는 구경만 된다
// 게임 돈을 쓰는 '상점' 탭과 헷갈리지 않게 이름은 '프리미엄', 색은 보라+금, 돈 동전(₩)을 붙인다
import { t, getLang } from './i18n.js';
import { W, txt, fitIn, roomy } from './ui.js';
import { sfx } from './audio.js';
import { VIP, goldText, goldCard, vipFrame, vipButton } from './vipshop.js';
import { buyOn, isVip, noAds, canUpgrade, priceOf, buyNoAds, buyVip, restoreNoAds } from './ads.js';

const SHOW = { noads: '₩3,900', vip: '₩7,900', up: '₩4,000' };   // 웹 구경용. 앱에서는 쓰지 않는다

// 금화 (₩ / 영어는 $)
function coin(s, x, y, r) {
  const g = s.add.graphics();
  g.fillStyle(0x8a5f10).fillCircle(x, y + r * 0.12, r).fillStyle(0xffdf7a).fillCircle(x, y, r).fillStyle(0xe8b23a).fillCircle(x, y, r * 0.8);
  g.fillStyle(0xffffff, 0.55).fillEllipse(x - r * 0.3, y - r * 0.55, r * 0.7, r * 0.3);
  return [g, txt(s, x, y, getLang() === 'en' ? '$' : '₩', Math.round(r * 1.15), '#6a4300').setOrigin(0.5)];
}
// 왕관: 가운데 (x, y), 폭 w
export function crown(g, x, y, w, gems = true) {
  const k = w / 100, P = a => a.map(([px, py]) => ({ x: x + px * k, y: y + py * k }));
  const body = [[-46, -22], [-24, 2], [0, -36], [24, 2], [46, -22], [36, 30], [-36, 30]];
  g.fillStyle(0x7a5410).fillPoints(P(body.map(([a, b]) => [a, b + 5])), true);
  g.fillStyle(0xf3c94e).fillPoints(P(body), true);
  g.fillStyle(0xffe9a0).fillPoints(P([[0, -36], [0, 30], [-36, 30], [-46, -22], [-24, 2]]), true);
  g.fillStyle(0xd99c22).fillRect(x - 36 * k, y + 18 * k, 72 * k, 12 * k);
  [[-46, -26], [0, -41], [46, -26]].forEach(([a, b]) => g.fillStyle(0xfff3c0).fillCircle(x + a * k, y + b * k, 6.5 * k));
  if (gems) [[-22, 0xff7aa8], [0, 0x8fe3ff], [22, 0xff7aa8]].forEach(([a, c]) => g.fillStyle(c).fillCircle(x + a * k, y + 24 * k, 4.6 * k));
}
const press = (z, c, s, cb) => z.on('pointerdown', (p, lx, ly, ev) => { ev?.stopPropagation?.(); sfx('coin'); s.tweens.add({ targets: c, scale: { from: 0.94, to: 1 }, duration: 160 }); cb(); });
const sweep = (s, o, a, b, delay) => s.tweens.add({ targets: o, x: { from: a, to: b }, duration: 900, repeat: -1, repeatDelay: delay, ease: 'Sine.inOut' });

export function premiumPill(s, x, y, w = 226, h = 54) {
  const c = s.add.container(x, y).setDepth(5), g = s.add.graphics(), r = h / 2, lw = 58;
  g.fillStyle(0x0b2f30, 0.35).fillRoundedRect(-w / 2 + 2, -r + 7, w, h, r);
  g.fillStyle(0xffffff).fillRoundedRect(-w / 2 - 3, -r - 3, w + 6, h + 6, r + 3);
  g.fillStyle(VIP.gold).fillRoundedRect(-w / 2, -r, w, h, r);
  g.fillStyle(VIP.mid).fillRoundedRect(-w / 2 + 4, -r + 4, w - 8, h - 8, r - 4);
  g.fillStyle(VIP.glow, 0.55).fillRoundedRect(-w / 2 + 12, -r + 7, w - 24, 13, 6);
  crown(g, -w / 2 + 34, 1, 34);
  const shine = s.add.rectangle(0, 0, 9, h - 14, 0xffffff, 0.3).setAngle(14), own = isVip();
  const tx = fitIn(goldText(s, (lw - 40) / 2 - 2, 1, t(own ? 'payOwned' : 'payTitle'), 23).setOrigin(0.5), w - lw - 48, h - 12);
  const z = roomy(s.add.zone(0, 0, w, h + 8).setInteractive({ useHandCursor: true }), { l: 20, r: 14, down: 84 });
  c.add([g, shine, tx, ...coin(s, w / 2 - 26, 0, 14), z]); c.zone = z; c.label = tx;
  sweep(s, shine, -w / 2 + 30, w / 2 - 30, 2200);
  press(z, c, s, () => openPayShop(s, 5000, () => { if (isVip() && !own) { c.destroy(); premiumPill(s, x, y, w, h); } }));
  return c;
}

// onVip: VIP 패스를 산 사람이 누르면 할 일(VIP 라운지). 없으면(개인 시간) 산 뒤에는 버튼을 숨긴다
export function premiumChip(s, x, y, w, h, onVip) {
  if (isVip()) return onVip ? vipButton(s, x, y, w, h, onVip) : null;
  const c = s.add.container(x, y), g = s.add.graphics();
  g.fillStyle(VIP.goldDark).fillRoundedRect(-w / 2 - 2, -h / 2 - 2, w + 4, h + 4, 13);
  g.fillStyle(VIP.gold).fillRoundedRect(-w / 2, -h / 2, w, h, 12);
  g.fillStyle(VIP.mid).fillRoundedRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 10);
  g.fillStyle(VIP.glow, 0.5).fillRoundedRect(-w / 2 + 3, -h / 2 + 3, w - 6, (h - 6) / 2, { tl: 10, tr: 10, bl: 0, br: 0 });
  const shine = s.add.rectangle(0, 0, 7, h - 9, 0xffffff, 0.32).setAngle(14);
  const tx = fitIn(goldText(s, 11, 1, t('payChip'), 18).setOrigin(0.5), w - 36, h - 6);
  const z = roomy(s.add.zone(0, 0, w, h + 6).setInteractive({ useHandCursor: true }), { r: 14 });
  c.add([g, shine, ...coin(s, -w / 2 + 16, 0, 10.5), tx, z]); c.zone = z; c.label = tx;
  sweep(s, shine, -w / 2 + 12, w / 2 - 12, 2200);
  press(z, c, s, () => openPayShop(s, 950, () => {
    if (!isVip() || !c.active) return;
    const p = c.parentContainer; c.destroy();
    const v = premiumChip(s, x, y, w, h, onVip); if (v && p) p.add(v);
  }));
  return c;
}

// 상점 창. done(샀는지)은 창을 닫을 때
export function openPayShop(s, depth = 950, done = () => {}) {
  if (s.vipShop?.active) return s.vipShop;
  const c = s.add.container(0, 0).setDepth(depth); s.vipShop = c;
  vipFrame(s, c, 80, 24, 1120, 672, t('payTitle'));
  const ct = s.add.graphics(), half = c.list.find(o => o.text === t('payTitle')).displayWidth / 2 + 52;
  crown(ct, W / 2 - half, 80, 46); crown(ct, W / 2 + half, 80, 46); c.add(ct);
  c.add(txt(s, W / 2, 144, t('paySub'), 18, '#d9c2f5').setOrigin(0.5));
  const cards = s.add.container(0, 0); c.add(cards);
  const msg = fitIn(txt(s, W / 2, 604, '', 19, '#f3d27a', { align: 'center' }).setOrigin(0.5), 1040, 30); c.add(msg);
  const say = (m, col = '#f3d27a') => msg.setText(m).setColor(col);
  let busy = false, bought = false;
  const run = async (fn, okMsg) => {
    if (busy) return; busy = true; say(t('payWait'), '#d9c2f5');
    const r = await fn(); busy = false;
    if (!c.active) return;
    if (r === 'ok') { bought = true; sfx('fanfare'); paint(); say(okMsg()); }
    else if (r === 'none') say(t('noAdsNone'), '#ffb0a0');
    else if (r === 'cancel') idle();
    else say(t('noAdsFail'), '#ffb0a0');
  };
  const idle = () => say(!buyOn() ? t('payWeb') : canUpgrade() ? t('vipUpNote') : '');
  // 산 상품은 초록 '이용 중' 표시, 아니면 가격 버튼
  const buyBtn = (x, y, w, kind, label, own, fn, thanks) => {
    if (own) {
      const g = s.add.graphics(); g.fillStyle(0x1f7a5a).fillRoundedRect(x - w / 2, y - 29, w, 58, 16).lineStyle(2, 0x9be0c0).strokeRoundedRect(x - w / 2, y - 29, w, 58, 16);
      return cards.add([g, txt(s, x, y, t('payUsing'), 23, '#e9fff4').setOrigin(0.5)]);
    }
    const b = s.add.container(x, y), g = s.add.graphics(), z = s.add.zone(0, 0, w, 62).setInteractive({ useHandCursor: true });
    g.fillStyle(0x000000, 0.35).fillRoundedRect(-w / 2, -24, w, 58, 18).fillStyle(0x9a6a14).fillRoundedRect(-w / 2, -29, w, 60, 18).fillStyle(0xf3c94e).fillRoundedRect(-w / 2, -30, w, 56, 18).fillStyle(0xffe9a0).fillRoundedRect(-w / 2 + 5, -26, w - 10, 24, 14);
    const tx = fitIn(txt(s, 0, -2, '', 25, '#4a2500').setOrigin(0.5), w - 30, 46);
    const set = p => tx.setText(p ? t(label + 'At', { price: p }) : t(label));
    set(buyOn() ? null : SHOW[kind]);
    press(z, b, s, () => (buyOn() ? run(fn, thanks) : say(t('payWeb'), '#ffd9a0')));
    b.add([g, tx, z]); b.label = tx; b.zone = z; cards.add(b);
    if (buyOn()) priceOf(kind).then(p => { if (p && b.active) set(p); });
  };
  const panel = (g, x, y, w, h, line, a, b) => {
    g.fillStyle(0x000000, 0.35).fillRoundedRect(x + 4, y + 7, w, h, 22).fillStyle(line).fillRoundedRect(x, y, w, h, 22);
    g.fillStyle(b).fillRoundedRect(x + 4, y + 4, w - 8, h - 8, 19).fillStyle(a).fillRoundedRect(x + 4, y + 4, w - 8, 104, { tl: 19, tr: 19, bl: 0, br: 0 });
    g.fillStyle(0xffffff, 0.07).fillRoundedRect(x + 10, y + 9, w - 20, 34, 14);
  };
  // 글머리표 줄 쌓기: 칸을 넘으면 글자를 조금씩 줄인다 (영어)
  const list = (x, y, w, maxH, rows, tick) => {
    for (let k = 0; k < 6; k++) {
      const L = []; let yy = y;
      for (const [key, sub] of rows) {
        const o = txt(s, x + (sub ? 46 : 32), yy, t(key), (sub ? 17 : 20) - k, sub ? '#e4d4f7' : '#ffffff', { wordWrap: { width: w - (sub ? 46 : 32) } });
        L.push(o); if (!sub) L.push(txt(s, x + 11, yy + 12 - k / 2, '✦', 18, tick).setOrigin(0.5));
        yy += o.height + (sub ? 3 : 8);
      }
      if (yy - y <= maxH || k === 5) return cards.add(L);
      L.forEach(o => o.destroy());
    }
  };
  const paint = () => {
    cards.removeAll(true);
    const g = s.add.graphics(), Y = 168, HH = 412; cards.add(g);
    // 왼쪽: 광고 제거
    panel(g, 112, Y, 372, HH, 0xe79ab8, 0x8a2f5c, 0x4a1538);
    g.fillStyle(0xfff3f7).fillRoundedRect(140, Y + 28, 74, 54, 9).fillStyle(0xe0507e).fillRoundedRect(147, Y + 35, 60, 40, 5).fillStyle(0xffffff).fillTriangle(170, Y + 44, 170, Y + 66, 189, Y + 55);
    g.lineStyle(7, 0xffffff).strokeCircle(177, Y + 55, 35).lineBetween(153, Y + 31, 201, Y + 79).lineStyle(4.5, 0xe0312b).strokeCircle(177, Y + 55, 35).lineBetween(153, Y + 31, 201, Y + 79);
    cards.add(fitIn(txt(s, 232, Y + 55, t('noAdsBuy'), 31, '#fff0f5').setOrigin(0, 0.5), 234, 50));
    list(134, Y + 128, 330, 200, [['payN1'], ['payN2'], ['payN3']], '#ffb3cc');
    buyBtn(298, Y + HH - 48, 316, 'noads', 'vipBuy', noAds(), buyNoAds, () => t('noAdsThanks'));
    // 오른쪽: VIP 패스 (추천)
    panel(g, 508, Y, 660, HH, VIP.gold, 0x6a2fae, 0x2c0f52);
    crown(g, 568, Y + 58, 74);
    cards.add([fitIn(goldText(s, 622, Y + 42, t('payVip'), 32).setOrigin(0, 0.5), 340, 50), fitIn(txt(s, 623, Y + 80, t('payVipSub'), 18, '#f0dcff').setOrigin(0, 0.5), 400, 28)]);
    g.fillStyle(0xe0312b).fillRoundedRect(1042, Y + 24, 104, 36, 18).lineStyle(2, 0xffe9a0).strokeRoundedRect(1042, Y + 24, 104, 36, 18);
    cards.add(fitIn(txt(s, 1094, Y + 42, t('payBest'), 19, '#ffffff').setOrigin(0.5), 90, 28));
    list(532, Y + 116, 612, 216, [['vipF1'], ['vipF1a', 1], ['vipF2'], ['vipF2a', 1], ['vipF2b', 1], ['vipF2c', 1], ['vipF2d', 1], ['vipF2e', 1], ['vipF3']], '#f3d27a');
    const up = canUpgrade();
    buyBtn(838, Y + HH - 42, 420, up ? 'up' : 'vip', up ? 'vipUp' : 'vipBuy', isVip(), buyVip, () => t('vipThanks'));
  };
  paint(); idle(); if (isVip()) say(t('vipOwned'));
  c.add(fitIn(txt(s, 118, 650, t('payNote'), 16, '#bfa6dc').setOrigin(0, 0.5), 620, 44));
  if (buyOn()) c.add(goldCard(s, 880, 650, 190, 48, t('noAdsRestore'), () => run(restoreNoAds, () => t('noAdsRestored')), { size: 19 }));
  c.shut = () => { c.destroy(); s.vipShop = null; done(bought); };
  c.add(goldCard(s, 1082, 650, 164, 48, t('devClose'), c.shut, { size: 20 }));
  return c;
}
