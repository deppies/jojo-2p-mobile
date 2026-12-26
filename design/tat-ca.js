// Trang xem TẤT CẢ thiết kế: tự tìm mọi file trong src/figures/stick/.
import { begin, rigOf, setSmooth } from '../src/figures/core.js';
import { px } from '../src/figures/props.js';
import { STICK } from '../src/figures/stick/index.js';
import { Pen, poseOf } from './nhan-vat.js';

const FILES = import.meta.glob('../src/figures/stick/*.js', { eager: true });
const K = 2; // độ nét
const tat = document.getElementById('tat');
const el = (tag, html = '', cls = '') => Object.assign(document.createElement(tag), { innerHTML: html, className: cls });

function pic(w, h, label, fn) {
  const cv = document.createElement('canvas');
  [cv.width, cv.height] = [w * K, h * K];
  cv.style.width = w + 'px';
  const c = cv.getContext('2d');
  c.scale(K, K);
  fn(new Pen(c), c);
  const f = el('figure');
  f.append(cv, el('figcaption', label));
  return f;
}
function group(title, note) {
  tat.append(el('h2', title), el('p', note));
  const g = el('div', '', 'luoi');
  tat.append(g);
  return (name, sub, pics) => {
    const s = el('section', `<h3>${name}</h3><small>${sub}</small>`);
    const o = el('div', '', 'o');
    o.append(...pics);
    s.append(o);
    g.append(s);
  };
}

const NAMES = { johngalli: 'Johngalli A.', beasts: 'Dê và Sói' }; // file chưa có hình người nên không tự có tên
const IDLE = { t: 0, hd: 2, aF: [-16, 10], aB: [20, 34], lF: [-13, -9], lB: [15, 5] };
const PUNCH = { t: 20, hd: -8, aF: [84, 88], aB: [-38, 60], lF: [-40, -50], lB: [50, 4] };
setSmooth(7);
const figure = (it) => pic(340, 250, it.name, (pen, c) => {
  c.scale(1.2, 1.2);
  [[IDLE, 68], [PUNCH, 190]].forEach(([p, x], i) => {
    const pose = poseOf(p, x, 112 + i * 9);
    begin(pen, x, 1, 1, null, 0, 0.8);
    it.draw(rigOf(pose, it.rig));
  });
});
const item = (it) => pic(260, 190, it.name, (pen, c) => {
  const { width: w, height: h } = c.canvas;
  const full = (x, y, a, b) => c.getImageData(x, y, a, b).data.some((v, i) => i % 4 === 3 && v > 0);
  for (let z = 0.64; z > 0.2; z *= 0.88) { // đồ dài tràn khỏi khung thì vẽ lại nhỏ hơn
    c.clearRect(0, 0, 260, 190);
    c.save();
    c.scale(z, z);
    begin(pen, 130 / z, 1, 1, null, 0, 0.8);
    it.draw(px({ x: 130 / z, y: 97 / z }, it.angle || 0, it.big));
    c.restore();
    if (!full(0, 0, 2, h) && !full(w - 2, 0, 2, h) && !full(0, 0, w, 2) && !full(0, h - 2, w, 2)) break;
  }
});
const moi = group('Nhân vật, Stand và đồ vật', 'Vẽ kiểu Stick Nodes.');
const list = Object.entries(FILES).map(([f, m]) => [f.match(/(\w+)\.js$/)[1], m.default]).filter(([, d]) => d && 'items' in d);
const inGame = (d) => d.user && STICK[[d.user].flat()[0].id];
list.sort((p, q) => !!inGame(q[1]) - !!inGame(p[1]));
for (const [file, d] of list) {
  const sub = file === 'pucci' ? 'Đã có trong game (đi trên map Cape Canaveral)' : inGame(d) ? 'Đã có trong game' : 'Mới có hình, chưa vào game';
  moi([d.user].flat()[0]?.name || NAMES[file] || file, sub, [...[d.user, d.stand].flat().filter(Boolean).map(figure), ...(d.items || []).map(item)]);
}
document.title = 'ready';
