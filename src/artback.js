// 뒤에서 미리 받기: 지금 저장의 단계에서 곧 필요한 그림부터, 그다음 단계까지만. (모든 단계를 다 올려 두면 휴대폰 메모리를 많이 쓴다)
// 영업 중(손이 바쁜 화면)에는 받아만 두고, 그래픽 카드에 올리는 일은 준비·이야기 화면에서 몇 프레임에 한 장씩 한다
import { fetchArt, installOne, backLeft } from './artfiles.js';
import { stageKeys, soonKeys } from './artneeds.js';

const BUSY = ['Play', 'PlayTop', 'Week4'];
export function startArtBack(game) {
  if (game.ptBack || window.ptNoBack) return; game.ptBack = true;   // ptNoBack: 시험에서 빠뜨린 그림을 찾을 때
  let last = '', tick = 0, warm = null;
  const plan = () => {
    const G = game.registry.get('G'), saves = window.ptSlots?.().filter(Boolean) || [];
    // 타이틀에서는 저장 칸들의 단계, 게임 중에는 지금 단계
    const cur = G?.slot ? [G] : saves.length ? saves.sort((a, b) => (b.day || 0) - (a.day || 0)) : [{ stage: 1, gender: 'm', love: {} }, { stage: 1, gender: 'f', love: {} }];
    const id = cur.map(g => [g.slot, g.stage, g.branch, g.gender]).join('|'); if (id === last) return; last = id;
    const nxt = cur.filter(g => (g.stage || 1) < 4).slice(0, 1).flatMap(g => { const s = (g.stage || 1) + 1; return (s === 2 ? ['s2a', 's2b'] : ['s' + s]).flatMap(branch => stageKeys({ ...g, stage: s, branch })); });
    for (const k of [...cur.flatMap(stageKeys), ...cur.flatMap(soonKeys), ...nxt]) fetchArt(game, k, false);
  };
  game.events.on('step', () => {
    if (++tick % 3) return;
    if (tick % 60 === 0) plan();
    if (game.scene.getScenes(true).some(s => BUSY.includes(s.scene.key) && !s.paused)) return;
    const k = installOne(game);
    if (k && game.textures.exists(k)) {   // 처음 쓰일 때 멈칫하지 않게 아주 작게 한 번 그려 둔다
      warm ??= game.textures.addDynamicTexture('__warm', 8, 8);
      warm?.stamp(k, undefined, 4, 4, { scale: 0.01 });
    } else if (!backLeft() && !game.ptArtDone) { game.ptArtDone = true; window.ptArtReady = true; }
  });
  plan();
}
