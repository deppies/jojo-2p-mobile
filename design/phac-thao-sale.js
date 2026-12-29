// Phác thảo chiêu mới của Sale để người dùng duyệt (chưa phải mã trong trận). Luật từng chiêu: design/chi-tiet/sale.md.
import { begin, rigOf, setSmooth } from '../src/figures/core.js';
import FILE from '../src/figures/stick/sale.js';
import { Pen, poseOf } from './nhan-vat.js';

setSmooth(7);
const FIG = { sale: FILE.user, kw: FILE.stand };
const ITEM = Object.fromEntries(FILE.items.map((f) => [f.id, f.draw]));
const [CW, CH, FLOOR] = [330, 250, 226];
const GREEN = '#4dff7a';
let c;
let pen;

// Vật đang bị ghim: cùng hình, màu ngả sang xanh lá
class GreenPen extends Pen {
  css(n, a) {
    const l = (((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255;
    return `rgba(${Math.round(30 + 90 * l)},${Math.round(120 + 135 * l)},${Math.round(60 + 90 * l)},${a})`;
  }
}

// Góc như poseOf: 0 chỉ xuống, 90 ra trước, 180 lên trời; aF, lF là tay chân phía gần
const N = { lF: [-10, -6], lB: [14, 4] };
const CALM = { t: -2, hd: 2, aF: [-34, 40], aB: [14, 22], ...N };
const put = (id, pose, x, { y = 0, a = 1, flip = false } = {}) => {
  const p = poseOf({ ...CALM, ...pose }, 0, 0);
  const low = Math.max(p.footL.y, p.footR.y) + 9;
  const d = flip ? -1 : 1;
  c.save();
  c.globalAlpha = a;
  c.translate(x, FLOOR - y - low);
  c.scale(d, 1);
  begin(pen, p.hip.x, 1, 1, null, 0, 0.8);
  FIG[id].draw(rigOf(p, FIG[id].rig));
  c.restore();
  const w = (q) => ({ x: x + q.x * d, y: FLOOR - y - low + q.y });
  return { near: w(p.handR), far: w(p.handL) };
};
// Đối thủ (người que), quay mặt về Sale. pin: bàn tay phía gần bị ghim
const foe = (x, pose = {}, { col = '#5f596f', a = 1, pin = false } = {}) => {
  const p = poseOf({ t: 0, hd: 0, aF: [30, 100], aB: [44, 110], lF: [-16, -14], lB: [20, 6], ...pose }, 0, 0);
  const low = Math.max(p.footL.y, p.footR.y) + 5;
  c.save();
  c.globalAlpha = a;
  c.translate(x, FLOOR - low);
  c.scale(-1, 1);
  c.lineCap = c.lineJoin = 'round';
  const ln = (w, ...q) => { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); q.forEach((k, i) => (i ? c.lineTo(k.x, k.y) : c.moveTo(k.x, k.y))); c.stroke(); };
  const s = { x: p.neck.x, y: p.neck.y + 8 };
  for (const k of 'LR') { ln(9, s, p['elbow' + k], p['hand' + k]); ln(11, p.hip, p['knee' + k], p['foot' + k]); }
  ln(19, s, p.hip);
  c.fillStyle = col;
  c.beginPath(); c.arc(p.head.x, p.head.y, 14, 0, 7); c.fill();
  if (pin) { c.fillStyle = GREEN; c.beginPath(); c.arc(p.handR.x, p.handR.y, 8, 0, 7); c.fill(); }
  c.restore();
  return { near: { x: x - p.handR.x, y: FLOOR - low + p.handR.y } };
};
const item = (id, x, y, k, { green = false, turn = 0 } = {}) => {
  const [co, si] = [Math.cos(turn), Math.sin(turn)];
  begin(green ? new GreenPen(c) : pen, 0, 1, 1, null, 0, 0.8);
  ITEM[id]((u, v) => ({ x: x + (u * co - v * si) * k, y: y - (u * si + v * co) * k }));
};
const line = (pts, w, col, dash = []) => { c.save(); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.setLineDash(dash); c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.restore(); };
const text = (s, x, y, col = '#3d3560', size = 13) => { c.fillStyle = col; c.font = `bold ${size}px system-ui`; c.textAlign = 'center'; c.fillText(s, x, y); };
const rays = (x, y, r0, r1, col = '#fff', n = 8) => { for (let i = 0; i < n; i++) { const a = (i * Math.PI * 2) / n + 0.3; line([[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a) * r1, y + Math.sin(a) * r1]], 3, col); } };

const STAND_COL = '#9089a3';
const GUARD = { t: -4, hd: -2, aF: [30, 128], aB: [26, 122], lF: [-14, -8], lB: [20, 4] }; // hai tay chụm trước ngực
const HIP = { t: -5, hd: -6, aF: [-46, 48], aB: [10, 16], ...N }; // tay chống hông, đầu ngả ra sau
const SNAP = { t: 2, hd: 0, aF: [84, 158], aB: [-24, 44], ...N }; // như Release: giơ tay búng
const STONES = [['rubble', 214, 62, 0.3], ['rubble2', 240, 104, 1.1], ['rubble3', 226, 148, 2.2]];

const MOVES = [
  ['Bấm ô 2: Dead Stop', 'Kraft Work đứng chắn trước Sale. Trúng đòn tay: nắm đấm dừng ngay ở bàn tay Kraft Work, tay của người dùng Stand bị ghim tại chỗ họ đứng 2,5 giây.', [
    ['CHỜ 1,5 GIÂY', () => { put('sale', HIP, 62); put('kw', GUARD, 118); foe(214, { t: -8, aF: [-70, -40], aB: [16, 74] }, { col: STAND_COL }); foe(292); }],
    ['ĐỠ TRÚNG', () => {
      put('sale', HIP, 62);
      const f = foe(228, { t: 18, hd: -8, aF: [92, 94], aB: [-40, 20], lF: [-34, -44], lB: [40, 4] }, { col: STAND_COL });
      foe(294, { aF: [70, 84] }, { pin: true });
      const q = put('kw', { t: 4, aF: [88, 92], aB: [-20, 30], lF: [-20, -26], lB: [30, 2] }, 104);
      rays((f.near.x + q.near.x) / 2, (f.near.y + q.near.y) / 2, 15, 27, GREEN);
    }],
    ['HỌ BỊ GHIM TAY', () => { put('kw', CALM, 100, { a: 0.35 }); put('sale', { t: 10, aF: [-30, 30], aB: [30, 60], lF: [-30, -44], lB: [34, 0] }, 150); foe(268, { t: -20, hd: -14, aF: [70, 84], aB: [-30, 10], lF: [10, 4], lB: [38, 26] }, { pin: true }); text('LOCKED!', 250, 44, '#1f8f46', 15); }],
    ['ĐỠ HỤT: HỞ 0,32 GIÂY', () => { put('sale', { t: 10, hd: 8, aF: [4, 14], aB: [14, 26], ...N }, 80); put('kw', { t: 14, hd: 10, aF: [6, 14], aB: [14, 24], ...N }, 132, { a: 0.4 }); foe(270); }],
  ]],
  ['Ô 3: Tap Shot', 'Gõ như cũ. Gõ xong viên đạn treo lại, Sale đi chỗ khác. Bấm lần nữa: Kraft Work hiện sau lưng búng tay, giống Release.', [
    ['BẤM: ĐỨNG GÕ', () => { put('kw', { t: 4, aF: [60, 112], aB: [40, 96], ...N }, 70, { a: 1 }); put('sale', { t: 2, aF: [50, 116], aB: [6, 30], ...N }, 118); item('bullet', 176, 108, 1.7, { green: true }); foe(294); }],
    ['GÕ XONG: ĐI LẠI ĐƯỢC', () => { item('bullet', 176, 108, 1.7, { green: true }); put('sale', { t: 9, aF: [34, 60], aB: [-34, 4], lF: [-30, -48], lB: [30, 8] }, 78, { flip: true }); foe(294); }],
    ['BẤM LẦN NỮA: BÚNG TAY', () => { const q = put('kw', SNAP, 46, { y: 26 }); put('sale', CALM, 104); rays(q.near.x + 4, q.near.y - 6, 9, 20); line([[184, 108], [262, 108]], 9, '#4dff7a88'); line([[196, 108], [262, 108]], 4, '#ffffff'); rays(178, 108, 10, 22, '#ffd84a'); item('bullet', 262, 108, 1.7); foe(300, { t: -6 }); }],
  ]],
  ['Bấm ô 4: Loose Stones', 'Sale tự ném, bàn tay trơn, không vẽ ngón. Bấm lần nữa: ba viên khựng giữa trời, Kraft Work chỉ hiện sau lưng.', [
    ['LẤY ĐÀ', () => { const q = put('sale', { t: -10, hd: 4, aF: [-64, -36], aB: [40, 62], lF: [-16, -24], lB: [26, 4] }, 100); item('rubble', q.near.x - 6, q.near.y + 3, 0.45); foe(290); }],
    ['NÉM: BA VIÊN XOÈ RA', () => { put('sale', { t: 14, hd: -4, aF: [96, 100], aB: [-34, 10], lF: [-32, -42], lB: [38, 2] }, 84); for (const [id, x, y, r] of STONES) { const [sx, sy] = [150, 104]; line([[sx + (x - sx) * 0.35, sy + (y - sy) * 0.35], [sx + (x - sx) * 0.75, sy + (y - sy) * 0.75]], 3, '#ffffffaa'); item(id, x, y, 0.45, { turn: r }); } foe(294); }],
    ['BẤM LẦN NỮA: GHIM', () => { put('kw', CALM, 40, { y: 14 }); put('sale', { t: 2, aF: [20, 40], aB: [-10, 16], ...N }, 90); for (const [id, x, y, r] of STONES) item(id, x, y, 0.45, { turn: r, green: true }); foe(294); }],
  ]],
];
for (const [name, note, cells] of MOVES) {
  const f = document.createElement('figure');
  const v = document.createElement('canvas');
  const k = 2;
  v.width = CW * cells.length * k;
  v.height = CH * k;
  c = v.getContext('2d');
  pen = new Pen(c);
  c.scale(k, k);
  cells.forEach(([tag, draw], i) => {
    c.save();
    c.translate(i * CW, 0);
    c.beginPath(); c.rect(0, 0, CW - 3, CH); c.clip();
    c.fillStyle = '#b3a9c6'; c.fillRect(0, 0, CW, CH);
    c.fillStyle = '#8f86a3'; c.fillRect(0, FLOOR, CW, CH - FLOOR);
    draw();
    text(tag, CW / 2, 17, '#4a4163', 12);
    c.restore();
  });
  const t = document.createElement('figcaption');
  t.innerHTML = `<b>${name}</b><br><small>${note}</small>`;
  f.append(v, t);
  document.getElementById('g').append(f);
}
document.title = 'ready';
