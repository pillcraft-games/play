// 모든 대본과 이름표, 영업 중 히로인 대사를 한곳에 모은다
import { STORY, WHO } from './intro.js';
import { CHORONG, CHORONG_WHO, CHORONG_LINES } from './chorong.js';
import { DASOM, DASOM_WHO, DASOM_LINES } from './dasom.js';
import { HANSOL, HANSOL_WHO, HANSOL_LINES } from './hansol.js';
import { YUBIN, YUBIN_WHO, YUBIN_LINES } from './yubin.js';
import { HYUNSEO, HYUNSEO_WHO, HYUNSEO_LINES } from './hyunseo.js';
import { CHAEA, CHAEA_WHO } from './chaea.js';
import { HAYUN, HAYUN_WHO } from './hayun.js';

import { JIWOO, JIWOO_WHO, JIWOO_LINES } from './jiwoo.js';
import { SOPHIE, SOPHIE_WHO, SOPHIE_LINES } from './sophie.js';
import { YUNSEUL, YUNSEUL_WHO } from './yunseul.js';
import { STAGE3, STAGE3_WHO } from './stage3.js';
import { STAGE4, STAGE4_WHO } from './stage4.js';
import { LIFE_STORY, LIFE_WHO } from './life.js';
import { REUNION_STORY, REUNION_WHO } from './reunion.js';
import { PARTNER1_STORY, PARTNER1_WHO } from './partners1.js';
import { PARTNER2_STORY, PARTNER2_WHO } from './partners2.js';
// 여자 주인공 편
import { HAEJUN, HAEJUN_WHO, HAEJUN_LINES } from './haejun.js';
import { TAEMIN, TAEMIN_WHO, TAEMIN_LINES } from './taemin.js';
import { JEONGWOO, JEONGWOO_WHO, JEONGWOO_LINES } from './jeongwoo.js';
import { YUNHO, YUNHO_WHO } from './yunho.js';
import { SEOJIN, SEOJIN_WHO } from './seojin.js';
import { GEONWOO, GEONWOO_WHO, GEONWOO_LINES } from './geonwoo.js';
import { ETHAN, ETHAN_WHO, ETHAN_LINES } from './ethan.js';
import { JIHAN, JIHAN_WHO } from './jihan.js';
import { PARTNERF1_STORY, PARTNERF1_WHO } from './partnersF1.js';
import { PARTNERF2_STORY, PARTNERF2_WHO } from './partnersF2.js';
import { LIFEF_STORY, LIFEF_WHO } from './lifeF.js';
import { REUNIONF_STORY, REUNIONF_WHO } from './reunionF.js';
import { NEWLYWED } from './newlywed.js';
import { INTROF, INTROF_WHO } from './introF.js';

export const ALL_STORY = { ...STORY, ...CHORONG, ...DASOM, ...HANSOL, ...YUBIN, ...HYUNSEO, ...CHAEA, ...HAYUN, ...JIWOO, ...SOPHIE, ...YUNSEUL, ...STAGE3, ...STAGE4, ...LIFE_STORY, ...NEWLYWED, ...REUNION_STORY, ...PARTNER1_STORY, ...PARTNER2_STORY,
  ...HAEJUN, ...TAEMIN, ...JEONGWOO, ...YUNHO, ...SEOJIN, ...GEONWOO, ...ETHAN, ...JIHAN, ...PARTNERF1_STORY, ...PARTNERF2_STORY, ...LIFEF_STORY, ...REUNIONF_STORY, ...INTROF };
export const ALL_WHO = { ...WHO, ...CHORONG_WHO, ...DASOM_WHO, ...HANSOL_WHO, ...YUBIN_WHO, ...HYUNSEO_WHO, ...CHAEA_WHO, ...HAYUN_WHO, ...JIWOO_WHO, ...SOPHIE_WHO, ...YUNSEUL_WHO, ...STAGE3_WHO, ...STAGE4_WHO, ...LIFE_WHO, ...REUNION_WHO, ...PARTNER1_WHO, ...PARTNER2_WHO,
  ...HAEJUN_WHO, ...TAEMIN_WHO, ...JEONGWOO_WHO, ...YUNHO_WHO, ...SEOJIN_WHO, ...GEONWOO_WHO, ...ETHAN_WHO, ...JIHAN_WHO, ...PARTNERF1_WHO, ...PARTNERF2_WHO, ...LIFEF_WHO, ...REUNIONF_WHO, ...INTROF_WHO };
export const ALL_LINES = { chorong: CHORONG_LINES, dasom: DASOM_LINES, hansol: HANSOL_LINES, yubin: YUBIN_LINES, hyunseo: HYUNSEO_LINES, jiwoo: JIWOO_LINES, sophie: SOPHIE_LINES,
  haejun: HAEJUN_LINES, taemin: TAEMIN_LINES, jeongwoo: JEONGWOO_LINES, geonwoo: GEONWOO_LINES, ethan: ETHAN_LINES };
// 남녀 공통 장면: 여자 편에서 따로 쓴 대본(X_f)이 없으면 낱말만 바꿔 읽는다 (src/scenes/Story.js)
export const SHARED = new Set([...Object.keys(STORY), ...Object.keys(STAGE3), ...Object.keys(STAGE4), ...Object.keys(LIFE_STORY), ...Object.keys(NEWLYWED)]);
