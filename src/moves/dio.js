// Cơ chế riêng của DIO (The World): Checkmate (ném dao), Blink (dịch chuyển). Luật: design/chi-tiet/dio.md.
// Dùng chung với Jotaro: MUDA! là ORA! (moves/jotaro.js), Muda Muda Rush là đấm liên hoàn (src/flurry.js), The World là dừng thời gian (src/timestop.js).
// Trạng thái là dữ liệu thuần: đòn đang ra nằm trong f.attack (knives, blink), dao là vật bay kind 'knife' nên Mandom tua lại được.
import { tuned } from '../specials.js';
import { hash } from '../barrage.js';
import { inFlurry, mix, out3, seg, standLegs, startFlurry, turnAim, unit } from '../flurry.js';
import { begin } from '../figures/core.js';
import { px } from '../figures/props.js';
import { ITEMS } from '../figures/stick/index.js';
import { negFlash } from '../timestop.js';
import { startCast } from './jotaro.js';

const ARM = 52; // tay The World dài bấy nhiêu (Fighter.js STAND_ARM)
const FEET = 105; // từ giữa thân tới bàn chân lúc đứng

// ===================== SỐ LIỆU DIO (chỉnh ở đây) =====================
// Đơn vị: ms = mili giây (1000 = 1 giây). damage: máu bị trừ (máu gốc: life.hp trong src/rules.js). knock: lực hất văng.
// Bản dev: gõ TUNE.dio trong Console để xem và đổi thử ngay trong trận.
export const TUNE = {
  // MUDA! (chiêu thường): The World co tay lấy đà rồi đấm một cú nặng, trúng thì đánh bay. Giống hệt ORA! của Jotaro
  basic: {
    kind: 'punch', name: 'MUDA!', ora: true, // kiểu chiêu và tên: đừng đổi
    damage: 15, // trúng người hay Stand của họ
    knock: 18, // lực đánh bay, bay theo hướng đấm
    reach: 122, // cả Stand lao tới, nắm đấm với xa bấy nhiêu tính từ chỗ Stand đứng
    lunge: 12, // DIO nhoài tới
    windup: 200, // lấy đà (ms)
    active: 200, // nắm đấm có hiệu lực bấy lâu (ms)
    lag: 400, // thu tay (ms)
    cooldown: 2500, // hồi chiêu (ms)
  },
  // Breaker: thay cho MUDA! khi DIO đang dừng thời gian. Giơ nắm đấm quá đầu gồng lâu rồi giáng một cú cực nặng. Không đủ giờ gồng thì ra MUDA! như thường
  heavy: {
    kind: 'punch', name: 'Breaker', ora: true, heavy: 'BREAKER!', // kiểu chiêu, tên và chữ hiện lúc trúng: đừng đổi
    damage: 50, // trúng người hay Stand của họ, dồn lại tới lúc hết dừng
    knock: 24, // lực đánh bay khi hết dừng
    reach: 132, // tầm nắm đấm, tính từ chỗ Stand đứng
    lunge: 14, // DIO nhoài tới
    windup: 900, // gồng, đứng yên (ms)
    active: 200, // nắm đấm có hiệu lực bấy lâu (ms)
    lag: 500, // thu tay (ms)
    cooldown: 5000, // hồi chung với MUDA!, nên mỗi lần dừng thời gian thường chỉ kịp một cú (ms)
  },
  // Muda Muda Rush: đấm liên hoàn, trúng thì đối thủ choáng tại chỗ, cú cuối đánh bay. KHÔNG chặn vật bay. Chỉ đòn mạnh cắt được
  rush: {
    cooldown: 8000, // hồi chiêu, tính từ lúc tung (ms)
    range: 135, // máy chỉ tung khi đối thủ trong tầm này
    windup: 200, // lấy đà (ms)
    ms: 2000, // đấm bấy lâu (ms)
    hits: 15, // số cú tính sát thương
    damage: 3, // sát thương mỗi cú (15 cú là 45)
    knock: 18, // lực hất văng của cú cuối
    reach: 150, // với tới bấy nhiêu, tính từ thân DIO
    half: 46, // vùng đấm rộng mỗi bên
    walk: 0.3, // lúc đấm: tốc độ đi nhân với số này
    turn: 400, // đẩy joystick lúc đang đấm: loạt đấm xoay theo nhanh bấy nhiêu (độ mỗi giây); cú cuối thì chốt hướng
    lag: 260, // thu tay (ms)
  },
  // Checkmate: đứng yên, The World ném dao xoè quạt, lượt sau đổi hướng được. Đang dừng thời gian thì khỏi chờ hồi, dao bay một đoạn rồi treo lại
  knives: {
    cooldown: 12000, // hồi chiêu, tính từ lúc tung; lúc đang dừng thời gian thì ném liên tục được (ms)
    range: 620, // máy chỉ ném khi đối thủ trong tầm này
    windup: 250, // lấy đà (ms)
    volleys: 2, // số lượt ném
    gap: 350, // hai lượt cách nhau (ms)
    count: 5, // số dao mỗi lượt
    fan: 30, // quạt xoè rộng bấy nhiêu độ
    turn: 900, // giữa hai lượt, đẩy joystick thì xoay hướng ném nhanh bấy nhiêu (độ mỗi giây)
    speed: 20, // dao bay mỗi khung hình bấy nhiêu điểm
    size: 6, // bán kính vùng trúng của mỗi con dao
    damage: 5, // sát thương mỗi con (trúng cả 10 con là 50)
    knock: 4, // đẩy lùi nhẹ, chỉ làm khựng
    stopDamage: 2, // ném lúc đang dừng thời gian: sát thương mỗi con
    stopFly: 150, // ném lúc đang dừng thời gian: bay khoảng bấy nhiêu rồi treo lại
    stick: 1500, // dao cắm vào đất, bục, vách: bấy lâu thì mờ hẳn (ms)
    lag: 250, // thu tay (ms)
  },
  // Blink: dịch chuyển một quãng theo joystick, xuyên người, bục, vách. Không gây sát thương. Không dùng được lúc đang dừng thời gian
  blink: {
    cooldown: 5000, // hồi chiêu, tính từ lúc bấm (ms)
    windup: 200, // lấy đà, bị đánh trúng lúc này thì mất chiêu (ms)
    far: 250, // quãng dịch chuyển; chỗ đến vướng khối đặc thì ngắn lại
    flash: 100, // cả trận khựng, màn hình đảo màu bấy lâu (ms)
  },
  // The World: dừng thời gian. Không gì cắt được. Đòn trúng người đang bị dừng dồn lại, hết giờ nổ cùng lúc
  world: {
    cooldown: 30000, // hồi chiêu, tính từ lúc tung (ms)
    range: 2000, // máy chỉ tung khi đối thủ trong tầm này
    windup: 500, // lấy đà (ms)
    wave: 1000, // sóng đảo màu, cả hai đứng yên, chưa tính vào thời gian dừng (ms)
    ms: 5000, // dừng bấy lâu (ms)
    knock: 20, // lực đánh bay khi các đòn dồn lại nổ (đòn nào mạnh hơn thì lấy theo đòn đó)
  },
};
// ======================================================================

const GOLD = 0xffd24a;
const FISTS = { fist: 0xecb93c, dark: 0xa8782a, cuff: 0x5f6f86, light: 0xffe9a6, glow: GOLD }; // màu nắm đấm The World

const aimOf = (f) => (f.aimInput ? unit(f.aimInput.x, f.aimInput.y) : { x: f.face, y: 0 });
const sideOf = (f, aim) => (Math.abs(aim.x) > 0.3 ? Math.sign(aim.x) : f.face);

// ---------- Breaker ----------
// Còn cử động được bấy lâu trong lúc dừng thời gian (0: không phải mình đang dừng)
const stopLeft = (f, now) => (f.scene.stop && !f.halted ? f.scene.stop.until[f.scene.fighters.indexOf(f)] - now : 0);
const canBreak = (f, now) => stopLeft(f, now) > TUNE.heavy.windup + TUNE.heavy.active;
const charging = (f, now) => !!f.attack?.heavy && now < f.attack.start;

// Gồng: Stand trùng gối, ngả ra sau, nắm đấm giơ quá đầu, tay kia chìa thấp ra trước lấy thăng bằng
function poseHeavy(f, pose, x, y, side, now, elbowAt) {
  const atk = f.attack;
  const t = 1 + (now - atk.start) / Math.max(1, atk.windup);
  const k = out3(seg(t, 0, 0.45));
  const full = seg(t, 0.45, 1); // càng gồng càng rung mạnh
  const shake = Math.sin(now * 1.1) * 2.2 * full;
  const n = { x: x - side * (12 + 6 * full) * k + shake * 0.5, y: y + 13 * k };
  pose.neck = n;
  pose.head = { x: n.x + side * 6 * k, y: n.y - 21 };
  pose.hip = { x: x - side * 2 * k, y: y + 64 };
  standLegs(pose, side, k, [25, 18], [30, 45], [-20, 21], [-44, 45]);
  const sh = { x: n.x, y: n.y + 8 };
  const other = atk.arm === 'L' ? 'R' : 'L';
  for (const [s, to] of [[atk.arm, { x: sh.x - side * 14 + shake, y: sh.y - 47 }], [other, { x: sh.x + side * 36, y: sh.y + 24 }]]) {
    const h = mix(pose['hand' + s], to, k);
    pose['elbow' + s] = elbowAt(sh, h, ARM / 2 + 1, ARM / 2 + 1, side);
    pose['hand' + s] = h;
  }
}

// Mảnh sáng vàng xoáy tụ vào nắm đấm, gồng xong thì loé
function drawCharge(g, f, now, pose) {
  const atk = f.attack;
  const h = pose['hand' + atk.arm];
  const t = 1 + (now - atk.start) / Math.max(1, atk.windup);
  const chip = (x, y, a, long, wide, c, al) => {
    const [ux, uy] = [Math.cos(a), Math.sin(a)];
    g.fillStyle(c, al);
    g.fillPoints([{ x: x + ux * long, y: y + uy * long }, { x: x - uy * wide, y: y + ux * wide }, { x: x - ux * long, y: y - uy * long }, { x: x + uy * wide, y: y - ux * wide }], true);
  };
  for (let i = 0; i < 10; i++) {
    const q = (t * 2.2 + hash(i + atk.no)) % 1;
    const a = i * 0.63 + q * 2.4;
    const r = 58 * (1 - q) + 8;
    chip(h.x + Math.cos(a) * r, h.y + Math.sin(a) * r, a + 0.9, 7, 2, i % 3 ? GOLD : 0xffffff, 0.85 * q * Math.min(1, t * 3));
  }
  const flash = seg(t, 0.86, 1);
  if (flash > 0) for (const a of [0, Math.PI / 2]) chip(h.x, h.y, a, 34 * flash, 4, 0xffffff, 0.9);
}

// ---------- Checkmate ----------
function startKnives(f, now) {
  const B = TUNE.knives;
  const aim = aimOf(f);
  const start = now + B.windup;
  const last = start + B.gap * (B.volleys - 1);
  f.attack = {
    aim, dir: sideOf(f, aim), turnAt: now, no: ++f.punchNo, start, until: last + 120, end: last + B.lag, windup: B.windup, fist: null,
    melee: true, knives: true, special: true, damage: 0, knock: 0, thrown: 0,
  };
  f.acting = true;
  f.rootUntil = last + B.lag;
}

// Đang ném dao: đòn nhẹ không cắt được (Fighter.takeHit), Stand phải hiện ra
export const throwing = (f, now) => !!f.attack?.knives && now < f.attack.end;
// Ném xong lượt đầu thì xoay được hướng cho lượt sau (Fighter.update gọi mỗi khung)
export function steerKnives(f, now) {
  const atk = f.attack;
  if (throwing(f, now)) turnAim(f, now, TUNE.knives.turn, atk.thrown > 0 && atk.thrown < TUNE.knives.volleys);
}

// GameScene.checkStandHits gọi mỗi khung: tới giờ thì ném một lượt
export function stepKnives(scene, f, now) {
  const B = TUNE.knives;
  const atk = f.attack;
  while (atk.thrown < B.volleys && now >= atk.start + atk.thrown * B.gap) {
    atk.thrown += 1;
    const u = atk.aim;
    const T = f.torso.position;
    const base = Math.atan2(u.y, u.x);
    for (let i = 0; i < B.count; i++) {
      const k = B.count > 1 ? i / (B.count - 1) - 0.5 : 0; // -0.5 .. 0.5
      const a = base + (k * B.fan * Math.PI) / 180;
      const [c, s] = [Math.cos(a), Math.sin(a)];
      const p = scene.spawnProjectile({
        kind: 'knife', owner: f, x: T.x + u.x * 42 - u.y * k * 34, y: T.y - 24 + u.y * 42 + u.x * k * 34,
        vx: c * B.speed, vy: s * B.speed, ang: -a, r: B.size, damage: B.damage, knock: B.knock,
        special: true, light: true, chain: true, dir: Math.sign(c) || atk.dir, // chain: không tính vào giới hạn đòn nhẹ, con nào cũng chỉ làm khựng
      });
      if (scene.stop) Object.assign(p, { damage: B.stopDamage, hung: true, fly: B.stopFly * (0.75 + 0.5 * hash(p.id)) });
    }
    scene.cameras.main.shake(60, 0.003);
  }
}

// Mặt phẳng đầu tiên con dao vừa đâm vào khi đi từ (ax, ay) tới (bx, by): { x, y, plat }, hoặc null
function surfaceOn(scene, ax, ay, bx, by) {
  const t = scene.terrain;
  let best = null;
  let near = Infinity;
  const take = (k, plat) => {
    if (k >= near) return;
    near = k;
    best = { x: ax + (bx - ax) * k, y: ay + (by - ay) * k, plat };
  };
  t.plats.forEach((q, i) => {
    if (!q.active || ay === by || ay > q.y === by > q.y) return;
    const k = (q.y - ay) / (by - ay);
    if (Math.abs(ax + (bx - ax) * k - q.x) < q.w / 2) take(k, i);
  });
  for (let k = 0; k <= 1; k += 0.125) {
    const x = ax + (bx - ax) * k;
    if (ay + (by - ay) * k <= t.h(x) && x > 0 && x < scene.worldW) continue;
    take(k, -1);
    break;
  }
  return best;
}

// Dao đang bay chạm đất, bục hay vách: cắm lại rồi mờ dần (GameScene.updateProjectiles gọi). Dao đã cắm chỉ để nhìn, nằm chung danh sách với vệt máu (src/blood.js)
export function stickKnife(scene, p) {
  const at = surfaceOn(scene, p.fromX, p.fromY, p.x, p.y);
  if (!at) return false;
  if (at.y < 900) scene.blood.push({ kind: 'knife', ...at, vx: 0, vy: 0, r: p.r, ang: Math.atan2(-p.vy, p.vx), age: 0, life: TUNE.knives.stick });
  return true;
}

// Đang dừng thời gian: dao vừa ném bay một đoạn rồi treo lại; gặp mặt phẳng hay sát người thì treo sớm. Thời gian chạy lại mới bay tiếp và mới trúng
export function stepHung(scene) {
  for (const p of scene.projectiles) {
    if (!p.hung || !(p.fly > 0)) continue;
    const v = Math.hypot(p.vx, p.vy) || 1;
    const k = Math.min(1, p.fly / v);
    const [x, y] = [p.x + p.vx * k, p.y + p.vy * k];
    const foe = p.owner.opponent;
    if (surfaceOn(scene, p.x, p.y, x, y) || foe.bodyTouch(x, y, p.r + 6, p.x, p.y) || foe.standTouch(x, y, p.r + 6, scene.now, p.x, p.y)) {
      p.fly = 0;
      continue;
    }
    p.x = x;
    p.y = y;
    p.fly -= v * k;
  }
}

// Con dao đang bay (GameScene.drawProjectile gọi). m: khung vẽ
export function drawKnifeTrail(g, p) {
  if (p.pinned || p.hung) return;
  g.lineStyle(3, 0xffffff, 0.35);
  g.lineBetween(p.x - p.vx * 0.8, p.y - p.vy * 0.8, p.x - p.vx * 2.4, p.y - p.vy * 2.4);
}

// ---------- Blink ----------
function startBlink(f, now) {
  const B = TUNE.blink;
  const aim = aimOf(f);
  // Là một "đòn" không sát thương: bị đánh trúng thì mất attack, tức là mất luôn chiêu
  f.attack = { aim, dir: sideOf(f, aim), no: ++f.punchNo, start: now + B.windup, until: now + B.windup + 200, windup: B.windup, fist: null, blink: true, special: true, damage: 0, knock: 0 };
  f.acting = true;
  f.rootUntil = now + B.windup;
}

// Chỗ đến xa nhất còn trống trên đường đi: { dx, dy }
function freeSpot(f, u) {
  const { terrain: t, matter } = f.scene;
  const T = f.torso.position;
  const { left, right, top } = matter.world.walls; // map hình hộp thì trần là top
  const [lo, hi, roof] = [(left?.bounds.max.x ?? 0) + 30, (right?.bounds.min.x ?? f.scene.worldW) - 30, (top?.bounds.max.y ?? -1e9) + 70];
  for (let d = TUNE.blink.far; d > 0; d -= 10) {
    const [x, y] = [T.x + u.x * d, T.y + u.y * d];
    if (x < lo || x > hi || y < roof) continue;
    const sink = y + FEET - Math.min(t.h(x - 16), t.h(x), t.h(x + 16)); // chân lún vào đất bấy nhiêu
    if (sink > 30) continue;
    return { dx: x - T.x, dy: y - T.y - Math.max(0, sink) };
  }
  return { dx: 0, dy: 0 };
}

// GameScene.checkStandHits gọi khi lấy đà xong
export function stepBlink(scene, f, now) {
  const { dx, dy } = freeSpot(f, f.attack.aim);
  const from = { x: f.x, y: f.torso.position.y };
  f.attack = null; // rảnh tay ngay (stepActing)
  f.shift(dx, dy);
  f.launch(0, 0);
  f.flyArc = false;
  f.climbUntil = 0;
  f.slamUntil = 0;
  f.looseUntil = now + 250; // vừa tới nơi: chưa va vào người đối thủ
  negFlash(scene, TUNE.blink.flash);
  scene.hitstop(TUNE.blink.flash);
  scene.uiFlash(0xcfe0ff);
  // Chỗ vừa đi còn lại vài vạch sáng thu nhỏ rồi tắt
  for (let i = 0; i < 6; i++) {
    const c = scene.add.rectangle(from.x + (i - 2.5) * 9, from.y - 10 + (hash(i + now) - 0.5) * 60, 4, 90, i % 2 ? GOLD : 0xffffff, 0.8).setDepth(3);
    scene.tweens.add({ targets: c, scaleY: 0, x: c.x + dx * 0.08, y: c.y + dy * 0.08, alpha: 0, duration: 180 + i * 25, onComplete: () => c.destroy() });
  }
}

// ---------- Dáng và hình ----------
// Lượt ném thứ mấy đang ra và nhịp của nó: wind (co tay 0..1), out (vung ra 0..1)
function beatOf(atk, now) {
  const B = TUNE.knives;
  const n = Math.max(0, Math.min(B.volleys - 1, Math.floor((now - atk.start + B.gap * 0.55) / B.gap)));
  const at = atk.start + n * B.gap;
  const from = n ? at - B.gap * 0.55 : at - atk.windup;
  return { n, wind: out3(seg(now, from, at - 45)), out: out3(seg(now, at - 45, at + 50)) };
}

// The World ném: vặn người, tay ném kéo chéo qua vai bên kia, rồi quét ngang ra trước; hai tay luân phiên. Trả về true nếu đang ném
export function poseDio(f, pose, x, y, side, now, elbowAt) {
  if (charging(f, now)) {
    poseHeavy(f, pose, x, y, side, now, elbowAt);
    return true;
  }
  if (!throwing(f, now)) return false;
  const atk = f.attack;
  const { n, wind, out } = beatOf(atk, now);
  const rest = 1 - seg(now, atk.end - TUNE.knives.lag * 0.7, atk.end);
  const u = atk.aim;
  const near = side > 0 ? 'R' : 'L';
  const far = near === 'R' ? 'L' : 'R';
  const [arm, other] = n % 2 ? [far, near] : [near, far];
  const put = (s, sh, h) => {
    pose['elbow' + s] = elbowAt(sh, h, ARM / 2 + 1, ARM / 2 + 1, side);
    pose['hand' + s] = h;
  };
  pose.neck = { x: x + side * (-10 * wind + 24 * out) * rest, y: y + (5 * wind + 2 * out) * rest };
  pose.head = { x: pose.neck.x + side * 5 * rest, y: pose.neck.y - 22 };
  pose.hip = { x: x - side * 5 * out * rest, y: y + 59 };
  standLegs(pose, side, Math.max(wind, out) * rest, [24, 20], [31, 49], [-17, 24], [-44, 48]);
  const sh = { x: pose.neck.x + side * 2, y: pose.neck.y + 8 };
  const back = { x: sh.x - side * 30, y: sh.y - 14 };
  const over = { x: sh.x + u.x * 20 - side * 4, y: sh.y - 34 + u.y * 20 }; // tay vòng qua phía trên, không đi xuyên ngực
  const gone = { x: sh.x + u.x * (ARM - 1), y: sh.y + u.y * (ARM - 1) };
  const swing = out < 0.5 ? mix(back, over, out * 2) : mix(over, gone, out * 2 - 1);
  put(arm, sh, mix(pose['hand' + arm], out > 0 ? swing : mix({ x: x + side * 24, y: y + 6 }, back, wind), rest));
  put(other, sh, mix(pose['hand' + other], mix({ x: sh.x + u.x * 40, y: sh.y + u.y * 40 + 8 }, { x: sh.x - side * 26, y: sh.y + 26 }, out), rest));
  return true;
}

// Dao kẹp trong tay The World lúc lấy đà
export function drawKnivesInHand(g, f, now, pose) {
  if (charging(f, now)) drawCharge(g, f, now, pose);
  if (!throwing(f, now)) return;
  const atk = f.attack;
  const { n, wind, out } = beatOf(atk, now);
  if (wind < 0.3 || out > 0.75 || atk.thrown > n) return;
  const near = atk.dir > 0 ? 'R' : 'L';
  const h = pose['hand' + (n % 2 ? (near === 'R' ? 'L' : 'R') : near)];
  const base = Math.atan2(-atk.aim.y, atk.aim.x) + atk.dir * 1.1 * (1 - out);
  begin(g, h.x, atk.dir);
  for (const k of [-0.6, -0.3, 0, 0.3, 0.6]) ITEMS.dio.knife(px({ x: h.x + Math.cos(base + k) * 15, y: h.y - Math.sin(base + k) * 15 }, base + k, 1.15));
}

// DIO: chỉ tay theo hướng ném; lấy đà dừng thời gian thì dang tay trước ra; lấy đà Blink thì khoanh tay trước ngực
export function dioHand(f, s, now) {
  if (f.char.id !== 'dio') return null;
  const atk = f.attack;
  const front = s === (f.face > 0 ? 'R' : 'L');
  const sh = f.shoulder();
  if (f.castAt > now) {
    const k = out3(seg(now - f.castFrom, 0, 260));
    return mix({ x: f.x + f.face * 12, y: sh.y + 44 }, { x: sh.x + f.face * (front ? 48 : -44), y: sh.y - (front ? 26 : 8) }, k);
  }
  if (atk?.blink) return { x: sh.x + f.face * (front ? 10 : 22), y: sh.y + (front ? 26 : 18) };
  if (front && throwing(f, now)) return { x: sh.x + atk.aim.x * 50, y: sh.y + atk.aim.y * 50 };
  return null;
}

// ---------- Máy điều khiển DIO ----------
// Chọn chiêu: { slot, odds: tỉ lệ tung mỗi khung hình, now: tung ngay }; null: chưa có chiêu nào hợp lúc này
export function dioPlan(me, foe, gap, now) {
  const ready = (i) => me.specialReady(now, i) >= 1;
  const dy = Math.abs(foe.torso.position.y - me.torso.position.y);
  const rush = (me.readyAts[0] || 0) < now + 2500;
  if (ready(3) && gap < 650 && dy < 240) {
    // Dừng thời gian: đủ giết, sắp thua, hay trận đã vào guồng. Đối thủ cũng dừng được thì đừng dừng trước cho không
    const sum = (rush ? TUNE.rush.damage * TUNE.rush.hits : 0) + TUNE.knives.stopDamage * TUNE.knives.count * TUNE.knives.volleys * 3 + TUNE.heavy.damage;
    const rival = foe.char.stopsTime && foe.char.specials.some((sp, i) => sp.stopsTime && foe.specialReady(now, i) >= 1);
    if (sum >= foe.hp || me.hp < me.maxHp * 0.3) return { slot: 3, odds: 0.12, now: true };
    if (rush && !rival && Math.min(foe.hp / foe.maxHp, me.hp / me.maxHp) < 0.75) return { slot: 3, odds: 0.03, now: true };
  }
  if (ready(0) && gap < 130 && dy < 80) return { slot: 0, odds: 0.08, close: true };
  // Kẻ giữ khoảng cách: thoắt lại gần rồi đấm
  if (ready(2) && gap > 300 && dy < 200 && (rush || me.basicReadyAt < now + 300)) return { slot: 2, odds: foe.char.standMelee ? 0.02 : 0.05, now: true };
  // Dao ném được mọi hướng: đối thủ ở ngoài tầm đấm, kể cả đứng bục trên hay dưới sát bên
  if (ready(1) && Math.hypot(gap, dy) > 125 && gap < TUNE.knives.range && dy < 260) return { slot: 1, odds: 0.03, now: true };
  return null;
}

// Đang dừng thời gian, đối thủ đứng yên: đủ giờ thì Breaker, đấm liên hoàn trước, rồi ném dao liên tục. Trả về chiêu muốn chọn (hoặc -1)
export function dioStop(me, foe, now, out, scene) {
  const gap = Math.abs(foe.x - me.x);
  const up = me.torso.position.y - foe.torso.position.y; // dương: đối thủ ở trên
  const d = Math.hypot(gap, up);
  const left = scene.stop.until[scene.fighters.indexOf(me)] - now; // còn cử động được bấy lâu
  const { rush, knives } = TUNE;
  out.aim = me.aimAt(foe);
  if (now < me.busyUntil || inFlurry(me, now)) return -1;
  if (me.basicReady(now) >= 1 && canBreak(me, now) && left > TUNE.heavy.windup + TUNE.heavy.active + Math.max(0, d - 120) * 3) {
    out.move = gap > 96 ? Math.sign(foe.x - me.x) || 1 : 0;
    if (up > 120 && gap < 160) out.jump = true;
    if (up < -120 && gap < 160) out.drop = true;
    if (d < 125) out.basic = true;
    else out.aim = null;
    return 0;
  }
  const wantRush = me.specialReady(now, 0) >= 1 && left > rush.windup + rush.ms + Math.max(0, d - 120) * 3;
  if (wantRush) {
    out.move = gap > 96 ? Math.sign(foe.x - me.x) || 1 : 0;
    if (up > 120 && gap < 160) out.jump = true;
    if (up < -120 && gap < 160) out.drop = true;
    if (me.slot === 0 && d < 125) out.special = true;
    else out.aim = null;
    return 0;
  }
  if (left > knives.windup + knives.gap && d < knives.range) {
    if (me.slot === 1) out.special = true;
    return 1;
  }
  if (d < 145 && me.basicReady(now) >= 1) out.basic = true;
  return -1;
}

// Đang rơi xuống vực mà Blink dùng được: thoắt chéo lên về phía đất liền. Trả về hướng, hoặc null
export function dioRescue(me, now, scene) {
  const t = scene.terrain;
  const { x, y } = me.torso.position;
  if (me.torso.velocity.y < 3 || y < 480 || !t.isPit(x) || t.platUnder(me, x, y + FEET) || me.isStunned(now) || me.specialReady(now, 2) < 1) return null;
  return unit(t.safeX(x) - x, -200);
}

// ===================== KHAI BÁO NHÂN VẬT =====================
// ---------- DIO (Phần 3), The World ----------
// Stand cận chiến mạnh. Lối chơi: áp sát, thoắt lại gần, ném dao, dừng thời gian; sợ kẻ đánh xa.
// Dáng đi, chạy (src/gait.js): thong thả, ưỡn ngực, sải dài; chạy thì chúi nhẹ
const GAIT = {
  walk: { width: 92, duty: 0.48, glide: 1.35, lift: 8, low: 5, bob: 3, lean: -0.05, roll: 0.03, head: -0.02, main: [0, 0.18, 0.1, 0.05], off: [0, 0.18, 0.1, 0.05] },
  run: { width: 98, duty: 0.37, glide: 1, lift: 21, low: 9, bob: 4, lean: 0.13, roll: 0.03, head: 0, main: [0, 0.55, 0.2, 0.12], off: [0, 0.55, 0.2, 0.12] },
};
const stoppedByMe = (f) => !!f.scene.stop && !f.halted;

const dio = {
  id: 'dio',
  tune: TUNE, // số liệu ở đầu file; trang design/chinh-so.html đọc và ghi khối này
  name: 'DIO',
  stand: 'The World',
  standColor: 0xffd24a,
  gait: GAIT,
  standMelee: true, // The World là Stand cận chiến: ra đánh thay DIO, đánh xong biến mất
  standMoves: ['Muda Muda Rush', 'Checkmate', 'The World'], // Blink: chỉ DIO dịch chuyển, Stand không hiện
  stopsTime: TUNE.world, // dừng được thời gian: src/timestop.js đọc số ở đây
  strike: { word: 'MUDA!', css: '#ffe9a6', tint: GOLD }, // tiếng hô và màu cú đấm nặng (oraImpact)
  look: { sn: 'dio' }, // hình vẽ trong src/figures/stick/dio.js
  standLook: { sn: 'tw', aura: 0xf2b632 },
  basic: TUNE.basic,
  basicFor: (f, now) => (canBreak(f, now) ? TUNE.heavy : TUNE.basic), // đang dừng thời gian: Breaker thay MUDA!
  specials: [
    tuned(TUNE.rush, {
      name: 'Muda Muda Rush',
      get duration() {
        const B = TUNE.rush;
        return B.windup + B.ms + B.lag;
      },
      run: (f, opp, now) => startFlurry(f, now, TUNE.rush, FISTS),
    }),
    tuned(TUNE.knives, {
      name: 'Checkmate',
      gate: (f) => (stoppedByMe(f) ? true : undefined), // đang dừng thời gian: ném được ngay, khỏi chờ hồi
      get duration() {
        const B = TUNE.knives;
        return B.windup + B.gap * (B.volleys - 1) + B.lag;
      },
      run: (f, opp, now) => startKnives(f, now),
    }),
    tuned(TUNE.blink, {
      name: 'Blink',
      gate: (f) => (f.scene.stop ? false : undefined), // không dùng được lúc đang dừng thời gian
      get duration() {
        return TUNE.blink.windup;
      },
      run: (f, opp, now) => startBlink(f, now),
    }),
    tuned(TUNE.world, {
      name: 'The World',
      stopsTime: true, // đang bị người khác dừng thời gian vẫn bấm được (src/timestop.js)
      get duration() {
        return TUNE.world.windup;
      },
      run: (f, opp, now) => startCast(f, now),
    }),
  ],
};

export default dio;
