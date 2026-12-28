import Phaser from 'phaser';
import { TUNE as R } from './rules.js';
import { eyeOn } from './splitview.js';

// Bị đánh bay, dính tường, vết nứt. Mẫu: Kakyoin bị The World đấm (design/ghi-chu/bi-danh-bay.md).
// Đường bay như ngoài đời (mẫu: design/ghi-chu/bi-danh-bay.md, phần Đường bay): cú đánh chỉ cho một tốc độ ban đầu, sau đó chỉ còn trọng lực và chút sức cản không khí,
// nên luôn là một vòng cung. Đòn mạnh (lực từ hit.strong) văng chếch lên; đập đủ mạnh vào tường, đất thì dính lại, để vết nứt.
// Đòn yếu hơn: bay vòng cung ngắn. Mất điều khiển tối đa hit.lock, sau đó đang trên không vẫn lái, đánh được.
const M = Phaser.Physics.Matter.Matter;
const { Clamp, Linear } = Phaser.Math;
const Wrap = Phaser.Math.Angle.Wrap;
const RUSH = 320; // đòn mạnh: dáng còn căng hết cỡ theo lực trong bấy lâu (f.flyGo, chỉ là dáng và hiệu ứng), rồi ngả dần theo đường rơi
const LOOSE = 120; // bay được bấy lâu thì dáng bắt đầu ngả theo đường cong
const SLIDE = 0.93; // chân chạm đất thì trượt chậm dần (mỗi khung)

// Trạng thái phải lưu để Mandom tua lại được (Fighter: STATE, TIMERS)
export const FLIGHT_STATE = ['flyDir', 'flyX', 'flyY', 'flyV', 'flyVx', 'flyGo', 'flyStrong', 'flyBlood', 'flyKo', 'flyCut', 'flyArc', 'stickX', 'stickY', 'stickSide'];
export const FLIGHT_TIMERS = ['flyFrom', 'landAt', 'stickFrom'];

export function newFlight(f) {
  f.flyFrom = 0; // bị đánh bay từ lúc này (0: không)
  f.flyDir = 1;
  f.flyX = 1; // hướng lực (dài 1)
  f.flyY = 0;
  f.flyV = 0; // tốc độ lúc vừa bị đánh
  f.flyVx = 0; // tốc độ ngang khung trước: lúc chạm tường thì thân đã bị hãm lại rồi
  f.flyGo = false; // vừa bị đòn mạnh đánh bay, chưa bắt đầu rơi
  f.flyStrong = false;
  f.flyBlood = false; // kéo theo dải máu từ bụng
  f.flyKo = false; // đòn kết liễu mạnh: còn giữ dáng bay tới khi hết đà hay hết dính tường, rồi mới oặt
  f.flyCut = false; // chạm đất thì hết choáng sớm
  f.flyArc = false; // còn bay theo vòng cung của cú đánh, kể cả khi đã hết choáng (glide)
  f.landAt = 0;
  f.stickFrom = 0; // đang dính tường từ lúc này
  f.stickX = f.stickY = 0;
  f.flyWall = 0; // sẽ đập vào mép màn hình ở x này (0: không). Không lưu vào bản tua: tua xong khung hình đã khác
  f.stickSide = 0; // tường bên nào (-1 trái, 1 phải, 0 mặt đất hay trần)
}

// Bắt đầu bay với vận tốc vx, vy. o: { strong, blood, stun }
export function blowAway(f, vx, vy, now, o = {}) {
  if (f.scene.noKnock && f.hp > 0) {
    // Trang chỉnh số, nút Tắt knockback: chỉ khựng tại chỗ
    f.slamUntil = 0;
    f.staggerUntil = now + R.hit.stagger;
    return;
  }
  const v = Math.hypot(vx, vy) || 1;
  Object.assign(f, {
    flyFrom: now, flyDir: Math.sign(vx) || f.face, flyX: vx / v, flyY: vy / v, flyV: v, flyVx: vx,
    flyGo: !!o.strong, flyStrong: !!o.strong, flyBlood: !!(o.strong && o.blood), flyKo: !!o.strong && f.hp <= 0, flyCut: !o.stun, flyArc: true, landAt: 0, stickFrom: 0,
  });
  for (const p of f.parts) {
    M.Body.setVelocity(p, { x: vx, y: vy });
    M.Body.setAngularVelocity(p, 0);
  }
  f.stunUntil = f.hp > 0 ? now + (o.stun || R.hit.lock) : Infinity;
  f.flyWall = o.strong ? screenWall(f, vx, vy) : 0;
}

// ---------- Đập vào mép màn hình ----------
// Map rộng nên hiếm khi bay tới tường thật: bay đủ nhanh (hit.edgeSpeed) thì mép khung hình đang thấy cũng là tường.
// Chỉ tính khi vòng cung với tới mép trước lúc rơi xuống đất; từ đó tới lúc đập xong camera đứng yên theo chiều ngang (GameScene.updateCamera).
function screenWall(f, vx, vy) {
  const { scene } = f;
  const dir = Math.sign(vx);
  if (f.lay || scene.lay) return 0; // đang đứng ngang (src/gravity.js): chỉ đập vào mặt thật
  if (Math.abs(vx) < R.hit.edgeSpeed || !scene.camView || scene.split?.k || scene.stage.camera) return 0;
  const eye = eyeOn(scene, f);
  const wall = eye.x + dir * eye.hw;
  const far = (wall - f.x) * dir;
  if (far <= 0 || wall <= 1 || wall >= scene.worldW - 1) return 0; // mép map đã là tường sẵn
  const high = Math.max(0, f.floorY - f.torso.position.y - 60);
  const air = (Math.sqrt(vy * vy + 2 * R.move.gravity * high) - vy) / R.move.gravity; // bay được mấy khung hình
  if (Math.abs(vx) * air * 0.92 < far - 40) return 0;
  const { gimmick, s } = scene.stage;
  return gimmick?.opens?.(s, f, wall) ? 0 : wall;
}

// Còn đang bay tới mép màn hình, hay đang dính ở đó. Hết thì camera chạy lại như thường
export function facingEdge(f, now) {
  if (!f.flyWall) return false;
  const { scene } = f;
  const v = f.torso.velocity.x * f.flyDir;
  const stuck = f.stickFrom > 0 || !!scene.slamFx?.some((q) => q.f === f);
  const coming = now <= f.slamUntil && v >= R.life.slamSpeed && !(now - f.slamFrom > 120 && f.isGrounded());
  const ok = (stuck || coming) && !f.halted && !f.frozenUntil && !f.heldBy && !scene.rewind && !scene.split?.k && !scene.stage.camera;
  if (!ok) f.flyWall = 0;
  return ok;
}

// Mỗi khung (Fighter.update), kể cả lúc đã hết choáng mà còn đang văng nhanh
export function hitScreenEdge(f, now) {
  if (!f.flyWall || now > f.slamUntil || f.mods.sleep) return;
  const v = f.torso.velocity.x;
  if (v * f.flyDir < R.life.slamSpeed || (f.flyWall - f.x) * f.flyDir >= 30 + Math.abs(v)) return;
  f.scene.smash(f, f.flyWall, f.torso.position.y, f.flyDir, Math.abs(v), true);
  // không có tường thật chặn lại
  for (const p of f.parts) M.Body.setVelocity(p, { x: 0, y: p.velocity.y });
  f.flyVx = 0;
  f.flyArc = false;
}

// Người có sức cản không khí riêng khá lớn (frictionAir, cho lúc nhảy); đang bị đánh văng thì bù lại, chỉ còn cản bằng hit.air.
// Bù cả ngang lẫn dọc, nếu không đà ngang mất nhanh: người vọt thẳng rồi rơi thẳng đứng chứ không ra vòng cung
function coast(f) {
  const ts = f.scene.matter.world.engine.timing.timeScale; // cú hạ gục chiếu chậm thì gió cản cũng chậm theo
  for (const p of f.parts) {
    const k = R.hit.air ** ts / (1 - p.frictionAir * ts);
    M.Body.setVelocity(p, { x: p.velocity.x * k, y: p.velocity.y * k });
  }
}

// Hết choáng mà còn trên không: vẫn đi nốt vòng cung, tới khi chạm đất hay người chơi tự lái (Fighter.update gọi mỗi khung)
export function glide(f, move) {
  if (move || f.hp <= 0 || f.heldBy || f.mods.sleep || f.isGrounded()) f.flyArc = false;
  else coast(f);
}

export const isFlying = (f) => f.flyGo || f.stickFrom > 0;

// Mỗi khung lúc đang bị đánh bay
export function stepFlight(f, now) {
  if (f.mods.sleep || f.heldBy || !f.isStunned(now) || (f.hp <= 0 && !f.flyKo)) return endFlight(f);
  if (f.stickFrom) {
    if (now - f.stickFrom >= (f.flyKo ? R.hit.koStick : f.stickSide ? R.hit.stickWall : R.hit.stick)) return f.flyKo ? endFlight(f) : void (f.stickFrom = 0);
    const T = f.torso.position;
    for (const p of f.parts) M.Body.setVelocity(p, { x: p.velocity.x * 0.5, y: p.velocity.y * 0.5 - R.move.gravity });
    M.Body.setVelocity(f.torso, { x: (f.stickX - T.x) * 0.4, y: (f.stickY - T.y) * 0.4 - R.move.gravity });
    return;
  }
  const t = now - f.flyFrom;
  const v = f.torso.velocity;
  const tick = (ms) => Math.floor(now / ms) !== Math.floor((now - 17) / ms);
  // Hai mép map: tay chân hay lưng chạm trước cũng tính là đập tường
  const edge = v.x > 0 ? f.scene.worldW : 0;
  if (f.flyStrong && now <= f.slamUntil && Math.abs(edge - f.x) < 30 + Math.abs(v.x)) f.scene.smash(f, edge, f.torso.position.y, Math.sign(v.x), Math.max(Math.abs(v.x), Math.abs(f.flyVx)));
  f.flyVx = v.x;
  if (f.flyGo) {
    // Bị nện xuống: bục một chiều không có thân vật lý nên tự xét ở đây (mặt đất cũng vậy, chắc ăn hơn va chạm)
    // Chân chạm đất trước thì để người gập xuống sát đất rồi mới tính
    const T = f.torso.position;
    const top = f.scene.terrain.topUnder(f, T.x, T.y + 34, Math.max(0, v.y));
    if (f.flyY > 0.35 && (T.y + 34 + v.y >= top || (t > 100 && f.isGrounded()))) f.scene.smash(f, T.x, Math.min(top, f.floorY), 0, f.flyV * f.flyY);
    if (t > RUSH || (v.y > 2 && f.flyY <= 0.35)) f.flyGo = false;
  }
  const down = f.isGrounded() && t > 70 && v.y > -2 && !(f.flyGo && f.flyY <= 0.35);
  if (!down) {
    coast(f);
    const speed = Math.hypot(v.x, v.y);
    if (tick(f.flyStrong ? 25 : 45) && speed > 6) f.scene.streak(f.x, f.torso.position.y, v, f.flyStrong ? speed / 14 : 0.7);
  } else if (!f.landAt) {
    f.landAt = now;
    f.flyArc = false;
    if (f.flyKo) return endFlight(f); // rơi xuống đất trước khi tới tường: gục luôn
    if (f.flyCut) f.stunUntil = Math.min(f.stunUntil, now + R.hit.land);
    f.scene.puff(f.x, f.floorY - 2);
  } else if (tick(50) && Math.abs(v.x) > 2.5) f.scene.puff(f.x + f.flyDir * 14, f.floorY - 2);
}

function endFlight(f) {
  f.flyFrom = f.stickFrom = 0;
  f.flyGo = f.flyKo = false;
  f.flyVx = 0;
}

// Đập vào tường hay mặt đất: dính lại một nhịp
export function stickTo(f, side, now) {
  if (!f.flyFrom || !f.isStunned(now)) return;
  f.flyGo = f.flyArc = false;
  f.stickFrom = now;
  f.stickSide = side;
  f.stickX = f.torso.position.x;
  f.stickY = f.torso.position.y;
}

// Góc của thân (cổ ở hướng dx, dy so với hông) và của tay chân (đầu dưới ở hướng dx, dy)
const upAngle = (d) => Math.atan2(d.x, -d.y);
const limbAngle = (d) => Math.atan2(-d.x, d.y);
const mixAngle = (a, b, k) => a + Wrap(b - a) * k;

// Dáng lúc bay: lưng và bụng bị lực kéo đi trước, đầu gục, tay chân duỗi lại về phía kẻ đánh.
// Dính tường: đầu cúi, tay buông, chân chùng xuống. Chạm đất: khuỵu gối, chúi người ghì lại.
export function poseFlight(f, now, grounded) {
  const v = f.torso.velocity;
  if (f.landAt && grounded && !isFlying(f)) return poseLanding(f, now);
  let [ux, uy] = [f.flyX, f.flyY];
  const loose = f.stickFrom ? 0 : f.flyStrong ? Clamp((now - f.flyFrom - LOOSE) / 380, 0, 1) : Clamp((now - f.flyFrom) / 400, 0, 1);
  const len = Math.hypot(v.x, v.y);
  if (loose && (!f.flyGo || f.flyY <= 0.35) && len > 2) {
    // Ngả dần theo đường cong: lên thì ngửa, qua đỉnh thì chúi theo đường rơi
    ux = Linear(ux, v.x / len, loose);
    uy = Linear(uy, v.y / len, loose);
  }
  const l = Math.hypot(ux, uy) || 1;
  const b = { x: -ux / l, y: -uy / l }; // về phía kẻ đánh
  const s = Math.abs(b.x) > 0.15 ? Math.sign(b.x) : -f.flyDir;
  const p = { x: s * b.y, y: -s * b.x }; // phía đầu
  const at = (a) => ({ x: p.x * Math.cos(a) + b.x * Math.sin(a), y: p.y * Math.cos(a) + b.y * Math.sin(a) });
  const back = (a) => ({ x: b.x * Math.cos(a) - p.x * Math.sin(a), y: b.y * Math.cos(a) - p.y * Math.sin(a) });
  const high = f.floorY - f.torso.position.y - 105; // sắp rơi xuống thì thu chân về
  const w = isFlying(f) ? 1 : (f.flyStrong ? 1 : 0.7) * (v.y > 0 ? Clamp(high / 90, 0.15, 1) : 1);
  const slump = f.stickFrom && f.stickSide ? Clamp((now - f.stickFrom) / 150, 0, 1) : 0;
  const sway = Math.sin((now - f.flyFrom) / 45) * 0.06;
  const k = 0.32;
  const set = (body, angle, rest) => f.spring(body, mixAngle(angle * w, rest, slump), k, 0.5);
  set(f.torso, upAngle(at(0.55)), s * 0.12);
  set(f.head, upAngle(at(1.15)), s * 0.75);
  for (const q of ['L', 'R']) {
    const o = q === 'L' ? 1 : -1;
    set(f['uLeg' + q], limbAngle(back(0.3 + o * 0.17 + sway)), -s * (0.5 + o * 0.15));
    set(f['lLeg' + q], limbAngle(back(0.08 + o * 0.12 - sway)), -s * 0.1);
    set(f['uArm' + q], limbAngle(back(0.05 + o * 0.3 - sway)), -s * 0.15 + o * 0.12);
    set(f['lArm' + q], limbAngle(back(-0.12 + o * 0.12 + sway)), -s * 0.3);
  }
}

function poseLanding(f, now) {
  const d = f.flyDir;
  const k = Clamp(1 - (now - f.landAt) / Math.max(1, R.hit.land + 60), 0, 1);
  const q = 0.75 * k;
  f.spring(f.torso, -d * 0.4 * k, 0.25, 0.6);
  f.spring(f.head, -d * 0.25 * k, 0.25, 0.6);
  for (const s of ['L', 'R']) {
    const o = s === 'L' ? 0.2 : -0.2;
    f.spring(f['uLeg' + s], -f.face * q + o, 0.3, 0.6);
    f.spring(f['lLeg' + s], f.face * q + o * 0.5, 0.3, 0.6);
    f.spring(f['uArm' + s], d * 0.7 * k + o, 0.2, 0.65);
    f.spring(f['lArm' + s], d * 0.9 * k + o, 0.2, 0.65);
  }
  f.holdUp(16 * k);
  for (const p of f.parts) M.Body.setVelocity(p, { x: p.velocity.x * SLIDE, y: p.velocity.y });
}

// Dải máu kéo dài từ bụng về phía kẻ đánh, mờ dần khi hết đà
const RIBBONS = [[-0.2, 1, 0xc4121f], [0.07, 0.75, 0x7d0912], [0.26, 0.9, 0xc4121f]];
export function drawRibbons(g, f, now) {
  if (!f.flyFrom || !f.flyBlood) return;
  const t = now - f.flyFrom;
  const alpha = f.flyGo ? 1 : 1 - (f.stickFrom ? now - f.stickFrom : t - RUSH) / 220;
  if (alpha <= 0) return;
  const T = f.torso.position;
  const hip = { x: T.x - Math.sin(f.torso.angle) * 12, y: T.y + Math.cos(f.torso.angle) * 12 };
  const base = Math.atan2(-f.flyY, -f.flyX);
  const N = 7;
  for (const [turn, size, color] of RIBBONS) {
    const long = Math.min(190, t * 1.1) * size;
    const a = base + turn;
    const pt = (i) => {
      const d = (i / N) * long;
      const wave = Math.sin(i * 1.1 - t / 38 + turn * 9) * 9 * (i / N);
      const wide = 5.5 * size * (1 - i / N);
      const [c, s] = [Math.cos(a), Math.sin(a)];
      const [x, y] = [hip.x + c * d - s * wave, hip.y + s * d + c * wave];
      return [x - s * wide, y + c * wide, x + s * wide, y - c * wide];
    };
    g.fillStyle(color, alpha * 0.95);
    for (let i = 0; i < N; i++) {
      const [ax, ay, bx, by] = pt(i);
      const [cx, cy, dx, dy] = pt(i + 1);
      g.fillTriangle(ax, ay, bx, by, cx, cy);
      if (i < N - 1) g.fillTriangle(bx, by, cx, cy, dx, dy);
    }
  }
}

// ---------- Vết nứt trên tường, mặt đất: scene.cracks, dữ liệu thuần nên tua được ----------
// Vết nứt chỉ nằm trên đúng bề mặt bị đập: ăn từ mặt đó vào trong, không lan ra không trung (người dùng chốt 2026-12-24).
// x, y: điểm nằm đúng trên mặt; nx, ny: từ mặt hướng ra ngoài; lo, hi: mặt đó còn dài tới đâu về hai phía (dọc theo mặt);
// on: tường của người chơi thứ mấy (tường Josuke dựng), vẽ đè lên tường đó và mất theo nó; bỏ trống: địa hình.
// deep: ăn sâu được bao nhiêu; rim: mép map, phần trong tường nằm ngoài màn hình nên chỉ rạn một dải mỏng sát mép.
const RIM = 13;
const DEEP = 74;

// Mặt bị đập ở gần (x, y); null: quanh đó không có mặt nào
function surfaceAt(scene, x, y, nx, ny) {
  const T = scene.terrain;
  const far = 9999;
  if (nx) {
    // Tường Josuke dựng
    for (const [on, f] of scene.fighters.entries()) {
      const p = f.joPlat;
      const w = f.jo?.wall;
      if (!p?.active || !w) continue;
      const face = w.x + (nx * p.w) / 2;
      if (Math.abs(face - x) > p.w * 0.8 || y < p.y - 40 || y > w.y + 20) continue;
      const cy = Clamp(y, p.y + 20, w.y - 20);
      const [a, b] = [p.y - cy, w.y - cy];
      return { x: face, y: cy, lo: nx > 0 ? a : -b, hi: nx > 0 ? b : -a, deep: p.w - 4, rim: false, on };
    }
    // Vách đứng của địa hình, hoặc hai mép map
    let best = { x: nx > 0 ? 0 : T.w, top: -far, bottom: T.h(nx > 0 ? 1 : T.w - 1), rim: true };
    let d = Math.abs(best.x - x);
    T.ground.forEach(([gx, gy], i) => {
      if (!i || T.ground[i - 1][0] !== gx) return;
      const before = T.ground[i - 1][1];
      if ((nx > 0 ? gy > before : gy < before) && y > Math.min(gy, before) - 20 && y < Math.max(gy, before) + 20 && Math.abs(gx - x) < Math.min(d, 70)) {
        best = { x: gx, top: Math.min(gy, before), bottom: Math.max(gy, before), rim: false };
        d = Math.abs(gx - x);
      }
    });
    if (d > 70) return null;
    const cy = Clamp(y, best.top, best.bottom);
    const [a, b] = [best.top - cy, best.bottom - cy];
    return { x: best.x, y: cy, lo: nx > 0 ? a : -b, hi: nx > 0 ? b : -a, deep: best.rim ? RIM : DEEP, rim: best.rim };
  }
  if (ny > 0) return { x, y, lo: -far, hi: far, deep: RIM, rim: true }; // trần
  const solid = T.solidTop(x, y - 30);
  const plat = T.platUnder(null, x, y - 30);
  if (plat && plat.y < solid) {
    if (Math.abs(plat.y - y) > 60) return null;
    const on = scene.fighters.findIndex((f) => f.joPlat === plat); // đỉnh tường Josuke dựng
    return { x, y: plat.y, lo: plat.x - plat.w / 2 - x, hi: plat.x + plat.w / 2 - x, deep: on < 0 ? 15 : 60, rim: false, ...(on < 0 ? {} : { on }) };
  }
  if (Math.abs(solid - y) > 60) return null;
  let [lo, hi] = [0, T.w];
  for (let i = 1; i < T.ground.length; i++) {
    const [[x0, y0], [x1, y1]] = [T.ground[i - 1], T.ground[i]];
    if (x0 === x1 && Math.abs(y1 - y0) > 4) x0 <= x ? (lo = x0) : (hi = Math.min(hi, x0));
  }
  return { x, y: solid, lo: lo - x, hi: hi - x, deep: DEEP, rim: false };
}

// speed: đập càng mạnh vết nứt càng to
// view: đập vào mép màn hình. Vết nứt bám theo mép đó (up: chỗ cao thấp trên màn hình, -1 tới 1), camera đi thì nó đi theo, không trôi ra giữa trời
export function addCrack(scene, x, y, nx, ny, speed, view) {
  const eye = view && eyeOn(scene, scene.fighters[0]);
  const at = view ? { x, y, lo: -9999, hi: 9999, deep: RIM, rim: true, view: true, up: (y - eye.y) / eye.hh } : surfaceAt(scene, x, y, nx, ny);
  if (!at) return;
  scene.cracks.push({ ...at, nx, ny, size: Clamp(speed / 18, 0.75, 1.6), seed: Math.random() * 100, age: 0 });
  if (scene.cracks.length > 8) scene.cracks.shift();
}

export function stepCracks(scene, dt) {
  for (const c of scene.cracks) c.age += dt;
  scene.cracks = scene.cracks.filter((c) => c.age < R.hit.crackMs && (c.on === undefined || scene.fighters[c.on].jo?.wall));
}

const rnd = (seed, i) => {
  const n = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453;
  return n - Math.floor(n);
};

export function drawCracks(g, scene, on) {
  for (const it of scene.cracks) {
    if (it.on !== on || (it.view && scene.split?.k)) continue;
    let c = it;
    if (it.view) {
      const eye = eyeOn(scene, scene.fighters[0]);
      c = { ...it, x: eye.x - it.nx * eye.hw, y: eye.y + it.up * eye.hh };
    }
    const alpha = Math.min(1, (1 - c.age / R.hit.crackMs) * 2);
    const grow = Math.min(1, 0.35 + c.age / 90);
    const flat = c.rim ? 0.16 : 0.75; // sát mép map: ép mỏng lại, chạy dọc theo mép
    const lift = c.rim ? RIM : 0; // đẩy dải nứt sát mép vào trong màn hình cho thấy được
    // (a, d): dọc theo mặt, ăn sâu vào trong; không bao giờ ra khỏi mặt
    const put = (a, d) => {
      const o = lift - d;
      return { a, d, x: c.x - c.ny * a + c.nx * o, y: c.y + c.nx * a + c.ny * o };
    };
    const ray = (ang, r) => put(Math.cos(ang) * r, Math.sin(ang) * r * flat);
    // Đoạn p → q bị cắt ở chỗ hết bề mặt; trả về đầu cuối thật, hoặc null
    const cut = (p, q) => {
      let k = 1;
      const [da, dd] = [q.a - p.a, q.d - p.d];
      if (q.a > c.hi) k = Math.min(k, (c.hi - p.a) / da);
      if (q.a < c.lo) k = Math.min(k, (c.lo - p.a) / da);
      if (q.d > c.deep) k = Math.min(k, (c.deep - p.d) / dd);
      if (q.d < 0) k = Math.min(k, p.d / -dd);
      return k >= 1 ? q : k <= 0 ? null : put(p.a + da * k, p.d + dd * k);
    };
    const line = (p, to, w0, w1) => {
      const q = cut(p, to);
      if (!q) return null;
      const l = Math.hypot(q.x - p.x, q.y - p.y) || 1;
      const [x, y] = [-(q.y - p.y) / l, (q.x - p.x) / l];
      g.fillTriangle(p.x + x * w0, p.y + y * w0, p.x - x * w0, p.y - y * w0, q.x + x * w1, q.y + y * w1);
      g.fillTriangle(p.x - x * w0, p.y - y * w0, q.x + x * w1, q.y + y * w1, q.x - x * w1, q.y - y * w1);
      return q === to ? q : null; // bị cắt thì thôi, không nứt tiếp
    };
    const n = 10;
    const angle = (i) => ((i + 0.15 + rnd(c.seed, i) * 0.7) / n) * Math.PI; // nửa vòng, chỉ phía trong mặt
    for (const [color, off, thick] of [[0xe8e0d4, 1.8, 0.8], [0x14081f, 0, 1]]) {
      g.fillStyle(color, alpha * (off ? 0.6 : 0.95));
      const deeper = (p) => put(p.a, p.d + off + 0.6);
      // Chỗ lõm ngay điểm va: mấy mảnh vỡ hình tam giác, đáy nằm trên mặt
      for (let i = 0; i < 5; i++) {
        const a = (i - 2) * 9 * c.size + (rnd(c.seed, i + 80) - 0.5) * 6;
        if (a - 6 < c.lo || a + 6 > c.hi) continue;
        const d = Math.min(c.deep, (5 + 9 * rnd(c.seed, i + 90)) * c.size * (c.rim ? 0.8 : 1));
        const [p, q, e] = [put(a - 6, off), put(a + 6, off), put(a + (rnd(c.seed, i + 95) - 0.5) * 8, d + off)];
        g.fillTriangle(p.x, p.y, q.x, q.y, e.x, e.y);
      }
      for (let i = 0; i < n; i++) {
        const a = angle(i);
        const r = (56 + rnd(c.seed, i + 20) * 66) * c.size * grow;
        const bend = (rnd(c.seed, i + 40) - 0.5) * 0.5;
        const [p, q, e] = [ray(a, 6 * c.size), ray(Clamp(a + bend, 0.03, 3.11), r * 0.5), ray(Clamp(a - bend * 0.4, 0.02, 3.12), r)].map(deeper);
        const mid = line(p, q, 2.2 * thick * c.size, 1.4 * thick * c.size);
        if (mid) line(mid, e, 1.4 * thick * c.size, 0.2);
        // Vòng nứt nối các tia
        if (i < n - 1 && rnd(c.seed, i + 60) > 0.25) line(deeper(ray(a, 28 * c.size * grow)), deeper(ray(angle(i + 1), 28 * c.size * grow)), 1.6 * thick, 1.1 * thick);
      }
    }
  }
}
