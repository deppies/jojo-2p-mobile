import Phaser from 'phaser';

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
    this.ground = def.ground;
    this.plats = (def.plats || []).map((p) => ({ active: true, dx: 0, dy: 0, x0: p.x, y0: p.y, ...p }));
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
    }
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
