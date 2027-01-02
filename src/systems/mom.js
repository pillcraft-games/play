// 돈이 마이너스가 되면 엄마가 도와준다: 밀린 돈을 메워 주고 10만 원을 더 보내 준다 (1~3단계는 하루 결산 뒤, 4단계는 한 주 계획 화면으로 돌아올 때)
// 대사는 1번째·2번째·3번째부터(반복) 세 가지 (data/story/intro.js의 momHelp1~3)
export const MOM_GIFT = 100000;
export function momRescue(G) {
  if (!(G.money < 0)) return null;
  const gift = MOM_GIFT - G.money;
  G.money = MOM_GIFT;
  G.momHelp = (G.momHelp || 0) + 1;
  return { script: 'momHelp' + Math.min(3, G.momHelp), gift };
}
