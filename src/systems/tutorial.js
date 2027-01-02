// 튜토리얼: 엄마가 옆에서 알려 주며 정해진 손님을 차례로 응대한다 (약 찾기 → 알약 → 시럽 → 연고 → 두 분 연달아 → 집중 모드 → 배속)
// 도움말의 '연습 다시 하기'로 다시 할 수 있다 (scene.replay: 끝나면 하던 곳으로)
import { t, tx } from '../i18n.js';
import { W, H, C, txt, button } from '../ui.js';
import { B } from '../../data/balance.js';
import { comboBonus } from './economy.js';
import { sfx, bgm } from '../audio.js';
import { resume } from '../scenes/Slots.js';

const has = (s, f) => s.tray.some(f);

// lines: 엄마 대사 (클릭해서 넘김) → spawn 손님 등장 → todo(scene, tutorial): 지금 해야 할 일과 화살표 위치
export const STEPS = [
  { lines: ['자, 오늘 하루는 엄마가 옆에서 봐 줄게.', '약국 일은 딱 세 가지야. 약 찾고, 약 만들고, 약 건네고!'] },
  {
    lines: ['어머, 단골 박 여사님 오셨네. 말풍선을 보면 뭘 찾으시는지 알 수 있어.'],
    spawn: { type: 'otc', look: 6, items: [{ kind: 'otc', ref: 'malgeun', status: 'todo' }] },
    todo: s => has(s, i => i.ref === 'malgeun')
      ? { say: '잘 찾았어! 이제 할머니나 투약구를 눌러서 건네드려.', at: 'cust' }
      : { say: '"눈·외용" 코너를 눌러서 맑은눈 인공눈물을 찾아 와.', at: 'otc_eye' },
  },
  {
    lines: ['이번엔 처방 손님이야. 위쪽에 주문표가 생기지? 내과 처방, 알약 2일치.', '알약은 조제실 "손 조제"에서 만들어. 예시랑 똑같이, 일수만큼 포를 채우면 돼.', '한 번도 안 틀리면 PERFECT! 팁도 더 받아.'],
    spawn: { type: 'rx', clinic: 'im', look: 0, items: [{ kind: 'oral', ref: 2, packs: 2, combo: ['p', 'w'], status: 'todo' }] },
    todo: s => has(s, i => i.kind === 'oral')
      ? { say: '잘했어! 이제 손님이나 투약구를 눌러서 건네드려.', at: 'cust' }
      : { say: '"손 조제"를 눌러서 알약을 담아 봐.', at: 'hand' },
  },
  {
    lines: ['소아과 처방이네. 아이들 약은 시럽이 많아.'],
    spawn: { type: 'rx', clinic: 'ped', look: 4, items: [{ kind: 'syrup', ref: 'fever', ml: 4, status: 'todo' }] },
    todo: s => has(s, i => i.kind === 'syrup')
      ? { say: '딱 맞게 따랐네! 손님이나 투약구를 눌러서 건네드려.', at: 'cust' }
      : { say: '"시럽"에서 해열 시럽을 고르고, 버튼을 꾹 눌러 4mL에서 손을 떼. 노란 줄에 딱 맞으면 PERFECT!', at: 'syrup' },
  },
  {
    lines: ['연고 같은 외용제는 만들 필요 없이 챙기기만 하면 돼.'],
    spawn: { type: 'rx', clinic: 'im', look: 3, items: [{ kind: 'ext', ref: 'oint', status: 'todo' }] },
    todo: s => has(s, i => i.kind === 'ext')
      ? { say: '좋아, 손님이나 투약구를 눌러서 건네드리자.', at: 'cust' }
      : { say: '"외용제" 선반에서 연고를 챙겨.', at: 'ext' },
  },
  {
    lines: ['이번엔 두 분이 같이 오셨네. 한 분씩 하면 오래 걸려.', '약을 먼저 다 모아 들고, 두 분께 연달아 건네 봐. 약은 여섯 개까지 들 수 있어.'],
    combo: true,
    spawn: [
      { type: 'otc', look: 2, items: [{ kind: 'otc', ref: 'sulsul', status: 'todo' }] },
      { type: 'rx', clinic: 'im', look: 5, items: [{ kind: 'ext', ref: 'oint', status: 'todo' }] },
    ],
    todo: (s, T) => T.wants('otc') && !has(s, i => i.ref === 'sulsul')
      ? { say: '먼저 "소화·변비" 코너에서 소화술술을 챙겨. 아직 건네지 말고!', at: 'otc_digest' }
      : T.wants('rx') && !has(s, i => i.kind === 'ext')
        ? { say: '이제 "외용제" 선반에서 연고도 챙겨.', at: 'ext' }
        : { say: T.custs.length > 1 ? '다 모았다! 이제 한 분씩 눌러서 연달아 건네 봐.' : '바로 이어서 한 분 더!', at: 'cust' },
  },
  {
    lines: ['봤지? 연달아 건네면 콤보! 이어 갈수록 보너스가 커져.', '약을 건네고 PERFECT를 하면 오른쪽 아래 집중 게이지도 차. 오늘은 엄마가 꽉 채워 줄게!'],
    focus: true,
    spawn: { type: 'rx', clinic: 'im', look: 1, items: [{ kind: 'oral', ref: 5, packs: 5, combo: ['p', 'w'], status: 'todo' }] },
    todo: s => has(s, i => i.kind === 'oral')
      ? { say: '5일치가 눈 깜짝할 새에 끝났지? 이제 건네드려.', at: 'cust' }
      : s.focus?.on
        ? { say: '이제 "손 조제"로! 한 포만 만들면 나머지는 저절로 채워져.', at: 'hand' }
        : { say: '오른쪽 아래에서 빛나는 "집중!"을 눌러 봐.', at: 'focus' },
  },
  {
    lines: ['집중 모드는 8초 동안이야. 발도 빨라지고 팁은 2배! 바쁠 때 아껴 뒀다 써.', '하나 더! 위쪽에 배속 버튼이 있어. 손님이 뜸해서 심심하면 빠르게, 너무 몰리면 느리게 바꾸면 돼.'],
    speed: true,
    todo: s => s.speed === 1
      ? { say: '위쪽에서 "▶ 1x"를 눌러 봐. 누를 때마다 1배, 1.2배, 1.5배로 바뀌어.', at: 'speed' }
      : { say: '빨라졌지? 한 번 더 눌러서 1.5배까지 올려 봐.', at: 'speed' },
  },
  {
    lines: [
      '하루를 시작부터 끝까지 1.5배로 하면, 그날 받은 팁과 콤보 보너스의 10%를 더 받아. 손이 익으면 해 봐!',
      '마지막으로 몇 가지만. 말풍선 아래 초록 막대가 손님 인내심이야. 다 떨어지면 화내고 가 버려.',
      '엉뚱한 약을 건네면 평판이 떨어지고. 평판이 좋아야 손님이 늘어.',
      '자, 이 정도면 됐다. 헷갈리면 일시정지의 "도움말"에서 언제든 다시 볼 수 있어.',
    ],
  },
];

export class Tutorial {
  constructor(scene) {
    this.s = scene; this.k = -1; this.block = true; this.cust = null; this.custs = []; this.combo = 0;
    const s = scene;
    this.box = s.add.container(0, 0).setDepth(1150);   // '○○ 챙김' 문구(1100)보다 앞
    const g = s.add.graphics();
    // 대사창은 위쪽(간판 자리)에 둔다: 아래쪽 손님·약사를 가리지 않게
    const Y = 166, BH = 112;
    g.fillStyle(0x0b2f30, 1).fillRoundedRect(150, Y, 980, BH, 16).lineStyle(3, 0xe0312b).strokeRoundedRect(150, Y, 980, BH, 16);
    this.face = s.add.image(215, Y + BH, 'mom_s').setOrigin(0.5, 1).setScale(0.3);
    this.face.setCrop(0, 0, 360, 360);
    this.name = txt(s, 280, Y + 14, t('mom'), 22, '#ff8a80');
    this.text = txt(s, 280, Y + 44, '', 23, '#ffffff', { wordWrap: { width: 800 }, lineSpacing: 4 });
    this.next = txt(s, 1100, Y + BH - 20, '▼', 22, '#7fd3c6').setOrigin(0.5);
    this.stepTx = txt(s, 1110, Y + 26, '', 18, '#9fc9c3').setOrigin(1, 0.5);   // 3 / 6
    const z = s.add.zone(640, Y + BH / 2, 980, BH).setInteractive({ useHandCursor: true });
    z.on('pointerdown', (p, lx, ly, ev) => { ev.stopPropagation(); this.click(); });
    this.box.add([g, this.face, this.name, this.text, this.next, this.stepTx, z]);
    // 엄마 대사 중에는 화면 어디를 눌러도 다음 대사로 (맨 위 상태 줄은 빼고)
    this.catcher = s.add.zone(W / 2, (50 + H) / 2, W, H - 50).setDepth(940).setInteractive();
    this.catcher.on('pointerdown', (p, lx, ly, ev) => { ev.stopPropagation(); this.click(); });
    // 화살표: 컨테이너 위치는 매 프레임 바꾸고, 안쪽 삼각형만 위아래로 통통 튄다
    this.arrow = s.add.container(0, 0).setDepth(1160).setVisible(false);
    const tri = s.add.triangle(0, 0, -20, -30, 20, -30, 0, 4, 0xe0312b).setStrokeStyle(3, 0xffffff);
    this.arrow.add(tri);
    s.tweens.add({ targets: tri, y: 12, yoyo: true, repeat: -1, duration: 380 });
    // 두 번째 화살표: 건넬 때 투약구도 함께 가리킴
    this.arrow2 = s.add.container(0, 0).setDepth(1160).setVisible(false);
    const tri2 = s.add.triangle(0, 0, -20, -30, 20, -30, 0, 4, 0xe0312b).setStrokeStyle(3, 0xffffff);
    this.arrow2.add(tri2);
    s.tweens.add({ targets: tri2, y: 12, yoyo: true, repeat: -1, duration: 380 });
    this.skipBtn = button(s, W - 130, 25, 220, 40, t('skipTutorial'), () => this.finish(), { fill: 0x000000, size: 18, room: { l: 0, r: 20, down: 92 } }).setDepth(990).setAlpha(0.7);
    this.step();
  }

  step() {
    this.k++;
    const st = STEPS[this.k];
    if (!st) { sfx('goal'); return this.finish(); }
    this.lines = [...st.lines]; this.cust = null; this.custs = [];
    const n = STEPS.slice(0, this.k + 1).filter(x => x.todo).length, m = STEPS.filter(x => x.todo).length;
    this.stepTx.setText(st.todo ? n + ' / ' + m : '');
    this.showLine();
  }

  showLine() {
    this.block = true; this.arrow.setVisible(false);
    this.text.setText(this.lines.shift()); this.next.setVisible(true);
    this.face.setTexture('mom_s');
  }

  click() {
    if (!this.block || this.done) return;
    sfx('click');
    if (this.lines.length) return this.showLine();
    const st = STEPS[this.k];
    if (!st) return;
    if (!st.todo) return this.step();
    this.block = false; this.next.setVisible(false);
    if (st.speed) return;
    this.combo = 0;
    this.custs = [].concat(st.spawn).map(p => this.s.spawnPreset(p)); this.cust = this.custs[0];
    if (st.focus) this.s.practiceFocus();
  }

  // 아직 약을 기다리는 손님이 있나 (손님 종류로)
  wants(type) { return this.custs.some(c => c.d.type === type); }
  // 배속을 배우는 동안에만 배속 버튼이 눌린다. 1.5배가 되면 다음으로 (연습이라 저장된 배속은 바꾸지 않는다)
  get speeding() { return !!STEPS[this.k]?.speed && !this.block && this.s.speed < 1.5; }
  onSpeed(v) { if (v === 1.5) this.s.time.delayedCall(1100, () => { this.s.setSpeed(1, true); this.step(); }); }
  // 집중 모드를 배우는 동안: 버튼을 누르기 전에는 작업대로 못 간다
  get lock() { return !!STEPS[this.k]?.focus && !this.block && !!this.cust && !this.s.focus?.on; }

  onServe(c) {
    if (!this.custs.includes(c)) return;
    const st = STEPS[this.k];
    this.custs = this.custs.filter(x => x !== c); this.cust = this.custs[0] || null;
    if (st.combo) { this.combo++; this.s.fx.combo(this.combo, comboBonus(this.combo, B)); if (this.combo > 1) sfx('combo', this.combo); }
    if (this.cust) return;
    if (st.focus) { this.s.focus.left = 0; this.s.G.hints.focus = 1; bgm('shop'); }
    this.s.time.delayedCall(st.combo ? 1500 : 700, () => { if (st.combo) { this.s.fx.breakCombo(); this.s.G.hints.g_combo = 1; } this.step(); });
  }

  onWrong() { this.face.setTexture('mom_x'); this.text.setText(t('tutWrong')); this.s.time.delayedCall(1600, () => this.face.setTexture('mom_s')); }

  update() {
    this.box.setVisible(!this.s.overlay);
    const catching = this.block && !this.done && !this.s.overlay;
    if (this.catcher.input.enabled !== catching) this.catcher.input.enabled = catching;
    this.arrow2.setVisible(false);
    const st = STEPS[this.k];
    if (this.block || !this.cust && !st?.speed) { this.arrow.setVisible(false); return; }
    const todo = st.todo(this.s, this), say = tx(todo.say);
    if (this.text.text !== say && this.face.texture.key !== 'mom_x') this.text.setText(say);
    let x, y;
    this.arrow.setAngle(todo.at === 'speed' ? 180 : 0);
    if (todo.at === 'cust') {
      if (this.cust.state !== 'wait') { this.arrow.setVisible(false); return; }
      x = this.cust.spr.x; y = this.s.bubY(this.cust) - 80;
      this.arrow2.setPosition(this.s.CX, 450).setVisible(!this.s.overlay);
    } else if (todo.at === 'speed') { x = this.s.hSpeed.parentContainer.x - 20; y = 60; }   // 위쪽 띠의 버튼을 아래에서 가리킨다
    else if (todo.at === 'focus') { x = this.s.focusBtn.x - 20; y = H - 92; }
    else { x = this.s.ST[todo.at].x; y = 300; }
    this.arrow.setPosition(x, y).setVisible(!this.s.overlay);
  }

  finish() {
    if (this.done) return;
    this.done = true;
    this.s.cameras.main.fadeOut(400, 0, 0, 0);
    this.s.cameras.main.once('camerafadeoutcomplete', () => this.s.replay ? resume(this.s, this.s.G) : this.s.scene.start('Story', { script: 'introEnd' }));
  }
}
