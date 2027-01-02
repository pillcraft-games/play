// 언제든 다시 보는 도움말 (M26): 그림이 있는 쪽 넘기기 + 연습 다시 하기. 영업 중 일시정지와 준비 화면에서 연다
import { t } from './i18n.js';
import { W, H, C, txt, button, fitIn } from './ui.js';
import { B } from '../data/balance.js';

const img = (s, c, x, y, key, h, mw = 1e9) => { if (!s.textures.exists(key)) return; const i = s.add.image(x, y, key); i.setScale(Math.min(h / i.height, mw / i.width)); c.add(i); return i; };
const cap = (s, c, x, y, str, w = 170) => c.add(fitIn(txt(s, x, y, str, 18, C.mute).setOrigin(0.5), w, 26));
const row = (s, c, list, y, h) => list.forEach(([key, label], i) => { const st = Math.min(190, 790 / list.length), x = W / 2 + (i - (list.length - 1) / 2) * st; img(s, c, x, y, key, h, st - 26); if (label) cap(s, c, x, y + h / 2 + 18, label); });

const PAGES = [
  { id: 'make', art: (s, c, y) => row(s, c, [['otc_malgeun', t('helpOtc')], ['pill_p', t('helpPill')], ['syr_fever', t('subSyrup')], ['ext_oint', t('subExt')]], y - 12, 84) },
  { id: 'give', art: (s, c, y) => {
    [['cust6', 1, 0x3fbf7f], ['cust0', 0.45, 0xf0b64a], ['cust4', 0.18, 0xe0312b]].forEach(([k, f, col], i) => {
      const x = W / 2 + (i - 1) * 190; img(s, c, x, y + 10, k, 122);
      c.add(s.add.graphics().fillStyle(0xdfe6e4).fillRoundedRect(x - 50, y - 72, 100, 12, 6).fillStyle(col).fillRoundedRect(x - 50, y - 72, 100 * f, 12, 6));
    });
  } },
  { id: 'combo', art: (s, c, y) => {
    const g = s.add.graphics().fillStyle(0x14234a).fillRoundedRect(W / 2 - 330, y - 76, 660, 152, 16); c.add(g);
    img(s, c, W / 2 - 236, y - 18, 'num_1', 78)?.setTint(0xffd23a); img(s, c, W / 2 - 184, y - 18, 'num_2', 78)?.setTint(0xffd23a); img(s, c, W / 2 - 210, y + 46, 'w_combo', 34)?.setTint(0xffd23a);
    img(s, c, W / 2 - 22, y, 'w_perfect', 48)?.setTint(0xffd23a);
    if (img(s, c, W / 2 + 226, y, 'focus_btn', 74)) c.add(txt(s, W / 2 + 236, y + 8, t('focusBtn'), 21, '#ffffff', { stroke: '#5a2a00', strokeThickness: 5 }).setOrigin(0.5));
  } },
  { id: 'night', art: (s, c, y) => row(s, c, [['shop_atc'], ['shop_guide'], ['shop_chair'], ['shop_shoes'], ['shop_light']], y, 118) },
  { id: 'team', from: 2, art: (s, c, y) => row(s, c, [['shop_atc', 'ATC'], ['pharm', t('helpMe')], ['minjae_walk', t('staffTag')]], y - 14, 116) },
  { id: 'medical', from: 3, art: (s, c, y) => row(s, c, [['s3_powder', t('helpPowder')], ['s3_island', t('helpShelf')], ['s3_counter', t('counterSign')]], y - 14, 92) },
];

// practice: '연습 다시 하기' 버튼을 누르면 할 일 (없으면 버튼도 없음)
export function openHelp(s, { depth = 3100, stage = 1, practice = null, onClose } = {}) {
  s.helpBox?.destroy();
  const pages = PAGES.filter(p => (p.from || 1) <= stage), box = s.helpBox = s.add.container(0, 0).setDepth(depth);
  let i = 0;
  const shut = () => { box.destroy(); s.helpBox = null; onClose?.(); };
  const show = () => {
    box.removeAll(true);
    const p = pages[i], g = s.add.graphics().fillStyle(0xffffff).fillRoundedRect(W / 2 - 440, 60, 880, 600, 22).fillStyle(0xeef6f3).fillRoundedRect(W / 2 - 410, 134, 820, 190, 16);
    box.add([s.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.6).setInteractive(), g, txt(s, W / 2, 98, t('help_' + p.id), 32, C.houseCss).setOrigin(0.5)]);
    p.art(s, box, 229);
    t('help_' + p.id + '_b', { sec: B.comboWindow / 1000 }).split('\n').forEach((l, k) => box.add(fitIn(txt(s, W / 2 - 400, 362 + k * 47, '· ' + l, 22, C.ink).setOrigin(0, 0.5), 800, 40)));
    const go = d => { i = (i + d + pages.length) % pages.length; show(); };
    box.add([button(s, W / 2 - 100, 616, 64, 52, '◀', () => go(-1), { fill: 0x2f8f88, size: 24 }), txt(s, W / 2, 616, (i + 1) + ' / ' + pages.length, 22, C.ink).setOrigin(0.5), button(s, W / 2 + 100, 616, 64, 52, '▶', () => go(1), { fill: 0x2f8f88, size: 24 })]);
    box.add(button(s, W / 2 + 310, 616, 200, 52, t('settingsClose'), shut, { fill: C.red, size: 22 }));
    if (practice) box.add(button(s, W / 2 - 300, 616, 230, 52, t('helpPractice'), practice, { fill: 0x5b726f, size: 21 }));
  };
  show(); box.page = n => { i = n; show(); }; box.shut = shut;
  return box;
}

// 연습 다시 하기: 봄날약국 연습 화면으로. 끝나면 하던 곳으로 돌아온다 (저장은 그대로)
export function startPractice(s, reload) {
  if (reload) window.ptReload?.(); else window.ptSave?.();
  s.time.paused = false; s.tweens.resumeAll(); s.paused = false; s.ending = true;
  s.scene.start('Play', { tutorial: true, replay: true });
}
