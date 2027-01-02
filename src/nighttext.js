// 밤 문자 (M21): 1~3단계에서 이야기가 없는 밤, 오늘 만난 인연에게서 온다. 하룻밤에 하나, 같은 문자는 다시 오지 않는다
// h.txt = 받은 문자 번호들. 취향 문자(L 좋아함 · H 싫어함)는 data/giftpref.js의 힌트를 쓰고, 받으면 준비 모드에 ♥·✕ 표시가 붙는다
import { t } from './i18n.js';
import { W, H, C, txt, fitIn, button } from './ui.js';
import { TEXTS, HINT_REPLIES } from '../data/story/texts.js';
import { prefOf } from '../data/giftpref.js';
import { LOVE } from '../data/love.js';
import { present, clampAff } from './systems/love.js';
import { bump } from './systems/achieve.js';
import { sfx } from './audio.js';

const STAFF_CHANCE = 0.6;   // 날마다 보는 직원·약사는 가끔만

// 오늘 밤 보낼 문자 { x: {id, def, h}, key, msg, good, soso, hint } 또는 null. today: 오늘 만난 기록(stats.love)
export function pickText(G, today, rng = Math.random) {
  const list = present(G).filter(x => { const r = today?.[x.id]; return r && x.h.ep >= 1 && TEXTS[x.id] && (r.staff ? rng() < STAFF_CHANCE : r.visited); });
  for (const x of list.map(v => [rng(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1])) {
    const seen = x.h.txt = x.h.txt || [], all = TEXTS[x.id].map((m, i) => ({ i, ep: m[0], m })).filter(o => !seen.includes(o.i) && o.ep <= x.h.ep);
    const p = prefOf(x.id), hints = [];
    if (p && !x.h.knowLike && !seen.includes('L')) hints.push('L');
    if (p && x.h.ep >= 2 && !x.h.knowHate && !seen.includes('H')) hints.push('H');
    const now = all.filter(o => o.ep === x.h.ep), pool = now.length ? now : all;
    if (hints.length && (rng() < 0.6 || !pool.length)) {
      const k = hints[0], r = HINT_REPLIES[Math.floor(rng() * HINT_REPLIES.length)];
      return { x, key: k, hint: k, msg: k === 'L' ? p.hintLike : p.hintHate, good: r[0], soso: r[1] };
    }
    if (pool.length) { const o = pool[Math.floor(rng() * pool.length)]; return { x, key: o.i, hint: null, msg: o.m[1], good: o.m[2], soso: o.m[3] }; }
  }
  return null;
}

const PX = 640, PY = 28, PW = 470, PH = 664;
// 휴대폰 틀: 왼쪽에 보낸 사람, 오른쪽에 대화창. { c, setFace, bubble }
function phoneFrame(s, tex, name, clock) {
  const c = s.add.container(0, 0).setDepth(4000), g = s.add.graphics();
  c.add([s.add.image(W / 2, H / 2, 'bg_night').setTint(0x8088b0), s.add.rectangle(W / 2, H / 2, W, H, 0x0b1430, 0.55).setInteractive()]);
  const face = m => { const k = tex + '_' + m; return s.textures.exists(k) ? k : tex + '_n'; };
  const who = s.add.image(330, H + 6, face('n')).setOrigin(0.5, 1); who.setScale(620 / who.height); c.add([who, g]);
  g.fillStyle(0x10181c).fillRoundedRect(PX - 14, PY - 14, PW + 28, PH + 28, 46).fillStyle(0xfdf3f6).fillRoundedRect(PX, PY, PW, PH, 34);
  g.fillStyle(0xe0507e).fillRoundedRect(PX, PY, PW, 78, { tl: 34, tr: 34, bl: 0, br: 0 });
  c.add([txt(s, PX + 30, PY + 40, name, 27, '#ffffff').setOrigin(0, 0.5), txt(s, PX + PW - 30, PY + 40, clock, 20, '#ffe3ec').setOrigin(1, 0.5)]);
  const bubble = (str, y, mine) => {
    const b = txt(s, 0, 0, str, 22, mine ? '#ffffff' : C.ink, { wordWrap: { width: 310 }, lineSpacing: 7 }), w = b.width + 40, bh = b.height + 30, bx = mine ? PX + PW - 24 - w : PX + 24, q2 = s.add.graphics();
    q2.fillStyle(mine ? 0x2f8f88 : 0xffffff).fillRoundedRect(bx, y, w, bh, 20); if (!mine) q2.lineStyle(2, 0xf3c9d6).strokeRoundedRect(bx, y, w, bh, 20);
    b.setPosition(bx + 20, y + 15);
    const k = s.add.container(0, 0, [q2, b]).setAlpha(0); c.add(k);
    s.tweens.add({ targets: k, alpha: 1, duration: 220 });
    return y + bh;
  };
  const setFace = m => { who.setTexture(face(m)); who.setScale(620 / who.height); };
  return { c, setFace, bubble };
}
// 4단계에서 먼저 오는 연락 (M22). opts: [{ t 답장, fn() → { face, back 돌아온 말, note, col } }]
export function openChat(s, { tex, name, msg, face = 'n', opts }, done) {
  const { c, setFace, bubble } = phoneFrame(s, tex, name, '21:' + (10 + Math.floor(Math.random() * 49)));
  setFace(face); sfx('phone');
  const end = bubble(msg, PY + 104, false), bs = [];
  const pick = i => {
    if (!c.active || c.picked) return; c.picked = true;
    bs.forEach(b => b.destroy()); sfx('choice');
    const r = opts[i].fn() || {}, y = bubble(opts[i].t, end + 22, true);
    if (r.face) setFace(r.face);
    if (r.back) s.time.delayedCall(450, () => c.active && bubble(r.back, y + 22, false));
    if (r.note) c.add(fitIn(txt(s, PX + PW / 2, PY + PH - 124, r.note, 19, r.col || '#e0507e').setOrigin(0.5), PW - 40, 30));
    c.add(button(s, PX + PW / 2, PY + PH - 60, 260, 60, t('ok'), () => { c.destroy(); done(); }, { fill: 0xe0507e, size: 24 }));
  };
  s.time.delayedCall(600, () => opts.forEach((o, i) => { const b = button(s, PX + PW / 2, PY + PH - 142 + (i + 2 - opts.length) * 82, PW - 48, 70, o.t, () => pick(i), { fill: i ? 0x5b726f : 0x2f8f88, size: 21 }); bs.push(b); c.add(b); }));
  s.chatBox = { c, pick };   // 시험용
  return c;
}

// 밤 문자. 답장을 고르면 호감도가 오르고, '잘 자요'를 누르면 done()
export function openText(s, G, q, done) {
  const { x: { def, h } } = q;
  h.txt.push(q.key); if (q.hint === 'L') h.knowLike = 1; if (q.hint === 'H') h.knowHate = 1;
  const { c, setFace, bubble } = phoneFrame(s, def.tex, def.ko, '22:' + (10 + (G.day * 7) % 50));
  sfx('phone');
  const end = bubble(q.msg, PY + 104, false), opts = [];
  const label = txt(s, PX + PW / 2, PY + PH - 200, t('textReply'), 17, '#a9788a').setOrigin(0.5).setAlpha(0); c.add(label);
  const pick = good => {
    opts.forEach(o => o.destroy()); label.destroy(); sfx('choice');
    const n = LOVE.text[good ? 0 : 1], y = bubble(good ? q.good : q.soso, end + 22, true);
    h.aff = clampAff(h.aff + n); setFace(good ? 'b' : 's');
    bump('text', G); window.ptSave?.();
    const heart = txt(s, 330, 150, '♥ +' + n, 44, '#ff5c8a', { stroke: '#ffffff', strokeThickness: 7 }).setOrigin(0.5); c.add(heart); sfx('heart');
    s.tweens.add({ targets: heart, y: 100, alpha: 0, delay: 900, duration: 900 });
    if (q.hint) c.add(fitIn(txt(s, PX + PW / 2, Math.max(y + 34, PY + PH - 140), t(q.hint === 'L' ? 'textLike' : 'textHate', { name: def.ko }), 18, q.hint === 'L' ? '#e0507e' : '#5b726f').setOrigin(0.5), PW - 40, 30));
    c.add(button(s, PX + PW / 2, PY + PH - 60, 260, 60, t('textEnd'), () => { c.destroy(); done(); }, { fill: 0xe0507e, size: 24 }));
  };
  s.time.delayedCall(650, () => {
    label.setAlpha(1);
    const order = Math.random() < 0.5 ? [1, 0] : [0, 1];
    order.forEach((good, i) => { const b = button(s, PX + PW / 2, PY + PH - 142 + i * 82, PW - 48, 70, good ? q.good : q.soso, () => pick(good), { fill: 0x2f8f88, size: 21 }); opts.push(b); c.add(b); });
  });
  s.textBox = { c, pick, q };   // 시험용
  return c;
}
