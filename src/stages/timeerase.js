// Cảnh kết của Chariot Requiem trên COLOSSEUM (người dùng chốt): màn hình xoẹt giật như lúc King Crimson xoá thời gian
// trong anime (timeskip.js), nhảy cóc một cái là Diavolo đã đứng cạnh Requiem; King Crimson đập vỡ quả cầu ánh sáng
// sau lưng CHÍNH HẮN, rồi Requiem mới tan, linh hồn hai người chơi về xác cũ.
// Chỉ xoẹt trên cảnh bình thường, KHÔNG vẽ khoảng trống đen đỏ (người dùng đã bỏ).
// Tất cả tính từ s.t (mốc dưới đây, ms) nên Mandom tua được.
import { drawStickNodes } from '../sticknodes.js';
import { figure, move } from './towerman.js';
import { sfx } from '../audio/sfx.js';

const COME = 520; // giữa lần xoẹt thứ hai: Diavolo đã đứng đó
const GLOW = 850; // quả cầu sau lưng sáng lên
const CALL = 1150; // King Crimson tách ra khỏi người Diavolo
const WIND = 1650; // lấy đà
const HIT = 2100;
const LEAVE = 3100; // xoẹt thêm cái nữa, Diavolo biến mất
// Các lần xoẹt: [từ, tới, mạnh, vệt chạy từ, tới]
const SWIPES = [[0, 300, 0.75, -0.2, 1.2], [350, 760, 1, 1.25, -0.25], [LEAVE - 160, LEAVE + 180, 0.85, -0.2, 1.2]];
export const CRUMBLE = [2300, 3400]; // Requiem tan
export const SOUL_BACK = [2850, 3550]; // linh hồn bay về
export const END = 3650;

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ease = (v) => { const k = clamp01(v); return k * k * (3 - 2 * k); };
const span = (t, a, b) => clamp01((t - a) / (b - a));
const rnd = (i) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }; // ngẫu nhiên cố định theo i

// Đang xoẹt thế nào (null: không xoẹt)
export function eraseSkip(s) {
  for (const [a, b, k, from, to] of SWIPES) {
    if (s.t < a || s.t >= b) continue;
    const u = (s.t - a) / (b - a);
    return { k: k * Math.min(1, u * 8, (1 - u) * 5), step: Math.floor(s.t / 50) % 97, front: from + (to - from) * u };
  }
  return null;
}

// Diavolo đứng cách Requiem một quãng, về phía còn rộng chỗ, mặt nhìn nó
export function eraseInit(r, s) {
  s.side = s.x < r.w / 2 ? 1 : -1;
  s.manX = s.x + s.side * 125;
}

export function eraseUpdate(r, s, dt) {
  const { scene } = r;
  const at = (ms) => s.t >= ms && s.t - dt < ms;
  for (const f of r.fighters) {
    if (f.hp <= 0) continue; // đã gục: nằm yên
    f.mods.sleep = 'still'; // đứng yên tại chỗ, không ai bị đánh
    f.iframeUntil = Math.max(f.iframeUntil, scene.now + 300);
  }
  if (at(CALL)) scene.banner('KING CRIMSON', '#ff5a78');
  if (at(CALL)) {
    sfx(scene, 'banner');
    sfx(scene, 'stand_out', s.manX);
  }
  if (at(WIND)) sfx(scene, 'punch_swing', s.manX, { delay: 300, rate: 0.8 });
  if (at(CRUMBLE[0])) sfx(scene, 'soul_fade', s.x);
  // Mỗi lần xoẹt một tiếng (lần đầu bắt đầu từ 0 nên không dùng at)
  if (SWIPES.some(([a]) => s.t >= a && s.t - dt < Math.max(a, 1))) sfx(scene, 'time_erase');
  if (!at(HIT)) return;
  const o = orbAt(r, s, scene.now);
  sfx(scene, 'glass', o.x);
  scene.burst(o.x, o.y, 34, 0xfff3b0);
  scene.burst(o.x, o.y, 18, 0xffffff);
  scene.hitstop(120);
}

const orbAt = (r, s, now) => ({ x: s.manX + s.side * 39, y: r.h(s.manX) - 136 + Math.sin(now / 260) * 1.5 });

// Nhảy cóc: máy quay cắt thẳng tới gần, thấy cả Requiem lẫn Diavolo; Requiem tan gần hết thì lùi ra cho thấy hai linh hồn bay về
export function eraseCamera(r, s) {
  if (s.t < COME || s.t > SOUL_BACK[0] + 60) return null;
  return { x: s.x + s.side * 95, y: r.h(s.manX) - 110, zoom: 1.9, cut: s.t < COME + 60 };
}

const lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
// Cú đấm của King Crimson. w: thu tay lấy đà, p: đấm hết tay
function kcPose(dir, w, p, now) {
  const idle = { armF: [18, 52], armB: [30, 70], legF: [-10, -26], legB: [18, -8] };
  const wind = { armF: [-62, 38], armB: [58, 100], legF: [-20, -40], legB: [30, -6] };
  const hit = { armF: [104, 106], armB: [-30, 50], legF: [-34, -52], legB: [36, 0] };
  const o = {};
  for (const n of Object.keys(idle)) o[n] = lerp(lerp(idle[n], wind[n], w), hit[n], p);
  return figure(dir, { ...o, lean: 4 - 14 * w * (1 - p) + 16 * p + Math.sin(now / 300) });
}

function drawOrb(g, o, now, k) {
  const pulse = 1 + 0.08 * Math.sin(now / 130);
  for (const [r, c, a] of [[27, 0xfff3b0, 0.16], [19, 0xfff3b0, 0.3], [12.5, 0xffe98a, 1], [10, 0xfffbe6, 1]]) {
    g.fillStyle(c, a * k);
    g.fillCircle(o.x, o.y, r * pulse);
  }
  g.fillStyle(0xffffff, k);
  g.fillCircle(o.x - 3, o.y - 3, 4);
}
// Vỡ: mảnh sáng văng theo hướng đấm rồi rơi, kèm một vòng sáng loang ra
function drawBreak(g, o, dir, ms) {
  const t = ms / 620;
  if (t < 0 || t > 1) return;
  g.lineStyle(4 * (1 - t) + 0.5, 0xffe98a, 1 - t);
  g.strokeCircle(o.x, o.y, 12 + 62 * Math.sqrt(t));
  for (let i = 0; i < 16; i++) {
    const a = rnd(i) * Math.PI * 2;
    const v = 34 + 74 * rnd(i + 40);
    const x = o.x + (Math.cos(a) * v + dir * 46) * t;
    const y = o.y + (Math.sin(a) * v - 30) * t + 130 * t * t;
    const [q, z] = [a + t * 9, 3 + 6 * rnd(i + 80)];
    g.fillStyle(i % 3 ? 0xffe98a : 0xffffff, 1 - t * t);
    g.fillTriangle(x + Math.cos(q) * z, y + Math.sin(q) * z, x + Math.cos(q + 2) * z, y + Math.sin(q + 2) * z, x + Math.cos(q + 4.4) * z * 0.6, y + Math.sin(q + 4.4) * z * 0.6);
  }
}

export function eraseActors(g, r, s, now) {
  const { t, side } = s;
  if (t < COME) return;
  const dir = -side;
  const o = orbAt(r, s, now);
  if (t < HIT) drawOrb(g, o, now, span(t, GLOW, GLOW + 300));
  else drawBreak(g, o, dir, t - HIT);
  if (t > LEAVE) return;

  const wind = ease(span(t, WIND, WIND + 300)) * (1 - span(t, HIT - 80, HIT));
  const back = ease(span(t, HIT + 260, HIT + 480));
  const punch = Math.pow(span(t, HIT - 80, HIT), 2) * (1 - back);
  const command = Math.max(wind * 0.5, punch); // Diavolo vung tay ra lệnh
  const body = figure(dir, { lean: 2 + 5 * command, armF: lerp([-10, 6], [66, 88], command), armB: [14, 26 + 20 * command], legF: [-9, -11], legB: [13, 5] });
  const dx = s.manX;
  const dy = r.h(dx);

  // King Crimson bay ra sau lưng Diavolo; chỗ đứng tính ngược từ cú đấm: hết tay là nắm đấm đúng vào quả cầu
  const out = ease(span(t, CALL, WIND));
  if (out > 0.02) {
    const reach = kcPose(dir, 0, 1, 0)[dir > 0 ? 'handR' : 'handL'];
    const x = dx + (o.x - reach.x - dx) * out + side * 26 * wind;
    const y = dy + (o.y - reach.y - dy) * out;
    const pose = kcPose(dir, wind, punch, now);
    if (punch > 0.2 && t < HIT + 60) for (const q of [2, 1]) drawStickNodes(g, move(pose, x + side * 17 * q, y), 'kingCrimson', 0.22, 0xe0304f);
    drawStickNodes(g, move(pose, x, y), 'kingCrimson', out, out < 0.8 ? 0xe0304f : false);
  }
  drawStickNodes(g, move(body, dx, dy), 'diavolo');
}
