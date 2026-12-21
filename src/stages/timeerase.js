// Cảnh kết của Chariot Requiem trên COLOSSEUM (người dùng chốt): màn hình nhiễu, Diavolo hiện ra gần Requiem,
// King Crimson đập vỡ quả cầu ánh sáng sau lưng CHÍNH HẮN, rồi Requiem mới tan, linh hồn hai người chơi về xác cũ.
// Chỉ nhiễu trên cảnh bình thường, KHÔNG có khoảng trống xoá thời gian (người dùng đã bỏ).
// Tất cả tính từ s.t (mốc dưới đây, ms) nên Mandom tua được.
import { drawStickNodes } from '../sticknodes.js';
import { figure, move, walk } from './towerman.js';

const COME = 900; // trước mốc này chỉ có màn hình nhiễu, chưa thấy Diavolo
const STOP = 1500; // bước tới chỗ, quả cầu sau lưng sáng lên
const CALL = 1800; // King Crimson tách ra khỏi người Diavolo
const WIND = 2300; // lấy đà
const HIT = 2750;
const LEAVE = 3700; // Diavolo biến mất trong một đợt nhiễu nữa
export const CRUMBLE = [2950, 4050]; // Requiem tan
export const SOUL_BACK = [3500, 4200]; // linh hồn bay về
export const END = 4300;

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ease = (v) => { const k = clamp01(v); return k * k * (3 - 2 * k); };
const span = (t, a, b) => clamp01((t - a) / (b - a));
const rnd = (i) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }; // ngẫu nhiên cố định theo i

// Độ nhiễu: tăng dần, mạnh nhất đúng lúc Diavolo hiện ra; lúc hắn biến đi nhiễu thêm một đợt ngắn
const noiseK = (t) => Math.max(t < COME + 100 ? 0.45 + 0.55 * span(t, 0, COME) : 1 - span(t, COME + 100, COME + 600), t > LEAVE - 80 ? 0.8 * (1 - span(t, LEAVE + 60, LEAVE + 320)) * span(t, LEAVE - 80, LEAVE) : 0);

// Diavolo đứng cách Requiem một quãng, về phía còn rộng chỗ, mặt nhìn nó
export function eraseInit(r, s) {
  s.side = s.x < r.w / 2 ? 1 : -1;
  s.manX = s.x + s.side * 125;
}

export function eraseUpdate(r, s, dt) {
  const { scene } = r;
  const at = (ms) => s.t >= ms && s.t - dt < ms;
  for (const f of r.fighters) {
    f.mods.sleep = 'still'; // đứng yên tại chỗ, không ai bị đánh
    f.iframeUntil = Math.max(f.iframeUntil, scene.now + 300);
  }
  if (at(CALL)) scene.banner('KING CRIMSON', '#ff5a78');
  if (!at(HIT)) return;
  const o = orbAt(r, s, scene.now);
  scene.burst(o.x, o.y, 34, 0xfff3b0);
  scene.burst(o.x, o.y, 18, 0xffffff);
  scene.hitstop(120);
}

const orbAt = (r, s, now) => ({ x: s.manX + s.side * 39, y: r.h(s.manX) - 136 + Math.sin(now / 260) * 1.5 });

// Máy quay tiến sát, thấy cả Requiem lẫn Diavolo; Requiem tan gần hết thì lùi ra cho thấy hai linh hồn bay về
export function eraseCamera(r, s) {
  if (s.t < COME - 250 || s.t > SOUL_BACK[0] + 60) return null;
  return { x: s.x + s.side * 95, y: r.h(s.manX) - 110, zoom: 1.9 };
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
  if (t < HIT) drawOrb(g, o, now, span(t, STOP - 200, STOP + 150));
  else drawBreak(g, o, dir, t - HIT);
  if (t > LEAVE + 160) return;

  const come = ease(span(t, COME, STOP));
  const fade = span(t, COME, COME + 260) * (1 - span(t, LEAVE, LEAVE + 160));
  const shade = fade < 0.8 ? 0xc01838 : false; // đang hiện ra hay biến đi: một bóng đỏ
  const wind = ease(span(t, WIND, WIND + 300)) * (1 - span(t, HIT - 80, HIT));
  const back = ease(span(t, HIT + 260, HIT + 480));
  const punch = Math.pow(span(t, HIT - 80, HIT), 2) * (1 - back);
  const command = Math.max(wind * 0.5, punch); // Diavolo vung tay ra lệnh
  const body = come < 1
    ? walk(dir, t / 150)
    : figure(dir, { lean: 2 + 5 * command, armF: lerp([-10, 6], [66, 88], command), armB: [14, 26 + 20 * command], legF: [-9, -11], legB: [13, 5] });
  const dx = s.manX + side * 60 * (1 - come);
  const dy = r.h(dx);

  // King Crimson bay ra sau lưng Diavolo; chỗ đứng tính ngược từ cú đấm: hết tay là nắm đấm đúng vào quả cầu
  const out = ease(span(t, CALL, WIND)) * (1 - span(t, LEAVE - 120, LEAVE + 100));
  if (out > 0.02) {
    const reach = kcPose(dir, 0, 1, 0)[dir > 0 ? 'handR' : 'handL'];
    const x = dx + (o.x - reach.x - dx) * out + side * 26 * wind;
    const y = dy + (o.y - reach.y - dy) * out;
    const pose = kcPose(dir, wind, punch, now);
    if (punch > 0.2 && t < HIT + 60) for (const q of [2, 1]) drawStickNodes(g, move(pose, x + side * 17 * q, y), 'kingCrimson', 0.22, 0xe0304f);
    drawStickNodes(g, move(pose, x, y), 'kingCrimson', out * fade, out < 0.8 || shade ? 0xe0304f : false);
  }
  drawStickNodes(g, move(body, dx, dy), 'diavolo', fade, shade);
}

// Màn hình nhiễu như ti vi mất sóng: hạt li ti và các dải ngang lệch màu, nhảy theo từng nhịp 45ms
export function eraseGlitch(g, r, s) {
  const k = noiseK(s.t);
  if (k <= 0) return;
  const v = r.scene.cameras.main.worldView;
  const u = v.width / 1280; // to đều nhau dù máy quay gần hay xa
  const n = Math.floor(s.t / 45);
  for (let i = 0; i < 380 * k; i++) {
    const q = n * 311 + i;
    g.fillStyle([0xffffff, 0x0a0a12, 0x9aa0b4][i % 3], 0.8 * k);
    g.fillRect(v.x + v.width * rnd(q), v.y + v.height * rnd(q + 0.37), (6 + 34 * rnd(q + 0.71)) * u, 4 * u);
  }
  for (let i = 0; i < 14; i++) {
    const q = n * 31 + i + 0.5;
    const w = v.width * (0.3 + 0.7 * rnd(q + 0.6));
    g.fillStyle([0xff1f48, 0x25e0e6, 0xffffff, 0x0a0a12][i % 4], (i % 4 === 3 ? 0.7 : 0.4) * k);
    g.fillRect(v.x + (v.width - w) * rnd(q + 0.8), v.y + v.height * rnd(q), w, (3 + 40 * rnd(q + 0.3) * k) * u);
  }
}
