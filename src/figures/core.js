// Bộ vẽ nhân vật: dáng người có cơ, mép mảnh cùng tông màu, mảng sáng tối, nếp vải, tóc nhiều lớp. Mọi nhân vật trong src/figures/ dùng chung.
//
// Nhân vật luôn được vẽ như đang quay mặt sang phải; quay trái thì lật lúc vẽ.
// Hình viết bằng chuỗi "x,y x,y ...": đi vòng quanh hình, tự bo cong; thêm ! sau điểm nào thì điểm đó là góc nhọn.
// Chuỗi được tính cong một lần rồi nhớ lại, nên KHÔNG ghép số thay đổi theo từng khung hình vào chuỗi (dùng free() cho hình động).
//
// Khung toạ độ (đơn vị px ở cỡ chuẩn):
//   T(x, y)  thân: gốc ở hông, y lên dọc thân, cổ ở y = 56, x về phía trước
//   H(x, y)  đầu: gốc ở tâm đầu, bán kính 15, y lên trên, x về phía mặt
//   tay và chân: x = bề ngang (dương là phía trước), y = % chiều dài khúc xương (0 gốc, 100 ngọn)
//   bàn tay W, bàn chân F: px, gốc ở cổ tay / cổ chân

import Phaser from 'phaser';

export const INK = '#17121f';

const rad = (d) => (d * Math.PI) / 180;
export const add = (p, v, k) => ({ x: p.x + v.x * k, y: p.y + v.y * k });
export const lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
export const unit = (a, b) => {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l = Math.hypot(dx, dy) || 1;
  return { x: dx / l, y: dy / l, len: l };
};

// ---------- Trạng thái của lần vẽ hiện tại ----------
let G = null; // Phaser Graphics
let A = 1; // độ trong suốt chung
let MX = 0; // trục lật
let FACE = 1;
let FLAT = null; // tô cả hình một màu (nháy trắng, bóng đen)
let RIM = 0; // vẽ bóng phình ra bấy nhiêu px (viền khoá của Kraft Work)
let LW = 0.8; // độ dày nét viền
let FAST = false; // đang vẽ bằng Phaser trong trận: đẩy thẳng tam giác chia sẵn (xem mesh), không dùng lệnh đường viền

export function begin(g, x, face, alpha = 1, flat = null, rim = 0, lw = 0.8) {
  G = g;
  A = alpha;
  MX = x;
  FACE = face >= 0 ? 1 : -1;
  FLAT = flat;
  RIM = rim;
  LW = lw;
  FAST = !!g.commandBuffer;
}

const nums = new Map();
function col(c) {
  if (FLAT !== null) return FLAT;
  let n = nums.get(c);
  if (n === undefined) {
    n = parseInt(c.slice(1), 16);
    nums.set(c, n);
  }
  return n;
}
export const flip = (p) => (FACE > 0 ? p : { x: 2 * MX - p.x, y: p.y });

// ---------- Màu ----------
const tones = new Map();
// k < 1: tối đi và ngả tím; k > 1: sáng lên về phía trắng ấm
export function tone(hex, k) {
  const key = hex + k;
  let r = tones.get(key);
  if (r) return r;
  const n = parseInt(hex.slice(1), 16);
  let c = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  if (k < 1) {
    const bright = c[0] + c[1] + c[2] > 600 ? 0.4 : 0; // màu trắng chỉ tối nhẹ
    const q = k + (1 - k) * bright;
    c = [c[0] * q, c[1] * q * 0.97, c[2] * (q + (1 - q) * 0.22)];
  } else c = c.map((v, i) => v + ([255, 250, 238][i] - v) * (k - 1));
  r = '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  tones.set(key, r);
  return r;
}
export const sh = (c) => tone(c, 0.7); // mảng tối
export const hi = (c) => tone(c, 1.35); // mảng sáng
// Màu mép hình: đậm hơn màu hình một bậc; màu quá tối thì mép lại sáng hơn để còn tách được khối
const edges = new Map();
export function edge(c) {
  let e = edges.get(c);
  if (!e) {
    const n = parseInt(c.slice(1), 16);
    const lum = ((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11;
    e = lum < 52 ? tone(c, 1.2) : tone(c, lum > 190 ? 0.4 : 0.52);
    edges.set(c, e);
  }
  return e;
}

// Đặt riêng màu mép cho một màu (và cho bản tối của nó ở tay chân phía sau)
export function setEdge(c, e) {
  edges.set(c, e);
  edges.set(tone(c, 0.74), tone(e, 0.74));
}

// ---------- Đọc chuỗi hình ----------
// Số đoạn chia mỗi cung cong. Bản thiết kế phóng to nên chia mịn hơn trong trận
let STEP = 3;
export const setSmooth = (n) => { STEP = n; };
const paths = new Map();
function parse(str) {
  return str.trim().split(/\s+/).map((s) => {
    const sharp = s.endsWith('!');
    const [x, y] = (sharp ? s.slice(0, -1) : s).split(',');
    return { x: +x, y: +y, sharp };
  });
}
// Bo cong qua các điểm (Catmull-Rom); hai góc nhọn liền nhau thì nối thẳng
function curve(P, closed, step) {
  const n = P.length;
  const out = [];
  const at = (i) => (closed ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = at(i);
    const b = at(i + 1);
    out.push({ x: a.x, y: a.y });
    if (a.sharp && b.sharp) continue;
    const p = at(i - 1);
    const q = at(i + 2);
    const m = a.sharp ? { x: 0, y: 0 } : { x: (b.x - p.x) / 2, y: (b.y - p.y) / 2 };
    const w = b.sharp ? { x: 0, y: 0 } : { x: (q.x - a.x) / 2, y: (q.y - a.y) / 2 };
    for (let j = 1; j < step; j++) {
      const t = j / step;
      const t2 = t * t;
      const t3 = t2 * t;
      const h1 = 2 * t3 - 3 * t2 + 1;
      const h2 = t3 - 2 * t2 + t;
      const h3 = -2 * t3 + 3 * t2;
      const h4 = t3 - t2;
      out.push({ x: h1 * a.x + h2 * m.x + h3 * b.x + h4 * w.x, y: h1 * a.y + h2 * m.y + h3 * b.y + h4 * w.y });
    }
  }
  if (!closed) out.push({ x: P[n - 1].x, y: P[n - 1].y });
  return out;
}
const pathOf = (str, closed = true) => {
  const key = closed ? str : '~' + str;
  let r = paths.get(key);
  if (!r) paths.set(key, (r = curve(parse(str), closed, STEP)));
  return r;
};
// Dải có bề rộng thay đổi dọc theo một đường: width(t) với t từ 0 (gốc) tới 1 (ngọn)
function ribbonOf(spine, width) {
  const L = [];
  const R = [];
  const n = spine.length;
  for (let i = 0; i < n; i++) {
    const d = unit(spine[Math.max(0, i - 1)], spine[Math.min(n - 1, i + 1)]);
    const w = width(i / (n - 1));
    L.push({ x: spine[i].x - d.y * w, y: spine[i].y + d.x * w });
    if (w > 0.01) R.push({ x: spine[i].x + d.y * w, y: spine[i].y - d.x * w });
  }
  return L.concat(R.reverse());
}
const cached = (key, make) => {
  let r = paths.get(key);
  if (!r) paths.set(key, (r = make()));
  return r;
};
const tuftOf = (str, w) => cached('t' + w + str, () => ribbonOf(pathOf(str, false), (t) => w * (1 - t) ** 0.75));
const foldOf = (str, w) => cached('f' + w + str, () => ribbonOf(pathOf(str, false), (t) => w * Math.sin(Math.PI * t) ** 0.8 + 0.12));

// ---------- Vẽ nhanh trong trận ----------
// Phaser chia tam giác lại mọi hình và mọi nét viền ở mỗi khung hình, quá nặng cho điện thoại. Ở đây mỗi hình chỉ chia một lần rồi nhớ lại;
// viền là chính hình đó phình ra vài phần mười px, lót bên dưới. Yêu cầu: khung toạ độ (map) phải là phép biến đổi thẳng (xoay, co, dời).
const TRI = 10; // Commands.FILL_TRIANGLE của Phaser
const TOL = 0.14; // bỏ các điểm lệch ít hơn bấy nhiêu px: mắt thường không thấy
function thin(P) {
  if (P.length < 5) return P;
  const xs = P.map((p) => p.x);
  const ys = P.map((p) => p.y);
  const size = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  const tol = Math.min(TOL, size * 0.006); // hình viết ở cỡ 1 đơn vị (sỏi, tim, đĩa) thì dung sai nhỏ theo
  const keep = new Uint8Array(P.length);
  const cut = (i, j) => {
    const a = P[i];
    const b = P[j % P.length];
    const d = unit(a, b);
    let far = tol;
    let at = -1;
    for (let k = i + 1; k < j; k++) {
      const e = d.len < 0.01 ? Math.hypot(P[k].x - a.x, P[k].y - a.y) : Math.abs((P[k].x - a.x) * d.y - (P[k].y - a.y) * d.x);
      if (e > far) {
        far = e;
        at = k;
      }
    }
    if (at > 0) {
      keep[at] = 1;
      cut(i, at);
      cut(at, j);
    }
  };
  const half = P.length >> 1;
  keep[0] = 1;
  keep[half] = 1;
  cut(0, half);
  cut(half, P.length);
  return P.filter((_, i) => keep[i]);
}
// Hình đã chia tam giác: xy toạ độ trong khung, tri chỉ số ba đỉnh, ccw chiều đi của hình
const meshes = new WeakMap();
function mesh(P) {
  let m = meshes.get(P);
  if (!m) {
    const Q = thin(P);
    const xy = [];
    let area = 0;
    Q.forEach((p, i) => {
      const q = Q[(i + 1) % Q.length];
      xy.push(p.x, p.y);
      area += p.x * q.y - q.x * p.y;
    });
    meshes.set(P, (m = { n: Q.length, xy, tri: Phaser.Geom.Polygon.Earcut(xy), ccw: area > 0 ? 1 : -1 }));
  }
  return m;
}
const X = new Float64Array(2048); // toạ độ màn hình của hình đang vẽ
const Y = new Float64Array(2048);
let TURN = 1;
function load(map, m) {
  const o = map(0, 0);
  const u = map(1, 0);
  const v = map(0, 1);
  const a = (u.x - o.x) * FACE;
  const b = u.y - o.y;
  const c = (v.x - o.x) * FACE;
  const d = v.y - o.y;
  const ox = FACE > 0 ? o.x : 2 * MX - o.x;
  const { xy, n } = m;
  for (let i = 0; i < n; i++) {
    const x = xy[2 * i];
    const y = xy[2 * i + 1];
    X[i] = ox + a * x + c * y;
    Y[i] = o.y + b * x + d * y;
  }
  TURN = a * d - b * c > 0 ? m.ccw : -m.ccw;
}
// Chuẩn bị đẩy k đỉnh màu c. Trả về mảng đỉnh nhanh (src/gfxmesh.js) nếu Graphics có, không thì null: đẩy lệnh tam giác thường
function room(k, c, op) {
  G.fillStyle(c, op);
  const M = G.mesh;
  if (!M || (M.n + k) * 2 > M.xy.length) return null;
  const B = G.commandBuffer;
  const alpha = B.pop(); // lấy lại màu vì tinted() có thể đã đổi
  const color = B.pop();
  B.pop();
  M.tint.fill((((alpha * 255) << 24) | color) >>> 0, M.n, M.n + k);
  if (M.at !== B.length) B.push(TRI, NaN, M.n, 0, 0, 0, 0);
  M.at = B.length;
  const from = M.n;
  M.n += k;
  B[M.at - 4] = M.n;
  M.put = from * 2;
  return M;
}
// Tô hình vừa load, phình đều ra w px
const EX = new Float64Array(2048);
const EY = new Float64Array(2048);
function emit(m, w, c, op) {
  const { n, tri } = m;
  const fast = room(tri.length, c, op);
  let ax = X;
  let ay = Y;
  if (w) {
    ax = EX;
    ay = EY;
    let px = X[0] - X[n - 1];
    let py = Y[0] - Y[n - 1];
    let l = Math.sqrt(px * px + py * py) || 1;
    px /= l;
    py /= l;
    const k = w * TURN;
    for (let i = 0; i < n; i++) {
      const j = i + 1 < n ? i + 1 : 0;
      let qx = X[j] - X[i];
      let qy = Y[j] - Y[i];
      l = Math.sqrt(qx * qx + qy * qy) || 1;
      qx /= l;
      qy /= l;
      const t = k / Math.max(0.35, 1 + px * qx + py * qy); // góc nhọn thì nhô ra vừa phải
      EX[i] = X[i] + (py + qy) * t;
      EY[i] = Y[i] - (px + qx) * t;
      px = qx;
      py = qy;
    }
  }
  if (fast) {
    const { xy } = fast;
    let o = fast.put;
    for (let i = 0; i < tri.length; i++) {
      xy[o++] = ax[tri[i]];
      xy[o++] = ay[tri[i]];
    }
    return;
  }
  const B = G.commandBuffer;
  for (let i = 0; i < tri.length; i += 3) {
    const p = tri[i];
    const q = tri[i + 1];
    const z = tri[i + 2];
    B.push(TRI, ax[p], ay[p], ax[q], ay[q], ax[z], ay[z]);
  }
}
// Một hình trong trận: viền (nếu có) rồi ruột; lúc vẽ bóng phình thì chỉ có bóng
function quick(map, P, c, op, lw) {
  const m = mesh(P);
  load(map, m);
  const e = lw && !RIM ? edge(c) : null;
  if (e === c) return emit(m, LW * lw, col(c), op * A); // không viền (phong cách mới): tô một lần, khỏi lót
  if (e) emit(m, LW * lw, col(e), A);
  emit(m, RIM, col(c), op * A);
}
const ROUND = [6, 8, 12, 18].map((n) => Array.from({ length: n }, (_, i) => ({ x: Math.cos((i * 2 * Math.PI) / n), y: Math.sin((i * 2 * Math.PI) / n) })));
const disc = (q, r, c, op) => {
  const m = mesh(ROUND[r < 1 ? 0 : r < 2.5 ? 1 : r < 7 ? 2 : 3]);
  const f = FACE;
  FACE = 1;
  load((x, y) => ({ x: q.x + x * r, y: q.y + y * r }), m);
  FACE = f;
  emit(m, 0, c, op);
};

// ---------- Tô ----------
const trace = (P, w, c, op) => {
  G.lineStyle(w, c, op);
  G.strokePoints(P, true, true);
  if (w > 3) G.fillStyle(c, op).fillCircle(P[0].x, P[0].y, w / 2); // nét dày: bịt khe ở chỗ khép vòng
};
const put = (P, c, op) => {
  G.fillStyle(col(c), op * A);
  G.fillPoints(P, true, true);
  if (RIM) trace(P, RIM * 2, col(c), op * A);
};
const place = (map, pts) => pts.map((p) => flip(map(p.x, p.y)));

// Hình có viền
export function S(map, str, c, lw = 1) {
  if (FAST) return quick(map, pathOf(str), c, 1, lw);
  const P = place(map, pathOf(str));
  if (!RIM) trace(P, LW * 2 * lw, col(edge(c)), A);
  put(P, c, 1);
}
// Hình không viền (mảng sáng tối, hoa văn)
export function F(map, str, c, op = 1) {
  if (RIM) return; // mảng màu nằm trong hình có viền rồi
  if (FAST) return quick(map, pathOf(str), c, op, 0);
  put(place(map, pathOf(str)), c, op);
}
// Nhiều hình gộp thành một khối chung một đường viền (tóc, lông, gai).
// Mỗi phần: chuỗi hình kín, hoặc [chuỗi đường sống, bề rộng gốc] là một lọn thuôn nhọn.
export function M(map, list, c, lw = 1) {
  if (FAST) {
    const ms = list.map((s) => mesh(typeof s === 'string' ? pathOf(s) : tuftOf(s[0], s[1])));
    if (!RIM) {
      for (const m of ms) {
        load(map, m);
        emit(m, LW * lw, col(edge(c)), A);
      }
    }
    for (const m of ms) {
      load(map, m);
      emit(m, RIM, col(c), A);
    }
    return;
  }
  const all = list.map((s) => place(map, typeof s === 'string' ? pathOf(s) : tuftOf(s[0], s[1])));
  if (!RIM) for (const P of all) trace(P, LW * 2 * lw, col(edge(c)), A);
  for (const P of all) put(P, c, 1);
}
// Nét thuôn hai đầu: nếp vải, đường cơ, sợi tóc
export function fold(map, str, w, c, op = 1) {
  if (RIM) return;
  if (FAST) return quick(map, foldOf(str, w), c, op, 0);
  put(place(map, foldOf(str, w)), c, op);
}
// Nét đều trong trận: dải tứ giác nối liền nhau
const open = new WeakMap();
function line(map, P, w, c, op) {
  let Q = open.get(P);
  if (!Q) {
    // bỏ điểm thừa; điểm cuối phải giữ nên nhân đôi chuỗi ngược lại
    const loop = P.concat(P.slice(1, -1).reverse());
    const keep = new Set(thin(loop));
    open.set(P, (Q = P.filter((p, i) => !i || i === P.length - 1 || keep.has(p))));
  }
  const n = Q.length;
  const fast = room((n - 1) * 6, c, op);
  const B = G.commandBuffer;
  let o = fast?.put;
  for (let i = 0; i < n; i++) {
    const p = flip(map(Q[i].x, Q[i].y));
    X[i] = p.x;
    Y[i] = p.y;
  }
  let x0 = 0;
  let y0 = 0;
  let x1 = 0;
  let y1 = 0;
  for (let i = 0; i < n; i++) {
    const a = i ? i - 1 : 0;
    const b = i < n - 1 ? i + 1 : i;
    const dx = X[b] - X[a];
    const dy = Y[b] - Y[a];
    const k = w / 2 / (Math.sqrt(dx * dx + dy * dy) || 1);
    const lx = X[i] - dy * k;
    const ly = Y[i] + dx * k;
    const rx = X[i] + dy * k;
    const ry = Y[i] - dx * k;
    if (i && fast) {
      for (const v of [x0, y0, x1, y1, lx, ly, x1, y1, rx, ry, lx, ly]) fast.xy[o++] = v;
    } else if (i) B.push(TRI, x0, y0, x1, y1, lx, ly, TRI, x1, y1, rx, ry, lx, ly);
    x0 = lx;
    y0 = ly;
    x1 = rx;
    y1 = ry;
  }
}
// Nét đều
export function L(map, str, w, c, op = 1) {
  if (RIM) return;
  if (FAST) return line(map, pathOf(str, false), w, col(c), op * A);
  G.lineStyle(w, col(c), op * A);
  G.strokePoints(place(map, pathOf(str, false)), false, false);
}
export function dot(p, r, c, lw = 0) {
  const q = flip(p);
  if (FAST) {
    if (lw && !RIM) disc(q, r + LW * lw, col(edge(c)), A);
    disc(q, r + RIM, col(c), A);
    return;
  }
  if (lw && !RIM) {
    G.fillStyle(col(edge(c)), A);
    G.fillCircle(q.x, q.y, r + LW * lw);
  }
  G.fillStyle(col(c), A);
  G.fillCircle(q.x, q.y, r + RIM);
}
// Hình động: các điểm thật trên màn hình (chưa lật), tính lại mỗi khung hình. Điểm có sharp: true là góc nhọn.
export function free(pts, c, lw = 1, op = 1) {
  const P = curve(pts, true, STEP).map(flip);
  if (lw && !RIM) trace(P, LW * 2 * lw, col(edge(c)), A);
  put(P, c, op);
}
// Dải động theo các điểm thật, bề rộng width(t)
export function band(pts, width, c, lw = 1) {
  const P = ribbonOf(curve(pts, false, 3), width).map(flip);
  if (lw && !RIM) trace(P, LW * 2 * lw, col(edge(c)), A);
  put(P, c, 1);
}
// Khung con đặt tại (x, y) của khung khác. ky: đổi px sang đơn vị dọc của khung đó (tay ~3.5, chân ~2.8, thân 1)
export const at = (map, x, y, ky = 1) => (u, v) => map(x + u, y + v * ky);
export function star(map, x, y, r, c, inner = 0.42) {
  const P = cached('star' + inner, () => Array.from({ length: 10 }, (_, i) => {
    const q = i % 2 ? inner : 1;
    return { x: Math.sin(rad(i * 36)) * q, y: Math.cos(rad(i * 36)) * q };
  }));
  const m = (u, v) => map(x + u * r, y + v * r);
  if (FAST) quick(m, P, c, 1, 0);
  else put(place(m, P), c, 1);
}
export function heart(map, x, y, r, c, lw = 1) {
  const m = (u, v) => map(x + u * r, y + v * r);
  S(m, '0,-1.15! 0.75,-0.35 1.05,0.35 0.6,0.85 0.15,0.7 0,0.35! -0.15,0.7 -0.6,0.85 -1.05,0.35 -0.75,-0.35', c, lw);
  F(m, '-0.75,0.35 -0.5,0.62 -0.2,0.5 -0.45,0.15', hi(c), 0.9);
}

// ---------- Khung toạ độ ----------
export function frame(o, up, sx = 1, sy = sx) {
  const fw = { x: -up.y, y: up.x };
  return (x, y) => ({ x: o.x + fw.x * x * sx + up.x * y * sy, y: o.y + fw.y * x * sx + up.y * y * sy });
}
// Khung dọc theo khúc xương a→b: x về phía trước (px × w), y là % chiều dài
export function bone(a, b, w) {
  const d = unit(a, b);
  const n = { x: d.y, y: -d.x };
  const l = d.len / 100;
  return (x, y) => ({ x: a.x + d.x * y * l + n.x * x * w, y: a.y + d.y * y * l + n.y * x * w });
}
// Khung px gốc ở p, y theo hướng d
const tipFrame = (p, d, w) => (x, y) => ({ x: p.x + d.x * y * w + d.y * x * w, y: p.y + d.y * y * w - d.x * x * w });

// Khung xương từ tư thế. k: cỡ; build: độ dày tay chân; chest: bề ngang thân
export function rigOf(p, look) {
  const k = look.scale || 1;
  const w = (look.build || 1) * k;
  const hip = flip(p.hip);
  const neck = flip(p.neck);
  const head = flip(p.head);
  const up = unit(hip, neck);
  const sy = up.len / 56;
  const T = frame(hip, up, (look.chest || 1) * k, sy);
  const nu = unit(neck, head);
  // headGap: khoảng cổ tới tâm đầu lúc thiết kế; khung vật lý trong trận ngắn hơn nên đầu bị thụt vào cổ áo
  const gap = look.headGap ? Math.max(0, look.headGap - nu.len) : 0;
  const H = frame(add(head, nu, gap - 3.5 * k), nu, k * (look.headScale || 0.88));
  const back = p.face >= 0 ? 'L' : 'R';
  const front = back === 'L' ? 'R' : 'L';
  const sx = look.shoulder ?? 8;
  const arm = (side, o) => {
    const el = flip(p['elbow' + side]);
    const hd = flip(p['hand' + side]);
    const d = unit(el, hd);
    return { sh: o, el, hd, U: bone(o, el, w), L: bone(el, hd, w), W: tipFrame(hd, d, w), dir: d };
  };
  const leg = (side, o) => {
    const kn = flip(p['knee' + side]);
    const ft = flip(p['foot' + side]);
    const d = unit(kn, ft);
    return { hp: o, kn, ft, U: bone(o, kn, w), L: bone(kn, ft, w), F: tipFrame(ft, d, k), dir: d };
  };
  return {
    T, H, hip, neck, head, k, w, up, pose: p,
    floorY: p.floorY ?? hip.y + 78,
    armB: arm(back, T(sx, 49)), armF: arm(front, T(-sx, 48)),
    legB: leg(back, T(4.5, 1)), legF: leg(front, T(-4.5, 1)),
  };
}

// ---------- Hình giải phẫu chuẩn ----------
export const ARM_U = '0,-13 6,-10 8.6,6 7.8,30 7.6,55 5.4,92 0,103 -5.2,92 -6.8,60 -7.8,30 -8.6,4 -6,-10';
export const ARM_L = '0,-8 5.5,-2 6.8,22 5.4,60 3.9,98 0,103 -3.9,98 -5,60 -6.4,25 -5.5,-2';
const ARM_U_S = '-2,-11 -3,12 -1.6,34 -2.6,60 -1,96 -5.2,92 -6.8,60 -7.8,30 -8.6,4 -6,-10';
const ARM_L_S = '-1,-4 -2.4,25 -1.2,60 -0.8,100 -3.9,98 -5,60 -6.4,25 -5.5,-2';
export const LEG_U = '0,-12 9,-7 10.8,18 9.8,52 6.9,94 0,104 -6.7,94 -8.6,60 -10.8,22 -10,-6';
export const LEG_L = '0,-7 6.6,0 6.2,24 4.9,62 4.1,98 0,102 -4.2,98 -5.2,66 -8.2,28 -6.4,0';
const LEG_U_S = '-3,-10 -3.5,20 -1.5,55 -1.5,98 -6.7,94 -8.6,60 -10.8,22 -10,-6';
const LEG_L_S = '-1.5,-2 -3,28 -1,62 -0.6,99 -4.2,98 -5.2,66 -8.2,28 -6.4,0';
export const TORSO = '-6,58 7,58 13,52 15,43 11.5,28 9.6,15 11.4,3 10,-5 -10,-5 -12,3 -9.4,15 -10.6,30 -14.4,44 -12.4,53';
const TORSO_S = '-6,58 -5,44 -6,30 -5,14 -6,-5 -10,-5 -12,3 -9.4,15 -10.6,30 -14.4,44 -12.4,53';
export const FACE_P = '-12,7 -7,14 3,15.5 10.5,11 12.8,3 12.4,-5 10.6,-12 6.5,-16.4 2.5,-16 -3.5,-12.5 -8,-7 -12,-1';
export const SHOE = '-5,-7! 4.2,-7! 7.5,-1 15,2 18.5,5 18,7.4! -6,7.4! -6.6,1';

// Đường cơ trên thân trần hoặc áo bó: ngực, bụng. c là màu nét
export function muscles(T, c, op = 1) {
  fold(T, '13,38 8,33.5 3.5,36.5', 1, c, op); // ngực trước
  fold(T, '3.5,36.5 -3,32.5 -11,37', 1.1, c, op); // ngực sau
  fold(T, '3.5,53 3.2,44 3.5,36', 0.6, c, op);
  fold(T, '3.4,34 2.8,20 3,4', 0.75, c, op); // giữa bụng
  fold(T, '-2.5,27 2.8,25.5 8,27.5', 0.6, c, op);
  fold(T, '-3,19 2.8,17.5 8,19.5', 0.6, c, op);
  fold(T, '-3,11 2.8,9.5 7.6,11', 0.6, c, op);
  fold(T, '-8,30 -5,18 -6,6', 0.7, c, op); // sườn
}

// Bàn tay nắm. glove: màu ngón nếu đeo găng hở ngón
export function fist(W, c, finger = c) {
  S(W, '-4,-3.5 3.6,-3.5 5.8,0 5.6,5 2.6,8 -3,7.6 -5.6,3.5', finger);
  F(W, '-4,-3.5 3.6,-3.5 5.4,-0.6 4.6,3 -4.6,3 -5.6,1.5', c);
  F(W, '-4,-3.5 -1.6,-3 -2.4,3 -2,7.8 -3,7.6 -5.6,3.5', sh(c), 0.8);
  fold(W, '-1.2,7.8 -0.8,5.5 -1,3.4', 0.45, edge(finger));
  fold(W, '1.8,7.9 2,5.5 1.6,3.4', 0.45, edge(finger));
  S(W, '3,-3 6.6,-0.6 6,3.4 3.2,3 2,0', finger, 0.55); // ngón cái
}

// Hai khúc của một tay hay chân: viền cả hai trước, ruột sau, nên khớp nối liền
function limbs(U, pu, cu, B, pb, cb) {
  const parts = [[B, pb, cb], [U, pu, cu]];
  if (!RIM) {
    for (const [m, p, c] of parts) {
      if (FAST) {
        const q = mesh(p);
        load(m, q);
        emit(q, LW, col(edge(c)), A);
      } else trace(place(m, p), LW * 2, col(edge(c)), A);
    }
  }
  for (const [m, p, c] of parts) {
    if (FAST) quick(m, p, c, 1, 0);
    else put(place(m, p), c, 1);
  }
}

function drawArm(a, look, back) {
  const c = (x) => (back ? tone(x, 0.74) : x);
  const { U, L: B } = a;
  const u = c(look.uArm ?? look.skin);
  const f = c(look.fArm ?? look.skin);
  look.armUnder?.(a, back, c);
  if (!look.noArm) {
    limbs(U, pathOf(ARM_U), u, B, pathOf(ARM_L), f);
    F(B, ARM_L_S, sh(f));
    F(U, ARM_U_S, sh(u));
    if (!look.sleeve) {
      fold(U, '5.2,20 4.4,45 4.8,70', 0.9, hi(u), 0.8); // bắp tay bóng
      fold(U, '-4,22 1,32 6.6,27', 0.6, sh(u)); // rãnh vai
    }
  }
  if (!look.ownHand) {
    const h = c(look.hand ?? look.skin);
    fist(a.W, h, look.finger ? c(look.finger) : h);
  }
  look.arm?.(a, back, c);
}

function drawLeg(a, look, back) {
  const c = (x) => (back ? tone(x, 0.74) : x);
  const { U, L: B, F: Ft } = a;
  const t = c(look.thigh);
  const s = c(look.shin ?? look.thigh);
  if (!look.ownFoot) {
    const f = c(look.foot);
    S(Ft, look.shoe || SHOE, f);
    F(Ft, '-6,7.4! 18,7.4! 18.4,5.4 -6.6,5.2', sh(f));
    fold(Ft, '5,-3 10,1 15,3', 0.9, hi(f), 0.8);
  }
  limbs(U, pathOf(look.thighPath || LEG_U), t, B, pathOf(look.shinPath || LEG_L), s);
  F(B, LEG_L_S, sh(s));
  F(U, LEG_U_S, sh(t));
  fold(U, '5.5,18 5,45 4,72', 1.1, hi(t), 0.55);
  look.leg?.(a, back, c);
}

// Vẽ trọn một hình người. part 'legs': chỉ hai chân. around(fn): bọc quanh lúc vẽ chân (phủ màu ghim chân)
export function drawBody(R, look, part, around) {
  const legs = (a, back) => (around ? around(() => drawLeg(a, look, back)) : drawLeg(a, look, back));
  if (part === 'legs') {
    if (look.legless) return;
    legs(R.legB, true);
    legs(R.legF, false);
    return;
  }
  const { T, H } = R;
  look.behind?.(R);
  look.heldB?.(R);
  drawArm(R.armB, look, true);
  if (!look.legless) legs(R.legB, true);
  look.between?.(R);
  if (!look.noTorso) {
    const tc = look.torso ?? look.skin;
    const hc = look.hips ?? look.thigh;
    S(T, TORSO, tc);
    F(T, TORSO_S, sh(tc));
    S(T, '-12,3! 11.5,3! 10.6,-5 5,-10 -5,-10 -11,-5', hc);
    F(T, '-12,3! -5,3! -5,-10 -11,-5', sh(hc));
  }
  look.body?.(R);
  if (!look.legless) legs(R.legF, false);
  look.mid?.(R); // vạt áo, thắt lưng phủ lên đùi
  if (!look.noHead) {
    const nk = look.neck ?? look.skin;
    const base = H(-3, -9);
    const N = bone(T(0, 52), base, R.k);
    S(N, '-6.4,0! 7,0! 5.6,50 5.4,104! -5.2,104! -5.4,50', nk);
    F(N, '-6.4,0! -1,0! 1,60 5.5,100! -5.2,104! -5.4,50', sh(nk));
    look.nape?.(R); // tóc sau gáy, trước khi vẽ mặt
    S(H, look.face || FACE_P, look.skin);
    F(H, '-12,7 -8,7 -5,-3 1,-11 6.5,-16.4 2.5,-16 -3.5,-12.5 -8,-7 -12,-1', sh(look.skin));
    if (!look.noEar) {
      S(H, '-7.5,3 -4.5,4 -3.2,1.5 -4.2,-2.5 -6.2,-4 -7.6,-1', look.skin, 0.6);
      fold(H, '-6.4,2 -4.8,1 -5.6,-2', 0.5, sh(look.skin));
    }
  }
  look.hair?.(R);
  look.collar?.(R); // cổ áo, khăn: đè lên cằm
  look.heldF?.(R);
  drawArm(R.armF, look, false);
  look.over?.(R);
}

// ---------- Vải rủ theo chân ----------
// Điểm trên chân: s = 0 ở hông, 1 ở gối, 2 ở cổ chân
export const onLeg = (a, s) => (s <= 1 ? lerp(a.hp, a.kn, s) : lerp(a.kn, a.ft, s - 1));
// Mép vải quanh hai chân ở mức s: trả về điểm trước nhất và sau cùng (đã nới ra), và điểm giữa
export function hem(R, s, outF = 8, outB = 8) {
  const a = onLeg(R.legF, s);
  const b = onLeg(R.legB, s);
  const ax = { x: -R.up.y, y: R.up.x };
  const pr = (p) => (p.x - R.hip.x) * ax.x + (p.y - R.hip.y) * ax.y;
  const [bk, fr] = pr(a) < pr(b) ? [a, b] : [b, a];
  return { f: add(fr, ax, outF * R.k), b: add(bk, ax, -outB * R.k), m: lerp(bk, fr, 0.5), ax };
}
export const corner = (p) => ({ ...p, sharp: true });
