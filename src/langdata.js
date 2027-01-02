// 영어로 바꿀 때 훑는 데이터 모듈 전부 (한글 문자열을 품은 모든 데이터)
import * as balance from '../data/balance.js';
import * as events from '../data/events.js';
import * as events4 from '../data/events4.js';
import * as incidents4 from '../data/incidents4.js';
import * as items from '../data/items.js';
import * as layout from '../data/layout.js';
import * as layout3 from '../data/layout3.js';
import * as life from '../data/life.js';
import * as love from '../data/love.js';
import * as music from '../data/music.js';
import * as partners from '../data/partners.js';
import * as partnersF from '../data/partnersF.js';
import * as people4 from '../data/people4.js';
import * as shop from '../data/shop.js';
import * as staff from '../data/staff.js';
import * as stages from '../data/stages.js';
import * as story from '../data/story/index.js';
import * as goals from './systems/goals.js';
import * as tutorial from './systems/tutorial.js';
import * as giftpref from '../data/giftpref.js';
import * as texts from '../data/story/texts.js';
import * as reviews from '../data/reviews.js';
import * as letters from '../data/letters.js';
import * as achievements from '../data/achievements.js';
import * as endless from '../data/endless.js';
import * as dates4 from '../data/dates4.js';
import * as weather from './systems/weather.js';
// 모듈 묶음(namespace) 자체는 바꿀 수 없으니, 그 안의 객체·배열만 넘긴다
export const DATA = [dates4, balance, events, events4, incidents4, items, layout, layout3, life, love, music, partners, partnersF, people4, shop, staff, stages, story, goals, tutorial, giftpref, texts, reviews, letters, achievements, endless, weather]
  .flatMap(ns => Object.values(ns).filter(v => v && typeof v === 'object'));
