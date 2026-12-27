// Xem cảnh map PHILADELPHIA SEASIDE như khung hình trong trận: ?x=0 (mép trái khung), không có x thì hiện ba chỗ
import { Art } from '../src/art.js';
import { philadelphia as M } from '../src/stages/philadelphia.js';

const qs = new URLSearchParams(location.search);
const mk = (w, h, fn) => {
  const q = Object.assign(document.createElement('canvas'), { width: w, height: h });
  fn(new Art(q.getContext('2d')));
  return q;
};
const far = mk(1700, 800, (a) => M.far(a, 1700, 800));
const near = mk(M.w + 80, 1100, (a) => {
  a.c.translate(40, 200);
  M.near(a, M.w, 900);
});
for (const x of qs.has('x') ? [+qs.get('x')] : [0, 1260, 2400, 3520]) {
  const q = mk(1280, 720, ({ c }) => {
    c.drawImage(far, -420 * (x / (M.w - 1280)), -60);
    c.drawImage(near, -x - 40, -270);
  });
  document.body.append(q);
}
document.title = 'ready';
