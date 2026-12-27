// Vết rách không gian của The Hand, vẽ theo truyện và anime (design/ghi-chu/okuyasu.md).
// Teleport ('bowl', trận đấu Red Hot Chili Pepper): dải cong lòng máng dày đều, xanh lam; người biến mất rồi hiện ra cái phụt ở chỗ mới, quanh người có nét rung.
// Space Pull ('claw', trận đấu Josuke): lòng bàn tay phủ gel lục bảo → tay vung xuống để lại vết rách hình liềm như thuỷ tinh treo giữa không trung → khoảng cách bị nuốt mất, vệt lục lao về một đầu → vết rách khép lại.
// Chỉ để nhìn, không ảnh hưởng trận.
import { seg } from './flurry.js';

const C = { glow: 0x2dffb0, edge: 0x064a40, body: 0x12b98f, aqua: 0x3fe6e0, pale: 0xb4fbff, white: 0xffffff, violet: 0xb9b0ff, deep: 0x0b6f5c };
const BLUE = { glow: 0x6fe6ff, edge: 0x0a3f7a, body: 0x1f9fe0, aqua: 0x58d6f8, pale: 0xc4f6ff, white: 0xffffff, violet: 0xa9c8ff, deep: 0x1470b8 };
// rx, ry: nửa rộng, nửa cao; thick: chỗ dày nhất; top → low: chạy từ góc nào tới góc nào (độ so với hướng quẹt, dương là phía trên)
const SHAPES = {
  claw: { rx: 50, ry: 100, thick: 38, top: 60, low: -72, hook: 16, tone: C },
  bowl: { rx: 104, ry: 82, thick: 34, top: 16, low: -164, hook: 0, tone: BLUE },
};
const RAD = Math.PI / 180;

// Bề dày dọc liềm (t: 0 đầu trên → 1 đầu dưới): đầu trên phình to, thuôn dần xuống, hai đầu bo tròn
const even = (t) => Math.sqrt(Math.max(0, Math.min(1, t / 0.06, (1 - t) / 0.06))) * (0.86 + 0.14 * Math.sin(Math.PI * t)); // lòng máng: dày đều, hai đầu tròn
const thick = (t) => Math.sqrt(Math.min(1, t / 0.14)) * (1 - 0.9 * Math.max(0, (t - 0.14) / 0.86) ** 1.15) * Math.sqrt(Math.min(1, (1 - t) / 0.04));

// at: { x, y } tâm vòng quẹt (vai), side: phía đang quay, tilt: hướng quẹt (radian, dương là lên), size
// to: tay đã quẹt tới góc nào (độ), open: 1 mở hết → 0 khép lại, time: ms để gel loang
export function drawRift(g, { at, side, tilt = 0, size = 1, kind = 'claw' }, { to = -999, open = 1, time = 0, alpha = 1 }) {
  const { rx: RX, ry: RY, thick: THICK, top: TOP, low: LOW, hook: HOOK, tone: C } = SHAPES[kind];
  const wide = kind === 'bowl' ? even : thick;
  const end = Math.min(1, (TOP - to) / (TOP - LOW));
  if (end <= 0.03 || open <= 0.02) return;
  const [ca, sa] = [Math.cos(tilt), Math.sin(tilt)];
  // k: 0 mép ngoài → 1 mép trong; khép lại thì cả hai mép dồn vào giữa
  const point = (t, k) => {
    const th = (TOP + (LOW - TOP) * t * end) * RAD;
    const w = THICK * wide(t) * (0.5 + (k - 0.5) * open);
    const hook = HOOK * Math.max(0, 1 - t * end * 5) ** 2; // đầu trên quặp về phía người quẹt
    const [x, y] = [(RX - w - hook) * Math.cos(th) * size, (RY - w * (kind === 'bowl' ? 1 : 0.55)) * Math.sin(th) * size];
    return { x: at.x + side * (x * ca - y * sa), y: at.y - (x * sa + y * ca) };
  };
  // Một dải chạy dọc liềm từ t0 tới t1, giữa hai mép k0, k1, gợn sóng
  const band = (color, a, t0, t1, k0, k1, wave = 0, ph = 0) => {
    const N = 22;
    const [out, back] = [[], []];
    for (let i = 0; i <= N; i++) {
      const q = i / N;
      const t = t0 + (t1 - t0) * q;
      const round = Math.sqrt(Math.max(0, Math.min(1, q / 0.12, (1 - q) / 0.12))); // hai đầu tròn
      const mid = (k0 + k1) / 2 + wave * Math.sin(t * 8 + ph + time / 130);
      const half = ((k1 - k0) / 2) * (wave ? round : 1);
      out.push(point(t, mid - half));
      back.push(point(t, mid + half));
    }
    g.fillStyle(color, a * alpha).fillPoints([...out, ...back.reverse()], true);
  };
  band(C.glow, 0.22, 0, 1, -0.42, 1.42);
  band(C.glow, 0.5, 0, 1, -0.18, 1.18);
  band(C.edge, 1, 0, 1, -0.02, 1.02);
  band(C.body, 1, 0.01, 0.99, 0.08, 0.92);
  band(C.deep, 1, 0.4, 0.97, 0.52, 0.8, 0.05, 1);
  band(C.aqua, 1, 0.03, 0.9, 0.16, 0.66, 0.05);
  band(C.violet, 0.9, 0.05, 0.5, 0.6, 0.74, 0.07, 2);
  band(C.pale, 1, 0.05, 0.72, 0.26, 0.52, 0.07, 0.6);
  band(C.white, 1, 0.08, 0.5, 0.32, 0.43, 0.08, 1.2);
  band(C.white, 0.9, 0.1, 0.92, 0.1, 0.16, 0.015); // vệt bóng sát mép ngoài
}

// Gel lục bảo phủ lòng bàn tay lúc lấy đà. k: 0..1 lớn dần
export function drawGel(g, p, k, time, kind = 'claw') {
  const C = SHAPES[kind].tone;
  if (k <= 0.02) return;
  const blob = (color, a, r, n, ph) => {
    const pts = [];
    for (let i = 0; i < 28; i++) {
      const t = (i / 28) * Math.PI * 2;
      const q = r * k * (1 + 0.2 * Math.sin(t * n + ph + time / 90) + 0.12 * Math.sin(t * (n + 3) - time / 70));
      pts.push({ x: p.x + Math.cos(t) * q, y: p.y + Math.sin(t) * q * 1.08 - 2 * k });
    }
    g.fillStyle(color, a).fillPoints(pts, true);
  };
  blob(C.glow, 0.25, 24, 5, 0);
  blob(C.edge, 1, 18, 5, 0);
  blob(C.glow, 1, 16, 5, 0);
  blob(C.body, 1, 11, 4, 2);
  blob(C.aqua, 1, 6, 3, 4);
}

// Khoảng cách from → to bị nuốt mất: các vệt lục lao về phía to, đuôi rút theo. p: 0..1
function drawRush(g, from, to, p, half) {
  const len = Math.hypot(to.x - from.x, to.y - from.y);
  if (len < 20) return;
  const [ux, uy] = [(to.x - from.x) / len, (to.y - from.y) / len];
  const N = 15;
  const tones = [C.body, C.glow, C.pale, C.edge, C.aqua];
  for (let i = 0; i < N; i++) {
    const lag = ((i * 7) % N) / N;
    const head = seg(p, 0, 0.45 + 0.25 * lag);
    const tail = seg(p, 0.16 + 0.2 * lag, 1);
    if (head - tail < 0.02) continue;
    const off = ((i + 0.5) / N - 0.5) * 2 * half;
    const w = (i % 3 === 0 ? 5.5 : i % 3 === 1 ? 3.4 : 2) * (1 - 0.5 * p);
    const pts = [];
    // hội tụ dần về đầu to, hai đầu bo tròn
    for (let j = 0; j <= 10; j++) {
      const s = tail + ((head - tail) * j) / 10;
      const r = w * Math.sqrt(Math.max(0, Math.min(1, j / 3, (10 - j) / 1.2)));
      const o = off * (1 - 0.55 * s);
      pts.push([from.x + ux * len * s - uy * o, from.y + uy * len * s + ux * o, r]);
    }
    g.fillStyle(tones[i % 5], 0.92).fillPoints([...pts.map(([x, y, r]) => ({ x: x - uy * r, y: y + ux * r })), ...pts.reverse().map(([x, y, r]) => ({ x: x + uy * r, y: y - ux * r }))], true);
  }
}

// Hiện ra cái phụt: nét rung ngắn quanh người và vài cụm khói nhỏ, bám theo người (at())
export function playPop(scene, at, { ms = 300 } = {}) {
  const g = scene.add.graphics().setDepth(-1); // sau lưng, không che mặt
  scene.tweens.addCounter({
    from: 0, to: 1, duration: ms,
    onUpdate: (tw) => {
      const p = tw.getValue();
      const c = at();
      g.clear();
      const jit = Math.floor(p * 7); // rung từng nấc như nét vẽ tay
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2 + 0.15;
        const wob = ((i * 7 + jit * 5) % 6) - 3;
        const [x, y] = [c.x + Math.cos(a) * (66 + wob + 10 * p), c.y + 18 + Math.sin(a) * (96 + wob + 8 * p)];
        const len = (14 + ((i * 5 + jit * 3) % 12)) * (1 - p);
        g.lineStyle(i % 3 ? 2.5 : 4, i % 3 ? 0xffffff : BLUE.glow, 1 - p * p);
        g.lineBetween(x - len * 0.35, y - len, x + len * 0.35, y + len); // nét chéo, cùng chiều
      }
      for (let i = 0; i < 6; i++) {
        const s = i % 2 ? 1 : -1;
        const q = Math.min(1, p * 1.3);
        g.fillStyle(0xeefbff, 0.85 * (1 - q)).fillCircle(c.x + s * (24 + 10 * i * q + 12 * q), c.y - 50 + i * 28 - 10 * q, (7 - i * 0.5) * (0.5 + q * 0.8));
      }
    },
    onComplete: () => g.destroy(),
  });
}

// Sau cú quẹt: vết rách treo rồi khép; có from, to thì khoảng cách bị nuốt, vệt lao từ from tới to
export function playRift(scene, rift, from = null, to = null, half = 0) {
  const [RUSH, HANG, SHUT] = [260, 330, 170]; // vệt lao, vết rách treo, khép lại (ms)
  const back = scene.add.graphics().setDepth(from ? 5 : -1); // Space Pull: vết rách nằm giữa hai người, che lên trên
  const front = scene.add.graphics().setDepth(5);
  const st = { t: 0 };
  scene.tweens.add({
    targets: st, t: RUSH + HANG, duration: HANG + SHUT, ease: 'Linear',
    onUpdate: (tw) => {
      const t = tw.elapsed;
      back.clear();
      front.clear();
      const shut = seg(t, HANG, HANG + SHUT);
      drawRift(back, rift, { open: 1 - shut * shut, time: t, alpha: 1 - seg(t, HANG + SHUT * 0.6, HANG + SHUT) });
      if (from && t < RUSH) drawRush(front, from, to, t / RUSH, half);
    },
    onComplete: () => { back.destroy(); front.destroy(); },
  });
}
