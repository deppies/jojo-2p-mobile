// Bước chân lúc đi và chạy. Mỗi nhân vật một dáng riêng: khối GAIT trong src/moves/<tên>.js (khai báo gait: GAIT).
// Nhịp bước đi theo quãng đường thật (không theo đồng hồ), nên đi chậm thì bước chậm.
// Chân gần duỗi thẳng lúc chạm đất và lúc đạp, chỉ gập gối khi đưa chân qua: hông thấp nhất lúc hai chân dang, cao nhất lúc chân thẳng dưới người.
// GAIT = { walk, run }, mỗi dáng gồm:
//   width: bàn chân trên đất lùi được bao xa so với hông; duty: phần của một vòng bước mà chân chạm đất (dưới 0,5 là có lúc bay)
//   glide: mỗi bước lướt thêm bao nhiêu lần (1 là bàn chân không trượt); lớn hơn thì nhịp chân chậm lại
//   lift: nhấc chân cao bao nhiêu; low: hạ hông; bob: nhún theo bước; lean: ngả người (dương là tới trước); roll: lắc vai; head: ngẩng (âm) hay cúi đầu
//   main, off: tay chính (tay cầm súng) và tay kia: [góc bắp tay, góc cẳng tay, bắp tay vung, cẳng tay vung], dương là ra trước
//   dust: mỗi bước dậm có bụi
import Phaser from 'phaser';
import { TUNE as R } from './rules.js';

const clamp = Phaser.Math.Clamp;
const mix = (a, b, k) => a + (b - a) * k;
const UP = 38; // đùi, cẳng chân (Fighter.js UPPER_LEG, LOWER_LEG)
const DOWN = 36;
const STAND = 20; // đứng yên thì mỗi bàn chân cách hông bấy nhiêu (khớp dáng đứng trong Fighter.js)
const STOP_MS = 240; // dừng lại: thu hai chân về dưới người trong bấy lâu

export const GAIT_STATE = ['gaitP', 'gaitK', 'gaitRun', 'gaitV', 'gaitGo', 'legSide'];
export const GAIT_TIMERS = ['gaitStop'];

export function newGait(f) {
  f.gaitP = 0; // đang ở đâu trong một vòng bước (0..1)
  f.gaitK = 0; // 0 đứng yên, 1 đang đi
  f.gaitRun = 0; // 0 đi, 1 chạy
  f.gaitV = 0; // tốc độ khung trước, để biết đang lấy đà hay đang hãm
  f.legSide = 1; // chân R đứng bên phải (1) hay bên trái (-1): dừng lúc chân nào ở bên nào thì đứng luôn bên đó, không bắt chéo đổi chỗ
  f.gaitStop = 0; // vừa thôi đi lúc nào
  f.gaitGo = false; // khung trước còn đang đi: chỉ thu chân một lần lúc vừa dừng
}

function blend(G, k) {
  const o = {};
  for (const n of ['width', 'duty', 'glide', 'lift', 'low', 'bob', 'lean', 'roll', 'head']) o[n] = mix(G.walk[n], G.run[n], k);
  for (const n of ['main', 'off']) o[n] = G.walk[n].map((a, i) => mix(a, G.run[n][i], k));
  return o;
}

// Gọi mỗi khung. Trả về dáng của khung này, hoặc null nếu đang không đi
export function stepGait(f, now, { moving, fast, grounded }) {
  const v = f.torso.velocity.x * f.face;
  if (!moving && f.gaitGo && f.gaitK > 0.5 && grounded) {
    f.gaitStop = now;
    f.legSide = footX(f, 'R') >= footX(f, 'L') ? 1 : -1;
  }
  f.gaitGo = moving || (f.gaitGo && !grounded);
  if (moving || !grounded) f.gaitStop = 0;
  if (f.gaitStop && now - f.gaitStop > STOP_MS) f.gaitStop = 0;
  if (moving && !f.gaitK) f.gaitP = 0.9; // bước đầu tiên: một chân vung ra trước, chân kia đạp
  f.gaitK = clamp(f.gaitK + (moving ? 0.2 : f.gaitStop ? 0 : -0.12), 0, 1);
  f.gaitRun += ((moving && fast ? 1 : 0) - f.gaitRun) * 0.14;
  const push = clamp(v - f.gaitV, -1.5, 1.5);
  f.gaitV = v;
  if (!f.gaitK || !f.char.gait) return null;
  const g = blend(f.char.gait, f.gaitRun);
  // Đi chậm (đang bắn, đang cúi): bước ngắn lại, chân chạm đất lâu hơn
  const slow = clamp(Math.abs(v) / R.move.run, 0.45, 1);
  g.width *= slow;
  g.duty = Math.min(0.62, g.duty + (1 - slow) * 0.35);
  const was = f.gaitP;
  if (moving) f.gaitP = (((f.gaitP + (v * g.duty) / (g.width * g.glide)) % 1) + 1) % 1;
  if (moving && f.char.gait.run.dust && f.gaitRun > 0.6 && Math.floor(was * 2) !== Math.floor(f.gaitP * 2)) f.scene.puff(f.x + f.face * 34, f.groundY() - 2, 1);
  g.lean += push * 0.12; // lấy đà thì chúi tới, hãm lại thì ngả ra sau
  g.sway = Math.cos(f.gaitP * Math.PI * 2);
  g.low += g.bob * Math.cos(f.gaitP * Math.PI * 4);
  g.rest = moving || !grounded ? 0 : f.gaitStop ? Math.min(1, (now - f.gaitStop) / (STOP_MS * 0.8)) : 1; // đã thu chân về bao nhiêu
  g.brake = Math.sin(Math.PI * g.rest);
  g.low *= 1 - g.rest;
  g.lean *= 1 - g.rest;
  return g;
}

const footX = (f, s) => f['lLeg' + s].position.x - Math.sin(f['lLeg' + s].angle) * (DOWN / 2);

// Bàn chân so với hông ở điểm p của vòng bước: x dương là ra trước, y là độ nhấc khỏi đất
function footAt(g, p) {
  if (p < g.duty) return { x: g.width * (0.5 - p / g.duty), y: 0 };
  const u = (p - g.duty) / (1 - g.duty);
  const s = u * u * (3 - 2 * u);
  return { x: g.width * (s - 0.5), y: g.lift * Math.sin(Math.PI * u ** 0.75) ** 1.5 };
}

export function gaitLegs(f, g) {
  const T = f.torso;
  const hip = { x: T.position.x - Math.sin(T.angle) * (T.len / 2), y: T.position.y + Math.cos(T.angle) * (T.len / 2) };
  const floor = f.groundY(); // đất dưới bàn chân, không lấy floorY: floorY dò từ giữa thân nên đi ngang bục thấp tưởng đang đứng trên bục
  const k = 0.5 * f.gaitK;
  for (const s of ['L', 'R']) {
    const lead = f.gaitP + 0.03 + (s === 'L' ? 0 : 0.5); // đi trước một chút, bù cho lò xo theo chậm
    const q = footAt(g, lead % 1);
    if (g.rest) {
      const home = (s === 'L' ? -STAND : STAND) * f.legSide * f.face; // chỗ đặt chân lúc đứng yên
      const far = Math.min(1, Math.abs(q.x - home) / 30);
      q.y = q.y * (1 - g.rest) + 6 * g.brake * far;
      q.x = mix(q.x, home, g.rest * g.rest * (3 - 2 * g.rest));
    }
    const x = hip.x + f.face * q.x;
    let top = f.groundAt({ x, y: floor });
    if (Math.abs(top - floor) > 26) top = floor; // sắp ra khỏi mép: đừng với chân xuống vực
    const dx = x - hip.x;
    const dy = Math.max(20, top - q.y - hip.y);
    const d = Math.min(Math.hypot(dx, dy), UP + DOWN - 0.5);
    const base = Math.atan2(-dx, dy);
    const up = base - f.face * Math.acos(clamp((UP * UP + d * d - DOWN * DOWN) / (2 * UP * d), -1, 1)); // gối gập ra trước
    const low = base + f.face * Math.acos(clamp((DOWN * DOWN + d * d - UP * UP) / (2 * DOWN * d), -1, 1));
    f.spring(f['uLeg' + s], up, k, 1 - k);
    f.spring(f['lLeg' + s], low, k, 1 - k);
  }
}

export function gaitBody(f, g) {
  const k = f.gaitK;
  f.spring(f.torso, f.face * (g.lean + g.roll * g.sway - 0.12 * g.brake), 0.22 * k, 1 - 0.4 * k);
  f.spring(f.head, f.face * (g.lean * 0.35 + g.head), 0.16 * k, 1 - 0.35 * k);
}

// Tay vung ngược với chân cùng bên
export function gaitArm(f, g, s) {
  const [a, b, sa, sb] = s === f.gunArm ? g.main : g.off;
  const w = Math.cos((f.gaitP + 0.05) * Math.PI * 2) * (s === 'L' ? -1 : 1); // đi trước một chút, bù cho lò xo theo chậm
  f.spring(f['uArm' + s], -f.face * (a + sa * w), 0.36 * f.gaitK, 0.55);
  f.spring(f['lArm' + s], -f.face * (b + sb * w), 0.3 * f.gaitK, 0.6);
}
