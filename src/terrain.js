import Phaser from 'phaser';
import { digGround, heightOn, piecesOf } from './erased.js';

const M = Phaser.Physics.Matter.Matter;

export const PIT = 1100; // độ cao "không có đất" (vực)
export const FALL_Y = 900; // rơi quá đây là rớt khỏi màn
const THIN = 60; // bục mỏng tới bấy nhiêu (đỉnh cột đèn, mái hiên, gờ tường) thì vật bay xuyên qua, dày hơn là vật đặc, chặn vật bay
const SINK = 3; // thân vật lý thấp hơn mặt đất vẽ một chút: chân đứng bằng hàm đỡ mềm trong Fighter nên không vấp mép

// Địa hình của một màn:
// - Đất đặc: đường gấp khúc ground [[x, y], ...]; hai điểm cùng x là vách đứng; y = PIT là vực.
//   Có thân vật lý thật (Matter) nên người văng vào thì đập lại.
// - Bục một chiều (plats): nhảy từ dưới xuyên lên được, đứng lên trên được, gạt nhanh joystick xuống để tụt xuống.
//   Không có thân vật lý, Fighter tự xử lý, nên bục di chuyển thoải mái.
export default class Terrain {
  constructor(scene, def) {
    this.scene = scene;
    this.w = def.w;
    this.def = def;
    this.base = def.ground; // mặt đất gốc; ground là mặt đất lúc này, có hố của Erase
    this.ground = def.ground;
    this.o = 0; // map hình hộp: mặt nào đang làm sàn (stages/cmoon.js)
    this.marks = []; // chỗ bị quẹt mất, xem erased.js. Mỗi lần thêm là một mảng mới
    this.pitKey = '';
    this.bodies = [];
    this.plats = (def.plats || []).map((p) => ({ active: true, dx: 0, dy: 0, x0: p.x, y0: p.y, ...p }));
    this.build();
  }

  // Thân vật lý của mặt đất
  build() {
    const { scene } = this;
    for (const b of this.bodies) scene.matter.world.remove(b);
    this.bodies = [];
    for (let i = 0; i < this.ground.length - 1; i++) {
      const [x0, y0] = this.ground[i];
      const [x1, y1] = this.ground[i + 1];
      if (x1 - x0 < 1 || (y0 >= PIT && y1 >= PIT)) continue;
      const v = [
        { x: x0, y: y0 + SINK }, { x: x1, y: y1 + SINK }, { x: x1, y: PIT + 100 }, { x: x0, y: PIT + 100 },
      ];
      const c = M.Vertices.centre(v);
      const b = M.Body.create({ position: c, vertices: v.map((p) => ({ ...p })), isStatic: true, friction: 0.8, label: 'terrain' });
      b.terrain = true;
      scene.matter.world.add(b);
      this.bodies.push(b);
    }
  }

  // ---------- Erase của Okuyasu: khoét đất, cắt bục ----------
  // Quẹt đoạn a → b, B: { pit, deep, plat }. Trả về chỗ trúng { x, y }, không trúng gì thì null
  erase(a, b, B) {
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    const path = [];
    for (let d = 20; d <= len; d += 6) path.push({ x: a.x + ((b.x - a.x) * d) / len, y: a.y + ((b.y - a.y) * d) / len });
    const add = [];
    let at = null;
    for (const p of this.plats) {
      if (!p.active || p.hard || p.solid || p.w < 1) continue; // hard: không xoá được (cột Super Fly); solid: đầu tường Josuke, moves/josuke.js lo
      const on = path.filter((q) => Math.abs(q.x - p.x) < p.w / 2 + 20 && q.y > p.y - 34 && q.y < p.y + Math.max(p.thick || 0, 14) + 20);
      if (!on.length) continue;
      const x = Math.max(p.x - p.w / 2, Math.min(p.x + p.w / 2, (on[0].x + on[on.length - 1].x) / 2));
      add.push(this.cutOf(p, x - B.plat / 2, x + B.plat / 2));
      at ??= { x, y: p.y };
    }
    const g = path.find((q) => q.y + 30 >= this.h(q.x));
    if (g && this.canDig(g.x, B.pit / 2)) {
      const same = this.marks.some((m) => m.kind === 'pit' && m.o === this.o && Math.abs(m.x - g.x) < 6);
      if (!same) add.push({ kind: 'pit', x: g.x, o: this.o, w: B.pit, deep: B.deep });
      at ??= { x: g.x, y: this.h(g.x) };
    }
    if (add.length) this.setMarks([...this.marks, ...add]);
    return at;
  }

  // Khoét hố ở x được không: không sát mép map, không phải vực, không phải hố chông (def.pit)
  canDig(x, half) {
    const { pit } = this.def;
    if (x < half + 30 || x > this.w - half - 30) return false;
    if (pit && x > pit.x0 - half && x < pit.x1 + half) return false;
    return [-half, 0, half].every((d) => heightOn(this.base, x + d) < FALL_Y);
  }

  // Nhát cắt bục p từ x = l tới r, ghi theo bục gốc
  cutOf(p, l, r) {
    const root = p.from || p;
    const i = this.plats.indexOf(root);
    if (!p.rect) return { kind: 'cut', i, a: l - p.x + p.x0 - (root.whole?.x0 ?? root.x0), b: r - p.x + p.x0 - (root.whole?.x0 ?? root.x0) };
    const A = this.unturn(l, p.y - 10);
    const C = this.unturn(r, p.y + p.thick + 10);
    return { kind: 'cut', i, axis: this.o % 2 ? 'y' : 'x', box: [Math.min(A.x, C.x), Math.min(A.y, C.y), Math.max(A.x, C.x), Math.max(A.y, C.y)] };
  }

  // Đổi danh sách chỗ bị quẹt (thêm mới, hay Mandom tua) rồi tính lại đất và bục
  setMarks(marks) {
    if (marks === this.marks) return;
    this.marks = marks;
    this.plats = this.plats.filter((p) => !p.from); // bỏ các mẩu đã cắt ra, làm lại từ bục gốc
    const cuts = marks.filter((m) => m.kind === 'cut');
    this.plats.slice().forEach((p, i) => {
      const mine = cuts.filter((m) => m.i === i);
      if (!mine.length && !p.whole) return;
      p.whole ??= { x0: p.x0, w: p.w, rect: p.rect };
      const drift = { x: p.x - p.x0, y: p.y - p.y0 }; // bục đang trôi khỏi chỗ gốc bấy nhiêu
      const list = piecesOf(p, mine);
      const fit = (q, s) => Object.assign(q, s, s.rect ? {} : { x: s.x0 + drift.x });
      fit(p, list[0]);
      for (const s of list.slice(1)) this.plats.push(fit({ ...p, from: p, whole: undefined }, s));
    });
    this.turn(this.o, this.base);
    this.onTurn?.(); // map hộp: tính lại chỗ đứng của đồ vật theo mặt đang làm sàn
  }

  // Mặt đất lúc này: mặt gốc base của mặt o, khoét các hố nằm trên mặt đó
  turn(o, base) {
    this.o = o;
    this.base = base;
    const pits = this.marks.filter((m) => m.kind === 'pit' && m.o === o);
    this.ground = digGround(base, pits);
    const key = pits.length ? `${o}:${pits.map((m) => Math.round(m.x)).join()}` : '';
    if (key === this.pitKey) return;
    this.pitKey = key;
    this.build();
  }

  // Độ cao mặt đất đặc tại x
  h(x) {
    const g = this.ground;
    const cx = Math.max(g[0][0], Math.min(g[g.length - 1][0] - 0.01, x));
    for (let i = 0; i < g.length - 1; i++) {
      const [x0, y0] = g[i];
      const [x1, y1] = g[i + 1];
      if (cx >= x0 && cx < x1) return y0 + ((y1 - y0) * (cx - x0)) / (x1 - x0);
    }
    return g[g.length - 1][1];
  }

  // Mặt đất đặc dưới một điểm. Điểm nằm lấn vào vách đứng thì lấy mặt đất thấp hơn ở ngay bên cạnh.
  solidTop(x, y) {
    const t = this.h(x);
    if (y <= t + 32) return t;
    const side = Math.max(this.h(x - 16), this.h(x + 16));
    return side > t + 32 ? side : t;
  }

  // Bục một chiều mà điểm (x, y) đang đứng được, cao nhất. vy: tốc độ rơi (rơi nhanh thì nới khoảng bắt)
  platUnder(f, x, y, vy = 0) {
    let best = null;
    const now = this.scene.now;
    for (const p of this.plats) {
      if (!p.active || Math.abs(x - p.x) > p.w / 2 + 4) continue;
      if (y > p.y + 10 + Math.max(0, vy) + Math.max(0, -p.dy)) continue;
      if (f && f.dropPlat === p && now < f.dropUntil) continue;
      if (!best || p.y < best.y) best = p;
    }
    return best;
  }

  // Vật đặc (xe, tường đá, nhà kho...): bề dày thick khai báo trong plats của map
  isSolid(p) {
    return p.active && (p.thick || 0) > THIN;
  }

  // Vật bay đi từ (ax, ay) tới (bx, by) có chạm mặt trên của vật đặc nào không: chỗ chạm { x, y }, không thì null
  solidHit(ax, ay, bx, by) {
    let hit = null;
    for (const p of this.plats) {
      if (!this.isSolid(p) || ay > p.y === by > p.y) continue;
      const k = (p.y - ay) / (by - ay);
      const x = ax + (bx - ax) * k;
      if (Math.abs(x - p.x) < p.w / 2 && (!hit || k < hit.k)) hit = { x, y: p.y, k };
    }
    return hit;
  }

  topUnder(f, x, y, vy = 0) {
    const s = this.solidTop(x, y);
    const p = this.platUnder(f, x, y, vy);
    return p && p.y < s ? p.y : s;
  }

  // Mép với tới được từ bàn chân ở độ cao feet: vách đất hoặc mép bục phía dir.
  // dir = 0 (không đẩy joystick) thì chỉ cứu khi dưới chân là vực, xét cả hai phía.
  ledgeNear(x, feet, dir, cliff, reach) {
    const pit = this.isPit(x) && !this.platUnder(null, x, feet);
    for (const s of dir ? [dir] : pit ? [1, -1] : []) {
      for (const d of [14, 26, 38, 50]) {
        const top = this.h(x + s * d);
        if (top < FALL_Y && feet - top > 14 && feet - top < cliff && this.h(x) > top + 40) return { y: top, dir: s };
      }
      for (const p of this.plats) {
        if (!p.active) continue;
        const edge = (p.x - s * (p.w / 2) - x) * s; // mép gần, tính theo hướng đi
        if (edge > -10 && edge < 46 && feet - p.y > 8 && feet - p.y < reach) return { y: p.y, dir: s };
      }
    }
    return null;
  }

  // x nằm trong hố Erase đã khoét ở mặt đang làm sàn
  inDug(x) {
    return this.marks.some((m) => m.kind === 'pit' && m.o === this.o && Math.abs(x - m.x) < m.w / 2);
  }

  isPit(x) {
    return this.h(x) > FALL_Y;
  }

  // Chỗ an toàn (không phải vực) gần x nhất
  safeX(x) {
    for (let d = 0; d < this.w; d += 20) {
      for (const s of [1, -1]) {
        const q = x + s * d;
        if (q > 60 && q < this.w - 60 && !this.isPit(q) && !this.isPit(q - 40) && !this.isPit(q + 40)) return q;
      }
    }
    return this.w / 2;
  }
}
