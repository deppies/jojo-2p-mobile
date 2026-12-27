// CLASSIC: sàn phẳng, trơn, không cơ chế.
const W = 4800;
const SIDE = 40;
const FLOOR = 640;
const floor = (a, y0, y1) => a.rect(0x2c3446, -SIDE, y0, W + SIDE * 2, y1 - y0);

export const classic = {
  id: 'classic',
  name: 'CLASSIC',
  part: 'TRAINING',
  tip: 'Flat floor, no gimmick.',
  w: W,
  spawns: [1900, 2900],
  ground: [[0, FLOOR], [W, FLOOR]],
  plats: [],
  pad: { x: SIDE },
  cuts: [W / 2], // cắt làm hai ảnh (điện thoại không nhận ảnh rộng quá 4096)
  below: { top: 896, bottom: 1790, paint: (a) => floor(a, 890, 1790) }, // chỉ thấy lúc camera lùi xa
  far(a, w, h) {
    a.vgrad([[0, 0x1d2330], [1, 0x2a3346]], 0, 0, w, h);
  },
  near(a, w, bottom) {
    floor(a, FLOOR, bottom);
    a.rect(0x55607a, -SIDE, FLOOR, W + SIDE * 2, 4);
  },
};
