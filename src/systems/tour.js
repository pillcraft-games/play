// 첫날 밤 준비 화면 둘러보기 (M26): 엄마가 버튼을 하나씩 짚어 준다. 새 게임의 첫 준비 화면에서만 (G.hints.tour)
import { W } from '../ui.js';
import { t } from '../i18n.js';
import { spotCard } from '../coach.js';
import { cartCost } from './market.js';
import { sfx } from '../audio.js';
import { B } from '../../data/balance.js';

const STEPS = [
  { id: 'fill', act: true, hole: () => ({ x: 672, y: 564, w: 256, h: 68 }) },
  { id: 'order', act: true, hole: () => ({ x: 944, y: 564, w: 236, h: 68 }) },
  { id: 'shop', tab: 'shop', hole: p => p.tabRect('shop') },
  { id: 'market', tab: 'market', hole: p => p.tabRect('market') },
  { id: 'side', tab: 'order', hole: () => ({ x: 1218, y: 72, w: 62, h: 186 }) },
  { id: 'start', hole: () => ({ x: W - 328, y: 656, w: 316, h: 62 }) },
];

export class Tour {
  constructor(p) { this.p = p; this.i = -1; this.next(); }
  next() {
    this.i++; this.card?.destroy(); this.card = null;
    const st = STEPS[this.i], p = this.p, last = this.i === STEPS.length - 1;
    if (!st) return this.end();
    if (st.tab && p.tab !== st.tab) { p.tab = st.tab; p.render(); }
    sfx('ready');
    this.card = spotCard(p, { hole: st.hole(p), open: !!st.act, title: t('mom'), face: 'mom_s', body: t('tour_' + st.id), step: (this.i + 1) + ' / ' + STEPS.length,
      next: st.act ? null : t(last ? 'coachOk' : 'cmdTutNext'), onNext: () => this.next(), skip: last ? null : t('tourSkip'), onSkip: () => this.end() });
  }
  get id() { return STEPS[this.i]?.id; }
  // 준비 화면이 알려 준다: 채우기(n개 담김), 주문 끝
  did(what, n = 1) {
    if (this.done || this.id !== what) return;
    // 부족한 약이 없거나 돈이 모자라면 주문은 건너뛴다
    if (what === 'fill' && (!n || cartCost(this.p.cart, B, this.p.G.sale, this.p.G.deal).total > this.p.G.money)) this.i++;
    this.next();
  }
  end() {
    if (this.done) return; this.done = true;
    this.card?.destroy(); this.card = null; this.p.tour = null;
    delete this.p.G.hints.tour; window.ptSave?.();
    if (this.p.tab !== 'order') { this.p.tab = 'order'; this.p.render(); }
  }
}
