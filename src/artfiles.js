// 진짜 그림 불러오기: art/manifest.js에 적힌 그림은 파일로, 나머지는 코드로 그린 임시 그림으로 나온다
import { FILES, srcOf, twinsOf, isBig, isVip, vipKeys, earlyKeys, packVer } from './artkeys.js';
import { asSize } from './hires.js';
import { showLoad, setLoad, hideLoad } from './loadscreen.js';
import { t, getLang } from './i18n.js';
import { PAIRS } from './gender.js';
import { OTC, EXTS, SYRUPS, PILLS } from '../data/items.js';

// 파일 크기 → 게임 안 크기 (tools/art/fit.mjs와 같은 규칙). 인물 512×1024, 걷는 인물 128×256
const SIZES = { '512x1024': [360, 500, 360, 720], '128x256': [64, 128] };
// 작은 물건 그림(tools/art/fit.mjs item): 이름으로 게임 안 크기를 정한다 (파일은 두 배 크기)
const ITEMS = [[/^(shop_|gift_)/, [120, 120]], [/^pl_/, [170, 190]], [/^car\d$/, [180, 90]], [/^rxpaper$/, [56, 60]], [/^rxslip$/, [40, 50]], [/^medbag$/, [42, 50]], [/^(oral|powder)$/, [56, 64]], [/^win_/, [280, 200]]];
const itemSize = k => ITEMS.find(([re]) => re.test(k))?.[1];

// 약 그림: 흰 기본 모양(base_*)에 약 색을 곱해 약마다 만든다. 코드로 그린 약 그림보다 먼저 만들어 두면 그쪽은 건너뛴다
function tintDrugs(scene) {
  if (!scene.textures.exists('base_box')) return;
  const make = (key, base, col, w, h) => {
    if (!scene.textures.exists(base)) return;
    const im = scene.textures.get(base).getSourceImage(), c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
    const q = c.getContext('2d'); q.drawImage(im, 0, 0);
    // 흰 부분이 약 색이 되고, 선과 그림자는 그대로 어두움. 색을 조금 밝혀서 곱한다
    const r = (col >> 16) & 255, g = (col >> 8) & 255, b = col & 255, L = v => Math.round(v + (255 - v) * 0.12);
    q.globalCompositeOperation = 'multiply'; q.fillStyle = `rgb(${L(r)},${L(g)},${L(b)})`; q.fillRect(0, 0, c.width, c.height);
    q.globalCompositeOperation = 'destination-in'; q.drawImage(im, 0, 0);
    if (scene.textures.exists(key)) scene.textures.remove(key);
    scene.textures.addCanvas(key, c); asSize(scene, key, w, h);
  };
  OTC.forEach(p => make('otc_' + p.id, 'base_' + p.shape, p.color, 56, 64));
  EXTS.forEach(p => make('ext_' + p.id, 'base_' + p.shape, p.color, 56, 64));
  SYRUPS.forEach(p => make('syr_' + p.id, 'base_syrup', p.color, 56, 72));
  PILLS.forEach(p => make('pill_' + p.id, 'base_' + p.shape, p.color, 56, 64));
}

// 주인공 그림의 남·여 짝 (바꿔 끼우려면 둘 다 있어야 한다)
export const mates = key => PAIRS.filter(p => p.includes(key)).map(([m, w]) => (m === key ? w : m));

/* ---------- 불러오기 (M24) ----------
   · 작은 그림: art/early.json 한 파일로 타이틀 전에 (loadEarly)
   · 큰 그림: 화면마다 preload에서 needArt(this, 이름들)로 그 화면에 필요한 것만 기다린다. 무엇이 필요한지는 src/artneeds.js
   · 나머지는 src/artback.js가 뒤에서 조금씩. 영업 중에는 받아만 두고, 그래픽 카드에 올리는 일은 다른 화면에서 한다 */
const jobs = new Map(), urgent = [], back = [], ready = [];   // jobs: 이름 → { k, p, res, st: 'wait'|'load'|'ready'|'done'|'fail', im }
const LIMIT = 8, BACK = 3; let active = 0, backOn = 0;
const wait = ms => new Promise(r => setTimeout(r, ms));
async function getImage(url) { const im = new Image(); im.decoding = 'async'; await new Promise((ok, no) => { im.onload = ok; im.onerror = no; im.src = url; }); await im.decode?.().catch(() => {}); return im; }

// 받은 그림을 게임에 넣는다. 내용이 같은 다른 이름도 같은 그림을 가리키게 한다
// (여자 편 바꿔 끼우기는 그림이 더해지는 순간 일어나므로, 이름이 아니라 방금 만든 그림을 직접 가리킨다)
function install(game, k, im) {
  const T = game.textures; if (T.exists(k)) return;
  const tex = T.addImage(k, im); if (!tex) return;
  const z = itemSize(k) || SIZES[im.width + 'x' + im.height];
  if (z) asSize({ textures: { get: () => tex, remove: x => T.remove(x), addCanvas: (x, c) => T.addCanvas(x, c) }, game }, k, ...z);
  const real = game.renderer.type === Phaser.WEBGL ? tex : T.get(k); let n = 0;
  for (const t of twinsOf(k)) if (t !== k && !T.exists(t)) { T.list[t] = real; n++; }
  if (n) T.emit('addtexture', '__copies');
}
// VIP 인연 묶음: 처음 필요할 때 한 번만 받고, 실패하면 다음에 다시 시도한다
let vipP = null;
const vipUrl = async k => {
  vipP ??= fetch('art/vip.json?v=' + packVer(vipKeys())).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(e => { vipP = null; throw e; });
  return 'data:image/webp;base64,' + (await vipP).files[k];
};
function finish(game, j) { if (j.im && j.st !== 'done') { install(game, j.k, j.im); j.im = null; } j.st = j.st === 'fail' ? 'fail' : 'done'; j.res(); }
function pump(game) {
  while (active < LIMIT) {
    const quick = urgent.length > 0, k = quick ? urgent.shift() : backOn < BACK && active === backOn ? back.shift() : null;
    if (!k) break;
    const j = jobs.get(k); if (j.st !== 'wait') continue;
    j.st = 'load'; active++; if (!quick) backOn++;
    (async () => {
      const url = `art/${k}.webp?v=${FILES[k]}`;
      for (let i = 0; i < 3 && !j.im; i++) { if (i) await wait(600 * i); j.im = await (isVip(k) ? vipUrl(k).then(getImage) : getImage(url)).catch(() => null); }
      active--; if (!quick) backOn--;
      if (!j.im) { j.st = 'fail'; failed.add(k); twinsOf(k).forEach(t => failed.add(t)); finish(game, j); }
      else if (j.now) finish(game, j); else { j.st = 'ready'; ready.push(j); }
      pump(game);
    })();
  }
}
// 그림 하나 부탁하기. now: 지금 화면이 기다림 (맨 앞 순서로, 받자마자 넣는다)
export function fetchArt(game, key, now = true) {
  const k = srcOf(key); if (!k) return Promise.resolve();
  let j = jobs.get(k);
  if (!j) { if (game.textures.exists(k)) return Promise.resolve(); j = { k, st: 'wait' }; j.p = new Promise(r => { j.res = r; }); jobs.set(k, j); (now ? urgent : back).push(k); }
  else if (now && j.st === 'wait') { const i = back.indexOf(k); if (i >= 0) { back.splice(i, 1); urgent.push(k); } }
  if (now) { j.now = true; if (j.st === 'ready') finish(game, j); }
  pump(game);
  return j.p;
}
// 뒤에서 받아 둔 그림 하나를 게임에 넣는다 (src/artback.js가 한가한 화면에서 부름). 넣은 이름을 돌려준다
export function installOne(game) { while (ready.length) { const j = ready.shift(); if (j.st === 'ready') { finish(game, j); return j.k; } } return null; }
export const backLeft = () => back.length + backOn + ready.filter(j => j.st === 'ready').length;

// 화면의 preload에서: 필요한 큰 그림이 다 올 때까지 화면 열기를 기다린다. 조금 길어지면 불러오기 표시를 띄운다
class Wait extends Phaser.Loader.File {
  constructor(loader, p) { super(loader, { type: 'wait', key: 'wait' + Math.random(), url: '-' }); this.p = p; }
  load() { this.p.then(() => this.loader.nextFile(this, true)); }
  onProcess() { this.onProcessComplete(); }
  addToCache() {}
}
export function needArt(scene, keys) {
  const game = scene.game, todo = [...new Set(keys.map(srcOf).filter(k => k && !game.textures.exists(k) && !failed.has(k)))];
  if (!todo.length) return;
  let n = 0, on = false;
  const ps = todo.map(k => fetchArt(game, k).then(() => { n++; if (on) setLoad(n / todo.length); }));
  scene.load.addFile(new Wait(scene.load, Promise.all(ps)));
  // 처음 켤 때와 같은 불러오는 화면(벚꽃 배경·로고·알약 막대)을 쓴다 (M27)
  const tm = setTimeout(() => { if (n >= todo.length) return; on = true; showLoad(t('artPreparing'), n / todo.length); }, 180);
  scene.load.once('complete', () => { clearTimeout(tm); if (on) hideLoad(); on = false; });
}

// 타이틀 전: 작은 그림 묶음. onP(0~1)
let earlyP = null;
export const earlyDone = game => game.ptEarly === 2;
export function loadEarly(game, onP) {
  return earlyP ??= (async () => {
    let files = {};
    try {
      const r = await fetch('art/early.json?v=' + packVer()); if (!r.ok) throw new Error(r.status);
      const rd = r.body?.getReader?.(), parts = []; let got = 0;
      if (rd) for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; onP?.(Math.min(0.9, got / 1.6e6)); }
      files = JSON.parse(rd ? await new Blob(parts).text() : await r.text()).files;
    } catch (e) { files = {}; }   // 묶음을 못 읽으면 아래에서 한 장씩 받는다
    await Promise.all([fetchArt(game, 'bg_bomnal'), fetchArt(game, 'logo_' + getLang()), ...earlyKeys().map(async k => {
      if (game.textures.exists(k)) return;
      const im = files[k] && await getImage('data:image/webp;base64,' + files[k]).catch(() => null);
      if (im) install(game, k, im); else await fetchArt(game, k);
    })]);
    tintDrugs({ textures: game.textures, game }); onP?.(1); game.ptEarly = 2;
  })();
}
export function waitEarly(scene, onP) { if (earlyDone(scene.game)) return false; scene.load.addFile(new Wait(scene.load, loadEarly(scene.game, onP))); return true; }

// 끝내 못 받은 그림: 코드로 그린 임시 그림을 허락한다
const failed = new Set();

// 안전망: 화면이 미리 부탁하지 않은 큰 그림을 쓰면 빈 자리로 두었다가 도착하면 바꿔 끼운다. (시험에서는 ptArtMiss로 빠뜨린 곳을 찾는다)
window.ptArtMiss = [];
{
  const IP = Phaser.GameObjects.Image.prototype, set0 = IP.setTexture;
  IP.setTexture = function (key, frame, a, b) {
    const T = this.scene?.sys?.textures;
    if (typeof key === 'string' && T && FILES[key] && !T.exists(key) && !failed.has(key)) {
      window.ptArtMiss.push(this.scene.sys.settings.key + ':' + key);
      const game = this.scene.sys.game, bg = /^(bg|room)_/.test(key), hold = bg ? '__holdB' : '__holdP';
      if (!T.exists(hold)) T.createCanvas(hold, bg ? 1280 : 360, bg ? 720 : 500);
      this.ptWant = key;
      Promise.all([key, ...mates(key)].map(k => fetchArt(game, k))).then(() => { if (this.scene && this.ptWant === key && T.exists(key)) { this.ptWant = null; this.setTexture(key); } });
      return set0.call(this, hold);
    }
    this.ptWant = null; return set0.call(this, key, frame, a, b);
  };
}

// 같은 이름의 그림이 이미 있으면 덮어 그리지 않는다 (그리는 함수마다 확인할 필요가 없음)
const P = Phaser.GameObjects.Graphics.prototype, bake = P.generateTexture;
P.generateTexture = function (key, w, h) {
  if (typeof key !== 'string') return bake.call(this, key, w, h);
  if (this.scene.textures.exists(key)) return this;
  if (FILES[key] && !failed.has(key)) return this;   // 파일로 오는 그림
  if (w * h > 128 * 128) return bake.call(this, key, w, h);
  // 작은 그림(약, 걷는 인물)은 두 배로 크게 그려 둔다
  this.setScale(2); bake.call(this, key, w * 2, h * 2); this.setScale(1);
  asSize(this.scene, key, w, h);
  return this;
};

// 한 번만 그리기. 파일로 들어온 그림이 있어도 나머지는 그려야 하므로 그림 이름으로 확인하지 않는다
export function once(scene, what) {
  const g = scene.game, s = g.ptDrawn || (g.ptDrawn = new Set());
  return s.has(what) ? false : !!s.add(what);
}
