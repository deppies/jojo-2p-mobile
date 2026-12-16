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
  standColor: 0xffa24a,
  look: 'cap', // mũ quản ngục
  meteorImmune: true,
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
  standColor: 0xb98cff,
  look: 'hair',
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
