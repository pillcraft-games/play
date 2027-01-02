// 버그 신고·건의함 (M30, 사장님 요청 2027-01-01): 타이틀의 '버그·건의' 버튼과 적는 창
//  - 받는 곳은 사장님의 구글 설문지. 게임 안에서 적은 글을 설문 답으로 바로 보낸다 (로그인 없음, 이름·연락처는 받지 않음)
//  - 인터넷이 없거나 아직 설문지가 연결되지 않았으면 기기에 모아 두었다가 타이틀을 열 때 다시 보낸다
//  - claude.ai 안에서는 바깥으로 보낼 수 없어서 글을 복사하게 한다
import { t, getLang } from './i18n.js';
import { W, H, C, txt, button, fitIn, FONT } from './ui.js';
import { pill } from './pills.js';
import { lockScreen, isApp } from './app.js';
import { keypad } from './keypad.js';
import { store } from './store.js';
import { sfx } from './audio.js';

// 설문지 주소와 질문 번호. form이 비어 있으면 아직 연결 전이라 모아 두기만 한다
export const FORM = window.PT_FORM || { form: 'https://docs.google.com/forms/d/e/1FAIpQLSfIz5irpim_OGRxTxuLzs1qxSTljV67RdI28tnSvPpdT-jtdw/formResponse', kind: 'entry.2137408832', text: 'entry.1205357645', info: 'entry.1843363892' };
export const VER = 'M30.9';
const MAX = 500, MIN = 5, GAP = 20000, KEEP = 10, Q = 'pt-feedback';
// 홈 화면 앱(PT_PWA)은 window.claude가 흉내뿐이라 바로 보낼 수 있다
const inClaude = () => !window.PT_PWA && (!!window.claude?.use || /claude/.test(location.hostname));

// 최근 오류 3개: 버그를 찾는 데 쓴다. 게임이 꺼졌다 켜져도 남게 저장
const readJ = (k, d) => { try { return JSON.parse(store.get(k)) || d; } catch (e) { return d; } };
const note = m => { const l = readJ('pt-errs', []), s = String(m).slice(0, 160); if (l[l.length - 1] === s) return; l.push(s); store.set('pt-errs', JSON.stringify(l.slice(-3))); };
window.addEventListener('error', e => e.message && note(e.message + ' @' + String(e.filename || '').split('/').pop() + ':' + e.lineno));
window.addEventListener('unhandledrejection', e => note('promise: ' + (e.reason?.message || e.reason)));

// 함께 보내는 정보: 버전, 기기, 언어, 저장 칸별 진행 단계 (이름은 보내지 않는다)
export function gameInfo() {
  const slots = (window.ptSlots?.() || []).map((g, i) => g && `${i + 1}번 ${g.gender === 'f' ? '여' : '남'} ${g.stage || 1}단계 ${g.stage === 4 ? (g.s4?.week || 1) + '주차' : (g.day || 1) + '일차'}`).filter(Boolean);
  const where = isApp ? '앱(' + (window.Capacitor?.getPlatform?.() || '') + ')' : navigator.standalone || window.matchMedia?.('(display-mode: standalone)').matches ? '홈 화면 앱' : '웹';
  return [VER, where, getLang(), `${innerWidth}x${innerHeight}`, slots.join(' / ') || '저장 없음', navigator.userAgent.slice(0, 180), ...readJ('pt-errs', []).map(x => '오류: ' + x)].join('\n');
}

async function post(m) {
  if (!FORM.form) throw new Error('no form');
  const body = new URLSearchParams({ [FORM.kind]: m.kind, [FORM.text]: m.text, [FORM.info]: m.info });
  // 구글 설문지는 답을 읽지 못하게 막아 두어서(no-cors) 인터넷이 끊긴 것만 알 수 있다
  const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 12000);
  try { await fetch(FORM.form, { method: 'POST', mode: 'no-cors', credentials: 'omit', body, signal: ac.signal }); } finally { clearTimeout(tm); }
}
let flushing = false;
export async function flushFeedback() {
  if (flushing || !FORM.form || inClaude()) return;
  flushing = true;
  try { for (let l = readJ(Q, []); l.length; l = readJ(Q, [])) { await post(l[0]); store.set(Q, JSON.stringify(readJ(Q, []).slice(1))); } } catch (e) {}
  flushing = false;
}
// 'sent' 보냄 | 'kept' 모아 둠 | 'full' 모아 둔 것이 가득 참
export async function sendFeedback(kind, text) {
  const m = { kind: kind === 'bug' ? '버그' : '건의', text, info: gameInfo() };
  try { await post(m); flushFeedback(); return 'sent'; } catch (e) {}
  const l = readJ(Q, []); if (l.length >= KEEP) return 'full';
  store.set(Q, JSON.stringify([...l, m])); return 'kept';
}

export function feedbackPill(s, x, y) {
  flushFeedback();
  return pill(s, x, y, 190, 'mail', t('fbBtn'), () => openFeedback(s), 0x3f7fc0);
}

let lastSent = 0, draft = '', kind = 'bug';
// 적는 창. 휴대폰 키보드가 아래 절반을 가리므로 적는 칸은 화면 위쪽에 둔다
export function openFeedback(s) {
  if (s.fbBox?.active) return;
  const c = s.fbBox = s.add.container(0, 0).setDepth(5200), g = s.add.graphics(), L = W / 2 - 380, line = 0x3f7fc0;
  g.fillStyle(0x000000, 0.25).fillRoundedRect(L + 4, 22, 760, 560, 24).fillStyle(0xffffff).fillRoundedRect(L, 16, 760, 560, 24).fillStyle(line).fillRoundedRect(L, 16, 760, 58, { tl: 24, tr: 24, bl: 0, br: 0 });
  c.add([s.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.6).setInteractive(), g, fitIn(txt(s, W / 2, 45, t('fbTitle'), 28, '#ffffff').setOrigin(0.5), 700, 44)]);
  const el = s.add.dom(W / 2, 222).createFromHTML(`<textarea id="pt-fb" maxlength="${MAX}" autocomplete="off" style="display:block;width:690px;height:158px;box-sizing:border-box;resize:none;font:22px ${FONT.replace(/"/g, "'")};line-height:1.45;padding:12px 16px;border:3px solid #3f7fc0;border-radius:12px;background:#f8fbff;color:#10201f;color-scheme:light;outline:none"></textarea>`).setDepth(5201);
  const ta = el.node.querySelector('textarea'), cnt = txt(s, L + 725, 318, '', 17, C.mute).setOrigin(1, 0.5), msg = txt(s, W / 2, 440, '', 21, C.houseCss, { align: 'center', lineSpacing: 6 }).setOrigin(0.5);
  ta.value = draft; keypad(ta);
  // 키보드가 올라온 동안만 게임 크기를 고정
  let free = null; const unlock = () => { free?.(); free = null; };
  ta.addEventListener('focus', () => { free ??= lockScreen(s.game); }); ta.addEventListener('blur', unlock);
  ['keydown', 'keyup', 'keypress'].forEach(k => ta.addEventListener(k, e => e.stopPropagation()));
  s.input.keyboard?.disableGlobalCapture();
  let tabs = [], busy = false;
  const count = () => { draft = ta.value; cnt.setText(ta.value.length + ' / ' + MAX); };
  ta.addEventListener('input', () => { count(); if (!busy && !inClaude()) say(''); });
  const paint = () => {
    tabs.forEach(b => b.destroy());
    tabs = [['bug', t('fbBug')], ['idea', t('fbIdea')]].map(([k, label], i) => button(s, W / 2 - 176 + i * 352, 108, 338, 48, label, () => { if (kind === k || busy) return; kind = k; s.time.delayedCall(0, () => c.active && paint()); }, { fill: kind === k ? line : 0x9aa6b4, size: 22, stroke: kind === k ? 0xf2c14e : undefined }));
    c.add(tabs); ta.placeholder = t(kind === 'bug' ? 'fbHintBug' : 'fbHintIdea');
  };
  const shut = c.shut = () => { ta.blur(); unlock(); el.destroy(); c.destroy(); s.fbBox = null; s.input.keyboard?.enableGlobalCapture(); };
  c.once('destroy', unlock);
  const say = (m, bad) => { msg.setColor(bad ? '#c4261f' : C.houseCss); msg.setScale(1).setText(m); fitIn(msg, 700, 84); };
  const copy = async text => { try { await navigator.clipboard.writeText(text); return true; } catch (e) {} ta.focus(); ta.select(); try { return document.execCommand('copy'); } catch (e) { return false; } };
  const send = async () => {
    if (busy) return; ta.blur();
    const text = ta.value.trim();
    if (text.length < MIN) { sfx('wrong'); return say(t('fbShort', { n: MIN }), true); }
    if (inClaude()) { const ok = await copy(text); return c.active && say(t(ok ? 'fbCopied' : 'fbCopyFail'), !ok); }
    if (Date.now() - lastSent < GAP) { sfx('wrong'); return say(t('fbSlow'), true); }
    busy = true; say(t('fbSending'));
    const r = await sendFeedback(kind, text);
    busy = false; if (r !== 'full') { lastSent = Date.now(); draft = ''; }
    if (!c.active) return;
    if (r === 'full') return say(t('fbFull'), true);
    ta.value = ''; count(); sfx(r === 'sent' ? 'heart' : 'coin'); say(t(r === 'sent' ? 'fbSent' : 'fbKept'));
  };
  c.add([cnt, msg, fitIn(txt(s, W / 2, 362, t('fbNote'), 17, C.mute, { align: 'center', lineSpacing: 6 }).setOrigin(0.5), 700, 54),
    button(s, W / 2 - 150, 526, 280, 58, t(inClaude() ? 'fbCopy' : 'fbSend'), send, { fill: line, size: 24 }), button(s, W / 2 + 150, 526, 280, 58, t('settingsClose'), shut, { fill: 0x5b726f, size: 24 })]);
  paint(); count(); if (inClaude()) say(t('fbClaude'));
  return c;
}
