// 설정 창: 배경음악·효과음 켜기/끄기와 볼륨 (모든 세이브 공통)
import { t, getLang } from './i18n.js';
import { W, H, C, txt, button, fitIn, FONT } from './ui.js';
import { DEV, unlockDev, lockDev, devLockedMs } from './dev.js';
import { lockScreen } from './app.js';
import { keypad } from './keypad.js';
import { VER } from './feedback.js';
import { buyOn, noAds, isVip } from './ads.js';
import { goldCard } from './vipshop.js';
import { openPayShop } from './payshop.js';
import { settings, saveSettings, sfx } from './audio.js';

export function openSettings(scene, depth = 5000) {
  if (scene.settingsBox) return;
  const c = scene.add.container(0, 0).setDepth(depth);
  scene.settingsBox = c;
  const dim = scene.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.6).setInteractive();
  // 아래 줄(휴대폰 앱의 프리미엄 상점, 개발자 모드)이 있으면 창을 위아래로 늘린다
  const extra = [buyOn() && 'pay', settings.dev && 'dev'].filter(Boolean), n = extra.length;
  const top = 120 - 30 * n, btnY = 565 + 40 * n, rowY = k => 526 + 40 * extra.indexOf(k);
  const g = scene.add.graphics(); g.fillStyle(0xffffff).fillRoundedRect(W / 2 - 330, top, 660, btnY + 55 - top, 22);
  const title = txt(scene, W / 2, top + 52, t('settingsTitle'), 40, C.houseCss).setOrigin(0.5);
  c.add([dim, g, title]);
  // 숨은 문: 제목을 3초 안에 7번 누르면 개발자 비밀번호 칸 (이미 켜져 있으면 아무 일 없음)
  title.setInteractive({ hitArea: new Phaser.Geom.Rectangle(-60, -20, title.width + 120, title.height + 40), hitAreaCallback: Phaser.Geom.Rectangle.Contains });
  let taps = [];
  title.on('pointerdown', () => {
    if (DEV.cheats) return;
    const now = Date.now(); taps = taps.filter(x => now - x < 3000); taps.push(now);
    if (taps.length >= 7) { taps = []; askDevPw(scene, c, depth); }
  });
  if (extra.includes('pay')) shopRow(scene, c, rowY('pay'), depth);
  if (settings.dev) {   // 이 기기에서 개발자 모드를 연 상태: 끄기 줄
    c.add(txt(scene, W / 2 - 300, rowY('dev'), t('devModeRow'), 19, '#8a2a2a').setOrigin(0, 0.5));
    c.add(button(scene, W / 2 + 240, rowY('dev') - 2, 100, 32, t('devModeOff'), () => { lockDev(); c.destroy(); scene.settingsBox = null; afterDevChange(scene, depth, false); }, { fill: 0x8a2a2a, size: 18 }));
  }
  row(scene, c, 'bgm', t('settingsBgm'), 236);
  row(scene, c, 'sfx', t('settingsSfx'), 308);
  fxRow(scene, c, 380);
  langRow(scene, c, 450);
  const shut = () => { c.destroy(); scene.settingsBox = null; };
  c.add(txt(scene, W / 2 + 312, top + 24, VER, 15, C.mute).setOrigin(1, 0.5));   // 지금 버전
  // 타이틀 화면이 아니면 "타이틀로" 버튼도 (영업 중에는 그 장면의 확인 창을, 나머지 화면은 저장하고 나간다)
  if (scene.scene.key === 'Title') c.add(button(scene, W / 2, btnY, 240, 56, t('settingsClose'), shut, { fill: C.red, size: 24 }));
  else {
    c.add(button(scene, W / 2 - 130, btnY, 230, 56, t('pauseTitleBtn'), () => { shut(); toTitle(scene, depth); }, { fill: 0x5b726f, size: 24 }));
    c.add(button(scene, W / 2 + 130, btnY, 230, 56, t('settingsClose'), shut, { fill: C.red, size: 24 }));
  }
  return c;
}

function toTitle(scene, depth) {
  if (scene.askQuit) return scene.askQuit();   // 영업 중: 오늘 영업은 저장되지 않는다는 확인 창
  const c = scene.add.container(0, 0).setDepth(depth + 100);
  const dim = scene.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.4).setInteractive();
  const g = scene.add.graphics(); g.fillStyle(0xffffff).fillRoundedRect(W / 2 - 320, 230, 640, 250, 18);
  c.add([dim, g, txt(scene, W / 2, 310, t('quitAskSaved'), 24, C.ink, { align: 'center', lineSpacing: 8, wordWrap: { width: 560 } }).setOrigin(0.5)]);
  c.add(button(scene, W / 2 - 120, 420, 210, 56, t('pauseTitleBtn'), () => {
    window.ptSave?.();
    scene.game.scene.getScenes(true).forEach(s => { if (s !== scene) s.scene.stop(); });
    scene.scene.start('Title');
  }, { fill: C.red, size: 22 }));
  c.add(button(scene, W / 2 + 120, 420, 210, 56, t('cancel'), () => c.destroy(), { fill: 0x5b726f, size: 22 }));
}

function row(scene, c, key, label, y) {
  const S = settings[key];
  const x0 = W / 2 - 300;
  c.add(txt(scene, x0, y, label, 26, C.ink).setOrigin(0, 0.5));
  // 켜기/끄기
  // 켜짐·꺼짐 버튼 두 개를 번갈아 보여 줌 (눌린 버튼을 그 자리에서 지우지 않도록)
  const flip = () => { S.on = !S.on; saveSettings(); paintTog(); paintBar(); if (key === 'sfx') sfx('coin'); };
  const onB = button(scene, x0 + 220, y, 110, 48, t('settingsOn'), flip, { fill: 0x2f8f88, size: 22 });
  const offB = button(scene, x0 + 220, y, 110, 48, t('settingsOff'), flip, { fill: 0x9aa6a4, size: 22 });
  c.add([onB, offB]);
  const paintTog = () => { onB.setVisible(S.on); onB.zone.input.enabled = S.on; offB.setVisible(!S.on); offB.zone.input.enabled = !S.on; };
  // 볼륨 막대 (끌어서 조절)
  const bx = x0 + 310, bw = 230;
  const bar = scene.add.graphics(); c.add(bar);
  const pct = txt(scene, bx + bw + 20, y, '', 22, C.ink).setOrigin(0, 0.5); c.add(pct);
  const paintBar = () => {
    bar.clear();
    bar.fillStyle(0xe1e8e6).fillRoundedRect(bx, y - 8, bw, 16, 8);
    bar.fillStyle(S.on ? 0x2f8f88 : 0xb8c2c0).fillRoundedRect(bx, y - 8, Math.max(16, bw * S.vol), 16, 8);
    bar.fillStyle(0xffffff).fillCircle(bx + bw * S.vol, y, 15).lineStyle(3, S.on ? 0x2f8f88 : 0x9aa6a4).strokeCircle(bx + bw * S.vol, y, 15);
    pct.setText(Math.round(S.vol * 100) + '%');
  };
  const zone = scene.add.zone(bx + bw / 2, y, bw + 40, 50).setInteractive({ useHandCursor: true }); c.add(zone);
  let drag = false;
  const set = p => { S.vol = Math.max(0, Math.min(1, (p.x - bx) / bw)); paintBar(); saveSettings(); };
  zone.on('pointerdown', (p, lx, ly, ev) => { ev?.stopPropagation?.(); drag = true; set(p); });
  const move = p => { if (drag && c.active) set(p); };
  const up = () => { if (!drag) return; drag = false; if (key === 'sfx') sfx('coin'); };
  scene.input.on('pointermove', move); scene.input.on('pointerup', up);
  c.once('destroy', () => { scene.input.off('pointermove', move); scene.input.off('pointerup', up); });
  paintTog(); paintBar();
}

// 화면 효과: 보통 / 약하게 (번쩍임·흔들림이 불편하거나 기기가 느린 사람용)
function fxRow(scene, c, y) {
  const x0 = W / 2 - 300;
  c.add(txt(scene, x0, y, t('settingsFx'), 26, C.ink).setOrigin(0, 0.5));
  let bs = [];
  const paint = () => {
    bs.forEach(b => b.destroy());
    bs = [[1, t('fxNormal')], [0, t('fxSoft')]].map(([v, label], i) => {
      const on = settings.fx === v;
      return button(scene, x0 + 260 + i * 170, y, 150, 48, label, () => { if (on) return; settings.fx = v; saveSettings(); scene.time.delayedCall(0, () => c.active && paint()); }, { fill: on ? 0x0e4f50 : 0x9aa6a4, size: 22, stroke: on ? 0xf2c14e : undefined });
    });
    c.add(bs);
  };
  paint();
}

// 언어: 누르면 저장하고 게임을 다시 불러온다 (세이브는 그대로, 영업 중이던 하루는 그날 아침부터)
function langRow(scene, c, y) {
  const x0 = W / 2 - 300, cur = getLang();
  c.add(txt(scene, x0, y, t('settingsLang'), 26, C.ink).setOrigin(0, 0.5));
  [['ko', '한국어'], ['en', 'English']].forEach(([l, label], i) => {
    const on = l === cur;
    c.add(button(scene, x0 + 260 + i * 170, y, 150, 48, label, () => {
      if (on) return;
      settings.lang = l; saveSettings();
      setTimeout(() => location.reload(), 150);
    }, { fill: on ? 0x0e4f50 : 0x9aa6a4, size: 22, stroke: on ? 0xf2c14e : undefined }));
  });
  c.add(txt(scene, W / 2, y + 44, t('settingsLangNote'), 15, C.mute).setOrigin(0.5));
}

// 개발자 모드를 켜거나 끈 뒤: 타이틀이면 화면을 다시 불러와 버튼을 바로 반영, 다른 화면이면 설정 창을 다시 열고 안내
function afterDevChange(scene, depth, on) {
  if (scene.scene.key === 'Title') return scene.scene.restart();
  const c = openSettings(scene, depth);
  if (c && on) c.add(txt(scene, W / 2, 96, t('devOnNote'), 20, '#ffe08a').setOrigin(0.5));
}

// 개발자 비밀번호 칸 (키보드가 올라와도 보이게 화면 위쪽에)
function askDevPw(scene, box, depth) {
  const c = scene.add.container(0, 0).setDepth(depth + 200);
  const dim = scene.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.55).setInteractive();
  const g = scene.add.graphics(); g.fillStyle(0xffffff).fillRoundedRect(W / 2 - 280, 40, 560, 300, 20).lineStyle(4, 0x8a2a2a).strokeRoundedRect(W / 2 - 280, 40, 560, 300, 20);
  const msg = txt(scene, W / 2, 236, '', 19, '#c4261f').setOrigin(0.5);
  c.add([dim, g, txt(scene, W / 2, 86, t('devPwTitle'), 28, '#8a2a2a').setOrigin(0.5), msg]);
  const el = scene.add.dom(W / 2, 170).createFromHTML(
    `<input id="pt-devpw" type="password" maxlength="32" autocomplete="off" autocapitalize="off" spellcheck="false" style="width:320px;font:26px ${FONT.replace(/"/g, "'")};padding:10px 16px;border:3px solid #8a2a2a;border-radius:12px;background:#ffffff;color:#10201f;text-align:center;outline:none">`);
  const input = el.node.querySelector('input');
  const unlock = lockScreen(scene.game);
  let busy = false;
  const close = () => { unlock(); el.destroy(); c.destroy(); };
  const ok = async () => {
    if (busy) return; busy = true;
    const r = await unlockDev(input.value);
    busy = false;
    if (r === true) { close(); box.destroy(); scene.settingsBox = null; sfx('coin'); afterDevChange(scene, depth, true); return; }
    input.value = '';
    msg.setText(r === 'locked' ? t('devPwLocked') : t('devPwWrong'));
  };
  input.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); ok(); } });
  c.add(button(scene, W / 2 - 110, 290, 190, 52, t('ok'), ok, { fill: 0x8a2a2a, size: 22 }));
  c.add(button(scene, W / 2 + 110, 290, 190, 52, t('cancel'), close, { fill: 0x5b726f, size: 22 }));
  if (devLockedMs()) msg.setText(t('devPwLocked'));
  keypad(input, { auto: true });
  setTimeout(() => { if (!input.readOnly) input.focus(); }, 50);
}

// 휴대폰 앱: 프리미엄 상점 열기 (광고 제거·VIP 패스·구매 복원이 모두 그 안에 있다)
function shopRow(scene, c, y, depth) {
  c.add(fitIn(txt(scene, W / 2 - 300, y, t(isVip() ? 'vipRowOn' : noAds() ? 'noAdsDone' : 'payRow'), 20, C.ink).setOrigin(0, 0.5), 370, 34));
  c.add(goldCard(scene, W / 2 + 190, y, 220, 38, t('payTitle'), () => openPayShop(scene, depth + 300, bought => {
    if (!bought || !c.active) return;
    c.destroy(); scene.settingsBox = null; openSettings(scene, depth);
  }), { size: 18 }));
}
