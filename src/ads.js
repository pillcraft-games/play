// 광고와 '광고 제거' 결제 (휴대폰 앱에서만. 웹·Steam에서는 아무것도 안 한다)
// 규칙 (사장님 결정 2026-12-26):
//  - 1~3단계: 준비 모드에서 '○일차 영업 시작'을 누를 때, 2일에 한 번 전체 화면 광고
//  - 4단계: '한 주 영업 시작'을 누를 때 매주
//  - 무한 러시: '러시 시작'·'다시 하기'를 누를 때 (2026-12-30)
//  - 광고 사이는 최소 4분. 1단계 처음 3일(연습 기간)은 광고 없음
//  - 인연 이야기는 늘 결산 뒤에 나오고 준비 화면을 거치므로, 이 자리는 이야기와 붙지 않는다
//  - '광고 제거'(한 번 사면 영원히)를 사면 광고가 다시는 안 나온다. 폰을 바꿔도 '구매 복원'으로 되살린다
// 실제 AdMob 번호가 오면 TEST를 false로 바꾸고 REAL에 광고 단위 ID를 넣는다.
// 앱 ID는 AndroidManifest(strings.xml의 admob_app_id)와 iOS Info.plist(GADApplicationIdentifier)에도 바꿔 넣는다
import { store } from './store.js';
import { isApp } from './app.js';
import { holdAudio } from './audio.js';
import { DEV } from './dev.js';

const TEST = true;
const IDS = TEST
  ? { android: 'ca-app-pub-3940256099942544/1033173712', ios: 'ca-app-pub-3940256099942544/4411468910' }   // 구글 공식 시험용 전면 광고
  : { android: '', ios: '' };                                                                              // REAL: AdMob에서 받은 전면 광고 단위 ID
const RID = TEST
  ? { android: 'ca-app-pub-3940256099942544/5224354917', ios: 'ca-app-pub-3940256099942544/1712485313' }   // 구글 공식 시험용 보상형 광고
  : { android: '', ios: '' };                                                                              // REAL: AdMob에서 받은 보상형 광고 단위 ID
export const PRODUCT = 'remove_ads';   // 구글 플레이·앱스토어에 만들 상품 ID (한 번 사는 상품)
export const PRODUCT_VIP = 'unlimited';   // VIP 패스 (광고 제거 포함, VIP 버튼, 남은 날 자동으로)
export const PRODUCT_UP = 'unlimited_upgrade';   // 광고 제거를 이미 산 사람의 VIP 패스 업그레이드 (차액)

const NOADS = 'pharmacy-tycoon-noads', VIPKEY = 'pharmacy-tycoon-vip';
const GAP = 4 * 60 * 1000;
// 시험(window.PT_FAKE)에서는 가짜 플러그인을 쓴다
const plug = n => window.PT_FAKE?.[n] || window.Capacitor?.Plugins?.[n];
const platform = () => window.PT_FAKE?.platform || window.Capacitor?.getPlatform?.() || 'web';
export const adsOn = () => (isApp || !!window.PT_FAKE) && !!plug('AdMob');
export const buyOn = () => (isApp || !!window.PT_FAKE) && !!plug('NativePurchases');
export const isVip = () => store.get(VIPKEY) === '1';
export const noAds = () => store.get(NOADS) === '1' || isVip();   // VIP 패스를 사면 광고도 없다
const setNoAds = () => store.set(NOADS, '1');
const setVip = () => store.set(VIPKEY, '1');
// VIP 기능(VIP 버튼, 남은 날 자동으로)을 쓸 수 있는지: VIP 패스를 샀거나 개발자 모드
export const vipPerks = () => DEV.cheats || isVip();
// 광고 제거만 산 사람: VIP 패스를 업그레이드 상품(차액)으로 살 수 있다
export const canUpgrade = () => store.get(NOADS) === '1' && !isVip();

let ready = false, loading = false, lastAd = 0, started = false;
export const adState = () => ({ ready, lastAd, noAds: noAds() });   // 시험용

// 앱을 켤 때 한 번: 광고 준비, 유럽 등 동의가 필요한 곳은 동의 창, 아이폰은 추적 허용 질문, 산 기록 확인
export async function initAds() {
  if (started) return; started = true;
  refreshPurchase();
  const A = plug('AdMob');
  if (!adsOn() || noAds()) return;
  try {
    await A.initialize({ initializeForTesting: TEST, maxAdContentRating: 'Teen' });
    try {
      const c = await A.requestConsentInfo();
      if (c.status === 'REQUIRED' && c.isConsentFormAvailable) await A.showConsentForm();
    } catch (e) {}
    if (platform() === 'ios') try {
      const t = await A.trackingAuthorizationStatus();
      if (t.status === 'notDetermined') await A.requestTrackingAuthorization();
    } catch (e) {}
    load(); loadReward();
  } catch (e) {}
}

async function load() {
  const A = plug('AdMob'), id = IDS[platform()];
  if (ready || loading || !A || !id || noAds()) return;
  loading = true;
  try { await A.prepareInterstitial({ adId: id, isTesting: TEST, immersiveMode: true }); ready = true; }
  catch (e) { ready = false; setTimeout(() => load(), 60000); }   // 인터넷이 없으면 1분 뒤 다시
  loading = false;
}

// 광고를 띄울 차례인지: G.adDue는 저장마다 '광고 없이 지난 영업 시작 수'
function due(G) {
  if (G.stage === 1 && G.day <= 3) return false;
  const every = G.stage === 4 ? 1 : 2;
  G.adDue = (G.adDue || 0) + 1;
  return G.adDue >= every && Date.now() - lastAd >= GAP;
}

// 영업 시작 버튼에서 부른다. 광고가 나오면 닫힌 뒤에, 아니면 바로 next()
export function adThenStart(G, next) {
  if (DEV.cheats) return next(); // 개발자 모드(사장님 점검용)에서는 광고를 띄우지 않는다
  if (!adsOn() || noAds() || !due(G) || !ready) { if (adsOn() && !noAds()) load(); return next(); }
  G.adDue = 0; show(next);
}
// 무한 러시를 시작할 때. 바로 전 광고에서 4분이 안 지났으면 그냥 시작한다
export function adBeforeRush(next) {
  if (DEV.cheats) return next();
  if (!adsOn() || noAds() || !ready || Date.now() - lastAd < GAP) { if (adsOn() && !noAds()) load(); return next(); }
  show(next);
}
function show(next) {
  const A = plug('AdMob');
  let done = false, subs = [];
  const finish = () => {
    if (done) return; done = true;
    subs.forEach(s => s?.remove?.()); holdAudio(false);
    load();
    next();
  };
  ready = false; lastAd = Date.now(); window.ptAdShown = (window.ptAdShown || 0) + 1;
  holdAudio(true);
  Promise.all([A.addListener('interstitialAdDismissed', finish), A.addListener('interstitialAdFailedToShow', finish)]).then(r => { subs = r; if (done) r.forEach(s => s?.remove?.()); }).catch(() => {});
  A.showInterstitial().catch(finish);
  setTimeout(finish, 120000);   // 안전장치: 2분이 지나도 닫힘 소식이 없으면 그냥 진행
}

/* ---------- 보상형 광고 (M21): 결산에서 '오늘 순이익 2배' ---------- */
// 볼지는 플레이어가 고른다. 광고 제거·VIP 패스를 산 사람과 개발자 모드는 광고 없이 바로 받는다. 웹에는 없다
let rReady = false, rLoading = false;
async function loadReward() {
  const A = plug('AdMob'), id = RID[platform()];
  if (rReady || rLoading || !A?.prepareRewardVideoAd || !id || noAds()) return;
  rLoading = true;
  try { await A.prepareRewardVideoAd({ adId: id, isTesting: TEST, immersiveMode: true }); rReady = true; }
  catch (e) { setTimeout(() => loadReward(), 60000); }
  rLoading = false;
}
// 'free' 바로 받음 · 'ad' 광고 준비됨 · null 지금은 못 씀
export function rewardMode() {
  if (DEV.cheats || (adsOn() && noAds())) return 'free';
  if (!adsOn()) return null;
  if (!rReady) loadReward();
  return rReady ? 'ad' : null;
}
// 개인 시간 다시 채우기: 버튼은 늘 보인다. 광고가 없는 곳(홈 화면 앱·웹)은 'free'로 바로 채우고, 앱에서 광고가 아직 준비 안 됐으면 'wait'
export const refillMode = () => rewardMode() || (adsOn() ? 'wait' : 'free');
// 광고를 끝까지 봤으면 cb(true), 중간에 닫았거나 못 틀었으면 cb(false)
export function watchReward(cb) {
  if (rewardMode() === 'free') return cb(true);
  const A = plug('AdMob');
  if (!rReady) return cb(false);
  let done = false, got = false, subs = [];
  const finish = () => {
    if (done) return; done = true;
    subs.forEach(s => s?.remove?.()); holdAudio(false); lastAd = Date.now();   // 방금 광고를 봤으니 전면 광고 간격을 다시 센다
    loadReward(); cb(got);
  };
  rReady = false; holdAudio(true);
  Promise.all([A.addListener('onRewardedVideoAdReward', () => { got = true; }), A.addListener('onRewardedVideoAdDismissed', () => setTimeout(finish, 150)), A.addListener('onRewardedVideoAdFailedToShow', finish)])
    .then(r => { subs = r; return A.showRewardVideoAd(); }).then(() => { got = true; }).catch(() => finish());
}

/* ---------- 결제: 광고 제거(remove_ads) · VIP 패스(unlimited) ---------- */
const ID = { noads: PRODUCT, vip: PRODUCT_VIP, up: PRODUCT_UP };
const paid = p => p && (platform() !== 'android' || p.purchaseState === 'PURCHASED' || p.purchaseState === '1' || p.purchaseState === 1);
const grant = id => { if (id === PRODUCT) setNoAds(); if (id === PRODUCT_VIP || id === PRODUCT_UP) setVip(); };

// 스토어에 등록된 가격 글자 (예: '₩3,900'). 스토어 규칙상 가격은 스토어가 알려 주는 값을 써야 한다
export async function priceOf(kind) {
  const P = plug('NativePurchases');
  if (!buyOn()) return null;
  try { const { products } = await P.getProducts({ productIdentifiers: [ID[kind]], productType: 'inapp' }); return (products || []).find(x => (x.identifier || x.productIdentifier) === ID[kind])?.priceString || products?.[0]?.priceString || null; }
  catch (e) { return null; }
}

// 결과: 'ok' | 'cancel' | 'fail'
export async function buy(kind) {
  const P = plug('NativePurchases'), id = ID[kind];
  if (!buyOn()) return 'fail';
  try {
    const tr = await P.purchaseProduct({ productIdentifier: id, productType: 'inapp', quantity: 1 });
    if (tr && ((tr.productIdentifier === id && paid(tr)) || platform() === 'ios' || tr.transactionId)) { grant(id); return 'ok'; }
    return 'fail';
  } catch (e) {
    return /cancel/i.test(e?.code || e?.message || '') ? 'cancel' : 'fail';
  }
}
export const buyNoAds = () => buy('noads');
export const buyVip = () => buy(canUpgrade() ? 'up' : 'vip');   // 광고 제거를 샀으면 업그레이드 상품으로

// 구매 복원: 결과 'ok'(산 기록 있음) | 'none' | 'fail'. 광고 제거와 VIP 패스를 함께 되살린다
export async function restoreNoAds() {
  const P = plug('NativePurchases');
  if (!buyOn()) return 'fail';
  try { await P.restorePurchases(); } catch (e) {}
  return (await refreshPurchase()) ? 'ok' : 'none';
}

// 산 기록을 조용히 확인 (앱 켤 때)
async function refreshPurchase() {
  const P = plug('NativePurchases');
  if (!buyOn()) return false;
  try {
    const { purchases } = await P.getPurchases({ productType: 'inapp' });
    for (const p of purchases || []) if (paid(p)) grant(p.productIdentifier);
  } catch (e) {}
  return store.get(NOADS) === '1' || isVip();
}

// 시험용: 4분 간격 기다림 없이 다음 광고를 확인할 때 (게임에서는 부르지 않는다)
export function _resetGap() { lastAd = 0; }
