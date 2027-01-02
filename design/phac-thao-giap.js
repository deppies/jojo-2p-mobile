// Phác thảo màu của super armor, hyper armor phủ lên người và Stand. Chỉ để người dùng chọn, game chưa dùng.
import { CHARACTERS } from '../src/characters.js';
import { tintOf } from '../src/draw.js';
import { begin, rigOf, setSmooth } from '../src/figures/core.js';
import { STICK } from '../src/figures/stick/index.js';
import { POSES, buildPose, idleSpot } from '../src/idlepose.js';
import { Pen } from './nhan-vat.js';

setSmooth(7);
const [GOLD, RED] = [0xffc21a, 0xff3524];
const COLS = [['Bình thường', 0, 0], ['Super, nhẹ', GOLD, 0.5], ['Super, đậm', GOLD, 0.9], ['Hyper, nhẹ', RED, 0.5], ['Hyper, đậm', RED, 0.9]];
const list = ['jotaro', 'dio', 'giorno', 'okuyasu'].map((id) => CHARACTERS.find((c) => c.id === id));
const [W, H, K, TOP] = [270, 262, 1.5, 40];
const cv = document.getElementById('cv');
[cv.width, cv.height] = [W * COLS.length * K, (TOP + H * list.length) * K];
cv.style.width = W * COLS.length + 'px';
const c = cv.getContext('2d');
c.scale(K, K);
c.fillStyle = '#c3bcd4';
c.fillRect(0, 0, W * COLS.length, TOP + H * list.length);
const BODY = { torso: 60, head: 16, upper: 34, lower: 32, thigh: 38, shin: 36 };
// Pha màu gốc với màu giáp: k là đậm bao nhiêu
const mix = (a, b, k) => [16, 8, 0].reduce((s, h) => s | (Math.round(((a >> h) & 255) * (1 - k) + ((b >> h) & 255) * k) << h), 0);
function shade(pen, color, k, fn) {
  const { fillStyle, lineStyle } = pen;
  if (k) {
    pen.fillStyle = (q, a) => fillStyle.call(pen, mix(q, tintOf(q, color), k), a);
    pen.lineStyle = (w, q, a) => lineStyle.call(pen, w, mix(q, tintOf(q, color), k), a);
  }
  fn();
  Object.assign(pen, { fillStyle, lineStyle });
}
COLS.forEach(([name, color, k], i) => {
  c.fillStyle = '#2a2340';
  c.font = '600 21px system-ui';
  c.textAlign = 'center';
  c.fillText(name, W * (i + 0.5), 27);
  list.forEach((ch, r) => {
    const pen = new Pen(c);
    const x = W * i + 165;
    const floor = TOP + r * H + 240;
    c.fillStyle = '#6f6a78';
    c.fillRect(W * i, floor, W, H - 240);
    const d = POSES[ch.id];
    const draw = (sn, p) => {
      begin(pen, p.hip.x, 1);
      STICK[sn].draw(rigOf(p, STICK[sn]));
    };
    const y = floor - Math.max(...['footL', 'footR'].map((f) => buildPose(d.user, x, 0, 1, BODY)[f].y)) - 8;
    const p = { ...buildPose(d.user, x, y, 1, BODY), floorY: floor };
    const stand = () => {
      const at = idleSpot(d.stand);
      draw(ch.standLook.sn, { ...buildPose(d.stand, x + at.x, y + at.y, 1), floorY: floor });
    };
    shade(pen, color, k, () => {
      if (!d.stand.front) stand();
      draw(ch.look.sn, p);
      if (d.stand.front) stand();
    });
  });
});
document.title = 'ready';
