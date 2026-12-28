import Phaser from 'phaser';
import { BASE_W, BASE_H, addFullscreenButton, menuLayout, paintPurple, wideBackground } from './screen.js';
import { RANDOM, ROSTER } from './characters.js';
import { standingPose } from './render.js';
import { drawStickNodes } from './sticknodes.js';
import { play } from './audio/engine.js';

const P_COLORS = [0x4aa3ff, 0xff5a5a];
const P_CSS = ['#4aa3ff', '#ff5a5a'];
// Phong cách JoJo: nền tím đậm, chữ vàng viền đen dày, bóng hồng, khung nghiêng như trang truyện
const FONT = 'Impact, "Arial Black", "Arial Narrow Bold", sans-serif';
const GOLD = 0xffd84a;
const INK = 0x14081f; // màu mực viền
const SIL = 0x0b0612; // bóng đen nhân vật chưa chọn tới
const SIL_STAND = 0x22163a;
export const bold = (size, color = '#ffd84a', stroke = 8) => ({
  fontFamily: FONT,
  fontSize: size + 'px',
  color,
  stroke: '#14081f',
  strokeThickness: stroke,
});
const CARD_W = 210;
const CARD_H = 250;
const SIDE_X = 192; // thẻ hai bên cách thẻ giữa bao xa
const SIDE_SCALE = 0.74;
const ROW_Y = 335;
const SWIPE = 40; // vuốt xa hơn bấy nhiêu px thì tính là cuộn
// Khung ảnh xem trước nhân vật (vẽ ở tỉ lệ 1, gốc hông tại PREV_OX, PREV_OY)
const PREV_W = 240;
const PREV_H = 290;
const PREV_OX = 120;
const PREV_OY = 170;

// Màn chọn nhân vật: nửa trái cho người 1, nửa phải cho người 2.
// Mỗi bên là một vòng cuộn, chỉ hiện 3 nhân vật một lúc: thẻ giữa là nhân vật đang chọn, hai bên là nhân vật kế trước/kế sau.
// Điện thoại: vuốt trái/phải hoặc chạm thẻ bên cạnh (hay mũi tên) để cuộn, chạm thẻ giữa để chọn.
// Bàn phím: người 1 A/D cuộn, F chọn; người 2 (hay máy) mũi tên trái/phải cuộn, L chọn.
export default class SelectScene extends Phaser.Scene {
  // Màn chọn của TEAM BATTLE (TeamPickScene) dựa trên màn này
  constructor(key = 'SelectScene') {
    super(key);
  }

  init(data) {
    this.mode = (data && data.mode) || 'pvp'; // 'pvp', 'com' (người 2 là máy) hoặc 'cvc' (hai máy tự đấu). Có máy thì người chơi chọn nhân vật cho cả hai bên
    this.com = this.mode === 'com';
  }

  create() {
    const width = BASE_W;
    const height = BASE_H;
    const n = ROSTER.length;
    this.cursor = [0, 1 % n];
    this.ready = [false, false];
    this.starting = false;
    this.centers = this.reels();

    this.drawBackground();
    this.addDecor();
    const title = this.add.text(width / 2, 58, 'CHOOSE YOUR FIGHTER', bold(60, '#ffd84a', 12)).setOrigin(0.5).setRotation(-0.035).setDepth(5);
    title.setShadow(7, 7, '#d0347f', 0, true, true);

    this.bands = [];
    this.bandArt = [];
    this.cards = [[], []];
    this.dots = [[], []];
    this.arrows = [[], []];
    for (const p of this.centers.keys()) {
      const cx = this.centers[p];
      const band = this.add.graphics();
      this.paintBand(band, cx, this.colorOf(p));
      this.bandArt.push(band);
      this.bands.push(this.add.text(cx, 129, this.bandText(p), bold(28, '#ffffff', 7)).setOrigin(0.5));
      ROSTER.forEach((ch) => this.cards[p].push(this.makeCard(cx, ch, p)));

      // Mũi tên hai bên
      for (const d of [-1, 1]) {
        const x = cx + d * 292;
        const pts = d > 0 ? [0, 0, 0, 36, 24, 18] : [24, 0, 24, 36, 0, 18];
        const a = this.add.triangle(x, ROW_Y, ...pts, GOLD, 1).setStrokeStyle(4, INK);
        this.arrows[p].push(a);
      }

      // Chấm cho biết đang ở nhân vật thứ mấy
      for (let i = 0; i < n; i++) {
        this.dots[p].push(this.add.circle(cx + (i - (n - 1) / 2) * 22, ROW_Y + CARD_H / 2 + 34, 6, 0x4a3a66).setStrokeStyle(2, INK));
      }

      this.add
        .text(cx, height - 52, this.helpText(p), {
          fontFamily: FONT,
          fontSize: '18px',
          color: '#d9c8ff',
          stroke: '#14081f',
          strokeThickness: 4,
        })
        .setOrigin(0.5);
    }
    this.readyText = this.centers.map((cx) =>
      this.add.text(cx, 612, '', bold(54, '#ffd84a', 11)).setOrigin(0.5).setRotation(-0.06).setShadow(5, 5, '#d0347f', 0, true, true),
    );

    // Chạm/vuốt: mỗi ngón tay xét riêng, nên hai người thao tác cùng lúc được
    this.touches = new Map();
    this.input.on('pointerdown', (ptr) => {
      const p = this.centers.length < 2 || ptr.x < this.scale.width / 2 ? 0 : 1;
      this.touches.set(ptr.id, { p, x: ptr.x, y: ptr.y });
    });
    this.input.on('pointerup', (ptr) => {
      const t = this.touches.get(ptr.id);
      this.touches.delete(ptr.id);
      if (!t) return;
      const dx = ptr.x - t.x;
      if (Math.abs(dx) > SWIPE) this.move(t.p, dx < 0 ? 1 : -1); // vuốt sang trái thì nhân vật bên phải trượt vào
      else this.tap(t.p, ptr.x + this.cameras.main.scrollX, ptr.y);
    });

    // Bỏ qua phím lặp khi giữ (ví dụ vẫn đang giữ F từ màn menu)
    const kb = this.input.keyboard;
    const on = (k, fn) => kb.on('keydown-' + k, (e) => !e.repeat && fn());
    // Một người chơi với máy: chọn xong cho mình thì A / D, F chuyển sang chọn cho máy (mũi tên, L vẫn dùng được)
    on('A', () => this.move(this.keySide(0), -1));
    on('D', () => this.move(this.keySide(0), 1));
    on('F', () => this.confirm(this.keySide(0)));
    on('LEFT', () => this.move(this.keySide(1), -1));
    on('RIGHT', () => this.move(this.keySide(1), 1));
    on('L', () => this.confirm(this.keySide(1)));
    on('ESC', () => this.goBack());
    this.addBackButton();
    menuLayout(this, { left: [[this.backBtn, 28]], right: addFullscreenButton(this, width - 48, 44).map((o) => [o, 48]) });
    this.layout(false);
    this.refresh();
  }

  // Tâm các vòng cuộn
  reels() {
    return [BASE_W / 4, (BASE_W * 3) / 4];
  }

  colorOf(p) {
    return P_COLORS[p];
  }

  // Màu dấu trên đầu hình xem trước và tia sáng nền (lưu thành ảnh nên không đổi giữa chừng)
  markColor(p) {
    return P_COLORS[p];
  }

  // Băng tên người chơi: khung nghiêng màu người chơi, viền mực
  paintBand(g, cx, color) {
    const w = 125;
    g.clear();
    g.fillStyle(INK, 1);
    g.fillPoints([{ x: cx - w - 6, y: 152 }, { x: cx + w + 20, y: 152 }, { x: cx + w + 6, y: 106 }, { x: cx - w - 20, y: 106 }], true);
    g.fillStyle(color, 1);
    g.fillPoints([{ x: cx - w, y: 146 }, { x: cx + w + 12, y: 146 }, { x: cx + w, y: 112 }, { x: cx - w - 12, y: 112 }], true);
  }

  bandText(p) {
    return this.mode === 'cvc' ? 'COM ' + (p + 1) : p === 0 ? 'PLAYER 1' : this.com ? 'COM' : 'PLAYER 2';
  }

  helpText(p) {
    return p === 0 ? 'A / D roll · F select · swipe or tap' : this.com ? 'Pick the COM · A / D, F after you · swipe or tap' : '← / → roll · L select · swipe or tap';
  }

  // Bộ phím của người k đang điều khiển bên nào
  keySide(k) {
    return k === 0 && this.com && this.ready[0] ? 1 : k;
  }

  // Vẽ một lần bằng Graphics rồi lưu thành ảnh (texture) để dùng lại.
  // Graphics trong Phaser bị tính lại hình mỗi khung hình nên rất nặng; ảnh thì gần như không tốn gì.
  bake(key, w, h, draw) {
    if (this.textures.exists(key)) return key;
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    draw(g);
    const t = this.textures.addDynamicTexture(key, w, h);
    t.draw(g);
    g.destroy();
    return key;
  }

  // Hình xem trước của nhân vật đã lưu thành ảnh: color = màu dấu người chơi, hoặc null cho bản bóng đen
  previewImage(ch, color) {
    const sil = color === null;
    const key = `sel-prev-${ch.id}-${sil ? 'sil' : color.toString(16)}`;
    this.bake(key, PREV_W, PREV_H, (g) => this.drawPreview(g, PREV_OX, PREV_OY, ch, color, sil));
    return this.add.image(0, -22, key).setOrigin(PREV_OX / PREV_W, PREV_OY / PREV_H).setScale(0.8);
  }

  // Một thẻ nhân vật: khung, hình xem trước, tên, tên Stand
  makeCard(cx, ch, p) {
    const c = this.add.container(cx, ROW_Y);
    const box = this.add.rectangle(0, 0, CARD_W, CARD_H, 0x1f1233).setStrokeStyle(5, INK);
    const inner = this.add.rectangle(0, 0, CARD_W - 14, CARD_H - 14).setStrokeStyle(2, GOLD, 0.6);
    // Băng tên nghiêng dưới chân nhân vật
    const banner = this.add.graphics();
    banner.fillStyle(INK, 1);
    banner.fillPoints([{ x: -CARD_W / 2 + 4, y: 98 }, { x: CARD_W / 2 + 6, y: 92 }, { x: CARD_W / 2 - 2, y: 60 }, { x: -CARD_W / 2 - 4, y: 66 }], true);
    const name = this.add.text(0, 79, ch.name, bold(ch.name.length > 14 ? 19 : 22, '#ffd84a', 0)).setOrigin(0.5).setRotation(-0.03);
    if (ch === RANDOM) {
      // Không có hình ai cả: chỉ một dấu hỏi to, ở giữa hay ở bên đều thấy
      const mark = this.add.text(0, -28, '?', bold(150, '#ffd84a', 14)).setOrigin(0.5);
      c.add([box, inner, mark, banner, name]);
      return Object.assign(c, { box, inner, slot: 0, fullParts: [banner, name, inner], silParts: [] });
    }
    const full = this.previewImage(ch, this.markColor(p));
    const stand = this.add
      .text(0, 112, 'Stand: ' + ch.stand, {
        fontFamily: FONT,
        fontSize: '16px',
        color: '#' + ch.standColor.toString(16).padStart(6, '0'),
        stroke: '#14081f',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    // Bản bóng đen: chỉ dáng nhân vật và một dấu hỏi trắng trên người
    const sil = this.previewImage(ch, null);
    // Dấu hỏi trắng nhỏ in trên ngực nhân vật (cùng chỗ thân người trong drawPreview)
    // tâm thân = giữa hông và cổ của đúng tư thế đã vẽ (thẻ vẽ ở tỉ lệ 0.8, dịch lên 22)
    const pz = standingPose((ch.standMelee ? -16 : 10), 10, 1, false, ch.lean);
    const chest = { x: ((pz.hip.x + pz.neck.x) / 2) * 0.8, y: -22 + ((pz.hip.y + pz.neck.y) / 2 - 2) * 0.8 };
    const q = this.add.text(chest.x, chest.y, '?', { fontFamily: FONT, fontSize: '26px', color: '#ffffff' }).setOrigin(0.5);
    c.add([box, inner, full, sil, q, banner, name, stand]);
    c.box = box;
    c.inner = inner;
    c.slot = 0;
    c.fullParts = [full, banner, name, stand, inner];
    c.silParts = [sil, q];
    return c;
  }

  // Thẻ giữa hiện đủ; thẻ hai bên chỉ là bóng đen có dấu hỏi trắng trên người
  setRevealed(c, on) {
    for (const o of c.fullParts) o.setVisible(on);
    for (const o of c.silParts) o.setVisible(!on);
  }

  // Trang trí kiểu truyện tranh: chữ ゴゴゴ rung rinh hai bên, chữ VS giữa hai người chơi. Tất cả là ảnh nên chạy nhẹ.
  addDecor() {
    const width = BASE_W;

    // Chữ hiệu ứng rung rinh dọc hai mép màn hình
    const rumbles = [
      [150, 200, -0.18], [104, 470, 0.12],
      [width - 150, 200, 0.18], [width - 104, 470, -0.12],
    ];
    // Ba chữ ゴ xếp chéo, mỗi chữ phập phồng lệch nhịp (ngoại lệ duy nhất của quy tắc chữ tiếng Anh, người dùng yêu cầu)
    const jp = { ...bold(40, '#c76bff', 8), fontFamily: '"Yu Gothic UI", "Meiryo", "Noto Sans JP", "Noto Sans CJK JP", "Hiragino Sans", sans-serif', fontStyle: 'bold' };
    rumbles.forEach(([x, y, r], i) => {
      const side = x < width / 2 ? 1 : -1;
      for (let k = 0; k < 3; k++) {
        const gx = x + side * (k - 1) * 30;
        const t = this.add
          .text(gx, y + (k - 1) * 22, 'ゴ', jp)
          .setOrigin(0.5).setRotation(r).setAlpha(0.85).setDepth(-4)
          .setShadow(4, 4, '#14081f', 0, true, true);
        this.tweens.add({ targets: t, scale: 1.18, alpha: 0.5, duration: 420, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: i * 140 + k * 140 });
        this.tweens.add({ targets: t, x: gx + 3, duration: 70, yoyo: true, repeat: -1 });
      }
    });

    if (this.centers.length < 2) return;
    // VS giữa hai người chơi
    const vs = this.add.text(width / 2, 585, 'VS', bold(76, '#ffd84a', 13)).setOrigin(0.5).setRotation(-0.08).setDepth(3);
    vs.setShadow(7, 7, '#d0347f', 0, true, true);
    this.tweens.add({ targets: vs, scale: 1.1, duration: 520, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  // Nền tím chuyển màu, chấm lưới kiểu trang truyện, tia tốc độ sau thẻ giữa, vạch sét chia đôi màn hình
  drawBackground() {
    wideBackground(this, 'sel-bg' + this.centers.length, (g, x0, x1) => this.paintBackground(g, x0, x1));
  }

  paintBackground(g, x0, x1) {
    const width = BASE_W;
    const height = BASE_H;
    paintPurple(g, x0, x1);
    // Tia tốc độ tỏa ra từ chỗ thẻ giữa
    for (const p of this.centers.keys()) {
      const cx = this.centers[p];
      g.fillStyle(this.markColor(p), 0.1);
      for (let i = 0; i < 30; i++) {
        const a = (i / 30) * Math.PI * 2;
        const w = 0.035;
        const r = 520;
        g.fillTriangle(cx, ROW_Y, cx + Math.cos(a - w) * r, ROW_Y + Math.sin(a - w) * r, cx + Math.cos(a + w) * r, ROW_Y + Math.sin(a + w) * r);
      }
    }
    if (this.centers.length < 2) return;
    // Vạch sét chia đôi hai người chơi
    const zig = [];
    for (let y = 100, i = 0; y <= height; y += 48, i++) zig.push({ x: width / 2 + (i % 2 ? 12 : -12), y });
    const edge = (dx) => zig.map((q) => ({ x: q.x + dx, y: q.y }));
    g.fillStyle(INK, 1);
    g.fillPoints([...edge(-9), ...edge(9).reverse()], true);
    g.fillStyle(GOLD, 1);
    g.fillPoints([...edge(-4), ...edge(4).reverse()], true);
  }

  // Vị trí của thẻ i so với thẻ đang chọn: 0 ở giữa, -1 bên trái, 1 bên phải; xa hơn thì ẩn
  slotOf(p, i) {
    const n = ROSTER.length;
    let d = (((i - this.cursor[p]) % n) + n) % n;
    if (d > n / 2) d -= n;
    return d;
  }

  // Đặt các thẻ vào chỗ; animate: trượt mượt (thẻ ẩn thì nhảy thẳng tới chỗ chờ ngoài rìa)
  layout(animate, dir = 0) {
    for (const p of this.centers.keys()) {
      const cx = this.centers[p];
      this.cards[p].forEach((c, i) => {
        const s = this.slotOf(p, i);
        const shown = Math.abs(s) <= 1;
        const side = Math.sign(s) || 0;
        const target = {
          x: cx + (shown ? s * SIDE_X : side * SIDE_X * 1.6),
          scale: s === 0 ? 1 : SIDE_SCALE * (shown ? 1 : 0.8),
          alpha: s === 0 ? 1 : shown ? 0.92 : 0,
        };
        // Thẻ ở giữa vẽ trên cùng
        c.setDepth(s === 0 ? 2 : shown ? 1 : 0);
        this.tweens.killTweensOf(c);
        const wasShown = Math.abs(c.slot) <= 1;
        if (animate && shown && !wasShown) {
          // Thẻ mới trượt vào từ rìa phía đang cuộn tới
          c.setPosition(cx + dir * SIDE_X * 1.6, ROW_Y).setScale(SIDE_SCALE * 0.8).setAlpha(0);
        }
        c.slot = s;
        this.setRevealed(c, s === 0);
        if (shown || wasShown) c.setVisible(true);
        if (animate && (shown || wasShown)) {
          // Thẻ trượt ra khỏi khung thì tắt hẳn khi tới nơi, khỏi tốn công vẽ
          this.tweens.add({ targets: c, ...target, duration: 220, ease: 'Cubic.easeOut', onComplete: () => c.setVisible(shown) });
        } else {
          c.setPosition(target.x, ROW_Y).setScale(target.scale).setAlpha(target.alpha).setVisible(shown);
        }
      });
    }
  }

  // Hình xem trước: Stand mờ phía sau và nhân vật có quần áo
  // sil: vẽ bóng đen (cả người lẫn Stand tô một màu tối), không có dấu màu người chơi
  drawPreview(g, x, y, ch, color, sil = false) {
    const melee = ch.standMelee;
    const pose = standingPose(x - (melee ? 16 : -10), y + 10, 1, false, ch.lean);
    const fig = (q, look, alpha, c) => drawStickNodes(g, q, look.sn, sil ? 1 : alpha, sil ? c : false);
    const drawStand = () => {
      if (ch.standWorn) return;
      if (ch.standCling) fig(pose, ch.standLook, 1, SIL);
      else fig(standingPose(x + (melee ? 34 : -34), y - 12, 1, !melee), ch.standLook, 1, SIL_STAND);
    };
    if (!ch.standCling) drawStand();
    fig(pose, ch.look, 1, SIL);
    if (ch.standCling) drawStand();
    if (sil) return;
    g.fillStyle(color, 1);
    g.fillTriangle(x - 9, y - 124, x + 9, y - 124, x, y - 112);
  }

  // Chạm: thẻ giữa thì chọn, thẻ hay mũi tên hai bên thì cuộn về phía đó
  tap(p, x, y) {
    const cx = this.centers[p];
    if (Math.abs(y - ROW_Y) > CARD_H / 2 + 10) return;
    const dx = x - cx;
    if (Math.abs(dx) <= CARD_W / 2) this.confirm(p);
    else this.move(p, dx < 0 ? -1 : 1);
  }

  // Nút BACK góc trên trái: về menu Versus
  addBackButton() {
    const b = this.add.text(28, 26, '◀ BACK', bold(24, '#ffd84a', 6)).setOrigin(0, 0).setDepth(5).setInteractive({ useHandCursor: true });
    b.on('pointerdown', (ptr, lx, ly, ev) => {
      ev.stopPropagation();
      this.goBack();
    });
    this.backBtn = b;
  }

  goBack() {
    if (this.starting) return;
    play('ui_back');
    this.scene.start('MenuScene', { page: 'versus' });
  }

  move(p, d) {
    if (this.ready[p]) return;
    const n = ROSTER.length;
    this.cursor[p] = (this.cursor[p] + d + n) % n;
    play('ui_move', { pan: p ? 0.4 : -0.4 });
    this.layout(true, d);
    this.refresh();
  }

  confirm(p) {
    if (this.ready[p]) return;
    this.ready[p] = true;
    play('ui_lock', { pan: p ? 0.4 : -0.4 });
    this.refresh();
    // Chớp sáng màu người chơi và rung nhẹ khi chốt nhân vật
    const [r, gr, b] = [(P_COLORS[p] >> 16) & 255, (P_COLORS[p] >> 8) & 255, P_COLORS[p] & 255];
    this.cameras.main.flash(180, r, gr, b, true);
    this.cameras.main.shake(160, 0.006, true);
    if (this.ready[0] && this.ready[1] && !this.starting) {
      this.starting = true;
      const chars = this.cursor.map((i) => ROSTER[i].id);
      this.time.delayedCall(600, () => this.scene.start('StageScene', { chars, mode: this.mode }));
    }
  }

  refresh() {
    for (const p of this.centers.keys()) {
      this.cards[p].forEach((c, i) => {
        const on = this.cursor[p] === i;
        c.box.setStrokeStyle(on ? 7 : 5, on ? this.colorOf(p) : INK);
        c.box.setFillStyle(on && this.ready[p] ? 0x3a1f55 : on ? 0x1f1233 : 0x4a2c6e);
        c.inner.setStrokeStyle(on && this.ready[p] ? 4 : 2, GOLD, on && this.ready[p] ? 1 : 0.6);
      });
      this.dots[p].forEach((d, i) => d.setFillStyle(this.cursor[p] === i ? GOLD : 0x4a3a66));
      this.arrows[p].forEach((a) => a.setAlpha(this.ready[p] ? 0.25 : 1));
      const t = this.readyText[p];
      const was = t.text !== '';
      t.setText(this.ready[p] ? 'READY!' : '');
      if (this.ready[p] && !was) {
        t.setScale(1.8);
        this.tweens.add({ targets: t, scale: 1, duration: 260, ease: 'Back.easeOut' });
      }
    }
  }
}
