// Chiêu của Viviano Westwood (Planet Waves): gọi thiên thạch, Giant Meteor, đánh dùi cui.
// Lối chơi: gọi thiên thạch rơi chậm về phía mình, rồi giữ (Cell Lock) hoặc đẩy (Baton Strike) đối thủ vào đường bay.
// Số liệu để cân bằng nằm hết trong TUNE ngay dưới đây; file chung (Fighter, GameScene, ComAI) chỉ gọi các hàm ở đây.
// Trạng thái nằm hết trong f.attack, f.shove* và viên thiên thạch (dữ liệu thuần) nên Mandom tua lại được.
import Phaser from 'phaser';
import { begin } from '../figures/core.js';
import { px } from '../figures/props.js';
import { ITEMS } from '../figures/stick/index.js';
import { tuned } from '../specials.js';
import { showReach } from '../reach.js';

const rand = (a, b) => a + Math.random() * (b - a);

// ===================== SỐ LIỆU WESTWOOD (chỉnh ở đây) =====================
// Đơn vị: ms = mili giây (1000 = 1 giây). damage: máu bị trừ (máu gốc 180). knock: lực hất văng.
// Bản dev: gõ TUNE.westwood trong Console để xem và đổi thử ngay trong trận.
export const TUNE = {
  // Cell Lock (chiêu thường): lao một quãng ngắn tới khoá đối thủ, ghì rồi quật ra. Đỡ được.
  basic: {
    kind: 'rush', name: 'Cell Lock', // kiểu chiêu và tên hiện trên màn hình: đừng đổi
    damage: 4, // lúc khoá trúng
    slam: 7, // lúc quật ra
    knock: 12,
    speed: 13, // tốc độ lao tới
    windup: 130, // lấy đà
    active: 150, // còn tính trúng trong bấy lâu
    hold: 700, // ghì bấy lâu rồi quật
    lag: 350, // nghỉ sau cú lao
    cooldown: 2500,
  },
  // Meteor Shower: Planet Waves chỉ tay lên trời, sau đó một loạt thiên thạch xoè hình quạt bay qua đối thủ về phía Westwood
  meteorShower: {
    lock: 3200, // tung lúc đang Cell Lock: ghì thêm bấy lâu rồi mới quật
    duration: 940, // Westwood bận bấy lâu
    callMs: 700, // Planet Waves chỉ tay lên trời bấy lâu
    fallAt: 4000, // tính từ lúc tung chiêu, bấy lâu sau thiên thạch mới hiện ra
    count: 6, // số viên (ít nhất 3); viên cuối nhắm thẳng giữa người và hất văng
    damage: 5, knock: 2, size: 12, travel: 100, // các viên đầu: chỉ làm khựng. travel: số khung hình bay (60 khung = 1 giây)
    lastDamage: 10, lastKnock: 12, lastSize: 15, lastTravel: 118, // viên cuối
    speed: 6,
  },
  // Giant Meteor: một viên rất to bay thẳng chậm về chỗ Westwood đứng lúc nó hiện ra
  giantMeteor: {
    lock: 1150,
    duration: 1340,
    callMs: 1100,
    fallAt: 6000,
    size: 120, // bán kính
    frames: 190, // số khung hình bay (60 khung = 1 giây)
    damage: 40,
    knock: 18,
  },
  // Baton Strike: rút dùi cui vung ngang, đối thủ trượt lùi thẳng về sau
  baton: {
    lock: 0, // tung lúc đang Cell Lock: buông ra rồi đánh luôn
    duration: 560,
    range: 130, // máy chỉ tung khi đối thủ trong tầm này
    damage: 10,
    knock: 6,
    push: 13, // tốc độ trượt lùi (bị đỡ thì còn 45%)
    pushMs: 480, // trượt bấy lâu
    windup: 220, active: 140, recover: 260,
    lunge: 9, // bước tới theo cú vung
  },
};
// ==========================================================================

const M = Phaser.Physics.Matter.Matter;
const clamp = Phaser.Math.Clamp;
const ease = (t) => t * t * (3 - 2 * t);

// ---------- Gọi thiên thạch ----------
const CALL_RAISE = 260; // lấy đà: Planet Waves hạ tay rồi vung lên chỉ trời
const CALL_DROP = 240; // gọi xong: hạ tay xuống, thu về

// Gọi thiên thạch: Westwood đứng yên, chỉ Planet Waves chỉ tay lên trời (người dùng chọn) ms mili giây.
// Gọi xong thì đi lại bình thường, tới fallAt mili giây kể từ lúc tung chiêu release(t) mới cho thiên thạch hiện ra rơi xuống và chốt hướng bay.
// Đòn nhẹ không cắt được (trong truyện Westwood bị đấm tới tấp vẫn vô thức gọi được thiên thạch);
// bị đánh văng, bị ghim cứng hay bị khóa cổ trong lúc gọi thì thiên thạch không tới.
export function callMeteors(f, now, ms, fallAt, release) {
  f.attack = { call: true, melee: true, special: true, no: ++f.punchNo, start: now, until: now + ms, end: now + ms + CALL_DROP, damage: 0, knock: 0 };
  f.rootUntil = Math.max(f.rootUntil, now + ms + CALL_DROP);
  f.later(now + ms, (t) => {
    if (f.slamFrom > t - ms || f.isStunned(t) || f.isFrozen(t) || f.heldBy || f.mugBy) return;
    f.later(t + fallAt - ms, (t2) => f.hp > 0 && release(t2));
  });
}

// Tay Planet Waves đang giơ tới đâu: 0 buông, 1 chỉ thẳng lên trời; âm là đang hạ xuống lấy đà
function callLift(a, now) {
  const t = now - a.start;
  if (t < 90) return -0.25 * ease(t / 90);
  if (t < CALL_RAISE) return -0.25 + 1.25 * ease((t - 90) / (CALL_RAISE - 90));
  return now < a.until ? 1 : Math.max(0, 1 - (now - a.until) / CALL_DROP);
}

// Độ giơ tay của Planet Waves lúc vẽ (1 nếu không phải đang gọi)
export function standLift(f, now) {
  const a = f.attack;
  return a && a.call ? clamp(callLift(a, now), 0, 1) : 1;
}

// ---------- Giant Meteor ----------
const EDGE = 24; // chỗ xuất hiện cách rìa bản đồ ít nhất bấy nhiêu
// Viên to bay thẳng một đường từ một điểm ngẫu nhiên trên trời về chỗ Westwood đứng lúc viên đá hiện ra.
// Đường bay chốt từ đầu: Westwood bước đi thì viên đá cứ lao vào chỗ cũ. KHÔNG hiện dấu báo trước nào (người dùng chọn). o: TUNE.giantMeteor
export function giantMeteor(scene, f, o) {
  const to = { x: f.x, y: f.torso.position.y };
  const r = o.size;
  const top = Math.min(to.y - 1150, -650);
  // Ngẫu nhiên, nhưng bỏ những điểm ngoài rìa bản đồ (camera không tới) và đường bị núi hay vách chắn mất; thử mãi không được thì rơi từ ngay trên đầu
  let x0 = to.x;
  for (let i = 0; i < 14; i++) {
    const x = to.x + (Math.random() * 2 - 1) * 950 * (1 - i / 20);
    if (x < EDGE || x > scene.worldW - EDGE || !pathClear(scene, { x, y: top }, to, r)) continue;
    x0 = x;
    break;
  }
  const vx = (to.x - x0) / o.frames;
  const vy = (to.y - top) / o.frames;
  scene.spawnProjectile({
    kind: 'meteor', giant: true, owner: f, x: x0, y: top, vx, vy, r, damage: o.damage, knock: o.knock, struck: false, seed: Math.random() * 1000,
  });
}

function pathClear(scene, from, to, r) {
  for (let k = 0; k < 0.9; k += 0.04) {
    const x = from.x + (to.x - from.x) * k;
    if (from.y + (to.y - from.y) * k > scene.terrain.h(x) - r * 0.6) return false;
  }
  return true;
}

// Một khung hình bay của Giant Meteor. Trả về true khi nó hết đường: tan biến sát người gọi (như truyện), hoặc nổ khi đập xuống đất.
export function stepGiant(scene, p) {
  p.x += p.vx;
  p.y += p.vy;
  if (p.x < -900 || p.x > scene.worldW + 900) return true; // trọng lực đổi chiều giữa đường, viên đá bay ngang ra khỏi map
  const o = p.owner.torso.position;
  if (Math.hypot(o.x - p.x, o.y - p.y) < p.r + 26) {
    scene.burst(p.x, p.y, p.r, 0xffffff);
    scene.burst(p.x, p.y, p.r * 0.6, 0xffa24a);
    return true;
  }
  if (p.y < scene.terrain.h(p.x) - p.r * 0.6) return false;
  scene.impact(p.x, p.r * 0.8);
  scene.cameras.main.shake(260, 0.014);
  return true;
}

// ---------- Baton Strike ----------
// Rút dùi cui ở hông, vung ngang từ sau vai ra trước. Trúng thì đối thủ trượt lùi thẳng ra sau theo phương ngang,
// vẫn đứng và không có iframe, nên thiên thạch đang tới vẫn đánh trúng được.
// o: TUNE.baton
export function batonStrike(f, opp, now, o) {
  const aim = f.aimInput;
  const turn = aim && Math.abs(aim.x) > 0.3 ? aim.x : opp.x - f.x;
  if (Math.abs(turn) > 0.01) f.face = Math.sign(turn);
  const start = now + o.windup;
  const until = start + o.active;
  f.cooldownUntil = until + o.recover;
  f.rootUntil = Math.max(f.rootUntil, until + o.recover * 0.6);
  f.attack = { baton: true, melee: true, special: true, light: true, chain: true, no: ++f.punchNo, start, until, end: until + o.recover, windup: o.windup, damage: f.boost(o.damage, now), knock: o.knock, dir: f.face, push: o.push, pushMs: o.pushMs, lunge: o.lunge };
}

// Góc dùi cui và cánh tay (0: chĩa thẳng ra trước, dương: lên trên) và độ duỗi tay
function batonPose(a, now) {
  const w = (now - a.start + a.windup) / a.windup;
  if (w < 0.4) return { hip: true, k: w / 0.4 }; // với tay xuống hông nắm cán
  if (w < 1) {
    const k = ease((w - 0.4) / 0.6); // rút ra, kéo về sau vai
    return { ang: -1.2 + 3.5 * k, ext: 26 + 14 * k };
  }
  const s = clamp((now - a.start) / 90, 0, 1);
  if (now < a.until) return { ang: 2.3 - 2.35 * ease(s), ext: 40 + 22 * s }; // vung ra, dừng ngang tầm ngực
  const r = clamp((now - a.until) / (a.end - a.until), 0, 1);
  return r < 0.35 ? { ang: -0.05, ext: 62 } : { ang: -0.05 - 1.2 * ease((r - 0.35) / 0.65), ext: 62 - 34 * ease((r - 0.35) / 0.65) }; // giữ rồi tra về hông
}

// Bàn tay s của Westwood lúc đánh dùi cui; null: tay buông bình thường
export function actingHand(f, s, now) {
  const a = f.attack;
  if (!a || now >= a.end || !a.baton || f.gripTarget) return null;
  const sh = f.shoulder();
  const d = f.face;
  if (s !== f.gunArm) return { x: sh.x + d * 22, y: sh.y + 26 }; // tay kia giơ trước ngực giữ thăng bằng
  const b = batonPose(a, now);
  const T = f.torso.position;
  if (b.hip) return { x: T.x - d * 4, y: T.y + 24 };
  return { x: sh.x + d * Math.cos(b.ang) * b.ext, y: sh.y + 6 - Math.sin(b.ang) * b.ext };
}

// Độ ngả người (radian, dương: về phía trước) lúc đang ra chiêu; 0: đứng thường
export function actingLean(f, now) {
  const a = f.attack;
  if (!a || now >= a.end || f.gripTarget) return 0;
  if (a.baton) return now < a.start ? -0.26 : now < a.until + 60 ? 0.34 : 0.1;
  return 0;
}

// Dùi cui đang cầm trên tay (không còn đeo ở hông)
export function batonInHand(f, now) {
  const a = f.attack;
  if (!a || !a.baton || f.isStunned(now)) return false;
  return now > a.start - a.windup * 0.6 && now < a.end - 40;
}

const BATON_SIZE = 1.5;
const BATON_TIP = 32 * BATON_SIZE;
function batonLine(f, now) {
  const b = batonPose(f.attack, now);
  const hand = f.pose()['hand' + f.gunArm];
  const ang = (b.ang ?? -1.2) + (now < f.attack.start ? 0.5 : 0); // lúc kéo về thì đầu gậy ngả ra sau
  return { hand, ang, tip: { x: hand.x + f.face * Math.cos(ang) * BATON_TIP, y: hand.y - Math.sin(ang) * BATON_TIP } };
}

export function drawBaton(g, f, now) {
  const a = f.attack;
  const { hand, ang, tip } = batonLine(f, now);
  if (now >= a.start && now < a.start + 130) {
    // Vệt vung hình lưỡi liềm
    const sh = f.shoulder();
    const R = 62 + BATON_TIP;
    const k = 1 - (now - a.start) / 130;
    const pts = [];
    for (let i = 0; i <= 8; i++) pts.push({ q: ang + (1.5 * i) / 8, r: R });
    for (let i = 8; i >= 0; i--) pts.push({ q: ang + (1.5 * i) / 8, r: R - 26 * (1 - i / 8) });
    g.fillStyle(0xffffff, 0.55 * k);
    g.fillPoints(pts.map(({ q, r }) => ({ x: sh.x + f.face * Math.cos(q) * r, y: sh.y + 6 - Math.sin(q) * r })), true);
  }
  begin(g, hand.x, f.face);
  ITEMS.westwood.baton(px(hand, ang, BATON_SIZE));
  return tip;
}

// Dùi cui chạm đối thủ (hay Stand của họ)
export function hitBaton(scene, f, now) {
  const a = f.attack;
  if (a.done) return;
  if (!a.gone) {
    // Bước tới theo cú vung
    a.gone = true;
    if (now >= f.stuckUntil) for (const p of [f.torso, f.head]) M.Body.setVelocity(p, { x: f.face * a.lunge, y: p.velocity.y });
  }
  if (now < a.start + 45) return;
  const o = f.opponent;
  const { hand, tip } = batonLine(f, now);
  const sh = f.shoulder();
  const pts = [{ x: sh.x + f.face * 24, y: sh.y + 8 }, hand, { x: (hand.x + tip.x) / 2, y: (hand.y + tip.y) / 2 }, tip];
  for (const q of pts) showReach(scene, { c: [q.x, q.y, 28], k: 'hit' });
  const touched = pts.map((q) => o.standTouch(q.x, q.y, 10, now)).find(Boolean);
  const body = [o.head, o.torso, o.uArmL, o.uArmR, o.uLegL, o.uLegR].map((b) => b.position);
  if (!touched && !body.some((b) => pts.some((q) => Math.hypot(q.x - b.x, q.y - b.y) < 28))) return;
  a.done = true;
  if (touched) scene.hitStand(o, touched, now);
  scene.burst(tip.x, tip.y, 14, 0xffffff);
  const res = scene.applyHit(f, o, a, now);
  // Trúng thì trượt hết quãng; đỡ được thì trượt gần nửa quãng; Perfect, iframe, Love Train: không bị đẩy
  if (res.perfect || res.iframe || res.locked || res.redirected || res.broke || o.hp <= 0 || o.isFrozen(now)) return;
  o.shoveDir = a.dir;
  o.shoveV = res.blocked ? a.push * 0.45 : a.push;
  o.shoveUntil = now + a.pushMs;
  if (!res.blocked) o.staggerUntil = Math.max(o.staggerUntil, o.shoveUntil);
}

// Người bị dùi cui đẩy: trượt thẳng về sau theo phương ngang, chậm dần. Trả về true khi đang trượt.
export function slideBack(f, now) {
  if (now >= f.shoveUntil || f.heldBy) return false;
  const v = f.shoveDir * f.shoveV * clamp((f.shoveUntil - now) / 260, 0.15, 1);
  const up = f.isGrounded() ? 0 : Math.min(f.torso.velocity.y, 1.5); // đang ở trên không thì bay ngang, chưa rơi ngay
  for (const p of [f.torso, f.head, f.uLegL, f.uLegR]) M.Body.setVelocity(p, { x: v, y: up || p.velocity.y });
  if (f.isGrounded() && Math.floor(now / 70) !== Math.floor((now - 17) / 70)) f.scene.puff(f.x + f.shoveDir * 10, f.floorY - 4);
  return true;
}

// ---------- Máy chơi ----------
// Thiên thạch của f đang trên đường tới
export const meteorsOf = (scene, f) => scene.projectiles.filter((p) => p.kind === 'meteor' && p.owner === f && !p.pinned && !p.falling && !p.struck);

// Ra đòn ngay bây giờ thì thiên thạch có trúng đối thủ không. push: Baton Strike (đối thủ trượt lùi), không thì Cell Lock (ghì tại chỗ)
export function meteorComing(scene, me, foe, push) {
  const side = Math.sign(foe.x - me.x) || 1;
  const y = foe.torso.position.y;
  return meteorsOf(scene, me).some((p) => {
    if (!p.giant) return (p.x - foe.x) * side > -60 && Math.hypot(p.x - foe.x, p.y - y) < 620;
    for (let k = push ? 22 : 16; k < 56; k += 6) {
      const x = push ? foe.x + side * Math.min(250, 12 * (k - 18)) : me.x + side * 40;
      if (Math.hypot(p.x + p.vx * k - x, p.y + p.vy * k - y) < p.r + 20) return true;
    }
    return false;
  });
}

// Giant Meteor của đối thủ sắp quét qua chỗ mình: nên chạy về phía nào (0: không sao)
export function dodgeGiant(scene, me) {
  for (const p of scene.projectiles) {
    if (!p.giant || p.owner === me || p.pinned || p.struck || p.falling || p.energy) continue;
    const y = me.torso.position.y;
    if (p.y > y || p.vy <= 0) continue;
    const n = (y - p.y) / p.vy;
    if (n > 130) continue; // còn lâu
    const x = p.x + p.vx * n;
    const d = me.x - x;
    if (Math.abs(d) < p.r * 1.35 + 40) return { id: p.id, dir: Math.sign(d) || 1 };
  }
  return null;
}

// ===================== KHAI BÁO NHÂN VẬT =====================
// Tên, Stand, hình vẽ, chiêu thường và bộ chiêu đặc biệt. characters.js chỉ gom danh sách các nhân vật.
// ---------- Viviano Westwood — Planet Waves ----------
// Stand kéo thiên thạch từ ngoài vũ trụ rơi chậm về phía chính Westwood; thiên thạch của mình tan biến trước khi chạm mình.
// Lối chơi: gọi thiên thạch rồi giữ đối thủ lại (Cell Lock) hoặc đẩy họ vào đường bay (Baton Strike). Số liệu: TUNE ở đầu file này
const westwood = {
  id: 'westwood',
  tune: TUNE, // số liệu ở đầu file; trang design/chinh-so.html đọc và ghi khối này
  name: 'Viviano Westwood',
  stand: 'Planet Waves',
  standColor: 0x8fa2ff,
  standMelee: false, // Planet Waves không đánh cận chiến: Westwood tự đấm, tự đỡ
  // Đồng phục quản ngục, người to vai
  look: { sn: 'westwood' }, // hình vẽ trong src/sticknodes.js
  standLook: { sn: 'planetWaves', aura: 0xff6a2a },
  standMoves: ['Meteor Shower', 'Giant Meteor'], // Planet Waves chỉ hiện khi gọi thiên thạch
  // Cell Lock: lao một quãng ngắn tới khóa đối thủ lại như quản ngục ghì tù nhân (Westwood kẹp cổ Jolyne), ghì 0,7 giây rồi quật ra. Đỡ được.
  basic: TUNE.basic,
  specials: [
    tuned(TUNE.meteorShower, {
      name: 'Meteor Shower',
      run(f, opp, now, scene) {
        // Planet Waves chỉ tay lên trời; một lúc sau khi tung chiêu Westwood mới hút một loạt thiên thạch rơi chậm về chính mình: các viên xòe hình quạt,
        // mỗi viên lượn từ trời phía bên kia đối thủ, đi qua một điểm quanh người đối thủ rồi chụm về Westwood
        const T = TUNE.meteorShower;
        callMeteors(f, now, T.callMs, T.fallAt, () => {
          const n = Math.max(3, T.count);
          const side = Math.sign(opp.x - f.x) || f.face;
          const oy = opp.torso.position.y;
          for (let i = 0; i < n; i++) {
            const last = i === n - 1;
            const s = last ? 0 : (i - (n - 2) / 2) / ((n - 2) / 2); // -1..1 (viên cuối nhắm thẳng giữa người)
            // Điểm nhắm rải dọc và ngang quanh đối thủ, nhưng không vượt qua phía Westwood
            let ax = opp.x + s * 45 + rand(-10, 10);
            if ((ax - f.x) * side < 50) ax = f.x + side * 50;
            const ay = Math.min(oy + 40, oy - s * 70 + rand(-10, 10));
            // Năm viên đầu chỉ làm khựng (dính nhiều viên được), viên cuối tới sau một nhịp và hất văng
            scene.pullMeteor(f, ax, ay, last ? T.lastTravel : T.travel + Math.round(rand(-5, 5)), {
              r: last ? T.lastSize : T.size, damage: last ? T.lastDamage : T.damage, knock: last ? T.lastKnock : T.knock, light: !last, chain: !last, speed: T.speed, y0: -60 - rand(0, 200), spread: 160 + rand(0, 160),
            });
          }
        });
      },
    }),
    tuned(TUNE.giantMeteor, {
      name: 'Giant Meteor',
      run(f, opp, now, scene) {
        // Gọi xong một lúc mới có một viên rất to bay chậm theo đường thẳng, từ một điểm ngẫu nhiên trên trời về chỗ Westwood đứng lúc đó
        callMeteors(f, now, TUNE.giantMeteor.callMs, TUNE.giantMeteor.fallAt, () => giantMeteor(scene, f, TUNE.giantMeteor));
      },
    }),
    tuned(TUNE.baton, {
      name: 'Baton Strike',
      run(f, opp, now) {
        // Rút dùi cui vung ngang: đối thủ trượt lùi thẳng về phía sau
        batonStrike(f, opp, now, TUNE.baton);
      },
    }),
  ],
};

export default westwood;
