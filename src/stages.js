// Màn đấu (stage): nền phía sau trận đấu. Chỉ là trang trí, không có va chạm (sàn phẳng ở floorY).
// Nền tĩnh vẽ MỘT lần vào texture rồi hiện bằng 1 ảnh, nên mỗi khung hình gần như không tốn gì.
// Phần chuyển động (mây, bụi cát) chỉ vài vật thể nhỏ, dời vị trí mỗi khung.

const W = 1280;
const H = 720;

export const STAGE_IDS = ['arizona', 'classic'];

// 'random' thì bốc một màn
export function pickStage(id) {
  if (STAGE_IDS.includes(id)) return id;
  return STAGE_IDS[Math.floor(Math.random() * STAGE_IDS.length)];
}

export function createStage(scene, id, floorY) {
  if (id === 'classic') return createClassic(scene, floorY);
  return createArizona(scene, floorY);
}

// ---------- Màn cũ: nền xanh đen trơn ----------
function createClassic(scene, floorY) {
  scene.add.rectangle(W / 2, (floorY + H) / 2, W, H - floorY, 0x2c3446).setDepth(-10);
  scene.add.rectangle(W / 2, floorY + 2, W, 4, 0x55607a).setDepth(-10);
  return { update() {} };
}

// ---------- Sa mạc Arizona lúc hoàng hôn ----------
function lerpColor(a, b, t) {
  const r = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
  const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
  const bl = (a & 255) + ((b & 255) - (a & 255)) * t;
  return (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(bl);
}

// Dải màu chuyển dần từ trên xuống (nhiều dải mảnh, vì canvas Graphics không có gradient)
function bands(g, y0, y1, stops, step = 3) {
  for (let y = y0; y < y1; y += step) {
    const t = (y - y0) / (y1 - y0);
    let i = 0;
    while (i < stops.length - 2 && t > stops[i + 1][0]) i++;
    const [ta, ca] = stops[i];
    const [tb, cb] = stops[i + 1];
    g.fillStyle(lerpColor(ca, cb, Math.min(1, Math.max(0, (t - ta) / (tb - ta)))), 1);
    g.fillRect(0, y, W, step + 1);
  }
}

function poly(g, color, pts, alpha = 1) {
  const p = [];
  for (let i = 0; i < pts.length; i += 2) p.push({ x: pts[i], y: pts[i + 1] });
  g.fillStyle(color, alpha);
  g.fillPoints(p, true);
}

// Số ngẫu nhiên cố định (cùng một cảnh mỗi lần vẽ)
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

// Xương rồng saguaro: thân tròn đầu, các nhánh chữ L, gân dọc, viền nắng chiều bên phải
function saguaro(g, x, base, h, arms, col, dark, rim) {
  const w = h * 0.15;
  const aw = w * 0.78;
  const shape = (c, dx) => {
    g.fillStyle(c, 1);
    for (const a of arms) {
      const ay = base - h * a.y;
      const ax = x + a.side * a.out;
      const x0 = Math.min(x, ax) + dx;
      g.fillRoundedRect(x0 - aw / 2, ay - aw / 2, Math.abs(ax - x) + aw, aw, aw / 2);
      g.fillRoundedRect(ax - aw / 2 + dx, ay - a.up, aw, a.up + aw / 2, aw / 2);
    }
    g.fillRoundedRect(x - w / 2 + dx, base - h, w, h + 4, { tl: w / 2, tr: w / 2, bl: 0, br: 0 });
  };
  shape(rim, 2.5); // viền sáng lộ ra bên phải
  shape(col, 0);
  // gân dọc
  g.fillStyle(dark, 1);
  for (const k of [-0.22, 0.12]) g.fillRect(x + k * w - 1, base - h + w * 0.6, 2.2, h - w * 0.6);
  for (const a of arms) {
    const ax = x + a.side * a.out;
    g.fillRect(ax - 1, base - h * a.y - a.up + aw * 0.5, 2, a.up - aw * 0.4);
  }
}

// Tảng đá: khối sẫm, mặt trên sáng hơn
function rock(g, x, y, s, base, top) {
  poly(g, base, [x - s, y, x - s * 0.8, y - s * 0.55, x - s * 0.2, y - s * 0.8, x + s * 0.55, y - s * 0.6, x + s, y]);
  poly(g, top, [x - s * 0.78, y - s * 0.52, x - s * 0.2, y - s * 0.8, x + s * 0.55, y - s * 0.6, x + s * 0.3, y - s * 0.42, x - s * 0.3, y - s * 0.5]);
}

// Bụi cỏ khô: vài nét cong xòe
function shrub(g, x, y, s, color) {
  g.fillStyle(color, 1);
  g.fillEllipse(x, y - s * 0.25, s * 1.6, s * 0.7);
  g.fillEllipse(x - s * 0.45, y - s * 0.15, s * 0.9, s * 0.45);
  g.fillEllipse(x + s * 0.5, y - s * 0.12, s * 0.8, s * 0.4);
}

function paintArizona(g, floorY) {
  const rnd = seeded(7);

  // Trời: tím than trên cao → hồng → cam → vàng sát chân trời
  bands(g, 0, 545, [
    [0, 0x221640],
    [0.3, 0x55285f],
    [0.55, 0xb0466a],
    [0.75, 0xec7a4e],
    [0.9, 0xfdb35c],
    [1, 0xffd68a],
  ]);

  // Vài ngôi sao mờ trên cao
  for (let i = 0; i < 40; i++) {
    const y = rnd() * 170;
    g.fillStyle(0xfff2d8, 0.25 + 0.5 * (1 - y / 170) * rnd());
    g.fillRect(rnd() * W, y, 2, 2);
  }

  // Mặt trời to, thấp, lặn sau dãy mesa xa
  const sx = 900;
  const sy = 478;
  g.fillStyle(0xffd27a, 0.1);
  g.fillCircle(sx, sy, 190);
  g.fillStyle(0xffe09a, 0.16);
  g.fillCircle(sx, sy, 128);
  g.fillStyle(0xfff3c4, 1);
  g.fillCircle(sx, sy, 78);

  // Lớp mesa xa: tím hồng nhạt, lẫn vào trời
  poly(g, 0xb9576a, [
    0, 472, 40, 470, 58, 452, 205, 449, 224, 470, 300, 478, 326, 434, 344, 428, 468, 430, 486, 444, 516, 482,
    640, 490, 700, 484, 722, 464, 762, 460, 800, 474, 1040, 482, 1068, 444, 1088, 436, 1196, 438, 1212, 452, 1280, 458,
    1280, 560, 0, 560,
  ]);
  // vạch sáng mép trên mesa xa (nắng chiều)
  poly(g, 0xd27272, [58, 452, 205, 449, 207, 454, 60, 457]);
  poly(g, 0xd27272, [326, 434, 344, 428, 468, 430, 470, 435, 344, 433, 330, 439]);
  poly(g, 0xd27272, [1068, 444, 1088, 436, 1196, 438, 1199, 443, 1088, 441, 1071, 449]);

  // Lớp butte giữa: đỏ sẫm, có vân đá ngang
  const mid = 0x7e3044;
  const midLight = 0x9a3e4c;
  const midShade = 0x652638;
  poly(g, mid, [
    0, 520, 0, 396, 30, 392, 150, 394, 166, 410, 182, 470, 232, 505, 330, 516, 378, 508, 392, 444, 400, 408,
    412, 404, 422, 440, 432, 508, 600, 530, 860, 536, 960, 530, 1008, 502, 1028, 412, 1044, 403, 1212, 401,
    1226, 420, 1238, 480, 1280, 498, 1280, 580, 0, 580,
  ]);
  // mặt khuất nắng (bên trái các vách)
  poly(g, midShade, [1008, 502, 1028, 412, 1044, 403, 1060, 404, 1046, 440, 1036, 510]);
  poly(g, midShade, [392, 444, 400, 408, 404, 406, 403, 450, 398, 508, 380, 508]);
  // mặt đón nắng (bên phải các vách)
  poly(g, midLight, [150, 394, 166, 410, 182, 470, 232, 505, 200, 505, 168, 470, 155, 412, 140, 396]);
  poly(g, midLight, [1212, 401, 1226, 420, 1238, 480, 1280, 498, 1280, 506, 1230, 490, 1216, 424, 1200, 403]);
  // vân đá
  poly(g, midLight, [0, 420, 162, 420, 165, 427, 0, 427]);
  poly(g, midShade, [0, 446, 170, 446, 173, 452, 0, 452]);
  poly(g, midLight, [1031, 428, 1222, 428, 1224, 435, 1030, 435]);
  poly(g, midShade, [1027, 456, 1230, 456, 1232, 462, 1025, 462]);
  poly(g, midLight, [396, 430, 418, 430, 419, 436, 395, 436]);

  // Mặt đất xa → gần: cát đỏ cam
  g.fillStyle(0xd88552, 1);
  g.fillPoints(
    [
      { x: 0, y: 540 }, { x: 160, y: 532 }, { x: 330, y: 538 }, { x: 520, y: 534 }, { x: 760, y: 541 },
      { x: 980, y: 533 }, { x: 1150, y: 539 }, { x: 1280, y: 534 }, { x: 1280, y: floorY }, { x: 0, y: floorY },
    ],
    true,
  );
  for (let y = 548; y < floorY; y += 3) {
    const t = (y - 548) / (floorY - 548);
    g.fillStyle(lerpColor(0xd88552, 0xb5583a, t), 1);
    g.fillRect(0, y, W, 4);
  }
  // vệt cát/đá sẫm, nhỏ dần về phía xa
  for (let i = 0; i < 46; i++) {
    const y = 545 + Math.pow(rnd(), 0.8) * (floorY - 552);
    const t = (y - 545) / (floorY - 545);
    g.fillStyle(lerpColor(0xbf6a45, 0x94432c, t), 0.7);
    g.fillEllipse(rnd() * W, y, 20 + t * 110 * (0.4 + rnd()), 2 + t * 5);
  }
  // vệt sáng hắt nắng
  for (let i = 0; i < 18; i++) {
    const y = 550 + rnd() * (floorY - 560);
    const t = (y - 545) / (floorY - 545);
    g.fillStyle(0xf0a468, 0.5);
    g.fillEllipse(rnd() * W, y, 30 + t * 80, 2 + t * 3);
  }

  // Xương rồng nhỏ phía xa (bóng tối)
  saguaro(g, 560, 548, 40, [{ side: -1, y: 0.5, out: 8, up: 12 }], 0x6a3a40, 0x5a3038, 0xb86a5a);
  saguaro(g, 760, 556, 56, [{ side: 1, y: 0.45, out: 10, up: 16 }, { side: -1, y: 0.6, out: 9, up: 10 }], 0x5e3a3e, 0x4e3036, 0xc07658);
  shrub(g, 470, 560, 14, 0x9a5a3e);
  shrub(g, 860, 566, 18, 0x8e523a);
  shrub(g, 300, 590, 22, 0x7e4a36);
  rock(g, 1000, 575, 20, 0x8a4030, 0xb2603e);
  rock(g, 640, 598, 26, 0x8a4030, 0xb2603e);

  // Xương rồng to gần: trái và phải, sau lưng người chơi
  saguaro(g, 96, floorY, 250,
    [{ side: 1, y: 0.52, out: 34, up: 70 }, { side: -1, y: 0.66, out: 30, up: 46 }],
    0x3c5838, 0x2c4430, 0xf09a52);
  saguaro(g, 1176, floorY - 8, 168,
    [{ side: -1, y: 0.48, out: 26, up: 48 }, { side: 1, y: 0.62, out: 22, up: 30 }],
    0x42583a, 0x304432, 0xf09a52);
  rock(g, 190, floorY, 34, 0x7a3626, 0xa4523a);
  rock(g, 236, floorY, 18, 0x7a3626, 0xa4523a);
  rock(g, 1080, floorY, 28, 0x7a3626, 0xa4523a);
  shrub(g, 1250, floorY, 26, 0x6e4030);
  shrub(g, 980, floorY - 2, 20, 0x7a4632);

  // Sàn đấu: đất nện đỏ nâu, mép trên sáng
  bands(g, floorY, H, [[0, 0x8a4029], [1, 0x5a2a1e]]);
  g.fillStyle(0xc0683e, 1);
  g.fillRect(0, floorY - 1, W, 5);
  g.fillStyle(0x6a3022, 1);
  g.fillRect(0, floorY + 4, W, 2);
  // sỏi và vết nứt
  for (let i = 0; i < 60; i++) {
    const y = floorY + 10 + rnd() * (H - floorY - 14);
    g.fillStyle(rnd() < 0.5 ? 0xa4583a : 0x4e241a, 0.8);
    g.fillEllipse(rnd() * W, y, 3 + rnd() * 8, 2 + rnd() * 3);
  }
  g.lineStyle(2, 0x4a2219, 0.7);
  for (let i = 0; i < 9; i++) {
    let x = rnd() * W;
    let y = floorY + 14 + rnd() * 50;
    g.beginPath();
    g.moveTo(x, y);
    for (let k = 0; k < 4; k++) {
      x += 10 + rnd() * 22;
      y += (rnd() - 0.5) * 10;
      g.lineTo(x, y);
    }
    g.strokePath();
  }
}

// Mây mỏng dài, mặt dưới hắt nắng cam
function paintCloud(g, w, h) {
  g.fillStyle(0x8a3f78, 0.9);
  g.fillEllipse(w * 0.5, h * 0.5, w, h * 0.5);
  g.fillEllipse(w * 0.35, h * 0.38, w * 0.5, h * 0.55);
  g.fillEllipse(w * 0.66, h * 0.42, w * 0.42, h * 0.5);
  g.fillStyle(0xf29a7a, 0.95);
  g.fillEllipse(w * 0.52, h * 0.68, w * 0.82, h * 0.18);
}

function createArizona(scene, floorY) {
  const tex = scene.textures;
  if (!tex.exists('stage-arizona')) {
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    paintArizona(g, floorY);
    g.generateTexture('stage-arizona', W, H);
    g.clear();
    const sizes = [[300, 40], [220, 32], [380, 46]];
    sizes.forEach(([w, h], i) => {
      g.clear();
      paintCloud(g, w, h);
      g.generateTexture('stage-cloud-' + i, w, h);
    });
    g.destroy();
  }
  scene.add.image(0, 0, 'stage-arizona').setOrigin(0).setDepth(-10);

  // Mây trôi chậm từ trái sang phải; ảnh mây đặt trên nền, dưới người
  const clouds = [
    [0, 180, 250, 7, 0.85],
    [1, 700, 175, 10, 0.75],
    [2, 1050, 300, 5, 0.9],
    [1, 420, 345, 6, 0.6],
  ].map(([k, x, y, v, a]) => ({ img: scene.add.image(x, y, 'stage-cloud-' + k).setDepth(-9).setAlpha(a), v }));

  // Bụi cát bay ngang sát mặt đất
  const dust = [];
  for (let i = 0; i < 22; i++) {
    const r = scene.add.rectangle(Math.random() * W, 0, 3, 2, 0xf6c890, 0.25 + Math.random() * 0.35).setDepth(-8);
    dust.push({ r, y: floorY - 6 - Math.random() * 120, v: 25 + Math.random() * 55, ph: Math.random() * 6.28 });
  }

  let last = 0;
  return {
    update(time) {
      const dt = last ? Math.min(0.05, (time - last) / 1000) : 0;
      last = time;
      for (const c of clouds) {
        c.img.x += c.v * dt;
        if (c.img.x - c.img.width / 2 > W) c.img.x = -c.img.width / 2;
      }
      for (const d of dust) {
        d.r.x += d.v * dt;
        if (d.r.x > W + 4) d.r.x = -4;
        d.r.y = d.y + Math.sin(time / 500 + d.ph) * 4;
      }
    },
  };
}
