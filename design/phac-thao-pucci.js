// Phác thảo tư thế ra chiêu của Pucci để người dùng duyệt (chưa phải mã trong trận). Bảng chữ: design/chi-tiet/pucci.md.
import { begin, rigOf, setSmooth } from '../src/figures/core.js';
import FILE from '../src/figures/stick/pucci.js';
import { Pen, poseOf } from './nhan-vat.js';

setSmooth(7);
const FIG = Object.fromEntries([...FILE.user, ...FILE.stand].map((f) => [f.id, f]));
const ITEM = Object.fromEntries(FILE.items.map((f) => [f.id, f.draw]));
const [CW, CH, FLOOR] = [330, 250, 226];
let c;
let pen;

// ---------- Dáng: góc như poseOf (0 chỉ xuống, 90 ra trước, 180 lên trời); aF, lF là tay chân phía gần ----------
const N = { lF: [-10, -6], lB: [14, 4] };
const LUNGE = { lF: [-38, -48], lB: [48, 2] };
const POSE = {
  idle: { t: 0, hd: 2, aF: [-14, 8], aB: [18, 30], ...N },
  calm: { t: -3, hd: 2, aF: [-34, 40], aB: [14, 22], ...N },
  point: { t: 8, hd: 0, aF: [-30, 36], aB: [80, 88], lF: [-26, -30], lB: [28, 2] },
};
const put = (id, pose, x, { y = 0, a = 1, flip = false, sx = 1, sy = 1, cut = null } = {}) => {
  const p = poseOf({ ...POSE.idle, ...pose }, 0, 0);
  const low = Math.max(p.footL.y, p.footR.y) + 9;
  c.save();
  c.globalAlpha = a;
  c.translate(x, FLOOR - y);
  c.scale((flip ? -1 : 1) * sx, sy);
  c.translate(0, -low);
  begin(pen, p.hip.x, 1, 1, null, 0, 0.8);
  if (cut) { c.beginPath(); c.rect(-200, p.hip.y + cut[0], 400, cut[1] - cut[0]); c.clip(); }
  FIG[id].draw(rigOf(p, FIG[id].rig));
  c.restore();
  const d = flip ? -1 : 1;
  const w = (q) => ({ x: x + q.x * d, y: FLOOR - y - low + q.y });
  return { near: w(p.handR), far: w(p.handL), elbow: w(p.elbowR), hip: w(p.hip), head: w(p.head) };
};
// đối thủ: người que xám, quay mặt về Pucci
const foe = (x, pose = {}, y = 0, col = '#77718a', flip = true) => {
  const p = poseOf({ t: 0, hd: 0, aF: [30, 100], aB: [44, 110], lF: [-16, -14], lB: [20, 6], ...pose }, 0, 0);
  const low = Math.max(p.footL.y, p.footR.y) + 5;
  c.save(); c.translate(x, FLOOR - y); c.scale(flip ? -1 : 1, 1); c.translate(0, -low);
  c.strokeStyle = c.fillStyle = col; c.lineCap = c.lineJoin = 'round';
  const ln = (w, ...q) => { c.lineWidth = w; c.beginPath(); q.forEach((k, i) => (i ? c.lineTo(k.x, k.y) : c.moveTo(k.x, k.y))); c.stroke(); };
  const s = { x: p.neck.x, y: p.neck.y + 8 };
  for (const k of 'LR') { ln(9, s, p['elbow' + k], p['hand' + k]); ln(11, p.hip, p['knee' + k], p['foot' + k]); }
  ln(19, s, p.hip);
  c.beginPath(); c.arc(p.head.x, p.head.y, 14, 0, 7); c.fill();
  c.restore();
  return { x: x + p.head.x * (flip ? -1 : 1), y: FLOOR - y - low + p.head.y };
};
const disc = (x, y, id = 'memoryDisc', k = 1, tilt = 1) => {
  begin(pen, 0, 1, 1, null, 0, 0.8);
  ITEM[id]((u, v) => ({ x: x + u * k * 1.35 * tilt, y: y - v * k * 1.35 }));
};
// đĩa lòi khỏi đầu người que: h là tâm đầu, r là bán kính đầu, at là chỗ nứt trên vòng đầu (độ), a là độ chếch của đĩa, d là phía lòi ra
const pop = (h, r, kind, out, { t = 0, burst = 0, k = 1, at = 22, a = 16, d = 1 } = {}) => {
  begin(pen, 0, 1, 1, null, 0, 0.8);
  const R = Math.PI / 180;
  const [x, y] = [h.x + d * Math.cos(at * R) * r, h.y - Math.sin(at * R) * r];
  const [co, si] = [Math.cos(a * R) * k, Math.sin(a * R) * k];
  const head = { x: -Math.cos((at - a) * R) * (r / k), y: -Math.sin((at - a) * R) * (r / k), r: r / k };
  ITEM.popDisc((u, v) => ({ x: x + d * (u * co - v * si), y: y - (u * si + v * co) }), kind, out, t, burst, head);
};
// Green Baby: r là nghiêng theo chiều kim đồng hồ (độ), mir là lật mặt; d là hướng mặt của Pucci
const baby = (x, y, { k = 1, a = 1, r = 0, mir = false, d = 1 } = {}) => {
  const [co, si] = [Math.cos((r * Math.PI) / 180), Math.sin((r * Math.PI) / 180)];
  c.save(); c.globalAlpha = a; begin(pen, 0, 1, 1, null, 0, 0.8);
  ITEM.greenBaby((u, v) => { const q = (mir ? -u : u) * k; const w = v * k; return { x: x + d * (q * co + w * si), y: y - (w * co - q * si) }; });
  c.restore();
};
// Pucci ôm Green Baby như trong ASBR: ngả người, cúi đầu, hai tay ôm em bé áp ngực, đầu em bé gác ngoài tay và ngước lên
const hold = (id, x, pose, flip = false) => {
  const d = flip ? -1 : 1;
  const q = put(id, pose, x, { flip });
  baby(q.elbow.x + d * 28, q.elbow.y - 19, { k: 1.12, r: 26, mir: true, d });
  const [e, h] = [q.elbow, q.near];
  const l = Math.hypot(h.x - e.x, h.y - e.y);
  const [ux, uy] = [(h.x - e.x) / l, (h.y - e.y) / l];
  c.save(); c.beginPath(); // vẽ lại cẳng tay gần đè lên thân em bé
  [[-9, -9], [l + 14, -9], [l + 14, 9], [-9, 9]].forEach(([u, v], i) => (i ? c.lineTo(e.x + ux * u - uy * v, e.y + uy * u + ux * v) : c.moveTo(e.x + ux * u - uy * v, e.y + uy * u + ux * v)));
  c.clip(); put(id, pose, x, { flip }); c.restore();
  return q;
};
const line = (pts, w, col, dash = []) => { c.save(); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.setLineDash(dash); c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.restore(); };
const blob = (pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
const text = (s, x, y, col = '#3d3560', size = 13) => { c.fillStyle = col; c.font = `bold ${size}px system-ui`; c.textAlign = 'center'; c.fillText(s, x, y); };
const arc = (x, y, r, a, b, w, col) => { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.arc(x, y, r, a, b); c.stroke(); };
const rock = (x, y, r, turn = 0) => {
  const q = [0, 0.9, 1.9, 2.8, 3.9, 5.1].map((t, i) => [x + Math.cos(t + turn) * r * (i % 2 ? 0.82 : 1.08), y + Math.sin(t + turn) * r * (i % 2 ? 1 : 0.8)]);
  blob(q, '#8b7562'); blob([q[3], q[4], q[5], [x, y]], '#b09a83');
};
const ghosts = (id, x, y, base, list) => { for (const [f, b] of list) put(id, { ...base, aF: f, aB: b }, x, { y, a: 0.28 }); };
const RUSH = [[[62, 74], [100, 108]], [[108, 112], [70, 62]], [[84, 92], [122, 116]]];
const goo = (x, col = '#dfe4f7') => { blob([[x - 34, FLOOR], [x - 24, FLOOR - 9], [x - 8, FLOOR - 6], [x + 6, FLOOR - 13], [x + 20, FLOOR - 5], [x + 36, FLOOR]], col); };
const gun = (x, y) => { blob([[x - 3, y - 4], [x + 21, y - 4], [x + 21, y + 1], [x + 5, y + 1], [x + 3, y + 10], [x - 3, y + 10]], '#23222b'); };

// ---------- Tạo dáng ----------
const DANG = [
  ['Pucci lúc đầu và Whitesnake', 'Theo Enrico_Pucci_Anime_Render.png và Whitesnake_ASBR_Render.png', () => {
    put('whitesnake', { t: 58, hd: 62, aF: [2, -4], aB: [-20, 40], lF: [-4, -8], lB: [34, -16] }, 78); disc(118, 199, 'standDisc', 1.3);
    put('pucci', { t: -8, hd: 10, aF: [-58, 42], aB: [30, 104], lF: [12, 10], lB: [-2, -16] }, 240);
  }],
  ['Pucci trăng non và C-MOON', 'Theo Pucci_Final_ASBR_Render.png và C-MOON_ASBR_Render.png', () => {
    put('cMoon', { t: -4, hd: 2, aF: [-82, 188], aB: [84, 172], lF: [-34, -10], lB: [40, -4] }, 112);
    put('pucciMoon', { t: -6, hd: 8, aF: [-44, 66], aB: [18, 10], lF: [-24, -16], lB: [24, 6] }, 215);
  }],
];

// ---------- Chiêu: ba khung ----------
// Động tác lấy từ video Stand Sound Profiles (anime), link ở design/ghi-chu/pucci.md
const LOW = { lF: [-52, -64], lB: [66, -8] };
const CRAB = { t: 32, hd: -18, lF: [-30, -62], lB: [64, -22] }; // C-MOON khom thấp, hai tay dang như càng cua
const HOLD = { t: -9, hd: 30, aF: [8, 108], aB: [8, 104], lF: [-8, -8], lB: [16, 0] };
const FOLD = { t: -2, hd: 4, aF: [14, 104], aB: [-4, 82], ...N };
const P4 = { t: -6, hd: 8, aF: [-44, 66], aB: [18, 10], lF: [-24, -16], lB: [24, 6] };
const FLY = { t: -40, hd: -10, aF: [70, 80], aB: [80, 90], lF: [50, 60], lB: [70, 60] };
const WS = [
  ['Disc Punch (thường)', 'Kéo nắm tay thật xa ra sau, rồi quăng cả thân tới đấm vào trán. Đĩa lòi ra.', [
    () => { put('pucci', POSE.calm, 60); foe(276); put('whitesnake', { t: -8, hd: 10, aF: [-96, -70], aB: [70, 96], lF: [-20, -40], lB: [44, 2] }, 150); },
    () => { put('pucci', POSE.calm, 60); { const h = foe(262, { t: -18, hd: -16 }); pop(h, 14, 'memoryDisc', 0.6, { burst: 0.8, at: 30, a: 24 }); } const q = put('whitesnake', { t: 36, hd: -18, aF: [100, 102], aB: [-70, -40], lF: [-54, -64], lB: [58, 0] }, 152); line([[q.near.x - 96, q.near.y - 20], [q.near.x - 40, q.near.y - 16]], 3, '#ffffffaa'); },
    () => { put('pucci', POSE.calm, 60); put('whitesnake', { t: 14, aF: [50, 20], aB: [-20, 20], lF: [-26, -34], lB: [34, 2] }, 158, { a: 0.55 }); { const h = foe(284, { t: -8 }); pop(h, 14, 'memoryDisc', 1, { t: 1, d: -1 }); } },
  ]],
  ['1: Uoshaa Rush', 'Whitesnake khom thật thấp, đầu chúi, nắm đấm toả ra phía trước. Pucci chỉ tay.', [
    () => { put('pucci', POSE.point, 60); put('whitesnake', { t: 20, hd: 0, aF: [-80, 60], aB: [-50, 90], ...LOW }, 146); foe(276); },
    () => { put('pucci', POSE.point, 60); const b = { t: 40, hd: -14, ...LOW }; ghosts('whitesnake', 168, 0, b, RUSH); put('whitesnake', { ...b, aF: [94, 98], aB: [-40, 70] }, 168); foe(288, { t: -16, hd: -10 }); text('UOSHAAA!', 200, 26, '#7a3f9e', 17); },
    () => { put('pucci', POSE.calm, 60); put('whitesnake', { t: 16, aF: [60, 80], aB: [0, 40], ...LOW }, 150, { a: 0.55 }); foe(292, FLY, 40); },
  ]],
  ['2 bấm: Disc Steal', 'Một tay giữ chặt đối thủ, tay kia nắm đĩa giật ra, rồi đưa cho Pucci.', [
    () => { put('pucci', POSE.calm, 60); { const h = foe(276, { t: -6, aF: [10, 40], aB: [20, 50] }); pop(h, 14, 'standDisc', 1, { t: 0.4, d: -1 }); } put('whitesnake', { t: 12, hd: -4, aF: [118, 128], aB: [84, 88], ...LUNGE }, 198); },
    () => { put('pucci', { t: 2, aF: [-20, 20], aB: [70, 104], ...N }, 60); foe(272, { t: -22, hd: -20, aF: [20, 50], aB: [30, 60] }); const q = put('whitesnake', { t: 0, hd: 4, aF: [-64, -112], aB: [86, 80], lF: [-34, -44], lB: [40, 6] }, 196); disc(q.near.x, q.near.y - 4, 'standDisc', 1.3); line([[262, 56], [214, 62]], 3, '#ffffffaa'); },
    () => { const q = put('pucci', { t: -4, hd: 6, aF: [-14, 8], aB: [52, 136], ...N }, 90); disc(q.far.x + 2, q.far.y - 6, 'standDisc', 1.4); put('whitesnake', { t: 4, aF: [10, 30], aB: [40, 60] }, 180, { a: 0.4 }); foe(280, { t: 34, hd: 20, aF: [4, 8], aB: [10, 12] }); },
  ]],
  ['2 giữ: Disc Throw', 'Pucci tự vung tay ném ngang, Whitesnake không ra.', [
    () => { const q = put('pucci', { t: -10, hd: 6, aF: [-60, -100], aB: [40, 70], lF: [-14, -20], lB: [24, 4] }, 120); disc(q.near.x, q.near.y - 4, 'standDisc', 1.3); },
    () => { put('pucci', { t: 14, hd: -4, aF: [86, 92], aB: [-30, 20], lF: [-32, -40], lB: [38, 2] }, 110); disc(262, 90, 'standDisc', 1.3, 0.7); line([[196, 96], [236, 91]], 3, '#ffffffbb'); },
    () => { put('pucci', { t: 2, aF: [40, 50], aB: [4, 24], ...N }, 110); disc(300, 218, 'standDisc', 1.2); },
  ]],
  ['3 bấm: Melting Illusion', 'Dang một tay, lộ sơ hở để dụ. Trúng đòn thì hình chảy ra thành chất nhầy trắng xanh, Pucci thật hiện ra sau lưng.', [
    () => { put('pucci', { t: -8, hd: 6, aF: [-52, -30], aB: [58, 74], ...N }, 110); foe(264, { t: -8, aF: [-50, 60] }); },
    () => { put('pucci', { t: 6, hd: 24, aF: [-30, -8], aB: [40, 20], ...N }, 90, { a: 0.55, sx: 1.15, sy: 0.72 }); goo(90); for (const [x, y] of [[70, 128], [88, 112], [108, 132]]) { line([[x, y], [x + 2, 190]], 8, '#a9b2dc'); line([[x - 1, y], [x + 1, 184]], 5, '#eef1ff'); } foe(174, { t: 16, aF: [84, 90], ...LUNGE }); put('whitesnake', { t: 0, aF: [20, 90], aB: [40, 100] }, 306, { flip: true, a: 0.5 }); put('pucci', POSE.calm, 270, { flip: true }); },
    () => { goo(90); foe(176, { t: 10, hd: 18, aF: [30, 120], aB: [20, 100] }); for (const [x, y, h] of [[166, 92, 20], [186, 116, 24], [172, 146, 22], [184, 176, 18]]) { line([[x, y], [x + 1, y + h]], 9, '#a9b2dc'); line([[x - 1, y], [x, y + h - 4]], 6, '#eef1ff'); } put('pucci', POSE.calm, 270, { flip: true }); },
  ]],
  ['3 giữ: Fourteen Words', 'Theo ASBR: Pucci quay lưng về phía đối thủ, cúi đầu ôm Green Baby, đọc từng từ. Đủ 14 từ thì em bé nhập vào một cánh tay (tự chế), C-MOON hiện ra. Thả nút sớm là dừng.', [
    () => { put('pucci', { t: 2, hd: 22, aF: [10, 40], aB: [34, 60], ...N }, 150, { flip: true }); foe(276); },
    () => { hold('pucci', 160, HOLD, true); foe(276); text('Spiral staircase', 130, 24); text('1/14', 130, 42, '#6b6388', 12); },
    () => { const q = put('pucci', { t: -6, hd: 18, aF: [58, 92], aB: [-24, -40], lF: [-20, -26], lB: [32, 4] }, 170, { flip: true }); const [e, h] = [q.elbow, q.near]; for (const [k, g, col] of [[0, 6, '#557f41'], [1.6, 4, '#a9d07f'], [3.2, 5, '#7fb05c']]) line([0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1].map((t) => [e.x + (h.x - e.x) * t, e.y + (h.y - e.y) * t + Math.sin(t * 9 + k) * 7]), g, col); baby(h.x - 4, h.y + 6, { k: 1.1, a: 0.92, r: 14, mir: true, d: -1 }); for (const r of [34, 46]) arc(h.x - 6, h.y - 4, r, 2.2, 4.1, 3, '#7fb05c'); text('Secret emperor', 150, 34, '#2f7d3a'); text('14/14', 150, 52, '#6b6388', 12); },
    () => { put('cMoon', { t: -4, aF: [-82, 188], aB: [84, 172], lF: [-34, -10], lB: [40, -4] }, 104); put('pucciMoon', { t: -4, hd: 4, aF: [34, 120], aB: [10, 14], ...N }, 200); text('C-MOON!', 170, 24, '#2f7d3a', 18); },
  ], ['QUAY LƯNG', 'ÔM VÀ ĐỌC', 'NHẬP VÀO TAY', 'TIẾN HOÁ']],
  ['4 bấm: Heart Pierce', 'Whitesnake đâm tay xuyên qua người, bàn tay ló ra phía bên kia, giữ một nhịp rồi rút, đối thủ gục xuống.', [
    () => { put('pucci', { t: 8, aF: [-20, 30], aB: [30, 70], lF: [-24, -28], lB: [30, 2] }, 84); put('whitesnake', { t: -8, hd: 6, aF: [-88, -76], aB: [66, 90], lF: [-24, -40], lB: [42, 4] }, 146); foe(276, {}, 0, '#77718a', false); },
    () => { put('pucci', { t: 14, aF: [-20, 30], aB: [40, 80], lF: [-32, -40], lB: [40, 2] }, 112); const w = { t: 14, hd: -6, aF: [88, 90], aB: [-60, 10], lF: [-46, -56], lB: [52, 2] }; const q = put('whitesnake', w, 172); const x = q.elbow.x + 3; const y = q.near.y;
      foe(x - 5, { t: 6, hd: 40, aF: [2, 6], aB: [8, 14], lF: [-6, -20], lB: [20, 4] }, 6, '#77718a', false);
      line([[x + 10, y - 11], [x + 22, y - 24]], 4, '#a91f33'); line([[x + 10, y + 12], [x + 24, y + 24]], 4, '#a91f33');
      c.save(); c.beginPath(); c.rect(x + 9, y - 16, 60, 32); c.clip(); put('whitesnake', w, 172); c.restore(); // thân che khúc giữa cẳng tay, bàn tay sẵn có ló ra phía bên kia
    },
    () => { put('pucci', POSE.calm, 96); put('whitesnake', { t: -4, aF: [-30, 40], aB: [30, 60], lF: [-22, -28], lB: [30, 2] }, 150, { a: 0.6 }); foe(256, { t: 30, hd: 20, aF: [20, 90], lF: [10, -60], lB: [30, -50] }, 0, '#77718a', false); },
  ]],
  ['4 giữ: Pistol', 'Whitesnake cầm súng bằng hai tay, chân dạng, giật sau mỗi phát.', [
    () => { put('pucci', { ...POSE.calm, t: -5 }, 70); const q = put('whitesnake', { t: 0, aF: [16, 70], aB: [4, 78], lF: [-22, -28], lB: [30, 2] }, 160); gun(q.near.x + 5, q.near.y - 4); },
    () => { put('pucci', { ...POSE.calm, t: -5 }, 70); const q = put('whitesnake', { t: 8, hd: -2, aF: [92, 92], aB: [74, 100], lF: [-28, -36], lB: [36, 2] }, 156); const [x, y] = [q.near.x + 5, q.near.y - 3]; gun(x, y); blob([[x + 22, y - 2], [x + 40, y - 12], [x + 36, y - 2], [x + 50, y - 1], [x + 36, y + 3], [x + 40, y + 11]], '#ffd24a'); line([[x + 58, y - 1], [x + 90, y - 1]], 3, '#fff'); },
    () => { put('pucci', { ...POSE.calm, t: -5 }, 70); const q = put('whitesnake', { t: -6, hd: 0, aF: [104, 126], aB: [88, 134], lF: [-28, -36], lB: [36, 2] }, 152); gun(q.near.x + 5, q.near.y - 4); },
  ]],
];
const CM = [
  ['Inversion Punch (thường)', 'C-MOON khom thấp, hai tay dang ra, rồi vọt tới đấm thẳng. Chỗ trúng lật từ trong ra ngoài.', [
    () => { put('pucciMoon', POSE.calm, 60); put('cMoon', { ...CRAB, aF: [-70, 30], aB: [80, 20] }, 150); foe(276); },
    () => { put('pucciMoon', POSE.calm, 60); foe(282, { t: -14, hd: -10 }); put('cMoon', { t: 28, hd: -14, aF: [86, 90], aB: [-60, 20], lF: [-50, -58], lB: [54, 0] }, 178); arc(276, 112, 13, 0.5, 5.6, 4, '#b3283d'); arc(276, 112, 6, 2, 7, 3, '#ff9a9a'); },
    () => { put('pucciMoon', POSE.calm, 60); put('cMoon', { t: 14, aF: [30, 30], aB: [40, 60], lF: [-24, -34], lB: [34, 0] }, 156, { a: 0.55 }); foe(284, { hd: 10, aF: [20, 90] }); arc(280, 112, 12, 0.5, 5.6, 4, '#b3283d'); line([[284, 126], [288, 150]], 3, '#a91f33'); },
  ]],
  ['Inversion Punch xuống đất', 'Đấm một cú, 3 giây sau đất lật lên nhốt ai đang đứng đó 2 giây.', [
    () => { put('pucciMoon', POSE.point, 64); put('cMoon', { t: 44, hd: -20, aF: [18, 10], aB: [-60, 40], lF: [-20, -60], lB: [66, -24] }, 150); arc(188, FLOOR, 18, Math.PI, 0, 4, '#5f9e3f'); },
    () => { put('pucciMoon', POSE.calm, 64); foe(220); line([[180, FLOOR - 1], [200, FLOOR - 5], [218, FLOOR], [240, FLOOR - 5], [262, FLOOR - 1]], 3, '#5b4a3c'); text('3 giây', 220, 40); },
    () => { put('pucciMoon', POSE.calm, 64); foe(220, { aF: [140, 160], aB: [150, 170] }); blob([[166, FLOOR], [176, 150], [192, 118], [204, 168], [220, 142], [236, 172], [250, 116], [264, 152], [274, FLOOR]], '#8b7562'); blob([[176, 150], [192, 118], [198, 150], [186, FLOOR], [166, FLOOR]], '#b09a83'); },
  ]],
  ['1: Ushaa Rush', 'Pucci đứng, một tay chỉ. C-MOON chúi người đấm liên hoàn.', [
    () => { put('pucciMoon', POSE.point, 60); put('cMoon', { ...CRAB, aF: [-90, 40], aB: [-60, 80] }, 150); foe(276); },
    () => { put('pucciMoon', POSE.point, 60); const b = { t: 38, hd: -16, ...LOW }; ghosts('cMoon', 168, 0, b, RUSH); put('cMoon', { ...b, aF: [94, 98], aB: [-40, 70] }, 168); foe(288, { t: -16, hd: -10 }); text('USHAAA!', 200, 26, '#2f7d3a', 17); },
    () => { put('pucciMoon', POSE.calm, 60); put('cMoon', { t: 16, aF: [50, 70], aB: [10, 40], ...LOW }, 150, { a: 0.55 }); foe(292, FLY, 40); },
  ]],
  ['2: Zero Gravity', 'Pucci và C-MOON đứng đúng dáng tạo dáng, chờ. Bị đánh thì đối thủ trôi lên trời.', [
    () => { put('cMoon', { t: -4, hd: 2, aF: [-82, 188], aB: [84, 172], lF: [-34, -10], lB: [40, -4] }, 84); put('pucciMoon', P4, 170); foe(286, { t: -8, aF: [-50, 60] }); },
    () => { put('cMoon', { t: -8, aF: [-110, 184], aB: [112, 176], lF: [-34, -10], lB: [40, -4] }, 78); put('pucciMoon', P4, 150); foe(246, { t: 14, aF: [84, 90], ...LUNGE }, 14); arc(200, 110, 22, 2.2, 7.2, 4, '#5fbf4a'); },
    () => { put('pucciMoon', P4, 110); foe(240, { t: -30, hd: -20, aF: [110, 130], aB: [130, 150], lF: [20, -20], lB: [50, 10] }, 62); for (const x of [216, 240, 264]) line([[x, 222], [x, 186]], 3, '#5fbf4a', [6, 6]); },
  ]],
  ['3: Self Inversion', 'Cả thân trên lõm hết vào trong, chỉ còn thân dưới, đòn đánh trượt qua. Xong thì bật trở lại.', [
    () => { put('pucciMoon', { t: -18, hd: -20, aF: [60, 80], aB: [70, 90], ...N }, 160); foe(264, { t: 14, aF: [84, 90], ...LUNGE }); put('cMoon', { t: 10, aF: [80, 84], aB: [-10, 30] }, 78, { a: 0.8 }); },
    () => { const pose = { t: 0, hd: 0, aF: [-90, -160], aB: [90, 160], lF: [-24, -30], lB: [28, 2] }; const q = put('pucciMoon', pose, 150, { cut: [-7, 120] }); const [x, y] = [q.hip.x, q.hip.y - 7]; blob([[x - 13, y + 2], [x - 16, y - 8], [x - 8, y - 14], [x - 1, y - 9], [x + 6, y - 16], [x + 14, y - 8], [x + 13, y + 2]], '#2b3033'); blob([[x - 7, y + 1], [x - 5, y - 7], [x + 4, y - 9], [x + 8, y + 1]], '#7e482d'); arc(x, y - 3, 5, 0.6, 5.6, 2.5, '#efece8'); arc(x, y - 26, 13, 1.2, 6.4, 3, '#5fbf4a'); arc(x, y - 44, 20, 1.6, 6, 2.5, '#5fbf4a99'); foe(238, { t: 18, aF: [88, 92], ...LUNGE }); },
    () => { put('pucciMoon', { t: 12, aF: [-40, 20], aB: [40, 90], lF: [-36, -60], lB: [42, 10] }, 78, { a: 0.4 }); put('pucciMoon', { t: 12, aF: [-40, 20], aB: [40, 90], lF: [-36, -60], lB: [42, 10] }, 120); foe(270, { t: 6 }); },
  ]],
  ['4: Rock Launch', 'C-MOON giáng hai nắm đấm xuống đất, 4 mảnh bật lên rồi bay thẳng cùng lúc.', [
    () => { put('pucciMoon', { t: -4, aF: [-30, 40], aB: [110, 140], lF: [-16, -30], lB: [30, 4] }, 60); put('cMoon', { t: -12, hd: -10, aF: [170, 190], aB: [150, 178], lF: [-20, -34], lB: [30, 4] }, 146); },
    () => { put('pucciMoon', { t: 12, aF: [-30, 20], aB: [40, 50], lF: [-20, -50], lB: [54, 0] }, 60); put('cMoon', { t: 56, hd: -30, aF: [26, 8], aB: [36, 16], lF: [-14, -60], lB: [66, -20] }, 146); for (const [x, y, r] of [[222, 186, 14], [246, 162, 11], [270, 190, 15], [246, 208, 9]]) rock(x, y, r, x); line([[176, FLOOR - 1], [206, FLOOR - 7], [240, FLOOR], [276, FLOOR - 6], [300, FLOOR]], 4, '#5b4a3c'); },
    () => { put('pucciMoon', { t: 12, aF: [-30, 20], aB: [84, 92], lF: [-28, -36], lB: [36, 2] }, 60); put('cMoon', { t: 24, hd: -10, aF: [60, 80], aB: [70, 90], lF: [-20, -40], lB: [40, 0] }, 140, { a: 0.6 }); for (const [x, y, r] of [[234, 128, 13], [264, 104, 11], [298, 134, 15], [268, 160, 9]]) { rock(x, y, r, x); line([[x - r - 5, y], [x - r - 20, y]], 3, '#ffffffaa'); } },
  ]],
  ['Lái Stand từ xa', 'Pucci đứng yên khoanh tay. Stand đi xa trong vòng tròn, C-MOON bám được tường.', [
    () => { put('pucciMoon', FOLD, 90); put('cMoon', { ...POSE.idle, t: 10 }, 160, { a: 0.7 }); },
    () => { put('pucciMoon', FOLD, 60); arc(60, 140, 238, -0.9, 0.38, 3, '#5fbf4a'); put('cMoon', { t: 20, hd: -10, aF: [84, 90], aB: [-30, 50], lF: [-36, -48], lB: [40, 0] }, 210); },
    () => { put('pucciMoon', FOLD, 60); c.fillStyle = '#9d94b3'; c.fillRect(306, 0, 24, FLOOR); c.save(); c.translate(306, 110); c.rotate(-Math.PI / 2); c.translate(0, -FLOOR); put('cMoon', { t: 20, hd: -10, aF: [40, 30], aB: [60, 40], lF: [-32, -44], lB: [44, 0] }, 0); c.restore(); },
  ]],
];

const frame = (box, name, note, cells, tags = ['LẤY ĐÀ', 'RA ĐÒN', 'THU VỀ']) => {
  const f = document.createElement('figure');
  const v = document.createElement('canvas');
  const k = 2;
  v.width = CW * cells.length * k; v.height = CH * k;
  c = v.getContext('2d');
  pen = new Pen(c);
  c.scale(k, k);
  cells.forEach((draw, i) => {
    c.save();
    c.translate(i * CW, 0);
    c.beginPath(); c.rect(0, 0, CW - 3, CH); c.clip();
    c.fillStyle = '#b3a9c6'; c.fillRect(0, 0, CW, CH);
    c.fillStyle = '#8f86a3'; c.fillRect(0, FLOOR, CW, CH - FLOOR);
    draw();
    if (cells.length > 1) { text(tags[i], 6 + tags[i].length * 4, 16, '#4a4163', 11); };
    c.restore();
  });
  const t = document.createElement('figcaption');
  t.innerHTML = `<b>${name}</b><br><small>${note}</small>`;
  f.append(v, t);
  document.getElementById(box).append(f);
};
const big = (kind, out, o) => () => { c.save(); c.beginPath(); c.fillStyle = '#77718a'; c.arc(110, 128, 62, 0, 7); c.fill(); c.fillRect(82, 180, 52, 80); pop({ x: 110, y: 128 }, 62, kind, out, { k: 4, ...o }); c.restore(); };
frame('e', 'Đĩa Stand', 'Khe sáng tím nứt ở thái dương, đĩa bật ra kèm tia sáng, nửa còn nằm trong đầu, chất nhầy trắng bạc kéo sợi. 4 giây không rút thì trượt vào lại.', [big('standDisc', 0.25, { burst: 1 }), big('standDisc', 0.7, { burst: 0.5, t: 0.2 }), big('standDisc', 1, { t: 0.5 }), big('standDisc', 1.6, { t: 1 })], ['NỨT KHE', 'BẬT RA', 'LÒI MỘT NỬA (4 GIÂY)', 'BỊ RÚT']);
frame('e', 'Đĩa ký ức', 'Cùng một cách, hình trên đĩa là đoạn ký ức.', [big('memoryDisc', 0.25, { burst: 1 }), big('memoryDisc', 0.7, { burst: 0.5, t: 0.2 }), big('memoryDisc', 1, { t: 0.5 }), big('memoryDisc', 1.6, { t: 1 })], ['NỨT KHE', 'BẬT RA', 'LÒI MỘT NỬA (4 GIÂY)', 'BỊ RÚT']);
frame('g', 'Green Baby', 'Cỡ lớn, và cỡ thật trong trận. Theo Green_Baby_Render_1.png, Green_Baby_Render_3.png và cận cảnh ASBR.', [() => { baby(150, 128, { k: 5 }); baby(286, 196, { k: 1.12 }); }]);
frame('g', 'Lúc Pucci ôm', 'Phóng to động tác ôm khi đọc 14 từ.', [() => { c.save(); c.translate(-250, -76); c.scale(2.5, 2.5); hold('pucci', 170, HOLD, true); c.restore(); }]);
for (const [n, t, d] of DANG) frame('d', n, t, [d]);
for (const m of WS) frame('w', ...m);
for (const m of CM) frame('c', ...m);
document.title = 'ready';
