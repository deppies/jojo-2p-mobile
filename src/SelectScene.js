import Phaser from 'phaser';
import { CHARACTERS } from './characters.js';
import { drawFigure, drawStandFigure, standingPose } from './render.js';

const P_COLORS = [0x4aa3ff, 0xff5a5a];
const P_CSS = ['#4aa3ff', '#ff5a5a'];
const CARD_W = 210;
const CARD_H = 250;
const SIDE_X = 192; // thẻ hai bên cách thẻ giữa bao xa
const SIDE_SCALE = 0.74;
const ROW_Y = 335;
const SWIPE = 40; // vuốt xa hơn bấy nhiêu px thì tính là cuộn

// Màn chọn nhân vật: nửa trái cho người 1, nửa phải cho người 2.
// Mỗi bên là một vòng cuộn, chỉ hiện 3 nhân vật một lúc: thẻ giữa là nhân vật đang chọn, hai bên là nhân vật kế trước/kế sau.
// Điện thoại: vuốt trái/phải hoặc chạm thẻ bên cạnh (hay mũi tên) để cuộn, chạm thẻ giữa để chọn.
// Bàn phím: người 1 A/D cuộn, F chọn; người 2 mũi tên trái/phải cuộn, L chọn.
export default class SelectScene extends Phaser.Scene {
  constructor() {
    super('SelectScene');
  }

  create() {
    const { width, height } = this.scale;
    const n = CHARACTERS.length;
    this.cursor = [0, 1 % n];
    this.ready = [false, false];
    this.starting = false;
    this.centers = [width / 4, (width * 3) / 4];

    this.add.text(width / 2, 50, 'CHOOSE YOUR FIGHTER', { fontSize: '40px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5);
    this.add.line(0, 0, width / 2, 100, width / 2, height - 40, 0x55607a).setOrigin(0);

    this.cards = [[], []];
    this.dots = [[], []];
    this.arrows = [[], []];
    for (const p of [0, 1]) {
      const cx = this.centers[p];
      this.add
        .text(cx, 120, p === 0 ? 'PLAYER 1 (BLUE)' : 'PLAYER 2 (RED)', { fontSize: '24px', color: P_CSS[p], fontStyle: 'bold' })
        .setOrigin(0.5);
      CHARACTERS.forEach((ch) => this.cards[p].push(this.makeCard(cx, ch, p)));

      // Mũi tên hai bên
      for (const d of [-1, 1]) {
        const x = cx + d * 292;
        const pts = d > 0 ? [0, 0, 0, 36, 24, 18] : [24, 0, 24, 36, 0, 18];
        const a = this.add.triangle(x, ROW_Y, ...pts, P_COLORS[p], 0.85);
        this.arrows[p].push(a);
      }

      // Chấm cho biết đang ở nhân vật thứ mấy
      for (let i = 0; i < n; i++) {
        this.dots[p].push(this.add.circle(cx + (i - (n - 1) / 2) * 20, ROW_Y + CARD_H / 2 + 28, 5, 0x55607a));
      }

      this.add
        .text(cx, height - 60, p === 0 ? 'A / D roll · F select · swipe or tap' : '← / → roll · L select · swipe or tap', {
          fontSize: '16px',
          color: '#9aa4b8',
        })
        .setOrigin(0.5);
    }
    this.readyText = [0, 1].map((p) =>
      this.add.text(this.centers[p], 625, '', { fontSize: '26px', color: '#ffd84a', fontStyle: 'bold' }).setOrigin(0.5),
    );

    // Chạm/vuốt: mỗi ngón tay xét riêng, nên hai người thao tác cùng lúc được
    this.touches = new Map();
    this.input.on('pointerdown', (ptr) => {
      const p = ptr.x < width / 2 ? 0 : 1;
      this.touches.set(ptr.id, { p, x: ptr.x, y: ptr.y });
    });
    this.input.on('pointerup', (ptr) => {
      const t = this.touches.get(ptr.id);
      this.touches.delete(ptr.id);
      if (!t) return;
      const dx = ptr.x - t.x;
      if (Math.abs(dx) > SWIPE) this.move(t.p, dx < 0 ? 1 : -1); // vuốt sang trái thì nhân vật bên phải trượt vào
      else this.tap(t.p, ptr.x, ptr.y);
    });

    const kb = this.input.keyboard;
    kb.on('keydown-A', () => this.move(0, -1));
    kb.on('keydown-D', () => this.move(0, 1));
    kb.on('keydown-F', () => this.confirm(0));
    kb.on('keydown-LEFT', () => this.move(1, -1));
    kb.on('keydown-RIGHT', () => this.move(1, 1));
    kb.on('keydown-L', () => this.confirm(1));
    this.layout(false);
    this.refresh();
  }

  // Một thẻ nhân vật: khung, hình xem trước, tên, tên Stand
  makeCard(cx, ch, p) {
    const c = this.add.container(cx, ROW_Y);
    const box = this.add.rectangle(0, 0, CARD_W, CARD_H, 0x2c3446).setStrokeStyle(4, 0x55607a);
    const g = this.add.graphics().setPosition(0, -18).setScale(0.8);
    this.drawPreview(g, 0, 0, ch, P_COLORS[p]);
    const name = this.add
      .text(0, 76, ch.name, { fontSize: '18px', color: '#ffffff', fontStyle: 'bold', align: 'center', wordWrap: { width: CARD_W - 10 } })
      .setOrigin(0.5);
    const stand = this.add
      .text(0, 103, 'Stand: ' + ch.stand, { fontSize: '15px', color: '#' + ch.standColor.toString(16).padStart(6, '0') })
      .setOrigin(0.5);
    c.add([box, g, name, stand]);
    c.box = box;
    c.slot = 0;
    return c;
  }

  // Vị trí của thẻ i so với thẻ đang chọn: 0 ở giữa, -1 bên trái, 1 bên phải; xa hơn thì ẩn
  slotOf(p, i) {
    const n = CHARACTERS.length;
    let d = (((i - this.cursor[p]) % n) + n) % n;
    if (d > n / 2) d -= n;
    return d;
  }

  // Đặt các thẻ vào chỗ; animate: trượt mượt (thẻ ẩn thì nhảy thẳng tới chỗ chờ ngoài rìa)
  layout(animate, dir = 0) {
    for (const p of [0, 1]) {
      const cx = this.centers[p];
      this.cards[p].forEach((c, i) => {
        const s = this.slotOf(p, i);
        const shown = Math.abs(s) <= 1;
        const side = Math.sign(s) || 0;
        const target = {
          x: cx + (shown ? s * SIDE_X : side * SIDE_X * 1.6),
          scale: s === 0 ? 1 : SIDE_SCALE * (shown ? 1 : 0.8),
          alpha: s === 0 ? 1 : shown ? 0.55 : 0,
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
        if (animate && (shown || wasShown)) {
          this.tweens.add({ targets: c, ...target, duration: 220, ease: 'Cubic.easeOut' });
        } else {
          c.setPosition(target.x, ROW_Y).setScale(target.scale).setAlpha(target.alpha);
        }
      });
    }
  }

  // Hình xem trước: Stand mờ phía sau và nhân vật có quần áo
  drawPreview(g, x, y, ch, color) {
    const melee = ch.standMelee;
    const pose = standingPose(x - (melee ? 10 : -6), y + 10, 1, false, ch.lean);
    const drawStand = () => {
      if (ch.standWorn) return;
      if (ch.standCling) drawStandFigure(g, pose, ch.standLook, 1);
      else if (ch.standLook.sn === 'geb') drawStandFigure(g, standingPose(x - 4, y + 10), ch.standLook, 1);
      else drawStandFigure(g, standingPose(x + (melee ? 34 : -34), y - 20, 1, !melee), ch.standLook, 0.55);
    };
    if (!ch.standCling) drawStand();
    drawFigure(g, pose, ch.look);
    if (ch.standCling) drawStand();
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

  move(p, d) {
    if (this.ready[p]) return;
    const n = CHARACTERS.length;
    this.cursor[p] = (this.cursor[p] + d + n) % n;
    this.layout(true, d);
    this.refresh();
  }

  confirm(p) {
    if (this.ready[p]) return;
    this.ready[p] = true;
    this.refresh();
    if (this.ready[0] && this.ready[1] && !this.starting) {
      this.starting = true;
      const chars = this.cursor.map((i) => CHARACTERS[i].id);
      this.time.delayedCall(600, () => this.scene.start('GameScene', { chars }));
    }
  }

  refresh() {
    for (const p of [0, 1]) {
      this.cards[p].forEach((c, i) => {
        const on = this.cursor[p] === i;
        c.box.setStrokeStyle(on ? 6 : 4, on ? P_COLORS[p] : 0x55607a);
        c.box.setFillStyle(on && this.ready[p] ? 0x3a4560 : 0x2c3446);
      });
      this.dots[p].forEach((d, i) => d.setFillStyle(this.cursor[p] === i ? P_COLORS[p] : 0x55607a));
      this.arrows[p].forEach((a) => a.setAlpha(this.ready[p] ? 0.2 : 0.85));
      this.readyText[p].setText(this.ready[p] ? 'READY!' : '');
    }
  }
}
