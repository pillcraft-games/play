// 처음 실행할 때 언어 고르기 (게임보다 먼저, 화면 위에 HTML로 띄움)
// 흐린 봄날약국 배경 + 꽃잎, 가운데 로고 카드 두 장. 로고는 코드에 담긴 작은 그림(src/logodata.js)이라 인터넷이 느려도 늘 같이 나온다
// (예전에는 art/logo_en을 이 화면이 뜬 뒤에야 받기 시작해 영어 로고만 한참 빈칸이었다). 둘 다 안 되면 꾸민 글씨로 대신한다
const CSS = `
#pt-lang{position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden;
  font-family:Jua,"Noto Sans KR",sans-serif;background:#f6dde6}
#pt-lang .bg{position:absolute;inset:-30px;background:url(art/bg_bomnal.webp) center/cover;filter:blur(7px) saturate(1.1);transform:scale(1.05)}
#pt-lang .veil{position:absolute;inset:0;background:radial-gradient(ellipse at center,rgba(255,246,249,.35),rgba(255,236,243,.75))}
#pt-lang .ask{position:relative;font-size:clamp(17px,calc(3.2*var(--vh)),24px);color:#0e4f50;margin-bottom:calc(2.4*var(--vh));text-shadow:0 2px 0 #fff,0 0 12px #fff}
#pt-lang .row{position:relative;display:flex;gap:min(calc(3*var(--vw)),36px);align-items:stretch}
#pt-lang .card{width:min(calc(40*var(--vw)),420px);padding:calc(2.6*var(--vh)) 22px calc(2.4*var(--vh));border:0;border-radius:28px;cursor:pointer;background:rgba(255,255,255,.93);
  box-shadow:0 10px 32px rgba(120,40,70,.22),inset 0 0 0 4px #fff;display:flex;flex-direction:column;align-items:center;justify-content:space-between;
  font:inherit;transition:transform .18s ease,box-shadow .18s ease;-webkit-tap-highlight-color:transparent}
#pt-lang .card:hover,#pt-lang .card:focus-visible{transform:translateY(-6px);box-shadow:0 16px 40px rgba(120,40,70,.3),inset 0 0 0 4px #fff;outline:none}
#pt-lang .card:active{transform:scale(.97)}
#pt-lang .card.rec{box-shadow:0 10px 32px rgba(120,40,70,.22),inset 0 0 0 4px #f3c74a}
#pt-lang .logo{width:100%;height:min(calc(28*var(--vh)),200px);display:flex;align-items:center;justify-content:center}
#pt-lang .logo img{max-width:100%;max-height:100%;filter:drop-shadow(0 4px 6px rgba(14,79,80,.25))}
#pt-lang .fb{display:flex;flex-direction:column;align-items:center;gap:calc(1*var(--vh))}
#pt-lang .fb b{font-weight:400;font-size:clamp(26px,calc(6*var(--vh)),46px);color:#fff8ec;
  text-shadow:-3px -3px 0 #0e4f50,3px -3px 0 #0e4f50,-3px 3px 0 #0e4f50,3px 3px 0 #0e4f50,0 -3px 0 #0e4f50,0 3px 0 #0e4f50,-3px 0 0 #0e4f50,3px 0 0 #0e4f50,0 7px 0 #0e4f50,0 9px 12px rgba(6,40,42,.35);line-height:1.1;text-align:center}
#pt-lang .fb i{font-style:normal;font-size:clamp(14px,calc(3*var(--vh)),22px);color:#fff;background:#e0507e;border:3px solid #fff;border-radius:999px;padding:.3em 1em;
  box-shadow:4px 4px 0 #b8325c}
#pt-lang .go{margin-top:calc(2*var(--vh));font-size:clamp(20px,calc(4.4*var(--vh)),30px);color:#fff;padding:.35em 1.4em;border-radius:999px;background:#2f8f88;box-shadow:0 4px 0 #1d6a64}
#pt-lang .card.rec .go{background:#e0507e;box-shadow:0 4px 0 #b8325c}
#pt-lang .note{position:relative;margin-top:calc(2.4*var(--vh));font-size:clamp(12px,calc(2.2*var(--vh)),15px);color:#5b4650;text-shadow:0 1px 0 #fff}
#pt-lang .petal{position:absolute;top:calc(-6*var(--vh));width:14px;height:10px;border-radius:70% 0 70% 0;background:#ffc4d6;opacity:.9;animation:ptfall linear infinite}
@keyframes ptfall{to{transform:translate(calc(-18*var(--vw)),calc(112*var(--vh))) rotate(540deg)}}
@media (prefers-reduced-motion:reduce){#pt-lang .petal{display:none}}
`;

const FALLBACK = { ko: ['약국 타이쿤', '약사의 연애는 조제 중'], en: ['Pharmacy Tycoon', 'Rx for Love'] };

export async function pickLang() {
  const LOGO = await import('./logodata.js').then(m => m.LOGO).catch(() => ({}));
  return new Promise(res => {
    const en = /^en/i.test(navigator.language || '');
    const box = document.createElement('div');
    box.id = 'pt-lang';
    const card = (l, label, rec) => `<button class="card${rec ? ' rec' : ''}" data-l="${l}">
        <span class="logo"><img src="${LOGO[l] || `art/logo_${l}.webp`}" alt="${FALLBACK[l].join(' : ')}"></span>
        <span class="go">${label} ▶</span></button>`;
    let petals = '';
    for (let i = 0; i < 14; i++) petals += `<span class="petal" style="left:${(i * 7.3 + 6) % 100}%;animation-duration:${7 + (i * 1.7) % 6}s;animation-delay:-${(i * 2.3) % 9}s;transform:scale(${0.7 + (i % 4) * 0.15})"></span>`;
    box.innerHTML = `<style>${CSS}</style><div class="bg"></div><div class="veil"></div>${petals}
      <div class="ask">언어를 골라 주세요 · Choose your language</div>
      <div class="row">${card('ko', '한국어', !en)}${card('en', 'English', en)}</div>
      <div class="note">설정에서 언제든 바꿀 수 있어요 · You can change this anytime in Settings</div>`;
    // 로고 그림이 아직 없으면 꾸민 글씨로
    box.querySelectorAll('.logo img').forEach(img => img.addEventListener('error', () => {
      const [a, b] = FALLBACK[img.closest('.card').dataset.l];
      img.parentNode.innerHTML = `<span class="fb"><b>${a}</b><i>${b}</i></span>`;
    }));
    box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; box.remove(); res(b.dataset.l); });
    document.body.appendChild(box);
  });
}
