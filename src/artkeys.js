// 그림 이름표만 다루는 순수 규칙 (Phaser 없이: 게임과 tools/art/pack.mjs가 같이 쓴다)
import FILES from '../art/manifest.js';
export { FILES };
// 내용이 똑같은 그림(신부·신랑 사진의 세 표정, 표정이 하나뿐인 사람 등)은 이름순 첫 파일 하나만 불러오고,
// 나머지 이름은 같은 그림을 가리키게 한다 (그림 풀기·그래픽 메모리를 한 번만 씀)
const first = {};
for (const k of Object.keys(FILES).sort()) first[FILES[k]] ??= k;
export const srcOf = k => first[FILES[k]];
const twins = {};
for (const k in FILES) (twins[srcOf(k)] ??= []).push(k);
export const twinsOf = src => twins[src];
// 큰 그림(인물 512×1024, 배경 1280×720)과 창밖 풍경은 필요한 화면에서 불러온다. 타이틀 배경과 작은 그림은 한 묶음(art/early.json)으로 먼저
export const isBig = k => (/^(bg|room|win)_/.test(k) && k !== 'bg_bomnal') || /_[nsxb]$/.test(k);
// 로고와 타이틀 배경은 시작 페이지(index.html)가 이미 따로 받으므로 묶음에서 뺀다
export const isFront = k => k === 'bg_bomnal' || k.startsWith('logo_');
export const earlyKeys = () => Object.keys(FILES).filter(k => srcOf(k) === k && !isBig(k) && !isFront(k)).sort();
// VIP 인연(유라·시헌) 그림은 art/vip.json 한 파일로 묶어, 처음 필요할 때 한 번만 받는다
export const isVip = k => /^[lw]_(yura|siheon)2?_[nsxb]$/.test(k) || k === 'bg_concert' || k === 'bg_airport';
export const vipKeys = () => Object.keys(FILES).filter(k => srcOf(k) === k && isVip(k)).sort();
export const packVer = (keys = earlyKeys()) => { let h = 5381; for (const c of keys.map(k => k + FILES[k]).join()) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
