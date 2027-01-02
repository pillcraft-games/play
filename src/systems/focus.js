// 집중 모드 (M25): 건네기와 PERFECT로 게이지를 채우고, 버튼을 누르면 잠깐 손이 빨라진다. 값은 data/balance.js의 focus
import { B } from '../../data/balance.js';

export const F = B.focus;
export class Focus {
  constructor(stage) { this.max = F.max[Math.min(stage, F.max.length) - 1]; this.v = 0; this.left = 0; this.uses = 0; }
  get on() { return this.left > 0; }
  get full() { return !this.on && this.v >= this.max; }
  get rate() { return this.on ? this.left / F.dur : Math.min(1, this.v / this.max); }
  // 집중하는 동안에는 새로 차지 않는다 (끝나자마자 또 쓰지 않게)
  add(n) { if (this.on) return false; const was = this.full; this.v = Math.min(this.max, this.v + n); return this.full && !was; }
  serve(combo) { return this.add(F.serve + F.combo * Math.min(F.comboMax, Math.max(0, combo - 1))); }
  start() { if (!this.full) return false; this.v = 0; this.left = F.dur; this.uses++; return true; }
  tick(dt) { if (!this.on) return false; this.left = Math.max(0, this.left - dt); return !this.on; }   // 끝난 순간 true
}
