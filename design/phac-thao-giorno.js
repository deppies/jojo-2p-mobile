// Phác thảo chiêu mới của Giorno để người dùng duyệt (chưa phải mã trong trận). Luật từng chiêu: design/chi-tiet/giorno.md.
import { begin, rigOf, setSmooth } from '../src/figures/core.js';
import FILE from '../src/figures/stick/giorno.js';
import { F, flat, nP } from '../src/figures/stick/common.js';
import * as ART from '../src/figures/stick/giornolife.js';
import { Pen, poseOf } from './nhan-vat.js';

setSmooth(7);
const FIG = { gio: FILE.user, ge: FILE.stand };
const [CW, CH, FLOOR] = [330, 260, 236];
const N = { lF: [-10, -6], lB: [14, 4] };
const CALM = { t: -2, hd: 2, aF: [-14, 12], aB: [14, 22], ...N };
const BRICK = flat('#a5553a');
let c;
let pen;

// Góc như poseOf: 0 chỉ xuống, 90 ra trước, 180 lên trời; aF, lF là tay chân phía gần. y: cao hơn đất bao nhiêu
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
// Đối thủ (người que), quay mặt về Giorno
const foe = (x, pose = {}, { y = 0, turn = 0 } = {}) => {
  const p = poseOf({ aF: [30, 100], aB: [44, 110], lF: [-16, -14], lB: [20, 6], ...pose }, 0, 0);
  const low = Math.max(p.footL.y, p.footR.y) + 5;
  const col = '#5f596f';
  c.save();
  c.translate(x, FLOOR - y - low);
  c.rotate(turn);
  c.scale(-1, 1);
  c.lineCap = c.lineJoin = 'round';
  const ln = (w, ...q) => { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); q.forEach((k, i) => (i ? c.lineTo(k.x, k.y) : c.moveTo(k.x, k.y))); c.stroke(); };
  const s = { x: p.neck.x, y: p.neck.y + 8 };
  for (const k of 'LR') { ln(9, s, p['elbow' + k], p['hand' + k]); ln(11, p.hip, p['knee' + k], p['foot' + k]); }
  ln(19, s, p.hip);
  c.fillStyle = col;
  c.beginPath(); c.arc(p.head.x, p.head.y, 14, 0, 7); c.fill();
  c.restore();
};
const at = (x, y, k, turn = 0, flip = 1) => {
  const [co, si] = [Math.cos(turn), Math.sin(turn)];
  begin(pen, 0, 1, 1, null, 0, 0.8);
  return (u, v) => ({ x: x + (u * flip * co - v * si) * k, y: y - (u * flip * si + v * co) * k });
};
const line = (pts, w, col, dash = []) => { c.save(); c.lineWidth = w; c.strokeStyle = col; c.lineCap = c.lineJoin = 'round'; c.setLineDash(dash); c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.restore(); };
const arrow = (x0, y0, x1, y1, col = '#ffffff') => { const a = Math.atan2(y1 - y0, x1 - x0); line([[x0, y0], [x1, y1]], 4, col); for (const s of [2.5, -2.5]) line([[x1, y1], [x1 + Math.cos(a + s) * 12, y1 + Math.sin(a + s) * 12]], 4, col); };
const rays = (x, y, r0, r1, col = '#fff', n = 8) => { for (let i = 0; i < n; i++) { const a = (i * Math.PI * 2) / n + 0.3; line([[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a) * r1, y + Math.sin(a) * r1]], 3, col); } };

// ---------- Hình mới (src/figures/stick/giornolife.js) ----------
const piranha = (m, open = 0.7, time = 0.1) => ART.piranha(pen, m, time, { open });
const snake = (m, o = {}, time = 0.35) => ART.snake(pen, m, time, o);
const brick = (m) => { nP(m, '-10,-5! 10,-5! 10,5! -10,5!', BRICK); F(m, '-10,-5! 10,-5! 10,-1.6! -10,-1.6!', '#74351f'); };
const tallTree = (x, grow = 1, time = 0.6) => ART.tree(pen, at(x, FLOOR, 1), time, { grow });

// ---------- Ba chiêu ----------
const HURT = { t: -20, hd: -14, aF: [70, 84], aB: [-30, 10], lF: [10, 4], lB: [38, 26] };
// Cận cảnh, chạy liên tục trên trang
const CLOSE = [
  ['RẮN: BÒ, THÈ LƯỠI', (s) => snake(at(182, 190, 3.6), {}, s)],
  ['RẮN: CHỒM LÊN CẮN', (s) => snake(at(180, 222, 3.7), { rear: 1, bite: 0.5 + 0.5 * Math.sin(s * 5) }, s)],
  ['CÁ: QUẪY, TÁP', (s) => piranha(at(178, 134, 5.6), 0.5 + 0.5 * Math.sin(s * 7), s)],
  ['CÂY: MỌC LÊN', (s) => ART.tree(pen, at(165, 238, 0.62), s, { grow: Math.min(1, (s % 6) / 1.1) })],
];
const MOVES = [
  ['Cận cảnh ba sinh vật', 'Mở trang này thì chúng cử động.', 1, CLOSE],
  ['Giữ ô 1: Piranha Toss', 'Gold Experience chạm vào cài áo trong tay Giorno thành cá piranha, Giorno vung tay ném. Bay thẳng theo joystick. Trúng thì bám gặm 5 giây, tổng 25 máu, không gỡ được. Trượt thì giãy dưới đất, ai chạm vào bị cắn.', 1, [
    ['LẤY ĐÀ: BIẾN CÀI ÁO THÀNH CÁ', () => { put('ge', { t: 10, hd: 4, aF: [30, 60], aB: [96, 128], ...N }, 46); const q = put('gio', { t: -10, hd: 6, aF: [-150, -172], aB: [48, 70], lF: [-20, -30], lB: [30, 4] }, 158); rays(q.near.x, q.near.y - 6, 21, 32, '#ffd84a'); piranha(at(q.near.x, q.near.y - 6, 1.1, 0.3)); foe(296); }],
    ['NÉM', () => { const q = put('gio', { t: 20, hd: -8, aF: [92, 96], aB: [-46, -10], lF: [-34, -48], lB: [42, 2] }, 92); line([[q.near.x + 10, q.near.y - 4], [212, q.near.y - 4]], 7, '#ffd84a88'); piranha(at(234, q.near.y - 4, 1.25)); foe(300, { t: -5 }); }],
    ['BÁM VÀO NGƯỜI, GẶM', () => { put('gio', CALM, 70); foe(228, { t: 12, hd: 14, aF: [20, 110], aB: [30, 120], lF: [-20, -20], lB: [26, 4] }); const m = at(206, 124, 1.25, 0.15); piranha(m, 0.5); rays(222, 124, 20, 31, '#ff6b5e', 7); }],
    ['TRƯỢT: GIÃY DƯỚI ĐẤT', () => { put('gio', CALM, 60); piranha(at(196, FLOOR - 17, 1.25, 0.5)); line([[168, FLOOR - 6], [160, FLOOR - 14]], 3, '#fff'); line([[222, FLOOR - 6], [232, FLOOR - 13]], 3, '#fff'); foe(284); }],
  ]],
  ['Giữ ô 2: Tree of Life', 'Hai tay Gold Experience cùng nện xuống dưới chân Giorno (Root Surge chỉ chạm một tay). Cây cao gấp đôi người trồi lên, hất Giorno lên trời và hất văng kẻ đứng sát, 20 máu. Cây đứng 10 giây, người đi xuyên qua được, vật bay thì bị dội lại.', 0.5, [
    ['LẤY ĐÀ', () => { put('ge', { t: 50, hd: -14, aF: [16, 4], aB: [26, 14], lF: [20, -70], lB: [58, -30] }, 226); put('gio', { t: 16, hd: 6, aF: [-50, -20], aB: [70, 110], lF: [54, -52], lB: [70, -36] }, 330); rays(300, FLOOR - 4, 16, 40, '#ffe88a', 10); foe(450); }],
    ['CÂY TRỒI LÊN', () => { put('gio', { t: 14, hd: 8, aF: [-62, -14], aB: [-34, -2], lF: [46, -30], lB: [84, -14] }, 296, { y: 236 }); tallTree(290, 0.8); arrow(204, 90, 204, 10); foe(470, { ...HURT, t: -34 }, { y: 90, turn: 0.5 }); rays(356, FLOOR - 60, 18, 40, '#fff'); arrow(398, 130, 426, 84); }],
    ['ĐỨNG LẠI LÀM VẬT CẢN', () => { put('gio', CALM, 130); tallTree(310); line([[420, 126], [356, 126]], 5, '#ffffff66', [10, 8]); rays(336, 126, 12, 28, '#ffd84a'); arrow(346, 108, 432, 92, '#ffd84a'); foe(550, { aF: [88, 92] }); }],
  ]],
  ['Giữ ô 3: Cold Blood', 'Gold Experience quỳ một gối, úp viên gạch xuống đất, Giorno phẩy tay về trước. Gạch thành rắn, tự bò tới đối thủ, chậm hơn người chạy. Cắn 15 máu, 2 giây sau cắn lại, sống 10 giây.', 1, [
    ['LẤY ĐÀ: GẠCH THÀNH RẮN', () => { put('gio', { t: -4, hd: 4, aF: [60, 74], aB: [-20, 14], ...N }, 52); put('ge', { t: 40, hd: -8, aF: [34, 24], aB: [-34, 20], lF: [-6, -84], lB: [82, -4] }, 128); brick(at(176, FLOOR - 7, 1.3)); snake(at(212, FLOOR, 0.62)); rays(178, FLOOR - 10, 20, 32, '#ffe88a', 7); foe(300); }],
    ['TỰ BÒ TỚI', () => { put('gio', { t: 8, hd: 0, aF: [-34, 10], aB: [34, 70], lF: [-30, -48], lB: [32, 6] }, 60); snake(at(188, FLOOR, 1.35)); arrow(150, FLOOR - 40, 226, FLOOR - 40); foe(296, { t: -8 }); }],
    ['CẮN CHÂN', () => { put('gio', CALM, 56); foe(238, { t: 14, hd: 10, aF: [10, 40], aB: [40, 70], lF: [-14, -10], lB: [26, 8] }); snake(at(180, FLOOR, 1.35), { bite: 1 }); rays(214, FLOOR - 14, 14, 25, '#ff6b5e', 7); }],
    ['NHẢY THẤP: CHỒM LÊN CẮN', () => { put('gio', CALM, 50); foe(228, { t: 10, aF: [60, 120], aB: [80, 130], lF: [30, -40], lB: [60, -20] }, { y: 48 }); snake(at(182, FLOOR, 1.3), { rear: 1, bite: 1 }); rays(208, FLOOR - 52, 14, 25, '#ff6b5e', 7); }],
  ]],
];
for (const [name, note, zoom, cells] of MOVES) {
  const f = document.createElement('figure');
  const v = document.createElement('canvas');
  const k = 2;
  v.width = CW * cells.length * k;
  v.height = CH * k;
  const paint = (s) => {
    c = v.getContext('2d');
    pen = new Pen(c);
    c.setTransform(k, 0, 0, k, 0, 0);
    cells.forEach(([tag, draw], i) => {
      c.save();
      c.translate(i * CW, 0);
      c.beginPath(); c.rect(0, 0, CW - 3, CH); c.clip();
      c.fillStyle = '#b3a9c6'; c.fillRect(0, 0, CW, CH);
      if (cells !== CLOSE) { c.fillStyle = '#8f86a3'; c.fillRect(0, FLOOR, CW, CH - FLOOR); }
      c.save();
      c.translate(0, FLOOR * (1 - zoom));
      c.scale(zoom, zoom);
      draw(s);
      c.restore();
      c.fillStyle = '#4a4163'; c.font = 'bold 12px system-ui'; c.textAlign = 'center'; c.fillText(tag, CW / 2, 17);
      c.restore();
    });
  };
  paint(2.35);
  if (cells === CLOSE && !location.search.includes('dung')) { const loop = (ms) => { paint(ms / 1000); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
  const t = document.createElement('figcaption');
  t.innerHTML = `<b>${name}</b><br><small>${note}</small>`;
  f.append(v, t);
  document.getElementById('g').append(f);
}
document.title = 'ready';
