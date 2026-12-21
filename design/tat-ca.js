// Trang xem TẤT CẢ thiết kế: phong cách mới (tự tìm mọi file trong src/figures/stick/) rồi tới hình cũ chưa vẽ lại.
import { begin, rigOf, setSmooth } from '../src/figures/core.js';
import { px } from '../src/figures/props.js';
import { STICK } from '../src/figures/stick/index.js';
import { characters } from './tat-ca-ten.js';
import { Pen, poseOf, POSES, ROWS, drawOne, drawProp } from './nhan-vat.js';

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

// ---------- Phong cách mới ----------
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
  c.scale(0.64, 0.64);
  begin(pen, 203, 1, 1, null, 0, 0.8);
  it.draw(px({ x: 203, y: 152 }, it.angle || 0, it.big));
});
const moi = group('1. Phong cách mới', 'Vẽ kiểu Stick Nodes, đây là bộ hình chính của game.');
const list = Object.entries(FILES).map(([f, m]) => [f.match(/(\w+)\.js$/)[1], m.default]).filter(([, d]) => d && 'items' in d);
const inGame = (d) => d.user && STICK[[d.user].flat()[0].id];
list.sort((p, q) => !!inGame(q[1]) - !!inGame(p[1]));
for (const [file, d] of list) {
  const sub = file === 'pucci' ? 'Đã có trong game (đi trên map Cape Canaveral)' : inGame(d) ? 'Đã có trong game' : 'Mới có hình, chưa vào game';
  moi([d.user].flat()[0]?.name || characters[file] || file, sub, [...[d.user, d.stand].flat().filter(Boolean).map(figure), ...(d.items || []).map(item)]);
}

// ---------- Hình cũ ----------
// Nhân vật đã vẽ lại thì chỉ giữ những món chưa có bản mới
const REDRAWN = { pucci: 1, sale: 1, westwood: 1, ringo: 1, jotaro: { items: ['cigarette'] }, dio: { figs: ['dioHigh'], items: ['throwKnife', 'roadRoller'] }, johngalli: { figs: ['johngalli', 'manhattanTransfer'], items: ['cartridge'] } };
setSmooth(3);
const cu = group('2. Hình cũ, chờ vẽ lại', 'Chưa theo phong cách mới. Trong số này chỉ Secco đang chơi được.');
for (const [part, title, name, stands, props] of ROWS) {
  const r = REDRAWN[name];
  if (r === 1) continue;
  const figs = r ? r.figs || [] : [name, ...stands].filter(Boolean);
  const items = r ? props.filter((p) => r.items.includes(p[0])) : props;
  const sub = part + (r ? ', phần chưa có bản mới' : '');
  cu(title, sub, [
    ...figs.map((n) => pic(300, 250, characters[n] || title, (pen, c) => {
      c.scale(1.1, 1.1);
      ['stand', 'fight'].forEach((p, i) => drawOne(pen, n, poseOf(POSES[p], 66 + i * 136, 142)));
    })),
    ...items.map(([n, label, k, w, a = 0, dx = 0, dy = 0]) => pic(w + 10, 200, label, (pen) => drawProp(pen, n, w / 2 + 5 + dx, 110 + dy, k, a))),
  ]);
}
document.title = 'ready';
