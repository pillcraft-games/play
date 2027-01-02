import { needArt } from '../artfiles.js';
import { sceneKeys } from '../artneeds.js';
import { t } from '../i18n.js';
import { W, H, C, txt, won, button, fitIn } from '../ui.js';
import { B } from '../../data/balance.js';
import { rollNews } from '../../data/events.js';
import { visitDue, nextVisit, dealGroups } from '../systems/market.js';
import { stageOf } from '../../data/stages.js';
import { STAFF, PHARM } from '../../data/staff.js';
import { clampSkill, levelOf, workerDef, wageOf, learnOf } from '../systems/staff.js';
import { STAFF_LOVE } from '../../data/love.js';
import { clampAff } from '../systems/love.js';
import { goalText } from '../systems/goals.js';
import { dueEpisode, markReady } from '../systems/love.js';
import { HEROINES } from '../../data/love.js';
import { bgm, sfx } from '../audio.js';
import { momRescue } from '../systems/mom.js';
import { dayTags, pickReviews } from '../systems/reviews.js';
import { mailTags, rollLetter } from '../systems/mail.js';
import { achDay } from '../systems/achieve.js';
import { reviewPanel } from '../reviewpanel.js';
import { pickText, openText } from '../nighttext.js';
import { doubleButton } from '../doublebtn.js';
import { newsFits, rollWeather, seasonOf } from '../systems/weather.js';

export class Result extends Phaser.Scene {
  constructor() { super('Result'); }
  preload() { needArt(this, sceneKeys(this.registry.get('G'), 'Result')); }   // 이 화면에 필요한 큰 그림만 기다린다
  create({ stats }) {
    const G = this.registry.get('G');
    bgm('night'); sfx('fanfare');
    // 하루 마감: 임대료(단계별)와 직원 일당을 내고, 다음 날 준비 모드로 넘어감
    const rent = stageOf(G.stage || 1).rent, sf = stats.staff, pf = stats.pharm;
    G.money -= rent;
    if (sf) {
      G.money -= wageOf(sf.id);
      G.staff.skill = clampSkill(G.staff.skill + STAFF.perDay * learnOf(sf.id)); sf.to = G.staff.skill;
      const lv = stats.love[sf.id];
      if (lv) { G.love[sf.id].aff = clampAff(G.love[sf.id].aff + STAFF_LOVE.day); lv.to = G.love[sf.id].aff; }
    }
    if (pf) {
      G.money -= PHARM.wage;
      G.pharmacist.skill = clampSkill(G.pharmacist.skill + PHARM.perDay); pf.to = G.pharmacist.skill;
      const lv = stats.love[pf.id];
      if (lv) { G.love[pf.id].aff = clampAff(G.love[pf.id].aff + STAFF_LOVE.day); lv.to = G.love[pf.id].aff; }
    }
    G.totalRevenue = (G.totalRevenue || 0) + stats.revenue + stats.tips + (stats.fast || 0);
    const ach = achDay(G, stats);   // 업적 보상은 아래 '가진 돈'에 들어간다
    // 왼쪽 결산 표, 오른쪽 손님 리뷰 (M21)
    const g = this.add.graphics(), LX = 40, LW = 690;
    g.fillStyle(C.house).fillRect(0, 0, W, H);
    g.fillStyle(0xffffff).fillRoundedRect(LX, 28, LW, 584, 20);
    txt(this, LX + LW / 2, 68, t('resultTitle', { n: G.day }), 36, C.houseCss).setOrigin(0.5);
    reviewPanel(this, LX + LW + 24, 28, W - 80 - LW - 24, 584, pickReviews(G, dayTags(G.day, G.weather, stats)), G.rep);
    const dr = G.rep - stats.rep0;
    const goal = G.goal && G.goal.day === G.day ? G.goal : null;
    const rows = [
      [t('revenue'), won(stats.revenue)],
      [t('tips'), won(stats.tips)],
      ...(stats.fever ? [[t('feverBonus'), won(stats.fever)]] : []),
      ...(stats.fast ? [[t('fastBonus'), '+' + won(stats.fast), 'good']] : []),
      [t('rentRow'), '−' + won(rent), 'warn'],
      ...(sf ? [[t('wageRow'), '−' + won(wageOf(sf.id)), 'warn']] : []),
      ...(pf ? [[t('pharmWageRow') + ' · ' + t('pharmServed', { n: pf.tasks }), '−' + won(PHARM.wage), 'warn']] : []),
      [t('served'), t('people', { n: stats.served })],
      [t('missed'), t('people', { n: stats.missed })],
      [t('soldOutRow'), t('people', { n: stats.soldOut || 0 }), stats.soldOut ? 'warn' : ''],
      [t('wrong'), t('times', { n: stats.wrong })],
    ];
    if (goal) rows.push([t('goalRow') + ' · ' + goalText(goal), goal.done ? '✔ +' + won(goal.reward) : '✖ ' + t('goalFail'), goal.done ? 'good' : 'warn']);
    for (const id in stats.love || {}) { const lv = stats.love[id]; if (lv.visited) rows.push([t('loveRow', { name: HEROINES[id].ko }), lv.from + ' → ' + lv.to, lv.to >= lv.from ? 'love' : 'warn']); }
    if (sf) { const up = levelOf(sf.to) > sf.lv0; rows.push([t('skillRow', { name: workerDef(sf.id).ko }), Math.floor(sf.from) + ' → ' + Math.floor(sf.to) + (up ? '  ' + t('skillNew') : ''), up ? 'good' : '']); }
    if (pf) { const up = levelOf(pf.to, PHARM) > pf.lv0; rows.push([t('skillRow', { name: HEROINES[pf.id].ko }), Math.floor(pf.from) + ' → ' + Math.floor(pf.to) + (up ? '  ' + t('skillNew') : ''), up ? 'good' : '']); }
    rows.push([t('repChange'), (dr >= 0 ? '+' : '−') + Math.abs(dr).toFixed(2) + '  (★ ' + G.rep.toFixed(1) + ')']);
    if (ach) rows.push([t('achRow'), '+' + won(ach), 'good']);
    rows.push([t('money'), won(G.money), 'total']);
    const rh = Math.min(38, Math.floor(466 / (rows.length - 1)));
    let moneyTx;
    rows.forEach(([k, v, kind], i) => {
      const y = 116 + i * rh, L = LX + 36, R = LX + LW - 36;
      const kt = txt(this, L, y, k, Math.min(23, rh - 7), C.mute).setOrigin(0, 0.5);
      const col = kind === 'total' ? '#c4261f' : kind === 'warn' ? '#b5532a' : kind === 'good' ? '#0f7a5a' : kind === 'love' ? '#e0507e' : C.ink;
      const vt = txt(this, R, y, v, Math.min(25, rh - 5), col).setOrigin(1, 0.5);
      if (kt.width + vt.width > R - L - 16) fitIn(kt, Math.max(120, R - L - 16 - vt.width), rh);
      if (kind === 'total') moneyTx = vt;
    });
    // 다음 날로: 내일의 뉴스, 오늘 밤 특가, 도매상 방문을 여기서 정한다 (다시 불러와도 바뀌지 않게)
    const tags = mailTags(G.weather, stats, G);
    markReady(G, stats.love);   // 날짜가 바뀌기 전에: 오늘 만난 인연만 다음 이야기 준비
    G.day += 1;
    rollLetter(G, tags);   // 감사 편지 (사흘에 한 번쯤)
    G.phase = 'prep';
    G.news = rollNews(Math.random, G.day, id => newsFits(id, seasonOf(G.day).id));
    G.weather = rollWeather(Math.random, G.day, G.news);
    G.sale = null;
    G.deal = null;
    G.visit = null;
    if (visitDue(G, G.day)) {
      const groups = dealGroups(G.stage || 1);
      G.visit = groups[Math.floor(Math.random() * groups.length)];
      G.nextVisit = nextVisit(Math.random, G.day);
    }
    window.ptSave?.();
    // 준비 모드 전에: 처음이면 엄마 전화(발주 설명), 호감도 기준을 넘었으면 히로인 에피소드
    const ep = dueEpisode(G);
    const after = ep ? { script: ep.script, love: { id: ep.id, ep: ep.ep }, then: 'Prep' } : 'Prep';
    const go = () => {
      // 돈이 마이너스: 엄마 전화 (밀린 돈을 메우고 10만 원) → 그다음 원래 순서대로
      const mom = momRescue(G);
      if (mom) { window.ptSave?.(); return this.scene.start('Story', { script: mom.script, vars: { gift: won(mom.gift) }, then: !G.hints.prep ? { script: 'prepIntro', then: after } : after }); }
      if (!G.hints.prep) return this.scene.start('Story', { script: 'prepIntro', then: after });
      if (ep) return this.scene.start('Story', after);
      // 이야기가 없는 밤: 오늘 만난 인연의 문자 (M21)
      const q = pickText(G, stats.love);
      if (q) return openText(this, G, q, () => this.scene.start('Prep'));
      this.scene.start('Prep');
    };
    button(this, W - 40 - 170, 664, 340, 60, t('toPrep') + (ep ? '  ♥' : ''), go, { fill: ep ? 0xe0507e : C.red, size: 27 });
    // 보상형 광고: 오늘 순이익만큼 한 번 더 (앱에서만)
    const net = stats.revenue + stats.tips + (stats.fast || 0) - rent - (sf ? wageOf(sf.id) : 0) - (pf ? PHARM.wage : 0);
    doubleButton(this, LX + LW / 2, 664, 480, 60, G, net, () => moneyTx?.setText(won(G.money)));
  }
}
