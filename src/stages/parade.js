// Các nhân vật truyện đi ở nền map Bohemian Rhapsody (người dùng chọn: đủ mặt, không có tác dụng gì). Hình: src/figures/stick/fablecast.js.
// Vị trí tính thẳng từ đồng hồ của map nên tua thời gian vẫn khớp. Người nền nhỏ hơn người chơi và ngả màu nền để khỏi lẫn với nhân vật chạm vào là có chuyện.
import { drawStickNodes } from '../sticknodes.js';
import { drawFlight, FLIGHTS, puppet, stand, walk } from './fabledraw.js';

const W = 4800;
const FLOOR = 640;
const OUT = 260; // vào và ra ở ngoài mép map bấy nhiêu
const WALKERS = [ // mỗi tốp: ai, cỡ, cách nhau bao xa, tốc độ (px mỗi giây), hướng
  { who: [['redhood', 0.62]], gap: 0, v: 55, dir: 1 },
  { who: [['dwarf', 0.4], ['dwarf', 0.4], ['dwarf', 0.4], ['dwarf', 0.4], ['dwarf', 0.4], ['dwarf', 0.4], ['dwarf', 0.4]], gap: 46, v: 46, dir: -1 },
  { who: [['signman', 0.68]], gap: 0, v: 70, dir: 1 },
  { who: [['prince', 0.76], ['snowwhite', 0.72]], gap: 66, v: 48, dir: -1 },
];
const WALK_EVERY = 32000; // đủ lâu để tốp chậm nhất đi hết map trước khi tới lượt lại
const FLY_EVERY = 16000;
const FLY = { robots: { v: 230, y: 130 }, peter: { v: 150, y: 175 }, carpet: { v: 115, y: 160 } };

const HAZE = 0x9a8fae;
const cache = new Map();
function hazeOf(c) {
  let t = cache.get(c);
  if (t === undefined) {
    const f = (s) => Math.round(((c >> s) & 255) * 0.76 + ((HAZE >> s) & 255) * 0.24);
    cache.set(c, (t = (f(16) << 16) | (f(8) << 8) | f(0)));
  }
  return t;
}
function hazed(g, fn) {
  const { fillStyle, lineStyle } = g;
  g.fillStyle = (c, a) => fillStyle.call(g, hazeOf(c), a);
  g.lineStyle = (w, c, a) => lineStyle.call(g, w, hazeOf(c), a);
  fn();
  g.fillStyle = fillStyle;
  g.lineStyle = lineStyle;
}

// Các tốp đang trong map lúc t: [thứ tự tốp, đã đi bao lâu (giây)]
function onStage(t, every, count, lasts) {
  const out = [];
  for (let n = Math.floor(t / every); n >= 0 && out.length < count; n--) {
    const age = (t - n * every) / 1000;
    if (age < lasts(n % count)) out.push([n % count, age]);
  }
  return out;
}

export function parade(g, r, s, now) {
  const view = r.scene.cameras.main.worldView;
  const seen = (x, m) => x > view.x - m && x < view.right + m; // ngoài khung hình thì khỏi vẽ
  hazed(g, () => {
    for (const [i, age] of onStage(s.clock + 75000, WALK_EVERY, WALKERS.length, (k) => (W + OUT * 2 + 400) / WALKERS[k].v)) {
      const { who, gap, v, dir } = WALKERS[i];
      who.forEach(([id, size], n) => {
        const d = age * v - n * gap;
        const x = dir > 0 ? d - OUT : W + OUT - d;
        if (!seen(x, 80)) return;
        const step = (d / (size * 30)) * 0.8 + n; // bước chân khớp quãng đường
        drawStickNodes(g, { ...puppet(v ? walk(dir, step) : stand(dir, now), x, FLOOR, size), no: n }, id);
      });
    }
  });
  // Bay ngang trời: vẽ sau dãy nhà (lớp under)
  const sky = r.under;
  for (const [i, age] of onStage(s.clock + 25000, FLY_EVERY, FLIGHTS.length, (k) => (W + OUT * 2) / FLY[FLIGHTS[k]].v)) {
    const kind = FLIGHTS[i];
    const { v, y } = FLY[kind];
    const dir = i % 2 ? 1 : -1;
    const x = dir > 0 ? age * v - OUT : W + OUT - age * v;
    if (seen(x, 260)) drawFlight(sky, kind, x, y, dir, now);
  }
}
