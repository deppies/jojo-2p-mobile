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
      name: 'Mưa thiên thạch',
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
      name: 'Thiên thạch lớn',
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
      name: 'Đấm quản ngục',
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
      name: 'Ghim chặt',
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
      name: 'Đạn tích năng',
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
      name: 'Đấm động năng',
      duration: 450,
      run(f, opp, now) {
        f.punch(opp, now, { damage: 18, speed: 28, knock: 17, lunge: 9, active: 320, cooldown: 600, special: true });
      },
    },
  ],
};

export const CHARACTERS = [westwood, sale];
export const getCharacter = (id) => CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];
