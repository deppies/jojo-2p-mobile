// Nhân vật JoJo (vẽ dạng người que, không dùng hình ảnh gốc).
// Mỗi nhân vật: tên, Stand, màu Stand, kiểu vẽ đầu, đòn thường và bộ chiêu đặc biệt.
// Mỗi chiêu: name, duration (thời gian bận, ms), run(fighter, opponent, now, scene).

import { BASIC } from './specials.js';

const rand = (a, b) => a + Math.random() * (b - a);

// ---------- Viviano Westwood — Planet Waves ----------
// Stand kéo thiên thạch từ ngoài vũ trụ rơi xuống đối thủ.
// Thiên thạch nhắm vào chính người dùng Planet Waves sẽ tan biến trước khi chạm (miễn nhiễm thiên thạch).
const westwood = {
  id: 'westwood',
  name: 'Viviano Westwood',
  stand: 'Planet Waves',
  standColor: 0x8fa2ff,
  standMelee: false, // Planet Waves không đánh cận chiến: Westwood tự đấm, tự đỡ
  meteorImmune: true,
  // Đồng phục quản ngục, người to vai
  look: { sn: 'westwood' }, // hình vẽ trong src/sticknodes.js
  standLook: { sn: 'planetWaves', aura: 0xff6a2a },
  standMoves: ['Meteor Shower', 'Meteor Grip'], // Planet Waves chỉ hiện khi gọi thiên thạch
  // Cell Lock: lao tới khóa đối thủ lại như quản ngục ghì tù nhân (Westwood kẹp cổ Jolyne), ghì 0,7 giây rồi quật ra. Đỡ được.
  basic: { kind: 'rush', name: 'Cell Lock', damage: 4, slam: 7, knock: 12, speed: 16, windup: 130, active: 280, hold: 700, lag: 350, cooldown: 2500 },
  specials: [
    {
      name: 'Meteor Shower',
      lock: 1150, // tung lúc đang Cell Lock: ghì đối thủ lại tới khi thiên thạch tới
      duration: 700,
      run(f, opp, now, scene) {
        // Westwood hút một loạt thiên thạch về chính mình: các viên xòe hình quạt, mỗi viên lượn từ trời phía
        // bên kia đối thủ, đi qua một điểm quanh người đối thủ (gần như cùng lúc) rồi chụm về Westwood
        const n = 6;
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
          scene.pullMeteor(f, ax, ay, last ? 54 : 44 + Math.round(rand(-3, 3)), {
            r: last ? 15 : 12, damage: last ? 8 : 4, knock: last ? 12 : 2, light: !last, chain: !last, y0: -60 - rand(0, 200), spread: 160 + rand(0, 160),
          });
        }
      },
    },
    {
      name: 'Meteor Grip',
      duration: 1100,
      range: 125, // máy chỉ tung khi đối thủ ở trong tầm này
      run(f, opp, now, scene) {
        // Lao tới khóa cổ đối thủ bằng hai tay (túm cả qua Stand và thế đỡ), rồi Planet Waves gọi một
        // thiên thạch to gấp đôi rơi xuống. Westwood miễn nhiễm nên chỉ người bị khóa lãnh đòn.
        f.grab(opp, now, {
          reach: 125,
          hold: 2500, // giữ tới khi thiên thạch rơi trúng hoặc chạm đất (máy chậm vẫn kịp)
          onGrab(t) {
            scene.spawnWarning(opp.x, t + 760, 0xff5a3a);
            f.later(t + 330, () => {
              if (f.gripTarget !== opp) return; // bị đánh bật ra trước khi kịp gọi
              // Thiên thạch to lao về Westwood, đi xuyên qua đúng người đang bị hắn khóa cổ
              scene.pullMeteor(f, opp.x, opp.torso.position.y - 10, 26, {
                r: 24, damage: 20, knock: 15, speed: 13, spread: 180,
                onHit: () => f.releaseGrip(), onEnd: () => f.releaseGrip(),
              });
            });
          },
        });
      },
    },
    {
      name: 'Sky Kick',
      lock: 0, // tung lúc đang Cell Lock: buông ra rồi đá luôn
      duration: 500,
      range: 115,
      run(f, opp, now) {
        // Đá vút chân lên, hất đối thủ bay thẳng lên trời
        f.kick(opp, now, { damage: 16, knock: 14, launch: { x: 2.5, y: -21 }, lunge: 8, active: 320, cooldown: 650 });
      },
    },
  ],
};

// ---------- Sale — Kraft Work ----------
// Stand điều khiển động năng: hút hết động năng của vật (hay người) nó chạm vào, ghim chặt giữa không trung,
// rồi gõ nhẹ nhiều lần để nạp lại năng lượng và thả ra cùng lúc (trận Sale đấu Mista trên xe tải, Capri).
const sale = {
  id: 'sale',
  name: 'Sale',
  stand: 'Kraft Work',
  standColor: 0x4dff7a,
  // Đòn thường trúng đạn/thiên thạch thì ghim nó lại giữa không trung; đánh thêm một cú thì nó bay vào đối thủ.
  // Hết thời gian ghim thì vật mất hết động năng, rơi xuống (rơi trúng người thì gây sát thương nhỏ).
  pinShots: {
    hits: 1, // số cú đánh nạp lực trước khi bay
    power: 8, // mỗi cú thêm bấy nhiêu sát thương
    maxDamage: 28,
    speed: 22,
    hold: 10000, // ghim bấy lâu rồi rơi xuống
  },
  // Kinetic Guard: thủ thế bấy lâu; đạn chạm vào thì ghim lại, kẻ đánh cận chiến thì bị ghim cứng
  kineticGuard: { ms: 800, pinMs: 10000, freezeMs: 2500, damage: 0.2 },
  standMelee: true, // Kraft Work là Stand cận chiến: Stand ra đánh và đỡ thay Sale
  // Người gầy, tóc cam dựng nhọn, áo trắng, quần xanh lá đậm, cổ tay hình sao vàng
  look: { sn: 'sale' }, // hình vẽ trong src/sticknodes.js
  standLook: { sn: 'kraftWork', aura: 0x4dff7a },
  // Tay Stand dài gần gấp đôi tay người nên đòn nhẹ hơn và chậm hơn một chút
  // Lock Punch: Kraft Work đấm, hai chân đối thủ dính chặt xuống đất một lúc (như Mista dính vào xe tải rồi bị đấm)
  basic: {
    kind: 'punch', name: 'Lock Punch', damage: 9, knock: 4, light: true, lunge: 4, windup: 120, active: 240, lag: 320, cooldown: 3000,
    onHit(o, now) {
      if (o.hp <= 0 || o.isFrozen(now)) return;
      o.stuckUntil = now + 2000; // chỉ khóa chân: không đi, không nhảy; tay vẫn đánh và đỡ được
      o.scene.popText(o, 'STUCK!', '#4dff7a');
    },
  },
  specials: [
    {
      name: 'Pebble Trap',
      duration: 450,
      run(f, opp, now, scene) {
        // Kraft Work ném thấp 4 viên sỏi dẹt; mỗi viên bay tới chỗ định sẵn thì khựng lại giữa trời (ghim trễ, như truyện),
        // xếp thành một hàng thẳng chéo lên làm bậc thang cho Sale leo (như cảnh Sale ghim sỏi bên đường để leo lại lên xe).
        // Sỏi không làm gì ai chạm vào, chỉ Sale đứng lên được; Sale đấm Lock Punch vào một viên thì nó bay vào đối thủ.
        const aim = f.aimInput;
        const side = (aim && Math.abs(aim.x) > 0.3 ? Math.sign(aim.x) : Math.sign(opp.x - f.x)) || f.face;
        f.face = side;
        const x = f.x + side * 30;
        const y = f.torso.position.y + 15;
        for (let i = 0; i < 4; i++) {
          const to = { x: f.x + side * (70 + i * 44), y: f.floorY - 20 - i * 26 };
          const dx = to.x - x;
          const dy = to.y - y;
          const len = Math.hypot(dx, dy) || 1;
          const speed = 14;
          scene.spawnProjectile({
            kind: 'pebble',
            owner: f,
            x,
            y,
            vx: (dx / len) * speed,
            vy: (dy / len) * speed,
            r: 12,
            damage: 6,
            knock: 7,
            harmless: true,
            stopAt: to,
            pinHold: 20000,
            seed: Math.random() * 1000 + i,
          });
        }
        scene.burst(x, y, 12, f.char.standColor);
      },
    },
    {
      name: 'Tap Shot',
      duration: 750,
      run(f, opp, now, scene) {
        // Kraft Work giữ một viên đạn lơ lửng trước mặt, gõ nhẹ 4 cú nạp lực rồi thả ra (cảnh bắn trúng bụng Mista).
        // Sale bị đánh trúng trong lúc gõ thì viên đạn mất lực, rơi xuống.
        const taps = 4;
        const gap = 150;
        f.rootUntil = now + 700;
        const p = scene.spawnProjectile({
          kind: 'bullet',
          owner: f,
          x: f.x + f.face * 95,
          y: f.torso.position.y - 30,
          vx: 0,
          vy: 0,
          r: 5,
          damage: 18,
          knock: 12,
          holdUntil: now + 700,
          target: opp,
          speed: 26,
          tapStart: now,
          taps,
          tapGap: gap,
        });
        f.tapShot = p;
        for (let i = 0; i < taps; i++) {
          f.later(now + i * gap, (t) => {
            if (f.tapShot !== p) return;
            // Cú gõ: Stand vươn tay chạm viên đạn (không tính trúng người)
            f.attack = { melee: true, tap: true, no: ++f.punchNo, arm: i % 2 ? 'L' : 'R', start: t, until: t, damage: 0, knock: 0 };
            f.later(t + 90, () => {
              if (f.tapShot === p) scene.burst(p.x, p.y, 7 + i * 2, i === taps - 1 ? 0xffd84a : f.char.standColor);
            });
          });
        }
      },
    },
    {
      name: 'Kinetic Guard',
      duration: 800,
      range: 200,
      run(f, opp, now) {
        // Thủ thế: đạn/thiên thạch chạm vào Sale hay Kraft Work thì bị ghim lại (như viên đạn khựng ở hộp sọ, há miệng đón đạn);
        // đánh cận chiến vào thì Sale chỉ chịu 20%, kẻ đánh bị ghim cứng (như Mista dính vào tay nắm cửa xe tải).
        f.rootUntil = now + f.char.kineticGuard.ms;
        f.kineticGuardUntil = now + f.char.kineticGuard.ms;
      },
    },
  ],
};

// ---------- Ringo Roadagain — Mandom ----------
// Mandom quay ngược thời gian đúng 6 giây. Ringo là tay súng đấu tay đôi: tự bắn, tự đỡ.
const ringo = {
  id: 'ringo',
  name: 'Ringo Roadagain',
  stand: 'Mandom',
  standColor: 0xe07a9a,
  standMelee: false,
  rewinds: true, // trận có Ringo thì lưu lại 6 giây gần nhất
  standCling: true, // Mandom bám trên vai Ringo
  standMoves: ['Six Second Rewind', 'Turn of the Watch'], // Mandom chỉ hiện khi tua thời gian
  look: { sn: 'ringo' }, // hình vẽ trong src/sticknodes.js
  standLook: { sn: 'mandom', aura: 0xd06cff },
  // Quick Draw: đòn thường là rút khẩu Colt bắn một phát nhanh (theo joystick, không đẩy thì nhắm đối thủ)
  basic: { kind: 'shot', name: 'Quick Draw', damage: 10, knock: 5, cooldown: 2000 },
  specials: [
    {
      name: 'Six Second Rewind',
      duration: 400,
      run(f, opp, now, scene) {
        // Vặn đồng hồ 0,4 giây, rồi cả trận (máu, vị trí, đạn của hai bên) quay về 6 giây trước
        f.windWatch(now, 400);
        f.later(now + 400, (t) => scene.startRewind(f, t));
      },
    },
    {
      name: 'Fair Duel',
      duration: 1000,
      run(f, opp, now) {
        // Như cảnh đấu Gaucho: cúi chào, lùi 5 bước giãn khoảng cách, rồi bắn liền 3 phát (như lúc hạ ba người
        // liền một lúc). Bị đánh trúng trước khi bắn xong thì mất các phát còn lại.
        f.rootUntil = now + 1000;
        f.bowUntil = now + 250;
        f.aiming = true;
        f.aimLockAt = now + 1000; // hướng ngắm bám theo đối thủ (hoặc joystick) suốt chiêu
        f.gunUntil = now + 1000;
        f.later(now + 250, () => f.hop(-f.face, 9, -8));
        [550, 700, 850].forEach((at, i) => {
          f.later(now + at, (t) => {
            if (!f.aiming) return;
            const last = i === 2;
            f.shoot(t, last ? 11 : 6, last ? 14 : 3, { special: true, keepAim: !last, light: !last });
          });
        });
      },
    },
    {
      name: 'Turn of the Watch',
      duration: 400,
      run(f, opp, now, scene) {
        // Vặn đồng hồ đánh dấu khoảnh khắc này. Trong 6 giây sau, giữ nút chiêu rồi thả là cả trận quay về
        // đúng lúc vặn; hết 6 giây mà chưa dùng thì Mandom tự tua. Không có dấu hiệu gì cho đối thủ thấy.
        f.windWatch(now, 400);
        f.later(now + 400, (t) => scene.markTime(f, t));
      },
    },
  ],
};

// Hai nhân vật dưới đây mới có hình dạng (vẽ riêng trong looks.js), CHƯA có chiêu đặc biệt.

// ---------- N'Doul — Geb ----------
const ndoul = {
  id: 'ndoul',
  name: "N'Doul",
  stand: 'Geb',
  standColor: 0x4fc4e8,
  standMelee: false,
  look: { sn: 'ndoul' }, // hình vẽ trong src/sticknodes.js
  standLook: { sn: 'geb', aura: 0x4fd8ff },
  basic: { ...BASIC }, // tạm dùng cú đấm chung, chiêu riêng chưa duyệt
  specials: [],
};

// ---------- Secco — Oasis ----------
const secco = {
  id: 'secco',
  name: 'Secco',
  stand: 'Oasis',
  standColor: 0xc9c27e,
  standMelee: false,
  standWorn: true, // Oasis là bộ đồ mặc trên người, vẽ chung với Secco
  lean: 0.2, // dáng khom
  look: { sn: 'secco' }, // hình vẽ trong src/sticknodes.js
  basic: { ...BASIC }, // tạm dùng cú đấm chung, chiêu riêng chưa duyệt
  specials: [],
};

export const CHARACTERS = [westwood, sale, ringo, ndoul, secco];
export const getCharacter = (id) => CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];
