// 결산 화면의 '광고 보고 순이익 2배' 버튼 (M21). 하루(4단계는 한 주)에 한 번. 순이익이 플러스이고 앱일 때만 보인다
import { t } from './i18n.js';
import { won, button } from './ui.js';
import { rewardMode, watchReward } from './ads.js';
import { sfx } from './audio.js';

export function doubleButton(s, x, y, w, h, G, net, onPaid, parent) {
  if (!(net > 0)) return;
  let b = null, used = false;
  const draw = () => {
    const m = rewardMode();
    if (used || b || !m) return;
    b = button(s, x, y, w, h, t(m === 'free' ? 'dblFree' : 'dblAd', { won: won(net) }), () => {
      if (used) return; used = true;
      watchReward(ok => {
        if (!s.sys.isActive()) { if (ok) { G.money += net; window.ptSave?.(); } return; }
        b.destroy(); b = null;
        if (!ok) { used = false; return draw(); }   // 끝까지 안 봤으면 다시 고를 수 있다
        G.money += net; window.ptSave?.(); sfx('coinBig'); onPaid?.();
        const d = button(s, x, y, w, h, t('dblDone', { won: won(net) }), () => {}, { fill: 0x3fbf7f, size: 23, silent: true }); parent?.add(d);
      });
    }, { fill: 0xc9801a, size: 23 });
    parent?.add(b);
  };
  draw();
  s.time.addEvent({ delay: 1000, repeat: 60, callback: draw });   // 광고가 늦게 준비되면 그때 나타난다
  s.dbl = { get btn() { return b; }, net };   // 시험용
}
