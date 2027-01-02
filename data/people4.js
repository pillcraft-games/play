// 4단계(대학병원 문전약국)에서 함께 일하는 사람들. 연애 대상이 아닌 동료들이다
// kind: ph 약사 | st 직원, fav: 잘 맞는 역할, off: 바라는 휴일(0 월 ~ 5 토), skill: 시작 숙련도, learn: 배우는 속도, wage: 주급
// look: 대사용 상반신 모습(src/art.js CHARS와 같은 형식), style: 걷는 모습의 머리 모양

export const DAYS = ['월', '화', '수', '목', '금', '토'];

// 역할: need = 손님 지수가 1일 때 하루에 필요한 일손
export const ROLES = {
  ph: [
    { id: 'rx',    ko: '조제',   need: 2.1, color: 0xe0574f, desc: '처방 조제와 검수' },
    { id: 'give',  ko: '투약',   need: 1.6, color: 0x3a78c8, desc: '약 설명과 복약 상담' },
    { id: 'otc',   ko: '일반약', need: 1.1, color: 0x3f9a6a, desc: '일반약·건강식품 상담' },
  ],
  st: [
    { id: 'desk',  ko: '접수',   need: 1.8, color: 0x8a5ac0, desc: '처방 접수와 수납' },
    { id: 'help',  ko: '보조',   need: 2.1, color: 0xd0742a, desc: 'ATC·시럽 조제 보조' },
    { id: 'stock', ko: '재고',   need: 1.3, color: 0x6a7a88, desc: '약 정리와 진열' },
  ],
};
export const roleOf = (kind, id) => ROLES[kind].find(r => r.id === id);
export const MAXP = { ph: 4, st: 5 };

const S1 = 0xf2c9a5, S2 = 0xf6d6c0, S3 = 0xeabf98;
export const PEOPLE = {
  // 약사
  doyun:  { kind: 'ph', ko: '강도윤', age: 34, fav: 'rx', off: 2, skill: 30, learn: 1, wage: 720000, trait: '꼼꼼이', look: { skin: S1, hair: 0x2a2420, hairStyle: 'part', outfit: 'gown', tie: 0x5a4a8a, glasses: 1 }, style: 'short',
    intro: '"알약을 세면 마음이 편해집니다. 쉬는 날에도 콩을 셉니다."', cheer: ['오늘 3,200정. 완벽했습니다.', '검수는 두 번이 기본이죠.'], bye: '고향에 작은 약국을 열게 됐습니다. 여기서 센 알약은 안 잊겠습니다.' },
  mirae:  { kind: 'ph', ko: '서미래', age: 29, fav: 'give', off: 0, skill: 22, learn: 1.1, wage: 680000, trait: '수다쟁이', look: { skin: S2, hair: 0x7a4a30, hairStyle: 'bob', outfit: 'gown', tie: 0xe08aa0 }, style: 'bob',
    intro: '"손님이 먼저 손주 자랑을 하시면 그날 투약은 성공이에요!"', cheer: ['오늘은 손주 사진을 여섯 장 봤어요!', '어머, 저 목 안 쉬었어요!'], bye: '방송국에서 건강 코너를 맡아 달래요. 저 수다로 먹고살게 됐어요!' },
  jungho: { kind: 'ph', ko: '배정호', age: 41, fav: 'otc', off: 5, skill: 35, learn: 0.9, wage: 760000, trait: '영업왕', look: { skin: S3, hair: 0x2b2622, hairStyle: 'part', outfit: 'gown', tie: 0xc9902a, mustache: 1 }, style: 'short',
    intro: '"제약회사 영업 10년 하고 왔습니다. 설명 하나는 자신 있습니다."', cheer: ['오메가플러스 진열을 바꿨더니 바로 나갑니다.', '토요일은 아들 축구 보러 갑니다. 하하.'], bye: '아들 축구부 따라 이사를 갑니다. 영업왕도 아들한텐 집니다.' },
  gaeul:  { kind: 'ph', ko: '임가을', age: 31, fav: 'rx', off: 4, skill: 26, learn: 1.1, wage: 700000, trait: '새벽형', look: { skin: S2, hair: 0x3a2a2a, hairStyle: 'pony', outfit: 'gown', tie: 0x3f8f7a }, style: 'pony',
    intro: '"새벽 다섯 시에 이미 하루치 일을 다 한 기분이에요."', cheer: ['출근 전에 10킬로 뛰고 왔어요!', '아침 조제는 저한테 맡기세요.'], bye: '세계 마라톤 일주를 하기로 했어요. 첫 완주 사진 보낼게요!' },
  eunseop:{ kind: 'ph', ko: '고은섭', age: 52, fav: 'give', off: 5, skill: 42, learn: 0.8, wage: 820000, trait: '베테랑', look: { skin: S3, hair: 0x8a8a88, hairStyle: 'part', outfit: 'gown', tie: 0x2a3f78, glasses: 1 }, style: 'short',
    intro: '"동네 약국만 20년. 큰물에서 한번 헤엄쳐 보고 싶더라고."', cheer: ['젊은 사람들이 잘하네. 나는 천천히, 정확히.', '어르신 손님은 내가 맡지.'], bye: '바닷가에서 쉬기로 했어. 약국장도 쉬엄쉬엄해.' },
  bora:   { kind: 'ph', ko: '남보라', age: 27, fav: 'otc', off: 2, skill: 12, learn: 1.5, wage: 600000, trait: '신입 열정', look: { skin: S2, hair: 0x4a3060, hairStyle: 'topbun', outfit: 'gown', tie: 0x8a5ac0 }, style: 'topbun',
    intro: '"면허증이 아직 따끈따끈합니다! 뭐든 시켜 주세요!"', cheer: ['오늘 처음으로 단골 손님이 생겼어요!', '저 이제 매대 지도 안 봐도 돼요!'], bye: '대학원에 붙었어요! 박사 돼서 특강하러 올게요!' },
  yujin:  { kind: 'ph', ko: '차유진', age: 36, fav: 'give', off: 5, skill: 32, learn: 1, wage: 740000, trait: '쌍둥이 부모', look: { skin: S1, hair: 0x5a3a2a, hairStyle: 'long', outfit: 'gown', tie: 0xd0605a }, style: 'long',
    intro: '"집에 네 살 쌍둥이가 있어요. 약국이 훨씬 조용하네요."', cheer: ['여기 앉아 있으니 휴가 온 것 같아요.', '아이 손님은 제가 맡을게요. 익숙해요.'], bye: '쌍둥이가 학교에 가서 옆에 있어 주려고요. 정말 즐거웠어요.' },
  taesik: { kind: 'ph', ko: '문태식', age: 38, fav: 'rx', off: 1, skill: 28, learn: 1, wage: 700000, trait: '게임 고수', look: { skin: S3, hair: 0x1e1a18, hairStyle: 'hero', outfit: 'gown', tie: 0x4a9a3a, glasses: 1 }, style: 'short',
    intro: '"조제는 리듬 게임과 같습니다. 콤보가 끊기면 안 됩니다."', cheer: ['오늘 실수 0. 풀 콤보입니다.', '화요일에 게임 업데이트가 있어서요.'], bye: '직접 만든 게임이 대박 났습니다. 주인공이 약사예요.' },
  // 직원
  oh:     { kind: 'st', ko: '오 여사', age: 52, fav: 'stock', off: 5, skill: 25, learn: 1, wage: 440000, trait: '정리왕', tex: 'oh',
    intro: '"여기도 약장 정리부터 다시 해야겠네."', cheer: ['서랍이 이제야 사람 사는 집 같네.', '아이고, 밥은 먹고 다녀요?'], bye: '손주 봐 주러 가요. 반찬은 가끔 보낼게.' },
  minjae: { kind: 'st', ko: '민재', age: 21, fav: 'help', off: 2, skill: 10, learn: 1.5, wage: 380000, trait: 'ATC의 제자', tex: 'minjae',
    intro: '"사장님! 큰 병원 앞이라니… ATC 형님도 네 대나 되겠네요!"', cheer: ['ATC 형님이 오늘 기분이 좋으십니다!', '저 이제 선배 소리 들어요!'], bye: '저 취업했습니다! 기계 만드는 회사예요. ATC 형님 덕분입니다!' },
  sodam:  { kind: 'st', ko: '박소담', age: 24, fav: 'desk', off: 0, skill: 18, learn: 1.2, wage: 390000, trait: '미소 천사', look: { skin: S2, hair: 0x8a5a3a, hairStyle: 'bob', outfit: 'staff' }, style: 'bob',
    intro: '"줄이 길어도 인사는 한 분 한 분 해야죠!"', cheer: ['오늘 사탕을 일곱 개나 받았어요!', '이름 외운 단골 손님이 서른 분이에요!'], bye: '작은 카페를 차리게 됐어요. 인사는 여기서 다 배웠어요!' },
  gangsan:{ kind: 'st', ko: '유강산', age: 28, fav: 'stock', off: 2, skill: 20, learn: 1, wage: 400000, trait: '근육맨', look: { skin: S3, hair: 0x2a2220, hairStyle: 'hero', outfit: 'staff' }, style: 'short',
    intro: '"약 상자도 들면 다 운동입니다. 무거운 건 저한테 주십시오."', cheer: ['오늘은 상자 마흔 개. 등 운동 끝!', '단백질은 챙겨 드십니까, 사장님?'], bye: '제 체육관을 엽니다. 사장님은 평생 할인입니다!' },
  dajeong:{ kind: 'st', ko: '최다정', age: 33, fav: 'help', off: 4, skill: 28, learn: 1, wage: 430000, trait: '차분함', look: { skin: S1, hair: 0x3a2a24, hairStyle: 'long', outfit: 'staff' }, style: 'long',
    intro: '"급할수록 시럽은 천천히 따라야 해요."', cheer: ['오늘은 한 방울도 안 흘렸어요.', '바쁠 땐 숨을 길게 쉬어 보세요.'], bye: '제주도에서 찻집을 하기로 했어요. 조용한 날 놀러 오세요.' },
  wooju:  { kind: 'st', ko: '신우주', age: 22, fav: 'help', off: 1, skill: 10, learn: 1.5, wage: 370000, trait: '만화광', look: { skin: S2, hair: 0x2a3a5a, hairStyle: 'topbun', outfit: 'staff', glasses: 1 }, style: 'topbun',
    intro: '"여기 약사님, 웹툰에 나온 분 아니에요? …1층 약국의 그 사람이요!"', cheer: ['시럽 색깔로 오늘 기분을 칠해 봤어요.', '점심시간에 콘티 한 장 그렸어요!'], bye: '웹툰 데뷔해요! 첫 화 배경이 약국이에요!' },
  mija:   { kind: 'st', ko: '홍미자', age: 55, fav: 'desk', off: 5, skill: 32, learn: 0.8, wage: 430000, trait: '동네 소식통', look: { skin: S3, hair: 0x5a3a34, hairStyle: 'perm', outfit: 'staff' }, style: 'perm',
    intro: '"이 병원 앞에서 분식집만 15년 했어요. 모르는 사람이 없어."', cheer: ['3동 병실 김 여사, 오늘 퇴원이래요!', '내가 떡볶이 해 올까? 다들 배고프지?'], bye: '분식집을 다시 열기로 했어요. 약국 식구는 평생 떡볶이 공짜!' },
  bada:   { kind: 'st', ko: '김바다', age: 26, fav: 'stock', off: 3, skill: 18, learn: 1.2, wage: 390000, trait: '계획형', look: { skin: S2, hair: 0x1e2838, hairStyle: 'pony', outfit: 'staff' }, style: 'pony',
    intro: '"재고표는 색깔별로 나눠야 합니다. 형광펜은 제가 가져왔습니다."', cheer: ['유통기한 순서로 다 다시 꽂았습니다.', '다음 달 계획표도 벌써 있습니다.'], bye: '물류 회사에 붙었습니다. 1년 전 계획표에 적어 둔 대로입니다.' },
  haneul: { kind: 'st', ko: '이하늘', age: 30, fav: 'desk', off: 4, skill: 24, learn: 1, wage: 410000, trait: '전직 승무원', look: { skin: S2, hair: 0x2a1e1a, hairStyle: 'long', outfit: 'staff', sleek: 1 }, style: 'long',
    intro: '"기다리시는 손님 여러분, 잠시 후 약이 준비될 예정입니다."', cheer: ['난기류도 겪었는데 월요일쯤이야.', '대기석 손님께 물을 한 잔씩 드렸어요.'], bye: '다시 하늘을 날게 됐어요. 기내에서 약국 얘기 많이 할게요.' },
  dohyun: { kind: 'st', ko: '정도현', age: 35, fav: 'help', off: 1, skill: 22, learn: 1, wage: 410000, trait: '전직 바리스타', look: { skin: S1, hair: 0x4a3222, hairStyle: 'part', outfit: 'staff', mustache: 1 }, style: 'short',
    intro: '"커피도 시럽도 결국 온도와 비율입니다."', cheer: ['오늘 원두는 산미가 있습니다. 한 잔 하시죠.', '시럽 거품 없이 따르는 법을 찾았습니다.'], bye: '커피 농장을 돌아보러 떠납니다. 원두 보내 드리겠습니다.' },
};
