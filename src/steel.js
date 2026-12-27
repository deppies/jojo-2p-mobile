// Hoá thép từng bộ phận (map Super Fly): lan từ bàn chân lên, đầu là phần cuối cùng.
import { begin, drawBody } from './figures/core.js';
import { cutRig } from './cutrig.js';
import { LOOKS } from './figures/index.js';
import { tintOf } from './draw.js';

const STEEL = 0xaab4ca;
const ORDER = ['shinB', 'shinF', 'thighB', 'thighF', 'torso', 'armB', 'armF', 'head']; // mỗi phần chiếm một khoảng thời gian bằng nhau

// Phần này đã thành thép bao nhiêu (0..1) khi cả người được k
const levelOf = (part, k) => Math.max(0, Math.min(1, k * ORDER.length - ORDER.indexOf(part)));

const cache = new Map();
function steelMix(c, k) {
  const n = Math.round(k * 10); // chia bậc để nhớ lại được màu đã tính
  if (!n) return c;
  const key = c * 16 + n;
  let t = cache.get(key);
  if (t === undefined) {
    const to = tintOf(c, STEEL);
    const ch = (s) => Math.round(((c >> s) & 255) + (((to >> s) & 255) - ((c >> s) & 255)) * (n / 10));
    t = (ch(16) << 16) | (ch(8) << 8) | ch(0);
    cache.set(key, t);
  }
  return t;
}

// Vẽ người có look, đã hoá thép k (0..1)
export function drawSteel(g, p, look, k) {
  const fig = LOOKS[look.sn];
  let on = 0; // phần đang vẽ đã thành thép bao nhiêu: khung toạ độ của phần nào được dùng thì đổi theo phần đó
  const tag = (m, part) => {
    const v = levelOf(part, k);
    return (x, y) => {
      on = v;
      return m(x, y);
    };
  };
  begin(g, p.hip.x, p.face); // rigOf cần biết hướng mặt trước
  const R = cutRig(p, fig);
  const arm = (a, part) => ({ ...a, U: tag(a.U, part), L: tag(a.L, part), W: tag(a.W, part) });
  const leg = (a, side) => ({ ...a, U: tag(a.U, 'thigh' + side), L: tag(a.L, 'shin' + side), F: tag(a.F, 'shin' + side) });
  const rig = {
    ...R, T: tag(R.T, 'torso'), H: tag(R.H, 'head'),
    armB: arm(R.armB, 'armB'), armF: arm(R.armF, 'armF'), legB: leg(R.legB, 'B'), legF: leg(R.legF, 'F'),
  };
  const { fillStyle, lineStyle } = g;
  g.fillStyle = (c, a) => fillStyle.call(g, steelMix(c, on), a);
  g.lineStyle = (w, c, a) => lineStyle.call(g, w, steelMix(c, on), a);
  if (fig.draw) fig.draw(rig);
  else drawBody(rig, fig);
  g.fillStyle = fillStyle;
  g.lineStyle = lineStyle;
}
