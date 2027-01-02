import { store } from '../store.js';
// 추억 앨범: 모든 세이브 슬롯을 합쳐 본 이야기를 모은다 (브라우저 저장소에 따로 보관)
// 형식: { 히로인id: { met: true, eps: [1, 2, ...], bye: false, name: '주인공 이름', shop: '약국 이름' } }
const KEY = 'pharmacy-tycoon-album';

export function loadAlbum() {
  try { return JSON.parse(store.get(KEY)) || {}; } catch (e) { return {}; }
}
function saveAlbum(a) { store.set(KEY, JSON.stringify(a)); }

// what: 'met' | 에피소드 번호 | 'bye'. G가 있으면 이름·약국 이름도 기억 (다시 보기에서 씀)
export function markAlbum(id, what, G) {
  const a = loadAlbum(), e = a[id] = a[id] || { met: false, eps: [], bye: false };
  e.met = true;
  if (typeof what === 'number' && !e.eps.includes(what)) e.eps.push(what);
  if (what === 'bye') e.bye = true;
  if (G) { e.name = G.name || e.name; e.shop = G.pharmName || e.shop; }
  e.eps.sort((x, y) => x - y);
  saveAlbum(a);
}

// 예전 세이브의 기록을 앨범으로 옮김 (여러 번 해도 결과가 같음)
export function absorbSave(G) {
  if (!G?.love) return;
  for (const id in G.love) {
    const h = G.love[id];
    if (h.met || h.ep) markAlbum(id, 'met', G);
    for (let k = 1; k <= (h.ep || 0); k++) markAlbum(id, k, G);
    if (h.bye) markAlbum(id, 'bye', G);
  }
}

// 4단계 기록: 만남·재회 장면('mt_민서', 're_초롱'), 개별 이야기('ep_민서_2')와 결혼식('wed_초롱'). vars는 다시 볼 때 쓸 이름들
export function markS4(key, G, vars = null) {
  const a = loadAlbum(), e = a.s4 = a.s4 || {};
  e[key] = { name: G.name, shop: G.pharmName, ...(vars ? { v: { phBoss: vars.phBoss, stBoss: vars.stBoss, phb: vars.phb, stb: vars.stb, bg: vars.bg, myhome: vars.myhome, ...(vars.opt ? { opt: vars.opt } : {}) } } : {}) };
  saveAlbum(a);
}
export const albumAny = () => Object.entries(loadAlbum()).some(([k, e]) => (k === 's4' ? Object.keys(e).length : e.eps?.length));
