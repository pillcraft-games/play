// 인생 수첩 네 줄: 개인 시간 휴대폰, 준비 모드 "결혼까지 n/4" 칩이 같이 쓴다
import { t } from './i18n.js';
import { STATS } from '../data/life.js';
import { marryCond, defP } from './systems/life.js';
import { spouseOf, wedWeeks } from './systems/life22.js';

export function noteRows(G) {
  const m = marryCond(G), l = G.s4.life, best = Object.keys(l.love).sort((a, b) => l.love[b].aff - l.love[a].aff)[0], top = [...STATS].sort((a, b) => l.stat[b.id] - l.stat[a.id])[0];
  const mk = v => v ? '✔' : '○';
  return [
    { ok: m.stat, label: t('note1'), sub: m.stat ? t('noteOk') : t('note1s', { s: top.ko, n: Math.floor(l.stat[top.id]) }) },
    { ok: m.boss, label: t('note2'), sub: m.boss ? t('noteOk') : t('note2s', { a: mk(m.ph), b: mk(m.st) }) },
    { ok: m.rich, label: t('note3'), sub: m.free ? t('note3free') : m.rich ? t('noteOk') : t('note3s', { a: mk(m.apt), b: mk(m.car) }) },
    { ok: m.love.length > 0, label: t('note4'), sub: m.love.length ? m.love.map(id => defP(id).ko).join(', ') : best ? t(l.love[best].aff >= 100 ? 'note4e' : 'note4s', { who: defP(best).ko, n: Math.floor(l.love[best].aff) }) : t('note4n') },
  ];
}
export const noteDone = G => noteRows(G).filter(r => r.ok).length;
// 칩 글자: 다 채웠으면 청혼 안내
export const ringText = G => { if (spouseOf(G)) return t('spChip', { n: Math.max(1, wedWeeks(G)) }); const n = noteDone(G); return n >= 4 ? t('ringReady') : t('ringChip', { n }); };
