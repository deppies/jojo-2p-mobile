// Cơ chế riêng của Jotaro (Star Platinum): ORA!, Ora Ora Rush, Star Finger, Inhale. Dừng thời gian (Star Platinum: The World) ở src/timestop.js, đấm liên hoàn ở src/flurry.js.
// Trạng thái là dữ liệu thuần: đòn đang ra nằm trong f.attack (ora, flurry, finger, inhale), f.castFrom / f.castAt là lúc bấm và lúc thời gian dừng, nên Mandom tua lại được.
import Phaser from 'phaser';
import { tuned } from '../specials.js';
import { showReach, strike } from '../reach.js';
import { barrageHit, drawBarrageBack, drawBarrageFront, flash, hash } from '../barrage.js';
import { takeHold } from '../holdkey.js';
import { bleed } from '../blood.js';
import { inFlurry, mix, out3, punchImpact, seg, standLegs, startFlurry, turnAim, unit } from '../flurry.js';
import { castRay } from './sale.js';
import { jailed } from './josuke.js';
import { erasing } from './okuyasu.js';
import { standsFirm } from './ringo.js';
import { openFor } from '../aisense.js';
import { goodStop, leadShot, sureRush } from '../comsharp.js';
import { gauge, need, weigh } from '../aitune.js';
import { sfx } from '../audio/sfx.js';

const M = Phaser.Physics.Matter.Matter;
const ARM = 52; // tay Star Platinum dài bấy nhiêu (Fighter.js STAND_ARM)
const VIOLET = 0xb48cff;

// ===================== SỐ LIỆU JOTARO (chỉnh ở đây) =====================
// Đơn vị: ms = mili giây (1000 = 1 giây). damage: máu bị trừ (máu gốc: life.hp trong src/rules.js). knock: lực hất văng.
// Bản dev: gõ TUNE.jotaro trong Console để xem và đổi thử ngay trong trận.
export const TUNE = {
  // ORA! (chiêu thường): Star Platinum co tay lấy đà thật sâu rồi đấm một cú nặng, trúng thì đánh bay
  basic: {
    kind: 'punch', name: 'ORA!', ora: true, // kiểu chiêu và tên: đừng đổi
    damage: 15, // trúng người hay Stand của họ
    knock: 18, // lực đánh bay, bay theo hướng đấm
    reach: 122, // cả Stand lao tới, nắm đấm với xa bấy nhiêu tính từ chỗ Stand đứng
    lunge: 12, // Jotaro nhoài tới
    windup: 200, // lấy đà (ms)
    active: 200, // nắm đấm có hiệu lực bấy lâu (ms)
    lag: 400, // thu tay (ms)
    cooldown: 2500, // hồi chiêu (ms)
  },
  // Ora Ora Rush: đấm liên hoàn, trúng thì đối thủ choáng tại chỗ, cú cuối đánh bay. KHÔNG chặn vật bay. Chỉ đòn mạnh cắt được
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
  // Judge: GIỮ nút ở ô Ora Ora Rush. Star Platinum lao tới tóm cổ; trúng thì một tay giữ, một tay đấm liên hoàn, Jotaro nói một câu, rồi đấm mạnh. Từ lúc lấy đà tới cú đấm cuối không gì cắt được (vẫn mất máu). Chộp hụt thì hở
  judge: {
    hold: 260, // giữ nút bấy lâu mới là Judge, thả sớm hơn là Ora Ora Rush (ms)
    cooldown: 14000, // hồi chiêu của ô 1 sau khi tung Judge, tính từ lúc tung (ms)
    range: 290, // máy chỉ tung khi đối thủ trong tầm này
    windup: 550, // lấy đà (ms)
    reach: 330, // bàn tay Star Platinum với tới bấy nhiêu, tính từ thân Jotaro
    dash: 260, // lao hết tầm trong bấy lâu (ms)
    size: 16, // bán kính vùng chộp quanh bàn tay
    grab: 2, // sát thương lúc tóm được
    ms: 2300, // đấm liên hoàn bấy lâu (ms); tiếng dài 2,4 giây
    hits: 14, // số cú tính sát thương
    damage: 2, // sát thương mỗi cú (14 cú là 28); không giết được, để dành cho cú cuối
    line: 3350, // Jotaro nói bấy lâu, tay vẫn giữ cổ (ms); câu nói dài 3,5 giây
    finish: 25, // sát thương cú đấm mạnh cuối (cả chiêu là 55)
    knock: 24, // lực đánh bay của cú cuối
    lag: 700, // chộp hụt: đứng yên, hở bấy lâu (ms)
    recover: 350, // đấm xong thu tay (ms)
  },
  // Star Finger: hai ngón tay vươn dài đâm thẳng, một mục tiêu. Trúng người vẫn vươn hết chiều dài, xuyên qua bục mỏng; đất, vách, bục dày thì chặn. Hụt thì hở
  finger: {
    cooldown: 8000, // hồi chiêu, tính từ lúc tung (ms)
    range: 410, // máy chỉ tung khi đối thủ trong tầm này
    windup: 500, // lấy đà (ms)
    damage: 35, // sát thương
    knock: 17, // lực đánh bay
    reach: 450, // đầu ngón tay với tới bấy nhiêu, tính từ thân Jotaro
    thick: 10, // bán kính vùng trúng quanh ngón tay
    pierce: 60, // xuyên qua bục mỏng tới bấy nhiêu, dày hơn thì bị chặn (bề dày bục: thick trong plats của map)
    active: 160, // ngón tay có hiệu lực bấy lâu (ms)
    lag: 600, // đâm hụt: đứng yên, hở bấy lâu (ms)
    recover: 240, // đâm trúng: bận thêm bấy lâu thôi (ms)
  },
  // Inhale: Star Platinum hít mạnh, kéo đối thủ ở hướng đang hít lại gần, đẩy joystick thì đổi hướng. Ai đang bị hút thì chỉ đi, nhảy được, không ra đòn được; hút xong hai bên ra đòn được cùng lúc. Không gây sát thương, không kéo vật bay
  inhale: {
    cooldown: 8000, // hồi chiêu, tính từ lúc tung (ms)
    range: 390, // máy chỉ tung khi đối thủ trong tầm này
    windup: 250, // lấy đà (ms)
    ms: 1000, // hít tối đa bấy lâu (ms), đối thủ tới sát thì dừng sớm
    reach: 400, // kéo được người cách Jotaro tối đa bấy nhiêu
    half: 130, // vùng hút rộng mỗi bên bấy nhiêu
    turn: 400, // đẩy joystick lúc đang hít: hướng hít xoay theo nhanh bấy nhiêu (độ mỗi giây)
    cut: 0.3, // từ lúc lấy đà tới lúc hít xong: Jotaro được giảm bấy nhiêu phần sát thương (0.3 là 30%)
    pull: 8.4, // kéo mỗi khung hình bấy nhiêu điểm (tốc độ chạy là move.run trong Luật chung: chạy ngược lại thì nhích ra được chút ít, tăng tốc hay nhảy ra xa thì thoát)
    stop: 78, // kéo tới sát bấy nhiêu thì chiêu tự dừng, Jotaro rảnh tay ngay
    lag: 90, // thu về (ms)
    daze: 500, // hút xong mà đối thủ còn trong luồng gió: họ choáng bấy lâu, không đi, nhảy, ra đòn được (ms)
  },
  // Star Platinum: The World: dừng thời gian. Không gì cắt được, kể cả bị đánh bay lúc lấy đà. Đòn trúng người đang bị dừng dồn lại, hết giờ nổ cùng lúc
  world: {
    cooldown: 45000, // hồi chiêu, tính từ lúc tung (ms)
    range: 2000, // máy chỉ tung khi đối thủ trong tầm này
    windup: 1500, // lấy đà (ms)
    wave: 1000, // sóng đảo màu, cả hai đứng yên, chưa tính vào thời gian dừng (ms)
    ms: 5000, // dừng bấy lâu (ms)
  },
};
// ======================================================================

// Nhịp động tác (chỉ để vẽ, không ảnh hưởng cân bằng)
const POKE = 70; // Star Finger: duỗi tay rồi ngón tay vươn hết trong bấy lâu
const DRAW_BACK = 200; // thu tay, thu ngón tay về
const HUSH = 60; // Inhale: khoá ra đòn gia hạn mỗi khung, dài hơn một khung hình là đủ
const OPEN = 110; // dừng thời gian: bung tay ra trong bấy lâu cuối lúc lấy đà
const CAST_KEEP = 420; // dừng xong Star Platinum còn giữ dáng bấy lâu
const FISTS = { fist: 0x806ad6, dark: 0x4d3d94, cuff: 0x2f3b39, light: 0xb9aaf6, glow: VIOLET }; // màu nắm đấm Star Platinum

export const JOTARO_TIMERS = ['castAt', 'castFrom'];
export function newJotaro(f) {
  f.castAt = 0; // lúc thời gian sẽ dừng (đã bấm Star Platinum: The World); bị đánh cũng không mất
  f.castFrom = 0;
}

// ---------- Ra chiêu ----------
const aimOf = (f) => (f.aimInput ? unit(f.aimInput.x, f.aimInput.y) : { x: f.face, y: 0 });
const sideOf = (f, aim) => (Math.abs(aim.x) > 0.3 ? Math.sign(aim.x) : f.face);

function startFinger(f, now) {
  const B = TUNE.finger;
  const aim = aimOf(f);
  const dir = sideOf(f, aim);
  const start = now + B.windup;
  f.attack = {
    aim, dir, no: ++f.punchNo, arm: dir > 0 ? 'R' : 'L', start, until: start + B.active, end: start + B.lag, windup: B.windup, fist: null,
    melee: true, finger: true, special: true, damage: B.damage, knock: B.knock, len: 0,
  };
  f.acting = true;
  f.rootUntil = start + B.lag;
}

function startInhale(f, now) {
  const B = TUNE.inhale;
  const aim = aimOf(f);
  const start = now + B.windup;
  f.attack = {
    aim, dir: sideOf(f, aim), turnAt: now, no: ++f.punchNo, arm: 'R', start, until: start + B.ms, end: start + B.ms + B.lag, windup: B.windup, fist: null,
    melee: true, inhale: true, special: true, damage: 0, knock: 0,
  };
  f.acting = true;
  f.rootUntil = start + B.ms;
}

// ---------- Judge ----------
// f.attack: judge. Chưa tóm được: start là lúc bắt đầu lao, until là lúc hết tầm. Tóm được (caught): start là lúc tóm, mọi nhịp tính từ đó
const HOME = 44; // chỗ Stand đứng thường, cách người (Fighter.js STAND_GAP)
const GRIP = 54; // từ cổ Star Platinum tới cổ người bị tóm
const SNAP = 70; // cú đấm cuối bật ra trong bấy lâu
const JAB = 92; // một cú đấm liên hoàn (chỉ để vẽ)
const punchAt = () => TUNE.judge.ms + TUNE.judge.line;
export const judging = (f, now) => !!f.attack?.judge && now < f.attack.until;

function startJudge(f, now) {
  const B = TUNE.judge;
  const raw = aimOf(f);
  const dir = sideOf(f, raw);
  const aim = unit(dir * Math.max(0.7, Math.abs(raw.x)), Math.max(-0.7, Math.min(0.25, raw.y))); // lao tới trước, chếch lên được, không cắm xuống đất
  const wall = castRay(f, aim, -28, B.reach, TUNE.finger.pierce);
  const T = f.torso.position;
  const long = wall ? Math.hypot(wall.x - T.x, wall.y - T.y + 28) - 10 : B.reach;
  const start = now + B.windup;
  const until = start + B.dash;
  f.attack = {
    aim, dir, no: ++f.punchNo, arm: dir > 0 ? 'R' : 'L', start, until, end: until + B.lag, windup: B.windup, fist: null,
    melee: true, judge: true, caught: false, special: true, damage: B.finish, knock: B.knock, far: Math.max(0, long - HOME - GRIP),
  };
  f.acting = true;
  f.rootUntil = f.busyUntil = f.standUntil = f.attack.end;
  f.startCooldown(now, f.char.specials.findIndex((s) => s.tune === TUNE.rush), B.cooldown);
}

// Bàn tay Star Platinum lúc đang lao tới; null: không phải lúc chộp (cột Super Fly, map Bohemian Rhapsody cũng hỏi)
export function judgeHand(f, now) {
  const atk = f.attack;
  if (!atk?.judge || atk.caught || now < atk.start || now >= atk.until) return null;
  const b = f.standBase(now);
  return { x: b.x + atk.aim.x * GRIP, y: b.y + 6 + atk.aim.y * GRIP };
}

// Buông ra giữa chừng: rảnh tay ngay (stepActing lo phần hết bận)
const letGo = (f) => {
  f.attack = null;
  f.standUntil = f.scene.now;
};

// GameScene.checkStandHits gọi mỗi khung từ lúc lao tới tới cú đấm cuối
export function stepJudge(scene, f, now) {
  if (f.attack.caught) return stepHeld(scene, f, now);
  const B = TUNE.judge;
  const atk = f.attack;
  const o = f.opponent;
  const h = judgeHand(f, now);
  // Cánh tay đang vươn: từ vai Star Platinum tới bàn tay (mỗi khung lao chưa tới một cánh tay nên không ai lọt qua)
  const s = f.standBase(now);
  const { touched, body } = strike(scene, o, { x: s.x + atk.dir * 4, y: s.y + 8 }, h, B.size, now);
  if (o.hp <= 0 || (!touched && !body)) return;
  if (touched) scene.hitStand(o, touched, now);
  const stuck = jailed(o) || o.mods.wolf || o.isFrozen(now); // không nhấc lên được: đấm luôn cú mạnh
  const S = f.standBase(now);
  const res = scene.applyHit(f, o, stuck ? { damage: B.finish, knock: B.knock, special: true, dir: atk.dir, aim: atk.aim } : { damage: B.grab, knock: 0, light: true, chain: true, special: true, dir: atk.dir, aim: atk.aim }, now);
  if (f.attack !== atk) return; // bị bắn trả chết giữa chừng
  if (stuck || res.redirected || res.iframe || res.firm || o.hp <= 0) {
    f.attack = { ...atk, until: now, end: now + B.recover };
    f.rootUntil = f.busyUntil = f.standUntil = now + B.recover;
    return;
  }
  if (!o.halted) {
    o.cancelDraw();
    o.releaseGrip();
    Object.assign(o, { attack: null, flyFrom: 0, flyArc: false, climbUntil: 0, slamUntil: 0 });
  }
  const P = o.torso.position;
  const at = { x: P.x, y: P.y - (o.halted || o.torso.isStatic ? 0 : 16) }; // nhấc khỏi mặt đất một chút
  const until = now + punchAt() + 120;
  f.attack = { ...atk, caught: true, start: now, until, end: until + B.recover, beat: -1, spot0: { x: S.x, y: S.y }, held: at, boom: false };
  f.rootUntil = f.busyUntil = f.standUntil = f.cooldownUntil = f.attack.end;
  punchImpact(scene, { x: P.x, y: P.y - 34, from: { x: P.x - atk.dir * 40, y: P.y - 34 } }, 0.9, VIOLET);
  sfx(scene, 'grab', P.x);
  scene.popText(o, 'GOTCHA!', f.char.strike.css);
  scene.hitstop(90);
}

// Đang giữ cổ: treo đối thủ tại chỗ, đấm, nói, rồi đấm mạnh
function stepHeld(scene, f, now) {
  const B = TUNE.judge;
  const atk = f.attack;
  const o = f.opponent;
  const u = now - atk.start;
  if (atk.boom) return;
  const P = o.torso.position;
  // Tuột mất (rơi vực, map dời đi, hồn bị tách...): thôi
  if (o.hp <= 0 || Math.hypot(P.x - atk.held.x, P.y - atk.held.y) > 120) return letGo(f);
  if (u >= punchAt()) {
    atk.boom = true;
    const at = { x: P.x, y: P.y - 14, from: { x: P.x - atk.dir * 46, y: P.y - 6 } };
    const aim = unit(atk.dir, -0.3);
    punchImpact(scene, at, 2, VIOLET);
    scene.shock(at, 1.6, VIOLET);
    scene.popText(f, 'ORA!', f.char.strike.css);
    sfx(scene, 'judge_punch', P.x);
    if (!o.halted) o.staggerUntil = 0;
    scene.applyHit(f, o, { damage: B.finish, knock: B.knock, special: true, dir: atk.dir, aim, blood: true, quiet: true }, now);
    scene.cameras.main.shake(260, 0.014);
    scene.hitstop(170);
    return;
  }
  if (!o.halted && !o.torso.isStatic && !o.pins.length) {
    o.staggerUntil = Math.max(o.staggerUntil, now + 160); // không đi, nhảy, ra đòn được
    o.face = -atk.dir;
    o.flyFrom = 0;
    const v = { x: (atk.held.x - P.x) * 0.35, y: (atk.held.y - P.y) * 0.35 };
    for (const b of [o.torso, o.head]) M.Body.setVelocity(b, v);
    o.spring(o.torso, atk.dir * 0.1, 0.25, 0.6);
  }
  if (u >= B.ms) {
    if (atk.said < 1 && u >= B.ms + 1300) {
      atk.said = 1;
      scene.popText(f, '...IS MY STAND!', f.char.strike.css);
      scene.cameras.main.shake(120, 0.006); // tiếng dằn giữa câu nói
    } else if (atk.said === undefined) {
      atk.said = 0;
      scene.popText(f, 'THE ONE TO JUDGE...', f.char.strike.css);
    }
    return;
  }
  const beat = Math.min(B.hits - 1, Math.floor((u / B.ms) * B.hits));
  if (beat <= atk.beat) return;
  atk.beat = beat;
  const at = { x: P.x - atk.dir * 12 + (hash(beat + atk.no) - 0.5) * 18, y: P.y + [-18, 16, -4, 24, -26][beat % 5] };
  barrageHit(scene, at, { x: atk.dir, y: 0 }, FISTS);
  scene.cameras.main.shake(50, 0.003);
  if (!o.halted && !o.torso.isStatic) {
    M.Body.setAngularVelocity(o.head, atk.dir * (beat % 2 ? 0.3 : -0.2));
    for (const s of ['L', 'R']) M.Body.setAngularVelocity(o['lArm' + s], atk.dir * (hash(beat * 3) - 0.3) * 0.5);
  }
  // Loạt đấm không kết liễu: để dành cho cú cuối
  if (o.halted || o.hp > B.damage * scene.powerOf(f) + 1) {
    const res = scene.applyHit(f, o, { damage: B.damage, knock: 0, light: true, chain: true, flurry: true, quiet: true, special: true, dir: atk.dir, aim: { x: atk.dir, y: 0 } }, now);
    if (f.attack === atk && res.redirected) letGo(f);
  }
}

// Chỗ Star Platinum đứng lúc Judge; b: chỗ đứng thường
function judgeBase(f, b, now) {
  const B = TUNE.judge;
  const atk = f.attack;
  const t = now - atk.start;
  if (atk.caught) {
    const S = { x: atk.held.x - atk.dir * GRIP, y: atk.held.y - 24 };
    const out = out3(seg(t, punchAt() - SNAP, punchAt())) * 12;
    const at = mix(atk.spot0, { x: S.x + atk.dir * out, y: S.y }, out3(seg(t, 0, 160)));
    return mix(at, b, out3(seg(now, atk.until, atk.end)));
  }
  const k = t < 0 ? 0 : out3(seg(t, 0, B.dash)) * (1 - seg(now, atk.end - 260, atk.end));
  const back = t < 0 ? 16 * out3(1 + t / atk.windup) : 16 * (1 - seg(t, 0, 60));
  return { x: b.x + atk.aim.x * (atk.far * k - back), y: b.y + atk.aim.y * (atk.far * k - back) };
}

// Lấy đà: thu người, một tay chìa ra ngắm, tay chộp kéo về sau → lao thẳng, tay chộp vươn hết cỡ → tay sau giữ cổ, tay trước đấm liên hoàn → kéo nắm đấm quá hông, giữ → đấm bật ra → thu về
function poseJudge(f, pose, x, y, side, now, put) {
  const atk = f.attack;
  const t = now - atk.start;
  const near = side > 0 ? 'R' : 'L';
  const far = near === 'R' ? 'L' : 'R';
  const rest = 1 - seg(now, atk.caught ? atk.until : atk.end - 260, atk.end);
  const lean = (n, hx, w) => {
    pose.neck = mix({ x, y }, n, rest);
    pose.head = { x: pose.neck.x + side * hx * rest, y: pose.neck.y - 24 + 3 * rest };
    pose.hip = { x: x + side * w * rest, y: y + 59 };
    return { x: pose.neck.x + side * 3, y: pose.neck.y + 8 };
  };
  if (!atk.caught) {
    if (t < 0) {
      const k = out3(seg(t + atk.windup, 0, atk.windup * 0.75));
      const shake = k > 0.95 ? Math.sin(now * 1.1) * 1.3 : 0;
      const sh = lean({ x: x - side * 13 * k + shake, y: y + 8 * k }, 6 * k, 3 * k);
      standLegs(pose, side, k, [22, 21], [27, 48], [-14, 25], [-38, 49]);
      put(far, sh, mix(pose['hand' + far], { x: sh.x - side * 32, y: sh.y + 2 }, k)); // tay chộp kéo về sau
      put(near, sh, mix(pose['hand' + near], { x: sh.x + side * 38, y: sh.y + 4 }, k));
      return;
    }
    const k = out3(seg(t, 0, 70)) * rest;
    const u = atk.aim;
    const sh = lean({ x: x + side * 8, y: y + 4 }, 9, -22);
    standLegs(pose, side, k, [8, 26], [-14, 46], [-24, 18], [-58, 30]); // hai chân kéo dài phía sau
    put(far, sh, mix(pose['hand' + far], { x: sh.x + u.x * (ARM - 1), y: sh.y - 4 + u.y * (ARM - 1) }, k));
    put(near, sh, mix(pose['hand' + near], { x: sh.x - side * 20, y: sh.y + 28 }, k));
    return;
  }
  const B = TUNE.judge;
  const P = punchAt();
  const cock = out3(seg(t, B.ms, B.ms + 420)) * (1 - seg(t, P - SNAP, P));
  const out = out3(seg(t, P - SNAP, P));
  const v = (t % JAB) / JAB;
  const jab = t < B.ms ? (v < 0.35 ? out3(v / 0.35) : 1 - (v - 0.35) / 0.65) : 0;
  const strain = cock > 0.95 ? Math.sin(now * 1.1) * 1.4 * seg(t, P - 900, P) : 0;
  const sh = lean({ x: x + side * (5 + 4 * jab - 11 * cock + 14 * out) + strain, y: y + 4 + 3 * cock }, 6 + 2 * jab, -6 + 5 * cock - 10 * out);
  standLegs(pose, side, rest, [26, 18], [32, 47], [-20, 22], [-48, 46]);
  // Tay sau giữ chặt cổ đối thủ tới cú đấm cuối
  const neck = f.opponent.pose().neck;
  const grip = Math.hypot(neck.x - sh.x, neck.y - sh.y) < 80 ? { x: neck.x - side * 3, y: neck.y + 2 } : { x: sh.x + side * 50, y: sh.y - 10 };
  put(far, sh, mix(pose['hand' + far], mix(grip, { x: sh.x - side * 18, y: sh.y + 28 }, out), rest));
  const rib = { x: sh.x - side * 16, y: sh.y + 24 };
  const low = [26, 12, 34, 20][Math.floor(t / JAB) % 4];
  const hit = { x: sh.x + side * 48, y: sh.y + low };
  const back = { x: sh.x - side * 34, y: sh.y + 20 };
  const last = { x: sh.x + side * (ARM - 1), y: sh.y + 14 };
  const fist = out > 0 ? mix(back, last, out) : cock > 0 ? mix(rib, back, cock) : mix(rib, hit, jab);
  put(near, sh, mix(pose['hand' + near], fist, rest));
}

// Loạt nắm đấm nhoè quanh tay đang đấm: dùng chung hình với đấm liên hoàn. hits lớn để không bao giờ vẽ cú cuối
function drawJudge(g, f, now, draw) {
  const atk = f.attack;
  const t = now - atk.start;
  if (!atk.caught || t >= TUNE.judge.ms) return;
  const b = f.standBase(now);
  draw(g, { x: b.x, y: b.y + 14, u: { x: atk.dir, y: 0 }, side: atk.dir, t, ms: 1e6, hits: 100, reach: 34, colors: FISTS });
}

// DIO dùng chung: số lấy từ stopsTime của người dùng chiêu
export function startCast(f, now) {
  const B = f.char.stopsTime;
  f.castFrom = now;
  f.castAt = now + B.windup;
  f.rootUntil = now + B.windup;
  f.standUntil = now + B.windup + CAST_KEEP;
}

// ---------- Mỗi khung ----------
// Star Finger: đo cả ngón tay từ thân Jotaro tới đầu ngón (GameScene.checkStandHits gọi)
export function stepFinger(scene, f, now) {
  const atk = f.attack;
  if (atk.done) return;
  const o = f.opponent;
  const hand = f.standFist(now);
  if (!hand) return;
  const O = { x: f.torso.position.x, y: f.torso.position.y - 28 };
  // Sát bục hay vách thì bàn tay Stand có thể thò qua, nhưng chỉ đo tới chỗ ngón tay bị chặn
  const over = Math.max(0, (hand.x - O.x) * atk.aim.x + (hand.y - O.y) * atk.aim.y - atk.far);
  const tip = { x: hand.x - atk.aim.x * over, y: hand.y - atk.aim.y * over };
  const a = hand.shoulder; // từ vai Stand, không phải từ người Jotaro
  const { touched, body } = strike(scene, o, a, tip, TUNE.finger.thick, now);
  if (!touched && !body) return;
  // Ngón tay xuyên qua người, vẫn vươn hết chiều dài; at: chỗ đâm vào
  const T = f.torso.position;
  const on = touched || { x: o.x, y: o.torso.position.y - 12 };
  const far = Math.max(60, (on.x - T.x) * atk.aim.x + (on.y - T.y + 28) * atk.aim.y);
  atk.done = true;
  const at = { x: T.x + atk.aim.x * far, y: T.y - 28 + atk.aim.y * far };
  if (touched) scene.hitStand(o, touched, now);
  punchImpact(scene, { ...at, from: a }, 1.3, VIOLET);
  sfx(scene, 'bullet_hit', at.x);
  f.busyUntil = f.rootUntil = now + TUNE.finger.recover;
  atk.end = Math.max(now + TUNE.finger.recover, atk.start + POKE + 60 + DRAW_BACK); // đâm sát người cũng kịp thấy ngón tay dài hết cỡ rồi mới rụt
  const res = scene.applyHit(f, o, { damage: atk.damage, knock: atk.knock, special: true, dir: atk.dir, aim: atk.aim, blood: true }, now);
  if (!res.iframe && !res.stored && !res.redirected) bleed(scene, at.x, at.y, atk.aim.x, atk.aim.y, atk.damage);
}

// Đang hít (tính cả lấy đà): xoay hướng được, được giảm sát thương
export const inhaling = (f, now) => !!f.attack?.inhale && now < f.attack.until;
export function steerInhale(f, now) {
  if (inhaling(f, now)) turnAim(f, now, TUNE.inhale.turn);
}
export const inhaleGuard = (f, now, damage) => (inhaling(f, now) ? Math.max(1, Math.round(damage * (1 - TUNE.inhale.cut))) : damage);

// Inhale: kéo đối thủ trong vùng hút lại gần, dọc theo hướng đang hít
export function stepInhale(scene, f, now) {
  const B = TUNE.inhale;
  const { aim: u, start } = f.attack;
  const o = f.opponent;
  const T = f.torso.position;
  const P = o.torso.position;
  for (let k = B.half; k <= B.reach; k += 60) showReach(scene, { c: [T.x + u.x * (k - B.half / 2), T.y + u.y * (k - B.half / 2), B.half], k: 'range' });
  if (scene.over || o.halted || o.hp <= 0 || o.pins.length || o.heldBy || o.torso.isStatic) return;
  const [dx, dy] = [P.x - T.x, P.y - T.y];
  const along = dx * u.x + dy * u.y;
  const d = Math.hypot(dx, dy);
  if (along <= 0 || d > B.reach || Math.abs(dy * u.x - dx * u.y) > B.half) return;
  if (d <= B.stop + 8) {
    o.hushUntil = Math.max(now, start + 1) + B.lag; // hai bên rảnh tay cùng một lúc
    // Đã kéo tới sát (người đang chạy ngược thì còn hở vài điểm): ngừng hít, rảnh tay ngay
    const until = Math.max(now, start + 1);
    f.attack = { ...f.attack, until, end: until + B.lag }; // đổi cả object: bản lưu để tua vẫn giữ giờ cũ
    f.busyUntil = Math.min(f.busyUntil, until + B.lag);
    f.rootUntil = Math.min(f.rootUntil, until);
    dazeFoe(scene, o, until, now);
    return;
  }
  if (now + HUSH >= f.attack.until && !f.attack.dazed) {
    // Hết giờ hít mà họ vẫn còn trong luồng gió
    f.attack = { ...f.attack, dazed: true };
    dazeFoe(scene, o, f.attack.until, now);
  }
  o.hushUntil = now + HUSH >= f.attack.until ? f.attack.end : now + HUSH; // đang bị hút: không ra đòn được; tuột khỏi luồng gió thì rảnh ngay
  const pull = Math.min(B.pull * Math.min(1, (now - start) / 120), d - B.stop); // luồng gió mạnh dần lúc đầu
  const [vx, vy] = [(-dx / d) * pull, (-dy / d) * pull];
  const ground = o.isGrounded();
  // Đứng trên đất thì chỉ trượt ngang, trừ khi hít từ hẳn phía trên: nhấc bổng lên
  const lift = ground && vy > -pull * 0.5 ? 0 : vy;
  o.shift(vx, lift);
  if (lift < 0) for (const b of o.parts) M.Body.setVelocity(b, { x: b.velocity.x, y: Math.min(b.velocity.y, 1) }); // đang bị hút lên thì không rơi
  if (Math.abs(vx) < 1) return;
  const away = -Math.sign(vx);
  if (!o.isStunned(now)) o.spring(o.torso, away * 0.24, 0.12, 0.8); // chống lại luồng gió: người ngả ngược ra
  if (ground && Math.floor(now / 90) !== Math.floor((now - 17) / 90)) scene.puff(o.x + away * 10, o.floorY - 2, 2);
}

// Hút xong (tới sát hay hết giờ): đối thủ choáng, bỏ dở đòn đang ra. Jotaro bị cắt ngang giữa chừng thì không có (người dùng yêu cầu 2026-12-27)
// Đang ra chiêu không gì cắt được thì không choáng: True Man's World, Judge, Erase
function dazeFoe(scene, o, from, now) {
  if (now < o.iframeUntil || standsFirm(o, { damage: 1 }) || judging(o, now) || erasing(o, now)) return;
  o.dropTapShot();
  o.cancelDraw();
  o.attack = null;
  o.staggerUntil = Math.max(o.staggerUntil, from + TUNE.inhale.daze);
  scene.popText(o, 'STUNNED!', '#d9c8ff');
}

// Chỗ nắm đấm ORA! chạm (hay hết tầm): chớp, sóng xung kích. Tiếng hô và màu lấy từ strike của nhân vật
export function oraImpact(scene, f, fist, hit) {
  const { word, css, tint } = f.char.strike;
  punchImpact(scene, fist, (hit ? 1.7 : 0.7), tint);
  if (!hit) return;
  scene.shock(fist, 1.25, tint);
  scene.popText(f, word, css);
}

// ---------- Star Platinum: hiện lúc nào, đứng đâu ----------
export const jotaroOut = (f, now) => (f.castFrom > 0 && !!f.char.stopsTime && now < f.castFrom + f.char.stopsTime.windup + CAST_KEEP) || (!!f.attack && (f.attack.finger || f.attack.inhale || f.attack.judge) && now < f.attack.end);

export function jotaroBase(f, b, now) {
  const atk = f.attack;
  if (atk?.judge && now < atk.end) return judgeBase(f, b, now);
  if (!atk?.finger || now >= atk.end) return b;
  const t = now - atk.start;
  const k = t < 0 ? -0.6 * out3(1 + t / atk.windup) : out3(seg(t, 0, 50)) * (1 - seg(now, atk.end - DRAW_BACK, atk.end));
  return { x: b.x + atk.aim.x * 22 * k, y: b.y + atk.aim.y * 22 * k };
}

// Đầu ngón tay Star Finger lúc này: { x, y, from: bàn tay, shoulder, ext }; b: chỗ Stand đứng
export function fingerTip(f, b, now) {
  const atk = f.attack;
  const t = now - atk.start;
  if (t < 0 || now >= atk.end) return null;
  const T = f.torso.position;
  if (!atk.len) {
    // Chạm đất, vách hay bục dày thì ngón tay chỉ dài tới đó
    const wall = castRay(f, atk.aim, -28, TUNE.finger.reach, TUNE.finger.pierce);
    const d = wall ? Math.hypot(wall.x - T.x, wall.y - T.y + 28) : Infinity;
    atk.far = wall ? d - TUNE.finger.thick - 6 : TUNE.finger.reach; // đo trúng tới đây
    atk.len = wall ? Math.max(70, d - 4) : TUNE.finger.reach; // vẽ tới đây
  }
  const back = seg(now, atk.end - DRAW_BACK, atk.end - 40);
  const u = atk.aim;
  const sh = { x: b.x + atk.dir * 4, y: b.y + 8 };
  const arm = ARM * (0.35 + 0.65 * out3(seg(t, 0, POKE * 0.5))) * (1 - 0.6 * back);
  const from = { x: sh.x + u.x * arm, y: sh.y + u.y * arm };
  const k = out3(seg(t, POKE * 0.35, POKE)) * (1 - back);
  const far = { x: T.x + u.x * atk.len, y: T.y - 28 + u.y * atk.len };
  // Đối thủ (hay vách) sát quá thì ngón tay không thụt ngược vào bàn tay
  const more = Math.max(6, (far.x - from.x) * u.x + (far.y - from.y) * u.y);
  const tip = mix(from, more > 6 ? far : { x: from.x + u.x * 6, y: from.y + u.y * 6 }, k);
  return { x: tip.x, y: tip.y, from, shoulder: sh, ext: k };
}

// Dáng Star Platinum. Trả về true nếu đang làm chiêu riêng
export function poseJotaro(f, pose, x, y, side, now, elbowAt) {
  const near = side > 0 ? 'R' : 'L';
  const far = near === 'R' ? 'L' : 'R';
  const atk = f.attack;
  const put = (s, sh, h) => {
    pose['elbow' + s] = elbowAt(sh, h, ARM / 2 + 1, ARM / 2 + 1, side);
    pose['hand' + s] = h;
  };
  if (atk?.ora && now < atk.start + 260) {
    poseOra(pose, atk, x, y, side, now, put);
    return true;
  }
  if (atk?.judge && now < atk.end) {
    poseJudge(f, pose, x, y, side, now, put);
    return true;
  }
  if (atk?.finger && now < atk.end) {
    const t = now - atk.start;
    const u = atk.aim;
    if (t < 0) {
      // Lấy đà: xoay vai ra sau, kéo tay về sát tai, hai ngón chỉ thẳng về đích; tay kia giơ ra trước ngắm
      const k = out3(seg(t + atk.windup, 0, atk.windup * 0.7));
      const shake = k > 0.95 ? Math.sin(now * 0.9) * 1.2 : 0;
      pose.neck = { x: x - side * 9 * k, y: y + 5 * k };
      pose.head = { x: x - side * 4 * k, y: y - 19 };
      pose.hip = { x: x + side * 3 * k, y: y + 59 };
      standLegs(pose, side, k, [20, 22], [22, 50], [-14, 25], [-36, 50]);
      const sh = { x: pose.neck.x - side * 3, y: pose.neck.y + 8 };
      put(near, sh, mix(pose['hand' + near], { x: sh.x - u.x * 26 + shake, y: sh.y - u.y * 26 - 8 }, k));
      put(far, sh, mix(pose['hand' + far], { x: sh.x + u.x * 38, y: sh.y + u.y * 38 + 6 }, k));
      return true;
    }
    const tip = fingerTip(f, { x, y }, now);
    const hold = 1 - seg(now, atk.end - DRAW_BACK, atk.end);
    pose.neck = { x: x + side * 7 * hold, y: y + 4 * hold };
    pose.head = { x: x + side * 12 * hold, y: y - 20 };
    pose.hip = { x: x - side * 14 * hold, y: y + 59 };
    standLegs(pose, side, hold, [28, 17], [34, 47], [-20, 22], [-50, 45]);
    if (tip) put(near, tip.shoulder, tip.from);
    put(far, { x: x - side * 2, y: y + 8 }, { x: x - side * 16, y: y + 34 });
    return true;
  }
  if (atk?.inhale && now < atk.end) {
    // Hít: ưỡn ngực, ngửa đầu, hai tay dang ra sau nắm chặt; ngực phồng dần
    const t = now - atk.start;
    const k = t < 0 ? out3(1 + t / atk.windup) : 1 - seg(now, atk.until, atk.end);
    const fill = seg(t, 0, atk.until - atk.start);
    const shake = t > 0 ? Math.sin(now * 0.7) * 0.9 : 0;
    pose.neck = { x: x + side * (5 + 3 * fill) * k, y: y + (4 - 3 * fill) * k + shake * 0.4 };
    const tilt = atk.aim.y; // hít lên thì ngửa đầu, hít xuống thì cúi
    pose.head = { x: x + side * (13 + 2 * fill + 9 * tilt) * k + shake, y: y - 17 + 5 * Math.max(0, tilt) * k };
    pose.hip = { x: x - side * 5 * k, y: y + 59 };
    standLegs(pose, side, k, [20, 22], [24, 50], [-14, 26], [-38, 50]);
    const sh = { x: pose.neck.x, y: pose.neck.y + 8 };
    put(near, sh, mix(pose['hand' + near], { x: sh.x - side * 24, y: sh.y + 36 - 5 * fill }, k));
    put(far, sh, mix(pose['hand' + far], { x: sh.x - side * 34, y: sh.y + 27 - 5 * fill }, k));
    return true;
  }
  const W = f.char.stopsTime?.windup ?? 0;
  if (f.castFrom && now < f.castFrom + W + CAST_KEEP) {
    // Dừng thời gian: thu người, bắt chéo hai tay trước ngực, rồi bung thẳng hai tay ra
    const t = now - f.castFrom;
    const curl = out3(seg(t, 0, W - OPEN));
    const open = out3(seg(t, W - OPEN, W));
    const rest = seg(t, W + CAST_KEEP - 160, W + CAST_KEEP);
    const hold = 1 - rest;
    pose.neck = { x: x + side * (-6 * curl + 12 * open) * hold, y: y + (9 * curl - 12 * open) * hold };
    pose.head = { x: pose.neck.x + side * (3 * curl - 2 * open) * hold, y: pose.neck.y - 24 + 4 * curl * (1 - open) };
    pose.hip = { x: x - side * 3 * open * hold, y: y + 58 };
    standLegs(pose, side, Math.max(curl, open) * hold, [20, 23], [25, 51], [-18, 25], [-38, 50]);
    const sh = { x: pose.neck.x, y: pose.neck.y + 8 };
    const cross = (s) => ({ x: sh.x + side * 14 * s, y: sh.y + 6 + 3 * s });
    const wide = (s) => ({ x: sh.x + side * 47 * s, y: sh.y - 18 });
    put(near, sh, mix(pose['hand' + near], mix(cross(-1), wide(1), open), curl * hold));
    put(far, sh, mix(pose['hand' + far], mix(cross(1), wide(-1), open), curl * hold));
    return true;
  }
  return false;
}

// ORA!: vặn cả người ra sau, nắm đấm kéo quá hông; bật ra thì hông, vai xoay theo, cả thân lao tới, giữ cứng rồi mới thu về
function poseOra(pose, atk, x, y, f, now, put) {
  const t = now - atk.start;
  const u = atk.aim;
  const { arm } = atk;
  const other = arm === 'L' ? 'R' : 'L';
  if (t < 0) {
    const k = out3(1 + t / Math.max(1, atk.windup));
    const shake = k > 0.92 ? Math.sin(now * 1.1) * 1.3 : 0;
    const n = { x: x - f * 17 * k + shake, y: y + 8 * k };
    pose.neck = n;
    pose.head = { x: n.x + f * 5 * k, y: n.y - 23 };
    pose.hip = { x: x + f * 1 * k, y: y + 60 };
    standLegs(pose, f, k, [21, 22], [25, 49], [-13, 25], [-36, 49]);
    const sh = { x: n.x, y: n.y + 8 };
    put(arm, sh, mix({ x: x + f * 20, y: y + 6 }, { x: n.x - f * 30 - u.x * 8, y: n.y + 26 - u.y * 14 }, k)); // kéo quá hông
    put(other, sh, mix({ x: x + f * 22, y: y + 8 }, { x: n.x + f * 36, y: n.y + 8 }, k)); // tay kia chìa ra ngắm
    return;
  }
  const hold = 1 - seg(t, 195, 260);
  const fist = pose['hand' + arm];
  const n = mix({ x: x + f * 4, y }, { x: fist.x - u.x * (ARM - 1) - f * 4, y: fist.y - u.y * (ARM - 1) - 8 }, hold);
  pose.neck = n;
  pose.head = { x: n.x + f * 7 * hold, y: n.y - 21 };
  pose.hip = { x: n.x - f * 24 * hold, y: n.y + 53 };
  standLegs(pose, f, hold, [30, 16], [36, 46], [-24, 18], [-56, 38]); // nhoài hẳn tới
  put(arm, { x: n.x + f * 4, y: n.y + 8 }, fist);
  put(other, { x: n.x, y: n.y + 9 }, mix({ x: x + f * 22, y: y + 8 }, { x: n.x - f * 20, y: n.y + 28 }, hold));
}

// Jotaro: đứng tấn nhẹ lúc Star Platinum ra tay, chỉ tay về đích; dừng thời gian thì đưa tay lên vành mũ
export function jotaroStance(f, now, moving) {
  const atk = f.attack;
  const busy = (atk && (atk.finger || atk.inhale || atk.judge || atk.knives) && now < atk.end) || f.castAt > now;
  return busy && !moving ? { lean: -0.05, low: 8, legs: [-0.42, -0.05, 0.36, 0.5], k: 0.24 } : null;
}
export function jotaroHand(f, s, now) {
  if (s !== (f.face > 0 ? 'R' : 'L')) return null;
  if (f.castAt > now) {
    const h = f.head.position;
    const k = out3(seg(now - f.castFrom, 0, 220));
    return mix({ x: f.x + f.face * 16, y: f.torso.position.y + 18 }, { x: h.x + f.face * 17, y: h.y - 5 }, k);
  }
  const atk = f.attack;
  if (!(atk?.finger || atk?.judge) || now >= atk.end) return null; // Judge: chỉ thẳng ngón tay về phía người bị xử
  const sh = f.shoulder();
  return { x: sh.x + atk.aim.x * 50, y: sh.y + atk.aim.y * 50 };
}

// ---------- Hình quanh Star Platinum ----------
// Vẽ TRƯỚC Stand: vệt gió sau nắm đấm ORA!
export function drawJotaroBack(g, f, now) {
  const atk = f.attack;
  if (atk?.judge) return drawJudge(g, f, now, drawBarrageBack);
  if (!atk?.ora) return;
  const t = now - atk.start;
  if (t < 0 || t > 150) return;
  const fist = f.standFist(now);
  if (!fist) return;
  const fade = 1 - t / 150;
  const u = unit(fist.x - fist.from.x, fist.y - fist.from.y);
  const d = Math.hypot(fist.x - fist.from.x, fist.y - fist.from.y);
  const at = (a, b) => ({ x: fist.x + u.x * a - u.y * b, y: fist.y + u.y * a + u.x * b });
  for (const [w, c, a] of [[19, f.char.strike.tint, 0.5], [9, 0xffffff, 0.9]]) {
    g.fillStyle(c, a * fade);
    g.fillPoints([at(-d - 46, 0), at(-10, -w), at(12, 0), at(-10, w)], true);
  }
  // Vạch gió bị xé hai bên cánh tay
  for (let i = 0; i < 6; i++) {
    const o = (i - 2.5) * 13;
    const from = -d - 20 - 40 * hash(i + atk.no);
    g.fillStyle(0xffffff, 0.75 * fade);
    g.fillPoints([at(from, o), at(from + 40, o - 2), at(-18 - Math.abs(o), o * 0.8), at(from + 40, o + 2)], true);
  }
}

// Vẽ SAU Stand: ngón tay Star Finger, luồng gió Inhale
export function drawJotaroFront(g, f, now, pose) {
  const atk = f.attack;
  if (atk?.judge) drawJudge(g, f, now, drawBarrageFront);
  if (atk?.finger) drawFinger(g, f, atk, now, pose);
  if (atk?.inhale) drawInhale(g, f, atk, now, pose);
}

function drawFinger(g, f, atk, now, pose) {
  if (now >= atk.end) return;
  const u = atk.aim;
  const s = atk.dir;
  const h = pose['hand' + atk.arm];
  const t = now - atk.start;
  const tip = t < 0 ? { x: h.x + u.x * 17, y: h.y + u.y * 17 } : fingerTip(f, f.standBase(now), now);
  if (!tip) return;
  const d = (tip.x - h.x) * u.x + (tip.y - h.y) * u.y;
  const p = (a, o) => ({ x: h.x + u.x * a - u.y * o * s, y: h.y + u.y * a + u.x * o * s }); // o dương: phía dưới khi đâm ngang
  if (t < 0) {
    // Đầu ngón loé sáng lúc sắp đâm
    const k = seg(-t, 160, 0);
    if (k > 0) {
      g.fillStyle(0xffffff, 0.9 * k);
      const r = 4 + 9 * k;
      g.fillPoints([p(17 - r, 0), p(17, -2), p(17 + r * 1.6, 0), p(17, 2)], true);
      g.fillPoints([p(15, 0), p(17, -r), p(19, 0), p(17, r)], true);
    }
  } else if (t < POKE + 90) {
    // Vệt xé gió dọc hai ngón tay
    const fade = 1 - seg(t, POKE, POKE + 90);
    for (const [w, c, a] of [[13, VIOLET, 0.45], [7.5, 0xffffff, 0.75]]) {
      g.fillStyle(c, a * fade);
      g.fillPoints([p(-24, 0), p(d * 0.6, -w), p(d + 22, 0), p(d * 0.6, w)], true);
    }
  }
  // Ngón giữa (dưới, dài hơn) rồi ngón trỏ: hai tông, có đốt, thuôn về đầu
  for (const [o, long, dark, main] of [[2.9, 0, 0x4d3d94, 0x5644a6], [-2.5, -5, 0x5644a6, 0x806ad6]]) {
    const L = Math.max(9, d + long);
    const ring = (w, off) => [p(0, o - w + off), p(L * 0.7, o - w * 0.86 + off), p(L - 4, o - w * 0.66 + off), p(L, o + off), p(L - 4, o + w * 0.66 + off), p(L * 0.7, o + w * 0.86 + off), p(0, o + w + off)];
    g.fillStyle(dark, 1);
    g.fillPoints(ring(3.5, 0), true);
    g.fillStyle(main, 1);
    g.fillPoints(ring(2.1, -0.9), true);
    g.lineStyle(1, 0x35276f, 0.8);
    for (let a = 26; a < L - 14; a += 34) {
      const [m, n] = [p(a, o - 3), p(a + 1.5, o + 3)];
      g.lineBetween(m.x, m.y, n.x, n.y);
    }
  }
}

// Luồng gió xoáy bị hút vào miệng: các dải trắng mảnh uốn cong, càng gần miệng càng chụm và nhanh
function drawInhale(g, f, atk, now, pose) {
  const t = now - atk.start;
  if (t < 0 || now >= atk.until + 80) return;
  const u = atk.aim;
  const m = { x: pose.head.x + atk.dir * 5 + u.x * 6, y: pose.head.y + 6 + u.y * 6 };
  const { reach, half } = TUNE.inhale;
  const show = Math.min(1, t / 160) * (1 - seg(now, atk.until, atk.until + 80));
  const at = (k, lane, twist) => { // k: 1 ngoài rìa vùng hút, 0 ở miệng
    const a = reach * k;
    const b = (lane * half * 0.95 + Math.sin(k * 7 + twist) * 15) * k ** 0.8;
    return { x: m.x + u.x * a - u.y * b, y: m.y + u.y * a + u.x * b };
  };
  for (let i = 0; i < 22; i++) {
    const q = t / (430 + (i % 5) * 55) + i * 0.618;
    const n = Math.floor(q);
    const v = q - n;
    const id = n * 23 + i;
    const lane = hash(id) * 2 - 1;
    const twist = hash(id + 3) * 6;
    const far = 0.55 + 0.45 * hash(id + 7);
    const head = far * (1 - v ** 1.5);
    const tail = Math.min(far * 1.05, head + 0.1 + 0.16 * hash(id + 1));
    const w = (1.4 + 3 * hash(id + 5)) * (0.45 + head);
    const pts = [];
    for (let j = 0; j <= 6; j++) pts.push(at(tail + ((head - tail) * j) / 6, lane, twist));
    g.fillStyle(i % 4 ? 0xffffff : 0xd9c8ff, (0.35 + 0.45 * hash(id + 9)) * show * Math.min(1, v * 6));
    const edge = (j, o) => { // mép dải: lệch ngang so với hướng hít
      const f2 = Math.sin((j / 6) * Math.PI) * w * o;
      return [pts[j].x - u.y * f2, pts[j].y + u.x * f2];
    };
    for (let j = 0; j < 6; j++) {
      g.fillTriangle(...edge(j, -1), ...edge(j + 1, -1), ...edge(j, 1));
      g.fillTriangle(...edge(j + 1, -1), ...edge(j + 1, 1), ...edge(j, 1));
    }
  }
  // Xoáy nhỏ ngay trước miệng
  for (let i = 0; i < 3; i++) {
    const v = (t / 240 + i / 3) % 1;
    const far = 44 * (1 - v) + 3;
    const [ra, rb] = [4.5 * (1 - v) + 1.5, 17 * (1 - v) + 2];
    const ring = Array.from({ length: 14 }, (_, n) => {
      const [a, b] = [far + Math.cos((n / 14) * Math.PI * 2) * ra, Math.sin((n / 14) * Math.PI * 2) * rb];
      return { x: m.x + u.x * a - u.y * b, y: m.y + u.y * a + u.x * b };
    });
    g.lineStyle(2.4 * v + 0.6, 0xffffff, 0.75 * v * show);
    g.strokePoints(ring, true, true);
  }
}

// Loé trắng vàng hình sao từ Star Platinum lúc thời gian dừng (src/timestop.js gọi)
export function castFlash(scene, x, y) {
  flash(scene, x, y, 32, { duration: 420, scale: 1.9 }, (g) => {
    for (const [c, r, w] of [[0xffe07a, 150, 15], [0xffffff, 110, 9]]) {
      g.fillStyle(c, 1);
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const l = r * (i % 2 ? 0.45 : 1);
        const [cx, sy] = [Math.cos(a), Math.sin(a)];
        g.fillPoints([{ x: -sy * w, y: cx * w }, { x: cx * l, y: sy * l }, { x: sy * w, y: -cx * w }], true);
      }
      g.fillCircle(0, 0, w * 1.7);
    }
  });
}

// ---------- Máy điều khiển Jotaro ----------
// Mốc: số của chiêu lúc bài đánh dưới đây được viết (2026-12-28). Máy so TUNE với mốc rồi tự đổi cách đánh (src/aitune.js).
// KHÔNG sửa bảng này khi chỉnh TUNE, sửa theo là máy hết biết số đã đổi. Chỉ sửa khi viết lại bài đánh.
// power: tổng sát thương (cộng điểm cho hiệu ứng riêng); time: lấy đà cộng thu về (ms)
const MARK = {
  basic: { power: 15, time: 600, reach: 122 },
  rush: { power: 45, time: 460, reach: 176, range: 135 },
  judge: { power: 55, time: 1250, reach: 330, range: 290 },
  finger: { power: 35, time: 1100, reach: 450, range: 410 },
  inhale: { reach: 400, range: 390 },
};
const { worth, longer, closeIn } = gauge(TUNE, MARK, {
  basic: (B) => B.damage,
  rush: (B) => B.damage * B.hits,
  judge: (B) => B.grab + B.damage * B.hits + B.finish,
  finger: (B) => B.damage,
});
const basicAt = () => Math.max(60, 190 + longer('basic')); // vào gần bấy nhiêu thì đánh thường
const jotaroPlan = (me, foe, gap, now) => weigh((can) => jotaroPick(me, foe, gap, now, can), {
  worth, slots: [['rush', 'judge'], ['finger'], ['rush'], []], jab: { ready: me.basicReady(now) >= 1 && gap < basicAt(), key: 'basic' },
});
// Đối thủ còn kẹt tại chỗ bấy lâu (ms): đang hở, hay đang dở một đòn dài. Judge không gì cắt được nên họ đang ra đòn cũng chộp
const stuckFor = (foe, now) => Math.max(openFor(foe, now), foe.attack && now < foe.attack.until ? foe.attack.until - now : 0);
// Chọn chiêu: { slot, odds: tỉ lệ tung mỗi khung hình, now: tung ngay }; null: chưa có chiêu nào hợp lúc này
// can: ô nào được đưa ra (weigh hỏi lại khi có chiêu đáng hơn hẳn)
function jotaroPick(me, foe, gap, now, can) {
  const ready = (i) => me.specialReady(now, i) >= 1;
  const use = (i) => can(i) && ready(i);
  const soon = (i, ms) => (me.readyAts[i] || 0) < now + ms;
  const dy = Math.abs(foe.torso.position.y - me.torso.position.y);
  // Đang hít: chọn sẵn Ora Ora Rush, kéo tới nơi là đấm
  if (inhaling(me, now)) return ready(0) ? { slot: 0, must: true, close: true, range: closeIn('rush'), odds: (gap < 105 || me.attack.until - now < 130) && gap < closeIn('rush') ? 0.6 : 0 } : null;
  // Dừng thời gian để dành: khi dồn được trọn bộ, đủ giết, hay sắp thua. Đối thủ cũng dừng được thì đừng dừng trước cho không
  if (ready(3) && gap < 650 && dy < 240) {
    const [rush, finger] = [soon(0, 2500), soon(1, 3000)];
    const sum = (rush ? TUNE.rush.damage * TUNE.rush.hits : 0) + (finger ? TUNE.finger.damage : 0) + TUNE.basic.damage;
    const rival = foe.char.stopsTime && foe.char.specials.some((sp, i) => sp.stopsTime && foe.specialReady(now, i) >= 1);
    if (sum >= foe.hp || (me.hp < me.maxHp * 0.3 && sum >= 50)) return { slot: 3, must: true, odds: 0.12, now: true };
    const opened = Math.min(foe.hp / foe.maxHp, me.hp / me.maxHp) < 0.7; // trận đã vào guồng, không tung ngay đầu trận
    if (rush && finger && !rival && (me.sharp ? opened && goodStop(foe, gap) : opened)) return { slot: 3, must: true, odds: 0.03, now: true };
  }
  const pulled = me.attack?.inhale && now - me.attack.until < 600; // vừa kéo được tới sát: đấm liên hoàn ngay
  if (me.sharp && use(0) && gap < 200 + longer('rush')) {
    if (sureRush(me, foe, TUNE.rush)) return { slot: 0, key: 'rush', odds: 0.5, now: true };
  } else if (use(0) && gap < 130 + longer('rush') && dy < 80) return { slot: 0, key: 'rush', odds: pulled ? 0.5 : 0.08, close: true, range: closeIn('rush') };
  // Judge không bị cắt nhưng lấy đà lâu: đợi đối thủ hở đủ lâu
  const judge = use(0) && canJudge(me, foe);
  if (judge && stuckFor(foe, now) > TUNE.judge.windup * need(0.7, worth('judge'))) return { slot: 0, key: 'judge', odds: 0.25, now: true };
  // Hít rồi đấm liên hoàn; chưa có đấm liên hoàn thì hít để kịp ORA!
  const drag = use(2) && gap > 170 && gap < closeIn('inhale') && dy < 200 && !foe.pins.length;
  if (drag && foe.attack?.special && !foe.attack.flurry && foe.attack.until - now > 600) return { slot: 2, must: true, odds: 0.2, now: true }; // họ đang đứng tung chiêu dài: hít là họ bỏ dở
  if (drag && ready(0)) return { slot: 2, key: 'rush', odds: 0.05, range: closeIn('inhale') };
  // Star Finger đâm thẳng một đường: chỉ đâm người đang đứng trên đất, hay đang hở
  // Lấy đà nửa giây nên đâm người đang rảnh thì họ nhảy qua: để dành cho lúc đối thủ hở đủ lâu, hay đang bị đánh văng ra vừa tầm
  if (use(1) && gap > 90 && gap < closeIn('finger') && dy < 160 && (openFor(foe, now) > TUNE.finger.windup * need(0.6, worth('finger')) || foe.isStunned(now))) return { slot: 1, key: 'finger', odds: me.sharp ? 0.3 : 0.12, now: true };
  if (drag && me.basicReadyAt - now < 900) return { slot: 2, key: 'basic', odds: 0.03, range: closeIn('inhale') };
  if (judge) return { slot: 0, key: 'judge', odds: 0.01, now: true }; // không có gì hơn: liều chộp
  return null;
}

// Đối thủ đứng trên đất, ngoài tầm Ora Ora Rush mà trong tầm chộp
function canJudge(me, foe) {
  const gap = Math.abs(foe.x - me.x);
  return gap > 140 + longer('rush') && gap < closeIn('judge') && Math.abs(foe.torso.position.y - me.torso.position.y) < 70 && foe.isGrounded() && !me.attack?.inhale;
}

// Đang dừng thời gian, đối thủ đứng yên: chạy lại sát người mà dồn đòn. Trả về chiêu muốn chọn (hoặc -1)
function stopSteer(me, foe, now, out) {
  const gap = Math.abs(foe.x - me.x);
  const dir = Math.sign(foe.x - me.x) || 1;
  const up = me.torso.position.y - foe.torso.position.y; // dương: đối thủ ở trên
  const d = Math.hypot(gap, up); // người đang bị dừng đứng yên nên đánh chéo vẫn trúng
  const hit = closeIn('rush') - 10; // gần bấy nhiêu thì loạt đấm trúng
  out.move = gap > Math.min(96, hit - 10) ? dir : 0;
  out.aim = me.aimAt(foe);
  if (now < me.busyUntil || inFlurry(me, now)) return -1;
  if (up > 120 && gap < 160) out.jump = true;
  if (up < -120 && gap < 160) out.drop = true;
  const ready = (i) => me.specialReady(now, i) >= 1;
  const want = d < hit && ready(0) ? 0 : d < TUNE.finger.reach - 40 && ready(1) ? 1 : ready(0) ? 0 : -1;
  if (want === me.slot && (want === 1 || (want === 0 && d < hit))) out.special = true;
  else if (d < basicAt() - 45 && me.basicReady(now) >= 1) out.basic = true;
  else out.aim = null;
  return want;
}

// Khối máy: ComAI, aisense, comsharp hỏi ở đây, không biết tên nhân vật. Nghĩa từng mục: đầu src/aisense.js
const ai = {
  plan: jotaroPlan,
  basicAt,
  temper: () => ({ think: 1.2, punish: 1.4, wait: 0.9 }), // lạnh, ít đổi ý, đọc đối thủ: chờ họ đánh hụt là phạt
  stop: stopSteer,
  aim: (me, foe, now, out) => (out.special && me.slot === 1 ? leadShot(me, foe, 200, TUNE.finger.windup) : undefined), // Star Finger
  channeling: inhaling,
  hold: (me, foe) => me.slot === 0 && !me.scene.stop && canJudge(me, foe) && !(me.sharp && sureRush(me, foe, TUNE.rush)), // ô 1: giữ nút là Judge
  // Người khác dè chừng Jotaro
  danger(f, now) {
    const atk = f.attack;
    if (atk?.judge && !atk.caught && now < atk.start) return { key: `j${atk.no}`, far: TUNE.judge.reach + 50 }; // sắp chộp: chạy khỏi tầm
    if (atk?.inhale && now < atk.until) return { key: `i${atk.no}`, far: TUNE.inhale.reach + 30 };
    // Star Finger: đâm một đường thẳng đã chốt, lùi không kịp, phải nhảy qua
    return atk?.finger && now < atk.start ? { key: `s${atk.no}`, leap: atk.start - 190 } : null;
  },
  attack: (atk) => (atk.judge ? { slip: false, touch: false } : atk.finger ? { slip: false, dodge: 0, known: 0 } : atk.inhale ? { slip: false, touch: false, dodge: 0 } : null),
};

// ===================== KHAI BÁO NHÂN VẬT =====================
// ---------- Jotaro Kujo (Phần 3) — Star Platinum ----------
// Stand cận chiến mạnh, nhanh, chính xác. Lối chơi: áp sát rồi dồn đòn; sợ kẻ đánh xa.
// Nguồn từng chiêu: design/chi-tiet/jotaro.md.
// Dáng đi, chạy (src/gait.js): sải bước dài, chậm, lưng thẳng, vai yên, tay vung rất ít; chạy thì chúi vừa phải
const GAIT = {
  walk: { width: 90, duty: 0.47, glide: 1.3, lift: 8, low: 6, bob: 3, lean: -0.02, roll: 0.02, head: 0.05, main: [0, 0.16, 0.09, 0.05], off: [0, 0.16, 0.09, 0.05] },
  run: { width: 96, duty: 0.37, glide: 1, lift: 22, low: 9, bob: 4, lean: 0.17, roll: 0.03, head: 0, main: [0, 0.6, 0.2, 0.12], off: [0, 0.6, 0.2, 0.12] },
};

const jotaro = {
  id: 'jotaro',
  tune: TUNE, // số liệu ở đầu file; trang design/chinh-so.html đọc và ghi khối này
  ai,
  name: 'Jotaro Kujo',
  stand: 'Star Platinum',
  standColor: 0xa78bff,
  gait: GAIT,
  standMelee: true, // Star Platinum là Stand cận chiến: ra đánh thay Jotaro, đánh xong biến mất
  stopsTime: TUNE.world, // dừng được thời gian: src/timestop.js đọc số ở đây
  strike: { word: 'ORA!', voice: 'ora', css: '#d9c8ff', tint: VIOLET }, // tiếng hô và màu cú đấm nặng (oraImpact)
  look: { sn: 'jotaro' }, // hình vẽ trong src/figures/stick/jotaro.js
  standLook: { sn: 'sp', aura: [0xffcb1e, 0xfffbc4, 0xffe873] },
  basic: TUNE.basic,
  neverBaits: true, // máy HARD cầm Jotaro không đứng ngoài nhử: lối đánh là áp sát dồn đòn, nhử thì thua nhiều hơn (vẫn phạt đòn hụt)
  // Đứng yên mà đánh thường thì trúng người cách bấy nhiêu: 210 đo lúc tầm bằng mốc, chỉnh reach thì tự dài ngắn theo
  get basicSpan() {
    return 210 + longer('basic');
  },
  habits: { punish: 1, think: 140 }, // nết của máy base: lạnh, ít đổi ý, đợi đối thủ đánh hụt là phạt ngay (không đứng ngoài nhử: xem neverBaits)
  specials: [
    tuned(TUNE.rush, {
      name: 'Ora Ora Rush',
      blocks: true, // loạt đấm chặn được vật bay: máy dùng để đỡ (src/comparry.js)
      hold: { ms: () => TUNE.judge.hold }, // giữ nút: Judge
      get duration() {
        const B = TUNE.rush;
        return B.windup + B.ms + B.lag;
      },
      run: (f, opp, now) => (takeHold(f) ? startJudge(f, now) : startFlurry(f, now, TUNE.rush, FISTS)),
    }),
    tuned(TUNE.finger, {
      name: 'Star Finger',
      get duration() {
        return TUNE.finger.windup + TUNE.finger.lag;
      },
      run: (f, opp, now) => startFinger(f, now),
    }),
    tuned(TUNE.inhale, {
      name: 'Inhale',
      get duration() {
        const B = TUNE.inhale;
        return B.windup + B.ms + B.lag;
      },
      run: (f, opp, now) => startInhale(f, now),
    }),
    tuned(TUNE.world, {
      name: 'Star Platinum: The World',
      aimless: true,
      stopsTime: true, // đang bị người khác dừng thời gian vẫn bấm được (src/timestop.js)
      get duration() {
        return TUNE.world.windup;
      },
      run: (f, opp, now) => startCast(f, now),
    }),
  ],
};

export default jotaro;
