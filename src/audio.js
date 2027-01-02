import { store } from './store.js';
// 소리: 배경음악·효과음을 브라우저에서 실시간 합성한다 (외부 음원 파일 없음 → 저작권 걱정 없음)
// 쓰는 쪽은 이름만 부른다: bgm('shop'), sfx('coin'). 나중에 정식 음원으로 바꿀 때도 이 이름은 그대로 둔다
// 브라우저는 사용자가 한 번 클릭·키 입력을 해야 소리를 낼 수 있어서, 그 전에 부른 곡은 기억해 뒀다가 첫 입력 때 튼다
import { TRACKS } from '../data/music.js';

const KEY = 'pharmacy-tycoon-settings';
const DEF = { bgm: { on: true, vol: 0.6 }, sfx: { on: true, vol: 0.8 } };
function loadSettings() {
  try {
    const s = JSON.parse(store.get(KEY));
    return { bgm: { ...DEF.bgm, ...(s?.bgm || {}) }, sfx: { ...DEF.sfx, ...(s?.sfx || {}) }, lang: s?.lang, dev: s?.dev ? 1 : 0, fx: s?.fx === 0 ? 0 : 1 };   // fx: 화면 효과 1 보통 · 0 약하게
      // lang: 'ko' | 'en' (아직 안 골랐으면 없음)
  } catch (e) { return JSON.parse(JSON.stringify(DEF)); }
}
export const settings = loadSettings();
// 휴대폰 앱: 기기 저장소를 다 읽은 뒤 설정을 다시 읽는다 (브라우저 저장이 지워졌을 때 대비)
export function reloadSettings() { Object.assign(settings, loadSettings()); applyVolumes?.(); }
export function saveSettings() { store.set(KEY, JSON.stringify(settings)); applyVolumes(); }

let ctx = null, bgmBus = null, sfxBus = null, noiseBuf = null, pulse = {};
let want = null;        // 지금 틀어야 할 곡
let play = null;        // 재생 중 { name, tr, gain, step, next }
let timer = null, duck = false, sfxCount = 0;

/* ---------- 준비 ---------- */
// 배경음악 통로: 그대로(dry) + 잔향(wet). 잔향은 코드로 만든 2.2초짜리 울림
function wire(bBus, sBus, out) {
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const len = Math.floor(ctx.sampleRate * 2.2), ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const x = ir.getChannelData(c); for (let i = 0; i < len; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2) * (i < 200 ? i / 200 : 1); }
  const conv = ctx.createConvolver(); conv.buffer = ir;
  // 효과음용 8비트 펄스파 (듀티 25%, 12.5%)
  for (const duty of [0.25, 0.125]) {
    const n = 32, re = new Float32Array(n), im = new Float32Array(n);
    for (let k = 1; k < n; k++) re[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * duty);
    pulse[duty] = ctx.createPeriodicWave(re, im);
  }
  const tone = ctx.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 5200;
  const wet = ctx.createGain(); wet.gain.value = 0.32;
  bBus.connect(tone); tone.connect(out); tone.connect(conv); conv.connect(wet); wet.connect(out);
  const soft = ctx.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 9000; soft.Q.value = 0.5;
  sBus.connect(soft); soft.connect(out);
}
function init() {
  if (ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  bgmBus = ctx.createGain(); sfxBus = ctx.createGain();
  const comp = ctx.createDynamicsCompressor();
  wire(bgmBus, sfxBus, comp); comp.connect(ctx.destination);
  applyVolumes();
  timer = setInterval(tick, 25);
  // 켜지는 순간 틀어 둔 곡을 시작 (앱은 시작하자마자, 웹은 첫 터치 때). 보고 있는데 꺼지면(전화·시리 등) 다시 깨운다
  const c = ctx; c.onstatechange = () => {
    if (ctx !== c) return;
    if (c.state === 'running') { ran = true; if (want && (!play || play.name !== want)) startTrack(want); }
    else if (ran && !document.hidden && !adHold) wake();
  };
  return true;
}
/* ---------- 소리 깨우기 ----------
   다른 앱에 다녀오면 소리 상태가 'suspended'(안드로이드·PC) 또는 'interrupted'(아이폰)로 바뀐다. 세 겹으로 되살린다 (M24)
   1) 돌아오면 몇 초 동안 여러 번 켜 본다 (wake)
   2) 그래도 꺼져 있으면 첫 터치에서 바로 소리 장치를 새로 만들고 음악을 이어 튼다 (unlock → rebuild)
   3) '켜짐'이라면서 소리 시계가 멈춰 있으면(아이폰에서 가끔) 고장으로 보고 2)와 같이 한다 (watch) */
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
let ran = false;      // 한 번이라도 소리가 난 적이 있는지 (웹의 첫 터치 전에는 새로 만들 필요가 없다)
let dirty = false;    // 다녀왔거나 고장 난 상태: 다음 터치에서 새로 만든다
let adHold = false;   // 전체 화면 광고가 떠 있는 동안 (src/ads.js)
let wakeTimers = [];
const asleep = () => document.hidden || adHold;
// 여러 번 켜 보기. long: 앱을 처음 켤 때처럼 더 오래
export function wake(long) {
  wakeTimers.forEach(clearTimeout);
  wakeTimers = [0, 150, 400, 800, 1500, 2500, 3500, ...(long ? [5000, 7000, 10000, 15000] : [])].map((ms, i, all) => setTimeout(() => {
    if (!ctx || asleep()) return;
    if (ctx.state !== 'running') ctx.resume?.().catch(() => {});
    if (i === all.length - 1 && ran && ctx.state !== 'running') dirty = true;
  }, ms));
}
// 켜졌다는데 시계가 안 가는지 살핀다 (tick에서 부름)
let seenT = -1, seenAt = 0;
function watch() {
  const now = performance.now(); if (now - seenAt < 600) return;
  const gap = now - seenAt; seenAt = now;
  if (gap > 2000 || asleep() || ctx.state !== 'running') { seenT = -1; return; }
  if (ctx.currentTime === seenT) { dirty = true; const c = ctx; c.suspend?.().then(() => { if (ctx === c && !asleep()) return c.resume(); }).catch(() => {}); }
  seenT = ctx.currentTime;
}
// 터치·키보드: 브라우저가 소리를 허락하는 순간
function unlock(ev) {
  if (adHold || !init() || document.hidden) return;
  const full = !ev || ev.type !== 'touchstart' && !(ev.type === 'pointerdown' && ev.pointerType === 'touch');   // 휴대폰은 손을 뗄 때 허락된다
  if (dirty && full) { rebuild(); return; }
  if (ctx.state !== 'running') {
    const c = ctx; c.resume?.().catch(() => {});
    if (full) setTimeout(() => { if (ctx === c && c.state !== 'running' && !asleep()) dirty = true; }, 500);   // 다음 터치에서 새로
  }
  if (want && (!play || play.name !== want)) startTrack(want);
}
// 소리 장치를 새로 만들고, 듣던 자리부터 잇는다
function rebuild() {
  if (rendering) return;
  const at = play && play.name === want ? play.step : 0;
  try { ctx.onstatechange = null; ctx.close?.()?.catch?.(() => {}); } catch (e) {}
  ctx = null; play = null; clearInterval(timer); timer = null; dirty = false; seenT = -1;
  if (!init()) return;
  ctx.resume?.().catch(() => {});
  if (want) { startTrack(want); if (play) play.step = at; }
}
for (const ev of ['pointerdown', 'pointerup', 'keydown', 'touchstart', 'touchend', 'click']) window.addEventListener(ev, unlock, { capture: true });
// 다른 앱·홈 화면으로 가면 소리를 멈추고(앱 밖에서 음악이 계속 나지 않게), 돌아오면 다시 켠다.
// 빨리 다녀오면 멈추기가 아직 안 끝나 'running'으로 보일 수 있으니, 상태를 믿지 않고 여러 번 켜 본다
function onShow() {
  if (!ctx) return;
  if (document.hidden) { wakeTimers.forEach(clearTimeout); if (ran && IOS) dirty = true; ctx.suspend?.().catch(() => {}); return; }   // 아이폰은 겉으로 멀쩡해도 소리가 없을 때가 있어 첫 터치에서 꼭 새로 만든다
  if (!adHold) { ctx.resume?.().catch(() => {}); wake(); }
}
document.addEventListener('visibilitychange', onShow);
export function holdAudio(on) { adHold = on; if (!ctx) return; if (on) ctx.suspend?.().catch(() => {}); else { if (IOS && ran) dirty = true; wake(); } }
window.addEventListener('pageshow', onShow);
window.addEventListener('focus', onShow);

function applyVolumes() {
  if (!ctx) return;
  const now = ctx.currentTime;
  const b = settings.bgm.on ? settings.bgm.vol * 0.55 * (duck ? 0.35 : 1) : 0;
  const s = settings.sfx.on ? settings.sfx.vol * 0.9 : 0;
  bgmBus.gain.cancelScheduledValues(now); bgmBus.gain.setTargetAtTime(b, now, 0.05);
  sfxBus.gain.cancelScheduledValues(now); sfxBus.gain.setTargetAtTime(s, now, 0.02);
}

/* ---------- 음 하나 ---------- */
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function midi(n) {
  const m = /^([A-G])(#|b)?(\d)$/.exec(n); if (!m) return null;
  return 12 * (+m[3] + 1) + NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
}
const hz = m => 440 * Math.pow(2, (m - 69) / 12);

// 오실레이터 하나: wave(sine|square|triangle|sawtooth|p25|p12), f→f2로 미끄러짐
function tone(bus, t, f, dur, wave, vol, f2 = null, attack = 0.005) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  if (wave === 'p25') o.setPeriodicWave(pulse[0.25]); else if (wave === 'p12') o.setPeriodicWave(pulse[0.125]); else o.type = wave;
  o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + attack);
  g.gain.setValueAtTime(vol, t + Math.max(attack, dur * 0.6));
  g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  o.connect(g); g.connect(bus);
  o.start(t); o.stop(t + dur + 0.02);
}
// 잡음: 드럼·쪼르륵·쿵. type: lowpass|highpass|bandpass
function noise(bus, t, dur, vol, type = 'highpass', freq = 6000, freq2 = null) {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; f.type = type; f.frequency.setValueAtTime(freq, t);
  if (freq2) f.frequency.exponentialRampToValueAtTime(freq2, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  s.connect(f); f.connect(g); g.connect(bus);
  s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
}

/* ---------- 악기 (부드러운 소리) ---------- */
// 음 하나의 공통 꼴: 오실레이터 → (필터) → 음량 곡선
function osc(t, f, type, det = 0) { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (det) o.detune.setValueAtTime(det, t); return o; }
// 피아노: 사인 + 삼각(몸통) + 한 옥타브 위 사인, 바로 커졌다가 천천히 사라짐
function piano(out, t, f, dur, vol) {
  const g = ctx.createGain(), end = t + dur + 1.1;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.005);
  g.gain.setTargetAtTime(vol * 0.32, t + 0.005, 0.16); g.gain.setTargetAtTime(0, t + Math.max(dur, 0.12), 0.22);
  const parts = [[osc(t, f, 'sine'), 1], [osc(t, f, 'triangle', 4), 0.35], [osc(t, f * 2, 'sine', -3), 0.18], [osc(t, f * 3, 'sine'), 0.05]];
  for (const [o, k] of parts) { const m = ctx.createGain(); m.gain.value = k; o.connect(m); m.connect(g); o.start(t); o.stop(end); }
  g.connect(out);
}
// 기타 튕김: 톱니파를 저음 필터로 빠르게 닫음
function pluck(out, t, f, dur, vol) {
  const o = osc(t, f, 'sawtooth'), fl = ctx.createBiquadFilter(), g = ctx.createGain(), end = t + Math.min(dur, 0.5) + 0.7;
  fl.type = 'lowpass'; fl.Q.value = 0.8; fl.frequency.setValueAtTime(Math.min(9000, f * 8), t); fl.frequency.exponentialRampToValueAtTime(Math.max(300, f * 1.2), t + 0.22);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.003); g.gain.setTargetAtTime(0, t + 0.003, 0.18 + Math.min(dur, 0.6) * 0.25);
  o.connect(fl); fl.connect(g); g.connect(out); o.start(t); o.stop(end);
}
// 벨(글로켄): 높은 사인 + 어긋난 배음, 맑게 울리고 사라짐
function bell(out, t, f, dur, vol) {
  const g = ctx.createGain(), end = t + 1.4;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.002); g.gain.setTargetAtTime(0, t + 0.002, 0.28);
  for (const [r, k] of [[1, 1], [2.76, 0.28], [5.4, 0.08]]) { const o = osc(t, f * r, 'sine'), m = ctx.createGain(); m.gain.value = k; o.connect(m); m.connect(g); o.start(t); o.stop(end); }
  g.connect(out);
}
// 플루트: 사인에 숨결(살짝 떨림), 부드럽게 시작
function flute(out, t, f, dur, vol) {
  const o = osc(t, f, 'sine'), o2 = osc(t, f * 2, 'sine'), g = ctx.createGain(), m2 = ctx.createGain(), lfo = osc(t, 5.2, 'sine'), ld = ctx.createGain(), end = t + dur + 0.4;
  ld.gain.value = 5; lfo.connect(ld); ld.connect(o.detune); ld.connect(o2.detune); m2.gain.value = 0.12;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.06); g.gain.setValueAtTime(vol * 0.9, t + Math.max(0.07, dur)); g.gain.setTargetAtTime(0, t + Math.max(0.07, dur), 0.09);
  o.connect(g); o2.connect(m2); m2.connect(g); g.connect(out);
  for (const x of [o, o2, lfo]) { x.start(t); x.stop(end); }
}
// 화음 깔개: 살짝 어긋난 삼각파 둘을 부드러운 필터로, 천천히 시작
function pad(out, t, notes, dur, vol) {
  const fl = ctx.createBiquadFilter(), g = ctx.createGain(), end = t + dur + 0.9;
  fl.type = 'lowpass'; fl.frequency.value = 1100; fl.Q.value = 0.3;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.5, dur * 0.4)); g.gain.setValueAtTime(vol, t + dur); g.gain.setTargetAtTime(0, t + dur, 0.25);
  for (const n of notes) for (const det of [-7, 7]) { const o = osc(t, hz(n), 'triangle', det); o.connect(fl); o.start(t); o.stop(end); }
  fl.connect(g); g.connect(out);
}
// 베이스: 사인 + 약한 삼각
function bass(out, t, f, dur, vol) {
  const g = ctx.createGain(), end = t + dur + 0.3;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.setTargetAtTime(vol * 0.55, t + 0.01, 0.2); g.gain.setTargetAtTime(0, t + dur, 0.06);
  for (const [o, k] of [[osc(t, f, 'sine'), 1], [osc(t, f, 'triangle'), 0.3]]) { const m = ctx.createGain(); m.gain.value = k; o.connect(m); m.connect(g); o.start(t); o.stop(end); }
  g.connect(out);
}
const LEAD = { piano, pluck, bell, flute, pulse: piano, triangle: flute };
const LEADVOL = { piano: 0.2, pluck: 0.13, bell: 0.12, flute: 0.16 };

/* ---------- 배경음악 ---------- */
const CHORD = { '': [0, 4, 7], m: [0, 3, 7] };
function chordNotes(c) { const m = /^([A-G](?:#|b)?)(m?)$/.exec(c); const root = midi(m[1] + '3'); return CHORD[m[2]].map(x => root + x); }
// 곡 악보를 칸 단위로 펼침 (처음 한 번)
function compile(tr) {
  if (tr._steps) return tr._steps;
  const lead = [];
  tr.mel.forEach((bar, bi) => {
    const tk = bar.trim().split(/\s+/);
    if (tk.length !== 16) console.warn('music: bar', bi, 'has', tk.length, 'steps');
    tk.forEach(x => lead.push(x));
  });
  const steps = [];
  for (let i = 0; i < lead.length; i++) {
    const x = lead[i];
    let len = 0;
    if (x !== '-' && x !== '.') { len = 1; while (lead[i + len] === '-') len++; }
    steps.push({ note: len ? midi(x) : null, len });
  }
  tr._steps = steps;
  return steps;
}
// 한 칸(16분음표) 연주: 멜로디·화음·베이스·드럼
function playStep(out, tr, i, t, sd) {
  const steps = tr._steps, n = i % steps.length, bar = Math.floor(n / 16), inBar = n % 16;
  const lead = tr.lead in LEAD ? tr.lead : 'piano', lk = LEAD[lead] === flute ? 'flute' : LEAD[lead] === piano ? 'piano' : lead;
  const s = steps[n];
  if (s.note) LEAD[lead](out, t, hz(s.note - (tr.down ? 12 : 0)), s.len * sd * 0.95, LEADVOL[lk] * (tr.leadVol ?? 1));
  const ch = chordNotes(tr.chords[bar % tr.chords.length]);
  if (tr.pad && inBar === 0) pad(out, t, ch.map(x => x + 12), sd * 16, 0.028 * tr.pad);
  if (tr.bass === 'pump') { if (inBar % 4 === 0) bass(out, t, hz(ch[0] - 12 + (inBar % 8 === 4 ? 12 : 0)), sd * 2.6, 0.2); }
  else if (inBar === 0 || inBar === 8) bass(out, t, hz(inBar ? ch[2] - 12 : ch[0] - 12), sd * 7.5, 0.18);
  if (tr.arp && inBar % tr.arp === 0) { const k = (inBar / tr.arp) % 4, f = hz(ch[[0, 1, 2, 1][k]] + 24); (tr.arpInst === 'pluck' ? pluck : bell)(out, t, tr.arpInst === 'pluck' ? f / 2 : f, sd * tr.arp * 0.8, tr.arpInst === 'pluck' ? 0.045 : 0.03); }
  const dr = tr.drums[inBar], dv = tr.drumVol ?? 1;
  if (!dv) return;
  if (dr === 'k') { const g = ctx.createGain(), o = osc(t, 110, 'sine'); o.frequency.exponentialRampToValueAtTime(46, t + 0.16); g.gain.setValueAtTime(0.34 * dv, t); g.gain.exponentialRampToValueAtTime(0.0008, t + 0.2); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.22); }
  else if (dr === 's') noise(out, t, 0.14, 0.07 * dv, 'bandpass', 2600);
  else if (dr === 'h') noise(out, t, 0.045, 0.022 * dv, 'highpass', 7500);
}
function startTrack(name) {
  const tr = TRACKS[name]; if (!tr || !ctx) return;
  const now = ctx.currentTime;
  if (play) { const old = play.gain; old.gain.cancelScheduledValues(now); old.gain.setTargetAtTime(0, now, 0.15); setTimeout(() => old.disconnect(), 1500); }
  const gain = ctx.createGain(); gain.gain.setValueAtTime(0, now); gain.gain.linearRampToValueAtTime(tr.vol ?? 1, now + 0.5); gain.connect(bgmBus);
  play = { name, tr, gain, step: 0, next: now + 0.08 };
  compile(tr);
}
let rendering = false;
function tick() {
  if (rendering || !ctx) return;
  watch();
  if (!play || ctx.state !== 'running') return;
  const { tr } = play, sd = 60 / tr.bpm / 4;
  // 화면이 꺼져 있던 동안 밀린 음은 한꺼번에 몰아 치지 않고 건너뛴다
  if (play.next < ctx.currentTime - 0.2) { const miss = Math.ceil((ctx.currentTime - play.next) / sd); play.step += miss; play.next += miss * sd; }
  while (play.next < ctx.currentTime + 0.12) { playStep(play.gain, tr, play.step, play.next, sd); play.step++; play.next += sd; }
}
// 자동 테스트용: 곡을 소리 없이 미리 만들어 크기를 잰다 { peak, rms }
export async function renderTrack(name, secs = 20) {
  const tr = TRACKS[name]; if (!tr) return null;
  const keep = { ctx, bgmBus, sfxBus, noiseBuf }, sr = 22050;
  rendering = true;
  try {
    ctx = new OfflineAudioContext(2, sr * secs, sr); bgmBus = ctx.createGain(); sfxBus = ctx.createGain(); bgmBus.gain.value = 0.55 * 0.6;
    const comp = ctx.createDynamicsCompressor(); wire(bgmBus, sfxBus, comp); comp.connect(ctx.destination);
    const g = ctx.createGain(); g.gain.value = tr.vol ?? 1; g.connect(bgmBus); compile(tr);
    const sd = 60 / tr.bpm / 4; for (let i = 0, t = 0.05; t < secs - 0.5; i++, t += sd) playStep(g, tr, i, t, sd);
    const buf = await ctx.startRendering(); let peak = 0, sum = 0; const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (v > peak) peak = v; sum += v * v; }
    return { peak: +peak.toFixed(3), rms: +Math.sqrt(sum / d.length).toFixed(4) };
  } finally { ({ ctx, bgmBus, sfxBus, noiseBuf } = keep); rendering = false; if (play && ctx) play.next = Math.max(play.next, ctx.currentTime + 0.05); }
}
// 배경음악 바꾸기 (같은 곡이면 그대로 이어서)
export function bgm(name) {
  want = name;
  if (!ctx || ctx.state !== 'running') return;
  if (play?.name !== name) startTrack(name);
}
// 일시정지 등에서 배경음악 작게
export function duckBgm(on) { duck = on; applyVolumes(); }

/* ---------- 효과음 ---------- */
const SFX = {
  click: t => tone(sfxBus, t, 880, 0.04, 'p25', 0.12),
  pick: t => tone(sfxBus, t, 620, 0.08, 'p25', 0.14, 1000),
  pill: t => { tone(sfxBus, t, 1250, 0.05, 'p25', 0.12); tone(sfxBus, t + 0.04, 1660, 0.06, 'p25', 0.1); },
  packDone: (t, n = 1) => [784, 1047].map(f => f * 2 ** ((n - 1) / 12)).forEach((f, i) => tone(sfxBus, t + i * 0.06, f, 0.09, 'p25', 0.12)),
  wrong: t => { tone(sfxBus, t, 220, 0.12, 'sawtooth', 0.14); tone(sfxBus, t + 0.13, 165, 0.18, 'sawtooth', 0.14); },
  pour: t => noise(sfxBus, t, 0.35, 0.08, 'bandpass', 900, 2200),
  ok: t => [1047, 1319, 1568].forEach((f, i) => tone(sfxBus, t + i * 0.07, f, 0.12, 'p25', 0.12)),
  fail: t => [523, 415].forEach((f, i) => tone(sfxBus, t + i * 0.1, f, 0.14, 'p25', 0.12)),
  atc: t => { tone(sfxBus, t, 520, 0.06, 'square', 0.08); tone(sfxBus, t + 0.08, 520, 0.06, 'square', 0.08); noise(sfxBus, t + 0.16, 0.25, 0.05, 'bandpass', 600); },
  ding: t => { tone(sfxBus, t, 1319, 0.6, 'sine', 0.22); tone(sfxBus, t, 2637, 0.4, 'sine', 0.06); },
  coin: t => { tone(sfxBus, t, 988, 0.06, 'p25', 0.13); tone(sfxBus, t + 0.06, 1319, 0.22, 'p25', 0.13); },
  // 콤보가 길수록 한 음씩 높아진다 (5음 음계, 20콤보까지)
  combo: (t, n = 2) => { const k = Math.min(18, Math.max(0, n - 2)), f0 = 523 * 2 ** ((Math.floor(k / 5) * 12 + [0, 2, 4, 7, 9][k % 5]) / 12); [1, 1.25, 1.5].forEach((m, i) => tone(sfxBus, t + i * 0.045, f0 * m, 0.08, 'p25', 0.1)); },
  tier: t => [784, 988, 1175, 1568, 1976].forEach((f, i) => tone(sfxBus, t + i * 0.05, f, i === 4 ? 0.35 : 0.08, 'p25', 0.11)),
  perfect: t => { [1319, 1760, 2637].forEach((f, i) => tone(sfxBus, t + i * 0.055, f, i === 2 ? 0.3 : 0.08, 'p25', 0.12)); tone(sfxBus, t, 130, 0.12, 'sine', 0.35, 60); },
  ready: t => [659, 880, 1319].forEach((f, i) => tone(sfxBus, t + i * 0.08, f, 0.14, 'p25', 0.12)),
  focus: t => { noise(sfxBus, t, 0.5, 0.16, 'bandpass', 500, 4200); [392, 523, 784, 1047].forEach((f, i) => tone(sfxBus, t + i * 0.06, f, i === 3 ? 0.4 : 0.1, 'p25', 0.12)); },
  beat: t => { tone(sfxBus, t, 78, 0.1, 'sine', 0.3, 46); tone(sfxBus, t + 0.17, 72, 0.1, 'sine', 0.22, 44); },
  door: t => { tone(sfxBus, t, 1047, 0.35, 'sine', 0.14); tone(sfxBus, t + 0.14, 784, 0.45, 'sine', 0.14); },
  angry: t => tone(sfxBus, t, 220, 0.3, 'sawtooth', 0.12, 110),
  soldout: t => { tone(sfxBus, t, 392, 0.12, 'p25', 0.1); tone(sfxBus, t + 0.14, 330, 0.2, 'p25', 0.1); },
  round: t => [[523, 0], [784, 0.09], [1047, 0.18], [1568, 0.27]].forEach(([f, d], i) => tone(sfxBus, t + d, f, i === 3 ? 0.4 : 0.09, 'p25', 0.12)),   // 라운드 오름
  roundRush: t => { for (let i = 0; i < 3; i++) { tone(sfxBus, t + i * 0.22, 587, 0.1, 'square', 0.09); tone(sfxBus, t + i * 0.22 + 0.11, 784, 0.1, 'square', 0.09); } noise(sfxBus, t + 0.66, 0.5, 0.22, 'lowpass', 1800, 200); tone(sfxBus, t + 0.66, 196, 0.6, 'sawtooth', 0.12, 98); },   // 특별 라운드
  alarm: t => { for (let i = 0; i < 4; i++) tone(sfxBus, t + i * 0.16, i % 2 ? 660 : 880, 0.14, 'square', 0.08); },
  heart: t => { tone(sfxBus, t, 90, 0.12, 'sine', 0.5, 50); tone(sfxBus, t + 0.18, 90, 0.12, 'sine', 0.45, 50); [1568, 2093, 2637].forEach((f, i) => tone(sfxBus, t + 0.32 + i * 0.07, f, 0.18, 'sine', 0.08)); },
  fanfare: t => [[523, 0], [659, 0.12], [784, 0.24], [1047, 0.36], [784, 0.5], [1047, 0.62]].forEach(([f, d], i) => tone(sfxBus, t + d, f, i === 5 ? 0.5 : 0.11, 'p25', 0.12)),
  cash: t => { noise(sfxBus, t, 0.08, 0.12, 'highpass', 3000); tone(sfxBus, t + 0.06, 1568, 0.08, 'p25', 0.1); tone(sfxBus, t + 0.13, 2093, 0.3, 'p25', 0.1); },
  tick: t => tone(sfxBus, t, 1500, 0.025, 'square', 0.05),
  stop: t => { tone(sfxBus, t, 600, 0.1, 'p25', 0.14, 300); noise(sfxBus, t, 0.06, 0.1, 'lowpass', 1200); },
  goal: t => [784, 988, 1175, 1568].forEach((f, i) => tone(sfxBus, t + i * 0.09, f, 0.14, 'p25', 0.12)),
  choice: t => { tone(sfxBus, t, 784, 0.06, 'p25', 0.12); tone(sfxBus, t + 0.06, 1047, 0.1, 'p25', 0.12); },
  caption: t => { tone(sfxBus, t, 1568, 0.8, 'sine', 0.1); tone(sfxBus, t + 0.12, 2093, 0.8, 'sine', 0.07); },
  crash: t => { noise(sfxBus, t, 0.9, 0.35, 'lowpass', 1400, 80); tone(sfxBus, t, 440, 0.9, 'sawtooth', 0.12, 55); },
  phone: t => { for (let i = 0; i < 8; i++) tone(sfxBus, t + i * 0.06, i % 2 ? 1300 : 1600, 0.055, 'square', 0.06); },
  coinBig: t => { for (let i = 0; i < 3; i++) { tone(sfxBus, t + i * 0.1, 988, 0.05, 'p25', 0.12); tone(sfxBus, t + i * 0.1 + 0.05, 1319, 0.12, 'p25', 0.12); } },
};
export function sfx(name, arg) {
  window.ptSfxLog?.push(name);   // 자동 테스트용: 불린 소리 이름
  if (rendering || !ctx || ctx.state !== 'running' || !settings.sfx.on || !SFX[name]) return;
  sfxCount++;
  const t = ctx.currentTime + 0.005;
  SFX[name](t, arg);
}

// 자동 테스트용: 지금 상태
window.ptRender = renderTrack;
// 자동 테스트용: 효과음 하나를 소리 없이 만들어 크기를 잰다
window.ptRenderSfx = async name => {
  const keep = { ctx, bgmBus, sfxBus, noiseBuf }, sr = 22050; rendering = true;
  try {
    ctx = new OfflineAudioContext(2, sr * 2, sr); bgmBus = ctx.createGain(); sfxBus = ctx.createGain(); sfxBus.gain.value = 0.8;
    const comp = ctx.createDynamicsCompressor(); wire(bgmBus, sfxBus, comp); comp.connect(ctx.destination);
    SFX[name](0.02); const d = (await ctx.startRendering()).getChannelData(0);
    let peak = 0, sum = 0, n = 0; for (const v of d) { const a = Math.abs(v); if (a > peak) peak = a; if (a > 0.002) { sum += v * v; n++; } }
    return [+peak.toFixed(3), +Math.sqrt(sum / Math.max(1, n)).toFixed(3)];
  } finally { ({ ctx, bgmBus, sfxBus, noiseBuf } = keep); rendering = false; }
};
window.ptAudio = () => ({ want, playing: play?.name || null, state: ctx?.state || 'none', sfxCount, settings: JSON.parse(JSON.stringify(settings)), ctx });
// 시작하자마자 소리 장치를 만들어 둔다. 휴대폰 앱은 터치 없이도 소리를 낼 수 있어 타이틀 음악이 바로 나온다
// (웹 브라우저는 규칙상 'suspended'로 만들어지고, 첫 터치 때 unlock이 켠다)
if (init()) { if (ctx.state === 'running') ran = true; wake(!!window.Capacitor?.isNativePlatform?.()); }
