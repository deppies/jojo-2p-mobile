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
  look: {
    build: 1.18,
    skin: 0xc68e62,
    shirt: 0x7d93a8,
    collar: 0x5f7488,
    sleeves: 'rolled',
    tie: 0x1c1f28,
    pocket: true,
    belt: 0x2a2018,
    pants: 0x2f3547,
    shoes: 0x1f1a16,
    hair: 'cap',
    hairColor: 0x2a1d14,
    cap: 0x2b3a55,
  },
  standLook: { body: 0x2d3263, outline: 0x9fb3ff, accent: 0xffd84a, pattern: 'stars', headStyle: 'planet', build: 1.15 },
  basic: { ...BASIC, damage: 10, knock: 10 },
  specials: [
    {
      name: 'Meteor Shower',
      duration: 700,
      run(f, opp, now, scene) {
        for (let i = 0; i < 6; i++) {
          f.later(now + i * 180, () => {
            scene.spawnProjectile({
              kind: 'meteor',
              owner: f,
              x: opp.x + opp.torso.velocity.x * 20 + rand(-28, 28), // nhắm hơi đón đầu
              y: -30,
              vx: rand(-1.5, 1.5),
              vy: 13,
              gravity: 0.25,
              r: 12,
              damage: 5,
              knock: 5,
            });
          });
        }
      },
    },
    {
      name: 'Giant Meteor',
      duration: 600,
      run(f, opp, now, scene) {
        const x = opp.x;
        scene.spawnWarning(x, now + 650, 0xff5a3a);
        f.later(now + 650, () => {
          scene.spawnProjectile({ kind: 'meteor', owner: f, x, y: -60, vx: 0, vy: 26, gravity: 0.3, r: 30, damage: 22, knock: 15 });
        });
      },
    },
    {
      name: 'Warden Punch',
      duration: 450,
      run(f, opp, now) {
        f.punch(opp, now, { damage: 20, speed: 30, knock: 15, lunge: 10, active: 320, cooldown: 600, special: true });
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
  look: {
    build: 0.95,
    skin: 0xe8b48c,
    shirt: 0xf1f1ea,
    sleeves: 'short',
    pants: 0x2f5a3c,
    shoes: 0x5a3a24,
    wrist: 0xffd84a,
    hair: 'spiky',
    hairColor: 0xff8a2a,
    scar: true,
  },
  standLook: { body: 0x3fb8e8, outline: 0x15506e, accent: 0xbff0ff, joints: 'square', pattern: 'puzzle', headStyle: 'kraft' },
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
// Mandom quay ngược thời gian đúng 6 giây. Ringo đấu súng tay đôi, tự đánh, tự đỡ.
const ringo = {
  id: 'ringo',
  name: 'Ringo Roadagain',
  stand: 'Mandom',
  standColor: 0xe07a9a,
  standMelee: false,
  rewinds: true, // trận có Ringo thì lưu lại 6 giây gần nhất
  standCling: true, // Mandom bám trên vai Ringo
  standMoves: ['Six Second Rewind'], // Mandom chỉ hiện khi dùng các chiêu này
  look: {
    draw: 'ringo',
    skin: 0xd99a68,
    shirt: 0xf3f4f7,
    shade: 0xc3c8d4,
    glove: 0x80839a,
    hair: 0xc9c8da,
    gold: 0xf0b92e,
    watch: 0xffd84a,
    buckle: 0xe88aa8,
    leather: 0x8a5a3c,
    boot: 0xb98a56,
  },
  standLook: { draw: 'mandom', body: 0xa8486f, outline: 0x4a1a30, accent: 0xd9826f, tendril: 0xc4648a, bead: 0xf2c14e },
  basic: { ...BASIC },
  specials: [
    {
      name: 'Six Second Rewind',
      duration: 400,
      run(f, opp, now, scene) {
        // Vặn đồng hồ 0,4 giây, rồi cả trận (máu, vị trí, đạn của hai bên) quay về 6 giây trước
        f.rootUntil = now + 400;
        f.later(now + 400, (t) => scene.startRewind(f, t));
      },
    },
    {
      name: 'Duel Shot',
      duration: 750,
      run(f, opp, now) {
        // Đứng ngắm 0,6 giây; 0,2 giây cuối hướng ngắm cố định nên né được. Bị đánh trúng lúc ngắm thì mất phát bắn
        f.rootUntil = now + 600;
        f.aiming = true;
        f.aimDir = f.aimAt(opp);
        f.aimLockAt = now + 400;
        f.gunUntil = now + 750;
        f.later(now + 600, (t) => {
          if (f.aiming) f.shoot(t, 20, 14);
        });
      },
    },
    {
      name: "True Man's Counter",
      duration: 800,
      run(f, opp, now) {
        // Thủ thế 0,8 giây: trúng đòn thì chỉ chịu 20% sát thương và bắn trả 24 (xem Fighter.takeHit)
        f.rootUntil = now + 800;
        f.counterUntil = now + 800;
        f.gunUntil = now + 800;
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
  look: {
    draw: 'ndoul',
    skin: 0xd19a6a,
    cape: 0x4f6b55,
    capeDark: 0x35493b,
    hair: 0x383545,
    gold: 0xf2c52e,
    shirt: 0xf2efe6,
    vest: 0xe4ddc9,
    stripe: 0x77705f,
    pants: 0x80583a,
    shoes: 0x3d2619,
    steel: 0xc5d3e0,
    jewel: 0x5fae62,
  },
  standLook: { draw: 'geb', body: 0x4fc4e8, outline: 0x13417a, accent: 0xc9f5ff, claw: 0x2a86c0 },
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
  look: {
    draw: 'secco',
    suit: 0xa8a05c,
    light: 0xc9c27e,
    dark: 0x6f6a38,
    stitch: 0xd2382f,
    stitchDark: 0x4a120f,
    thread: 0x1f7a5c,
    skin: 0xeebf9c,
  },
  basic: { ...BASIC },
  specials: [],
};

export const CHARACTERS = [westwood, sale, ringo, ndoul, secco];
export const getCharacter = (id) => CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];
