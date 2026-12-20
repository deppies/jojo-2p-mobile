// CLASSIC: sàn phẳng, trơn, không cơ chế. Hiện là map duy nhất của game.
export const classic = {
  id: 'classic',
  name: 'CLASSIC',
  part: 'TRAINING',
  tip: 'Flat floor, no gimmick.',
  w: 1600,
  spawns: [550, 1050],
  ground: [[0, 640], [1600, 640]],
  plats: [],
  far(a, W, H) {
    a.vgrad([[0, 0x1d2330], [1, 0x2a3346]], 0, 0, W, H);
  },
  near(a, W, B) {
    a.rect(0x2c3446, 0, 640, W, B - 640);
    a.rect(0x55607a, 0, 640, W, 4);
  },
};
