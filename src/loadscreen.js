// 불러오는 화면 (M27): index.html의 #loading(벚꽃 배경·로고·알약 막대)을 처음 켤 때와 그림을 기다릴 때 함께 쓴다
import { getLang } from './i18n.js';
import { FILES } from './artkeys.js';

const el = () => document.getElementById('loading');
let hideT = 0;
export function setLoad(p) { const i = el()?.querySelector('.lbar i'); if (i) i.style.width = Math.max(6, p * 100) + '%'; }
export function showLoad(text, p = 0) {
  const d = el(); if (!d) return;
  clearTimeout(hideT);
  const lang = getLang() === 'en' ? 'en' : 'ko', im = d.querySelector('.ll'), f = 'art/logo_' + lang + '.webp';   // 도중에 언어를 바꿨으면 로고도 바꾼다
  if (im && !(im.getAttribute('src') || '').startsWith(f)) im.src = f + '?v=' + FILES['logo_' + lang];
  const lt = d.querySelector('.lt'); if (lt) lt.textContent = text;
  const i = d.querySelector('.lbar i'); if (i) { i.style.transition = 'none'; setLoad(p); void i.offsetWidth; i.style.transition = ''; }
  d.style.display = 'flex'; d.style.pointerEvents = 'auto'; void d.offsetWidth; d.style.opacity = '1';
}
export function hideLoad() {
  const d = el(); if (!d) return;
  setLoad(1); d.style.pointerEvents = 'none'; d.style.opacity = '0';
  clearTimeout(hideT); hideT = setTimeout(() => { d.style.display = 'none'; }, 500);
}
