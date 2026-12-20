// Trang xem đồ vật của một nhân vật: ?who=<tên file trong src/figures/stick/>&scale=2. Mỗi món: cỡ to và cỡ trong trận.
import { begin, setSmooth } from '../src/figures/core.js';
import { px } from '../src/figures/props.js';
import { Pen } from './nhan-vat.js';

const FILES = import.meta.glob('../src/figures/stick/*.js', { eager: true });
setSmooth(6);
const qs = new URLSearchParams(location.search);
const k = +(qs.get('scale') || 2);
const items = FILES[`../src/figures/stick/${qs.get('who') || 'johngalli'}.js`]?.default?.items || [];
const cv = document.getElementById('cv');
const W = 800;
const ROW = 200;
const H = Math.max(1, items.length) * ROW;
cv.width = W * k; cv.height = H * k;
const c = cv.getContext('2d');
c.scale(k, k);
c.fillStyle = '#b9b3cc'; c.fillRect(0, 0, W, H);
c.fillStyle = '#221d45'; c.fillRect(680, 0, 120, H);
const pen = new Pen(c);
const show = (fn, x, y, s, a = 0) => { begin(pen, x, 1, 1, null, 0, 0.8); fn(px({ x, y }, a, s)); };
c.fillStyle = '#2a2340'; c.font = '600 13px system-ui';
if (!items.length) c.fillText('Nhân vật này chưa có đồ vật nào', 20, 28);
items.forEach((it, i) => {
  c.fillStyle = '#2a2340'; c.fillText(it.name, 20, i * ROW + 28);
  show(it.draw, 250, i * ROW + 110, it.big, it.angle); // cỡ to
  show(it.draw, 720, i * ROW + 110, 1, it.angle); // cỡ trong trận
});
document.title = 'ready';
