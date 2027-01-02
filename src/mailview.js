// 감사 편지함 화면과, 준비 모드·4단계 계획 화면 오른쪽 끝의 작은 버튼 두 개(편지함, 업적) (M21)
import { t } from './i18n.js';
import { W, H, C, txt, fitIn, button } from './ui.js';
import { mailOf, letterOf, unread, MAIL_REP } from './systems/mail.js';
import { clampRep } from './systems/economy.js';
import { bump } from './systems/achieve.js';
import { openAch, trophy } from './achview.js';
import { sfx } from './audio.js';

export function envelope(g, x, y, w = 34, h = 24, col = 0xffffff, line = 0xc4506a) {
  g.fillStyle(col).fillRoundedRect(x - w / 2, y - h / 2, w, h, 4).lineStyle(2.5, line).strokeRoundedRect(x - w / 2, y - h / 2, w, h, 4);
  g.lineBetween(x - w / 2 + 2, y - h / 2 + 2, x, y + 3).lineBetween(x + w / 2 - 2, y - h / 2 + 2, x, y + 3);
}

export function sideButtons(s, G, refresh) {
  s.sideBtns?.destroy();
  const c = s.sideBtns = s.add.container(0, 0).setDepth(20);
  const icon = (y, col, draw, cb) => {
    const g = s.add.graphics(); g.fillStyle(0x000000, 0.3).fillRoundedRect(1225, y - 21, 50, 50, 14).fillStyle(col).fillRoundedRect(1225, y - 25, 50, 50, 14).lineStyle(2, 0xffffff, 0.8).strokeRoundedRect(1225, y - 25, 50, 50, 14);
    draw(g, 1250, y);
    const z = s.add.zone(1250, y, 58, 58).setInteractive({ useHandCursor: true }); z.on('pointerdown', () => { sfx('click'); cb(); });
    c.add([g, z]);
  };
  icon(104, 0xe0507e, envelope, () => openMail(s, G, () => { sideButtons(s, G, refresh); refresh?.(); }));
  icon(166, 0xc9801a, trophy, () => openAch(s));
  const n = unread(G);
  if (n) { const g = s.add.graphics().fillStyle(0xe0312b).fillCircle(1270, 82, 12).lineStyle(2, 0xffffff).strokeCircle(1270, 82, 12); c.add([g, txt(s, 1270, 82, n, 16, '#ffffff').setOrigin(0.5)]); }
  return c;
}

export function openMail(s, G, onClose, page = 0, pick = null) {
  const list = mailOf(G).list.filter(m => letterOf(m.id)).slice().reverse(), PER = 7, pages = Math.max(1, Math.ceil(list.length / PER));
  s.mailBox?.destroy();
  const c = s.mailBox = s.add.container(0, 0).setDepth(700), g = s.add.graphics();
  g.fillStyle(0xfdf6ea).fillRoundedRect(110, 50, 1060, 620, 24).fillStyle(0xe0507e).fillRoundedRect(110, 50, 1060, 66, { tl: 24, tr: 24, bl: 0, br: 0 });
  c.add([s.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.6).setInteractive(), g, txt(s, 140, 83, t('mailTitle'), 29, '#ffffff').setOrigin(0, 0.5), txt(s, 1140, 83, t('mailCount', { n: list.length }), 20, '#ffe3ec').setOrigin(1, 0.5)]);
  const shut = () => { c.destroy(); s.mailBox = null; onClose?.(); };
  c.add(button(s, 1050, 628, 180, 50, t('textClose'), shut, { fill: C.red, size: 22 }));
  if (!list.length) { c.add(txt(s, W / 2, 350, t('mailNone'), 24, C.mute, { align: 'center', lineSpacing: 10 }).setOrigin(0.5)); return c; }
  const go = (p, m) => openMail(s, G, onClose, p, m);
  if (!pick) pick = list.find(m => !m.read) || list[0];
  if (!pick.read) { pick.read = 1; G.rep = clampRep(G.rep + MAIL_REP); bump('letter', G); window.ptSave?.(); sfx('heart');
    const up = txt(s, 1010, 176, t('mailRep', { n: MAIL_REP }), 24, '#e0507e', { stroke: '#ffffff', strokeThickness: 6 }).setOrigin(0.5).setDepth(710); s.tweens.add({ targets: up, y: 150, alpha: 0, delay: 1000, duration: 800, onComplete: () => up.destroy() }); }
  list.slice(page * PER, page * PER + PER).forEach((m, i) => {
    const y = 160 + i * 60, on = m === pick, l = letterOf(m.id);
    g.fillStyle(on ? 0xffffff : 0xf4e9d8).fillRoundedRect(130, y - 26, 320, 52, 12); if (on) g.lineStyle(3, 0xe0507e).strokeRoundedRect(130, y - 26, 320, 52, 12);
    envelope(g, 160, y, 30, 21, m.read ? 0xffffff : 0xffd2de);
    c.add([fitIn(txt(s, 186, y, l.from, 19, C.ink).setOrigin(0, 0.5), 180, 40), txt(s, 440, y, t('day', { n: m.day }), 15, C.mute).setOrigin(1, 0.5)]);
    if (!m.read) g.fillStyle(0xe0312b).fillCircle(444, y - 20, 6);
    const z = s.add.zone(290, y, 320, 54).setInteractive({ useHandCursor: true }); z.on('pointerdown', () => { sfx('click'); go(page, m); }); c.add(z);
  });
  if (pages > 1) { c.add(txt(s, 290, 628, (page + 1) + ' / ' + pages, 19, C.mute).setOrigin(0.5)); if (page) c.add(button(s, 190, 628, 80, 42, '◀', () => go(page - 1, pick), { fill: 0x5b726f, size: 20 })); if (page < pages - 1) c.add(button(s, 390, 628, 80, 42, '▶', () => go(page + 1, pick), { fill: 0x5b726f, size: 20 })); }
  // 편지지: 줄 친 종이와 하트 봉인
  const l = letterOf(pick.id), px = 480, pw = 660, py = 138, ph = 450;
  g.fillStyle(0xe8d9be).fillRoundedRect(px + 5, py + 6, pw, ph, 10).fillStyle(0xfffdf6).fillRoundedRect(px, py, pw, ph, 10);
  for (let y = py + 78; y < py + ph - 30; y += 42) g.lineStyle(1.5, 0xf0d9de).lineBetween(px + 36, y, px + pw - 36, y);
  c.add([fitIn(txt(s, px + 40, py + 40, t('mailTo', { name: G.name || t('defaultName') }), 23, '#c4506a').setOrigin(0, 0.5), pw - 80, 34),
    fitIn(txt(s, px + 40, py + 88, l.text, 25, '#3a2a20', { wordWrap: { width: pw - 80 }, lineSpacing: 14 }), pw - 80, ph - 160),
    fitIn(txt(s, px + pw - 40, py + ph - 34, t('mailFrom', { who: l.from }), 22, '#7a5a40').setOrigin(1, 0.5), pw - 80, 32), s.add.image(px + pw - 26, py + 22, 'heart').setScale(1.1)]);
  return c;
}
