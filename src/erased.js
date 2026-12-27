// Đất và bục bị Erase của Okuyasu quẹt mất (giữ tới hết trận). Terrain giữ danh sách này trong terrain.marks, mọi thứ khác tính lại từ đó,
// nên Mandom tua và map xoay (Cape Canaveral) chỉ cần đổi danh sách hay đổi mặt sàn rồi tính lại.
//   { kind: 'pit', x, o, w, deep }: hố nông trên mặt đất ở x; o: mặt nào của map hộp (0 với map thường)
//   { kind: 'cut', i, a, b }: bục thứ i mất đoạn a..b, tính theo toạ độ gốc của bục (bục trôi thì đoạn mất trôi theo)
//   { kind: 'cut', i, axis, box: [x0, y0, x1, y1] }: đồ vật của map hộp, tính theo toạ độ lúc map chưa xoay, cắt dọc theo trục axis
import { FALL_Y } from './terrain.js';

const MIN = 26; // mẩu bục còn lại ngắn hơn mức này thì mất luôn
const AWAY = -99999; // bục mất hết: đem ra ngoài map, vẫn giữ chỗ trong danh sách để số thứ tự không đổi
export const SKIN = 34; // bục không khai báo bề dày: hình bị khoét sâu xuống bấy nhiêu

// Hình lòng hố: [cách tâm bao nhiêu phần (0..1), sâu bao nhiêu phần]. Vách gần như dựng đứng: phải nhảy hay trèo mới lên được (người dùng chốt)
const BOWL = [[0, 1], [0.5, 0.96], [0.88, 0.8], [1, 0]];
const RIM = BOWL.flatMap(([u]) => (u ? [-u, u] : [0]));
function bowl(u) {
  const v = Math.abs(u);
  const i = BOWL.findIndex(([q]) => q > v);
  if (i < 0) return 0;
  const [[u0, d0], [u1, d1]] = [BOWL[i - 1], BOWL[i]];
  return d0 + ((d1 - d0) * (v - u0)) / (u1 - u0);
}
export const pitDepth = (m, x) => m.deep * bowl((x - m.x) / (m.w / 2));

// Độ cao trên đường gấp khúc
export function heightOn(g, x) {
  const cx = Math.max(g[0][0], Math.min(g[g.length - 1][0] - 0.01, x));
  for (let i = 0; i < g.length - 1; i++) {
    const [[x0, y0], [x1, y1]] = [g[i], g[i + 1]];
    if (cx >= x0 && cx < x1) return y0 + ((y1 - y0) * (cx - x0)) / (x1 - x0);
  }
  return g[g.length - 1][1];
}

// Mặt đất gốc base khoét thêm các hố. Chỗ hai hố chồng nhau lấy hố sâu hơn, không cộng dồn
export function digGround(base, pits) {
  if (!pits.length) return base;
  const depth = (x) => pits.reduce((d, m) => Math.max(d, pitDepth(m, x)), 0);
  const pts = base.map(([x, y]) => [x, y < FALL_Y ? y + depth(x) : y]); // hai điểm của một vách đứng cùng hạ như nhau
  for (const m of pits) {
    for (const u of RIM) {
      const x = m.x + (m.w / 2) * u;
      if (x <= base[0][0] || x >= base[base.length - 1][0] || base.some((p) => Math.abs(p[0] - x) < 1.5)) continue;
      const y = heightOn(base, x);
      if (y < FALL_Y) pts.push([x, y + depth(x)]);
    }
  }
  // xếp lại theo x; điểm cùng x (vách đứng) giữ thứ tự gốc
  const list = pts.map((p, i) => ({ p, i })).sort((a, b) => a.p[0] - b.p[0] || a.i - b.i).map(({ p }) => p);
  return list.filter((p, i) => !i || p[0] - list[i - 1][0] > 0.5 || Math.abs(p[1] - list[i - 1][1]) > 4);
}

// Trừ đoạn lo..hi khỏi đoạn l..r: các mẩu còn lại
const minus = (l, r, lo, hi) => (hi <= l || lo >= r ? [[l, r]] : [[l, lo], [hi, r]].filter(([p, q]) => q - p >= MIN));

// Các mẩu còn lại của bục gốc p (p.whole) sau những nhát cắt cuts. Trả về danh sách hình { x0, w } hay { rect }
export function piecesOf(p, cuts) {
  if (p.whole.rect) {
    let list = [p.whole.rect];
    for (const { axis, box } of cuts) {
      const [near, far] = axis === 'x' ? [0, 1] : [1, 0]; // trục bị cắt, trục kia
      list = list.flatMap((r) => {
        if (r[far] >= box[far + 2] || r[far] + r[far + 2] <= box[far]) return [r];
        return minus(r[near], r[near] + r[near + 2], box[near], box[near + 2]).map(([l, e]) => {
          const q = [...r];
          q[near] = l;
          q[near + 2] = e - l;
          return q;
        });
      });
    }
    return list.length ? list.map((rect) => ({ rect })) : [{ rect: [AWAY, AWAY, 0, 0] }];
  }
  const { x0, w } = p.whole;
  let list = [[-w / 2, w / 2]];
  for (const { a, b } of cuts) list = list.flatMap(([l, r]) => minus(l, r, a, b));
  return list.length ? list.map(([l, r]) => ({ x0: x0 + (l + r) / 2, w: r - l })) : [{ x0: AWAY, w: 0 }];
}
