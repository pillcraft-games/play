// 처음 3일 안내 (1단계, 튜토리얼 다음 1~3일째 영업): 약이 어디 있는지 보여 주고, 주인공이 엄마 말을 떠올리듯 팁을 준다
// - 일반약 주문표에 그 약이 있는 코너 이름, 말풍선 테두리는 그 코너 색
// - 기다리는 약이 있는 진열장·작업대 이름표가 반짝임, 코너를 열면 찾는 약에 테두리
// - 혼잣말 팁: 상황이 맞을 때 한 번씩 (영업은 멈추지 않음, 누르면 닫힘). 본 팁은 저장(G.hints.g_<id>)
import { CORNERS, find } from '../../data/items.js';
import { t } from '../i18n.js';
import { W, txt } from '../ui.js';

export const GUIDE_DAYS = 3;
export const guideOn = (G, tut) => !tut && (G.stage || 1) === 1 && G.day <= GUIDE_DAYS;

export class Guide {
  constructor(s) {
    this.s = s; this.G = s.G; this.box = null; this.queue = []; this.gap = 3500; this.chk = 0; this.usedTicket = false;
    this.pulse = { a: 1 };
    s.tweens.add({ targets: this.pulse, a: 0.3, yoyo: true, repeat: -1, duration: 520 });
    // 진열장(코너 이름표)과 조제실 작업대 이름표를 두르는 노란 테두리
    this.marks = {};
    for (const st of s.L.stations) {
      let r = null;
      const [lx, ly] = s.labelPos(st);   // 그림 속 판 가운데
      if (st.type === 'otc') r = [lx - st.w / 2 - 4, ly - 20, st.w + 8, 40];
      else if (['hand', 'syrup', 'ext'].includes(st.type)) { const bw = Math.min(80, st.w - 4); r = [lx - bw / 2 - 4, 336, bw + 8, 36]; }
      if (!r) continue;
      const g = s.add.graphics().setDepth(3).setVisible(false);
      g.lineStyle(6, 0xffc400).strokeRoundedRect(...r, 9);
      this.marks[st.id] = g;
    }
    if (this.G.day === 1) this.tip('keys', 3000);
  }

  // 지금 기다리는 일반약이 있는 코너들
  wantedOtc() {
    const s = this.s, ids = new Set();
    for (const c of s.custs) {
      if (c.state !== 'wait' || c.d.type !== 'otc') continue;
      const it = c.d.items[0];
      if (it.status === 'todo' && !s.tray.some(x => x.kind === 'otc' && x.ref === it.ref)) ids.add(it.ref);
    }
    return ids;
  }

  update(dt) {
    const s = this.s;
    for (const id in this.marks) if (this.marks[id].visible) this.marks[id].setAlpha(this.pulse.a);
    if (this.box && !s.overlay) this.box.setVisible(true); else if (this.box) this.box.setVisible(false);
    this.gap -= dt; this.chk -= dt;
    if (this.chk > 0) return;
    this.chk = 300;
    // 반짝일 곳
    const want = this.wantedOtc(), on = new Set([...want].map(r => 'otc_' + find('otc', r).corner));
    for (const k of ['oral', 'syrup', 'ext']) if (s.tasks(k).length) on.add(k === 'oral' ? 'hand' : k);
    for (const id in this.marks) this.marks[id].setVisible(on.has(id));
    // 팁 고르기
    const wait = s.custs.filter(c => c.state === 'wait');
    if (wait.some(c => c.d.type === 'otc')) this.tip('corner');
    if (wait.some(c => c.d.type === 'rx')) this.tip('rx');
    if (wait.length >= 2) this.tip('multi');
    if (wait.some(c => c.d.patience / c.d.max < 0.5)) this.tip('patience');
    if (!this.usedTicket && wait.length && s.elapsed > 40000) this.tip('ticket');
    if (s.closed) this.tip('close');
    this.showNext();
  }

  // 팁 한 개를 줄에 세움 (이미 본 것은 건너뜀)
  tip(id, delay = 0) {
    const h = this.G.hints || (this.G.hints = {});
    if (h['g_' + id] || this.queue.some(q => q.id === id)) return;
    this.queue.push({ id, at: this.s.elapsed + delay });
  }

  showNext() {
    if (this.box || this.gap > 0 || !this.queue.length || this.s.overlay) return;
    const i = this.queue.findIndex(q => q.at <= this.s.elapsed);
    if (i < 0) return;
    const { id } = this.queue.splice(i, 1)[0], s = this.s;
    this.G.hints['g_' + id] = 1;
    // 화면 위쪽(간판 자리): 주인공 얼굴 + 혼잣말
    const c = s.add.container(W / 2, 214).setDepth(1150);   // '○○ 챙김' 문구(1100)보다 앞. 약 고르는 창이 열리면 update에서 숨김
    const body = txt(s, -280, 0, t('guide_' + id), 20, '#ffffff', { wordWrap: { width: 640 }, lineSpacing: 4 }).setOrigin(0, 0.5);
    const h = Math.max(78, body.height + 30);
    const g = s.add.graphics();
    g.fillStyle(0x0b2f30, 0.95).fillRoundedRect(-390, -h / 2, 780, h, 16).lineStyle(3, 0xffd27a).strokeRoundedRect(-390, -h / 2, 780, h, 16);
    const face = s.add.image(-336, h / 2, 'hero_s').setOrigin(0.5, 1).setScale(0.22);
    face.setCrop(0, 0, 360, 330);
    const z = s.add.zone(0, 0, 780, h).setInteractive({ useHandCursor: true });
    z.on('pointerdown', (p, x, y, ev) => { ev.stopPropagation(); close(); });
    c.add([g, face, body, z]).setAlpha(0); c.hgt = h;
    this.box = c;
    s.tweens.add({ targets: c, alpha: 1, duration: 220 });
    const close = () => { if (this.box !== c) return; this.box = null; this.gap = 7000; s.tweens.add({ targets: c, alpha: 0, duration: 300, onComplete: () => c.destroy() }); };
    s.time.delayedCall(6500, close);
  }

  // 일반약 말풍선 테두리를 그 약이 있는 코너 색으로
  // 일반약 주문표에 적을 코너 이름 [글자, 색]
  ticketLine(ref) {
    const cn = CORNERS.find(x => x.id === find('otc', ref).corner);
    return [t('guideWhere', { corner: cn.ko }), '#' + cn.color.toString(16).padStart(6, '0')];
  }

  // 코너를 열었을 때 찾는 약 카드에 테두리
  markCard(o, x, y, w, h) {
    const g = this.s.add.graphics();
    g.lineStyle(5, 0xffb000).strokeRoundedRect(x, y, w, h, 12);
    this.s.tweens.add({ targets: g, alpha: 0.3, yoyo: true, repeat: -1, duration: 450 });
    o.add(g);
  }

  destroy() { this.box?.destroy(); this.box = null; }
}
