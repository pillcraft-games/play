// 기념 카드 (M21): 결혼 엔딩·무한 러시 결과를 1080×1350 그림 한 장으로 만들어 나눈다
// 앱: 휴대폰 공유 창(@capacitor/filesystem에 잠깐 저장 → @capacitor/share). 웹: PNG로 내려받기
import { t, getLang } from './i18n.js';
import { W, H, C, txt, button } from './ui.js';
import { LAYOUT } from '../data/layout.js';
import { sfx } from './audio.js';

const CW = 1080, CH = 1350, F = 'Jua,"Noto Sans KR",sans-serif';
const plug = n => window.PT_FAKE?.[n] || window.Capacitor?.Plugins?.[n];
const inApp = () => !!(window.PT_FAKE?.Share || window.Capacitor?.isNativePlatform?.());

function rr(q, x, y, w, h, r) { q.beginPath(); q.moveTo(x + r, y); q.arcTo(x + w, y, x + w, y + h, r); q.arcTo(x + w, y + h, x, y + h, r); q.arcTo(x, y + h, x, y, r); q.arcTo(x, y, x + w, y, r); q.closePath(); }
// 글자: 칸보다 길면 줄여서
function word(q, str, x, y, size, color, max, align = 'center') { q.font = size + 'px ' + F; const w = q.measureText(str).width; if (w > max) q.font = Math.floor(size * max / w) + 'px ' + F; q.fillStyle = color; q.textAlign = align; q.textBaseline = 'middle'; q.fillText(str, x, y); }

// o: { kind: 'wed', id, names, shop, rows: [[이름, 값]] } 또는 { kind: 'endless', bg, title, score, rows }
export function drawCard(s, o) {
  const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH;
  const q = cv.getContext('2d'), src = k => (s.textures.exists(k) ? s.textures.get(k).getSourceImage() : null);
  const put = (k, cx, by, h) => { const im = src(k); if (!im) return; const sh = im.width === 512 && im.height === 1024 ? 711 : im.height, w = im.width * h / sh; q.drawImage(im, 0, 0, im.width, sh, cx - w / 2, by - h, w, h); };   // 인물 그림 파일은 아래 30%가 안 쓰는 자리(artfiles.js SIZES)
  const bg = q.createLinearGradient(0, 0, 0, CH); bg.addColorStop(0, '#ffe3ec'); bg.addColorStop(1, '#cfeee8'); q.fillStyle = bg; q.fillRect(0, 0, CW, CH);
  // 꽃잎
  for (let i = 0; i < 46; i++) { q.save(); q.translate((i * 397) % CW, (i * 283) % CH); q.rotate(i); q.globalAlpha = 0.6; q.fillStyle = ['#f7a8c2', '#ffffff', '#ffc4d6'][i % 3]; q.beginPath(); q.ellipse(0, 0, 13, 8, 0, 0, 7); q.fill(); q.restore(); }
  // 사진 틀
  const px = 70, py = 70, pw = 940, ph = 640;
  q.save(); q.shadowColor = 'rgba(60,20,40,.3)'; q.shadowBlur = 30; q.shadowOffsetY = 12; q.fillStyle = '#ffffff'; rr(q, px - 20, py - 20, pw + 40, ph + 40, 26); q.fill(); q.restore();
  q.save(); rr(q, px, py, pw, ph, 14); q.clip();
  const im = src(o.kind === 'wed' ? 'bg_bomnal' : o.bg);
  if (im) { const k = Math.max(pw / im.width, ph / im.height); q.drawImage(im, px + (pw - im.width * k) / 2, py + (ph - im.height * k) / 2, im.width * k, im.height * k); }
  if (o.kind === 'wed') { word(q, LAYOUT.name, px + pw / 2, py + ph * 0.37, 46, '#ffffff', 420); put('heroW_s', px + pw * 0.35, py + ph + 6, 540); put('w_' + o.id + '_s', px + pw * 0.65, py + ph + 6, 540); }
  else put(o.hero || 'pharm', px + pw * 0.5, py + ph - 24, 330);
  q.restore();
  // 글
  if (o.kind === 'wed') { word(q, o.names, CW / 2, 800, 74, '#c4506a', 960); word(q, t('cardWed', { shop: o.shop }), CW / 2, 872, 34, '#5a4a50', 940); }
  else { word(q, o.title, CW / 2, 790, 48, '#0e4f50', 940); word(q, t('cardScore', { n: o.score }), CW / 2, 866, 78, '#e0312b', 940); }
  o.rows.forEach(([k, v], i) => {
    const y = 960 + i * 70; q.fillStyle = 'rgba(255,255,255,.75)'; rr(q, 130, y - 29, 820, 58, 16); q.fill();
    word(q, k, 160, y, 30, '#5b726f', 360, 'left'); word(q, v, 920, y, 32, '#10201f', 400, 'right');
  });
  const logo = src('logo_' + (getLang() === 'en' ? 'en' : 'ko'));
  if (logo) { const k = Math.min(560 / logo.width, 170 / logo.height); q.drawImage(logo, (CW - logo.width * k) / 2, CH - 24 - logo.height * k, logo.width * k, logo.height * k); }
  else word(q, t('title'), CW / 2, CH - 80, 40, '#0e4f50', 900);
  return cv;
}

export function openShare(s, o) {
  const cv = drawCard(s, o), key = 'shareCard';
  if (s.textures.exists(key)) s.textures.remove(key);
  s.textures.addCanvas(key, cv);
  const c = s.add.container(0, 0).setDepth(6000), dl = !inApp() && window.claude?.use ? window.claude.use('downloads').catch(() => null) : null;
  const msg = txt(s, 960, 500, '', 20, '#ffffff', { align: 'center', wordWrap: { width: 480 }, lineSpacing: 6 }).setOrigin(0.5);
  c.add([s.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.8).setInteractive(), s.add.image(380, H / 2, key).setDisplaySize(528, 660), txt(s, 960, 180, t('cardTitle'), 38, '#ffffff').setOrigin(0.5), txt(s, 960, 236, t(inApp() ? 'cardSubApp' : 'cardSubWeb'), 20, '#bfe0da', { align: 'center', wordWrap: { width: 480 }, lineSpacing: 6 }).setOrigin(0.5), msg]);
  let busy = false;
  const act = async () => {
    if (busy) return; busy = true; msg.setText('');
    let ok = '';
    try { ok = await (inApp() ? shareApp(cv) : saveWeb(cv, dl)); } catch (e) { ok = /cancel|abort|declin/i.test(e?.message || e?.code || '') ? '' : 'cardFail'; }
    busy = false; if (msg.active) msg.setText(ok ? t(ok) : ''); if (ok === 'cardSaved') sfx('goal');
  };
  c.add(button(s, 960, 330, 380, 70, t(inApp() ? 'cardShare' : 'cardSave'), act, { fill: 0xe0507e, size: 27 }));
  c.add(button(s, 960, 420, 380, 58, t('textClose'), () => c.destroy(), { fill: 0x5b726f, size: 23 }));
  s.shareBox = { c, cv, act, msg };   // 시험용
  return c;
}

async function shareApp(cv) {
  const FS = plug('Filesystem'), SH = plug('Share');
  if (!FS || !SH) return 'cardFail';
  const f = await FS.writeFile({ path: 'pharmacy-tycoon-card.png', data: cv.toDataURL('image/png').split(',')[1], directory: 'CACHE' });
  await SH.share({ title: t('title'), files: [f.uri], dialogTitle: t('cardShare') });
  return '';
}
async function saveWeb(cv, dl) {
  const blob = await new Promise(r => cv.toBlob(r, 'image/png')), name = 'pharmacy-tycoon-card.png';
  if (dl) {   // claude.ai 안에서는 내려받기 기능을 거친다 (보는 사람에 따라 못 쓸 수도 있음)
    const d = await Promise.race([dl, new Promise(r => setTimeout(() => r(null), 4000))]);
    if (!d) return 'cardNoSave';
    await d.save({ filename: name, data: blob }); return 'cardSaved';
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000); return 'cardSaved';
}
