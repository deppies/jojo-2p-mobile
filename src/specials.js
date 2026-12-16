// Chiêu đặc biệt tạm thời (dùng chung cho mọi nhân vật cho tới khi có nhân vật JoJo riêng).
// Mỗi lần dùng xong sẽ bốc ngẫu nhiên một chiêu khác.

export const BASIC = { damage: 10, speed: 22, knock: 9, lunge: 4, active: 220, cooldown: 420 };

export const SPECIALS = [
  {
    name: 'Cú đấm mạnh',
    duration: 450,
    run(f, opp, now) {
      f.punch(opp, now, { damage: 25, speed: 32, knock: 16, lunge: 9, active: 320, cooldown: 600, special: true });
    },
  },
  {
    name: 'Loạt đấm',
    duration: 900,
    run(f, opp, now) {
      for (let i = 0; i < 6; i++) {
        f.later(now + i * 140, (t) =>
          f.punch(opp, t, { damage: 5, speed: 26, knock: 2, lunge: 7, active: 130, cooldown: 900, special: true }),
        );
      }
    },
  },
  {
    name: 'Lướt tới',
    duration: 500,
    run(f, opp, now) {
      f.punch(opp, now, { damage: 15, speed: 26, knock: 12, lunge: 16, active: 380, cooldown: 600, special: true });
    },
  },
];

export function pickSpecial(current) {
  const choices = SPECIALS.filter((s) => s !== current);
  return choices[Math.floor(Math.random() * choices.length)];
}
