// Đứng yên một lúc không bấm gì thì tạo dáng, Stand hiện ra tạo dáng cùng (người dùng yêu cầu 2026-12-27).
// Dáng lấy theo ảnh gốc trên wiki, nguồn từng người: design/ghi-chu/tao-dang.md. Xem hình: design/thu-tao-dang.html. Số: khối pose trong src/rules.js.
// Chỉ để nhìn: Stand lúc này không đánh, không cản, đánh vào nó không trúng (không tính vào Fighter.standVisible). Người thì vùng trúng vẫn theo đúng dáng đang vẽ.
//   f.idleAt: lần cuối còn làm gì đó; f.poseAt: tạo dáng từ lúc nào (0: không); f.poseK: Stand tạo dáng đã hiện bao nhiêu (0..1)
import { TUNE as R } from './rules.js';
import { hasLimb, legsOf } from './limbs.js';
import { dropBike, jailed, riding } from './moves/josuke.js';
import { soulOut } from './moves/giorno.js';

export const POSE_STATE = ['poseK', 'poseHp'];
export const POSE_TIMERS = ['idleAt', 'poseAt'];

// Góc tính bằng độ so với hướng mặt: 0 chỉ xuống, 90 ra trước, 180 lên trời, âm là ra sau.
// t: ngả thân (dương là chúi tới), hd: đầu nghiêng thêm; near, far: tay phía gần, tay phía xa [bắp tay, cẳng tay]; fore, rear: chân trước, chân sau [đùi, cẳng chân]
// point: tay gần chỉ một ngón (Planet Waves)
// front: Stand đứng trước mặt người dùng, vẽ đè lên (Gold Experience: người dùng chốt 2026-12-27; Kraft Work: theo ảnh anime); không ghi thì đứng sau lưng
// back: đứng sau lưng thì lùi thêm bấy nhiêu
// palm: tay gần luôn là tay PHẢI và xoè lòng bàn tay (The Hand)
export const POSES = {
  jotaro: { // chỉ tay thẳng tới trước, tay kia đút túi, chân dạng rộng; Star Platinum thủ hai nắm đấm
    user: { t: -6, hd: 2, near: [86, 92], far: [-34, 30], fore: [27, 20], rear: [-26, -30] },
    stand: { t: -3, hd: 4, near: [6, 146], far: [48, 142], fore: [32, 20], rear: [-28, -24] },
  },
  dio: { // ngả người ra sau, một tay đưa lên đầu, tay kia mở ra trước, gối trước co; The World vươn một tay, tay kia co nắm đấm, một gối co
    user: { t: -13, hd: -6, near: [-98, 138], far: [58, 96], fore: [50, -8], rear: [-10, -16] },
    stand: { t: 16, hd: 6, near: [-62, 142], far: [136, 150], fore: [78, -24], rear: [-34, -46] },
  },
  josuke: { // hai tay đưa lên quanh đầu, gối trước chùng; Crazy Diamond lao tới, một nắm kéo cao ra sau, một nắm dưới hông
    user: { t: -9, hd: 4, near: [112, 200], far: [-118, 146], fore: [24, -8], rear: [-3, -14] },
    stand: { t: 13, hd: 4, near: [-128, -82], far: [66, 6], fore: [74, -16], rear: [-8, -22] },
  },
  giorno: { // theo ảnh người dùng gửi: khuỷu giơ ngang, nắm tay ở cổ áo, tay kia nắm trước hông, chân dạng rộng; Gold Experience đứng thẳng, một tay chống hông, tay kia buông, một gối đưa ra trước
    user: { t: -5, hd: 4, near: [-66, 104], far: [44, -14], fore: [33, 26], rear: [-36, -30] },
    stand: { t: -5, hd: 6, near: [-52, 46], far: [20, 4], fore: [28, -18], rear: [-3, -5], front: true },
  },
  okuyasu: { // một tay chống hông, tay kia gập ngang bụng, một gối chùng; The Hand xoè tay phải ra trước, tay kia co ra sau
    user: { t: -8, hd: 9, near: [-34, 84], far: [56, -40], fore: [30, -10], rear: [-3, -12] },
    stand: { t: 12, hd: 2, near: [124, 130], far: [-66, 64], fore: [40, 12], rear: [-34, -30], palm: true },
  },
  ringo: { // một tay chống lên thắt lưng, khuỷu đưa ra, tay kia buông, mặt ngẩng; Mandom bám trên lưng
    user: { t: -5, hd: -8, near: [-14, 6], far: [52, -20], fore: [25, 4], rear: [-10, -14] },
  },
  sale: { // một tay đặt lên hông, tay kia vòng sau đầu, khuỷu giơ cao, người ưỡn, chân dạng; Kraft Work đứng chắn trước Sale, nắm tay đặt trước ngực, tay kia buông dạng ra
    user: { t: -10, hd: 3, near: [-50, 36], far: [137, 238], fore: [27, 10], rear: [-14, -10] },
    stand: { t: 9, hd: 6, near: [-30, 122], far: [44, 16], fore: [36, 4], rear: [-24, -34], front: true },
  },
  westwood: { // theo ảnh người dùng gửi: khom người, hai nắm tay thủ trước ngực, hai gối chùng; Planet Waves gập tay chỉ một ngón lên trời, tay kia buông, một gối co
    user: { t: 16, hd: 4, near: [-14, 142], far: [44, 158], fore: [48, 2], rear: [-12, -44] },
    stand: { t: -4, hd: 2, near: [-68, 181], far: [18, 8], fore: [36, -30], rear: [-7, -5], point: true },
  },
  pucci: { // Whitesnake khom người, tay cầm một chiếc đĩa; Pucci chống hông, tay kia giơ ngang ngực
    user: { t: -8, hd: 10, near: [-58, 42], far: [30, 104], fore: [-2, -16], rear: [12, 10] },
    stand: { t: 58, hd: 62, near: [2, -4], far: [-20, 40], fore: [34, -16], rear: [-4, -8], back: 74 }, // khom tới trước nhiều nên phải lùi xa hơn, không thì đầu nằm sau Pucci
  },
  pucciMoon: { // C-MOON giơ hai tay lên trời
    user: { t: -6, hd: 8, near: [-44, 66], far: [18, 10], fore: [24, 6], rear: [-24, -16] },
    stand: { t: -4, hd: 2, near: [-82, 188], far: [84, 172], fore: [40, -4], rear: [-34, -10] },
  },
};

const RAD = Math.PI / 180;
const REST = { near: [6, 17], far: [6, 17] }; // tay đang buông, trước khi vào dáng
const IN_MS = 300; // vào dáng nhanh, quá tay một chút rồi về đúng chỗ
const THIGH = 38; // khớp với UPPER_LEG, LOWER_LEG trong Fighter.js
const SHIN = 36;
export const BACK = 74; // Stand đứng cách người dùng bấy nhiêu: sau lưng, hay trước mặt nếu dáng ghi front
export const RISE = 28; // đứng sau lưng thì cao hơn bấy nhiêu, để không bị che

const step = (o, a, len, f) => ({ x: o.x + f * Math.sin(a * RAD) * len, y: o.y + Math.cos(a * RAD) * len });
const snap = (t) => { // easeOutBack
  const u = Math.max(0, Math.min(1, t)) - 1;
  return 1 + 2.4 * u * u * u + 1.4 * u * u;
};

export function newIdle(f) {
  f.idleAt = 0;
  f.poseAt = 0;
  f.wonAt = 0; // thắng trận từ lúc nào (GameScene.endMatch ghi)
  f.poseK = 0;
  f.poseHp = 0;
}

// Có gì đang diễn ra với người này không: đang đánh, đang bị đánh, đang bị giữ, map đang điều khiển...
function occupied(f, now) {
  const a = f.attack;
  const m = f.mods;
  return f.hp <= 0 || f.hp !== f.poseHp || f.isStunned(now) || now < f.busyUntil || now < f.staggerUntil || now < f.rootUntil || now < f.dazeUntil || now < f.stuckUntil || now < f.windUntil || now < f.gunUntil || now < f.climbUntil || now < f.throwUntil
    || (a && now < Math.max(a.until || 0, a.end || 0)) || f.standVisible(now) || f.frozenUntil > 0 || f.pins.length > 0 || f.heldBy || f.gripTarget || f.castAt || f.callAt || f.gunMode || f.drawAt || f.reloadAt || f.pressMs >= 0 || f.flyFrom
    || m.wolf || m.sleep || m.out || m.hand || m.low || m.lean !== undefined || f.perch || legsOf(f) < 2 || jailed(f) || riding(f) || soulOut(f);
}

// Đầu Fighter.update, với phím chưa bị ai sửa. Thắng trận (wonAt) thì không cần phím, làm nốt đòn đang dở rồi tạo dáng
export function stepIdle(f, input, now) {
  if (f.wonAt && riding(f) && now - f.wonAt >= R.pose.win && Math.abs(f.jo.bike.v) < 0.5) dropBike(f); // thắng lúc đang lái: xe dừng hẳn thì tháo ra, xuống đất tạo dáng
  const quiet = f.wonAt ? true : input && !input.move && !input.jump && !input.drop && !input.duck && !input.basic && !input.special && !input.hold && !input.cycle && !input.aim;
  if (!f.idleAt || !quiet || occupied(f, now) || !f.isGrounded()) {
    f.idleAt = now;
    f.poseAt = 0;
  } else if (!f.poseAt && now - f.idleAt >= (f.wonAt ? R.pose.win : R.pose.after) && now - f.wonAt >= R.pose.win && Math.abs(f.torso.velocity.x) < 1.5) f.poseAt = now;
  f.poseHp = f.hp;
  f.poseK = f.poseAt ? Math.min(1, f.poseK + 0.08) : Math.max(0, f.poseK - 0.16);
}

const poseOf = (f) => POSES[f.char.pose || f.char.id]; // pose: Pucci lúc có C-MOON tạo dáng khác
const dataOf = (f) => (f.poseAt ? poseOf(f)?.user : null);
const drop = ([a, b]) => THIGH * Math.cos(a * RAD) + SHIN * Math.cos(b * RAD);

// Thế thân: cùng kiểu với stance trong Fighter.update. Chân nào đang ở trước thì làm chân trước, để không bước chéo đổi chỗ
export function idleStance(f, now) {
  const d = dataOf(f);
  if (!d) return null;
  const nearFirst = f.legSide === 1;
  const legs = (nearFirst ? [...d.fore, ...d.rear] : [...d.rear, ...d.fore]).map((a) => -a * RAD);
  const breath = Math.sin((now - f.poseAt) / 520) * 0.018;
  return { lean: d.t * RAD + breath, low: THIGH + SHIN - Math.max(drop(d.fore), drop(d.rear)), legs, k: 0.26, idle: true, head: (d.t + d.hd) * RAD };
}

// Đặt tay s theo dáng, đúng cả khuỷu. Trả về false nếu không tạo dáng
export function idleArm(f, s, now, upper, lower) {
  const d = dataOf(f);
  if (!d || !hasLimb(f, 'a' + s)) return false;
  const part = s === (f.face > 0 ? 'R' : 'L') ? 'near' : 'far';
  const k = snap((now - f.poseAt) / IN_MS);
  const [a, b] = d[part].map((v, i) => REST[part][i] + (v - REST[part][i]) * k);
  const sh = f.shoulder();
  const el = step(sh, a, upper, f.face);
  f.place(f['uArm' + s], sh, el);
  f.place(f['lArm' + s], el, step(el, b, lower, f.face));
  return true;
}

// Dựng tư thế từ bảng góc, cổ ở (x, y) lúc đứng thẳng
export function buildPose(d, x, y, face, { torso = 56, head = 23, upper = 28, lower = 27, thigh = 36, shin = 36 } = {}) {
  const hip = { x: x - face * 2, y: y + torso };
  const neck = step(hip, 180 - d.t, torso, face);
  const sh = step(hip, 180 - d.t, torso - 7, face);
  const near = d.palm || face > 0 ? 'R' : 'L';
  const far = near === 'R' ? 'L' : 'R';
  const p = { face, hip, neck, head: step(neck, 180 - d.t - d.hd, head, face), palm: !!d.palm, point: !!d.point };
  for (const [s, arm] of [[near, d.near], [far, d.far]]) {
    p['elbow' + s] = step(sh, arm[0], upper, face);
    p['hand' + s] = step(p['elbow' + s], arm[1], lower, face);
  }
  const [r, l] = face > 0 ? ['R', 'L'] : ['L', 'R']; // chân sau ở phía gần, như dáng đứng mẫu
  for (const [s, leg] of [[r, d.rear], [l, d.fore]]) {
    p['knee' + s] = step(hip, leg[0], thigh, face);
    p['foot' + s] = step(p['knee' + s], leg[1], shin, face);
  }
  return p;
}

export const idleSpot = (d) => (d.front ? { x: BACK, y: -8 } : { x: -BACK - (d.back || 0), y: -RISE });
export const idleMid = (f) => (poseOf(f)?.stand ? (f.face * idleSpot(poseOf(f).stand).x) / 2 : 0); // giữa người và Stand, tính từ người
export const idleInFront = (f) => !!poseOf(f)?.stand?.front;

// Stand có thân riêng thì tạo dáng sau lưng hay trước mặt; bám trên người (Mandom) thì hiện ngay trên người (Fighter.drawStand)
export function idleStandPose(f, now) {
  const d = poseOf(f)?.stand;
  if (!d) return null;
  const T = f.torso.position;
  const at = idleSpot(d);
  const bob = f.poseAt ? Math.sin((now - f.poseAt) / 420) * 2.5 : 0;
  const pose = buildPose(d, T.x + f.face * at.x * (0.5 + 0.5 * f.poseK), T.y - 30 + at.y * f.poseK + bob, f.face); // trượt ra từ người dùng
  pose.floorY = f.floorY;
  return pose;
}
