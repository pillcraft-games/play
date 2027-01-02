// 길 찾기 (Phaser 없이 도는 순수 로직). 막힌 네모(solid)를 피해 걷는 점들을 돌려준다
const T = 18;            // 칸 크기
export const PAD = 13;   // 캐릭터 발 둘레

export function walkable(f, solid, x, y, pad = PAD) {
  if (x < f.x0 || x > f.x1 || y < f.y0 || y > f.y1) return false;
  return !solid.some(r => x > r.x0 - pad && x < r.x1 + pad && y > r.y0 - pad && y < r.y1 + pad);
}

// 두 점 사이를 곧장 갈 수 있는지
export function clearLine(f, solid, a, b) {
  const d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.ceil(d / 6);
  for (let i = 1; i <= n; i++) if (!walkable(f, solid, a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n, PAD - 1)) return false;
  return true;
}

// 막힌 곳을 눌렀으면 가장 가까운 걸을 수 있는 점
export function nearestFree(f, solid, p) {
  const q = { x: Math.max(f.x0, Math.min(f.x1, p.x)), y: Math.max(f.y0, Math.min(f.y1, p.y)) };
  if (walkable(f, solid, q.x, q.y)) return q;
  for (let r = 6; r < 400; r += 6) for (let k = 0; k < 24; k++) {
    const a = k * Math.PI / 12, x = q.x + Math.cos(a) * r, y = q.y + Math.sin(a) * r;
    if (walkable(f, solid, x, y)) return { x, y };
  }
  return null;
}

export function findPath(f, solid, from, to) {
  const a = nearestFree(f, solid, from), b = nearestFree(f, solid, to);
  if (!a || !b) return null;
  if (clearLine(f, solid, a, b)) return [b];
  const cols = Math.floor((f.x1 - f.x0) / T) + 1, rows = Math.floor((f.y1 - f.y0) / T) + 1;
  const px = i => ({ x: f.x0 + (i % cols) * T, y: f.y0 + Math.floor(i / cols) * T });
  const free = new Uint8Array(cols * rows);
  for (let i = 0; i < free.length; i++) { const p = px(i); free[i] = walkable(f, solid, p.x, p.y) ? 1 : 0; }
  const cell = p => {   // 곧장 닿는 가장 가까운 칸
    let best = -1, bd = 1e9;
    for (let i = 0; i < free.length; i++) if (free[i]) { const q = px(i), d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd && d < T * 4 && clearLine(f, solid, p, q)) { bd = d; best = i; } }
    return best;
  };
  const s = cell(a), e = cell(b);
  if (s < 0 || e < 0) return null;
  const ep = px(e), h = i => { const p = px(i); return Math.hypot(p.x - ep.x, p.y - ep.y); };
  const g = new Float64Array(free.length).fill(Infinity), prev = new Int32Array(free.length).fill(-1), open = new Set([s]), shut = new Uint8Array(free.length);
  g[s] = 0;
  while (open.size) {
    let cur = -1, cf = Infinity;
    for (const i of open) { const v = g[i] + h(i); if (v < cf) { cf = v; cur = i; } }
    if (cur === e) break;
    open.delete(cur); shut[cur] = 1;
    const cx = cur % cols, cy = Math.floor(cur / cols);
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      if (!dx && !dy) continue;
      const x = cx + dx, y = cy + dy;
      if (x < 0 || y < 0 || x >= cols || y >= rows) continue;
      const i = y * cols + x;
      if (!free[i] || shut[i] || (dx && dy && (!free[cy * cols + x] || !free[y * cols + cx]))) continue;
      const v = g[cur] + (dx && dy ? T * Math.SQRT2 : T);
      if (v < g[i]) { g[i] = v; prev[i] = cur; open.add(i); }
    }
  }
  if (!isFinite(g[e])) return null;
  const pts = [b]; for (let i = e; i !== -1; i = prev[i]) pts.unshift(px(i));
  // 곧장 갈 수 있는 구간은 꺾지 않고 펴기
  const out = []; let at = a, i = 0;
  while (i < pts.length) { let j = pts.length - 1; while (j > i && !clearLine(f, solid, at, pts[j])) j--; out.push(pts[j]); at = pts[j]; i = j + 1; }
  return out;
}

export const pathLen = (from, path) => { let d = 0, p = from; for (const q of path) { d += Math.hypot(q.x - p.x, q.y - p.y); p = q; } return d; };
