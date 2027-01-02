// 인연 정의와 호감도 수치. 대사는 data/story/*.js
// route: 'm' 남자 주인공 편(기본) | 'f' 여자 주인공 편. 저장의 G.gender에 맞는 편의 인연만 만난다
// stage·branch: 만나는 약국 (branch가 없으면 그 단계 어디서나). role: customer 손님 히로인 | staff 직원 히로인
// 약국을 옮기면 그 약국의 히로인은 다시 못 만남

export const HEROINES = {
  chorong: {
    ko: '초롱', stage: 1, role: 'customer', job: '초등학교 3학년 2반 담임 · 30살',
    // 에피소드: 1화는 첫 방문한 날 밤, 2화부터는 호감도 기준을 넘은 날 밤
    eps: [
      { script: 'ch1', ko: '1화 첫 만남', need: 0 },
      { script: 'ch2', ko: '2화 쉰 목소리', need: 25 },
      { script: 'ch3', ko: '3화 학부모 전화', need: 45 },
      { script: 'ch4', ko: '4화 학생들의 편지', need: 65 },
      { script: 'ch5', ko: '5화 벚꽃길', need: 85 },
    ],
    farewell: { script: 'chBye', ko: '마지막 화 각자의 길' },
    // 본 에피소드 수(0~5)별로 찾는 일반약
    wants: [['saesal'], ['mokpyeon', 'band'], ['cheolbun'], ['vitac', 'hotpack'], ['malgeun'], ['vitac', 'malgeun', 'mokpyeon']],
    tex: 'chorong',
  },
  dasom: {
    ko: '다솜', stage: 1, role: 'customer', job: '약국 옆 꽃집 사장 · 27살',
    firstDay: 5,   // 중반부터 들른다 (초롱과 하루씩 번갈아). 늦게 오는 만큼 화별 기준을 조금 낮췄다
    eps: [
      { script: 'ds1', ko: '1화 재채기의 꽃집 사장', need: 0 },
      { script: 'ds2', ko: '2화 가시와 밴드', need: 18 },
      { script: 'ds3', ko: '3화 꽃집을 접을까', need: 34 },
      { script: 'ds4', ko: '4화 마스크 쓰고 간 새벽 꽃시장', need: 54 },
      { script: 'ds5', ko: '5화 약국 창가의 화분', need: 74 },
    ],
    farewell: { script: 'dsBye', ko: '마지막 화 꽃 피는 곳으로' },
    wants: [['kossak'], ['band', 'saesal'], ['nunsiwon'], ['mask', 'kossak'], ['malgeun', 'mogittuk'], ['kossak', 'nunsiwon', 'band']],
    tex: 'dasom',
  },
  yubin: {
    ko: '유빈', stage: 2, branch: 's2a', role: 'customer', job: '역 앞 은행 창구 · 28살',
    eps: [
      { script: 'yb1', ko: '1화 해장의 여신', need: 0 },
      { script: 'yb2', ko: '2화 적금 들어 주세요', need: 25 },
      { script: 'yb3', ko: '3화 웃는 가면', need: 45 },
      { script: 'yb4', ko: '4화 첫 거절', need: 65 },
      { script: 'yb5', ko: '5화 축하 케이크', need: 85 },
    ],
    farewell: { script: 'ybBye', ko: '마지막 화 본점 발령' },
    wants: [['haejang'], ['heotgae', 'sukjelly'], ['sokpyeon', 'haejang'], ['malgeun', 'pirossak'], ['vitac'], ['vitac', 'malgeun', 'pirossak']],
    tex: 'yubin',
  },
  hyunseo: {
    ko: '현서', stage: 2, branch: 's2b', role: 'customer', job: '호텔 레스토랑 요리사 · 32살',
    eps: [
      { script: 'hs1', ko: '1화 엄마의 주선', need: 0 },
      { script: 'hs2', ko: '2화 새벽 주방', need: 25 },
      { script: 'hs3', ko: '3화 엄마와의 싸움', need: 45 },
      { script: 'hs4', ko: '4화 엄마가 갖다주래요', need: 65 },
      { script: 'hs5', ko: '5화 첫 휴일의 시장', need: 85 },
    ],
    farewell: { script: 'hsBye', ko: '마지막 화 나의 작은 식당' },
    wants: [['hwasang'], ['coolpas', 'hwasang'], ['handcream'], ['sulsul', 'baepyeon'], ['magking'], ['vitac', 'handcream', 'magking']],
    tex: 'hyunseo',
  },
  // 직원 히로인: 1화는 채용하는 순간, 2화부터는 호감도 기준을 넘은 날 밤 (대본: 사장님 승인본 2026-12-20)
  chaea: {
    ko: '채아', stage: 2, branch: 's2a', role: 'staff', job: '약국 직원 · 전 아이돌 연습생 · 23살',
    intro: '"손님 응대라면 자신 있어요! 목소리 하나는 끝내주거든요!"', tex: 'chaea',
    eps: [
      { script: 'ca1', ko: '1화 노래하는 지원자', need: 0 },
      { script: 'ca2', ko: '2화 망해 본 사람 동맹', need: 25 },
      { script: 'ca3', ko: '3화 휴게실의 울음', need: 45 },
      { script: 'ca4', ko: '4화 역 광장 버스킹', need: 65 },
      { script: 'ca5', ko: '5화 꿈이 두 개가 됐어요', need: 85 },
    ],
    farewell: { script: 'caBye', ko: '마지막 화 각자의 무대' },
  },
  hayun: {
    ko: '하윤', stage: 2, branch: 's2b', role: 'staff', job: '약국 직원 · 약대 입시 준비생 · 22살',
    intro: '"약 이름은 다 외워 왔습니다. 일 시켜 주세요."', tex: 'hayun',
    eps: [
      { script: 'hy1', ko: '1화 약 이름 면접', need: 0 },
      { script: 'hy2', ko: '2화 시럽 컵의 고양이', need: 25 },
      { script: 'hy3', ko: '3화 모의고사 다음 날', need: 45 },
      { script: 'hy4', ko: '4화 시험 날 새벽', need: 65 },
      { script: 'hy5', ko: '5화 선배님이라고 불러도 돼요?', need: 85 },
    ],
    farewell: { script: 'hyBye', ko: '마지막 화 각자의 길' },
  },
  jiwoo: {
    ko: '지우', stage: 3, branch: 's3', role: 'customer', job: '웹툰 작가 · 29살',
    eps: [
      { script: 'jw1', ko: '1화 마감 좀비', need: 0 },
      { script: 'jw2', ko: '2화 어디서 본 약사', need: 25 },
      { script: 'jw3', ko: '3화 쉬어 가는 주', need: 45 },
      { script: 'jw4', ko: '4화 독자 투표', need: 65 },
      { script: 'jw5', ko: '5화 마지막 컷', need: 85 },
    ],
    farewell: { script: 'jwBye', ko: '마지막 화 다음 작품' },
    wants: [['coolpas'], ['malgeun', 'pirossak'], ['wristband', 'coolpas'], ['anyeon', 'cooljelly'], ['vitac'], ['vitac', 'malgeun', 'pirossak']],
    rxClinic: 'os', tex: 'jiwoo',
  },
  sophie: {
    ko: '소피', stage: 3, branch: 's3', role: 'customer', job: '화장품 회사 해외 마케팅 · 스웨덴 · 25살',
    eps: [
      { script: 'so1', ko: '1화 나리, 연고를 주시옵소서', need: 0 },
      { script: 'so2', ko: '2화 성분표 읽는 밤', need: 25 },
      { script: 'so3', ko: '3화 칭찬의 무게', need: 45 },
      { script: 'so4', ko: '4화 김장하는 날', need: 65 },
      { script: 'so5', ko: '5화 외워 온 말 말고', need: 85 },
    ],
    farewell: { script: 'soBye', ko: '마지막 화 낙향하옵니다' },
    wants: [['scar'], ['suncream', 'scar'], ['collagen', 'suncream'], ['lipbalm', 'trouble'], ['vitac', 'lipbalm'], ['suncream', 'lipbalm', 'collagen']],
    rxClinic: 'derm', tex: 'sophie',
  },
  // 약사 히로인: 1화는 고용하는 순간(면접)
  yunseul: {
    ko: '윤슬', stage: 3, branch: 's3', role: 'pharm', job: '약사 · 전 대학병원 약제부 · 30살',
    intro: '"이력서입니다. 그리고 이건, 이 약국의 개선점 목록입니다."', tex: 'yunseul',
    eps: [
      { script: 'ys1', ko: '1화 완벽한 이력서', need: 0 },
      { script: 'ys2', ko: '2화 잡담 연습', need: 25 },
      { script: 'ys3', ko: '3화 두 번 확인', need: 45 },
      { script: 'ys4', ko: '4화 열두 번째 항목', need: 65 },
      { script: 'ys5', ko: '5화 예문에 없는 말', need: 85 },
    ],
    farewell: { script: 'ysBye', ko: '마지막 화 맡겨 주세요' },
  },

  /* ========== 여자 주인공 편 (route: 'f'). 자리는 남자 편과 같고 사람과 이야기는 새로 ========== */
  haejun: {
    ko: '해준', route: 'f', stage: 1, role: 'customer', job: '동네 소방서 구조대원 · 31살',
    eps: [
      { script: 'hj1', ko: '1화 새벽 세 시의 손님', need: 0 },
      { script: 'hj2', ko: '2화 연기 냄새', need: 25 },
      { script: 'hj3', ko: '3화 놓친 사람', need: 45 },
      { script: 'hj4', ko: '4화 소방서 견학 날', need: 65 },
      { script: 'hj5', ko: '5화 비번인 날', need: 85 },
    ],
    farewell: { script: 'hjBye', ko: '마지막 화 각자의 출동' },
    wants: [['saesal'], ['mokpyeon', 'band'], ['malgeun'], ['vitac', 'hotpack'], ['cheolbun'], ['vitac', 'malgeun', 'mokpyeon']],
    tex: 'haejun',
  },
  hansol: {
    ko: '한솔', route: 'f', stage: 1, role: 'customer', job: '약국 옆 꽃집 사장 · 30살',
    firstDay: 5,
    eps: [
      { script: 'hg1', ko: '1화 재채기하는 곰', need: 0 },
      { script: 'hg2', ko: '2화 장미 가시', need: 18 },
      { script: 'hg3', ko: '3화 어머니의 꽃집', need: 34 },
      { script: 'hg4', ko: '4화 새벽 꽃시장', need: 54 },
      { script: 'hg5', ko: '5화 꽃말', need: 74 },
    ],
    farewell: { script: 'hgBye', ko: '마지막 화 꽃을 키우러' },
    wants: [['kossak'], ['band', 'saesal'], ['coolpas'], ['mask', 'hotpack'], ['nunsiwon'], ['kossak', 'band', 'coolpas']],
    tex: 'hansol',
  },
  taemin: {
    ko: '태민', route: 'f', stage: 2, branch: 's2a', role: 'customer', job: '역 앞 스타트업 개발자 · 29살',
    eps: [
      { script: 'tm1', ko: '1화 야근의 요정', need: 0 },
      { script: 'tm2', ko: '2화 버그 리포트', need: 25 },
      { script: 'tm3', ko: '3화 투자 설명회', need: 45 },
      { script: 'tm4', ko: '4화 서버가 멈춘 밤', need: 65 },
      { script: 'tm5', ko: '5화 출시 버튼', need: 85 },
    ],
    farewell: { script: 'tmBye', ko: '마지막 화 실리콘밸리' },
    wants: [['malgeun'], ['pirossak', 'sukjelly'], ['sokpyeon', 'haejang'], ['malgeun', 'heotgae'], ['vitac'], ['vitac', 'malgeun', 'pirossak']],
    tex: 'taemin',
  },
  jeongwoo: {
    ko: '정우', route: 'f', stage: 2, branch: 's2b', role: 'customer', job: '단지 태권도장 관장 · 33살',
    eps: [
      { script: 'jo1', ko: '1화 조카의 해열 시럽', need: 0 },
      { script: 'jo2', ko: '2화 노란 띠 시험', need: 25 },
      { script: 'jo3', ko: '3화 학부모 상담', need: 45 },
      { script: 'jo4', ko: '4화 체육대회', need: 65 },
      { script: 'jo5', ko: '5화 검은 띠', need: 85 },
    ],
    farewell: { script: 'joBye', ko: '마지막 화 새 도장' },
    wants: [['coolpas'], ['coolpas', 'hwasang'], ['magking'], ['sulsul', 'baepyeon'], ['handcream'], ['vitac', 'coolpas', 'magking']],
    tex: 'jeongwoo',
  },
  yunho: {
    ko: '윤호', route: 'f', stage: 2, branch: 's2a', role: 'staff', job: '약국 직원 · 전 프로게이머 · 24살',
    intro: '"반응 속도 하나는 자신 있습니다. 손목은… 이제 괜찮아요."', tex: 'yunho',
    eps: [
      { script: 'yh1', ko: '1화 은퇴한 손', need: 0 },
      { script: 'yh2', ko: '2화 단축키', need: 25 },
      { script: 'yh3', ko: '3화 옛 팀의 결승전', need: 45 },
      { script: 'yh4', ko: '4화 PC방 사장님', need: 65 },
      { script: 'yh5', ko: '5화 다음 판', need: 85 },
    ],
    farewell: { script: 'yhBye', ko: '마지막 화 해설자석' },
  },
  seojin: {
    ko: '서진', route: 'f', stage: 2, branch: 's2b', role: 'staff', job: '약국 직원 · 공대 휴학생 · 25살',
    intro: '"재고 정리는 엑셀로 하겠습니다. 이미 표를 만들어 왔어요."', tex: 'seojin',
    eps: [
      { script: 'sj1', ko: '1화 표를 만들어 온 지원자', need: 0 },
      { script: 'sj2', ko: '2화 유통기한 알람', need: 25 },
      { script: 'sj3', ko: '3화 휴학한 이유', need: 45 },
      { script: 'sj4', ko: '4화 공장 견학', need: 65 },
      { script: 'sj5', ko: '5화 복학 신청서', need: 85 },
    ],
    farewell: { script: 'sjBye', ko: '마지막 화 각자의 설계도' },
  },
  geonwoo: {
    ko: '건우', route: 'f', stage: 3, branch: 's3', role: 'customer', job: '재활 중인 프로야구 투수 · 28살',
    eps: [
      { script: 'gw1', ko: '1화 왼손잡이 투수', need: 0 },
      { script: 'gw2', ko: '2화 공 하나', need: 25 },
      { script: 'gw3', ko: '3화 2군 경기장', need: 45 },
      { script: 'gw4', ko: '4화 기사 한 줄', need: 65 },
      { script: 'gw5', ko: '5화 복귀전', need: 85 },
    ],
    farewell: { script: 'gwBye', ko: '마지막 화 스프링캠프' },
    wants: [['coolpas'], ['wristband', 'coolpas'], ['anyeon', 'cooljelly'], ['malgeun', 'pirossak'], ['vitac'], ['vitac', 'coolpas', 'wristband']],
    rxClinic: 'os', tex: 'geonwoo',
  },
  ethan: {
    ko: '이든', route: 'f', stage: 3, branch: 's3', role: 'customer', job: '여행 영상 크리에이터 · 미국 · 28살',
    eps: [
      { script: 'et1', ko: '1화 카메라 끄고', need: 0 },
      { script: 'et2', ko: '2화 조회수 없는 골목', need: 25 },
      { script: 'et3', ko: '3화 허락 없는 장면', need: 45 },
      { script: 'et4', ko: '4화 백만 구독 제안', need: 65 },
      { script: 'et5', ko: '5화 카메라 없는 하루', need: 85 },
    ],
    farewell: { script: 'etBye', ko: '마지막 화 마지막 영상' },
    wants: [['suncream'], ['suncream', 'lipbalm'], ['trouble', 'suncream'], ['scar', 'collagen'], ['vitac', 'suncream'], ['suncream', 'trouble', 'lipbalm']],
    rxClinic: 'derm', tex: 'ethan',
  },
  jihan: {
    ko: '지한', route: 'f', stage: 3, branch: 's3', role: 'pharm', job: '약사 · 전 제약회사 연구소 · 32살',
    intro: '"커피는 제가 내립니다. 그리고 이건, 이 약국 재고표의 오류 목록입니다."', tex: 'jihan',
    eps: [
      { script: 'jh1', ko: '1화 원두 두 봉지', need: 0 },
      { script: 'jh2', ko: '2화 연구실 밖의 약', need: 25 },
      { script: 'jh3', ko: '3화 그만둔 이유', need: 45 },
      { script: 'jh4', ko: '4화 손님의 이름', need: 65 },
      { script: 'jh5', ko: '5화 두 잔', need: 85 },
    ],
    farewell: { script: 'jhBye', ko: '마지막 화 맡겨 두세요' },
  },
};

// 추억 앨범 칸 (모든 세이브 공통). group이 있는 칸에서 묶음 제목이 바뀐다
// 여자 편 칸은 route: 'f'. 앨범은 남자 편·여자 편을 나눠 보여 준다
export const ALBUM_SLOTS = [
  { id: 'chorong', group: '1단계 · 동네 약국' },
  { id: 'dasom', hint: '동네 약국 옆 꽃집 사장' },
  { id: 'yubin', group: '2단계 · 역 앞 상가', hint: '역 앞 상가 약국의 단골 손님' },
  { id: 'chaea', hint: '역 앞 상가 약국의 직원' },
  { id: 'hyunseo', group: '2단계 · 아파트 단지 상가', hint: '아파트 단지 상가 약국의 단골 손님' },
  { id: 'hayun', hint: '아파트 단지 상가 약국의 직원' },
  { id: 'jiwoo', group: '3단계 · 메디컬빌딩', hint: '메디컬빌딩 약국의 단골 손님' },
  { id: 'sophie', hint: '메디컬빌딩 피부과에 다니는 손님' },
  { id: 'yunseul', hint: '메디컬빌딩 약국의 고용 약사' },
  { s4: 'meet', group: '4단계 · 문전약국', ko: '만남과 재회', hint: '개인 시간에 만난 사람들' },
  { s4: 'wed', ko: '결혼사진', hint: '언젠가 찍게 될 한 장' },
  { id: 'haejun', route: 'f', group: '1단계 · 동네 약국' },
  { id: 'hansol', route: 'f', hint: '동네 약국 옆 꽃집 사장' },
  { id: 'taemin', route: 'f', group: '2단계 · 역 앞 상가', hint: '역 앞 상가 약국의 단골 손님' },
  { id: 'yunho', route: 'f', hint: '역 앞 상가 약국의 직원' },
  { id: 'jeongwoo', route: 'f', group: '2단계 · 아파트 단지 상가', hint: '아파트 단지 상가 약국의 단골 손님' },
  { id: 'seojin', route: 'f', hint: '아파트 단지 상가 약국의 직원' },
  { id: 'geonwoo', route: 'f', group: '3단계 · 메디컬빌딩', hint: '정형외과에 다니는 손님' },
  { id: 'ethan', route: 'f', hint: '메디컬빌딩 피부과에 다니는 손님' },
  { id: 'jihan', route: 'f', hint: '메디컬빌딩 약국의 고용 약사' },
  { s4: 'meet', route: 'f', group: '4단계 · 문전약국', ko: '만남과 재회', hint: '개인 시간에 만난 사람들' },
  { s4: 'wed', route: 'f', ko: '결혼사진', hint: '언젠가 찍게 될 한 장' },
];
// 이 저장이 어느 편인지, 이 인연이 그 편인지
export const routeOf = G => (G?.gender === 'f' ? 'f' : 'm');
export const inRoute = (G, id) => (HEROINES[id]?.route || 'm') === routeOf(G);

export const LOVE = {
  met: 5,             // 첫 방문 때 호감도
  serve: 4,           // 올바르게 건넴 (M21: 7→4, 선물이 의미 있게)
  fast: 2,            // 인내심이 반 넘게 남았을 때 추가
  choice: 0.5,        // 1~3단계 이야기 선택지 호감도 배수 (M21: 대본의 +6·+3·+10을 절반만. 그대로면 꽃만 줘도 끝까지 다 봄)
  text: [2, 1],       // 밤 문자 답장: 좋은 답 · 아쉬운 답
  wrong: -3, miss: -5, soldOut: -4,
  firstDay: 2,        // 첫 방문 일차
  gapMin: 2, gapMax: 2, doneGap: 4,   // 방문 간격(일). 루트를 끝낸 뒤에는 doneGap
  at: [0.2, 0.7],     // 하루 중 방문 시점 범위
  patienceMul: 1.5,
  rxChance: 0.5,      // 1화 이후 내과 처방을 들고 올 확률
};

// 직원 히로인 호감도
export const STAFF_LOVE = {
  met: 5,             // 채용할 때
  day: 2,             // 함께 일한 날 (M21: 3→2)
  item: 1, itemMax: 2,       // 직원이 만든 약이 손님에게 잘 건네질 때 (하루 최대)
  highFive: 2, comboAt: 5,   // 하루 한 번, 이 콤보에 하이파이브
};

export const GIFTS = [
  { id: 'flower', ko: '꽃 한 송이', price: 20000, aff: 4, desc: '수수하지만 마음이 전해져요.' },
  { id: 'cream', ko: '핸드크림', price: 40000, aff: 7, desc: '바쁜 손을 위한 작은 선물.' },
  { id: 'vitset', ko: '비타민 선물세트', price: 80000, aff: 12, desc: '약사다운 선물. 효과 만점!' },
];
