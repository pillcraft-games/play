// 업적 화면과 달성 알림 (M21). 알림은 장면이 바뀌어도 이어지게 게임 화면 위의 HTML로 띄운다
import { box } from './fitscreen.js';
import { t } from './i18n.js';
import { W, H, C, txt, won, fitIn, button } from './ui.js';
import { ACHS } from '../data/achievements.js';
import { achLoad, onAch } from './systems/achieve.js';
import { sfx } from './audio.js';

export function trophy(g, x, y, k = 1, col = 0xffe08a) {
  g.lineStyle(3 * k, col).strokeCircle(x - 11 * k, y - 6 * k, 6 * k).strokeCircle(x + 11 * k, y - 6 * k, 6 * k);
  g.fillStyle(col).fillRoundedRect(x - 11 * k, y - 15 * k, 22 * k, 13 * k, 2 * k).fillEllipse(x, y - 2 * k, 22 * k, 16 * k).fillRect(x - 2.5 * k, y + 4 * k, 5 * k, 7 * k).fillRoundedRect(x - 9 * k, y + 10 * k, 18 * k, 5 * k, 2 * k);
}

export function openAch(s, page = 0) {
  const a = achLoad(), n = ACHS.filter(x => a.d[x.id]).length, PER = 15, pages = Math.ceil(ACHS.length / PER);
  s.achBox?.destroy();
  const c = s.achBox = s.add.container(0, 0).setDepth(5000), g = s.add.graphics();
  g.fillStyle(0xf4f8f7).fillRoundedRect(50, 34, 1180, 652, 24).fillStyle(0xc9801a).fillRoundedRect(50, 34, 1180, 66, { tl: 24, tr: 24, bl: 0, br: 0 });
  trophy(g, 90, 68, 1.1, 0xfff2c0);
  c.add([s.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.65).setInteractive(), g, txt(s, 122, 67, t('achTitle'), 29, '#ffffff').setOrigin(0, 0.5), txt(s, 1200, 67, n + ' / ' + ACHS.length, 26, '#fff2c0').setOrigin(1, 0.5)]);
  ACHS.slice(page * PER, page * PER + PER).forEach((x, i) => {
    const on = !!a.d[x.id], w = 376, h = 90, X = 66 + (i % 3) * 386, Y = 114 + Math.floor(i / 3) * 100;
    g.fillStyle(on ? 0xfff6dc : 0xe6ecea).fillRoundedRect(X, Y, w, h, 14).lineStyle(2, on ? 0xe8b23a : 0xc8d2cf).strokeRoundedRect(X, Y, w, h, 14);
    g.fillStyle(on ? 0xc9801a : 0xb4c0bd).fillCircle(X + 42, Y + h / 2, 29); trophy(g, X + 42, Y + h / 2, 1, on ? 0xffe08a : 0xe6ecea);
    c.add([fitIn(txt(s, X + 82, Y + 24, x.ko, 21, on ? C.ink : '#6d7f7b').setOrigin(0, 0.5), 190, 30), txt(s, X + w - 14, Y + 24, '+' + won(x.won), 16, on ? '#b5732a' : '#8a9a96').setOrigin(1, 0.5),
      fitIn(txt(s, X + 82, Y + 59, x.desc, 17, on ? '#5a4a2a' : '#6d7f7b', { wordWrap: { width: w - 96 }, lineSpacing: 2 }).setOrigin(0, 0.5), w - 96, 44)]);
  });
  if (page) c.add(button(s, 520, 648, 90, 48, '◀', () => openAch(s, page - 1), { fill: 0x5b726f, size: 22 }));
  c.add(txt(s, 640, 648, (page + 1) + ' / ' + pages, 21, C.mute).setOrigin(0.5));
  if (page < pages - 1) c.add(button(s, 760, 648, 90, 48, '▶', () => openAch(s, page + 1), { fill: 0x5b726f, size: 22 }));
  c.add(button(s, 1110, 648, 200, 50, t('textClose'), () => { c.destroy(); s.achBox = null; }, { fill: C.red, size: 22 }));
  return c;
}

// 달성 알림: 위에서 내려왔다가 올라간다. 한꺼번에 많으면(예전 저장) 하나로 묶는다
const queue = []; let busy = false;
onAch(list => { if (list.length > 3) queue.push([t('achMany', { n: list.length }), list.reduce((a, x) => a + x.won, 0)]); else list.forEach(x => queue.push([x.ko, x.won])); next(); });
function next() {
  if (busy || !queue.length) return; busy = true;
  const [name, money] = queue.shift(), k = box.w / 1280;
  const d = document.createElement('div'); d.className = 'ach-toast';
  d.style.cssText = `position:absolute;z-index:40;pointer-events:none;left:50%;top:${10 * k}px;transform:translate(-50%,-160%);transition:transform .45s cubic-bezier(.2,1.3,.4,1);background:linear-gradient(180deg,#8a5410,#6b3f08);color:#fff;border:${3 * k}px solid #ffd27a;border-radius:${18 * k}px;padding:${8 * k}px ${24 * k}px;font:${22 * k}px Jua,"Noto Sans KR",sans-serif;text-align:center;white-space:nowrap;box-shadow:0 ${4 * k}px ${14 * k}px rgba(0,0,0,.45)`;
  const a = document.createElement('div'), b = document.createElement('div');
  a.textContent = t('achGot'); a.style.cssText = `font-size:${15 * k}px;color:#ffe3a0`; b.textContent = name + '   +' + won(money); d.append(a, b); document.getElementById('game').appendChild(d);
  setTimeout(() => { d.style.transform = 'translate(-50%,0)'; sfx('goal'); }, 60);
  setTimeout(() => { d.style.transform = 'translate(-50%,-160%)'; }, 2600);
  setTimeout(() => { d.remove(); busy = false; next(); }, 3100);
}
