// Bản thiết kế: dùng đúng mã vẽ của game (src/figures), chỉ thay Graphics của Phaser bằng canvas thường.
// Xem riêng vài hình: ?only=jonathan,dio1&scale=4
import { LOOKS } from '../src/figures/index.js';
import { begin, rigOf, drawBody } from '../src/figures/core.js';
import { PROPS, px } from '../src/figures/props.js';
import { cloud } from '../src/figures/part6.js';

export class Pen {
  constructor(c) { this.c = c; }
  css(n, a) { return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`; }
  fillStyle(n, a = 1) { this.c.fillStyle = this.css(n, a); return this; }
  lineStyle(w, n, a = 1) { this.c.lineWidth = w; this.c.strokeStyle = this.css(n, a); this.c.lineJoin = 'round'; return this; }
  path(P, close) { const c = this.c; c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); if (close) c.closePath(); }
  fillPoints(P) { this.path(P, true); this.c.fill(); return this; }
  strokePoints(P, close) { this.path(P, close); this.c.stroke(); return this; }
  fillCircle(x, y, r) { this.c.beginPath(); this.c.arc(x, y, r, 0, 7); this.c.fill(); return this; }
  strokeCircle(x, y, r) { this.c.beginPath(); this.c.arc(x, y, r, 0, 7); this.c.stroke(); return this; }
  fillEllipse(x, y, w, h) { this.c.beginPath(); this.c.ellipse(x, y, w / 2, h / 2, 0, 0, 7); this.c.fill(); return this; }
  lineBetween(a, b, c, d) { this.path([{ x: a, y: b }, { x: c, y: d }], false); this.c.stroke(); return this; }
  fillTriangle(a, b, c, d, e, f) { return this.fillPoints([{ x: a, y: b }, { x: c, y: d }, { x: e, y: f }]); }
}

// Các tư thế mẫu (hông ở 0,0; quay phải). Tay R là tay trước.
const D = (d) => [Math.sin((d * Math.PI) / 180), Math.cos((d * Math.PI) / 180)];
export function poseOf({ t = 0, hd = 0, aF = [-14, 12], aB = [16, 40], lF = [-9, -5], lB = [14, 4] } = {}, x = 0, y = 0) {
  const g = (o, a, l) => ({ x: o.x + D(a)[0] * l, y: o.y + D(a)[1] * l });
  const up = (o, a, l) => ({ x: o.x + D(a)[0] * l, y: o.y - D(a)[1] * l });
  const hip = { x, y };
  const neck = up(hip, t, 56);
  const s = up(hip, t, 48);
  const p = { face: 1, hip, neck, head: up(neck, t + hd, 23), floorY: y + 78 };
  for (const [k, a, l] of [['R', aF, lF], ['L', aB, lB]]) {
    const o = { x: s.x + (k === 'R' ? -8 : 8), y: s.y };
    p['elbow' + k] = g(o, a[0], 29);
    p['hand' + k] = g(p['elbow' + k], a[1], 28);
    const q = { x: x + (k === 'R' ? -4 : 4), y };
    p['knee' + k] = g(q, l[0], 36);
    p['foot' + k] = g(p['knee' + k], l[1], 36);
  }
  return p;
}
export const POSES = {
  stand: {},
  fight: { t: 8, aF: [30, 110], aB: [55, 125], lF: [-26, -38], lB: [34, 8] },
  punch: { t: 14, aF: [78, 92], aB: [-20, 70], lF: [-38, -30], lB: [40, 12] },
};

const q = new URLSearchParams(location.search);
const scale = +(q.get('scale') || 3);
const app = document.getElementById('app');
export function drawOne(pen, name, pose, alpha = 1) {
  const look = LOOKS[name];
  begin(pen, pose.hip.x, pose.face, alpha);
  const R = rigOf(pose, look);
  if (look.draw) look.draw(R);
  else drawBody(R, look);
}
if (q.get('only')) {
  const names = q.get('only').split(',');
  const poses = (q.get('poses') || 'stand,fight').split(',');
  const W = +(q.get('w') || 150);
  const cv = document.createElement('canvas');
  cv.width = W * names.length * poses.length * scale;
  cv.height = 225 * scale;
  cv.style.maxWidth = 'none';
  const c = cv.getContext('2d');
  c.scale(scale, scale);
  c.fillStyle = '#b9b3cc';
  c.fillRect(0, 0, 9999, 999);
  const pen = new Pen(c);
  let i = 0;
  for (const n of names) for (const p of poses) drawOne(pen, n, poseOf(POSES[p], W * (i++ + 0.5), 136));
  app.replaceChildren(cv);
}

// ---------- Bảng đầy đủ: mỗi nhân vật một hàng (người, Stand, đồ vật) ----------
// Đồ vật: [tên, chữ, cỡ, rộng ô, góc, lệch x, lệch y]
const ROWS = [
  ['Phần 1', 'Jonathan Joestar', 'jonathan', [], [['luckPluck', 'Kiếm Luck & Pluck', 2.4, 95, 0, 0, 40], ['luckPluckFire', 'Kiếm bọc lửa Hamon', 2.4, 95, 0, 0, 40]]],
  ['Phần 1', 'Dio Brando (ma cà rồng)', 'dio1', [], [['stoneMask', 'Mặt nạ đá', 3.4, 130]]],
  ['Phần 3', 'DIO', 'dio', ['dioHigh', 'theWorld'], [['throwKnife', 'Dao ném', 4, 130, 0, -10], ['roadRoller', 'Xe lu', 1.6, 210, 0, 0, 44]]],
  ['Phần 3', 'Jotaro Kujo', 'jotaro', ['starPlatinum'], [['cigarette', 'Thuốc lá', 5, 110, 0, -22, 0]]],
  ['Phần 3', 'Death 13', 'death13', [], [['scythe', 'Lưỡi hái', 1.5, 175, 0, -12, 0], ['mannishBoy', 'Mannish Boy (người dùng)', 2.8, 150, 0, 0, 60], ['scorpion', 'Bọ cạp', 4, 130, 0, 0, 10]]],
  ['Phần 3', "N'Doul", 'ndoul', ['geb'], [['cane', 'Gậy', 2, 60, 0, 0, -30]]],
  ['Phần 5', 'Chariot Requiem', 'chariotRequiem', ['chariotArrow'], [['standArrow', 'Mũi tên Stand', 2.6, 180, 0.3]]],
  ['Phần 5', 'Sale', 'sale', ['kraftWork'], [['pebble', 'Viên sỏi', 3.6, 140], ['bullet', 'Viên đạn', 6, 100]]],
  ['Phần 5', 'Secco (mặc Oasis)', 'secco', [], [['videoCamera', 'Máy quay', 3.6, 110], ['sugarCube', 'Đường viên', 5, 80]]],
  ['Phần 6', 'Johngalli A.', 'johngalli', ['manhattanTransfer'], [['rifle', 'Súng bắn tỉa tháo rời', 3.2, 280, 0, -44], ['cartridge', 'Đạn', 5, 110]]],
  ['Phần 6', 'Enrico Pucci', 'pucci', ['whitesnake', 'pucciMoon', 'cMoon', 'madeInHeaven'], []],
  ['Phần 6', 'Đồ của Pucci', null, [], [['disc', 'Đĩa Stand', 4, 110], ['memoryDisc', 'Đĩa ký ức', 4, 110], ['goldCross', 'Thánh giá', 4, 90], ['dioBone', 'Xương của DIO', 4.6, 120]]],
  ['Phần 6', 'Weather Report', 'weatherReport', ['weatherStand'], [['cloud', 'Mây', 2, 110, 0, 0, 10], ['lightning', 'Sét', 2.6, 70, 0, 0, 40], ['poisonFrog', 'Ếch độc', 5, 110, 0, 0, 20], ['rainbow', 'Cầu vồng', 1.9, 130, 0, 0, 24], ['snail', 'Ốc sên', 4.4, 110, 0, 0, 24]]],
  ['Phần 6', 'Viviano Westwood', 'westwood', ['planetWaves'], [['meteor', 'Thiên thạch', 5, 130], ['baton', 'Dùi cui', 3.2, 150, 0.4, -36, 14]]],
  ['Phần 7', 'Ringo Roadagain', 'ringo', ['mandom'], [['colt', 'Súng Colt', 5, 170, 0, -36], ['wristWatch', 'Đồng hồ', 6, 80]]],
];
export function drawProp(pen, name, x, y, k, a) {
  begin(pen, x, 1);
  if (name === 'cloud') cloud({ x, y }, k);
  else PROPS[name](px({ x, y }, a, k));
}
if (!q.get('only')) {
  const pick = q.get('row') ? q.get('row').split(',').map((i) => ROWS[+i]) : ROWS;
  const H = 232;
  const W = 138;
  app.replaceChildren(...pick.map(([part, title, name, stands, props]) => {
    const figs = [name, ...stands].filter(Boolean);
    const gap = figs.includes('geb') ? 70 : 0; // Geb rộng hơn người
    const wide = gap + figs.length * 2 * W + props.reduce((n, p) => n + p[3], 0) + 20;
    const cv = document.createElement('canvas');
    cv.width = wide * scale;
    cv.height = (figs.length ? H : 130) * scale;
    cv.style.width = wide * 1.5 + 'px';
    const c = cv.getContext('2d');
    c.scale(scale, scale);
    const pen = new Pen(c);
    let x = 0;
    figs.forEach((n) => { if (n === 'geb') x += gap; for (const p of ['stand', 'fight']) { drawOne(pen, n, poseOf(POSES[p], x + W / 2, 146)); x += W; } });
    c.textAlign = 'center';
    for (const [n, label, k, w, a = 0, dx = 0, dy = 0] of props) {
      const cy = figs.length ? 120 : 56;
      drawProp(pen, n, x + w / 2 + dx, cy + dy, k, a);
      c.font = '600 9px system-ui';
      c.fillStyle = '#3a3350';
      c.fillText(label, x + w / 2, figs.length ? 225 : 122);
      x += w;
    }
    const s = document.createElement('section');
    s.innerHTML = '<small>' + part + '</small><h2>' + title + '</h2>';
    s.append(cv);
    return s;
  }));
}
document.title = 'ready';
