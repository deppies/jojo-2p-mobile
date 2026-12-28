// Cơ chế của SUPER FLY. Cảnh: superfly.js. Số liệu ngay dưới đây là TẠM, người dùng chơi thử rồi chỉnh.
// - Toyohiro ngồi chờ ở chân cột. Có người chơi trong cột thì hắn trèo dần lên sàn trên cùng (cột trống thì đứng nguyên tại chỗ, có người vào lại trèo tiếp),
//   tới nơi thì bắn dây xuống một tảng đá rồi đu ra ngoài. Đánh hắn không có tác dụng gì.
// - Từ lúc hắn ra được, Super Fly phải có người ở trong (s.armed): ai ra SAU CÙNG thì hoá thép
//   từng bộ phận từ chân lên đầu (hình: src/steel.js), đủ steel.ms là kín cả người và chết.
//   Có người vào cột (người kia vào thay, hoặc chính người đó lùi lại kịp như trong truyện) thì thép tan.
// - Đánh vào chân cột hay mặt sàn trong cột thì đòn dội lại sau 2 giây: towerecho.js.
// - Một lúc sau hắn quay về cột, mọi thứ lặp lại từ đầu.
import { isFoe } from '../sides.js';
import { drawStickNodes } from '../sticknodes.js';
import { ITEMS } from '../figures/stick/index.js';
import { begin } from '../figures/core.js';
import { TUNE as ECHO, echoAdvise, echoDraw, echoInit, echoUpdate } from './towerecho.js';
import { sfx } from '../audio/sfx.js';

// Kích thước cột, dùng chung với cảnh
export const CX = 2400;
export const FLOOR = 640;
export const NECK = -300;
export const DECKS = [450, 265, 80]; // ba sàn trong thân cột
export const half = (y) => (y > NECK ? 62 + ((y - NECK) / (FLOOR - NECK)) * 208 : 62 * Math.max(0, (y + 650) / (NECK + 650))); // nửa bề ngang ở độ cao y

// Số cân bằng của map, chỉnh trên design/chinh-so.html (nút "Thông số map"); mã đọc TUNE lúc chạy nên đổi là trận dùng ngay.
export const TUNE = {
  // Người trong cột: trèo lên, bắn dây đu ra ngoài rồi quay về
  man: {
    walk: 230, // đi bộ, px mỗi giây
    climb: 110, // trèo, px mỗi giây
    rest: 400, // nghỉ ở mỗi sàn (ms)
    wind: 450, // lấy đà bắn dây (ms)
    fly: 350, // dây bay tới nơi (ms)
    slide: 1500, // đu ra tới tảng đá (ms)
    hop: 420, // buông dây nhảy lên tảng đá (ms)
    sit: 500, // ngồi xuống, đứng dậy (ms)
    stayOut: 15000, // ở ngoài bao lâu rồi quay về (ms)
    wait: 3000, // về tới nơi, bao lâu sau mới trèo tiếp (ms)
  },
  // Hoá thép: người bị nhốt mà ra khỏi cột
  steel: {
    ms: 5000, // hoá thép bao lâu thì chết (ms)
    melt: 1200, // thép tan hết trong bấy lâu (ms)
    slow: 0.75, // thép đầy thì chậm đi bấy nhiêu phần (0 tới 1)
    edge: 22, // phải ra khỏi mép cột bấy nhiêu px mới tính là ra
  },
};
export const PERCH = { x: 890, y: 562 }; // hai tảng đá hắn ngồi: cách cột bao xa, mặt trên ở đâu
const BANK = { y: PERCH.y, x: [CX - PERCH.x - 24, CX + PERCH.x + 24] }; // chỗ dây cắm

const D = Math.PI / 180;

// Dáng người từ các góc (độ: 0 xuống, 90 ra trước, 180 lên), gốc toạ độ ở giữa hai bàn chân.
// hang: gốc toạ độ ở hai bàn tay (đang treo mình); seat: gốc ở hông (đang ngồi)
export function figure(dir, { lean = 0, armF, armB, legF, legB, hang = false, seat = false }) {
  const go = (o, a, l) => ({ x: o.x + dir * Math.sin(a * D) * l, y: o.y + Math.cos(a * D) * l });
  const hip = { x: 0, y: -72 };
  const neck = go(hip, 180 - lean, 54);
  const sh = go(hip, 180 - lean, 47);
  const p = { face: dir, hip, neck, head: go(neck, 180 - lean, 23), floorY: 9999 };
  const [F, B] = dir > 0 ? ['R', 'L'] : ['L', 'R'];
  for (const [k, arm, leg, x] of [[F, armF, legF, -1], [B, armB, legB, 1]]) {
    p['elbow' + k] = go({ x: sh.x + x * 8 * dir, y: sh.y }, arm[0], 28);
    p['hand' + k] = go(p['elbow' + k], arm[1], 27);
    p['knee' + k] = go({ x: hip.x + x * 4 * dir, y: hip.y }, leg[0], 36);
    p['foot' + k] = go(p['knee' + k], leg[1], 34);
  }
  const hands = { x: (p.handL.x + p.handR.x) / 2, y: (p.handL.y + p.handR.y) / 2 };
  const o = seat ? { ...hip } : hang ? hands : { x: 0, y: Math.max(p.footL.y, p.footR.y) + 8 };
  for (const q of Object.values(p)) if (q && q.y !== undefined) { q.x -= o.x; q.y -= o.y; }
  return p;
}

export const move = (p, x, y) => {
  const q = { face: p.face, floorY: p.floorY };
  for (const [k, v] of Object.entries(p)) if (v?.x !== undefined) q[k] = { x: v.x + x, y: v.y + y };
  return q;
};

// Đứng thẳng, tay buông thõng
export const stand = (dir, now) => {
  const b = Math.sin(now / 480) * 1.5;
  return figure(dir, { lean: 1 + b * 0.5, armF: [-8 - b, 6], armB: [12 + b, 22], legF: [-5, -6], legB: [8, 3] });
};
// Ngồi trên mép mỏm đất: đùi nằm trên mặt đất, cẳng chân thả xuống mép và đung đưa, một tay chống ra sau
export const sit = (dir, now) => {
  const s = Math.sin(now / 420) * 9;
  return figure(dir, { seat: true, lean: -6 + s * 0.1, armF: [30, 62], armB: [-34, -14], legF: [84, 4 + s], legB: [90, 6 - s] });
};
// Nhảy từ dây lên bờ: co gối, hai tay đưa ra trước
const leap = (dir) => figure(dir, { lean: 14, armF: [70, 100], armB: [110, 130], legF: [80, -10], legB: [40, -50] });
export const walk = (dir, t) => {
  const [w, c] = [Math.sin(t), Math.cos(t)];
  return figure(dir, {
    lean: 6, armF: [-6 - 22 * w, 14 - 14 * w], armB: [10 + 22 * w, 34 + 14 * w],
    legF: [26 * w - 3, 26 * w - 5 - 28 * Math.max(0, c)], legB: [-26 * w + 4, -26 * w + 2 - 28 * Math.max(0, -c)],
  });
};
// Trèo: tay với, chân co so le nhau
export const climb = (dir, t) => {
  const w = Math.sin(t);
  return figure(dir, { lean: 6, armF: [128 + 30 * w, 158 + 14 * w], armB: [128 - 30 * w, 158 - 14 * w], legF: [62 - 32 * w, -22 + 6 * w], legB: [62 + 32 * w, -22 - 6 * w] });
};
// Bắn dây. k: 0 thu tay lấy đà, 1 duỗi thẳng tay
export const shoot = (dir, k) => figure(dir, {
  lean: -8 + 20 * k, armF: [-40 - 10 * k, 30 - 30 * k], armB: [30 + 72 * k, 130 - 28 * k], legF: [-24 - 6 * k, -30], legB: [30 + 8 * k, 4],
});
// Treo mình trên dây, người ngả ra sau, chân co về trước
export const hang = (dir, now) => {
  const s = Math.sin(now / 260) * 5;
  return figure(dir, { hang: true, lean: -12 + s, armF: [160, 178], armB: [172, 186], legF: [58 + s, 6], legB: [36 - s, -26] });
};

// Dáng ở giữa p và q (đã đặt vào chỗ), để chuyển dáng không bị giật
const mix = (p, q, k) => {
  const o = { ...q };
  for (const [n, v] of Object.entries(q)) if (v?.x !== undefined) o[n] = { x: p[n].x + (v.x - p[n].x) * k, y: p[n].y + (v.y - p[n].y) * k };
  return o;
};

export const drawMan = (g, p, x, y) => drawStickNodes(g, move(p, x, y), 'toyohiro');

// Dây cáp từ a tới b, đầu b có móc
export function drawCable(g, a, b, sag = 0) {
  const pts = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    pts.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t + sag * 4 * t * (1 - t) });
  }
  g.lineStyle(5, 0x3b3552, 1);
  g.strokePoints(pts, false);
  g.lineStyle(1.6, 0xb4b8cc, 1);
  g.strokePoints(pts.map((p) => ({ x: p.x, y: p.y - 1.2 })), false);
  const q = pts[15];
  const n = Math.hypot(b.x - q.x, b.y - q.y) || 1;
  const [c, s] = [(b.x - q.x) / n, (b.y - q.y) / n];
  begin(g, b.x, 1);
  ITEMS.toyohiro.cableHook((x, y) => ({ x: b.x + (x - 8) * c - y * s, y: b.y + (x - 8) * s + y * c }));
}

// ---------- Đường đi của hắn trong cột ----------
// Mỗi chặng: { kind, x0, y0, x1, y1, dir, ms }. side: bắn dây ra bên nào (1 phải, -1 trái)
const routes = {};
function route(side) {
  if (routes[side]) return routes[side];
  const out = [];
  const leg = (y, s) => CX + s * (half(y) - 26); // chỗ bám trên chân cột
  let [x, y] = [CX, FLOOR];
  const walkTo = (to) => {
    out.push({ kind: 'walk', x0: x, y0: y, x1: to, y1: y, dir: Math.sign(to - x), ms: (Math.abs(to - x) / TUNE.man.walk) * 1000 });
    x = to;
  };
  DECKS.forEach((deck, i) => {
    const s = i % 2 ? -side : side;
    walkTo(leg(y, s));
    out.push({ kind: 'climb', x0: x, y0: y, x1: leg(deck, s), y1: deck, dir: s, ms: ((y - deck) / TUNE.man.climb) * 1000 });
    [x, y] = [leg(deck, s), deck];
    out.push({ kind: 'rest', x0: x, y0: y, x1: x, y1: y, dir: -s, ms: TUNE.man.rest });
  });
  if (Math.sign(x - CX) !== side) walkTo(leg(y, side));
  routes[side] = { legs: out, ms: out.reduce((n, q) => n + q.ms, 0) };
  return routes[side];
}
function placeOn(side, u) {
  const { legs } = route(side);
  let q = legs[0];
  let left = u;
  for (q of legs) {
    if (left <= q.ms) break;
    left -= q.ms;
  }
  const k = Math.min(1, left / q.ms);
  return { ...q, x: q.x0 + (q.x1 - q.x0) * k, y: q.y0 + (q.y1 - q.y0) * k };
}
const cableFrom = (side) => ({ x: CX + side * (half(-10) + 6), y: -8 });
const cableTo = (side) => ({ x: BANK.x[side > 0 ? 1 : 0], y: BANK.y });
const SAG = 16;
const along = (side, t) => {
  const [a, b] = [cableFrom(side), cableTo(side)];
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t + SAG * 4 * t * (1 - t) };
};
const SLIDE_END = 0.7; // buông dây lúc chân ngang mặt bờ
const lip = (side) => CX + side * (PERCH.x - 36); // mép tảng đá phía cột
const seatX = (side) => lip(side) + side * 16;
const clamp01 = (v) => Math.max(0, Math.min(1, v));

// ---------- Ai đang ở trong cột ----------
const depth = (f) => half(Math.min(FLOOR, f.torso.position.y)) - Math.abs(f.x - CX); // cách mép bao xa (dương: ở trong)
const isIn = (f, was) => f.torso.position.y > NECK && depth(f) > (was ? -TUNE.steel.edge : 0);

function steelStep(r, s, dt) {
  const { scene } = r;
  const now = r.fighters.map((f, i) => f.hp > 0 && isIn(f, s.in[i]));
  const any = now.some(Boolean);
  if (any) s.victim = -1;
  else if (s.armed && s.victim < 0) {
    // Vừa trống: người ra sau cùng (ra cùng lúc thì người còn gần cột hơn)
    const live = r.fighters.map((_, i) => i).filter((i) => r.fighters[i].hp > 0);
    const left = live.filter((i) => s.in[i]);
    s.victim = (left.length ? left : live).reduce((a, b) => (depth(r.fighters[a]) > depth(r.fighters[b]) ? a : b));
    scene.popText(r.fighters[s.victim], 'TURNING TO STEEL!', '#dfe6f5');
    sfx(scene, 'steel_warn', r.fighters[s.victim].x);
  }
  s.in = now;
  // TEAM BATTLE: người đang hoá thép đã chết mà trận chưa xong: cột nhả ra, hắn quay lại từ đầu, không bắt tiếp người khác ngay
  if (s.victim >= 0 && r.fighters[s.victim].hp <= 0) Object.assign(s, { victim: -1, armed: false });
  r.fighters.forEach((f, i) => {
    if (f.downAt) return; // tượng thép thì giữ nguyên là thép
    const on = i === s.victim;
    s.steel[i] = clamp01((s.steel[i] || 0) + (on ? dt / TUNE.steel.ms : -dt / TUNE.steel.melt));
    f.mods.speed *= 1 - TUNE.steel.slow * s.steel[i];
    if (on && s.steel[i] >= 1) turnToSteel(scene, f);
  });
}

// Thành tượng thép: đứng nguyên dáng, hết trận
function turnToSteel(scene, f) {
  f.releaseGrip();
  if (f.heldBy) f.heldBy.releaseGrip();
  f.hp = 0;
  sfx(scene, 'steel_turn', f.x);
  f.stunUntil = Infinity;
  f.freeze(scene.now, 1e9, 0xaab4ca);
  scene.burst(f.x, f.torso.position.y, 34, 0xdfe6f5);
  scene.fell(f);
}

// ---------- Hình ----------
function drawToyohiro(g, s, now) {
  const { side } = s;
  if (s.phase === 'in') {
    const q = placeOn(side, s.u);
    if (s.u <= 0) return drawMan(g, stand(side, now), q.x, q.y);
    const { dir } = q;
    if (q.kind === 'walk' && s.idle) return drawMan(g, stand(dir, now), q.x, q.y); // đang bám chân cột thì cứ bám yên ở đó
    if (q.kind === 'walk') return drawMan(g, walk(dir, s.u / 95), q.x, q.y);
    if (q.kind === 'rest') return drawMan(g, stand(dir, now), q.x, q.y);
    // Bám chân cột: người lui vào trong một chút để tay vừa tới thanh thép
    return drawMan(g, climb(dir, s.u / 130), q.x - dir * 14, q.y);
  }
  const [a, b] = [cableFrom(side), cableTo(side)];
  if (s.phase === 'shoot') {
    const q = placeOn(side, 1e9);
    const k = clamp01((s.t - TUNE.man.wind) / TUNE.man.fly);
    if (k > 0) drawCable(g, a, along(side, k), SAG * k);
    return drawMan(g, shoot(side, clamp01((s.t - TUNE.man.wind + 90) / 90)), q.x - side * 16, q.y);
  }
  if (s.phase === 'slide') {
    const e = clamp01(s.t / TUNE.man.slide);
    const p = along(side, (0.35 * e + 0.65 * e * e) * SLIDE_END);
    drawCable(g, a, b, SAG);
    return drawMan(g, hang(side, now), p.x, p.y);
  }
  // Ở ngoài: nhảy lên mỏm đất, quay lại ngồi xuống mép nhìn về cột; tới lúc về thì đứng dậy, nhảy xuống đi bộ
  const x = seatX(side);
  const up = move(stand(-side, now), x, BANK.y);
  const down = move(sit(-side, now), x, BANK.y - 8);
  const ease = (v) => { const k = clamp01(v); return k * k * (3 - 2 * k); };
  if (s.phase === 'out') {
    const back = 1 - clamp01((s.t - TUNE.man.hop) / 500);
    if (back > 0) drawCable(g, a, along(side, back), SAG * back); // dây thu về
    if (s.t < TUNE.man.hop) {
      const k = s.t / TUNE.man.hop;
      const p = along(side, SLIDE_END);
      const from = move(hang(side, now), p.x, p.y);
      const mid = move(leap(side), p.x + (x - p.x) * k, BANK.y - Math.sin(k * Math.PI) * 46);
      return drawStickNodes(g, k < 0.3 ? mix(from, mid, ease(k / 0.3)) : k > 0.75 ? mix(mid, move(stand(side, now), x, BANK.y), ease((k - 0.75) / 0.25)) : mid, 'toyohiro');
    }
    return drawStickNodes(g, mix(up, down, ease((s.t - TUNE.man.hop - 200) / TUNE.man.sit)), 'toyohiro');
  }
  if (s.t < TUNE.man.sit) return drawStickNodes(g, mix(down, up, ease(s.t / TUNE.man.sit)), 'toyohiro');
  if (held(s)) return drawMan(g, stand(-side, now), s.x, FLOOR);
  return drawMan(g, walk(-side, s.t / 95), s.x, groundAt(s));
}

// Đi bộ về: hết bờ đất thì nhảy xuống
function groundAt(s) {
  const d = (lip(s.side) - s.x) * s.side; // đã ra khỏi bờ bao xa
  return d <= 0 ? BANK.y : Math.min(FLOOR, BANK.y + (d / 60) ** 2 * (FLOOR - BANK.y));
}

// Đang đi về mà có người hoá thép: hắn đứng lại xem, không vào cứu
const held = (s) => s.victim >= 0 && groundAt(s) === FLOOR;

// Super Fly đang đòi người: viền sáng chạy dọc hai chân cột
function drawGrip(g, s, now) {
  const a = 0.35 + 0.25 * Math.sin(now / 180);
  const top = -65;
  for (const side of [-1, 1]) {
    for (const [w, k] of [[16, 0.35], [6, 1]]) {
      g.lineStyle(w, 0xd9a8ff, a * k);
      g.lineBetween(CX + side * half(FLOOR), FLOOR - 20, CX + side * half(top), top);
    }
  }
}

// Vòng đếm trên đầu người đang hoá thép
function drawTimer(g, f, k) {
  const p = f.head.position;
  const [x, y] = [p.x, p.y - 82];
  g.lineStyle(9, 0x14081f, 0.8);
  g.beginPath();
  g.arc(x, y, 15, 0, Math.PI * 2);
  g.strokePath();
  g.lineStyle(5, k > 0.6 ? 0xff6a5a : 0xdfe6f5, 1);
  g.beginPath();
  g.arc(x, y, 15, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - k));
  g.strokePath();
}

export const towerman = {
  tunes: { towerman: TUNE, towerecho: ECHO },
  init() {
    return { phase: 'in', side: Math.random() < 0.5 ? 1 : -1, u: 0, t: 0, wait: 0, idle: true, x: 0, in: [], armed: false, victim: -1, steel: [], ...echoInit() };
  },

  update(r, s, dt) {
    if (r.scene.over) return;
    echoUpdate(r, s, dt);
    if (r.scene.over) return;
    steelStep(r, s, dt);
    if (r.scene.over || r.scene.rewind) return;
    const any = s.in.some(Boolean);
    const { ms } = route(s.side);
    s.t += dt;
    if (s.phase === 'in') {
      s.wait = Math.max(0, s.wait - dt);
      s.idle = !any || s.wait > 0; // cột trống thì hắn đứng nguyên tại chỗ, có người vào lại trèo tiếp
      if (!s.idle) s.u += dt;
      if (s.u >= ms) {
        Object.assign(s, { phase: 'shoot', t: 0 });
        sfx(r.scene, 'cable_shoot', CX, { delay: TUNE.man.wind });
      }
    } else if (s.phase === 'shoot') {
      if (!any) Object.assign(s, { phase: 'in', u: ms - 1 }); // cột vừa trống: hắn không ra được nữa
      else if (s.t >= TUNE.man.wind + TUNE.man.fly) {
        Object.assign(s, { phase: 'slide', t: 0, armed: true });
        sfx(r.scene, 'cable_slide', CX + s.side * 100);
        r.fighters.forEach((f, i) => s.in[i] && r.scene.popText(f, 'TRAPPED!', '#e3b8ff'));
      }
    } else if (s.phase === 'slide') {
      if (s.t >= TUNE.man.slide) Object.assign(s, { phase: 'out', t: 0, x: seatX(s.side) });
    } else if (s.phase === 'out') {
      if (s.t >= TUNE.man.stayOut && s.victim < 0) Object.assign(s, { phase: 'back', t: 0 });
    } else if (s.t >= TUNE.man.sit && !held(s)) {
      s.x -= (s.side * TUNE.man.walk * dt) / 1000;
      if (Math.abs(s.x - CX) < half(FLOOR)) s.armed = false; // hắn vào lại: ai cũng được ra
      if (!s.armed) s.victim = -1;
      if ((s.x - CX) * s.side <= 0) Object.assign(s, { phase: 'in', u: 0, wait: TUNE.man.wait, side: Math.random() < 0.5 ? 1 : -1 });
    }
  },

  back(g, r, s, now) {
    r.fighters.forEach((f, i) => (f.steel = s.steel[i] || 0));
    if (s.armed) drawGrip(g, s, now);
    drawToyohiro(g, s, now);
  },

  front(g, r, s) {
    echoDraw(g, r, s);
    if (s.victim >= 0 && !r.scene.over) drawTimer(g, r.fighters[s.victim], s.steel[s.victim]);
  },

  // Lúc hắn sắp thoát thì camera lùi ra cho thấy
  focusY(s) {
    if (s.phase === 'shoot') return 20;
    return s.phase === 'slide' ? along(s.side, clamp01(s.t / TUNE.man.slide) * SLIDE_END).y + 60 : null;
  },

  // Máy: đang hoá thép thì chạy vào cột; đối thủ đang hoá thép thì đừng vào cứu; bị nhốt thì đừng ra
  advise(r, s, f) {
    const dodge = echoAdvise(r, s, f);
    if (dodge) return dodge;
    const me = r.fighters.indexOf(f);
    const foe = f.opponent;
    const them = r.fighters.indexOf(foe);
    const home = Math.sign(CX - f.x) || 1;
    if (s.victim === me) return { move: home, hold: true };
    if (s.victim >= 0 && isFoe(r.fighters[s.victim], f)) return depth(f) > -110 ? { move: -home } : null;
    if (s.armed && s.in[me]) {
      if (s.in[them]) return depth(f) < depth(foe) ? { move: -home } : null; // cả hai ở trong: ai gần mép thì tranh ra trước
      return depth(f) < 70 ? { move: home } : null;
    }
    if (s.phase === 'shoot' && s.in[me]) return { move: -home };
    return null;
  },
};
