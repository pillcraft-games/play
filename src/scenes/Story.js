// 대사 장면 엔진: data/story/*.js 대본을 재생한다
import { needArt } from '../artfiles.js';
import { storyKeys } from '../artneeds.js';
import { swapWords } from '../gender.js';
import { ALL_STORY as STORY, ALL_WHO as WHO, SHARED } from '../../data/story/index.js';
import { clampAff, finishEpisode } from '../systems/love.js';
import { markAlbum, markS4 } from '../systems/album.js';
import { drawRing } from '../pills.js';
import { epAff, epDone, PARTNERS } from '../systems/life.js';
import { HEROINES, LOVE } from '../../data/love.js';

// 엄마 대사 분기용: 연애 루트를 끝내고 약국을 옮기며 헤어졌는지
// parted: 바로 앞 약국(또는 지금 떠나는 약국)에서 헤어짐, partedAny: 한 번이라도 헤어짐
function partedVars(G) {
  const bye = Object.keys(G?.love || {}).filter(id => G.love[id]?.done && G.love[id]?.gone && HEROINES[id]);
  return { parted: bye.some(id => HEROINES[id].stage >= (G.stage || 1) - 1), partedAny: bye.length > 0 };
}
import { listingOf } from '../../data/shop.js';
import { LAYOUT } from '../../data/layout.js';
import { t, getLang } from '../i18n.js';
import { W, H, C, FONT, txt, button } from '../ui.js';
import { bgm, sfx } from '../audio.js';
import { lockScreen, touchScreen } from '../app.js';
import { keypad } from '../keypad.js';
import { ensureArt4 } from '../art4.js';
import { ensureArt5, ensureWed } from '../art5.js';

const BOX = { x: 40, y: 520, w: 1200, h: 180 };
const PLATE = { kids: 0xe08a2a, sewmom: 0x8a5a9a, toast: 0xc9802a, gdad: 0x5a6a8a, p: 0xe0507e, taeo: 0x3f6a9a, manager: 0xd0508a, phb: 0x2f5a9a, stb: 0x2f8f78, hero: 0x2f8f88, mom: 0xe0312b, boss: 0x5a6470, news: 0x1d3a6a, snews: 0x1d3a6a, senior: 0x5a6470, chorong: 0xe0507e, minjun: 0xe08a2a, dasom: 0xe8743a, hansol: 0x4a8a4a,
  jiwoo: 0x3f9a7a, sophie: 0x4a78b8, halmoni: 0x8a5a4a, yunseul: 0x3a5a9a, guest: 0x6a7a78, yubin: 0x3f7fd0, hyunseo: 0xd0742a, jeongsuk: 0x9a6a3a, chaea: 0xe07a2a, hayun: 0x6a5ac0, kid: 0xe08a2a, tv: 0x1d3a6a,
  haejun: 0xc4382e, taemin: 0x3a6ac8, jeongwoo: 0x2a7a4a, yunho: 0x5a4ac0, seojin: 0x3a8a9a, geonwoo: 0x1f4f8a, ethan: 0xd0607a, jihan: 0x4a5a6a, daeun: 0xd0508a };
// 오른쪽에 서는 인물 (말할 때 오른쪽 그림이 밝아짐)
const RIGHT = ['daeun', 'mom', 'boss', 'chorong', 'yubin', 'hyunseo', 'jeongsuk', 'chaea', 'hayun', 'jiwoo', 'yunseul', 'guest', 'sophie', 'halmoni', 'p', 'sewmom', 'toast', 'gdad', 'taeo', 'manager', 'phb', 'stb'];
// 배경 속 간판 글자 위치 [y, 글자 크기, x(없으면 가운데), 글자색, 정해진 글자]
const SIGN = { bg_bomnal: [266, 54], bg_closing: [153, 46, 553], bg_night: [233, 54, 633], bg_station: [266, 54], bg_apt: [266, 54], bg_medical: [339, 48, 655], bg_univ: [431, 42, 639],
  // 약국이 아닌 간판: 다섯째 값이 정해진 글자(i18n 키), 넷째는 글자색
  bg_bank: [235, 42, 634, '#ffffff', 'signBank'], bg_plaza: [314, 29, 640, '#ffffff', 'signExit'], bg_market: [218, 38, 640, '#8a3a24', 'signMarket'], bg_exam: [234, 40, 640, '#2f4a7a', 'signExam'] };
// 여자 주인공 편에서 공통 장면을 읽을 때 바꾸는 낱말 (엄마가 부르는 말, 친구 이름 등)
// 경로('chorong.firstServed')로 저장값 읽기
const getPath = (o, p) => p.split('.').reduce((a, k) => a?.[k], o);

export class Story extends Phaser.Scene {
  constructor() { super('Story'); }
  preload() { const d = this.sys.settings.data || {}, f = (d.gender || this.registry.get('G')?.gender) === 'f'; needArt(this, storyKeys(d.script || 'intro', f, d.vars)); }   // 이 화면에 필요한 큰 그림만 기다린다

  // then: 끝나고 갈 곳 ('Prep' 같은 장면 이름 | { script, ... } 다음 대본 | { scene, data })
  // love: { id, ep } 이 에피소드를 다 보면 기록, replay: 다시 보기(호감도 변화 없음)
  // as: 앨범 다시 보기에서 쓸 { name, shop } (그 이야기를 볼 때의 주인공·약국 이름)
  // vars: 사람마다 달라지는 장면의 값 { who: 이름, p: 그림 이름, 그 밖의 조건 }. 대본에서는 {who}, '@p_s'
  create({ script = 'intro', then = null, love = null, replay = false, as = null, vars = null, gender = null } = {}) {
    this.G = this.registry.get('G');
    this.script = script; this.then = then; this.love = love; this.replay = replay; this.as = as;
    this.vars = { ...partedVars(this.G), ...(vars || {}) };
    const fr = (gender || this.G?.gender) === 'f', key = fr && STORY[script + '_f'] ? script + '_f' : script;
    this.swap = fr && key === script && SHARED.has(script);   // 여자 편인데 따로 쓴 대본이 없는 공통 장면: 낱말만 바꾼다
    this.queue = [...STORY[key]];
    // 4단계 그림은 필요할 때 처음 한 번 그린다
    if (/"@|"l_|"bg_(univ|office|hall|abroad|gym|climb|store|clinic|bar|cafe|river)"|heroJ|taeo|daeun|manager/.test(JSON.stringify(this.queue))) { ensureArt4(this); ensureArt5(this); }
    if (this.vars.wed) ensureWed(this, this.vars.wed);
    bgm(love ? 'love' : 'story');   // 히로인 이야기는 달콤한 곡, 그 밖은 가벼운 곡 (대본의 { bgm } 노드로 바꿀 수 있음)
    this.i = 0; this.typing = null; this.full = '';
    this.done = false; this.mode = null; this.inputEl = null;   // 씬을 다시 시작할 때 초기화
    this.input.keyboard.enableGlobalCapture();

    this.bgImg = this.add.image(W / 2, H / 2, 'bg_bomnal').setDepth(0).setAlpha(0);
    this.bgLabel = txt(this, 640, 238, '', 52, '#ffffff').setOrigin(0.5).setDepth(1);
    this.slots = {
      l: this.add.image(300, 640, 'hero_n').setOrigin(0.5, 1).setDepth(2).setVisible(false),
      r: this.add.image(980, 640, 'mom_n').setOrigin(0.5, 1).setDepth(2).setVisible(false),
    };
    const g = this.add.graphics().setDepth(10);
    g.fillStyle(0x0b2f30, 0.98).fillRoundedRect(BOX.x, BOX.y, BOX.w, BOX.h, 18);
    g.lineStyle(3, 0x2f8f88).strokeRoundedRect(BOX.x, BOX.y, BOX.w, BOX.h, 18);
    this.plate = this.add.container(BOX.x + 30, BOX.y - 22).setDepth(11);
    this.plateBg = this.add.graphics();
    this.plateTx = txt(this, 20, 22, '', 26, '#ffffff').setOrigin(0, 0.5);
    this.plate.add([this.plateBg, this.plateTx]);
    this.body = txt(this, BOX.x + 40, BOX.y + 40, '', 28, '#ffffff', { wordWrap: { width: BOX.w - 90 }, lineSpacing: 10 }).setDepth(11);
    this.more = txt(this, BOX.x + BOX.w - 40, BOX.y + BOX.h - 30, '▼', 24, '#7fd3c6').setOrigin(0.5).setDepth(11).setVisible(false);
    this.tweens.add({ targets: this.more, y: '+=6', yoyo: true, repeat: -1, duration: 400 });
    this.capLayer = this.add.container(0, 0).setDepth(30).setVisible(false);
    const cbg = this.add.rectangle(W / 2, H / 2, W, H, 0x000000);
    this.capTx = txt(this, W / 2, H / 2 - 20, '', 52, '#ffffff').setOrigin(0.5);
    this.capSub = txt(this, W / 2, H / 2 + 44, '', 24, '#9fc9c2').setOrigin(0.5);
    this.capLayer.add([cbg, this.capTx, this.capSub]);
    this.ui = this.add.container(0, 0).setDepth(40);
    const skip = button(this, W - 110, 40, 180, 46, t('skip'), () => this.skip(), { fill: 0x000000, size: 20, room: { l: 30, r: 20, down: 100 } });
    skip.setAlpha(0.6).setDepth(50);

    this.input.on('pointerdown', (p, over) => { if (!over.length) this.advance(); });
    this.input.keyboard.on('keydown', ev => {
      if (this.inputEl) return;
      if (ev.code === 'Space' || ev.code === 'Enter') this.advance();
    });
    this.cameras.main.fadeIn(400, 0, 0, 0);
    this.next();
  }

  heroName() { return this.as?.name || this.G.name || t('defaultName'); }
  shopName() { return this.as?.shop || this.G.pharmName || listingOf(this.G.moving || this.G.branch)?.defName || t('defaultShop'); }
  fill(s) { if (this.swap) s = swapWords(String(s)); return String(s).replace(/\{(\w+)\}/g, (m, k) => this.vars[k] ?? m).replaceAll('{name}', this.heroName()).replaceAll('{pharmacy}', LAYOUT.name).replaceAll('{shop}', this.shopName()); }

  // 다음 노드 실행. 대사·선택·입력·자막에서 멈춘다
  next() {
    while (this.i < this.queue.length) {
      const n = this.queue[this.i++];
      if (n.if) { this.queue.splice(this.i, 0, ...((n.if in this.vars ? this.vars[n.if] : getPath(this.G.love, n.if)) ? n.then : n.else) || []); continue; }
      if (n.bgm) bgm(n.bgm);
      if (n.sfx) sfx(n.sfx);
      if (n.bg) this.setBg(n.bg);
      if ('l' in n) this.setSlot('l', n.l);
      if ('r' in n) this.setSlot('r', n.r);
      if ('aff' in n) this.addAff(n.aff);
      if (n.fx) this.effect(n.fx);
      if (n.cap) return this.caption(n);
      if (n.input) return this.askName(n);
      if (n.choice) return this.choose(n);
      if (n.t) return this.say(n);
    }
    this.finish();
  }

  setBg(key) {
    if (key[0] === '@') key = this.vars[key.slice(1)] || 'bg_cafe';
    const old = this.bgImg;
    this.bgImg = this.add.image(W / 2, H / 2, key).setDepth(0).setAlpha(0);
    this.tweens.add({ targets: this.bgImg, alpha: 1, duration: 350, onComplete: () => old.destroy() });
    // 약국 간판 글자 (배경마다 간판 위치가 다름)
    // 상가 약국 이야기(2단계 히로인, 새 약국 배경)는 내가 지은 약국 이름, 그 밖에는 봄날약국
    const at = SIGN[key];
    const mine = ['bg_station', 'bg_apt', 'bg_medical', 'bg_univ'].includes(key) || (this.love && HEROINES[this.love.id]?.stage >= 2) || /^(stage[234]|ep_)/.test(this.script);
    this.bgLabel.setText(at ? (at[4] ? t(at[4]) : mine ? this.shopName() : LAYOUT.name) : '');
    if (at) this.bgLabel.setPosition(at[2] ?? 640, at[0]).setFontSize(at[1]).setColor(at[3] || '#ffffff');
  }

  setSlot(s, key) {
    const im = this.slots[s];
    if (!key) { im.setVisible(false); return; }
    const was = im.visible;
    im.setTexture(key.replace(/^@([a-z]+)/, (m, k) => this.vars[k] || 'guest')).setVisible(true);
    if (!was) { im.setAlpha(0).y = 670; this.tweens.add({ targets: im, alpha: 1, y: 640, duration: 250 }); }
  }

  say(n) {
    this.mode = 'say';
    const who = n.who ? this.fill(WHO[n.who]) : '';
    this.plate.setVisible(!!who);
    if (who) {
      this.plateTx.setText(who);
      const w = this.plateTx.width + 40, col = PLATE[n.who] ?? 0x2f8f88;
      this.plateBg.clear().fillStyle(col).fillRoundedRect(0, 0, w, 44, 10);
    }
    // 말하는 쪽은 밝게, 듣는 쪽은 어둡게
    const side = n.who === 'hero' ? 'l' : RIGHT.includes(n.who) || HEROINES[n.who] ? 'r' : null;
    for (const k of ['l', 'r']) this.slots[k].setTint(!side || side === k ? 0xffffff : 0x8a8a8a);
    if (n.shake) this.cameras.main.shake(300, 0.012);
    this.body.setColor(who ? '#ffffff' : '#cfe7e2');
    this.full = this.fill(n.t);
    // 영어는 낱말 단위로 줄을 바꾸므로, 한 글자씩 찍을 때 낱말이 줄을 넘나들지 않게 줄바꿈을 먼저 정해 둔다
    if (getLang() === 'en') this.full = this.body.getWrappedText(this.full).join('\n');
    this.body.setText('');
    this.more.setVisible(false);
    let k = 0;
    this.typing?.remove();
    this.typing = this.time.addEvent({
      delay: getLang() === 'en' ? 18 : 28, repeat: this.full.length - 1,
      callback: () => { k++; this.body.setText(this.full.slice(0, k)); if (k >= this.full.length) this.doneTyping(); },
    });
  }

  doneTyping() { this.typing?.remove(); this.typing = null; this.body.setText(this.full); this.more.setVisible(true); }

  advance() {
    if (this.mode === 'say') { if (this.typing) this.doneTyping(); else this.next(); }
    else if (this.mode === 'cap') { this.capLayer.setVisible(false); this.next(); }
  }

  caption(n) {
    this.mode = 'cap';
    this.capTx.setText(this.fill(n.cap)); this.capSub.setText(n.sub ? this.fill(n.sub) : '');
    this.capLayer.setVisible(true).setAlpha(0);
    sfx('caption');
    this.tweens.add({ targets: this.capLayer, alpha: 1, duration: 400 });
  }

  choose(n) {
    this.mode = 'choice';
    this.more.setVisible(false);
    const items = n.choice.map((c, k) => button(this, W / 2, 250 + k * 90, 620, 70, this.fill(c.t), () => {
      sfx('choice');
      items.forEach(b => b.destroy());
      this.queue.splice(this.i, 0, ...(c.then || []));
      this.next();
    }, { fill: 0xffffff, color: C.ink, size: 26, stroke: 0x2f8f88 }).setDepth(45));
  }

  askName(n) {
    this.mode = 'input';
    this.more.setVisible(false);
    this.input.keyboard.disableGlobalCapture();   // 입력창에서 영문·스페이스가 막히지 않게
    const layer = this.add.container(0, 0).setDepth(45);
    // 휴대폰은 화면 키보드가 아래 절반 넘게 가리므로 상자를 위로 올리고, 입력하는 동안 게임 크기를 고정한다
    const dy = touchScreen() ? -140 : 0, unlock = lockScreen(this.game);
    this.events.once('shutdown', unlock);
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.5).fillRect(0, 0, W, H);
    g.fillStyle(0xffffff).fillRoundedRect(W / 2 - 300, 170 + dy, 600, 300, 20);
    // input: 'name' 주인공 이름 | 'pharm' 새 약국 이름
    const pharm = n.input === 'pharm', def = pharm ? this.shopName() : t('defaultName');
    layer.add([g, txt(this, W / 2, 220 + dy, this.fill(n.t), 28, C.houseCss).setOrigin(0.5), txt(this, W / 2, 262 + dy, t(pharm ? 'pharmHint' : 'nameHint'), 18, C.mute).setOrigin(0.5)]);
    const el = this.add.dom(W / 2, 330 + dy).createFromHTML(
      `<input id="pt-name" maxlength="${getLang() === 'en' ? 12 : 6}" autocomplete="off" placeholder="${def}" style="width:360px;font:28px ${FONT.replace(/"/g, "'")};padding:10px 16px;border:3px solid #2f8f88;border-radius:12px;background:#ffffff;color:#10201f;color-scheme:light;text-align:center;outline:none">`);
    el.setDepth(46);
    this.inputEl = el;
    const input = el.node.querySelector('input');
    keypad(input, { auto: true });
    setTimeout(() => { if (!input.readOnly) input.focus(); }, 50);
    const ok = () => {
      const v = input.value.trim().slice(0, getLang() === 'en' ? 12 : 6);
      if (pharm) this.G.pharmName = v || def; else this.G.name = v || def;
      window.ptSave?.();
      el.destroy(); this.inputEl = null; layer.destroy(); okBtn.destroy();
      this.events.off('shutdown', unlock); unlock();
      this.input.keyboard.enableGlobalCapture();
      this.next();
    };
    input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) ok(); e.stopPropagation(); });
    const okBtn = button(this, W / 2, 415 + dy, 200, 56, t('ok'), ok, { fill: C.red, size: 24 }).setDepth(46);
  }

  // 건너뛰기: 이름이 없으면 이름 입력에서 멈추고, 선택지는 첫 번째를 고른다
  skip() {
    if (this.mode === 'input') return;
    this.typing?.remove(); this.typing = null;
    this.capLayer.setVisible(false);
    this.ui.removeAll(true);
    this.children.list.filter(o => o.depth === 45).forEach(o => o.destroy());
    while (this.i < this.queue.length) {
      const n = this.queue[this.i];
      if (n.input && !this.G[n.input === 'pharm' ? 'pharmName' : 'name']) { if (n.bg) this.setBg(n.bg); return this.next(); }
      this.i++;
      if (n.bg) this.setBg(n.bg);
      if ('l' in n) this.setSlot('l', n.l);
      if ('r' in n) this.setSlot('r', n.r);
    }
    this.finish();
  }

  // 선택지 결과 호감도 (다시 보기에서는 바뀌지 않음)
  addAff(d) {
    const id = this.love?.id || 'chorong', h = this.G.love?.[id], p4 = !!PARTNERS[id];
    if (this.replay || (!h && !p4)) return;
    if (!p4) d = Math.round(d * LOVE.choice);
    const now = p4 ? epAff(this.G, id, d) : (h.aff = clampAff(h.aff + d));
    window.ptSave?.();
    const s = d > 0 ? '♥ +' + d : '♥ ±0';
    const o = txt(this, W / 2, 200, s + '   (♥ ' + now + ')', 40, d > 0 ? '#ff5c8a' : '#bfe0da', { stroke: '#ffffff', strokeThickness: 7 }).setOrigin(0.5).setDepth(60);
    this.tweens.add({ targets: o, y: 140, alpha: 0, delay: 700, duration: 1100, onComplete: () => o.destroy() });
  }

  // 연출: heart 하트가 퍼짐, blush 분홍빛 화면
  effect(kind) {
    if (kind === 'heart') sfx('heart');
    // 청혼 반지 (M22)
    if (kind === 'ring') {
      sfx('caption');
      const c = drawRing(this, W / 2, 250, 1.5, this.vars.ringId).setDepth(7).setScale(0);
      this.tweens.add({ targets: c, scale: 1.5, duration: 450, ease: 'Back.out' });
      this.tweens.add({ targets: c, alpha: 0, delay: 4200, duration: 600, onComplete: () => c.destroy() });
      return;
    }
    if (kind === 'blush') {
      const r = this.add.rectangle(W / 2, H / 2, W, H, 0xff8fb0, 0).setDepth(5);
      this.tweens.add({ targets: r, fillAlpha: 0.32, yoyo: true, hold: 600, duration: 500, onComplete: () => r.destroy() });
      return;
    }
    for (let i = 0; i < 22; i++) {
      const h = this.add.image(W / 2 + Phaser.Math.Between(-80, 80), 420, 'heart').setDepth(6).setScale(0.6 + Math.random() * 1.2).setAlpha(0.95);
      this.tweens.add({ targets: h, x: Phaser.Math.Between(80, W - 80), y: Phaser.Math.Between(40, 380), alpha: 0, angle: Phaser.Math.Between(-30, 30), duration: 1400 + Math.random() * 700, ease: 'Cubic.easeOut', onComplete: () => h.destroy() });
    }
  }

  finish() {
    if (this.done) return;
    this.done = true;
    if (this.love && !this.replay) {
      if (PARTNERS[this.love.id]) { epDone(this.G, this.love.id, this.love.ep); markS4(this.script, this.G, this.vars); }
      else if (this.love.ep) { finishEpisode(this.G, this.love.id, this.love.ep); markAlbum(this.love.id, this.love.ep, this.G); }
      if (this.love.bye) { this.G.love[this.love.id].bye = true; markAlbum(this.love.id, 'bye', this.G); }
      window.ptSave?.();
    }
    this.cameras.main.fadeOut(400, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      const nx = this.then;
      if (nx) {
        if (typeof nx === 'string') return this.scene.start(nx, nx.startsWith('Play') ? { tutorial: false } : {});
        if (nx.script) return this.scene.start('Story', nx);
        return this.scene.start(nx.scene, nx.data || {});
      }
      if (this.script === 'intro') this.scene.start('Play', { tutorial: true });
      else if (this.script === 'prepIntro') this.scene.start('Prep');
      else if (this.script === 'stage1Clear') this.scene.start('Clear');
      else { this.G.introDone = 1; window.ptSave?.(); this.scene.start('Play', { tutorial: false }); }
    });
  }
}
