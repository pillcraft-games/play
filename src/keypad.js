// 게임 안 글자판: 손가락으로 하는 기기에서는 폰을 어떻게 들든 늘 이 글자판만 나온다 (폰 키보드는 절대 안 뜨게). 마우스를 쓰는 컴퓨터는 평소 자판.
// 폰 키보드의 방향은 폰이 정해서 게임이 돌릴 수 없다(회전 잠금이면 늘 세로로 뜬다). 그래서 게임과 함께 눕는 글자판을 직접 그린다.
// 쓰는 법: keypad(입력칸, { auto: 바로 열기 }). 글자판을 쓰는 동안 입력칸은 readOnly이고 커서(focus)도 받지 않는다 → 폰 키보드가 뜰 길이 없다
import { box, onFit } from './fitscreen.js';
import { FONT } from './ui.js';
import { t, getLang } from './i18n.js';
import { sfx } from './audio.js';

const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ', JONG = ' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ';
const MIX = { ㅗㅏ: 'ㅘ', ㅗㅐ: 'ㅙ', ㅗㅣ: 'ㅚ', ㅜㅓ: 'ㅝ', ㅜㅔ: 'ㅞ', ㅜㅣ: 'ㅟ', ㅡㅣ: 'ㅢ', ㄱㅅ: 'ㄳ', ㄴㅈ: 'ㄵ', ㄴㅎ: 'ㄶ', ㄹㄱ: 'ㄺ', ㄹㅁ: 'ㄻ', ㄹㅂ: 'ㄼ', ㄹㅅ: 'ㄽ', ㄹㅌ: 'ㄾ', ㄹㅍ: 'ㄿ', ㄹㅎ: 'ㅀ', ㅂㅅ: 'ㅄ' };
const SPLIT = Object.fromEntries(Object.entries(MIX).map(([k, v]) => [v, [...k]]));
const join = (c, v, e = '') => String.fromCharCode(0xac00 + (CHO.indexOf(c) * 21 + JUNG.indexOf(v)) * 28 + (e ? JONG.indexOf(e) : 0));
// 글자 하나 → [첫소리, 가운뎃소리, 끝소리]
function parts(ch) {
  const n = ch ? ch.charCodeAt(0) - 0xac00 : -1;
  if (n >= 0 && n < 11172) return [CHO[Math.floor(n / 588)], JUNG[Math.floor(n % 588 / 28)], n % 28 ? JONG[n % 28] : ''];
  return ch && JUNG.includes(ch) ? ['', ch, ''] : ch && CHO.includes(ch) ? [ch, '', ''] : null;
}
// 적는 중인 글자(last)에 낱자 j를 더한 결과. 한 글자이거나, 다음 글자로 넘어가면 두 글자
export function addJamo(last, j) {
  const p = parts(last), vowel = JUNG.includes(j); if (!p) return last + j;
  const [c, v, e] = p;
  if (vowel) {
    if (c && !v) return join(c, j);
    if (e) { const s = SPLIT[e]; return s ? join(c, v, s[0]) + join(s[1], j) : join(c, v) + join(e, j); }
    const m = MIX[v + j]; return m ? (c ? join(c, m) : m) : last + j;
  }
  if (c && v && !e && JONG.includes(j)) return join(c, v, j);
  if (e && MIX[e + j]) return join(c, v, MIX[e + j]);
  return last + j;
}
// 지우기: 적는 중인 글자에서 낱자 하나만 뺀다
export function cutJamo(last) {
  const p = parts(last); if (!p) return '';
  const [c, v, e] = p;
  if (e) return join(c, v, SPLIT[e]?.[0]);
  if (v) { const s = SPLIT[v]?.[0]; return s ? (c ? join(c, s) : s) : c; }
  return '';
}

const KEYS = {
  ko: ['ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔ', 'ㅁㄴㅇㄹㅎㅗㅓㅏㅣ', 'ㅋㅌㅊㅍㅠㅜㅡ'], KO: ['ㅃㅉㄸㄲㅆㅛㅕㅑㅒㅖ', 'ㅁㄴㅇㄹㅎㅗㅓㅏㅣ', 'ㅋㅌㅊㅍㅠㅜㅡ'],
  en: ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'], EN: ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'],
  num: ['1234567890', '-/:;()@"%', ".,?!'~+"], NUM: ['1234567890', '[]{}#*=_&', ".,?!'^₩"],
};
const TOP = 352, CSS = `
#pt-pad{position:absolute;left:0;top:0;width:1280px;height:${720 - TOP}px;box-sizing:border-box;padding:11px 14px 13px;z-index:30;transform-origin:0 0;display:flex;flex-direction:column;gap:9px;
  background:linear-gradient(180deg,#17676a,#0e4f50);border-top:4px solid #ffd27a;border-radius:22px 22px 0 0;box-shadow:0 -8px 22px rgba(0,0,0,.35);touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
#pt-pad div{flex:1;display:flex;gap:9px;justify-content:center}
#pt-pad b{flex:0 1 116px;display:flex;align-items:center;justify-content:center;border-radius:14px;background:#fffaf0;color:#10201f;font:400 38px ${FONT.replace(/"/g, "'")};box-shadow:0 4px 0 #b9c9bd;cursor:pointer;-webkit-tap-highlight-color:transparent}
#pt-pad b.f{background:#cfe3dc;font-size:32px;box-shadow:0 4px 0 #8fb0a6;flex:0 1 158px}#pt-pad b.on{background:#ffd27a}
#pt-pad b.sp{flex:1 1 auto}#pt-pad b.go{background:#e0507e;color:#fff;box-shadow:0 4px 0 #a8325a;flex:0 1 220px}
#pt-pad b.hit{transform:translateY(3px);background:#ffd27a;color:#10201f;box-shadow:0 1px 0 #b9c9bd}
.pt-caret{position:absolute;box-sizing:border-box;pointer-events:none;overflow:hidden;color:transparent;border-color:transparent!important;background:none!important;white-space:pre-wrap;overflow-wrap:break-word}
.pt-caret i{display:inline-block;width:3px;height:1.05em;margin:0 -3px 0 0;vertical-align:text-bottom;background:#e0507e;animation:ptcaret 1s steps(2,jump-none) infinite}@keyframes ptcaret{to{opacity:0}}`;

const usePad = () => box.turned || !!window.matchMedia?.('(pointer: coarse)').matches;
const fields = new Map();   // 입력칸 → 설정
let pad = null, field = null, mirror = null, page = 'ko', shift = false, live = false, rep = 0, watch = null;

const alive = () => { for (const f of fields.keys()) if (!f.isConnected && f.ptSeen) fields.delete(f); else if (f.isConnected) f.ptSeen = true; };
const place = () => { if (pad) { const k = box.w / 1280; pad.style.transform = `translateY(${TOP * k}px) scale(${k})`; } };

// 커서 표시: 입력칸과 똑같은 투명 글 위에 깜빡이는 줄 하나 (readOnly에는 폰이 커서를 안 그린다)
function caret() {
  if (!field) return;
  const one = field.tagName === 'INPUT', s = getComputedStyle(field);
  if (!mirror) { mirror = document.createElement('div'); mirror.className = 'pt-caret'; field.parentNode.appendChild(mirror); }
  Object.assign(mirror.style, { left: field.offsetLeft + 'px', top: field.offsetTop + 'px', width: field.offsetWidth + 'px', height: field.offsetHeight + 'px', font: s.font, lineHeight: one ? field.clientHeight - parseFloat(s.paddingTop) * 2 + 'px' : s.lineHeight, padding: s.padding, borderStyle: 'solid', borderWidth: s.borderTopWidth, textAlign: s.textAlign });
  mirror.textContent = field.type === 'password' ? '•'.repeat(field.value.length) : field.value; mirror.appendChild(document.createElement('i'));
  field.scrollTop = field.scrollHeight; mirror.scrollTop = field.scrollTop;
}

function put(v) {
  const max = field.maxLength > 0 ? field.maxLength : 1e9;
  if (v.length > max && v.length > field.value.length) return false;
  field.value = v; field.dispatchEvent(new Event('input', { bubbles: true })); caret(); return true;
}
function type(ch) {
  const v = field.value, jamo = /[ㄱ-ㅣ]/.test(ch), last = live ? v.slice(-1) : '';
  if (put(jamo ? v.slice(0, v.length - last.length) + addJamo(last, ch) : v + ch)) live = jamo;
  if (shift && page !== 'num') { shift = false; draw(); }
}
function back() {
  const v = field.value; if (!v) return;
  const left = live ? cutJamo(v.slice(-1)) : ''; put(v.slice(0, -1) + left); live = !!left;
}
function act(k) {
  if (!field) return;
  if (k === 'shift') { shift = !shift; return draw(); }
  if (k === 'num') { page = page === 'num' ? (fields.get(field)?.last || 'ko') : 'num'; shift = false; live = false; return draw(); }
  if (k === 'lang') { page = page === 'ko' ? 'en' : 'ko'; const o = fields.get(field); if (o) o.last = page; shift = false; live = false; return draw(); }
  if (k === 'back') return back();
  if (k === 'line') { live = false; return put(field.value + '\n'); }
  if (k === 'go') { const f = field; if (f.tagName === 'INPUT') f.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); else closePad(); return; }
  type(k);
}

function draw() {
  const rows = KEYS[shift ? page.toUpperCase() : page], key = (k, label, cls = '') => `<b data-k="${k.replace(/"/g, '&quot;')}" class="${cls}">${label}</b>`, line = r => [...r].map(c => key(c, c)).join('');
  const area = field.tagName === 'TEXTAREA';
  pad.innerHTML = `<style>${CSS}</style><div>${line(rows[0])}</div><div>${line(rows[1])}</div>
    <div>${key('shift', page === 'num' ? '#*=' : '⇧', 'f' + (shift ? ' on' : ''))}${line(rows[2])}${key('back', '⌫', 'f')}</div>
    <div>${key('num', page === 'num' ? (fields.get(field)?.last === 'en' ? 'abc' : '가나다') : '123', 'f')}${page === 'num' ? '' : key('lang', page === 'ko' ? 'ABC' : '한글', 'f')}${key(' ', t('padSpace'), 'sp')}${area ? key('line', '↵', 'f') : ''}${key('go', t(area ? 'padDone' : 'ok'), 'go')}</div>`;
}

function openPad(f) {
  if (!usePad() || !f.isConnected) return;
  if (field === f && pad) return; if (pad) closePad();
  const o = fields.get(f) || {}; field = f; live = false; shift = false;
  page = o.last ||= f.type === 'password' || getLang() === 'en' ? 'en' : 'ko';
  if (page === 'en' && f.type !== 'password' && !f.value) shift = true;   // 영어 이름의 첫 글자는 대문자
  pad = document.createElement('div'); pad.id = 'pt-pad'; draw(); place();
  const stop = () => { clearTimeout(rep); clearInterval(rep); };
  pad.addEventListener('pointerdown', e => {
    e.preventDefault(); e.stopPropagation(); const b = e.target.closest('b'); if (!b) return;
    const k = b.dataset.k; b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 110); sfx('click'); act(k); stop();
    if (k === 'back') rep = setTimeout(() => { rep = setInterval(() => field ? back() : stop(), 75); }, 420);   // 꾹 누르면 계속 지우기
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => pad.addEventListener(n, stop));
  ['touchstart', 'touchmove', 'touchend', 'mousedown', 'click', 'contextmenu'].forEach(n => pad.addEventListener(n, e => { if (e.cancelable) e.preventDefault(); e.stopPropagation(); }, { passive: false }));
  const g = document.getElementById('game'); g.appendChild(pad); caret();
  watch = new MutationObserver(() => { if (field && !field.isConnected) closePad(); }); watch.observe(g, { childList: true, subtree: true });   // 입력 창이 닫히면 같이 닫힌다
}
export function closePad() {
  clearTimeout(rep); clearInterval(rep); watch?.disconnect(); watch = null; pad?.remove(); mirror?.remove(); pad = mirror = field = null; live = false;
}

const lockField = (f, on) => { f.readOnly = on; f.inputMode = on ? 'none' : ''; f.tabIndex = on ? -1 : 0; if (on && document.activeElement === f) f.blur(); };

export function keypad(f, { auto = false } = {}) {
  fields.set(f, { auto }); lockField(f, usePad());
  ['focus', 'pointerdown', 'touchstart'].forEach(n => f.addEventListener(n, () => openPad(f)));
  ['touchstart', 'touchend', 'mousedown', 'click'].forEach(n => f.addEventListener(n, e => { if (f.readOnly && e.cancelable) e.preventDefault(); }, { passive: false }));   // 눌러도 커서를 받지 않게
  f.addEventListener('focus', () => { if (f.readOnly) f.blur(); });
  f.addEventListener('input', () => { if (field === f && mirror) caret(); });
  if (auto && f.isConnected) openPad(f);
}
// 폰을 돌리거나 화면 크기가 바뀔 때
onFit(() => {
  const on = usePad(); alive(); for (const [f, o] of fields) if (f.readOnly !== on) { lockField(f, on); if (on && o.auto) openPad(f); }
  if (!on) closePad(); else place();
});
