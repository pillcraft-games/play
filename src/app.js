// 휴대폰 앱(Capacitor)에서만 쓰는 것: 안드로이드 뒤로 가기 버튼, 다른 앱으로 가면 영업 자동 일시정지.
// 웹(claude.ai·브라우저)에서는 아무것도 하지 않는다.
import { openSettings } from './settings.js';
import { wake } from './audio.js';
import { freeze } from './fitscreen.js';
import { pausePlay } from './autopause.js';

export const isApp = !!window.Capacitor?.isNativePlatform?.();
const plugin = name => window.Capacitor?.Plugins?.[name];

export function initApp(game) {
  if (!isApp) return;
  document.documentElement.classList.add('app');
  plugin('SystemBars')?.hide?.().catch?.(() => {});   // 아이폰 상태 바 숨김 (안드로이드는 앱 코드에서 숨김)
  const A = plugin('App');
  const top = () => game.scene.getScenes(true).slice(-1)[0];
  const isPlay = s => s && s.scene.key.startsWith('Play') && s.pause;
  A?.addListener('backButton', () => {
    const s = top(); if (!s) return;
    if (s.fbBox?.active) return s.fbBox.shut();   // 건의함 창
    if (s.vipShop?.active) return s.vipShop.shut();   // 프리미엄 상점이 열려 있으면 그것부터
    if (s.settingsBox) { s.settingsBox.destroy(); s.settingsBox = null; return; }
    if (s.helpBox) return s.helpBox.shut();   // 도움말이 열려 있으면 그것부터
    if (isPlay(s)) {
      if (s.overlay && s.overlay.closable !== false && !s.paused) return s.closeOverlay();
      return s.paused ? s.resume() : s.pause();
    }
    if (s.scene.key === 'Title') return A.minimizeApp();
    openSettings(s, 5000);
  });
  // 전화가 오거나 홈 화면으로 가면 영업 중인 하루는 멈춰 둔다
  A?.addListener('pause', () => pausePlay(game));
  // 돌아오면 소리를 다시 켠다 (화면 신호가 늦거나 빠질 때를 대비해 앱 신호로도)
  A?.addListener('resume', () => wake());
  A?.addListener('appStateChange', e => { if (e?.isActive) wake(); });
}

// 이름 입력처럼 키보드가 올라올 때: 화면(WebView) 높이가 줄어도 게임이 따라 작아지지 않게 지금 크기로 고정한다.
// 키보드는 게임 아래쪽을 덮기만 한다. 돌려주는 함수를 부르면 고정을 푼다
export function lockScreen(game) {
  const free = freeze();
  return () => {
    free();
    window.scrollTo(0, 0);   // 아이폰은 키보드를 닫은 뒤 화면이 밀린 채 남기도 한다
    setTimeout(() => { window.scrollTo(0, 0); game.scale.refresh(); }, 300);
  };
}
// 터치 화면(휴대폰·태블릿)인지: 화면 키보드가 가릴 자리를 피해 입력 상자를 위로 올린다
export const touchScreen = () => isApp || navigator.maxTouchPoints > 0;
