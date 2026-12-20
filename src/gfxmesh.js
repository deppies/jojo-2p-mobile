import Phaser from 'phaser';

// Đường vẽ nhanh cho nhân vật trong trận (mỗi khung hình khoảng chục nghìn tam giác). Bộ vẽ src/figures/core.js ghi thẳng đỉnh
// vào mảng số của Graphics (g.mesh), Phaser chép nguyên mảng sang card đồ hoạ, khỏi đi qua từng lệnh.
// Trong danh sách lệnh của Graphics, mỗi đoạn đỉnh liền nhau là một lệnh "tam giác" giả: [FILL_TRIANGLE, NaN, từ đỉnh, tới đỉnh, 0, 0, 0],
// nhờ vậy vẫn giữ đúng thứ tự trước sau với các hình vẽ thường.
const pending = { mesh: null };
const MP = Phaser.Renderer.WebGL && Phaser.Renderer.WebGL.Pipelines.MultiPipeline.prototype;

export function useMesh(g) {
  if (!MP || !g.scene.sys.renderer.pipelines) return g; // máy không có WebGL: vẽ bằng lệnh thường
  g.mesh = { xy: new Float32Array(1 << 17), tint: new Uint32Array(1 << 16), n: 0, at: -1 };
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
