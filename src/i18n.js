// 언어: 한국어(원문)와 영어
// 영어는 "한국어 원문 → 영어" 사전으로 옮긴다. 사전의 열쇠는 원문의 짧은 이름표(hash)라서,
// 원문을 고치면 이름표가 바뀌고 그 줄은 다시 번역할 때까지 한국어로 나온다 (tools/i18n/extract.mjs --check 로 확인)
import ko from '../i18n/ko.js';

export const LANGS = ['ko', 'en'];
let lang = 'ko';
let EN = null;                         // 이름표 → 영어
export const getLang = () => lang;
export const setLang = l => { if (LANGS.includes(l)) lang = l; };

const HANGUL = /[가-힣ㄱ-ㅎㅏ-ㅣ]/;
export function hash(s) { let h = 0x811c9dc5; for (let k = 0; k < s.length; k++) { h ^= s.charCodeAt(k); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); }

// 한국어 문자열 하나를 지금 언어로
export const tx = s => (lang === 'ko' || !EN || typeof s !== 'string' || !HANGUL.test(s)) ? s : (EN.get(hash(s)) ?? s);

export const t = (k, v = {}) => String(ko[k] ?? k).replace(/\{(\w+)\}/g, (_, n) => v[n] ?? '');
export const nm = o => (o && (o[lang] || o.ko)) || '';

// 영어 사전 불러오기 (영어를 고른 사람만 받음). 파일 형식: export default String.raw`이름표 영어` 한 줄에 하나, 줄바꿈은 \n
const PARTS = ['ui', 'data', 'items', 'm_intro', 'm_s1', 'm_s2', 'm_s3', 'm_s4', 'm_life', 'm_p1', 'm_p2', 'm_partners', 'f_intro', 'f_s1', 'f_s2', 'f_s3', 'f_life', 'f_partners', 'm21', 'm22'];
export async function loadLang() {
  if (lang === 'ko') return;
  EN = new Map();
  const mods = await Promise.all(PARTS.map(p => import(`../i18n/en/${p}.js`).catch(() => ({ default: '' }))));
  for (const m of mods) for (const line of String(m.default).split('\n')) {
    const k = line.indexOf(' '); if (k > 0) EN.set(line.slice(0, k).trim(), line.slice(k + 1).replace(/\\n/g, '\n'));
  }
}

// 데이터 객체 안의 한국어 문자열을 그 자리에서 바꿔 끼운다 (게임을 시작하기 전에 한 번)
export function applyLang(...objs) {
  if (lang === 'ko' || !EN) return;
  const seen = new Set();
  const walk = o => {
    if (!o || typeof o !== 'object' || seen.has(o)) return;
    seen.add(o);
    for (const k of Object.keys(o)) {
      const v = o[k];
      if (typeof v === 'string') { if (HANGUL.test(v)) o[k] = tx(v); }
      else if (v && typeof v === 'object') walk(v);
    }
  };
  objs.forEach(walk);
}
// 화면 문구 묶음(ko.js)도 같은 방법으로
export const applyUi = () => applyLang(ko);
