// 화면마다 필요한 큰 그림 고르기 (M24). 대본·데이터 글 속의 그림 이름을 훑어 찾으므로, 이야기를 더해도 따로 적을 것이 없다
import { FILES, isBig } from './artkeys.js';
import { mates } from './artfiles.js';
import { ALL_STORY } from '../data/story/index.js';
import { HEROINES } from '../data/love.js';
import { PEOPLE } from '../data/people4.js';
import { PARTNERS, REUNION } from './systems/life.js';
import { partnerTex } from './art5.js';
import { REST, ACTS, HOMES, CARS, DATES } from '../data/life.js';
import { loadAlbum } from './systems/album.js';
import * as DATES4 from '../data/dates4.js';

// 그림 이름 → 큰 그림만. 'chorong'처럼 사람 이름이면 그 사람의 표정 전부
const FACES = {};
for (const k in FILES) { const m = k.match(/^(.*)_[nsxb]$/); if (m) (FACES[m[1]] ??= []).push(k); }
const pick = tok => (FILES[tok] && isBig(tok) ? [tok] : FACES[tok] || []);
const scan = x => (JSON.stringify(x) || '').match(/[A-Za-z][A-Za-z0-9_]*/g) || [];
const faces = (...ids) => ids.flatMap(id => FACES[id] || []);
// 여자 편이면 주인공 그림의 짝도 (둘 다 있어야 바꿔 끼울 수 있다)
const both = (keys, f) => [...new Set(f ? keys.flatMap(k => [k, ...mates(k)]) : keys)];
const isF = G => G?.gender === 'f';
const routeOf = d => d.route || 'm';

// 이야기 한 편. vars.p: 사람마다 달라지는 인물, vars.wed: 결혼하는 사람
export function storyKeys(script, f, vars = {}) {
  const S = f && ALL_STORY[script + '_f'] || ALL_STORY[script] || [], out = [...faces('hero'), 'mom_n'];
  for (const tok of new Set(scan(S))) out.push(...pick(tok));
  if (/"@/.test(JSON.stringify(S))) for (const v of Object.values(vars || {})) if (typeof v === 'string') out.push(...pick(v));
  if (vars?.p) out.push(...pick(vars.p));
  for (const v of Object.values(vars || {})) if (typeof v === 'string' && /^(bg|room)_\w+$/.test(v)) out.push(...pick(v));
  if (vars?.wed) out.push(...faces('w_' + partnerId(vars.wed), 'heroW'), 'bg_wedding');
  return both(out, f);
}
const partnerId = id => String(id).replace(/^l_/, '');

const LIFE_TOKENS = [...new Set(scan([ACTS, HOMES, CARS, DATES, DATES4]))].filter(k => /^(bg|room)_/.test(k));
const heroes = (G, st) => Object.keys(HEROINES).filter(id => routeOf(HEROINES[id]) === (isF(G) ? 'f' : 'm') && (HEROINES[id].stage === st || G.love?.[id]?.met && HEROINES[id].stage < st)).map(id => HEROINES[id].tex);
const WIN = Object.keys(FILES).filter(k => k.startsWith('win_'));
// 화면 하나에 꼭 필요한 것만. 여기 없는 그림(개인 시간의 장소, 새 지원자 등)은 뒤에서 미리 받고, 늦으면 안전망이 도착하는 대로 끼운다
export function sceneKeys(G, scene) {
  const st = G?.stage || 1, s4 = G?.s4, out = [];
  if (st < 4) {
    if (scene === 'Play') out.push('room_' + (st < 2 ? 's1' : G.branch), ...WIN);
    else if (scene === 'Prep') out.push(...faces(...heroes(G, st)), 'hero_n', 'sales_s', { s2a: 'bg_station', s2b: 'bg_apt', s3: 'bg_medical' }[G.branch], ...(st >= 3 ? ['oh_s', 'minjae_s'] : []));
    else out.push('bg_bomnal');
  } else {
    const tex = id => PEOPLE[id]?.tex || 'p4_' + id;
    if (scene === 'Life') out.push(...faces('heroH', ...Object.keys(s4?.life?.love || {}).map(partnerTex)), HOMES[s4?.life?.home || 0]?.bg);
    else out.push(scene === 'Week4' ? 'bg_big' : 'bg_office', 'hero_x', ...faces(...(s4?.people || []).map(p => tex(p.id))), ...(s4?.apps || []).map(a => tex(a.id) + '_s'));
    if (s4?.life?.spouse) out.push(...faces(partnerTex(s4.life.spouse.id)));
  }
  return both(out.filter(k => FILES[k] && isBig(k)), isF(G));
}
// 그 단계에서 만날 수 있는 사람과 장소 전부 (뒤에서 미리 받는 차례)
export function stageKeys(G) {
  const st = G?.stage || 1, out = [...faces('hero'), ...WIN];
  if (st < 4) {
    out.push('room_' + (st < 2 ? 's1' : G.branch), 'bg_bomnal', ...faces(...heroes(G, st)), ...faces('sales', 'mom'));
    out.push(...{ 1: ['bg_station', 'bg_apt'], 2: ['bg_medical'], 3: ['bg_univ', 'bg_medical'] }[st]);
    if (st >= 3) out.push(...faces('oh', 'minjae'));
  } else {
    out.push(...faces(...Object.keys(PEOPLE).map(id => PEOPLE[id].tex || 'p4_' + id), 'heroH', 'manager', 'mom'), ...LIFE_TOKENS, REST.bg, 'bg_univ', 'bg_office', 'bg_big');
    const f = isF(G) ? 'f' : 'm';
    for (const id of [...Object.keys(PARTNERS), ...Object.keys(REUNION)]) if (routeOf(PARTNERS[id] || HEROINES[id] || {}) === f) { out.push(...faces(partnerTex(id))); out.push(...scan(PARTNERS[id] || REUNION[id]).filter(k => /^bg_/.test(k))); }
    if (G.s4?.life?.spouse) out.push(...faces('w_' + partnerId(G.s4.life.spouse.id), 'heroW'));
  }
  return both(out.filter(k => FILES[k] && isBig(k)), isF(G));
}
// 이 단계에서 곧 볼 이야기들 (뒤에서 미리 받아 두는 차례에만 쓴다)
export function soonKeys(G) {
  const st = G?.stage || 1, f = isF(G), names = [];
  if (st < 4) for (const id in HEROINES) { const h = HEROINES[id]; if (routeOf(h) === (f ? 'f' : 'm') && h.stage === st) names.push(...(h.eps || []).map(e => e.script), h.farewell?.script); }
  if (st === 1) names.unshift('intro', 'introEnd', 'prepIntro');
  names.push('stage' + st + 'Clear', ...({ 1: ['stage2OpenA', 'stage2OpenB'], 2: ['stage3Open'], 3: ['stage4Open'] }[st] || []));
  return names.filter(Boolean).flatMap(n => storyKeys(n, f));
}
// 앨범: 만난 사람만 (못 만난 사람은 그림자)
export function albumKeys() {
  const out = ['bg_blossom', 'heroW_s', 'heroFW_s'];
  for (const tok of new Set(scan(loadAlbum()))) { const id = tok.replace(/^(wed|l|w)_/, ''); out.push(id + '_s', 'l_' + id + '_s', 'w_' + id + '_s'); }
  return out.filter(k => FILES[k]);
}
export function endingKeys(G, id) {
  return both([...stageKeys({ ...G, stage: 4 }), ...faces('w_' + partnerId(id), 'heroW', 'mom', 'taeo'), 'bg_wedding', 'bg_blossom', 'bg_bomnal', ...Object.keys(HEROINES).flatMap(h => [HEROINES[h].tex + '_s'])].filter(k => FILES[k] && isBig(k)), isF(G));
}
