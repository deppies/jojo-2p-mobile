import Phaser from 'phaser';
import { CHARACTERS } from './characters.js';

const P_COLORS = [0x4aa3ff, 0xff5a5a];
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

    this.add.text(width / 2, 50, 'CHỌN NHÂN VẬT', { fontSize: '40px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5);
    this.add.line(0, 0, width / 2, 100, width / 2, height - 40, 0x55607a).setOrigin(0);

    this.cards = [[], []];
    for (const p of [0, 1]) {
      const cx = p === 0 ? width / 4 : (width * 3) / 4;
      this.add
        .text(cx, 120, p === 0 ? 'NGƯỜI 1 (XANH)' : 'NGƯỜI 2 (ĐỎ)', { fontSize: '24px', color: P_CSS[p], fontStyle: 'bold' })
        .setOrigin(0.5);
      CHARACTERS.forEach((ch, i) => {
        const x = cx + (i - (CHARACTERS.length - 1) / 2) * 250;
        const y = 380;
        const box = this.add.rectangle(x, y, 220, 340, 0x2c3446).setStrokeStyle(4, 0x55607a).setInteractive();
        const g = this.add.graphics();
        this.drawPreview(g, x, y - 40, ch, P_COLORS[p]);
        this.add.text(x, y + 95, ch.name, { fontSize: '20px', color: '#ffffff', fontStyle: 'bold', align: 'center', wordWrap: { width: 200 } }).setOrigin(0.5);
        this.add
          .text(x, y + 135, 'Stand: ' + ch.stand, { fontSize: '16px', color: '#' + ch.standColor.toString(16).padStart(6, '0') })
          .setOrigin(0.5);
        box.on('pointerdown', () => {
          if (this.ready[p]) return;
          this.cursor[p] = i;
          this.confirm(p);
        });
        this.cards[p].push(box);
      });
      this.add
        .text(cx, height - 60, p === 0 ? 'A / D đổi · F chọn' : '← / → đổi · L chọn', { fontSize: '16px', color: '#9aa4b8' })
        .setOrigin(0.5);
    }
    this.readyText = [0, 1].map((p) =>
      this.add
        .text(p === 0 ? width / 4 : (width * 3) / 4, 600, '', { fontSize: '26px', color: '#ffd84a', fontStyle: 'bold' })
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

  // Hình người que nhỏ để xem trước
  drawPreview(g, x, y, ch, color) {
    g.lineStyle(ch.look === 'cap' ? 9 : 7, color, 1);
    g.lineBetween(x, y - 30, x, y + 30);
    g.lineBetween(x, y - 22, x - 26, y + 6);
    g.lineBetween(x, y - 22, x + 26, y + 6);
    g.lineBetween(x, y + 30, x - 18, y + 75);
    g.lineBetween(x, y + 30, x + 18, y + 75);
    g.fillStyle(color, 1);
    g.fillCircle(x, y - 48, 16);
    if (ch.look === 'cap') {
      g.fillStyle(0x2a3550, 1);
      g.fillRect(x - 15, y - 72, 30, 11);
      g.fillRect(x + 4, y - 63, 20, 5);
      g.fillStyle(0xffd84a, 1);
      g.fillRect(x - 3, y - 69, 6, 5);
    } else {
      g.lineStyle(4, color, 1);
      for (let i = 0; i < 3; i++) {
        const a = -Math.PI / 2 - (0.5 + i * 0.35);
        g.lineBetween(x, y - 54, x + Math.cos(a) * 26, y - 54 + Math.sin(a) * 26);
      }
    }
    // Stand mờ phía sau
    g.fillStyle(ch.standColor, 0.25);
    g.fillCircle(x - 40, y - 60, 20);
    g.lineStyle(8, ch.standColor, 0.25);
    g.lineBetween(x - 40, y - 40, x - 40, y + 20);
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
      this.readyText[p].setText(this.ready[p] ? 'SẴN SÀNG!' : '');
    }
  }
}
