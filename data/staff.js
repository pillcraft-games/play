// 직원: 매물마다 지원자 한 명(그 약국의 직원 히로인). 숙련도가 오르면 할 수 있는 일이 늘어난다
export const APPLICANTS = { s2a: 'chaea', s2b: 'hayun' };
const APPLICANTS_F = { s2a: 'yunho', s2b: 'seojin' };   // 여자 주인공 편
// 이 저장에서 찾아오는 직원 인연, 3단계 약사 인연
export const applicantOf = G => (G?.gender === 'f' ? APPLICANTS_F : APPLICANTS)[G?.branch];
export const pharmIdOf = G => (G?.gender === 'f' ? 'jihan' : 'yunseul');

// 3단계(메디컬빌딩) 일반 직원 지원자: 연애 없음. 둘 중 한 명을 고른다
// skill: 시작 숙련도, wage: 일당, learn: 숙련도 오르는 속도 배수
export const WORKERS = {
  oh:     { ko: '오 여사', job: '약국 경력 20년 · 52살', tex: 'oh', skill: 25, wage: 60000, learn: 1,
    intro: '"약장 정리부터 다시 합시다. 이게 뭐예요, 이게."' },
  minjae: { ko: '민재', job: '대학생 아르바이트 · 21살', tex: 'minjae', skill: 0, wage: 40000, learn: 1.5,
    intro: '"사장님! ATC가 저보다 똑똑한 것 같은데요? …열심히 배우겠습니다!"' },
};
export const APPLICANTS3 = ['oh', 'minjae'];

// 고용 약사(3단계): 일반약 전담. 숙련도 at 이상이면 능력이 하나씩 늘어난다 (인연 손님은 늘 약국장 몫)
export const PHARM = {
  id: 'yunseul',
  wage: 70000, perTask: 0.4, perDay: 3,
  skills: [
    { at: 0,  id: 'otc', ko: '일반약 손님 응대' },
    { at: 40, id: 'rx',     ko: '완성된 처방약 대신 건네기' },
    { at: 80, id: 'powder', ko: '가루약 대신 조제' },
  ],
  pick: [1700, 900], give: [900, 500],   // 매대에서 찾는 시간, 건네는 시간 (숙련도 0 → 100)
  powder: [7000, 4500],                 // 가루약 가는 시간 (숙련도 0 → 100)
  walk: [190, 250],
};

export const STAFF = {
  wage: 30000,          // 하루 일당 (출근한 날만)
  perTask: 0.5,         // 일 하나 끝낼 때마다 숙련도
  perDay: 3,            // 출근한 날마다 숙련도
  // 숙련도 at 이상이면 열리는 기능 (순서대로)
  skills: [
    { at: 0,  id: 'ext',   ko: '처방 외용제 챙겨 두기' },
    { at: 20, id: 'syrup', ko: '시럽 대신 조제' },
    { at: 70, id: 'atc',   ko: 'ATC 대신 돌리기' },
  ],
  // 작업 시간(ms): 숙련도 0일 때 → 100일 때
  time: { ext: [2600, 1600], syrup: [6000, 4000], atcLoad: [1800, 1200], atcPick: [1400, 900] },
  walk: 300,            // 직원 걷는 속도
};

// 영업 중 직원 말풍선 (직원 히로인별 말투)
export const STAFF_TALK = {
  oh: {
    ext: '외용제는 내가 챙길게.', syrup: '시럽은 눈 감고도 따라요.', atc: 'ATC 돌립니다잉.', pick: '자, 다 나왔다.',
    done: '바구니에 뒀어요.', morning: '약사님, 아침은 드셨고?', high: '아이고, 손 맞았네!', gift: '뭘 이런 걸 다.',
  },
  minjae: {
    ext: '외용제 이거 맞죠?!', syrup: '시럽… 숨 참고 따릅니다.', atc: 'ATC 형님, 부탁드립니다!', pick: 'ATC 형님이 다 하셨어요!',
    done: '바구니에 뒀습니다!', morning: '사장님 안녕하십니까!!', high: '하이파이브요!!', gift: '헉 감사합니다!!',
  },
  yunseul: {
    otc: '제가 응대하겠습니다.', rx: '처방약, 제가 건네겠습니다.',
    powder: '가루약은 제가 곱게 갈겠습니다.', powderDone: '가루약, 바구니에 두었습니다.',
    boss: '약국장님 손님이십니다. 이분 약은 약국장님이 직접 챙겨 드리십시오.',
    done: ['안녕히 가십시오.', '…날씨가 좋네요.', '또 오십시오. 아니, 아프지 마십시오.'],
    none: '그 약은 매대에 없습니다.',
    morning: '출근했습니다. 7분 일찍입니다.', high: '…이렇게 손바닥을 치면 됩니까?', gift: '…업무와 관련 없는 물건이네요. 감사합니다.',
  },
  chaea: {
    ext: '외용제 챙길게요!', syrup: '시럽은 저한테 맡기세요~', atc: 'ATC 돌려요!', pick: 'ATC 약 꺼냈어요!',
    done: '완성 바구니에 뒀어요!', morning: '좋은 아침이에요, 약사님!!', high: '하이파이브! 우리 최고!',
    gift: '헉, 이거 저 주시는 거예요?! 감사합니다!!',
  },
  yunho: {
    ext: '외용제, 바로 갑니다.', syrup: '시럽 컨트롤, 정확하게.', atc: 'ATC 돌립니다. 쿨타임 3분.', pick: 'ATC 약 회수 완료.',
    done: '바구니에 뒀어요.', morning: '안녕하세요, 약사님. 오늘도 1등 해요.', high: '나이스! GG!',
    gift: '…이런 아이템은 처음 받아 봐요. 고마워요.',
  },
  seojin: {
    ext: '외용제 위치, 표대로 꺼냈습니다.', syrup: '시럽 5mL, 눈금 확인했습니다.', atc: 'ATC 가동합니다.', pick: 'ATC 약 꺼냈습니다. 수량 맞습니다.',
    done: '완성 바구니에 뒀습니다.', morning: '안녕하세요. 오늘 유통기한 임박 품목은 세 개입니다.', high: '…하이파이브. 정확히 맞췄네요.',
    gift: '…감사합니다. 재고표에는 안 올릴게요.',
  },
  jihan: {
    otc: '일반약 손님은 제가 받겠습니다.', rx: '처방약, 제가 드리겠습니다.',
    powder: '가루약은 제가 갈죠. 입자는 연구소 기준으로.', powderDone: '가루약 다 됐습니다. 바구니에 있어요.',
    boss: '약국장님 손님 오셨습니다. 약은 약국장님이 직접 챙겨 드리세요.',
    done: ['조심히 가세요.', '…드시는 시간, 꼭 지키세요.', '다음엔 덜 아프셔서 오세요.'],
    none: '그 약은 지금 매대에 없습니다.',
    morning: '커피 내려 놨습니다. 두 잔입니다.', high: '…손바닥끼리 부딪히는 겁니까. 알겠습니다.', gift: '…연구소에선 이런 걸 받은 적이 없습니다. 고맙습니다.',
  },
  hayun: {
    ext: '외용제, 챙겨 둘게요.', syrup: '시럽은 제가 할게요.', atc: 'ATC 돌립니다.', pick: 'ATC 약 꺼냈습니다.',
    done: '바구니에 뒀어요.', morning: '…안녕하세요. 오늘도 잘 부탁드립니다.', high: '…하이파이브. 이번만이에요.',
    gift: '…고맙습니다. 잘 쓸게요.',
  },
};
