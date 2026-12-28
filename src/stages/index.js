// Màn đấu: danh sách màn và bộ chạy (StageRunner).
// Mỗi màn (def) gồm: id, name, part, tip (một câu tả cơ chế), w (bề rộng), spawns, ground, plats (xem terrain.js),
// far(a, w, h): nền xa; near(a, w, bottom): đất và cảnh gần, vẽ theo tọa độ trận đấu;
// gimmick: { init(r), update(r, s, dt), back(g, r, s, now), front(g, r, s, now), advise(r, s, f) }.
// below: { top, bottom, paint(a, w) }: map dài hơn khoảng 3300 thì lúc hai người ở hai góc, camera lùi ra thấy sâu tới y = 1700; phần dưới cảnh gần vẽ ở đây (ảnh nửa cỡ cho nhẹ).
// above: như below, cho phần trên cảnh gần (mái nhà, tháp) ở map trong nhà; chừa trống chỗ nào thì thấy trời ở đó.
// farPx: ảnh nền xa rộng bao nhiêu điểm ảnh (map hình hộp rộng thì cần hơn FAR_W cho khỏi mờ).
// Thêm nếu cần: focusY, camera, skip, ward (chặn đòn trước khi trừ máu, xem lovetrain.js), still (thay update lúc thời gian đang dừng). quiet: dùng thay gimmick khi tắt GIMMICKS.
// Mọi trạng thái của cơ chế nằm trong s (dữ liệu thuần, đếm giờ bằng dt) để Mandom tua ngược được.

import Terrain from '../terrain.js';
import { paintTexture } from '../art.js';
import { MAX_W } from '../screen.js';
import { drawPlat } from './common.js';
import { classic } from './classic.js';
import { canaveral } from './canaveral.js';
import { superfly } from './superfly.js';
import { colosseum } from './colosseum.js';
import { bohemian } from './bohemian.js';
import { cairo } from './cairo.js';
import { philadelphia } from './philadelphia.js';
import { castle } from './castle.js';
import { supplena } from './supplena.js';
import { frameOf, setFrame, turnOf } from './cmoon.js';
import { useMesh } from '../gfxmesh.js';
import { inFrame } from '../gravity.js';
import { FALL_Y } from '../terrain.js';
import { FLOOR as BOX_FLOOR } from './towerman.js';
import { SKIN, heightOn, pitDepth } from '../erased.js';

// Các map JoJo cũ nằm trong lịch sử git, trước commit bỏ map.
export const STAGES = [classic, canaveral, superfly, colosseum, bohemian, cairo, philadelphia, castle, supplena];
export const getStage = (id) => STAGES.find((s) => s.id === id) || STAGES[0];

// 'random' thì bốc một map, kể cả CLASSIC
export const pickStage = (id) => (id === 'random' ? STAGES[Math.floor(Math.random() * STAGES.length)].id : getStage(id).id);

export const FAR_W = 1700; // nền xa rộng hơn màn hình để trôi nhẹ theo camera
export const FAR_H = 800;
const farPx = (def) => def.farPx ?? FAR_W;
const NEAR_TOP = -200; // cảnh gần vẽ từ độ cao này xuống
const NEAR_BOTTOM = 900;

// Ảnh thu nhỏ cho màn chọn map
export function stageThumb(scene, def, w, h) {
  const key = 'thumb-' + def.id;
  paintTexture(scene, key, w, h, (a) => {
    const { c } = a;
    const s = Math.max(w / def.w, h / 900);
    c.translate((w - def.w * s) / 2, h - 790 * s);
    c.scale(s, s);
    c.save();
    if (def.box) {
      c.translate((def.w - def.farW) / 2, def.farTop);
      c.scale(def.farW / farPx(def), def.farW / farPx(def));
    } else {
      const k = Math.max(1, (Math.min(def.w, 2400) + 100) / FAR_W, h / s / FAR_H); // map rộng: phóng nền xa cho phủ kín ảnh
      c.translate((def.w - FAR_W * k) / 2, 790 - FAR_H * k);
      c.scale(k, k);
    }
    def.far(a, farPx(def), FAR_H);
    c.restore();
    def.near(a, def.w, NEAR_BOTTOM);
  });
  return key;
}

export class StageRunner {
  constructor(scene, def, gimmicks = true) {
    this.scene = scene;
    this.def = def;
    this.w = def.w;
    this.terrain = new Terrain(scene, def);
    this.gimmick = (gimmicks ? def.gimmick : def.quiet) || null; // quiet: phần chỉ để nhìn vẫn chạy khi tắt GIMMICKS
    this.o = 0; // map hình hộp (def.box): mặt nào đang làm sàn, xem cmoon.js
    this.s = { clock: 0, ...(this.gimmick?.init ? this.gimmick.init(this) : {}) };

    // Chỉ giữ ảnh nền của màn đang chơi cho nhẹ bộ nhớ điện thoại
    for (const d of STAGES) {
      if (d === def) continue;
      for (const k of ['far-', 'near-', 'near2-', 'below-', 'above-']) if (scene.textures.exists(k + d.id)) scene.textures.remove(k + d.id);
    }
    paintTexture(scene, 'far-' + def.id, farPx(def), FAR_H, def.far);
    const top = def.pad?.top ?? NEAR_TOP; // pad: cảnh gần vẽ tràn ra ngoài sân thêm x mỗi bên và cao tới top
    const side = def.pad?.x ?? 0;
    const bottom = def.pad?.bottom ?? NEAR_BOTTOM;
    // Map dài quá cỡ ảnh điện thoại nhận được thì khai báo cuts: [x], cảnh gần cắt làm hai ảnh ở x
    const cut = def.cuts?.[0];
    const piece = (key, x0, x1) => paintTexture(scene, key + def.id, x1 - x0, bottom - top, (a) => {
      a.c.translate(-x0, -top);
      def.near(a, def.w, bottom);
    });
    piece('near-', -side, cut ?? def.w + side);
    if (cut) piece('near2-', cut, def.w + side);
    const extra = [['below-', def.below], ['above-', def.above]].filter(([, e]) => e);
    for (const [key, e] of extra) {
      paintTexture(scene, key + def.id, (def.w + side * 2) / 2, (e.bottom - e.top) / 2, (a) => {
        a.c.scale(0.5, 0.5);
        a.c.translate(side, -e.top);
        e.paint(a, def.w);
      });
    }
    // Map hình hộp xoay được nên nền xa nằm chung lớp với sân, xoay theo
    scene.asLayer(def.box ? 'world' : 'bg', () => {
      if (def.box) {
        // trời trong lòng hộp; ngoài hộp để tối cho chìm, phòng lúc đang xoay lộ ra một góc
        scene.add.rectangle(def.w / 2, this.boxY, 7000, 7000, 0x161d33).setDepth(-21);
        this.sky = scene.add.rectangle(def.w / 2, this.boxY, def.box.w + 120, def.box.h + 120, def.sky).setDepth(-21);
      }
      this.far = scene.add.image(0, 0, 'far-' + def.id).setOrigin(0).setDepth(-20);
      this.extra = def.scenery ? def.scenery(scene) : null; // phần nền chuyển động (đồi núi chạy ngoài cửa tàu...)
    });
    this.under = scene.add.graphics().setDepth(-9.5); // sau cảnh gần (người bay ở Cairo, Johnny ở Philadelphia)
    this.near = scene.add.image(-side, top, 'near-' + def.id, '__BASE').setOrigin(0).setDepth(-9);
    this.sheets = [{ img: this.near, x: -side, y: top, k: 1 }]; // mọi mảnh của cảnh gần: ảnh, góc trên trái trên map, phóng mấy lần
    if (cut) this.sheets.push({ img: scene.add.image(cut, top, 'near2-' + def.id, '__BASE').setOrigin(0).setDepth(-9), x: cut, y: top, k: 1 });
    for (const [key, e] of extra) this.sheets.push({ img: scene.add.image(-side, e.top, key + def.id).setOrigin(0).setScale(2).setDepth(-8.95), x: -side, y: e.top, k: 2 });
    // Map hẹp hơn màn hình thật dài: kéo dài cột ngoài cùng của cảnh gần ra hai bên, phủ tối cho biết là ngoài sân
    const tex = scene.textures.get('near-' + def.id);
    const h = NEAR_BOTTOM - NEAR_TOP;
    tex.add('L', 0, 0, 0, 1, h);
    tex.add('R', 0, def.w - 1, 0, 1, h);
    for (const [x, frame, ox] of side ? [] : [[0, 'L', 1], [def.w, 'R', 0]]) {
      scene.add.image(x, NEAR_TOP, 'near-' + def.id, frame).setOrigin(ox, 0).setDisplaySize(MAX_W / 2, h).setDepth(-9);
      scene.add.rectangle(x, -2000, MAX_W / 2, 4000, 0x000000, 0.4).setOrigin(ox, 0).setDepth(-8.9);
    }
    if (def.box) {
      for (const { img, x, y, k } of this.sheets) img.setOrigin((def.w / 2 - x) / (img.width * k), (this.boxY - y) / (img.height * k)); // xoay quanh tâm hộp
      this.far.setOrigin(0.5);
      setFrame(this, 0);
    }
    this.gHole = scene.add.graphics().setDepth(-8.5); // viền tối trong chỗ bị Erase quẹt mất
    this.gBack = scene.add.graphics().setDepth(-5);
    if (this.gimmick) [this.gBack, this.under].forEach(useMesh); // có nhân vật phụ đi trên map
    this.gFront = scene.add.graphics().setDepth(3);
    this.updatePlats(0);
  }

  // Camera được nhìn rộng tới đâu và cao tới đâu (map hộp: trong phần cảnh đã vẽ)
  get viewW() {
    if (!this.def.box) return this.w;
    return this.o % 2 ? this.def.box.sideW : this.def.box.w; // mặt nhà làm sàn: chỉ rộng bằng phần cảnh đã vẽ
  }

  get camTop() {
    return this.def.box ? 640 - frameOf(this.def.box, this.o).h - 180 : undefined;
  }

  // Vật bay lên quá đây thì bỏ (map hộp nằm dọc thì cao tới mấy nghìn)
  get skyY() {
    return this.def.box ? Math.min(-1500, 640 - frameOf(this.def.box, this.o).h - 100) : -1500;
  }

  // Độ cao cần lọt vào khung hình ngoài hai người chơi (null: không có gì)
  get focusY() {
    return this.gimmick?.focusY?.(this.s) ?? null;
  }

  // Cơ chế map muốn máy quay nhìn vào đâu { x, y, zoom, cut } (cut: cắt thẳng tới, không lia; null: theo hai người chơi như thường)
  get camera() {
    return (!this.scene.over && !this.scene.rewind && this.gimmick?.camera?.(this, this.s)) || null;
  }

  // Màn hình có đang xoẹt vì xoá thời gian không, xem timeskip.js
  get skip() {
    return (!this.scene.over && !this.scene.rewind && this.gimmick?.skip?.(this.s)) || null;
  }

  // Tâm hộp trên hình vẽ gốc
  get boxY() {
    return frameOf(this.def.box, 0).y;
  }

  // Đặt cảnh của map hình hộp theo mặt đang làm sàn; nền xa trôi nhẹ theo camera
  placeBox(camX, camY) {
    const F = frameOf(this.def.box, this.o);
    const a = (this.o * Math.PI) / 2;
    for (const { img } of this.sheets) img.setPosition(F.x, F.y).setRotation(a);
    this.sky.setPosition(F.x, F.y).setRotation(a);
    const s = this.def.farW / farPx(this.def);
    const dy = this.def.farTop + (FAR_H * s) / 2 - this.boxY;
    this.far.setScale(s).setRotation(a).setPosition(F.x - Math.sin(a) * dy + (camX - F.x) * 0.16, F.y + Math.cos(a) * dy + (camY - F.y) * 0.16);
  }

  // Chỗ thấp nhất của mặt đất (không tính vực): chân tường hai mép map
  get baseY() {
    return (this._base ??= Math.max(...this.def.ground.map(([, y]) => y).filter((y) => y < FALL_Y)));
  }

  // Pucci của map đang có C-MOON thì ở đâu { x, y }, không thì null
  get moonAt() {
    return this.gimmick?.moonAt?.(this, this.s) ?? null;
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

  // Khoét hình cảnh gần ở những chỗ Erase đã quẹt mất: nhìn xuyên ra nền xa. Gọi mỗi khi terrain.marks đổi hay map xoay
  showHoles() {
    const { terrain, gHole, def, scene } = this;
    const { marks } = terrain;
    gHole.clear();
    if (!marks.length || !scene.sys.renderer.gl) {
      for (const { img } of this.sheets) img.clearMask();
      return;
    }
    if (!this.holes) {
      this.holes = scene.make.graphics({}, false);
      this.holeMask = this.holes.createGeometryMask().setInvertAlpha(true);
    }
    const g = this.holes.clear();
    g.fillStyle(0xffffff, 1);
    // Hố: các hố chồng nhau trên cùng một mặt gộp thành một đường viền
    const groups = [];
    for (const m of marks.filter((q) => q.kind === 'pit').sort((a, b) => a.o - b.o || a.x - b.x)) {
      const last = groups[groups.length - 1];
      if (last && last.o === m.o && m.x - m.w / 2 < last.r) {
        last.list.push(m);
        last.r = Math.max(last.r, m.x + m.w / 2);
      } else groups.push({ o: m.o, l: m.x - m.w / 2, r: m.x + m.w / 2, list: [m] });
    }
    for (const { o, l, r, list } of groups) {
      const T = def.box ? turnOf(def.box, o, this.o).p : (x, y) => ({ x, y }); // từ toạ độ lúc khoét ra toạ độ sân lúc này
      const top = (x) => (def.box ? BOX_FLOOR : heightOn(def.ground, x));
      const n = Math.ceil((r - l) / 7);
      const rim = Array.from({ length: n + 1 }, (_, k) => l + ((r - l) * k) / n).map((x) => [x, top(x), Math.max(...list.map((m) => pitDepth(m, x)))]);
      const up = rim.map(([x, y]) => T(x, y - 5));
      const low = rim.map(([x, y, d]) => T(x, y + d)).reverse();
      g.fillPoints([...up, ...low], true);
      gHole.fillStyle(0x0b1024, 0.5).fillPoints([...rim.map(([x, y]) => T(x, y)), ...low], true); // lòng hố tối
      gHole.fillStyle(0x0b1024, 0.4).fillPoints([...rim.map(([x, y, d]) => T(x, y + d * 0.78)), ...low], true); // vách sát đất tối hơn: hai tông
    }
    const T = def.box ? turnOf(def.box, 0, this.o).p : null;
    for (const m of marks) {
      if (m.kind !== 'cut') continue;
      const p = terrain.plats[m.i];
      if (m.box) {
        const A = T(m.box[0], m.box[1]);
        const B = T(m.box[2], m.box[3]);
        g.fillRoundedRect(Math.min(A.x, B.x), Math.min(A.y, B.y), Math.abs(A.x - B.x), Math.abs(A.y - B.y), 14);
      } else if (!p.move && !p.want) {
        const c = p.whole.x0;
        const l = Math.max(m.a, -p.whole.w / 2 - 8);
        const r = Math.min(m.b, p.whole.w / 2 + 8);
        g.fillRoundedRect(c + l, p.y0 - 7, r - l, (p.thick || SKIN) + 7, 14);
      }
    }
    for (const { img } of this.sheets) img.setMask(this.holeMask);
  }

  update(dt) {
    this.s.clock += dt;
    this.updatePlats();
    for (const f of this.fighters) f.mods = { speed: 1, shield: false };
    if (this.gimmick?.update) this.gimmick.update(this, this.s, dt);
  }

  // Thời gian đang dừng: map đứng yên, chỉ map nào cần xét đòn của người còn cử động mới làm gì (Love Train)
  still(dt) {
    this.gimmick?.still?.(this, this.s, dt);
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

  // Đánh văng f về phía dir lúc này có hại f không (vực, chông, ban công): máy hỏi trước khi đấm chữa đồng đội
  flingRisk(f, dir) {
    const t = this.scene.terrain;
    for (let d = 60; d <= 700; d += 40) if (t.isPit(f.x + dir * d)) return true;
    return !!this.gimmick?.flingRisk?.(this, this.s, f, dir);
  }

  advise(f) {
    if (this.scene.lay) return null; // đang đứng ngang: lời khuyên của map không còn đúng chiều
    return this.gimmick?.advise ? this.gimmick.advise(this, this.s, f) : null;
  }

  // Đòn sắp trúng target có bị map chặn hay chuyển đi không (GameScene.applyHit hỏi)
  ward(attacker, target, atk, now) {
    return !!this.gimmick?.ward && inFrame(this.scene, 0, () => !!this.gimmick.ward(this, this.s, attacker, target, atk, now));
  }

  // Cơ chế của map sắp cắt ngang mọi thứ (máy hỏi trước khi bắt đầu chiêu phải đứng yên lâu)
  unsteady() {
    return !!this.gimmick?.unsteady?.(this.s);
  }

  save() {
    return { s: structuredClone(this.s), active: this.terrain.plats.map((p) => p.active), marks: this.terrain.marks };
  }

  load(d) {
    this.s = structuredClone(d.s);
    if (d.marks !== this.terrain.marks) {
      this.terrain.setMarks(d.marks); // chỗ bị Erase quẹt mất cũng trở lại
      this.showHoles();
    } else if (d.marks.length && this.def.box) this.showHoles(); // sân vừa xoay lại
    d.active.forEach((v, i) => (this.terrain.plats[i].active = v));
    this.updatePlats();
  }
}
