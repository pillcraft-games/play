// 세이브 슬롯 고르기: 슬롯 3개. 빈 칸은 새 게임, 저장이 있으면 이어서 하기·지우기
import { needArt } from '../artfiles.js';
import { t } from '../i18n.js';
import { W, H, C, txt, won, button } from '../ui.js';
import { LAYOUT, playScene } from '../../data/layout.js';
import { stageOf } from '../../data/stages.js';
import { HEROINES } from '../../data/love.js';
import { dueEpisode, present } from '../systems/love.js';
import { moveStory } from '../systems/move.js';
import { bgm, sfx } from '../audio.js';
import { store } from '../store.js';
import { wantGender, baseKey } from '../gender.js';

// 저장된 진행을 이어서 할 때 어디로 갈지
export function resume(scene, G) {
  if (!G.introDone) return scene.scene.start('Story', { script: 'intro' });
  if (G.moving) return scene.scene.start('Story', moveStory(G, []));   // 이전 계약 뒤 끊겼으면 이전 스토리부터
  if (G.stage === 4) return scene.scene.start(G.phase === 'life' ? 'Life' : 'Plan4', {});
  if (G.phase !== 'prep') return scene.scene.start(playScene(G), { tutorial: false });
  const ep = dueEpisode(G), after = ep ? { script: ep.script, love: { id: ep.id, ep: ep.ep }, then: 'Prep' } : 'Prep';
  if (!G.hints?.prep) return scene.scene.start('Story', { script: 'prepIntro', then: after });
  if (ep) return scene.scene.start('Story', after);
  scene.scene.start('Prep');
}

// 클라우드에서 더 최근 저장이 오면 열려 있는 슬롯 화면을 다시 그린다
let onCloud = null;
store.onChange(() => onCloud?.());

export class Slots extends Phaser.Scene {
  constructor() { super('Slots'); }
  preload() { needArt(this, ['hero_n', 'heroF_n']); }   // 이 화면에 필요한 큰 그림만 기다린다

  create() {
    wantGender(this.game, false);   // 남·여 주인공 그림을 원래 이름으로
    bgm('title');
    this.add.image(W / 2, H / 2, 'bg_bomnal');
    this.add.rectangle(W / 2, H / 2, W, H, 0x0b2f30, 0.72);
    txt(this, W / 2, 64, t('slotTitle'), 44, '#ffffff').setOrigin(0.5);
    txt(this, W / 2, 110, t('slotSub'), 20, '#bfe0da').setOrigin(0.5);
    button(this, 120, 660, 180, 50, t('albumBack'), () => this.scene.start('Title'), { fill: 0x5b726f, size: 22 });
    this.box = this.add.container(0, 0);
    // 저장 위치 표시. 클라우드 연결을 기다리는 동안은 "불러오는 중"
    this.whereTx = txt(this, W - 40, 660, '', 18, '#bfe0da').setOrigin(1, 0.5);
    this.waiting = true;
    store.ready.then(() => { if (!this.sys.isActive()) return; this.waiting = false; this.render(); });
    onCloud = () => { if (this.sys.isActive() && !this.delBox?.active) this.render(); };
    this.time.delayedCall(400, () => { if (this.waiting) this.render(); });
    this.render();
    this.cameras.main.fadeIn(250, 0, 0, 0);
  }

  render() {
    this.box.removeAll(true);
    const w = store.where();
    this.whereTx.setText(this.waiting && w !== 'cloud' ? t('saveLoading') : t('saveWhere_' + w)).setColor(w === 'none' ? '#ff8a80' : '#bfe0da');
    const list = window.ptSlots?.() || [];
    list.forEach((G, i) => {
      const n = i + 1, x = 80 + i * 384, y = 150, w = 352, h = 460, cx = x + w / 2;
      const g = this.add.graphics();
      g.fillStyle(0xffffff, G ? 1 : 0.85).fillRoundedRect(x, y, w, h, 20).lineStyle(3, G ? 0x2f8f88 : 0xc8d0d4).strokeRoundedRect(x, y, w, h, 20);
      g.fillStyle(G ? 0x2f8f88 : 0x9ab0ae).fillRoundedRect(x, y, w, 52, { tl: 20, tr: 20, bl: 0, br: 0 });
      const parts = [g, txt(this, cx, y + 26, t('slotN', { n }), 26, '#ffffff').setOrigin(0.5)];
      if (!G) {
        parts.push(txt(this, cx, y + 200, t('slotEmpty'), 26, C.mute).setOrigin(0.5));
        parts.push(button(this, cx, y + h - 60, 240, 60, t('newGame'), () => this.newGame(n), { fill: C.red, size: 26 }));
      } else {
        const shop = (G.stage || 1) >= 2 ? (G.pharmName || '') : LAYOUT.name;
        const heroes = present(G).filter(x => x.h.met).map(x => '♥ ' + x.def.ko + ' ' + x.h.aff);
        const rows = [
          [(G.gender === 'f' ? '♀ ' : '♂ ') + (G.name || t('defaultName')), 30, C.ink],
          [G.introDone ? t('day', { n: G.day }) + ' · ' + (G.stage === 4 ? t('slotWeek', { n: G.s4?.week || 1 }) : G.phase === 'prep' ? t('slotNight') : t('slotMorning')) : t('slotIntro'), 22, '#0f7a5a'],
          [shop + '  (' + stageOf(G.stage || 1).ko + ')', 21, C.ink],
          [won(G.money), 26, '#c4261f'],
          [heroes.join('  ·  ') || t('slotNoLove'), 19, heroes.length ? '#e0507e' : C.mute],
        ];
        rows.forEach(([s, size, col], k) => parts.push(txt(this, cx, y + 98 + k * 52, s, size, col, { align: 'center', wordWrap: { width: w - 30 } }).setOrigin(0.5)));
        parts.push(button(this, cx, y + h - 92, 260, 60, t('slotGo'), () => this.go(n), { fill: C.red, size: 26 }));
        parts.push(button(this, cx, y + h - 34, 140, 36, t('slotDelete'), () => this.askDelete(n), { fill: 0x5b726f, size: 17 }));
      }
      this.box.add(parts);
    });
  }

  newGame(n) {
    return this.pickGender(n);   // 새 게임마다 남자·여자 주인공을 고른다
  }
  // 새 게임: 누구의 이야기로 시작할지 (남자 약사 / 여자 약사)
  pickGender(n) {
    const c = this.add.container(0, 0).setDepth(100);
    c.add([this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.86).setInteractive(), txt(this, W / 2, 96, t('genderTitle'), 38, '#ffffff').setOrigin(0.5)]);
    [['m', 360, 'hero_n', 0x2f8f88], ['f', 920, 'heroF_n', 0xe0507e]].forEach(([g, x, key, col]) => {
      const gr = this.add.graphics(); gr.fillStyle(0xffffff).fillRoundedRect(x - 230, 140, 460, 500, 22).lineStyle(4, col).strokeRoundedRect(x - 230, 140, 460, 500, 22);
      c.add([gr, this.add.image(x, 452, baseKey(this.game, key, g === 'f')).setOrigin(0.5, 1).setScale(0.58), txt(this, x, 478, t('gender_' + g), 30, C.ink).setOrigin(0.5), txt(this, x, 500, t('genderSub_' + g), 16, C.mute, { align: 'center', wordWrap: { width: 410 } }).setOrigin(0.5, 0)]);
      c.add(button(this, x, 604, 300, 52, t('genderGo'), () => { c.destroy(); this.begin(n, g); }, { fill: col, size: 24 }));
    });
    c.add(button(this, W / 2, 680, 160, 44, t('cancel'), () => c.destroy(), { fill: 0x5b726f, size: 20 }));
  }
  begin(n, gender) {
    const G = window.ptUseSlot(n, true, gender);
    this.cameras.main.fadeOut(300, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => resume(this, G));
  }

  go(n) {
    const G = window.ptUseSlot(n);
    this.cameras.main.fadeOut(300, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => resume(this, G));
  }

  askDelete(n) {
    const c = this.add.container(0, 0).setDepth(100);
    const dim = this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.55).setInteractive();
    const g = this.add.graphics(); g.fillStyle(0xffffff).fillRoundedRect(W / 2 - 300, 240, 600, 220, 18);
    c.add([dim, g, txt(this, W / 2, 300, t('slotDelAsk', { n }), 24, C.ink, { align: 'center', wordWrap: { width: 520 } }).setOrigin(0.5)]);
    c.add(button(this, W / 2 - 110, 400, 180, 56, t('slotDelete'), () => { window.ptDeleteSlot(n); c.destroy(); this.render(); }, { fill: C.red, size: 22 }));
    c.add(button(this, W / 2 + 110, 400, 180, 56, t('cancel'), () => c.destroy(), { fill: 0x5b726f, size: 22 }));
    this.delBox = c;
  }
}
