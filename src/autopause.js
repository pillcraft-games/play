// 자동 일시정지: 폰 화면을 끄거나, 홈으로 나가거나, 다른 앱을 켜면 영업을 멈춰 둔다 (웹·홈 화면 앱·휴대폰 앱 공통)
let last = Date.now();

export function pausePlay(game) {
  const s = game?.scene?.getScenes(true).slice(-1)[0]; if (!s) return;
  if (s.scene.key.startsWith('Play') && s.pause) s.pause();   // 이미 멈췄거나 하루가 끝나는 중이면 스스로 무시한다
  else if (s.scene.key === 'Week4') s.autoPause?.();
}

export function initAutoPause(game) {
  const go = () => pausePlay(game);
  document.addEventListener('visibilitychange', () => { if (document.hidden) go(); last = Date.now(); });
  window.addEventListener('pagehide', go);
  // 신호 없이 폰이 잠들었다 깨어난 경우: 1초마다 도는 시계가 오래 멈췄으면 자리를 비운 것
  setInterval(() => { const now = Date.now(); if (now - last > 10000) go(); last = now; }, 1000);
}
