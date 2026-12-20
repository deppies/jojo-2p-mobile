// Màn đấu: danh sách màn và bộ chạy (StageRunner).
// Mỗi màn (def) gồm: id, name, part, tip (một câu tả cơ chế), w (bề rộng), spawns, ground, plats (xem terrain.js),
// far(a, w, h): nền xa; near(a, w, bottom): đất và cảnh gần, vẽ theo tọa độ trận đấu;
// gimmick: { init(r), update(r, s, dt), back(g, r, s, now), front(g, r, s, now), advise(r, s, f) }.
// Mọi trạng thái của cơ chế nằm trong s (dữ liệu thuần, đếm giờ bằng dt) để Mandom tua ngược được.

import Terrain from '../terrain.js';
import { paintTexture } from '../art.js';
import { MAX_W } from '../screen.js';
import { drawPlat } from './common.js';
import { classic } from './classic.js';

// Hiện chỉ còn CLASSIC. Các map JoJo cũ và màn chọn map (StageScene) nằm trong lịch sử git, trước commit bỏ map.
export const STAGES = [classic];
export const getStage = (id) => STAGES.find((s) => s.id === id) || STAGES[0];

export const FAR_W = 1700; // nền xa rộng hơn màn hình để trôi nhẹ theo camera
export const FAR_H = 800;
const NEAR_TOP = -200; // cảnh gần vẽ từ độ cao này xuống
const NEAR_BOTTOM = 900;

export class StageRunner {
  constructor(scene, def) {
    this.scene = scene;
    this.def = def;
    this.w = def.w;
    this.terrain = new Terrain(scene, def);
    this.gimmick = def.gimmick || null;
    this.s = { clock: 0, ...(this.gimmick?.init ? this.gimmick.init(this) : {}) };

    // Chỉ giữ ảnh nền của màn đang chơi cho nhẹ bộ nhớ điện thoại
    for (const d of STAGES) {
      if (d === def) continue;
      for (const k of ['far-', 'near-']) if (scene.textures.exists(k + d.id)) scene.textures.remove(k + d.id);
    }
    paintTexture(scene, 'far-' + def.id, FAR_W, FAR_H, def.far);
    paintTexture(scene, 'near-' + def.id, def.w, NEAR_BOTTOM - NEAR_TOP, (a) => {
      a.c.translate(0, -NEAR_TOP);
      def.near(a, def.w, NEAR_BOTTOM);
    });
    scene.asLayer('bg', () => {
      this.far = scene.add.image(0, 0, 'far-' + def.id).setOrigin(0).setDepth(-20);
      this.extra = def.scenery ? def.scenery(scene) : null; // phần nền chuyển động (đồi núi chạy ngoài cửa tàu...)
    });
    this.under = scene.add.graphics().setDepth(-9.5); // sau mặt đất (dung nham)
    scene.add.image(0, NEAR_TOP, 'near-' + def.id, '__BASE').setOrigin(0).setDepth(-9);
    // Map hẹp hơn màn hình thật dài: kéo dài cột ngoài cùng của cảnh gần ra hai bên, phủ tối cho biết là ngoài sân
    const tex = scene.textures.get('near-' + def.id);
    const h = NEAR_BOTTOM - NEAR_TOP;
    tex.add('L', 0, 0, 0, 1, h);
    tex.add('R', 0, def.w - 1, 0, 1, h);
    for (const [x, frame, ox] of [[0, 'L', 1], [def.w, 'R', 0]]) {
      scene.add.image(x, NEAR_TOP, 'near-' + def.id, frame).setOrigin(ox, 0).setDisplaySize(MAX_W / 2, h).setDepth(-9);
      scene.add.rectangle(x, -2000, MAX_W / 2, 4000, 0x000000, 0.4).setOrigin(ox, 0).setDepth(-8.9);
    }
    this.gBack = scene.add.graphics().setDepth(-5);
    this.gFront = scene.add.graphics().setDepth(3);
    this.updatePlats(0);
  }

  get fighters() {
    return this.scene.fighters;
  }

  h(x) {
    return this.terrain.h(x);
  }

  rand(a, b) {
    return a + Math.random() * (b - a);
  }

  // Bục tự di chuyển: move(t) trả về [lệch x, lệch y] tính từ chỗ gốc
  updatePlats() {
    for (const p of this.terrain.plats) {
      const ox = p.x;
      const oy = p.y;
      if (p.move) {
        const [mx, my] = p.move(this.s.clock / 1000, p);
        p.x = p.x0 + mx;
        p.y = p.y0 + my;
      } else if (p.want) {
        p.x = p.want.x;
        p.y = p.want.y;
      }
      p.dx = p.x - ox;
      p.dy = p.y - oy;
      if (Math.abs(p.dx) > 60 || Math.abs(p.dy) > 60) p.dx = p.dy = 0; // nhảy cóc (tua thời gian, mới hiện): không kéo người theo
    }
  }

  update(dt) {
    this.s.clock += dt;
    this.updatePlats();
    for (const f of this.fighters) f.mods = { speed: 1, shield: false };
    if (this.gimmick?.update) this.gimmick.update(this, this.s, dt);
  }

  draw(now) {
    const { gBack, gFront, under } = this;
    gBack.clear();
    gFront.clear();
    under.clear();
    if (this.def.ambient) this.def.ambient(gBack, this, this.s, now);
    for (const p of this.terrain.plats) if (p.active) drawPlat(gBack, p, this.def, now);
    if (this.gimmick?.back) this.gimmick.back(gBack, this, this.s, now);
    if (this.gimmick?.front) this.gimmick.front(gFront, this, this.s, now);
    if (this.extra) this.extra.update(now);
  }

  // Nền xa trôi chậm theo camera
  parallax(k, ky) {
    const { width, height } = this.scene.scale;
    const s = Math.max(1, (width + 200) / FAR_W); // màn hình rộng thì phóng nền cho phủ kín
    this.far.setScale(s).setPosition(-(FAR_W * s - width) * k, -(FAR_H * s - height) * ky);
  }

  advise(f) {
    return this.gimmick?.advise ? this.gimmick.advise(this, this.s, f) : null;
  }

  save() {
    return { s: structuredClone(this.s), active: this.terrain.plats.map((p) => p.active) };
  }

  load(d) {
    this.s = structuredClone(d.s);
    d.active.forEach((v, i) => (this.terrain.plats[i].active = v));
    this.updatePlats();
  }
}
