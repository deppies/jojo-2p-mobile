// Trang xem phong cách Stick Nodes: ?who=<id người hoặc Stand>&scale=2. Tự tìm mọi file trong src/figures/stick/.
import { begin, rigOf, setSmooth } from '../src/figures/core.js';
import { Pen, poseOf } from './nhan-vat.js';

const FILES = import.meta.glob('../src/figures/stick/*.js', { eager: true });
setSmooth(7);
const POSE = {
  idle: { t: 0, hd: 2, aF: [-16, 10], aB: [20, 34], lF: [-13, -9], lB: [15, 5] },
  guard: { t: 6, aF: [24, 118], aB: [58, 130], lF: [-28, -34], lB: [36, 4] },
  punch: { t: 20, hd: -8, aF: [84, 88], aB: [-38, 60], lF: [-40, -50], lB: [50, 4] },
};
const WHO = {};
const USER = {}; // Stand vẽ kèm người dùng
for (const { default: f } of Object.values(FILES)) {
  const users = [f?.user || []].flat(); // một người, hoặc nhiều bản của cùng một người (Pucci)
  for (const u of users) WHO[u.id] = u;
  const stands = [f?.stand || []].flat(); // một Stand, hoặc mảng nhiều Stand (Pucci)
  for (const st of stands) WHO[st.id] = st;
  stands.forEach((st, i) => { if (users.length) USER[st.id] = users[Math.min(i, users.length - 1)].id; });
}
const qs = new URLSearchParams(location.search);
const draw = (pen, who, p) => {
  const { draw: fn, rig } = WHO[who];
  begin(pen, p.hip.x, 1, 1, null, 0, 0.8);
  fn(rigOf(p, rig));
};
const k = +(qs.get('scale') || 2);
const who = qs.get('who') || 'jotaro';
const cv = document.getElementById('cv');
const W = 800;
const HT = 530;
cv.width = W * k; cv.height = HT * k;
const c = cv.getContext('2d');
c.scale(k, k);
c.fillStyle = '#8c8794'; c.fillRect(0, 0, W, 320);
c.fillStyle = '#6f6a78'; c.fillRect(0, 294, W, 26);
c.fillStyle = '#221d45'; c.fillRect(0, 320, W, 210);
c.fillStyle = '#6d5a4c'; c.fillRect(0, 508, W, 22);
const pen = new Pen(c);
Object.values(POSE).forEach((p, i) => {
  const low = i === 2 ? 9 : 0;
  c.save(); c.scale(1.5, 1.5); draw(pen, who, poseOf(p, (130 + i * 260) / 1.5, 130 + low)); c.restore();
  if (USER[who]) draw(pen, USER[who], poseOf(POSE.idle, 90 + i * 260, 435)); // Stand đứng trước mặt người dùng
  draw(pen, who, poseOf(p, (USER[who] ? 150 : 130) + i * 260, 435 + low));
});
document.title = 'ready';
