// Xem Gyro chở Lucy trên Valkyrie, Johnny trên Slow Dancer: ?view=big (phóng to), run (tám nhịp phi), scene (trong cảnh, đang chạy), không có thì big
import { begin, rigOf, setSmooth } from '../src/figures/core.js';
import { drawGyro } from '../src/figures/stick/gyro.js';
import { drawJohnny } from '../src/figures/stick/johnny.js';
import { STRIDE } from '../src/figures/stick/horse.js';
import westwood from '../src/figures/stick/westwood.js';
import jotaro from '../src/figures/stick/jotaro.js';
import { Art } from '../src/art.js';
import { philadelphia as M } from '../src/stages/philadelphia.js';
import { Pen, poseOf } from './nhan-vat.js';

const qs = new URLSearchParams(location.search);
const view = qs.get('view') || 'big';
const page = (w, h, k = 2) => {
  const cv = Object.assign(document.createElement('canvas'), { width: w * k, height: h * k });
  const c = cv.getContext('2d');
  c.scale(k, k);
  document.body.append(cv);
  return c;
};
const back = (c, w, h) => { c.fillStyle = '#e08a48'; c.fillRect(0, 0, w, h); };
if (view === 'big') {
  setSmooth(7);
  for (const [fn, o] of [[drawGyro, { gait: 0, now: 0 }], [drawGyro, { gait: 1, run: +(qs.get('run') || 1.2), now: 400 }], [drawJohnny, { gait: 1, run: +(qs.get('run') || 1.2), now: 400 }]]) {
    const c = page(400, 330, 3);
    back(c, 400, 330);
    c.fillStyle = '#b08a56'; c.fillRect(0, 300, 400, 30);
    fn(new Pen(c), 195, 304, { dir: 1, scale: 1.15, ...o });
  }
} else if (view === 'run') {
  setSmooth(5);
  const c = page(1240, 1180, 1.5);
  back(c, 1240, 1180);
  const all = [];
  for (let i = 0; i < 8; i++) all.push([drawGyro, { gait: 1, run: (i / 8) * Math.PI * 2, now: i * 85 }]);
  for (let i = 0; i < 4; i++) all.push([drawGyro, { gait: 0, rear: i / 3, now: i * 85, dir: i % 2 ? 1 : -1 }]);
  for (let i = 0; i < 4; i++) all.push([drawJohnny, { gait: i / 3, run: (i / 4) * Math.PI * 2, now: i * 85 }]);
  all.forEach(([fn, o], i) => {
    const [x, y] = [155 + (i % 4) * 310, 285 + Math.floor(i / 4) * 292];
    c.fillStyle = '#b08a56'; c.fillRect(x - 150, y, 300, 4);
    fn(new Pen(c), x, y, { dir: 1, ...o });
  });
} else {
  const W = 1280;
  const c = page(W, 720, 1.5);
  const mk = (w, h, fn) => {
    const q = Object.assign(document.createElement('canvas'), { width: w, height: h });
    fn(new Art(q.getContext('2d')));
    return q;
  };
  const far = mk(1700, 800, (a) => M.far(a, 1700, 800));
  const near = mk(M.w + 80, 1100, (a) => { a.c.translate(40, 200); M.near(a, M.w, 900); });
  const x = +(qs.get('x') || 1500);
  const pen = new Pen(c);
  const man = ({ draw, rig }, u, dir) => { const p = poseOf({}, u, 562 - 8); begin(pen, u, dir); draw(rigOf({ ...p, face: 1 }, { headGap: 22, ...rig })); };
  const still = qs.get('t');
  const frame = (t) => {
    c.drawImage(far, -420 * (x / (M.w - W)), -60);
    const d = (t / 1000) * 420;
    c.drawImage(near, -x - 40, -270);
    drawJohnny(pen, ((d * 0.5 + 600) % 1700) - 200, 552, { dir: 1, scale: 0.6, gait: 1, run: (d * 0.5 / (STRIDE * 0.6)) * Math.PI * 2, now: t, haze: true });
    man(westwood.user, 330, 1);
    man(jotaro.user, 930, -1);
    drawGyro(pen, ((d + 960) % 1900) - 300, 632, { dir: 1, gait: 1, run: (d / STRIDE) * Math.PI * 2, now: t, glow: 1 });
  };
  if (still !== null) frame(+still);
  else (function loop(t) { frame(t); requestAnimationFrame(loop); })(0);
}
document.title = 'ready';
