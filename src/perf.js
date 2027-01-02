// 화면을 덜 버벅이게 하는 Phaser 손질. main.js에서 맨 먼저 불러온다
//
// 1) 둥근 사각형·원 같은 도형은 매 화면 모양을 삼각형으로 다시 나눈다(earcut). 말풍선·버튼·막대처럼
//    매 화면 똑같은 모양이 많아서, 나눈 결과를 기억해 두고 다시 쓴다. 좌표는 1/64점 단위로 비교한다
//    (그만큼 비슷한 모양은 나누는 방법도 같다)
const MP = Phaser.Renderer.WebGL?.Pipelines?.MultiPipeline, cut = Phaser.Geom.Polygon.Earcut;
if (MP && cut) {
  const memo = new Map();
  MP.prototype.batchFillPath = function (path, currentMatrix, parentMatrix) {
    this.renderer.pipelines.set(this);
    const m = this.calcMatrix;
    if (parentMatrix) parentMatrix.multiply(currentMatrix, m);
    const n = path.length, pc = this.polygonCache;
    let h1 = n | 0, h2 = 0x2545f491;
    for (let i = 0; i < n; i++) {
      const p = path[i], x = Math.round(p.x * 64), y = Math.round(p.y * 64);
      pc.push(p.x, p.y);
      h1 = Math.imul(h1 ^ x, 0x9e3779b1) ^ Math.imul(y, 0x85ebca6b);
      h2 = Math.imul(h2 + y, 0xc2b2ae35) ^ Math.imul(x + 0x27d4eb2f, 0x165667b1);
    }
    const key = n + ':' + h1 + ':' + h2;
    let idx = memo.get(key);
    if (!idx) { idx = cut(pc); if (memo.size > 5000) memo.clear(); memo.set(key, idx); }
    this.currentShader.set1i('uRoundPixels', false);
    const tl = this.fillTint.TL, tr = this.fillTint.TR, bl = this.fillTint.BL;
    for (let i = 0; i < idx.length; i += 3) {
      const a = idx[i] * 2, b = idx[i + 1] * 2, c = idx[i + 2] * 2;
      const x0 = pc[a], y0 = pc[a + 1], x1 = pc[b], y1 = pc[b + 1], x2 = pc[c], y2 = pc[c + 1];
      this.batchTri(null, m.getX(x0, y0), m.getY(x0, y0), m.getX(x1, y1), m.getY(x1, y1), m.getX(x2, y2), m.getY(x2, y2), 0, 0, 1, 1, tl, tr, bl, 2);
    }
    pc.length = 0;
  };
}

// 2) 글자 색·테두리를 같은 값으로 다시 정해도 Phaser는 글자 그림을 새로 그려 그래픽 메모리에 다시 올린다.
//    매 화면 색을 정하는 곳(목표 글자, 3단계 진료과 판)이 있어서, 값이 같으면 건너뛴다
{
  const T = Phaser.GameObjects.Text.prototype, setColor = T.setColor, setFill = T.setFill, setStroke = T.setStroke;
  T.setColor = function (c) { return this.style && this.style.color === c ? this : setColor.call(this, c); };
  T.setFill = function (c) { return this.style && this.style.color === c ? this : setFill.call(this, c); };
  T.setStroke = function (c, w) { return this.style && this.style.stroke === c && this.style.strokeThickness === w ? this : setStroke.call(this, c, w); };
}
