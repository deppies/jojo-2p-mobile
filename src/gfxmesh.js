import Phaser from 'phaser';

// Đường vẽ nhanh cho nhân vật trong trận (mỗi khung hình khoảng chục nghìn tam giác). Bộ vẽ src/figures/core.js ghi thẳng đỉnh
// vào mảng số của Graphics (g.mesh), Phaser chép nguyên mảng sang card đồ hoạ, khỏi đi qua từng lệnh.
// Trong danh sách lệnh của Graphics, mỗi đoạn đỉnh liền nhau là một lệnh "tam giác" giả: [FILL_TRIANGLE, NaN, từ đỉnh, tới đỉnh, 0, 0, 0],
// nhờ vậy vẫn giữ đúng thứ tự trước sau với các hình vẽ thường.
const pending = { mesh: null };
const MP = Phaser.Renderer.WebGL && Phaser.Renderer.WebGL.Pipelines.MultiPipeline.prototype;

// people: trận mấy người. 4 người vẽ khoảng 52.000 đỉnh mỗi khung, chỗ chứa cho 2 người chỉ có 65.536
export function useMesh(g, people = 2) {
  const big = people > 2 ? 1 : 0;
  if (!MP || !g.scene.sys.renderer.pipelines) return g; // máy không có WebGL: vẽ bằng lệnh thường
  g.mesh = { xy: new Float32Array(1 << (17 + big)), tint: new Uint32Array(1 << (16 + big)), n: 0, at: -1 };
  const clear = g.clear;
  g.clear = function () {
    this.mesh.n = 0;
    this.mesh.at = -1;
    return clear.call(this);
  };
  const render = g.renderWebGL;
  g.renderWebGL = function (...a) {
    pending.mesh = this.mesh;
    render.apply(this, a);
  };
  return g;
}

// Kéo phần hình vừa vẽ (từ đỉnh from tới hết) vào các điểm lõm: list [{ x, y, R, pull, wave, amp }]. wave: pha của gợn sóng chạy dồn vào tâm, amp: gợn mạnh cỡ nào. Hình trong vòng R bị hút về tâm, càng gần càng mạnh; ngoài vòng giữ nguyên.
// Tam giác to được chẻ nhỏ trước để nét cong mềm. Máy không có WebGL thì bỏ qua.
const EDGE2 = 7 ** 2; // cạnh trong vòng hút dài hơn 7 px thì chẻ đôi
const OUT = new Float32Array(1 << 17); // chỗ ghi tạm, dùng lại mỗi khung để khỏi xin bộ nhớ
const TINT = new Uint32Array(1 << 16);
let put = 0; // số đỉnh đã ghi tạm
let holes = [];
// Bình phương độ dài cạnh nếu cạnh đó cần chẻ, không thì 0
function long(ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const d = dx * dx + dy * dy;
  if (d <= EDGE2) return 0;
  for (let i = 0; i < holes.length; i++) {
    const q = holes[i];
    let k = ((q.x - ax) * dx + (q.y - ay) * dy) / d;
    k = k < 0 ? 0 : k > 1 ? 1 : k;
    const ex = ax + dx * k - q.x;
    const ey = ay + dy * k - q.y;
    if (ex * ex + ey * ey < q.R * q.R) return d;
  }
  return 0;
}
function cut(ax, ay, bx, by, cx, cy, c, deep) {
  const p = deep > 9 ? 0 : long(ax, ay, bx, by);
  const q = deep > 9 ? 0 : long(bx, by, cx, cy);
  const r = deep > 9 ? 0 : long(cx, cy, ax, ay);
  if (!p && !q && !r) {
    if (put + 3 > TINT.length) return;
    const o = put * 2;
    OUT[o] = ax; OUT[o + 1] = ay; OUT[o + 2] = bx; OUT[o + 3] = by; OUT[o + 4] = cx; OUT[o + 5] = cy;
    TINT[put] = TINT[put + 1] = TINT[put + 2] = c;
    put += 3;
  } else if (p >= q && p >= r) {
    const mx = (ax + bx) / 2;
    const my = (ay + by) / 2;
    cut(ax, ay, mx, my, cx, cy, c, deep + 1);
    cut(mx, my, bx, by, cx, cy, c, deep + 1);
  } else if (q >= r) cut(bx, by, cx, cy, ax, ay, c, deep);
  else cut(cx, cy, ax, ay, bx, by, c, deep);
}
export function pinch(g, from, list) {
  const m = g.mesh;
  if (!m || m.n <= from || !list.length) return;
  const { xy, tint } = m;
  const B = g.commandBuffer;
  if (m.at === B.length) {
    // đoạn đỉnh cuối cùng còn nối dài được: chẻ rồi ghi lại
    const lo = Math.max(from, B[m.at - 5]);
    put = 0;
    holes = list;
    for (let i = lo; i < m.n; i += 3) {
      const o = 2 * i;
      cut(xy[o], xy[o + 1], xy[o + 2], xy[o + 3], xy[o + 4], xy[o + 5], tint[i], 0);
    }
    if ((lo + put) * 2 < xy.length) {
      xy.set(OUT.subarray(0, put * 2), lo * 2);
      tint.set(TINT.subarray(0, put), lo);
      m.n = lo + put;
      B[m.at - 4] = m.n;
    }
  }
  const end = m.n * 2;
  for (const { x, y, R, pull, wave = 0, amp = 0 } of list) {
    for (let i = from * 2; i < end; i += 2) {
      const dx = xy[i] - x;
      const dy = xy[i + 1] - y;
      const d = dx * dx + dy * dy;
      if (d >= R * R) continue;
      const v = Math.sqrt(d) / R;
      const u = 1 - v;
      const k = 1 - pull * u * u + amp * u * v * Math.sin(v * 13 + wave); // mép người (xa tâm) chỉ hơi thóp lại
      xy[i] = x + dx * k;
      xy[i + 1] = y + dy * k;
    }
  }
}

if (MP) {
  const fill = MP.batchFillTriangle;
  MP.batchFillTriangle = function (x0, from, to, c, d, e, cur, parent) {
    if (x0 === x0) return fill.call(this, x0, from, to, c, d, e, cur, parent); // tam giác thường
    this.renderer.pipelines.set(this);
    const m = this.calcMatrix;
    if (parent) parent.multiply(cur, m);
    const [a, b, cc, dd, tx, ty] = m.matrix;
    const { xy, tint } = pending.mesh;
    let i = from;
    while (i < to) {
      if (this.shouldFlush(3)) this.flush();
      if (!this.currentBatch) this.setTexture2D();
      const unit = this.currentUnit;
      const size = this.currentShader.vertexComponentCount;
      const F = this.vertexViewF32;
      const U = this.vertexViewU32;
      const room = Math.floor((this.vertexCapacity - this.vertexCount) / 3) * 3;
      const end = Math.min(to, i + Math.max(3, room));
      let o = this.vertexCount * size;
      this.vertexCount += end - i;
      for (; i < end; i++) {
        const x = xy[2 * i];
        const y = xy[2 * i + 1];
        F[o] = x * a + y * cc + tx;
        F[o + 1] = x * b + y * dd + ty;
        F[o + 2] = 0;
        F[o + 3] = 0;
        F[o + 4] = unit;
        F[o + 5] = 2; // tô đặc
        U[o + 6] = tint[i];
        o += size;
      }
      this.currentBatch.count = this.vertexCount - this.currentBatch.start;
    }
  };
}
