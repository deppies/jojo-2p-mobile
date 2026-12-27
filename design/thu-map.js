// Trang xem cảnh một map: ?map=canaveral&turn=0..3 (turn: xoay map mấy lần 90 độ, như lúc trọng lực đổi hướng)
import { Art } from '../src/art.js';

const FILES = import.meta.glob('../src/stages/*.js', { eager: true });
const qs = new URLSearchParams(location.search);
const id = qs.get('map') || 'canaveral';
const turn = +(qs.get('turn') || 0);
const def = FILES[`../src/stages/${id}.js`][id];
const side = def.pad?.x ?? 0;
const top = def.pad?.top ?? -200;
const W = def.w + side * 2;
const bottom = def.pad?.bottom ?? 900;
const H = bottom - top;
const cv = document.getElementById('cv');
[cv.width, cv.height] = turn % 2 ? [H, W] : [W, H];
const c = cv.getContext('2d');
c.translate(cv.width / 2, cv.height / 2);
c.rotate((turn * Math.PI) / 2);
c.translate(-W / 2, -H / 2);
const layer = (w, h, fn) => {
  const q = Object.assign(document.createElement('canvas'), { width: w, height: h });
  fn(new Art(q.getContext('2d')));
  return q;
};
c.fillStyle = '#' + (def.sky ?? 0x0a55c4).toString(16).padStart(6, '0');
c.fillRect(0, 0, W, H);
c.drawImage(layer(def.farPx ?? 1700, 800, (a) => def.far(a, def.farPx ?? 1700, 800)), (W - def.farW) / 2, def.farTop - top, def.farW, (def.farW * 800) / (def.farPx ?? 1700));
c.drawImage(layer(W, H, (a) => { a.c.translate(side, -top); def.near(a, def.w, bottom); }), 0, 0);
document.getElementById('ten').textContent = `${def.name} (xoay ${turn * 90}°)`;
document.title = 'ready';
