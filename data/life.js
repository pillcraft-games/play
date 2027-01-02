// 4단계 개인 시간: 능력치, 활동, 집과 자동차, 데이트
// 능력치는 0~100. need: 이 활동이 열리는 능력치, gain: 한 번에 오르는 양

export const STATS = [
  { id: 'know',   ko: '지식', color: 0x3a78c8, place: '배움터', help: '조제 수입이 늘어요', partner: 'minseo', partnerF: 'sunwoo' },
  { id: 'health', ko: '건강', color: 0x3f9a6a, place: '운동', help: '돌발 상황 결과가 좋아져요', partner: 'narae', partnerF: 'taegyeong' },
  { id: 'charm',  ko: '매력', color: 0xd0508a, place: '꾸미기', help: '평판이 더 잘 올라요', partner: 'serin', partnerF: 'roun' },
  { id: 'net',    ko: '인맥', color: 0xc9802a, place: '모임', help: '더 좋은 지원자가 찾아와요', partner: 'gaon', partnerF: 'haram' },
];

export const ACTS = {
  know: [
    { id: 'online', ko: '온라인 강의', price: 30000, gain: 3, need: 0, bg: 'bg_room', lines: ['1.5배속으로 들었더니 강사님이 래퍼가 됐다.', '졸지 않고 끝까지 들었다. 인생 첫 완강이다.', '필기하다 보니 어느새 새벽 한 시였다.'] },
    { id: 'seminar', ko: '학회 참석', price: 300000, gain: 5, need: 15, bg: 'bg_hall', lines: ['쉬는 시간에 나오는 쿠키가 논문만큼 훌륭했다.', '맨 앞줄에 앉았다가 질문을 받았다. 다행히 아는 내용이었다.', '최신 복약 상담 사례를 한 아름 챙겨 왔다.'] },
    { id: 'abroad', ko: '해외 학회', price: 1200000, gain: 8, need: 45, bg: 'bg_hall', lines: ['영어 발표를 다 알아들었다. 농담만 빼고.', '이름표에 "Dr. Pharmacy"라고 적혀 있었다. 아무도 안 고쳐 줬다.', '세계의 약국 사진을 120장 찍어 왔다.'] },
  ],
  health: [
    { id: 'gym', ko: '헬스장', price: 50000, gain: 3, need: 0, bg: 'bg_gym', lines: ['러닝머신 위에서 알약 개수를 셌다. 3,200보였다.', '다음 날 계단을 옆으로 내려왔다.', '거울 앞에서 슬쩍 팔에 힘을 줘 봤다. 변화는… 있다고 치자.'] },
    { id: 'climb', ko: '클라이밍', price: 250000, gain: 5, need: 15, bg: 'bg_climb', lines: ['초록색 길을 끝까지 올랐다! 초급이지만 정상은 정상이다.', '손가락 힘이 세졌다. 이제 어떤 약통도 한 번에 연다.', '떨어지는 법부터 배웠다. 어쩐지 인생 수업 같았다.'] },
    { id: 'pt', ko: '개인 트레이닝', price: 900000, gain: 8, need: 45, bg: 'bg_gym', lines: ['"마지막 하나!"를 일곱 번 들었다.', '트레이너가 식단표를 보더니 조용히 떡볶이를 지웠다.', '턱걸이를 열 개 했다. 만세를 부르려는데 팔이 안 올라갔다.'] },
  ],
  charm: [
    { id: 'hair', ko: '미용실', price: 50000, gain: 3, need: 0, bg: 'bg_store', lines: ['"늘 하던 대로요" 대신 "어울리게 해 주세요"라고 말했다.', '앞머리 2센티가 사람을 바꾼다는 걸 알았다.', '머리를 감겨 주는 5분 동안 깊이 잠들었다.'] },
    { id: 'depart', ko: '백화점 쇼핑', price: 400000, gain: 5, need: 15, bg: 'bg_store', lines: ['흰 셔츠만 다섯 벌 살 뻔했다. 네이비를 샀다.', '거울 속 남자가 낯설었다. 꽤 괜찮은 쪽으로.', '향수를 골랐다. 이제 소독약 냄새와 이별이다.'] },
    { id: 'clinic', ko: '성형외과 시술', price: 1200000, gain: 8, need: 45, bg: 'bg_medical', lines: ['눈 밑 다크서클을 지웠다. 10년 치 야근이 사라졌다.', '피부 관리를 받았다. 직원들이 "잠 좀 주무셨네요"라고 했다.', '"과하게는 안 합니다." 의사 선생님의 말에 믿음이 갔다.'] },
  ],
  net: [
    { id: 'alumni', ko: '동기 모임', price: 50000, gain: 3, need: 0, bg: 'bg_bar', lines: ['10년 전 시험 문제로 아직도 싸웠다.', '다들 약국 얘기 하지 말자더니 세 시간 내내 약국 얘기였다.', '태오가 또 회비 계산을 틀렸다.'] },
    { id: 'wine', ko: '와인 모임', price: 350000, gain: 5, need: 15, bg: 'bg_bar', lines: ['"오크 향이 나네요"라고 했다. 물이었다.', '옆자리 손님이 우리 약국 단골이었다. 세상 좁다.', '와인 이름은 잊었지만 명함은 여섯 장 받았다.'] },
    { id: 'ceo', ko: '경영자 모임', price: 1000000, gain: 8, need: 45, bg: 'bg_hall', lines: ['직원 휴게실 이야기를 했더니 다들 수첩을 꺼냈다.', '빵집 회장님께 "사람이 남는 장사"의 비결을 배웠다.', '자기소개를 30초 안에 끝냈다. 박수가 나왔다.'] },
  ],
};

// 휴일의 우리 약국에서 잠깐 쉬기: 비용 없이 건강 조금, 개인 시간 한 칸 (헬스장 +3보다 적고, 그냥 넘길 때의 +1보다 많게)
export const REST = {
  bg: 'bg_closing', gain: 2,
  say: '휴일의 우리 약국. 스탠드 하나만 켜 두니 낯설 만큼 조용하다.\n전화도 울리지 않고, 기다리는 손님도 없다.\n오늘만큼은 이 의자에 앉아도 되겠지.',
  lines: ['손님용 의자에 처음 앉아 봤다. 이렇게 편했나? 나만 몰랐다.', '커피가 식기 전에 다 마셨다. 약국에서는 처음 있는 일이다.', '십 분만 눈을 붙이려고 했는데, 일어나 보니 한 시간이 지나 있었다.', '번호표를 한 장 뽑아 봤다. 1번 손님, 오늘의 처방은 휴식입니다.', '냉장고에서 직원들의 쪽지를 발견했다. "사장님, 쉬는 날엔 진짜 쉬세요!"'],
};

// 집: mul 능력치가 오르는 배수 (잘 쉬면 잘 는다)
export const HOMES = [
  { id: 0, ko: '원룸', price: 0, mul: 1, bg: 'bg_room', desc: '침대에서 손을 뻗으면 냉장고에 닿아요.' },
  { id: 1, ko: '방 두 개 아파트', price: 12000000, mul: 1.15, bg: 'bg_home2', desc: '능력치가 15% 더 올라요. 집 데이트도 할 수 있어요.' },
  { id: 2, ko: '한강뷰 아파트', price: 30000000, mul: 1.3, bg: 'bg_home3', desc: '능력치가 30% 더 올라요. 노을이 거실로 들어와요.' },
];
// 자동차: mul 데이트 호감도 배수
export const CARS = [
  { id: 0, ko: '버스와 지하철', price: 0, mul: 1, desc: '튼튼한 두 다리가 있어요.' },
  { id: 1, ko: '중고 경차', price: 3000000, mul: 1.1, color: 0xf2c94c, desc: '데이트 호감도 10% ↑. 드라이브를 할 수 있어요.' },
  { id: 2, ko: '새 세단', price: 10000000, mul: 1.2, color: 0x3a5a9a, desc: '데이트 호감도 20% ↑. 문 닫는 소리가 달라요.' },
  { id: 3, ko: '스포츠카', price: 28000000, mul: 1.35, color: 0xe0312b, desc: '데이트 호감도 35% ↑. 신호 대기 때 다들 쳐다봐요.' },
];

// 데이트: aff 기본 호감도. 좋아하는 데이트면 1.5배, 지난번과 같으면 0.6배
// M21: 4단계 수입에 맞게 값을 올리고 공짜와 비싼 데이트의 차이를 키움 (3 ~ 16). say: 사람별 대사가 없을 때의 한마디
export const DATES = [
  { id: 'walk',  ko: '강변 산책',   price: 0,       aff: 3,  bg: 'bg_river' },
  { id: 'movie', ko: '영화 보기',   price: 100000,  aff: 5,  bg: 'bg_movie' },
  { id: 'meal',  ko: '맛집 가기',   price: 300000,  aff: 8,  bg: 'bg_cafe' },
  { id: 'cook',  ko: '집에서 요리', price: 200000,  aff: 9,  bg: 'home', home: 1 },
  { id: 'drive', ko: '드라이브',   price: 400000,  aff: 10, bg: 'bg_drive', car: 1 },
  { id: 'hotel', ko: '호텔 디너',   price: 1200000, aff: 13, bg: 'bg_cafe', say: '이런 데는 처음이에요. 오늘은 사진 대신 눈으로 담을래요.' },
  { id: 'trip',  ko: '1박 여행',    price: 3000000, aff: 16, bg: 'bg_river', say: '창밖 풍경보다 옆자리가 더 좋네요. …방금 그 말은 못 들은 걸로 해요.' },
];

export const LIFE = {
  slots: 3, perBoss: 1,
  meetAt: 30,                    // 이 능력치가 되면 그 활동에서 새 인연을 만남
  high: 60, highMul: 0.85,       // 60이 넘으면 조금 천천히 오름
  favMul: 1.5, againMul: 0.6,
  startAff: 15, reunionAff: 50,
  epAt: [0, 25, 45, 65, 85],     // 새 인연의 1~5화가 열리는 호감도 (1화는 첫 만남)
  giftMul: 1,                    // 선물 호감도 (준비 모드와 같음, 한 사람에게 일주일에 한 번). M21: 0.5→1
  giftPrice: 10,                 // 4단계 선물 값 배수 (준비 모드 값의 10배)
  agency: 1500000, agencyWeek: 4, agencyGap: 2,   // 가입비, 엄마 이야기가 나오는 주, 두 번째 소개까지 간격
  boxWeek: 3,                    // 옛 물건 이야기(재회 시작)
  retry: 4,                      // 거절한 뒤 다시 이야기할 수 있을 때까지
  rest: 1,                       // 남은 시간 한 칸마다 건강
  // M22
  tone: { good: 1.5, soso: 1, bad: 0.5 },          // 데이트 중 선택: 호감도 배수
  askAt: 30, askGap: 2, askChance: 0.75, promise: 8, // 먼저 오는 연락: 호감도, 간격, 확률, 지키면 +/잊으면 -
  clashAt: 40, clashChance: 0.25, clashGap: 4, excuse: [0.35, 0.006],   // 마주침, 둘러대기 성공 = 0.35 + 매력×0.006
  chal: { from: 3, gap: 4, prize: 3000000, join: 300000, rep: 0.1, stat: 3 },
  wed: { sat: 3, rep: 0.02, health: 2, calm: 1.6 }, // 신혼: 도시락 만족도, 응원 평판, 부부 데이트 건강, 방문한 날 손님 인내심 배수
};
