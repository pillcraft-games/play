import { getLang } from './i18n.js';
// 여자 주인공 편: 주인공·친구 그림을 같은 이름으로 바꿔 끼운다.
// 코드 곳곳에서 'hero_n', 'pharm', 'taeo_s'처럼 그림 이름을 그대로 쓰므로, 이름표만 바꾸면 모두 여자 주인공 그림이 나온다.
// 늦게 그려지는 그림(4단계 차려입은 모습 등)도 그림이 더해질 때마다 다시 맞춘다.
const F = ['n', 's', 'x'];
export const PAIRS = [
  ...F.flatMap(f => [['hero_' + f, 'heroF_' + f], ['heroH_' + f, 'heroFH_' + f], ['heroJ_' + f, 'heroFJ_' + f], ['heroW_' + f, 'heroFW_' + f], ['taeo_' + f, 'daeun_' + f]]),
  ['pharm', 'pharmF'],
];

function fix(game) {
  const T = game.textures, S = game.ptSwapped || (game.ptSwapped = new Set()), want = !!game.ptWantF;
  for (const [m, w] of PAIRS) {
    if (S.has(m) === want || !T.exists(m) || !T.exists(w)) continue;
    T.renameTexture(m, '__swap'); T.renameTexture(w, m); T.renameTexture('__swap', w);
    want ? S.add(m) : S.delete(m);
  }
}

// f: 여자 주인공 편이면 true. 타이틀·세이브 화면은 두 주인공을 다 보여 주므로 false로 되돌린다
export function wantGender(game, f) { game.ptWantF = !!f; fix(game); }
export function hookGender(game) { game.textures.on('addtexture', () => fix(game)); }
// 지금 바꿔 끼운 상태와 상관없이 원래 이름의 그림 (타이틀 화면에서 남·여 주인공을 나란히)
export const baseKey = (game, key, female) => {
  const p = PAIRS.find(([m, w]) => m === key || w === key); if (!p) return key;
  const swapped = game.ptSwapped?.has(p[0]);
  return female ? (swapped ? p[0] : p[1]) : (swapped ? p[1] : p[0]);
};

// 남녀 공통 문장을 여자 주인공 편으로 바꿀 때 쓰는 낱말 짝 (Story 대본·개인 시간 한 줄)
export const SWAP = [['"형, ', '"언니, '], ['거울 속 남자', '거울 속 여자'], ['아들', '딸'], ['장가', '시집'], ['총각', '아가씨'], ['넥타이', '옷깃'], ['사위', '며느리'], ['태오', '다은']];
// 영어판 공통 장면: 번역할 때 성별 낱말을 되도록 피하고, 남는 것만 여기서 바꾼다 (낱말 경계 기준)
export const SWAP_EN = [[/\bson-in-law\b/g, 'daughter-in-law'], [/\bSon\b/g, 'Daughter'], [/\bson\b/g, 'daughter'], [/\bsons\b/g, 'daughters'],
  [/\bTaeo\b/g, 'Daeun'], [/\bman in the mirror\b/g, 'woman in the mirror'], [/\bbachelor\b/g, 'single woman'], [/\bnecktie\b/g, 'collar'], [/\btie\b/g, 'collar'],
  [/\bmy boy\b/g, 'my girl'], [/\bBro,/g, 'Sis,'], [/\bbro\b/g, 'sis'], [/\bdude\b/gi, 'girl']];
export const swapWords = s => getLang() === 'en'
  ? SWAP_EN.reduce((a, [m, f]) => a.replace(m, f), String(s))
  : SWAP.reduce((a, [m, f]) => a.replaceAll(m, f), String(s));
export const forGender = (G, s) => (G?.gender === 'f' ? swapWords(s) : s);
