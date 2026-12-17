import Phaser from 'phaser';
import { CHARACTERS } from './characters.js';
import { drawFigure, drawStandFigure, standingPose } from './render.js';

const P_COLORS = [0x4aa3ff, 0xff5a5a];
const COLS = 3; // số thẻ mỗi hàng ở mỗi bên
const P_CSS = ['#4aa3ff', '#ff5a5a'];

// Màn chọn nhân vật: nửa trái cho người 1, nửa phải cho người 2.
// Điện thoại: chạm vào thẻ nhân vật để chọn.
// Bàn phím: người 1 A/D đổi, F chọn; người 2 mũi tên trái/phải đổi, L chọn.
export default class SelectScene extends Phaser.Scene {
  constructor() {
    super('SelectScene');
  }

  create() {
    const { width, height } = this.scale;
    this.cursor = [0, 1 % CHARACTERS.length];
    this.ready = [false, false];
    this.starting = false;

    this.add.text(width / 2, 50, 'CHOOSE YOUR FIGHTER', { fontSize: '40px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5);
    this.add.line(0, 0, width / 2, 100, width / 2, height - 40, 0x55607a).setOrigin(0);

    this.cards = [[], []];
    for (const p of [0, 1]) {
      const cx = p === 0 ? width / 4 : (width * 3) / 4;
      this.add
        .text(cx, 120, p === 0 ? 'PLAYER 1 (BLUE)' : 'PLAYER 2 (RED)', { fontSize: '24px', color: P_CSS[p], fontStyle: 'bold' })
        .setOrigin(0.5);
      CHARACTERS.forEach((ch, i) => {
        // Lưới 3 cột, hàng cuối canh giữa
        const row = Math.floor(i / COLS);
        const inRow = Math.min(COLS, CHARACTERS.length - row * COLS);
        const x = cx + ((i % COLS) - (inRow - 1) / 2) * 206;
        const y = 255 + row * 232;
        const box = this.add.rectangle(x, y, 194, 220, 0x2c3446).setStrokeStyle(4, 0x55607a).setInteractive();
        const g = this.add.graphics().setPosition(x, y - 14).setScale(0.74);
        this.drawPreview(g, 0, 0, ch, P_COLORS[p]);
        this.add.text(x, y + 66, ch.name, { fontSize: '17px', color: '#ffffff', fontStyle: 'bold', align: 'center', wordWrap: { width: 188 } }).setOrigin(0.5);
        this.add
          .text(x, y + 91, 'Stand: ' + ch.stand, { fontSize: '15px', color: '#' + ch.standColor.toString(16).padStart(6, '0') })
          .setOrigin(0.5);
        box.on('pointerdown', () => {
          if (this.ready[p]) return;
          this.cursor[p] = i;
          this.confirm(p);
        });
        this.cards[p].push(box);
      });
      this.add
        .text(cx, height - 60, p === 0 ? 'A / D switch · F select' : '← / → switch · L select', { fontSize: '16px', color: '#9aa4b8' })
        .setOrigin(0.5);
    }
    this.readyText = [0, 1].map((p) =>
      this.add
        .text(p === 0 ? width / 4 : (width * 3) / 4, 625, '', { fontSize: '26px', color: '#ffd84a', fontStyle: 'bold' })
        .setOrigin(0.5),
    );

    const kb = this.input.keyboard;
    kb.on('keydown-A', () => this.move(0, -1));
    kb.on('keydown-D', () => this.move(0, 1));
    kb.on('keydown-F', () => this.confirm(0));
    kb.on('keydown-LEFT', () => this.move(1, -1));
    kb.on('keydown-RIGHT', () => this.move(1, 1));
    kb.on('keydown-L', () => this.confirm(1));
    this.refresh();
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

  move(p, d) {
    if (this.ready[p]) return;
    const n = CHARACTERS.length;
    this.cursor[p] = (this.cursor[p] + d + n) % n;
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
      this.cards[p].forEach((box, i) => {
        const on = this.cursor[p] === i;
        box.setStrokeStyle(on ? 6 : 4, on ? P_COLORS[p] : 0x55607a);
        box.setFillStyle(on && this.ready[p] ? 0x3a4560 : 0x2c3446);
      });
      this.readyText[p].setText(this.ready[p] ? 'READY!' : '');
    }
  }
}
