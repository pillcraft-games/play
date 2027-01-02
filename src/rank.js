// 무한 러시 기록과 순위 (M21)
// - 내 최고 기록: 기기에 맵마다 저장 (웹·앱 모두)
// - 전 세계 순위(역대·주간): 구글 플레이 게임즈. 안드로이드 앱의 작은 부품 PlayRank(android/.../PlayRank.java)가 다리 역할
// 플레이 콘솔에서 순위표 4개를 만들면 아래 BOARDS에 번호를 넣고, android/.../values/strings.xml의 game_services_project_id에 게임즈 앱 ID를 넣는다
import { store } from './store.js';
import { loadAlbum } from './systems/album.js';
import { DEV } from './dev.js';
import { stageDays } from '../data/stages.js';
import { MAPS } from '../data/endless.js';

const BOARDS = { s1: '', s2a: '', s2b: '', s3: '' };
const KEY = 'pharmacy-tycoon-endless2',   // M24 ROUND제로 규칙이 바뀌어 새로 센다 (예전 기록은 'pharmacy-tycoon-endless'에 그대로 남아 있음)
   SEEN = 'pharmacy-tycoon-ending-seen';
const plug = () => window.PT_FAKE?.PlayRank || window.Capacitor?.Plugins?.PlayRank;
const boards = () => window.PT_FAKE?.boards || BOARDS;

// 영업해 본 단계의 약국만 열린다 (사장님 결정 2026-12-30). 2단계는 두 곳 중 하나만 해 봐도 두 곳 다 열린다
// 결혼 엔딩을 본 사람은 전부 열려 있다 (예전 규칙으로 열었던 사람의 것을 도로 잠그지 않는다)
const PLAYED = 'pharmacy-tycoon-played';   // { 1: 1, 2: 1, new: 1 }
export const markEnding = () => store.set(SEEN, '1');
const sawEnding = () => DEV.cheats || store.get(SEEN) === '1' || Object.keys(loadAlbum().s4 || {}).some(k => k.startsWith('wed_'));
const played = () => { try { return JSON.parse(store.get(PLAYED)) || {}; } catch (e) { return {}; } };
export const mapOpen = m => !!played()[m.stage] || sawEnding();
export const endlessOpen = () => MAPS.some(mapOpen);
export const endlessNew = () => !!played().new;
export const seenNew = () => { const p = played(); if (p.new) { delete p.new; store.set(PLAYED, JSON.stringify(p)); } };
// 그 단계 약국에서 영업을 시작할 때 부른다. 새로 열리면 true
export function markPlayed(stage) {
  const p = played(); if (stage > 3 || p[stage]) return false;
  const was = sawEnding(); p[stage] = 1; if (!was) p.new = 1; store.set(PLAYED, JSON.stringify(p)); return !was;
}
// 예전 저장: 지나온 단계와, 하루라도 넘긴 지금 단계를 해 본 것으로 친다
export function absorbPlayed(G) {
  if (!G?.introDone) return;
  const st = G.stage || 1;
  for (let n = 1; n <= Math.min(3, st); n++) if (n < st || (n === 1 ? G.day > 1 : stageDays(G) > 1)) markPlayed(n);
}

const bests = () => { try { return JSON.parse(store.get(KEY)) || {}; } catch (e) { return {}; } };
export const bestOf = map => bests()[map] || 0;
// 기록 저장. 새 최고 기록이면 true
export function saveBest(map, n) { const b = bests(); if (n <= (b[map] || 0)) return false; b[map] = n; store.set(KEY, JSON.stringify(b)); return true; }

// 순위표를 쓸 수 있는지 (앱 부품 + 순위표 번호)
export const rankOn = map => !!(plug() && boards()[map]);
const call = (p, ms = 8000) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);

export async function signedIn() { try { return !!(await call(plug().isSignedIn())).signedIn; } catch (e) { return false; } }
export async function signIn() { try { return !!(await call(plug().signIn(), 60000)).signedIn; } catch (e) { return false; } }
export async function submit(map, n) { if (!rankOn(map) || n <= 0) return false; try { await call(plug().submit({ board: boards()[map], score: n })); return true; } catch (e) { return false; } }
// span: 'week' | 'all'. 결과 { rows: [{ rank, name, score, me }], me: { rank, score } | null } 또는 null(못 불러옴)
export async function top(map, span) { try { return await call(plug().top({ board: boards()[map], span })); } catch (e) { return null; } }
