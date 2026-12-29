// Cơ chế riêng của DIO (The World): Checkmate (ném dao), Blink (dịch chuyển), Donut (chiêu 3 lúc đang dừng thời gian). Luật: design/chi-tiet/dio.md.
// Dùng chung với Jotaro: MUDA! là ORA! (moves/jotaro.js), Muda Muda Rush là đấm liên hoàn (src/flurry.js), The World là dừng thời gian (src/timestop.js).
// Ô 2 giữ nút: Muda Knife (cùng mã với Checkmate, f.attack.one).
// Trạng thái là dữ liệu thuần: đòn đang ra nằm trong f.attack (knives, blink, donut), dao là vật bay kind 'knife' nên Mandom tua lại được.
import { targets } from '../sides.js';
import { tuned } from '../specials.js';
import { hash } from '../barrage.js';
import { inFlurry, mix, out3, punchImpact, seg, standLegs, startFlurry, turnAim, unit } from '../flurry.js';
import { begin } from '../figures/core.js';
import { px } from '../figures/props.js';
import { ITEMS } from '../figures/stick/index.js';
import { negFlash } from '../timestop.js';
import { startCast } from './jotaro.js';
import { comingShots, farThreat, openFor } from '../aisense.js';
import { goodStop, leadShot, sureRush } from '../comsharp.js';
import { gauge, need, weigh } from '../aitune.js';
import { takeHold } from '../holdkey.js';
import { sfx } from '../audio/sfx.js';
import { bleed } from '../blood.js';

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
  // Muda Muda Rush: đấm liên hoàn, trúng thì đối thủ choáng tại chỗ, cú cuối đánh bay. KHÔNG chặn vật bay. Chỉ đòn mạnh cắt được
  rush: {
    cooldown: 8000, // hồi chiêu, tính từ lúc tung (ms)
    range: 135, // máy chỉ tung khi đối thủ trong tầm này
    windup: 200, // lấy đà (ms)
    ms: 2000, // đấm bấy lâu (ms)
    hits: 15, // số cú tính sát thương
    damage: 3, // sát thương mỗi cú (15 cú là 45)
    knock: 18, // lực hất văng của cú cuối
    reach: 176, // nắm đấm xa nhất với tới bấy nhiêu, tính từ người dùng Stand; bằng hình loạt đấm
    half: 58, // nửa bề rộng mảng nắm đấm ở trước mặt Stand; bằng hình loạt đấm
    walk: 0.3, // lúc đấm: tốc độ đi nhân với số này
    turn: 400, // đẩy joystick lúc đang đấm: loạt đấm xoay theo nhanh bấy nhiêu (độ mỗi giây); cú cuối thì chốt hướng
    lag: 260, // thu tay (ms)
  },
  // Checkmate: đứng yên, The World ném dao xoè quạt, lượt sau đổi hướng được. Đang dừng thời gian thì khỏi chờ hồi, dao bay một đoạn rồi treo lại
  knives: {
    cooldown: 12000, // hồi chiêu của ô 2 sau khi tung Checkmate, tính từ lúc tung; lúc đang dừng thời gian thì ném liên tục được (ms)
    range: 620, // máy chỉ ném khi đối thủ trong tầm này
    windup: 250, // lấy đà (ms)
    volleys: 2, // số lượt ném
    gap: 350, // hai lượt cách nhau (ms)
    count: 5, // số dao mỗi lượt
    fan: 10, // quạt xoè rộng bấy nhiêu độ
    turn: 900, // giữa hai lượt, đẩy joystick thì xoay hướng ném nhanh bấy nhiêu (độ mỗi giây)
    speed: 30, // dao bay mỗi khung hình bấy nhiêu điểm
    size: 6, // bán kính vùng trúng của mỗi con dao
    damage: 3, // sát thương mỗi con (trúng cả 10 con là 50)
    knock: 4, // đẩy lùi nhẹ, chỉ làm khựng
    stopDamage: 2, // ném lúc đang dừng thời gian: sát thương mỗi con
    stopFly: 150, // ném lúc đang dừng thời gian: bay khoảng bấy nhiêu rồi treo lại
    stick: 1500, // dao cắm vào đất, bục, vách: bấy lâu thì mờ hẳn (ms)
    lag: 250, // thu tay (ms)
  },
  // Muda Knife: GIỮ nút ở ô Checkmate. DIO hô MUDA liên tục rồi tự tay ném một con dao thật mạnh (The World không hiện), đẩy joystick thì ngắm lại được tới sát lúc ném. Chỉ đòn mạnh cắt được. Đang dừng thời gian: mỗi lần dừng dùng một lần, dao treo lại tới lúc hết dừng
  knife: {
    hold: 260, // giữ nút bấy lâu mới là Muda Knife, thả sớm hơn là Checkmate (ms)
    cooldown: 14000, // hồi chiêu của ô 2 sau khi tung Muda Knife, tính từ lúc tung (ms)
    range: 1700, // máy chỉ dùng khi đối thủ trong tầm này
    near: 900, // máy chỉ dùng khi đối thủ xa hơn bấy nhiêu (gần hơn thì họ chạy tới cắt ngang trước khi hô xong), hay đang hở suốt lúc hô
    windup: 2550, // hô bấy lâu rồi mới ném (ms); tiếng hô dài đúng 2550
    turn: 240, // đang hô mà đẩy joystick: hướng ném xoay nhanh bấy nhiêu (độ mỗi giây)
    speed: 36, // dao bay mỗi khung hình bấy nhiêu điểm
    size: 8, // bán kính vùng trúng của con dao
    damage: 50, // sát thương
    knock: 18, // lực đánh bay
    lag: 400, // thu tay (ms)
  },
  // Blink: dịch chuyển một quãng theo joystick, xuyên người, bục, vách. Không gây sát thương. Không dùng được lúc đang dừng thời gian
  blink: {
    cooldown: 5000, // hồi chiêu, tính từ lúc bấm (ms)
    windup: 200, // lấy đà, bị đánh trúng lúc này thì mất chiêu (ms)
    far: 250, // quãng dịch chuyển; chỗ đến vướng khối đặc thì ngắn lại
    flash: 100, // cả trận khựng, màn hình đảo màu bấy lâu (ms)
  },
  // Donut: là chiêu 3 trong lúc DIO đang dừng thời gian (thay Blink). Đối thủ trong tầm thì DIO nói một câu, rồi The World bay ra sau lưng họ, đấm thủng bụng rồi rụt tay lại. Mỗi lần dừng dùng được một lần
  donut: {
    range: 380, // đối thủ cách DIO tối đa bấy nhiêu mới tung được (ô chiêu 3 sáng lên)
    call: 700, // DIO nói "kore ga The World da", The World còn đứng cạnh (ms); câu nói dài 2,1 giây, nên nói tiếp lúc The World đã bay
    fly: 450, // bay ra sau lưng đối thủ (ms)
    coil: 350, // tới nơi, co tay lấy đà (ms)
    hold: 800, // cánh tay để nguyên xuyên qua bụng bấy lâu (ms)
    pull: 450, // rụt tay lại (ms)
    back: 400, // The World bay về rồi biến mất (ms)
    damage: 50, // sát thương, dồn lại tới lúc hết dừng
    knock: 24, // lực đánh bay khi hết dừng, văng về phía trước mặt đối thủ
  },
  // The World: dừng thời gian. Không gì cắt được. Đòn trúng người đang bị dừng dồn lại, hết giờ nổ cùng lúc
  world: {
    cooldown: 45000, // hồi chiêu, tính từ lúc tung (ms)
    range: 2000, // máy chỉ tung khi đối thủ trong tầm này
    windup: 1500, // lấy đà (ms)
    wave: 1000, // sóng đảo màu, cả hai đứng yên, chưa tính vào thời gian dừng (ms)
    ms: 5000, // dừng bấy lâu (ms)
  },
};
// ======================================================================

const GOLD = 0xffd24a;
const FISTS = { fist: 0xecb93c, dark: 0xa8782a, cuff: 0x5f6f86, light: 0xffe9a6, glow: GOLD }; // màu nắm đấm The World

// Muda Knife, chỉ để vẽ
const CHANT_COIL = 620; // co tay lấy đà trong bấy lâu cuối lúc hô
const AIM_LOCK = 90; // trước lúc ném bấy lâu thì chốt hướng
const KNIFE_BIG = 1.9;

const aimOf = (f) => (f.aimInput ? unit(f.aimInput.x, f.aimInput.y) : { x: f.face, y: 0 });
const sideOf = (f, aim) => (Math.abs(aim.x) > 0.3 ? Math.sign(aim.x) : f.face);

// ---------- Donut ----------
// Còn cử động được bấy lâu trong lúc dừng thời gian (0: không phải mình đang dừng)
const stopLeft = (f, now) => (f.scene.stop && !f.halted ? f.scene.stop.until[f.scene.fighters.indexOf(f)] - now : 0);
const donutMs = () => TUNE.donut.call + TUNE.donut.fly + TUNE.donut.coil + TUNE.donut.hold + TUNE.donut.pull;
// Câu "toki yo tomare" còn bấy lâu nữa mới xong: bấm Donut sớm thì DIO nói nốt rồi mới nói câu của Donut
const lineLeft = (f, now) => Math.max(0, f.scene.stop.said[f.scene.fighters.indexOf(f)] - now);
const seat = (f) => 'donut' + f.scene.fighters.indexOf(f); // đã dùng trong lần dừng này chưa, nhớ trong scene.stop
const apart = (f, o) => Math.hypot(o.x - f.x, o.torso.position.y - f.torso.position.y);
const canDonut = (f, now) => !!f.opponent?.halted && !f.scene.stop[seat(f)] && stopLeft(f, now) > donutMs() + lineLeft(f, now) && apart(f, f.opponent) <= TUNE.donut.range;
export const donuting = (f, now) => !!f.attack?.donut && now < f.attack.end;

function startDonut(f, now) {
  const B = TUNE.donut;
  const wait = lineLeft(f, now);
  const windup = wait + B.call + B.fly + B.coil;
  const start = now + windup;
  const end = start + B.hold + B.pull + B.back;
  const dir = f.opponent.face; // đứng sau lưng, đấm về phía trước mặt đối thủ
  f.scene.stop[seat(f)] = true;
  f.face = Math.sign(f.opponent.x - f.x) || f.face;
  f.attack = {
    aim: { x: dir, y: 0 }, dir, no: ++f.punchNo, arm: dir > 0 ? 'R' : 'L', start, until: end, end, windup, wait, fist: null,
    melee: true, donut: true, special: true, damage: B.damage, knock: B.knock, home: f.face,
  };
  f.acting = true;
  f.rootUntil = f.busyUntil = end;
  f.later(now + wait, () => donuting(f, f.scene.now) && f.scene.popText(f, 'THIS IS... THE WORLD!', f.char.strike.css)); // tiếng nói, tiếng bay: src/audio/watch.js
}

// Các nhịp của Donut (0..1), sau khi nói xong: bay ra sau lưng, co tay, đấm ra, rụt tay, bay về
function donutBeat(atk, now) {
  const B = TUNE.donut;
  const t = now - (atk.start - B.fly - B.coil); // âm: DIO còn đang nói
  const u = now - atk.start;
  const ease = (k) => k * k * (3 - 2 * k);
  return {
    fly: ease(seg(t, 0, B.fly)), coil: out3(seg(t, B.fly * 0.8, B.fly + B.coil * 0.7)), hit: out3(seg(u, 0, 60)),
    pull: ease(seg(u, B.hold, B.hold + B.pull)), back: ease(seg(u, B.hold + B.pull, B.hold + B.pull + B.back)), t, u,
  };
}

// Chỗ The World đứng lúc này (Fighter.standBase hỏi); null: không phải đang Donut
export function donutBase(f, now) {
  if (!donuting(f, now)) return null;
  const atk = f.attack;
  const q = donutBeat(atk, now);
  const [T, O] = [f.torso.position, f.opponent.torso.position];
  const home = { x: T.x + atk.home * f.standGap, y: T.y - 36 };
  const gap = 62 + 10 * q.coil - 46 * q.hit + 30 * q.pull; // co tay thì lùi, đấm thì cả thân lao vào, rụt tay thì lùi ra
  const spot = { x: O.x - atk.dir * gap, y: O.y - 22 };
  const k = q.fly * (1 - q.back);
  const arc = Math.sin(k * Math.PI) * 70; // vòng qua đầu, không đi xuyên người
  return { x: home.x + (spot.x - home.x) * k, y: home.y + (spot.y - home.y) * k - arc };
}

// The World quay về đâu lúc Donut: DIO đang nói và lúc bay sang thì cùng hướng DIO, tới nơi mới quay về lưng đối thủ, bay về nửa đường thì quay lại (Fighter.standSide hỏi)
export function donutSide(f, now) {
  const q = donutBeat(f.attack, now);
  return q.fly < 0.88 || q.back > 0.5 ? f.attack.home : f.attack.dir;
}

// GameScene.checkStandHits gọi mỗi khung từ lúc nắm đấm ra
export function stepDonut(scene, f, now) {
  const atk = f.attack;
  const o = f.opponent;
  const O = o.torso.position;
  const at = { x: O.x + atk.dir * 30, y: O.y + 14 };
  if (!atk.hit) {
    atk.hit = true;
    const stopped = !!scene.stop && !!o.halted;
    const back = { x: O.x - atk.dir * 30, y: at.y };
    const fist = { ...at, from: back, shoulder: back };
    punchImpact(scene, fist, 1.9, GOLD);
    scene.shock(fist, 1.8, GOLD);
    scene.popText(f, 'DONUT!', f.char.strike.css);
    scene.cameras.main.shake(200, 0.012);
    sfx(scene, 'donut_hit', at.x);
    const res = scene.applyHit(f, o, { damage: atk.damage, knock: atk.knock, special: true, dir: atk.dir, aim: atk.aim, blood: true, sound: 'donut_burst' }, now); // donut_burst: kêu lúc đòn phát huy tác dụng (hết dừng thời gian)
    if (stopped && res.stored) (scene.stop.holes ??= []).push({ who: scene.fighters.indexOf(o), dir: atk.dir, at: now }); // đòn bị chuyển đi thì bụng họ không thủng
    if (!res.stored && !res.iframe && !res.redirected) bleed(scene, at.x, at.y, atk.dir, 0, atk.damage);
  }
  if (!atk.out && now >= atk.start + TUNE.donut.hold) {
    atk.out = true;
    scene.cameras.main.shake(70, 0.004);
  }
}

// Bị phá: đối thủ cũng cử động được trong lúc dừng (tự dừng thời gian), đánh trúng DIO hay The World thì mất chiêu, The World tan ngay tại chỗ.
// Fighter.takeHit gọi sau khi đòn đã cắt f.attack. atk: Donut vừa mất, at: chỗ The World đang đứng
export function breakDonut(f, atk, at, now) {
  const { scene } = f;
  f.busyUntil = Math.min(f.busyUntil, now); // không còn bị khoá theo thời gian của chiêu đã mất
  f.rootUntil = Math.min(f.rootUntil, now);
  scene.burst(at.x, at.y + 10, 34, GOLD);
  scene.burst(at.x, at.y + 60, 24, 0xfff0a4);
  scene.puff(at.x, at.y + 96, 5);
  if (atk.hit) return; // đã đấm trúng rồi: chỉ là rụt tay sớm
  scene.popText(f, 'DONUT BROKEN!', '#ffffff');
  sfx(scene, 'donut_break', at.x);
}

// Lỗ thủng trên bụng người đang bị dừng và máu treo giữa không trung, còn tới lúc thời gian chạy lại (timestop.drawStop vẽ mỗi khung)
export function drawHoles(g, scene, now) {
  for (const h of scene.stop?.holes || []) {
    const f = scene.fighters[h.who];
    if (!f.halted) continue;
    const { x, y } = f.torso.position;
    const k = out3(seg(now - h.at, 0, 90));
    const by = y + 14;
    g.fillStyle(0x8e1020, 1);
    g.fillEllipse(x, by, 19 * k, 22 * k);
    g.fillStyle(0x2a060c, 1);
    g.fillEllipse(x, by, 12 * k, 15 * k);
    for (let i = 0; i < 14; i++) {
      const r = 14 + 62 * hash(h.at + i * 3) ** 1.3;
      const a = (hash(h.at + i * 5) - 0.5) * 1.1;
      g.fillStyle(i % 3 ? 0xb3162a : 0x7d0c1b, 1);
      g.fillCircle(x + h.dir * (10 + Math.cos(a) * r * k), by + Math.sin(a) * r * k, 1.4 + 3.2 * hash(h.at + i * 7) ** 2);
    }
  }
}

// Dáng: lướt đi người chúi, hai tay kéo sau → vặn người co nắm đấm quá hông → đấm thẳng qua bụng, giữ cứng → rụt tay về hông
function poseDonut(f, pose, x, y, side, now, elbowAt) {
  const atk = f.attack;
  const q = donutBeat(atk, now);
  const air = Math.sin(Math.min(1, q.fly) * Math.PI) + Math.sin(q.back * Math.PI);
  const wind = q.coil * (1 - q.hit);
  const out = q.hit * (1 - q.pull);
  const shake = (wind > 0.9 ? Math.sin(now * 1.1) * 1.6 : 0) + (out > 0.95 ? Math.sin(now * 0.9) * 0.7 : 0);
  const n = { x: x + side * (12 * air - 13 * wind + 13 * out), y: y + 5 * wind + 5 * out };
  pose.neck = n;
  pose.head = { x: n.x + side * (4 + 3 * out), y: n.y - 21 };
  pose.hip = { x: x + side * (-10 * air + 3 * wind - 9 * out), y: y + 59 };
  standLegs(pose, side, Math.max(wind, out), [26, 18], [33, 47], [-20, 22], [-50, 46]);
  const sh = { x: n.x, y: n.y + 8 };
  const other = atk.arm === 'L' ? 'R' : 'L';
  const rest = { x: sh.x - side * 12, y: sh.y + 38 };
  const cock = { x: sh.x - side * 34 + shake, y: sh.y + 14 };
  const fist = { x: sh.x + side * (ARM - 2) + shake, y: sh.y + 12 };
  const drawn = { x: sh.x - side * 16, y: sh.y + 26 };
  const main = q.u < 0 ? mix(rest, cock, q.coil) : q.pull > 0 ? mix(fist, drawn, q.pull) : mix(cock, fist, q.hit);
  const guard = mix(mix(rest, { x: sh.x + side * 34, y: sh.y + 10 }, wind), { x: sh.x - side * 26, y: sh.y + 24 }, out);
  for (const [s, h] of [[atk.arm, main], [other, guard]]) {
    pose['elbow' + s] = elbowAt(sh, h, ARM / 2 + 1, ARM / 2 + 1, side);
    pose['hand' + s] = h;
  }
}

// ---------- Checkmate ----------
// Số liệu của lần ném này: Checkmate, hay Muda Knife (một con dao)
const specOf = (atk) => (atk.one ? { ...TUNE.knives, ...TUNE.knife, volleys: 1, count: 1, fan: 0, stopDamage: TUNE.knife.damage } : TUNE.knives);
const knifeSeat = (f) => 'knife' + f.scene.fighters.indexOf(f); // Muda Knife đã dùng trong lần dừng này chưa, nhớ trong scene.stop
const canChant = (f) => !f.scene.stop || !f.scene.stop[knifeSeat(f)];

function startKnives(f, now) {
  const one = takeHold(f) && canChant(f);
  const B = specOf({ one });
  const aim = aimOf(f);
  const start = now + B.windup;
  const last = start + B.gap * (B.volleys - 1);
  f.attack = {
    aim, dir: sideOf(f, aim), turnAt: now, no: ++f.punchNo, start, until: last + 120, end: last + B.lag, windup: B.windup, fist: null,
    melee: true, knives: true, one, special: true, damage: 0, knock: 0, thrown: 0,
  };
  f.acting = true;
  f.rootUntil = last + B.lag;
  if (!one) return;
  f.busyUntil = f.rootUntil;
  f.startCooldown(now, f.char.specials.findIndex((s) => s.tune === TUNE.knives), B.cooldown);
  if (f.scene.stop) f.scene.stop[knifeSeat(f)] = true;
}

// Đang ném dao: đòn nhẹ không cắt được (Fighter.takeHit), Stand phải hiện ra
export const throwing = (f, now) => !!f.attack?.knives && now < f.attack.end;
// Muda Knife: DIO tự tay ném, The World ẩn (Fighter.standVisible)
export const bareThrow = (f, now) => throwing(f, now) && f.attack.one;
// Ném xong lượt đầu thì xoay được hướng cho lượt sau (Fighter.update gọi mỗi khung)
export function steerKnives(f, now) {
  const atk = f.attack;
  if (!throwing(f, now)) return;
  if (!atk.one) return turnAim(f, now, TUNE.knives.turn, atk.thrown > 0 && atk.thrown < TUNE.knives.volleys);
  // Muda Knife: đang hô thì ngắm lại được, sắp ném thì chốt
  turnAim(f, now, TUNE.knife.turn, now < atk.start - AIM_LOCK);
  if (now < atk.start) f.scene.popText(f, now < atk.start - 220 ? 'MUDA MUDA MUDA' : 'MUDAAA!', f.char.strike.css);
}

// GameScene.checkStandHits gọi mỗi khung: tới giờ thì ném một lượt
export function stepKnives(scene, f, now) {
  const atk = f.attack;
  const B = specOf(atk);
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
        special: true, light: !atk.one, chain: !atk.one, sound: atk.one ? 'muda_knife_hit' : undefined, dir: Math.sign(c) || atk.dir, castEnd: atk.start + (B.volleys - 1) * B.gap, // chain: không tính vào giới hạn đòn nhẹ, con nào cũng chỉ làm khựng
      });
      if (scene.stop) Object.assign(p, { damage: B.stopDamage, hung: true, fly: B.stopFly * (0.75 + 0.5 * hash(p.id)) });
    }
    scene.cameras.main.shake(atk.one ? 130 : 60, atk.one ? 0.008 : 0.003);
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
    if (!q.active || !(q.solid || t.isSolid(q)) || ay === by || ay > q.y === by > q.y) return;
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

// Dao đang bay chạm đất, vật đặc hay vách (bục mỏng thì xuyên qua): cắm lại rồi mờ dần (GameScene.updateProjectiles gọi). Dao đã cắm chỉ để nhìn, nằm chung danh sách với vệt máu (src/blood.js)
export function stickKnife(scene, p) {
  const at = surfaceOn(scene, p.fromX, p.fromY, p.x, p.y);
  if (!at) return false;
  if (at.y < 900 && !p.quiet) sfx(scene, 'knife_stick', at.x);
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
    if ((!p.rain && surfaceOn(scene, p.x, p.y, x, y)) || targets(p.owner).some((foe) => foe.bodyTouch(x, y, p.r + 6, p.x, p.y) || foe.standTouch(x, y, p.r + 6, scene.now, p.x, p.y))) {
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
  sfx(scene, 'blink', f.x);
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
  const B = specOf(atk);
  const n = Math.max(0, Math.min(B.volleys - 1, Math.floor((now - atk.start + B.gap * 0.55) / B.gap)));
  const at = atk.start + n * B.gap;
  const from = n ? at - B.gap * 0.55 : at - (atk.one ? CHANT_COIL : atk.windup); // Muda Knife: hô gần xong mới co tay
  return { n, wind: out3(seg(now, from, at - 45)), out: out3(seg(now, at - 45, at + 50)) };
}

// The World ném: vặn người, tay ném kéo chéo qua vai bên kia, rồi quét ngang ra trước; hai tay luân phiên. Trả về true nếu đang ném
export function poseDio(f, pose, x, y, side, now, elbowAt) {
  if (donuting(f, now)) {
    poseDonut(f, pose, x, y, side, now, elbowAt);
    return true;
  }
  if (!throwing(f, now) || f.attack.one) return false;
  const atk = f.attack;
  const { n, wind, out } = beatOf(atk, now);
  const rest = 1 - seg(now, atk.end - specOf(atk).lag * 0.7, atk.end);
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

// Dao kẹp trong tay lúc lấy đà: tay The World, Muda Knife thì tay DIO
export function drawKnivesInHand(g, f, now, pose) {
  if (!throwing(f, now)) return;
  const atk = f.attack;
  const { n, wind, out } = beatOf(atk, now);
  if ((wind < 0.3 && !atk.one) || out > 0.75 || atk.thrown > n) return;
  const near = atk.dir > 0 ? 'R' : 'L';
  const h = pose['hand' + (n % 2 ? (near === 'R' ? 'L' : 'R') : near)];
  const base = Math.atan2(-atk.aim.y, atk.aim.x) + atk.dir * 1.1 * (1 - out);
  begin(g, h.x, atk.dir);
  if (atk.one) ITEMS.dio.knife(px({ x: h.x + Math.cos(base) * 18, y: h.y - Math.sin(base) * 18 }, base, KNIFE_BIG));
  else for (const k of [-0.6, -0.3, 0, 0.3, 0.6]) ITEMS.dio.knife(px({ x: h.x + Math.cos(base + k) * 15, y: h.y - Math.sin(base + k) * 15 }, base + k, 1.15));
}

// Muda Knife, dáng DIO: tay trước cầm dao giơ cạnh đầu, rung theo từng tiếng hô, tay sau chỉ về đích → kéo dao ra sau qua vai → quật qua đầu ra thẳng phía trước → buông xuống
function knifeHand(f, front, sh, now) {
  const atk = f.attack;
  const side = atk.dir;
  const u = atk.aim;
  const { wind, out } = beatOf(atk, now);
  const up = out3(seg(now, atk.start - atk.windup, atk.start - atk.windup + 240));
  const rest = seg(now, atk.end - TUNE.knife.lag * 0.6, atk.end);
  const idle = { x: sh.x + side * 10, y: sh.y + 46 };
  if (!front) return mix(mix(idle, { x: sh.x + u.x * 44, y: sh.y + u.y * 44 + 6 }, up), { x: sh.x - side * 24, y: sh.y + 32 }, Math.max(out, rest));
  const beat = Math.sin((now - atk.start) / 47) * 2.5 * (1 - wind); // mỗi tiếng MUDA một nhịp
  const ready = { x: sh.x + side * 26, y: sh.y - 20 + beat };
  const back = { x: sh.x - side * 34, y: sh.y - 24 };
  const over = { x: sh.x + u.x * 18 - side * 4, y: sh.y - 42 + u.y * 18 };
  const gone = { x: sh.x + u.x * 50, y: sh.y + u.y * 50 };
  if (out > 0) return mix(out < 0.5 ? mix(back, over, out * 2) : mix(over, gone, out * 2 - 1), idle, rest);
  return mix(mix(idle, ready, up), back, wind);
}
// Thế thân lúc đó: đứng tấn, ngả ra sau lấy đà, ném thì chúi hẳn tới, chân trước dậm lên
export function dioStance(f, now) {
  if (!bareThrow(f, now)) return null;
  const { wind, out } = beatOf(f.attack, now);
  const rest = 1 - seg(now, f.attack.end - TUNE.knife.lag * 0.6, f.attack.end);
  const m = (hold, back, go) => (hold + (back - hold) * wind * (1 - out) + (go - hold) * out) * rest;
  return { lean: m(-0.05, -0.38, 0.5), low: m(6, 11, 15), legs: [m(-0.4, -0.55, -0.85), m(-0.05, 0.1, 0.1), m(0.34, 0.5, 0.75), m(0.5, 0.85, 1)], k: out > 0 ? 0.6 : 0.3 };
}

// DIO: chỉ tay theo hướng ném; lấy đà dừng thời gian thì dang tay trước ra. Blink không có động tác tay (người dùng chốt 2026-12-26)
export function dioHand(f, s, now) {
  if (f.char.id !== 'dio') return null;
  const atk = f.attack;
  const front = s === (f.face > 0 ? 'R' : 'L');
  const sh = f.shoulder();
  if (f.castAt > now) {
    const k = out3(seg(now - f.castFrom, 0, 260));
    return mix({ x: f.x + f.face * 12, y: sh.y + 44 }, { x: sh.x + f.face * (front ? 48 : -44), y: sh.y - (front ? 26 : 8) }, k);
  }
  if (donuting(f, now)) {
    // Chỉ tay về phía đối thủ ra lệnh cho The World
    const k = out3(seg(now - (atk.start - atk.windup), 0, 200)) * (1 - seg(now, atk.end - TUNE.donut.back, atk.end));
    return front ? mix({ x: f.x + f.face * 12, y: sh.y + 44 }, { x: sh.x + f.face * 49, y: sh.y - 6 }, k) : null;
  }
  if (bareThrow(f, now)) return knifeHand(f, front, sh, now);
  if (front && throwing(f, now)) return { x: sh.x + atk.aim.x * 50, y: sh.y + atk.aim.y * 50 };
  return null;
}

// ---------- Máy điều khiển DIO ----------
// Mốc: số của chiêu lúc bài đánh dưới đây được viết (2026-12-28). Máy so TUNE với mốc rồi tự đổi cách đánh (src/aitune.js).
// KHÔNG sửa bảng này khi chỉnh TUNE, sửa theo là máy hết biết số đã đổi. Chỉ sửa khi viết lại bài đánh.
// power: tổng sát thương (cộng điểm cho hiệu ứng riêng); time: lấy đà cộng thu về (ms)
const MARK = {
  basic: { power: 15, time: 600, reach: 122 },
  rush: { power: 45, time: 460, reach: 176, range: 135 },
  knives: { power: 30, time: 850 },
  knife: { power: 50, time: 2950 },
};
const { worth, longer, closeIn } = gauge(TUNE, MARK, {
  basic: (B) => B.damage,
  rush: (B) => B.damage * B.hits,
  knives: (B) => B.damage * B.count * B.volleys,
  knife: (B) => B.damage,
}, { knives: (B) => B.windup + B.gap * (B.volleys - 1) + B.lag });
const basicAt = () => Math.max(60, 190 + longer('basic')); // vào gần bấy nhiêu thì đánh thường
const dioPlan = (me, foe, gap, now) => weigh((can) => dioPick(me, foe, gap, now, can), {
  worth, slots: [['rush'], ['knives', 'knife'], ['rush'], []], jab: { ready: me.basicReady(now) >= 1 && gap < basicAt(), key: 'basic' },
});
// Chọn chiêu: { slot, odds: tỉ lệ tung mỗi khung hình, now: tung ngay }; null: chưa có chiêu nào hợp lúc này
// can: ô nào được đưa ra (weigh hỏi lại khi có chiêu đáng hơn hẳn)
function dioPick(me, foe, gap, now, can) {
  const ready = (i) => me.specialReady(now, i) >= 1;
  const use = (i) => can(i) && ready(i);
  const dy = Math.abs(foe.torso.position.y - me.torso.position.y);
  if (me.castAt) return { slot: 2, must: true, odds: 0 }; // đang lấy đà dừng thời gian: chọn sẵn ô Donut
  const rush = (me.readyAts[0] || 0) < now + 2500;
  if (ready(3) && gap < 650 && dy < 240) {
    // Dừng thời gian: đủ giết, sắp thua, hay trận đã vào guồng. Đối thủ cũng dừng được thì đừng dừng trước cho không
    const sum = (rush ? TUNE.rush.damage * TUNE.rush.hits : 0) + TUNE.knives.stopDamage * TUNE.knives.count * TUNE.knives.volleys * 3 + TUNE.donut.damage;
    const rival = foe.char.stopsTime && foe.char.specials.some((sp, i) => sp.stopsTime && foe.specialReady(now, i) >= 1);
    if (sum >= foe.hp || me.hp < me.maxHp * 0.3) return { slot: 3, must: true, odds: 0.12, now: true };
    if (rush && !rival && (Math.min(foe.hp / foe.maxHp, me.hp / me.maxHp) < 0.75 || (me.sharp && goodStop(foe, gap)))) return { slot: 3, must: true, odds: 0.03, now: true };
  }
  if (me.sharp && use(0) && gap < 200 + longer('rush')) {
    if (sureRush(me, foe, TUNE.rush)) return { slot: 0, key: 'rush', odds: 0.5, now: true };
  } else if (use(0) && gap < 190 + longer('rush') && dy < 80) return { slot: 0, key: 'rush', odds: 0.08, close: true, range: closeIn('rush') };
  // Đủ yên để hô thì ném Muda Knife, đừng Blink lại gần
  if (use(1) && canCall(me, foe, now)) return { slot: 1, key: 'knife', odds: 0.06, now: true };
  // Kẻ giữ khoảng cách: thoắt lại gần rồi đấm
  if (use(2) && gap > TUNE.blink.far + 50 && dy < 200 && (rush || me.basicReadyAt < now + 300)) return { slot: 2, key: rush ? 'rush' : 'basic', odds: foe.char.standMelee ? 0.02 : 0.05, now: true };
  // Dao ném được mọi hướng: đối thủ ở ngoài tầm đấm, kể cả đứng bục trên hay dưới sát bên
  if (use(1) && Math.hypot(gap, dy) > 125 && gap < TUNE.knives.range && dy < 260) return { slot: 1, key: 'knives', odds: 0.03, now: true };
  return null;
}

// Đủ yên để đứng hô Muda Knife: đối thủ ở tít xa, ở xa mà không chạy lại, hay còn đứng hở gần hết quãng hô, mà không phải đang tung chiêu tầm xa (họ bắn trước là mất chiêu)
function canCall(me, foe, now) {
  const B = TUNE.knife;
  const gap = Math.abs(foe.x - me.x);
  if (gap < TUNE.knives.range && worth('knives') > worth('knife') * 1.25) return false; // Checkmate giờ đáng hơn hẳn mà ném tới được
  const calm = gap > 600 && (foe.x - me.x) * foe.torso.velocity.x > -1; // đứng xa mà không chạy lại: đang lùi, đang giữ khoảng cách, vừa bị đánh văng
  return !me.scene.stop && farThreat(foe, me, now) < 2 && gap < B.range && me.isGrounded() && (gap > B.near || calm || (gap > 200 && openFor(foe, now) > B.windup * need(0.7, worth('knife'))));
}

// Đang dừng thời gian, đối thủ đứng yên: Donut, rồi đấm liên hoàn, đấm thường, ném dao liên tục. Chưa đủ gần thì chạy lại, không bao giờ đứng chờ. Trả về chiêu muốn chọn (hoặc -1)
const RUN = 3; // máy tính nhẩm: chạy một điểm mất bấy nhiêu ms (dư ra một chút)
const KNIFE_FAR = 260; // xa hơn thì chạy lại rồi mới ném: hết dừng dao còn phải bay, xa quá là họ né được
function dioStop(me, foe, now, out, scene) {
  const gap = Math.abs(foe.x - me.x);
  const up = me.torso.position.y - foe.torso.position.y; // dương: đối thủ ở trên
  const d = Math.hypot(gap, up);
  const left = stopLeft(me, now); // còn cử động được bấy lâu
  const { rush, knives, donut } = TUNE;
  const hit = closeIn('rush') - 10; // gần bấy nhiêu thì loạt đấm trúng
  out.aim = me.aimAt(foe);
  if (now < me.busyUntil || inFlurry(me, now)) return scene.stop[seat(me)] || me.attack?.flurry ? 1 : -1; // tay còn bận: chọn sẵn Checkmate cho kịp giờ
  if (canDonut(me, now)) {
    if (me.slot === 2) out.special = true;
    return 2;
  }
  // Chạy lại gần, chọn sẵn chiêu sắp dùng
  const chase = (slot) => {
    out.move = gap > Math.min(96, hit - 10) ? Math.sign(foe.x - me.x) || 1 : 0;
    if (up > 120 && gap < 160) out.jump = true;
    if (up < -120 && gap < 160) out.drop = true;
    out.aim = null;
    return slot;
  };
  const run = (to) => Math.max(0, d - to) * RUN; // chạy tới lúc cách họ bấy nhiêu thì mất bao lâu
  const far = run(donut.range - 10);
  if (far && !scene.stop[seat(me)] && left - far > donutMs() + Math.max(0, lineLeft(me, now) - far)) return chase(2);
  if (me.specialReady(now, 0) >= 1 && left > rush.windup + rush.ms + run(hit - 5)) {
    if (me.slot !== 0 || d >= hit) return chase(0);
    out.special = true;
    return 0;
  }
  if (d < basicAt() - 45 && me.basicReady(now) >= 1 && left > TUNE.basic.windup + 50) {
    out.basic = true;
    return 1;
  }
  const toss = knives.windup + knives.gap; // ném trọn hai lượt
  if (left > toss && d < knives.range && (d < KNIFE_FAR || left - run(KNIFE_FAR) < toss)) {
    if (me.slot === 1) out.special = true;
    return 1;
  }
  return chase(1);
}

// Đang rơi xuống vực mà Blink dùng được: thoắt chéo lên về phía đất liền. Trả về { slot, aim } hay null
function dioRescue(me, now, scene) {
  const t = scene.terrain;
  const { x, y } = me.torso.position;
  if (scene.stop || me.torso.velocity.y < 3 || y < 480 || !t.isPit(x) || t.platUnder(me, x, y + FEET) || me.isStunned(now) || me.specialReady(now, 2) < 1) return null;
  return { slot: 2, aim: unit(t.safeX(x) - x, -200) };
}

// Khối máy: ComAI, aisense, comsharp hỏi ở đây, không biết tên nhân vật. Nghĩa từng mục: đầu src/aisense.js
const ai = {
  plan: dioPlan,
  basicAt,
  // Ung dung, coi thường đối thủ khi đang hơn; sắp thua thì dùng mọi thủ đoạn, dồn chiêu
  temper: (me) => (me.hp < me.maxHp * 0.35 ? { wait: 0.6, cast: 1.6, dodge: 1.2 } : { wait: 1.2, think: 1.3, dodge: 0.8 }),
  stop: dioStop,
  rescue: dioRescue,
  aim: (me, foe, now, out) => (throwing(me, now) || (out.special && me.slot === 1) ? leadShot(me, foe, 20, out.special ? TUNE.knives.windup : 0) : undefined), // dao còn cầm thì cứ xoay đón đầu
  // Người khác dè chừng DIO
  channeling: (me, now) => !!me.attack?.one && now < me.attack.start, // đang hô: xoay theo đối thủ
  hold: (me, foe, now) => me.slot === 1 && canCall(me, foe, now), // Checkmate không ném xa tới đó
  muzzle(f, now) {
    const atk = f.attack;
    if (!atk || !throwing(f, now)) return null;
    const B = specOf(atk);
    const list = Array.from({ length: B.volleys - atk.thrown }, (_, i) => atk.start + (atk.thrown + i) * B.gap);
    return comingShots(f, now, atk.no, list.flatMap((t) => Array(B.count).fill(t)), atk.aim, B, B.size);
  },
  danger: (f, now) => (f.attack?.one && now < f.attack.start ? { key: `m${f.attack.no}`, leap: f.attack.start - 120, wide: true } : null), // sắp ném: nhảy qua
  attack: (atk) => (atk.knives ? { touch: false } : atk.blink ? { dodge: 0 } : null),
};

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
  ai,
  name: 'DIO',
  stand: 'The World',
  standColor: 0xffd24a,
  gait: GAIT,
  standMelee: true, // The World là Stand cận chiến: ra đánh thay DIO, đánh xong biến mất
  standMoves: ['Muda Muda Rush', 'Checkmate', 'The World'], // Blink: chỉ DIO dịch chuyển, Stand không hiện
  stopsTime: TUNE.world, // dừng được thời gian: src/timestop.js đọc số ở đây
  strike: { word: 'MUDA!', voice: 'muda', css: '#ffe9a6', tint: GOLD }, // tiếng hô và màu cú đấm nặng (oraImpact)
  look: { sn: 'dio' }, // hình vẽ trong src/figures/stick/dio.js
  standLook: { sn: 'tw', aura: [0xff9a14, 0xfff0a4, 0xffcf45] },
  basic: TUNE.basic,
  // Đứng yên mà đánh thường thì trúng người cách bấy nhiêu: 210 đo lúc tầm bằng mốc, chỉnh reach thì tự dài ngắn theo
  get basicSpan() {
    return 210 + longer('basic');
  },
  habits: { space: 0.3, wait: 0.9, punish: 1, think: 160 }, // nết của máy base: ung dung bước tới, không vội ra đòn
  specials: [
    tuned(TUNE.rush, {
      name: 'Muda Muda Rush',
      blocks: true, // loạt đấm chặn được vật bay: máy dùng để đỡ (src/comparry.js)
      get duration() {
        const B = TUNE.rush;
        return B.windup + B.ms + B.lag;
      },
      run: (f, opp, now) => startFlurry(f, now, TUNE.rush, FISTS),
    }),
    tuned(TUNE.knives, {
      name: 'Checkmate',
      hold: { ms: () => TUNE.knife.hold, can: canChant, bare: true }, // giữ nút: Muda Knife
      gate: (f) => (stoppedByMe(f) ? true : undefined), // đang dừng thời gian: ném được ngay, khỏi chờ hồi
      get duration() {
        const B = TUNE.knives;
        return B.windup + B.gap * (B.volleys - 1) + B.lag;
      },
      run: (f, opp, now) => startKnives(f, now),
    }),
    tuned(TUNE.blink, {
      name: 'Blink',
      aimless: true,
      escapes: true, // văng khỏi DIO'S CASTLE vẫn dùng để tự cứu được (stages/castleout.js)
      // Không dùng được lúc đang dừng thời gian; chính DIO đang dừng thì ô này là Donut, sáng lên khi đối thủ trong tầm
      gate: (f) => (stoppedByMe(f) ? canDonut(f, f.scene.now) : f.scene.stop ? false : undefined),
      get duration() {
        return TUNE.blink.windup;
      },
      run: (f, opp, now) => (stoppedByMe(f) ? startDonut(f, now) : startBlink(f, now)),
    }),
    tuned(TUNE.world, {
      name: 'The World',
      aimless: true,
      stopsTime: true, // đang bị người khác dừng thời gian vẫn bấm được (src/timestop.js)
      get duration() {
        return TUNE.world.windup;
      },
      run: (f, opp, now) => startCast(f, now),
    }),
  ],
};

export default dio;
