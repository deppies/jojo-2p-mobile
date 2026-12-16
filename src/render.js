// Vẽ người que có quần áo, tóc, và vẽ Stand.
// Dùng chung cho trận đấu (tư thế lấy từ vật lý) và màn chọn nhân vật (tư thế cố định).
//
// pose = { face, head, neck, hip, elbowL, handL, elbowR, handR, kneeL, footL, kneeR, footR }
// (mỗi điểm là { x, y })

const OUTLINE = 0x15181f;

// Một khúc tay/chân/thân: viền tối bên ngoài, màu bên trong, hai đầu bo tròn
function limb(g, a, b, w, color, alpha = 1, outline = OUTLINE) {
  g.lineStyle(w + 5, outline, alpha);
  g.lineBetween(a.x, a.y, b.x, b.y);
  g.fillStyle(outline, alpha);
  g.fillCircle(a.x, a.y, (w + 5) / 2);
  g.fillCircle(b.x, b.y, (w + 5) / 2);
  g.lineStyle(w, color, alpha);
  g.lineBetween(a.x, a.y, b.x, b.y);
  g.fillStyle(color, alpha);
  g.fillCircle(a.x, a.y, w / 2);
  g.fillCircle(b.x, b.y, w / 2);
}

// Vệt sáng nhẹ dọc một khúc (tạo cảm giác khối)
function shine(g, a, b, w, alpha = 1) {
  const nx = -(b.y - a.y);
  const ny = b.x - a.x;
  const len = Math.hypot(nx, ny) || 1;
  const off = w * 0.22;
  const ox = (nx / len) * off;
  const oy = (ny / len) * off;
  g.lineStyle(Math.max(2, w * 0.22), 0xffffff, 0.18 * alpha);
  g.lineBetween(a.x + ox, a.y + oy, b.x + ox, b.y + oy);
}

const lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

function arm(g, sh, el, hand, look, s, alpha) {
  const sleeve = look.sleeves === 'short' ? lerp(sh, el, 0.75) : el;
  limb(g, sh, el, 11 * s, look.sleeves === 'short' ? look.skin : look.shirt, alpha);
  if (look.sleeves === 'short') limb(g, sh, sleeve, 13 * s, look.shirt, alpha);
  limb(g, el, hand, 10 * s, look.sleeves === 'rolled' ? look.skin : look.shirt, alpha);
  if (look.wrist) {
    const w = lerp(el, hand, 0.78);
    g.fillStyle(OUTLINE, alpha);
    g.fillCircle(w.x, w.y, 7.5 * s);
    g.fillStyle(look.wrist, alpha);
    g.fillCircle(w.x, w.y, 5.5 * s);
  }
  g.fillStyle(OUTLINE, alpha);
  g.fillCircle(hand.x, hand.y, 7.5 * s);
  g.fillStyle(look.skin, alpha);
  g.fillCircle(hand.x, hand.y, 5.5 * s);
}

function leg(g, hip, knee, foot, face, look, s, alpha) {
  limb(g, hip, knee, 13 * s, look.pants, alpha);
  limb(g, knee, foot, 12 * s, look.pants, alpha);
  shine(g, hip, knee, 13 * s, alpha);
  // Giày: mũi giày quay về phía trước
  const toe = { x: foot.x + face * 11 * s, y: foot.y + 2 };
  limb(g, foot, toe, 9 * s, look.shoes, alpha);
}

function headAndHair(g, p, look, s, alpha) {
  const h = p.head;
  const f = p.face;
  const r = 16 * s;
  // tóc phía sau đầu (vẽ trước để nằm dưới mặt)
  if (look.hair === 'spiky') {
    g.fillStyle(OUTLINE, alpha);
    g.fillCircle(h.x - f * 2, h.y - 3, r + 4);
  } else if (look.hair === 'cap') {
    // tóc ngắn sẫm lộ ra sau gáy, dưới mũ
    g.fillStyle(OUTLINE, alpha);
    g.fillCircle(h.x - f * 5, h.y - 2, r + 4);
    g.fillStyle(look.hairColor, alpha);
    g.fillCircle(h.x - f * 5, h.y - 2, r + 1.5);
  }
  g.fillStyle(OUTLINE, alpha);
  g.fillCircle(h.x, h.y, r + 2.5);
  g.fillStyle(look.skin, alpha);
  g.fillCircle(h.x, h.y, r);
  g.fillStyle(0xffffff, 0.15 * alpha);
  g.fillCircle(h.x + f * 5, h.y - 5, r * 0.45);

  if (look.hair === 'spiky') {
    // Tóc cam dựng nhọn hai bên đầu (kiểu của Sale)
    const c = look.hairColor;
    g.fillStyle(c, alpha);
    g.slice(h.x, h.y - 1, r + 1, Math.PI * 1.05, Math.PI * 1.95, false);
    g.fillPath();
    const spikes = [
      [-1, -0.2, -1.9, -0.9],
      [-1, 0.25, -2.0, 0.1],
      [-0.75, -0.75, -1.25, -1.75],
      [1, -0.2, 1.9, -0.9],
      [1, 0.25, 2.0, 0.1],
      [0.75, -0.75, 1.25, -1.75],
    ];
    for (const [bx, by, tx, ty] of spikes) {
      const base = { x: h.x + bx * r, y: h.y + by * r };
      const tip = { x: h.x + tx * r, y: h.y + ty * r };
      const perp = { x: -(tip.y - base.y) * 0.32, y: (tip.x - base.x) * 0.32 };
      g.fillStyle(OUTLINE, alpha);
      g.fillTriangle(base.x - perp.x * 1.3, base.y - perp.y * 1.3, base.x + perp.x * 1.3, base.y + perp.y * 1.3, tip.x + (tip.x - base.x) * 0.08, tip.y + (tip.y - base.y) * 0.08);
      g.fillStyle(c, alpha);
      g.fillTriangle(base.x - perp.x, base.y - perp.y, base.x + perp.x, base.y + perp.y, tip.x, tip.y);
    }
    // vết sẹo nhỏ trên mắt trái
    if (look.scar) {
      g.lineStyle(2, 0x9a3b3b, alpha);
      g.lineBetween(h.x + f * 3, h.y - 9, h.x + f * 7, h.y - 4);
    }
  } else if (look.hair === 'cap') {
    // Mũ quản ngục
    const capW = r * 2.3;
    g.fillStyle(OUTLINE, alpha);
    g.fillRoundedRect(h.x - capW / 2 - 2, h.y - r - 12, capW + 4, 17, 6);
    g.fillStyle(look.cap, alpha);
    g.fillRoundedRect(h.x - capW / 2, h.y - r - 10, capW, 13, 5);
    // dải mũ
    g.fillStyle(OUTLINE, alpha);
    g.fillRect(h.x - capW / 2, h.y - r + 1, capW, 4);
    // vành mũ
    const bx = f > 0 ? h.x + 2 : h.x - 2 - 22 * s;
    g.fillStyle(OUTLINE, alpha);
    g.fillRoundedRect(bx - 1, h.y - r + 2, 24 * s, 7, 3);
    // huy hiệu
    g.fillStyle(0xffd84a, alpha);
    g.fillCircle(h.x + f * 2, h.y - r - 4, 4);
  }
}

function torso(g, p, look, s, alpha) {
  const { neck, hip } = p;
  const w = 24 * s;
  limb(g, neck, hip, w, look.shirt, alpha);
  shine(g, neck, hip, w, alpha);
  const dx = hip.x - neck.x;
  const dy = hip.y - neck.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const px = -uy;
  const py = ux;
  if (look.collar) {
    // cổ áo
    g.fillStyle(look.collar, alpha);
    g.fillTriangle(neck.x + px * 8, neck.y + py * 8, neck.x - px * 8, neck.y - py * 8, neck.x + ux * 10, neck.y + uy * 10);
  }
  if (look.tie) {
    const a = { x: neck.x + ux * 4, y: neck.y + uy * 4 };
    const b = { x: neck.x + ux * len * 0.62, y: neck.y + uy * len * 0.62 };
    g.lineStyle(5, look.tie, alpha);
    g.lineBetween(a.x, a.y, b.x, b.y);
    g.fillStyle(look.tie, alpha);
    g.fillTriangle(b.x + px * 4, b.y + py * 4, b.x - px * 4, b.y - py * 4, b.x + ux * 7, b.y + uy * 7);
  }
  if (look.pocket) {
    g.lineStyle(2, OUTLINE, 0.5 * alpha);
    const c = { x: neck.x + ux * 18 + px * 5 * p.face, y: neck.y + uy * 18 + py * 5 * p.face };
    g.strokeRect(c.x - 4, c.y - 3, 8, 7);
  }
  if (look.belt) {
    const c = { x: hip.x - ux * 4, y: hip.y - uy * 4 };
    g.lineStyle(6, look.belt, alpha);
    g.lineBetween(c.x + px * (w / 2), c.y + py * (w / 2), c.x - px * (w / 2), c.y - py * (w / 2));
    g.fillStyle(0xd9c27a, alpha);
    g.fillRect(c.x - 3, c.y - 3, 6, 6);
  }
}

// Người dùng Stand có quần áo
export function drawFigure(g, p, look, alpha = 1) {
  const s = look.build || 1;
  // tay phía sau, chân, thân, tay phía trước, đầu
  const backIsL = p.face > 0;
  const back = backIsL ? ['elbowL', 'handL'] : ['elbowR', 'handR'];
  const front = backIsL ? ['elbowR', 'handR'] : ['elbowL', 'handL'];
  arm(g, p.neck, p[back[0]], p[back[1]], look, s, alpha);
  leg(g, p.hip, p.kneeL, p.footL, p.face, look, s, alpha);
  leg(g, p.hip, p.kneeR, p.footR, p.face, look, s, alpha);
  torso(g, p, look, s, alpha);
  arm(g, p.neck, p[front[0]], p[front[1]], look, s, alpha);
  headAndHair(g, p, look, s, alpha);
}

// ---------- Stand ----------

function standLimb(g, a, b, w, st, alpha) {
  limb(g, a, b, w, st.body, alpha, st.outline);
  shine(g, a, b, w, alpha);
}

function joint(g, pt, st, alpha) {
  if (st.joints === 'square') {
    g.fillStyle(st.outline, alpha);
    g.fillRect(pt.x - 7, pt.y - 7, 14, 14);
    g.fillStyle(st.accent, alpha);
    g.fillRect(pt.x - 4.5, pt.y - 4.5, 9, 9);
  } else {
    g.fillStyle(st.accent, alpha);
    g.fillCircle(pt.x, pt.y, 4);
  }
}

// Stand: hình người không có quần áo, màu riêng, hoa văn riêng
export function drawStandFigure(g, p, st, alpha = 1) {
  const s = st.build || 1;
  // vầng sáng
  g.fillStyle(st.body, 0.12 * alpha);
  g.fillCircle(p.neck.x, p.neck.y + 20, 85 * s);

  const backIsL = p.face > 0;
  const back = backIsL ? ['elbowL', 'handL'] : ['elbowR', 'handR'];
  const front = backIsL ? ['elbowR', 'handR'] : ['elbowL', 'handL'];
  const armDraw = (names) => {
    standLimb(g, p.neck, p[names[0]], 11 * s, st, alpha);
    standLimb(g, p[names[0]], p[names[1]], 11 * s, st, alpha);
    joint(g, p[names[0]], st, alpha);
    g.fillStyle(st.outline, alpha);
    g.fillCircle(p[names[1]].x, p[names[1]].y, 9 * s);
    g.fillStyle(st.accent, alpha);
    g.fillCircle(p[names[1]].x, p[names[1]].y, 6.5 * s);
  };

  armDraw(back);
  for (const side of ['L', 'R']) {
    standLimb(g, p.hip, p['knee' + side], 12 * s, st, alpha);
    standLimb(g, p['knee' + side], p['foot' + side], 9 * s, st, alpha); // chân thon dần (Stand lơ lửng)
    joint(g, p['knee' + side], st, alpha);
  }
  standLimb(g, p.neck, p.hip, 24 * s, st, alpha);

  // hoa văn trên thân
  const n = p.neck;
  const hp = p.hip;
  if (st.pattern === 'puzzle') {
    g.lineStyle(2.5, st.outline, 0.8 * alpha);
    const m = lerp(n, hp, 0.35);
    const m2 = lerp(n, hp, 0.7);
    g.lineBetween(m.x - 10, m.y, m.x - 3, m.y);
    g.strokeCircle(m.x, m.y, 3);
    g.lineBetween(m.x + 3, m.y, m.x + 10, m.y);
    g.lineBetween(m2.x - 10, m2.y, m2.x + 10, m2.y);
    g.lineBetween(m.x, m.y + 3, m.x, m2.y);
  } else if (st.pattern === 'stars') {
    g.fillStyle(0xffffff, 0.9 * alpha);
    for (const [t, o] of [
      [0.25, -6],
      [0.45, 5],
      [0.7, -3],
      [0.85, 6],
    ]) {
      const q = lerp(n, hp, t);
      g.fillCircle(q.x + o, q.y, 2);
    }
  }

  armDraw(front);

  // đầu Stand
  const h = p.head;
  g.fillStyle(st.outline, alpha);
  g.fillCircle(h.x, h.y, 19 * s);
  g.fillStyle(st.body, alpha);
  g.fillCircle(h.x, h.y, 16 * s);
  if (st.headStyle === 'kraft') {
    // mặt nạ chia ô như mảnh ghép
    g.lineStyle(2.5, st.outline, alpha);
    g.lineBetween(h.x - 14, h.y - 3, h.x + 14, h.y - 3);
    g.lineBetween(h.x, h.y - 15, h.x, h.y - 3);
    g.fillStyle(st.accent, alpha);
    g.fillRect(h.x + p.face * 4 - 4, h.y + 2, 8, 5);
  } else if (st.headStyle === 'planet') {
    // vòng quỹ đạo quanh đầu và một "hành tinh" nhỏ
    g.lineStyle(2.5, st.accent, 0.9 * alpha);
    g.strokeEllipse(h.x, h.y, 58, 18);
    g.fillStyle(st.accent, alpha);
    g.fillCircle(h.x + 27, h.y - 2, 4);
    g.fillStyle(0xffffff, 0.9 * alpha);
    g.fillCircle(h.x - 5, h.y - 6, 2);
    g.fillCircle(h.x + 6, h.y + 4, 1.5);
  }
}

// Tư thế đứng cố định (dùng cho màn chọn nhân vật)
export function standingPose(x, y, face = 1, armUp = false) {
  return {
    face,
    head: { x, y: y - 78 },
    neck: { x, y: y - 58 },
    hip: { x, y: y },
    elbowL: { x: x - 14, y: y - 30 },
    handL: armUp ? { x: x - 4, y: y - 100 } : { x: x + face * 14, y: y - 40 },
    elbowR: { x: x + face * 20, y: y - 36 },
    handR: armUp ? { x: x + face * 26, y: y - 104 } : { x: x + face * 34, y: y - 52 },
    kneeL: { x: x - 10, y: y + 36 },
    footL: { x: x - 14, y: y + 72 },
    kneeR: { x: x + 10, y: y + 36 },
    footR: { x: x + 16, y: y + 72 },
  };
}
