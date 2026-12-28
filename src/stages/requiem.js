// Cơ chế của COLOSSEUM. Cảnh: colosseum.js. Số liệu ngay dưới đây là TẠM, người dùng chơi thử rồi chỉnh.
// - Vào trận 10 giây thì Chariot Requiem trồi lên từ một vũng bóng tối giữa sân, trồi lên là lững thững đi luôn. Đánh nó không có tác dụng, không đuổi sớm được.
// - Nó hiện ra thì mọi người ngủ gục 4 giây, không ai bị đánh. Linh hồn bay sang nhau, tỉnh dậy là đã đổi xác (3, 4 người: ngẫu nhiên, không ai giữ xác mình):
//   máu ở lại với cơ thể; người chơi, Stand và bộ chiêu đi theo linh hồn (Fighter.swapBody).
// - Hết giờ thì màn hình xoẹt giật như bị xoá thời gian, Diavolo hiện ra cho King Crimson đập vỡ quả cầu ánh sáng sau lưng chính hắn (timeerase.js);
//   Requiem tan, linh hồn bay về, ai lại về xác nấy (xác đã chết trong lúc người khác mặc thì chủ của nó vẫn sống, giữ số máu đang có). Mỗi trận nó chỉ hiện MỘT lần.
// Mọi trạng thái nằm trong s nên Mandom tua được; xác và máu nằm trong bản lưu của Fighter.
import { midX } from '../sides.js';
import { drawStickNodes } from '../sticknodes.js';
import { move } from './towerman.js';
import { sfx } from '../audio/sfx.js';
import { CRUMBLE, END, SOUL_BACK, eraseActors, eraseCamera, eraseInit, eraseSkip, eraseUpdate } from './timeerase.js';

const FLOOR = 640;
// Số cân bằng của map, chỉnh trên design/chinh-so.html (nút "Thông số map"); mã đọc TUNE lúc chạy nên đổi là trận dùng ngay.
export const TUNE = {
  // Chariot Requiem: hiện ra, ru ngủ, tráo xác hai người
  requiem: {
    wait: 10000, // vào trận bao lâu thì hiện (ms)
    rise: 1300, // trồi lên khỏi bóng (ms)
    sleep: 4000, // hai người ngủ gục, tính cả lúc gượng dậy (ms)
    soulFrom: 1500, // trong lúc ngủ: linh hồn rời xác (ms)
    swapAt: 2950, // trong lúc ngủ: linh hồn tới xác kia, rồi gượng dậy (ms)
    total: 45000, // từ lúc hiện tới lúc biến mất, tính cả trồi lên, ngủ và cảnh Diavolo (ms)
    speed: 24, // đi bao nhiêu px mỗi giây
    areaMin: 600, // đi qua đi lại từ chỗ này (px)
    areaMax: 4200, // tới chỗ này (px)
    near: 450, // hiện ra cách chỗ giữa hai người chơi nhiều nhất bấy nhiêu px
  },
};
const stayMs = () => TUNE.requiem.total - TUNE.requiem.rise - TUNE.requiem.sleep - END; // ở lại trong xác kia bao lâu
const COLORS = [0x5aa8ff, 0xff5a5a, 0x4fd66a, 0xffc93a]; // hồn theo màu phe: xanh dương, đỏ, xanh lá, vàng
const VEIL = 0x120a2a;

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ease = (v) => { const k = clamp01(v); return k * k * (3 - 2 * k); };

// Dáng lom khom: lưng gập, đầu gục về trước, hai chân vẫn duỗi thẳng, hai tay thõng xuống, Mũi tên cầm thấp ngang hông.
// Bước lê từng bước ngắn; bàn chân đang trụ lùi đúng bằng quãng người đi tới nên không bị trượt.
const LEG = 69.75; // đùi 36 + cẳng 34: gần như duỗi hết
const STEP = 13; // nửa bước chân
const DUTY = 0.64; // phần thời gian một chân chạm đất
const CYCLE = (2 * STEP) / DUTY; // đi được bao nhiêu px thì hết một vòng hai bước
const at = (o, a, l) => ({ x: o.x + Math.sin(a) * l, y: o.y + Math.cos(a) * l }); // góc: 0 xuống, dương ra trước

function footAt(u) {
  if (u < DUTY) return { x: STEP - (2 * STEP * u) / DUTY, y: -8 };
  const k = (u - DUTY) / (1 - DUTY);
  return { x: -STEP + 2 * STEP * ease(k), y: -8 - 2.5 * Math.sin(Math.PI * k) }; // chỉ nhấc khỏi đất một chút, gối khỏi gập
}
function kneeOf(hip, foot) {
  const [dx, dy] = [foot.x - hip.x, foot.y - hip.y];
  const d = Math.min(Math.hypot(dx, dy), LEG);
  const bend = Math.acos((36 * 36 + d * d - 34 * 34) / (2 * 36 * d));
  return at(hip, Math.atan2(dx, dy) + bend, 36);
}
export function hunch(dir, step, now) {
  const u = (((step / CYCLE) % 1) + 1) % 1;
  const w = Math.sin(u * Math.PI * 2);
  const breath = Math.sin(now / 620);
  const feet = [footAt(u), footAt((u + 0.5) % 1)];
  const reach = (q, x) => q.y - Math.sqrt(LEG * LEG - (q.x - x) ** 2);
  const hip = { x: 0, y: Math.max(reach(feet[0], -3), reach(feet[1], 3)) }; // hông cao hết mức hai chân với tới
  const lean = 0.56 + 0.03 * Math.cos(u * Math.PI * 4) + 0.02 * breath;
  const neck = at(hip, Math.PI - lean, 54);
  const sh = at(hip, Math.PI - lean, 47);
  const p = { face: dir, hip, neck, head: at(neck, Math.PI - lean - 0.16 - 0.03 * breath, 21), floorY: 9999 };
  const [F, B] = dir > 0 ? ['R', 'L'] : ['L', 'R'];
  for (const [k, side, foot, arm] of [[F, -1, feet[0], [-0.12 - 0.05 * w, 0.22 - 0.04 * w]], [B, 1, feet[1], [0.1 + 0.12 * w, 0.24 + 0.14 * w]]]) {
    p['elbow' + k] = at({ x: sh.x + side * 5, y: sh.y }, arm[0], 28);
    p['hand' + k] = at(p['elbow' + k], arm[1], 27);
    p['knee' + k] = kneeOf({ x: side * 3, y: hip.y }, foot);
    p['foot' + k] = foot;
  }
  if (dir < 0) for (const [k, v] of Object.entries(p)) if (v?.x !== undefined) p[k] = { x: -v.x, y: v.y };
  return p;
}

// k: đã trồi lên bao nhiêu (0 chỉ có vũng bóng, 1 đứng hẳn)
function drawRequiem(g, s, now, k) {
  const { x, dir } = s;
  // Vũng bóng loang ra lúc trồi lên và chìm xuống; đứng hẳn thì chỉ còn vệt bóng nhỏ dưới chân
  const pool = Math.sin(Math.PI * k);
  const w = 27 * Math.min(1, k * 3) + 62 * pool;
  g.fillStyle(0x3b2f6a, 0.35 * pool);
  g.fillEllipse(x, FLOOR + 4, w * 2.5, 22);
  g.fillStyle(0x05030c, 0.5 + 0.3 * pool);
  g.fillEllipse(x, FLOOR + 4, w * 2, 8 + 8 * pool);
  if (k > 0.12) {
    let p = hunch(dir, s.step, now);
    if (k < 1) {
      p = { ...p };
      for (const [n, v] of Object.entries(p)) if (v?.x !== undefined) p[n] = { x: v.x * (0.6 + 0.4 * k), y: v.y * k };
    }
    drawStickNodes(g, move(p, x, FLOOR), 'chariotArrow', 1, k < 0.94 ? 0x0a0714 : false); // đang trồi: một khối đen kịt
  }
  // Khói trắng quấn quanh người
  for (let i = 0; i < 5; i++) {
    const t = (now / 2600 + i / 5) % 1;
    const y = FLOOR - 8 - t * 190 * k;
    const r = 30 + 14 * Math.sin(t * 9 + i);
    const pts = [];
    for (let j = 0; j <= 9; j++) {
      const q = now / 700 + i * 1.9 + j * 0.27;
      pts.push({ x: x + Math.cos(q) * r, y: y + Math.sin(q) * 7 - j * 1.6 });
    }
    g.lineStyle(5, 0xcfd6f2, 0.26 * Math.sin(Math.PI * t) * k);
    g.strokePoints(pts, false);
  }
}

// Quả cầu vỡ: Requiem chớp sáng rồi tan thành đốm sáng bay lên
function crumble(g, s, now, k) {
  const p = move(hunch(s.dir, s.step, now), s.x + (k < 0.4 ? Math.sin(now / 16) * 2.5 : 0), FLOOR);
  if (k < 0.3) drawStickNodes(g, p, 'chariotArrow', 1, Math.floor(k * 30) % 2 ? 0xfff3c0 : false);
  else drawStickNodes(g, p, 'chariotArrow', 0.75 * (1 - (k - 0.3) / 0.7), 0xfff3c0);
  for (let i = 0; i < 34; i++) {
    const t = (k - 0.15 - (i % 9) * 0.04) / 0.55;
    if (t <= 0 || t >= 1) continue;
    const x = s.x + Math.sin(i * 12.99) * 34 + Math.sin(t * 5 + i) * 12;
    const y = FLOOR - 8 - ((i * 37) % 150) - 95 * t;
    g.fillStyle(i % 3 ? 0xffe98a : 0xffffff, 1 - t);
    g.fillCircle(x, y, 5 * (1 - t) + 1);
  }
}

// Linh hồn: quả cầu sáng màu người chơi, kéo đuôi, bay vòng sang xác kia
const chest = (f) => ({ x: f.torso.position.x, y: f.torso.position.y - 6 });
function drawSoul(g, from, to, k, color, bend, now) {
  const at = (t) => {
    const e = ease(t);
    return { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e - Math.sin(Math.PI * e) * bend + Math.sin(now / 90) * 2 };
  };
  for (let i = 9; i >= 0; i--) {
    const p = at(Math.max(0, k - i * 0.022));
    g.fillStyle(color, 0.34 * (1 - i / 10));
    g.fillCircle(p.x, p.y, 19 - i * 1.5);
  }
  const p = at(k);
  g.fillStyle(color, 1);
  g.fillCircle(p.x, p.y, 13);
  g.fillStyle(0xffffff, 1);
  g.fillCircle(p.x, p.y, 7.5);
}

// k của linh hồn đang bay, hoặc -1
function soulK(s) {
  if (s.phase === 'sleep' && s.t >= TUNE.requiem.soulFrom && s.t < TUNE.requiem.swapAt) return (s.t - TUNE.requiem.soulFrom) / (TUNE.requiem.swapAt - TUNE.requiem.soulFrom);
  if (s.phase === 'erase' && s.t >= SOUL_BACK[0] && s.t < SOUL_BACK[1]) return (s.t - SOUL_BACK[0]) / (SOUL_BACK[1] - SOUL_BACK[0]);
  return -1;
}

// ---------- Ai sang xác ai ----------
// s.body[seat]: người này đang ở trong xác vốn của ai. s.plan[seat]: người này sắp sang chỗ xác mà người nào đang mặc (null: không đi đâu)
const live = (r) => r.fighters.filter((f) => f.hp > 0 && !f.downAt);
// Lúc đi: tráo ngẫu nhiên, không ai giữ xác mình (người dùng chốt 2026-12-28). Người đã gục thì thôi
function shuffle(r) {
  const seats = live(r).map((f) => f.seat);
  const plan = r.fighters.map(() => null);
  if (seats.length < 2) return plan;
  let to = [...seats].reverse(); // hai người: chỉ có một cách
  while (seats.length > 2 && (to = seats.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((q) => q[1])).some((v, i) => v === seats[i]));
  seats.forEach((seat, i) => (plan[seat] = to[i]));
  return plan;
}
// Lúc về: xác mình còn sống thì về đó. Xác mình đã chết trong lúc người khác mặc thì sang chỗ cái xác vô chủ còn lại
function homeward(r, s) {
  const alive = live(r).map((f) => f.seat);
  const plan = r.fighters.map(() => null);
  const free = [...alive];
  const lost = [];
  for (const seat of alive) {
    const at = alive.find((q) => s.body[q] === seat);
    if (at === undefined) lost.push(seat);
    else {
      plan[seat] = at;
      free.splice(free.indexOf(at), 1);
    }
  }
  lost.forEach((seat, i) => (plan[seat] = free[i]));
  return plan;
}
const swapNow = (r, s, text) => {
  const out = !s.swapped;
  const plan = out ? s.plan && live(r).every((f) => s.plan[f.seat] !== null) && s.plan.every((v, i) => v === null || r.fighters[i].hp > 0) ? s.plan : shuffle(r) : homeward(r, s); // có người gục trong lúc ngủ: tráo lại từ đầu
  s.plan = null;
  s.swapped = out;
  const was = s.body || r.fighters.map((_, i) => i);
  s.body = out ? was.map((b, i) => (plan[i] === null ? b : was[plan[i]])) : was.map((_, i) => i);
  r.scene.soulSwap(plan, text, out ? null : was);
};
// Trồi lên tới đâu là bước đi tới đó, đi suốt cả lúc hai người ngủ và tráo hồn; tới cảnh Diavolo thì đứng lại
const upK = (s) => (s.phase === 'wait' || s.phase === 'gone' ? 0 : s.phase === 'rise' ? ease(s.t / TUNE.requiem.rise) : 1);
function wander(s, dt) {
  if (s.phase === 'erase') return;
  const d = (TUNE.requiem.speed * upK(s) * dt) / 1000;
  s.step += d;
  s.x += s.dir * d;
  if (s.x < TUNE.requiem.areaMin) s.dir = 1;
  if (s.x > TUNE.requiem.areaMax) s.dir = -1;
}
const go = (s, phase) => Object.assign(s, { phase, t: 0 });

export const requiem = {
  tunes: { requiem: TUNE },
  init() {
    return { phase: 'wait', t: 0, x: 2400, dir: 1, step: 0, swapped: false, body: null, plan: null };
  },

  update(r, s, dt) {
    const { scene } = r;
    if (scene.over || scene.rewind) return;
    s.t += dt;
    wander(s, dt);
    if (s.phase === 'wait') {
      if (s.t < TUNE.requiem.wait) return;
      const mid = midX(scene); // map rộng: hiện gần hai người cho dễ thấy
      s.x = Math.max(TUNE.requiem.areaMin, Math.min(TUNE.requiem.areaMax, mid + r.rand(-TUNE.requiem.near, TUNE.requiem.near)));
      s.dir = Math.random() < 0.5 ? 1 : -1;
      go(s, 'rise');
      scene.banner('CHARIOT REQUIEM', '#cfc6ff');
      sfx(scene, 'requiem_rise', s.x);
    } else if (s.phase === 'rise') {
      if (s.t < TUNE.requiem.rise) return;
      go(s, 'sleep');
      sfx(scene, 'sleep');
      s.plan = shuffle(r);
      for (const f of live(r)) f.calm();
    } else if (s.phase === 'sleep') {
      const down = s.t < TUNE.requiem.swapAt;
      if (!down && !s.swapped) swapNow(r, s, 'SWAPPED!');
      if (s.t >= TUNE.requiem.sleep) return go(s, 'stay');
      for (const f of live(r)) { // người đã gục thì nằm yên
        f.mods.sleep = down ? 'limp' : 'wake'; // gục hẳn, rồi gượng dậy
        f.mods.wake = clamp01((s.t - TUNE.requiem.swapAt) / (TUNE.requiem.sleep - TUNE.requiem.swapAt));
        f.iframeUntil = Math.max(f.iframeUntil, scene.now + 300);
      }
    } else if (s.phase === 'stay') {
      if (s.t < stayMs()) return;
      go(s, 'erase');
      for (const f of live(r)) f.calm();
      eraseInit(r, s);
    } else if (s.phase === 'erase') {
      if (s.t >= SOUL_BACK[1] && s.swapped) swapNow(r, s, 'SOUL RETURNED!');
      if (s.t >= END) return go(s, 'gone');
      eraseUpdate(r, s, dt);
    }
  },

  unsteady: (s) => s.phase === 'rise', // Requiem đang trồi lên: sắp ngủ gục
  camera: (r, s) => (s.phase === 'erase' ? eraseCamera(r, s) : null),

  skip: (s) => (s.phase === 'erase' ? eraseSkip(s) : null),

  back(g, r, s, now) {
    const k = s.phase === 'sleep' ? Math.min(1, s.t / 500, (TUNE.requiem.sleep - s.t) / 500) : 0;
    if (k > 0) {
      g.fillStyle(VEIL, 0.5 * k); // cả Rome chìm vào giấc ngủ
      g.fillRect(-1200, -1600, r.w + 2400, 3200);
    }
    if (s.phase === 'wait' || s.phase === 'gone') return;
    if (s.phase !== 'erase') return drawRequiem(g, s, now, upK(s));
    const c = (s.t - CRUMBLE[0]) / (CRUMBLE[1] - CRUMBLE[0]);
    if (c < 0) drawRequiem(g, s, now, 1);
    else if (c < 1) crumble(g, s, now, c);
    eraseActors(g, r, s, now);
  },

  front(g, r, s, now) {
    const k = soulK(s);
    if (k < 0) return;
    const plan = s.phase === 'erase' ? homeward(r, s) : s.plan;
    plan?.forEach((to, i) => to !== null && to !== i && drawSoul(g, chest(r.fighters[i]), chest(r.fighters[to]), k, COLORS[r.fighters[i].side], [120, 40, 200, 80][i], now));
  },
};
