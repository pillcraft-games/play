import { t, getLang } from '../i18n.js';
import { W, H, C, txt, button, fitIn } from '../ui.js';
import { makeArt } from '../art.js';
import { waitEarly, needArt, once } from '../artfiles.js';
import { LAYOUT } from '../../data/layout.js';
import { albumAny } from '../systems/album.js';
import { bgm, sfx } from '../audio.js';
import { openSettings } from '../settings.js';
import { DEV } from '../dev.js';
import { ACHS } from '../../data/achievements.js';
import { achCount } from '../systems/achieve.js';
import { openAch } from '../achview.js';
import { endlessOpen, endlessNew } from '../rank.js';
import { hideLoad } from '../loadscreen.js';
import { enterStage, openScript } from '../systems/move.js';
import { HEROINES } from '../../data/love.js';
import { wantGender } from '../gender.js';
import FILES from '../../art/manifest.js';
import { pill, capsule } from '../pills.js';
import { startArtBack } from '../artback.js';
import { premiumPill } from '../payshop.js';
import { feedbackPill } from '../feedback.js';

// 소리 시험 화면(시험판)용 효과음 이름
const SFXKO = { click: '누르기', pick: '약 집기', pill: '알약', packDone: '포장 끝', wrong: '틀림', pour: '시럽 따르기', ok: '맞음', fail: '실패', atc: 'ATC', ding: '띵', coin: '동전', combo: '콤보', door: '문 종', angry: '화남', soldout: '품절', alarm: '경보', heart: '두근', fanfare: '팡파르', cash: '계산', tick: '째깍', stop: '멈춤', goal: '목표', choice: '선택', caption: '장면 제목', crash: '폭락', phone: '전화', coinBig: '큰돈', round: '라운드' };

export class Title extends Phaser.Scene {
  constructor() { super('Title'); }
  // 작은 그림 묶음을 기다린다. 처음 켤 때는 HTML 불러오는 화면(index.html #loading)의 알약 막대를 채운다
  preload() {
    const bar = document.querySelector('#loading .lbar i'), lt = document.querySelector('#loading .lt');
    if (waitEarly(this, p => { if (bar) bar.style.width = Math.max(6, p * 100) + '%'; }) && lt) lt.textContent = t('artLoading');
    else needArt(this, ['logo_' + (getLang() === 'en' ? 'en' : 'ko')]);   // 언어를 바꿔 다시 열 때
  }

  create() {
    if (once(this, 'base')) makeArt(this);
    hideLoad();
    wantGender(this.game, false);   // 타이틀은 남·여 주인공을 나란히: 그림 이름을 원래대로
    bgm('title');
    startArtBack(this.game);
    this.add.image(W / 2, H / 2, 'bg_bomnal');
    // 위쪽 띠는 없애 벚꽃이 다 보이게, 아래쪽은 인물·버튼이 잘 보이게 아래로 갈수록 짙어지는 띠
    const g = this.add.graphics();
    g.fillGradientStyle(0x0b2f30, 0x0b2f30, 0x0b2f30, 0x0b2f30, 0, 0, 0.55, 0.55).fillRect(0, 430, W, 90);
    g.fillStyle(0x0b2f30, 0.55).fillRect(0, 520, W, 200);
    this.makePetals();
    this.makeCrowd();
    this.makeLogo();
    // 게임 시작 → 세이브 슬롯 고르기. 앨범은 모든 슬롯 공통
    capsule(this, W / 2, 530, t('gameStart'), () => this.scene.start('Slots'));
    // 앨범·업적, 그 아래 무한 러시 (봄날약국에서 하루라도 영업하기 전에는 자물쇠)
    const al = albumAny();
    if (al) pill(this, W / 2 - 113, 606, 190, 'heart', t('album'), () => this.scene.start('Album', { from: 'Title' }), 0xe0507e);
    pill(this, W / 2 + (al ? 99 : 0), 606, al ? 218 : 230, 'cup', t('achTitle') + ' ' + achCount() + '/' + ACHS.length, () => openAch(this), 0xe0982a);
    this.endlessButton();
    pill(this, W - 96, 42, 156, 'gear', t('settings'), () => openSettings(this), 0x2f9f94);
    feedbackPill(this, W - 113, 663);   // 버그 신고·건의함
    premiumPill(this, 132, 44);   // 프리미엄 상점 (실제 결제)
    // 시험판이거나 개발자 모드일 때만 (src/dev.js): 3단계를 마친 상태로 3번 칸을 새로 만들어 4단계로 바로 들어간다
    if (DEV.cheats) button(this, 160, 182, 280, 46, t('jump4'), () => this.jump4(), { fill: 0x7a5a2a, size: 19 });
    if (DEV.cheats) button(this, 160, 236, 280, 46, t('soundTest'), () => this.soundTest(), { fill: 0x5a4a8a, size: 19 });
  }

  // 무한 러시: 처음부터 보이고, 영업해 본 단계의 약국만 열린다 (사장님 결정 2026-12-30)
  endlessButton() {
    const open = endlessOpen(), b = pill(this, W / 2, 663, 270, open ? 'bolt' : 'lock', t('endlessTitle'), () => {
      if (open) return this.scene.start('Endless', {});
      sfx('wrong'); this.lockMsg?.destroy();
      const m = this.lockMsg = txt(this, W / 2, 450, t('endlessLock'), 23, '#ffffff', { backgroundColor: '#3a0f1cf0', padding: { x: 20, y: 11 } }).setOrigin(0.5).setDepth(30);
      this.tweens.add({ targets: m, alpha: 0, delay: 2600, duration: 500, onComplete: () => m.destroy() });
    }, open ? 0xe0312b : 0x7d7884, { cream: open ? 0xfff8ec : 0xd9d5dc });
    this.enBtn = b;
    if (open && endlessNew()) {   // 새 약국이 열린 뒤 아직 안 들어가 봤으면 NEW 표시
      const n = txt(this, W / 2 + 122, 641, 'NEW', 17, '#ffffff', { backgroundColor: '#e0982a', padding: { x: 9, y: 3 } }).setOrigin(0.5).setDepth(6);
      this.tweens.add({ targets: n, scale: 1.12, duration: 520, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
  }

  // 시험판에서만: 배경음악·효과음을 하나씩 눌러 들어 본다
  soundTest() {
    const c = this.add.container(0, 0).setDepth(50);
    c.add(this.add.rectangle(W / 2, H / 2, W, H, 0x10201e, 0.94).setInteractive());
    c.add(txt(this, W / 2, 40, t('soundTest'), 30, '#ffffff').setOrigin(0.5));
    c.add(txt(this, 80, 90, t('soundBgm'), 22, '#ffd27a'));
    const now = txt(this, W - 80, 90, '', 20, '#bfe0da').setOrigin(1, 0); c.add(now);
    ['title', 'shop', 'office', 'life', 'wedding', 'fever', 'ready', 'night', 'story', 'love', 'sad'].forEach((n, i) =>
      c.add(button(this, 150 + (i % 5) * 245, 150 + Math.floor(i / 5) * 62, 225, 50, t('snd_' + n), () => { bgm(n); now.setText('♪ ' + t('snd_' + n)); }, { fill: 0x2f6f88, size: 18 })));
    c.add(txt(this, 80, 260, t('soundSfx'), 22, '#ffd27a'));
    ['click', 'pick', 'pill', 'packDone', 'wrong', 'pour', 'ok', 'fail', 'atc', 'ding', 'coin', 'combo', 'door', 'angry', 'soldout', 'alarm', 'heart', 'fanfare', 'cash', 'tick', 'stop', 'goal', 'choice', 'caption', 'crash', 'phone', 'coinBig', 'round'].forEach((n, i) =>
      c.add(button(this, 125 + (i % 7) * 172, 320 + Math.floor(i / 7) * 58, 158, 46, SFXKO[n] || n, () => sfx(n), { fill: 0x5b726f, size: 17 })));
    c.add(button(this, W / 2, 666, 220, 52, t('ok'), () => { c.destroy(); bgm('title'); }, { fill: C.red, size: 22 }));
  }

  jump4() {
    const G = window.ptUseSlot(3, true);
    Object.assign(G, { introDone: 1, name: '민수', day: 60, stageDay: 30, money: 12000000, rep: 4.2, stage: 3, branch: 's3', pharmName: '한마음약국', cleared: 's3', moving: 's4', phase: 'prep' });
    Object.assign(G.hints, { prep: 1, hintRx: 1, hintOtc: 1, top: 1 });
    enterStage(G); window.ptSave?.();
    this.scene.start('Story', { script: openScript(G), vars: { follower: false }, then: { scene: 'Plan4', data: { tab: 'hire' } } });
  }

  // 미니 캐릭터: 왼쪽은 남자 약사와 그 인연들, 오른쪽은 여자 약사와 그 인연들. 통통 튀고, 몇 명은 거리를 오간다
  // 게임 로고: ChatGPT로 그린 로고(art/logo_ko·logo_en)가 있으면 그 그림, 없으면 꾸민 글씨. 빈 빨간 간판(y≈205~325) 자리를 덮게 크게
  makeLogo() {
    const key = 'logo_' + (getLang() === 'en' ? 'en' : 'ko'), Y = 205;
    let logo;
    if (this.textures.exists(key)) {
      const f = this.textures.get(key).getSourceImage(), k = Math.min(820 / f.width, 290 / f.height);
      logo = this.add.image(W / 2, Y, key).setScale(k).setDepth(5);
    } else {
      const [main, sub = ''] = t('title').split(/\s*:\s*/);
      const a = txt(this, 0, -26, main, 84, '#fff8ec', { stroke: '#0e4f50', strokeThickness: 12 }).setOrigin(0.5).setShadow(0, 6, '#06282a', 0, true, true);
      const rw = Math.max(360, sub.length * 30 + 80);
      const rb = this.add.graphics().fillStyle(0xb8325c).fillRoundedRect(-rw / 2 + 6, 30, rw, 50, 25).fillStyle(0xe0507e).fillRoundedRect(-rw / 2, 24, rw, 50, 25).lineStyle(4, 0xffffff).strokeRoundedRect(-rw / 2, 24, rw, 50, 25);
      const b = txt(this, 0, 49, sub, 30, '#ffffff').setOrigin(0.5);
      const hl = this.add.image(-rw / 2 + 4, 30, 'tHeart').setScale(1.6).setAngle(-18), hr = this.add.image(rw / 2 - 4, 30, 'tHeart').setScale(1.6).setAngle(18);
      logo = this.add.container(W / 2, Y, [rb, b, hl, hr, a]).setDepth(5);
    }
    // 처음 켤 때 톡 튀어나오고, 그다음엔 천천히 둥실. 그림 로고면 몇 초마다 빛이 쓱 훑고 별이 반짝인다
    const k = logo.scale, moving = [logo], shine = this.logoShine(logo, key);
    if (shine) moving.push(shine.mask);
    moving.forEach(o => o.setScale(k * 0.5)); logo.setAlpha(0);
    this.tweens.add({ targets: moving, scale: k, duration: 650, ease: 'Back.easeOut' });
    this.tweens.add({ targets: logo, alpha: 1, duration: 400, onComplete: () => {
      this.tweens.add({ targets: moving, y: Y - 5, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      if (shine) shine.start();
    } });
  }

  // 로고 위를 지나가는 빛(로고 모양으로 잘림) + 로고 둘레의 반짝이는 별
  logoShine(logo, key) {
    if (!this.textures.exists(key)) return null;
    if (!this.textures.exists('tShine')) {
      const c = document.createElement('canvas'); c.width = 160; c.height = 8;
      const q = c.getContext('2d'), g = q.createLinearGradient(0, 0, 160, 0);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.35, 'rgba(255,255,255,0.25)'); g.addColorStop(0.5, 'rgba(255,255,255,0.8)'); g.addColorStop(0.65, 'rgba(255,255,255,0.25)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      q.fillStyle = g; q.fillRect(0, 0, 160, 8); this.textures.addCanvas('tShine', c);
    }
    if (!this.textures.exists('tStar')) {
      const g = this.make.graphics({ add: false });
      g.fillStyle(0xffffff).fillPoints([{ x: 12, y: 0 }, { x: 15, y: 9 }, { x: 24, y: 12 }, { x: 15, y: 15 }, { x: 12, y: 24 }, { x: 9, y: 15 }, { x: 0, y: 12 }, { x: 9, y: 9 }], true);
      g.generateTexture('tStar', 24, 24); g.destroy();
    }
    const mask = this.make.image({ x: logo.x, y: logo.y, key, add: false });
    const bar = this.add.image(0, logo.y, 'tShine').setDisplaySize(150, 420).setAngle(22).setDepth(6).setVisible(false);
    bar.setMask(mask.createBitmapMask());
    const start = () => {
      const half = logo.displayWidth / 2 + 120;
      const run = () => { bar.setVisible(true).setX(logo.x - half);
        this.tweens.add({ targets: bar, x: logo.x + half, duration: 1100, ease: 'Sine.easeInOut', onComplete: () => { bar.setVisible(false); this.time.delayedCall(3200, run); } }); };
      run();
      // 별: 로고 둘레 몇 군데에서 번갈아 반짝
      const w = logo.displayWidth, h = logo.displayHeight;
      [[-0.44, -0.42], [0.43, -0.3], [-0.5, 0.05], [0.47, 0.25], [0.05, -0.5]].forEach(([rx, ry], i) => {
        const st = this.add.image(logo.x + rx * w, logo.y + ry * h, 'tStar').setDepth(6).setTint(i % 2 ? 0xfff2b0 : 0xffffff).setScale(0).setAngle(i * 20);
        this.tweens.add({ targets: st, scale: { from: 0, to: 0.9 }, angle: '+=45', duration: 500, yoyo: true, repeat: -1, repeatDelay: 1400 + i * 380, delay: i * 520, ease: 'Sine.easeInOut' });
      });
    };
    return { mask, start };
  }

  makeCrowd() {
    if (!this.textures.exists('tHeart')) { const g = this.make.graphics({ add: false }); g.fillStyle(0xff6a96).fillCircle(6, 6, 6).fillCircle(16, 6, 6).fillTriangle(0.5, 8, 21.5, 8, 11, 20); g.generateTexture('tHeart', 22, 21); g.destroy(); }
    const R = Phaser.Math.Between, walk = id => HEROINES[id].tex + '_walk';
    const ids = r => Object.keys(HEROINES).filter(id => (HEROINES[id].route || 'm') === r && FILES[walk(id)] && this.textures.exists(walk(id)));   // 진짜 그림이 온 인연만 (임시 그림은 빼기)
    const all = [];
    const put = (x, y, key, sc, flip) => {
      const im = this.add.image(x, y, key).setOrigin(0.5, 1).setScale(sc).setFlipX(!!flip); all.push(im);
      this.tweens.add({ targets: im, y: y - R(4, 9), duration: R(380, 560), yoyo: true, repeat: -1, repeatDelay: R(600, 2600), delay: R(0, 2000), ease: 'Sine.easeOut' });
      return im;
    };
    // 뒷줄 먼저 그려야 앞줄이 앞에 온다
    const back = { m: [62, 132, 202, 272, 342], f: [1218, 1148, 1078, 1008, 938] }, front = { m: [44, 122, 200, 278], f: [1236, 1158, 1080, 1002] };
    ['m', 'f'].forEach(r => {
      const L = ids(r), flip = r === 'f';
      L.slice(4, 9).forEach((id, i) => put(back[r][i], 568, walk(id), 0.95, flip).setTint(0xe8e8f0));
      L.slice(0, 4).forEach((id, i) => put(front[r][i], 618, walk(id), 1.1, flip));
    });
    put(395, 622, 'pharm', 1.3, false); put(885, 622, this.textures.exists('pharmF') ? 'pharmF' : 'pharm', 1.3, true);
    // 거리를 천천히 오가는 두 사람
    const pool = [...ids('m'), ...ids('f')];
    const stroll = () => {
      if (!this.sys.isActive() || !pool.length) return;
      const id = pool[R(0, pool.length - 1)], ltr = Math.random() < 0.5, im = this.add.image(ltr ? -30 : W + 30, 468, walk(id)).setOrigin(0.5, 1).setScale(0.8).setFlipX(!ltr);
      this.tweens.add({ targets: im, x: ltr ? W + 30 : -30, duration: R(16000, 22000), onComplete: () => im.destroy() });
      this.tweens.add({ targets: im, y: 464, duration: 260, yoyo: true, repeat: -1 });
    };
    stroll(); this.time.addEvent({ delay: 7000, loop: true, callback: stroll });
    // 가끔 하트가 떠오른다
    this.time.addEvent({ delay: 1400, loop: true, callback: () => {
      const m = all[R(0, all.length - 1)]; if (!m) return;
      const h = this.add.image(m.x + R(-10, 10), m.y - m.displayHeight + 6, 'tHeart').setScale(0.7).setAlpha(0.95);
      this.tweens.add({ targets: h, y: h.y - 46, alpha: 0, scale: 1, duration: 1500, ease: 'Sine.easeOut', onComplete: () => h.destroy() });
    } });
  }

  // 벚꽃잎: 양쪽 벚나무 가지에서 흔들리며 떨어진다. 글자·버튼보다 뒤, 어두운 띠보다 앞
  makePetals() {
    [[0xffc4d6, 0xffe3ec], [0xf7a8c2, 0xffd3e1], [0xffd9e4, 0xfff2f6]].forEach(([a, b], i) => {
      const key = 'petal' + i;
      if (this.textures.exists(key)) return;
      const g = this.make.graphics({ add: false });
      g.fillStyle(a).fillEllipse(8, 6, 15, 10).fillStyle(b).fillEllipse(6, 5, 8, 5);
      g.generateTexture(key, 16, 12); g.destroy();
    });
    const R = Phaser.Math.FloatBetween;
    // 가지 자리 (배경 그림 기준): 왼쪽 나무, 오른쪽 나무
    const spot = () => Math.random() < 0.5 ? [R(0, 260), R(150, 430)] : [R(950, 1280), R(150, 430)];
    const reset = (p, fresh) => {
      const [x, y] = fresh ? [R(0, W), R(150, 640)] : spot();
      Object.assign(p, { vx: R(-28, 6), vy: R(22, 46), ph: R(0, 7), sw: R(0.8, 1.8), spin: R(-1.6, 1.6), flip: R(1.5, 3.5), life: 0 });
      p.img.setPosition(x, y).setScale(R(0.8, 1.35)).setRotation(R(0, 7)).setAlpha(fresh ? R(0.5, 0.95) : 0);
    };
    this.petals = Array.from({ length: 34 }, (_, i) => { const p = { img: this.add.image(0, 0, 'petal' + (i % 3)) }; reset(p, true); return p; });
    // 바람: 가끔 한 번씩 왼쪽에서 바람이 불어 꽃잎이 한꺼번에 흩날린다
    this.gust = 0;
    const blow = () => {
      this.petals.slice(0, 14).forEach(p => { reset(p, false); p.img.setPosition(R(-18, 0), R(140, 620)).setAlpha(0.95); });
      this.tweens.addCounter({ from: 1, to: 0, duration: 3200, ease: 'Quad.easeOut', onUpdate: tw => { this.gust = tw.getValue(); } });
      this.time.delayedCall(Phaser.Math.Between(11000, 16000), blow);
    };
    this.time.delayedCall(Phaser.Math.Between(5000, 8000), blow);
    this.events.on('update', (time, delta) => {
      const dt = Math.min(delta, 50) / 1000;
      for (const p of this.petals) {
        const m = p.img; p.life += dt;
        const gu = this.gust || 0;
        m.x += (p.vx + Math.sin(p.life * p.sw + p.ph) * 22 + gu * 380) * dt;
        m.y += (p.vy - gu * 18) * dt;
        m.rotation += p.spin * (1 + gu * 4) * dt;
        m.scaleY = m.scaleX * (0.35 + 0.65 * Math.abs(Math.cos(p.life * p.flip + p.ph)));   // 뒤집히며 팔랑임
        m.alpha = Math.min(0.95, m.alpha + dt * 1.5, (700 - m.y) / 60);
        if (m.y > 700 || m.x < -20 || m.x > W + 20) reset(p, false);
      }
    });
  }
}
