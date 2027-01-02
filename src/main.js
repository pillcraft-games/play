import './perf.js';
import { B } from '../data/balance.js';
import ko from '../i18n/ko.js';
import { OTC, SYRUPS, EXTS, CORNERS, CLINICS, PILLS } from '../data/items.js';
import { LAYOUT } from '../data/layout.js';
import { W, H } from './ui.js';
import { sharpen } from './hires.js';
import { initFit, bindGame, initTopTouch } from './fitscreen.js';
import { initAutoPause } from './autopause.js';
import { store } from './store.js';
import { Title } from './scenes/Title.js';
import { Slots } from './scenes/Slots.js';
import { Play } from './scenes/Play.js';
import { Result } from './scenes/Result.js';
import { Story } from './scenes/Story.js';
import { Prep, Clear } from './scenes/Prep.js';
import { freshStock, ensureStock } from './systems/stock.js';
import { SHOP, LISTINGS, OLD_DECOR } from '../data/shop.js';
import { NEWS } from '../data/events.js';
import { GOALS } from './systems/goals.js';
import { STEPS } from './systems/tutorial.js';
import { Album } from './scenes/Album.js';
import { freshLove, freshHeroine } from './systems/love.js';
import { absorbSave } from './systems/album.js';
import { absorbPlayed } from './rank.js';
import { HEROINES, GIFTS, ALBUM_SLOTS, LOVE } from '../data/love.js';
import { STAFF, STAFF_TALK, WORKERS, PHARM, applicantOf, pharmIdOf } from '../data/staff.js';
import { PlayTop } from './scenes/PlayTop.js';
import { Plan4 } from './scenes/Plan4.js';
import { Week4 } from './scenes/Week4.js';
import { Life } from './scenes/Life.js';
import { Ending } from './scenes/Ending.js';
import { Endless } from './scenes/Endless.js';
import { MAPS } from '../data/endless.js';
import { ACHS } from '../data/achievements.js';
import { TEXTS, HINT_REPLIES } from '../data/story/texts.js';
import { REVIEWS, REVIEWERS } from '../data/reviews.js';
import { LETTERS } from '../data/letters.js';
import { PREF } from '../data/giftpref.js';
import { SEASONS, WEATHERS, GREET } from './systems/weather.js';
import { KINDS } from './systems/stock.js';
import { ensureLife } from './systems/life.js';
import { STATS, ACTS, HOMES, CARS, DATES } from '../data/life.js';
import { PARTNERS, REUNION } from '../data/partners.js';
import { freshS4 } from './systems/hr.js';
import { PEOPLE, ROLES } from '../data/people4.js';
import { NEWS4, OPEN4, BUNDLES, LEVELS, INVEST, EVENTS4 } from '../data/events4.js';
import { INCIDENTS, FOLLOWS4 } from '../data/incidents4.js';
import { ALL_STORY, ALL_WHO, ALL_LINES } from '../data/story/index.js';
import { hookGender, wantGender } from './gender.js';
import { setLang, getLang, loadLang, applyLang, applyUi } from './i18n.js';
import { DATA } from './langdata.js';
import { pickLang } from './langpick.js';
import { settings, saveSettings, reloadSettings } from './audio.js';
import { initApp, isApp } from './app.js';
import { initAds } from './ads.js';
import { seedFirsts } from './systems/firsts.js';

// 저장 v4: 세이브 슬롯 3개. 슬롯마다 따로 저장하고, 지금 슬롯 번호는 G.slot
// v4에서 추가: stage·branch(약국), pharmName(내가 지은 약국 이름), staff(직원), moving(이전 중인 매물)
// v2·v3 저장(예전 한 칸 저장)은 처음 실행할 때 슬롯 1로 옮긴다
export const SLOTS = 3;
const slotKey = n => 'pharmacy-tycoon-slot-' + n;
const OLD = ['pharmacy-tycoon-save-v3', 'pharmacy-tycoon-save-v2'];
const fresh = (slot = null) => ({ v: 4, slot, gender: 'm', day: 1, money: B.startMoney, rep: B.rep.start, owned: {}, hints: { cv: 1 }, name: '', introDone: 0,
  stock: freshStock(B), pending: null, used: null, phase: 'play', totalRevenue: 0, cleared: null, ramp: 1,
  stage: 1, branch: null, pharmName: '', staff: null, pharmacist: null, layout: null, moving: null, s4: null,
  news: null, sale: null, deal: null, visit: null, nextVisit: 3, goal: null, love: freshLove() });
function norm(s) {
  if (!s || ![2, 3, 4].includes(s.v)) return null;
  const base = fresh(s.slot ?? null);
  const out = { ...base, ...s, v: 4 };
  if (s.v === 2) { out.owned = {}; out.phase = 'play'; }
  out.owned = out.owned || {}; out.hints = out.hints || {};
  if (!s.hints?.cv) seedFirsts(out);   // M26 전 저장: 이미 써 본 기능 안내는 건너뛴다
  // M21: 없어진 '약국 꾸미기'를 산 저장은 쓴 돈을 돌려준다 (준비 모드에서 한 번 알림)
  if (out.owned.decor > 0) { const back = OLD_DECOR.slice(0, out.owned.decor).reduce((a, b) => a + b, 0); out.money += back; out.decorRefund = (out.decorRefund || 0) + back; out.owned.decor = 0; }
  out.stock = ensureStock(out.stock, B);
  // 연애(M3) 이전 저장: 초롱 첫 방문을 다음 영업일로, 이미 이전했으면 못 만남
  if (!s.love) {
    out.love = freshLove();
    if (out.day > LOVE.firstDay) out.love.chorong.visitDay = out.day;
    if (out.cleared) out.love.chorong.gone = true;
  }
  for (const id in HEROINES) out.love[id] = { ...freshHeroine(id), ...(out.love[id] || {}) };
  // 3단계 난이도표(RAMP3)가 생기기 전 저장: 다음 영업을 이 약국 1일째로 다시 센다
  if (!s.ramp) { out.ramp = 1; if (out.stage === 3) out.stageDay = out.day; }
  if (out.stage === 4) out.s4 = { ...freshS4(), ...(s.s4 || {}) };
  if (out.s4) ensureLife(out.s4);
  // 이전 계약만 하고 상가 약국 편이 없던 저장: 다음에 이어 할 때 이전 스토리부터
  if (out.cleared && (out.stage || 1) === 1 && !out.moving) out.moving = out.cleared;
  return out;
}
// 저장은 store.js를 거친다 (브라우저 + 로그인했으면 클라우드)
const read = k => { try { return JSON.parse(store.get(k)); } catch (e) { return null; } };
const write = (k, v) => store.set(k, JSON.stringify(v));
const loadSlot = n => { const g = norm(read(slotKey(n))); if (g) g.slot = n; return g; };

// 예전 한 칸 저장 → 슬롯 1 (슬롯이 하나도 없을 때만)
function migrate() {
  if ([1, 2, 3].some(n => read(slotKey(n)))) return;
  for (const k of OLD) { const g = norm(read(k)); if (g) { g.slot = 1; write(slotKey(1), g); return; } }
}

function start(data) {
  const absorb = () => { for (let n = 1; n <= SLOTS; n++) { const g = loadSlot(n); absorbSave(g); absorbPlayed(g); } };
  migrate(); absorb();
  const G = norm(data) || fresh();
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    width: W, height: H,
    backgroundColor: '#0e4f50',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    fps: { target: 60, forceSetTimeOut: !!window.ptForceTimeout },  // 자동 테스트용
    loader: { imageLoadType: 'HTMLImageElement' },   // 그림 파일(art/)은 <img>로 불러온다
    dom: { createContainer: true },   // 이름 입력창
    audio: { noAudio: true },   // 소리는 src/audio.js가 직접 낸다 (Phaser 소리 장치를 따로 만들지 않음: 아이폰은 소리 장치 수가 제한됨)
    scene: [Title, Slots, Story, Play, PlayTop, Result, Prep, Clear, Album, Plan4, Week4, Life, Ending, Endless],
    render: { mipmapFilter: 'LINEAR_MIPMAP_LINEAR' },   // 큰 그림을 작게 보여 줄 때 거칠어지지 않게
    callbacks: { preBoot: g => g.registry.set('G', G), postBoot: sharpen },
  });
  // 여자 주인공 편이면 주인공 그림을 바꿔 끼운다 (저장을 바꿀 때마다)
  hookGender(game);
  const onG = (p, v) => wantGender(game, v?.gender === 'f');
  game.registry.events.on('setdata-G', onG); game.registry.events.on('changedata-G', onG);
  const cur = () => game.registry.get('G');
  window.ptSlots = () => Array.from({ length: SLOTS }, (_, i) => loadSlot(i + 1));
  // 슬롯 고르기: 저장이 있으면 불러오고, 없거나 makeNew면 새 게임
  window.ptUseSlot = (n, makeNew = false, gender = 'm') => {
    const g = (!makeNew && loadSlot(n)) || fresh(n);
    g.slot = n; if (makeNew) g.gender = gender === 'f' ? 'f' : 'm';
    game.registry.set('G', g);
    if (makeNew) write(slotKey(n), g);
    return g;
  };
  window.ptSave = () => { const g = cur(); if (g?.slot) write(slotKey(g.slot), g); };
  // 저장된 상태로 되돌리기 (일시정지 → 타이틀로: 그날 아침부터 다시)
  window.ptReload = () => { const g = cur(); if (g?.slot) game.registry.set('G', loadSlot(g.slot) || fresh(g.slot)); };
  // 무한 러시용 임시 판: 저장 칸 없음(slot null → ptSave가 아무것도 안 함), 재고 넉넉히, 안내 끔
  window.ptEndless = (m, who) => {
    const g = fresh(null);
    Object.assign(g, { gender: who === 'f' ? 'f' : 'm', endless: 1, stage: m.stage, branch: m.branch, pharmName: m.stage > 1 ? m.ko : '', owned: { atc: m.atc, guide: m.guide || 0 }, layout: m.disp ? { disp: m.disp } : null, introDone: 1, name: ko.defaultName, day: 4, stageDay: -30, rep: 4 });
    for (const k in KINDS) KINDS[k].forEach(x => { g.stock[k][x.id] = 1e7; });
    // 직원·약사는 다 뽑혀 있고 숙련도 최대. 연애는 끈다 (떠난 사이로 두면 선물·호감도 대사가 나오지 않음)
    for (const id in g.love) g.love[id].gone = true;
    if (m.stage >= 2) g.staff = { id: m.stage === 2 ? applicantOf(g) : 'oh', skill: 100, hiredDay: 0, startDay: 0 };
    if (m.stage >= 3) g.pharmacist = { id: pharmIdOf(g), skill: 100, hiredDay: 0, startDay: 0 };
    ['prep', 'hintRx', 'hintOtc', 'top'].forEach(k => { g.hints[k] = 1; });
    game.registry.set('G', g); return g;
  };
  window.ptEndlessEnd = () => { if (cur()?.endless) game.registry.set('G', fresh()); };
  window.ptDeleteSlot = n => { store.del(slotKey(n)); if (cur()?.slot === n) game.registry.set('G', fresh()); };
  window.ptReset = (toTitle = true) => { game.registry.set('G', fresh(cur()?.slot || 1)); window.ptSave(); if (toTitle) game.scene.getScenes(true).forEach(s => s.scene.start('Title')); };
  window.claude?.hot?.snapshot?.(() => cur());
  window.ptGame = game;
  initApp(game); bindGame(game); initTopTouch(game); initAutoPause(game);
  // 클라우드에서 더 최근 저장을 받아 오면 앨범에도 반영 (슬롯 화면은 스스로 다시 그림)
  store.onChange(absorb);
}

// 한글 웹폰트는 글자 묶음별로 나뉘어 있어, 캔버스에 그릴 글자를 미리 받아 둔다
// 대본·데이터 안의 모든 문자열 모으기
const strs = o => typeof o === 'string' ? [o] : Array.isArray(o) ? o.flatMap(strs) : o && typeof o === 'object' ? Object.values(o).flatMap(strs) : [];
const makeSample = () => [
  ...strs([ALL_STORY, ALL_WHO, ALL_LINES, HEROINES, GIFTS, ALBUM_SLOTS, STAFF, STAFF_TALK, WORKERS, PHARM, PEOPLE, ROLES, NEWS4, OPEN4, INCIDENTS, FOLLOWS4, BUNDLES, LEVELS, INVEST, EVENTS4, STATS, ACTS, HOMES, CARS, DATES, PARTNERS, REUNION, MAPS, ACHS, TEXTS, HINT_REPLIES, REVIEWS, REVIEWERS, LETTERS, PREF, SEASONS, WEATHERS, GREET]),
  ...Object.values(ko),
  ...[...OTC, ...SYRUPS, ...EXTS, ...CORNERS, ...Object.values(CLINICS)].map(x => x.ko),
  ...STEPS.flatMap(s => s.lines), ...PILLS.map(p => p.ko),
  ...SHOP.flatMap(s => [s.ko, s.desc, ...(s.levels || []).map(l => l.desc)]), ...strs(LISTINGS),
  ...NEWS.flatMap(n => [n.ko, n.desc]), ...GOALS.map(g => g.ko), '✔✖✕○❤→%◆⌨○♥✎●▲▼◀▶월화수목금토',
  LAYOUT.name, '손 조제 시럽 외용제 종 ✔✕✖★▼▶ 0123456789₩−+:· 잘 찾았어 이제 할머니를 눌러서 건네드려 딱 맞게 따랐네 손님께 좋아 건네드리자 눈 외용 코너를 맑은눈 인공눈물을 찾아 와 손 조제를 알약을 담아 봐 시럽에서 해열 시럽을 고르고 버튼을 꾹 눌러 4mL에서 손을 떼 외용제 선반에서 연고를 챙겨 투약구 ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
].join('');
// 언어 정하기 → (영어면) 사전 받아 데이터 바꿔 끼우기 → 글꼴 → 게임 시작
(async () => {
  initFit();   // 화면이 세로면 눕힌다 (게임이 뜨기 전부터)
  if (isApp) { await store.ready; reloadSettings(); }   // 앱: 기기 저장소부터 읽고 시작
  try {
    // 시험용: window.PT_LANG가 있으면 고르기 화면 없이 그 언어로 (저장하지 않음)
    if (window.PT_LANG) setLang(window.PT_LANG);
    else { if (!settings.lang) { settings.lang = await pickLang(); saveSettings(); } setLang(settings.lang); }
    await loadLang();
    applyUi(); applyLang(...DATA);
    document.documentElement.lang = getLang();
  } catch (e) { console.warn('lang', e); }
  await Promise.race([document.fonts.load('400 20px Jua', makeSample()), new Promise(r => setTimeout(r, 4000))]).catch(() => {});
  // 불러오는 화면: 고른 언어의 로고·문구로 바꾸고, 타이틀 화면이 뜨면 사라진다 (src/scenes/Title.js)
  const ld = document.getElementById('loading');
  if (ld) { ld.querySelector('.ll')?.setAttribute('src', 'art/logo_' + getLang() + '.webp'); const lt = ld.querySelector('.lt'); if (lt) lt.textContent = getLang() === 'en' ? 'Opening the pharmacy…' : '약국 문 여는 중…'; }
  if (window.claude?.hot?.ready) window.claude.hot.ready(start);
  else start(window.claude?.hot?.data ?? null);
  setTimeout(() => initAds(), 1500);   // 휴대폰 앱에서만: 광고 준비·동의 창·산 기록 확인 (웹은 아무것도 안 함)
})();
