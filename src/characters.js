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
  basic: { ...BASIC, damage: 10, knock: 10 },
  specials: [
    {
      name: 'Meteor Shower',
      duration: 700,
      run(f, opp, now, scene) {
        // Westwood hút một loạt thiên thạch về chính mình: các viên xòe hình quạt, mỗi viên lượn từ trời phía
        // bên kia đối thủ, đi qua một điểm quanh người đối thủ (gần như cùng lúc) rồi chụm về Westwood
        const n = 6;
        const side = Math.sign(opp.x - f.x) || f.face;
        const oy = opp.torso.position.y;
        for (let i = 0; i < n; i++) {
          const s = (i - (n - 1) / 2) / ((n - 1) / 2); // -1..1
          // Điểm nhắm rải dọc và ngang quanh đối thủ, nhưng không vượt qua phía Westwood
          let ax = opp.x + s * 45 + rand(-10, 10);
          if ((ax - f.x) * side < 50) ax = f.x + side * 50;
          const ay = Math.min(oy + 40, oy - s * 70 + rand(-10, 10));
          scene.pullMeteor(f, ax, ay, 46 + Math.round(rand(-3, 3)), {
            r: 12, damage: 6, knock: 6, y0: -60 - rand(0, 200), spread: 160 + rand(0, 160),
          });
        }
      },
    },
    {
      name: 'Meteor Grip',
      duration: 1100,
      run(f, opp, now, scene) {
        // Lao tới khóa cổ đối thủ bằng hai tay (túm cả qua Stand và thế đỡ), rồi Planet Waves gọi một
        // thiên thạch to gấp đôi rơi xuống. Westwood miễn nhiễm nên chỉ người bị khóa lãnh đòn.
        f.grab(opp, now, {
          reach: 100,
          hold: 2500, // giữ tới khi thiên thạch rơi trúng hoặc chạm đất (máy chậm vẫn kịp)
          onGrab(t) {
            scene.spawnWarning(opp.x, t + 760, 0xff5a3a);
            f.later(t + 330, () => {
              if (f.gripTarget !== opp) return; // bị đánh bật ra trước khi kịp gọi
              // Thiên thạch to lao về Westwood, đi xuyên qua đúng người đang bị hắn khóa cổ
              scene.pullMeteor(f, opp.x, opp.torso.position.y - 10, 26, {
                r: 24, damage: 22, knock: 15, speed: 13, spread: 180,
                onHit: () => f.releaseGrip(), onEnd: () => f.releaseGrip(),
              });
            });
          },
        });
      },
    },
    {
      name: 'Sky Kick',
      duration: 500,
      run(f, opp, now) {
        // Đá vút chân lên, hất đối thủ bay thẳng lên trời
        f.kick(opp, now, { damage: 16, knock: 14, launch: { x: 2.5, y: -21 }, lunge: 8, active: 320, cooldown: 650 });
      },
    },
  ],
};

// ---------- Sale — Kraft Work ----------
// Stand điều khiển động năng: ghim chặt vật (hay người) đứng yên giữa không trung,
// tích dần năng lượng rồi thả ra cùng lúc.
const sale = {
  id: 'sale',
  name: 'Sale',
  stand: 'Kraft Work',
  standColor: 0x3fb8e8,
  // Đòn thường trúng đạn/thiên thạch thì ghim nó lại giữa không trung; đánh tiếp đủ số lần thì nó bay vào đối thủ
  pinShots: {
    hits: 3, // số cú đánh nạp lực trước khi bay
    power: 4, // mỗi cú thêm bấy nhiêu sát thương
    maxDamage: 28,
    speed: 22,
    hold: 4000, // không ai đánh tiếp trong 4 giây thì tan biến
  },
  standMelee: true, // Kraft Work là Stand cận chiến: Stand ra đánh và đỡ thay Sale
  // Người gầy, tóc cam dựng nhọn, áo trắng, quần xanh lá đậm, cổ tay hình sao vàng
  look: { sn: 'sale' }, // hình vẽ trong src/sticknodes.js
  standLook: { sn: 'kraftWork', aura: 0x4dff7a },
  basic: { ...BASIC },
  specials: [
    {
      name: 'Kinetic Lock',
      duration: 450,
      run(f, opp, now) {
        // Đánh trúng thì đối thủ bị ghim cứng 1,6 giây; mọi cú đánh trong lúc bị ghim được tích lại, thả ra một lần
        f.punch(opp, now, {
          damage: 8,
          speed: 26,
          knock: 4,
          lunge: 7,
          active: 320,
          cooldown: 600,
          special: true,
          onHit: (target, t) => target.freeze(t, 1600, f.char.standColor),
        });
      },
    },
    {
      name: 'Charged Bullets',
      duration: 700,
      run(f, opp, now, scene) {
        // Ghim 3 viên đạn lơ lửng trước mặt, tích năng lượng rồi bắn cùng lúc
        for (let i = 0; i < 3; i++) {
          scene.spawnProjectile({
            kind: 'bullet',
            owner: f,
            x: f.x + f.face * 50,
            y: f.head.position.y - 10 + i * 28,
            vx: 0,
            vy: 0,
            r: 6,
            damage: 7,
            knock: 7,
            holdUntil: now + 700 + i * 90,
            target: opp,
            speed: 20,
          });
        }
      },
    },
    {
      name: 'Kinetic Punch',
      duration: 450,
      run(f, opp, now) {
        f.punch(opp, now, { damage: 18, speed: 28, knock: 17, lunge: 9, active: 320, cooldown: 600, special: true });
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
  basic: { ...BASIC, shot: true, damage: 7, knock: 6, cooldown: 450 },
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
            f.shoot(t, 9, last ? 14 : 5, { special: true, keepAim: !last });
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
  basic: { ...BASIC },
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
  basic: { ...BASIC },
  specials: [],
};

export const CHARACTERS = [westwood, sale, ringo, ndoul, secco];
export const getCharacter = (id) => CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];
