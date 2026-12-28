import SelectScene, { bold } from './SelectScene.js';
import { BASE_W } from './screen.js';
import { RANDOM, ROSTER } from './characters.js';
import { loadSettings } from './settings.js';
import { play } from './audio/engine.js';
import { LABELS, TEAMS, TEAM_COLORS, TEAM_CSS, loadSetup, pickOrder, tagOf, toMatch } from './teamsetup.js';

const INK = 0x14081f;
const GOLD = 0xffd84a;
const BOX_W = 262;
const BOX_H = 104;
const BOX_Y = 588;
const BOX_GAP = 298;

// Màn chọn nhân vật của TEAM BATTLE: vòng cuộn như VERSUS nhưng chỉ một vòng ở giữa, từng người chọn một theo pickOrder, màu theo phe của người đang chọn.
// Bên dưới là ô của từng người, viền trắng là đang tới lượt. BACK: bỏ lần chọn vừa rồi, chưa ai chọn thì về TeamScene.
export default class TeamPickScene extends SelectScene {
  constructor() {
    super('TeamPickScene');
  }

  init() {
    super.init({ mode: 'team' });
    this.setup = loadSetup(this.registry);
    this.order = pickOrder(this.setup);
    this.picks = []; // chỗ trong ROSTER, theo thứ tự order
  }

  // Ô đang tới lượt (chọn xong hết thì là ô cuối)
  get slot() {
    return this.order[Math.min(this.picks.length, this.order.length - 1)];
  }

  reels() {
    return [BASE_W / 2];
  }

  colorOf() {
    return TEAM_COLORS[this.setup.teams[this.slot]];
  }

  markColor() {
    return GOLD;
  }

  bandText() {
    return LABELS[this.setup.slots[this.slot]];
  }

  helpText() {
    return 'A / D or ← / → roll · F or L select · swipe or tap';
  }

  keySide() {
    return 0;
  }

  create() {
    super.create();
    const row = [...this.order].sort(); // ô xếp đúng thứ tự ở TeamScene
    this.boxes = this.order.map((slot) => {
      const c = this.add.container(BASE_W / 2 + (row.indexOf(slot) - (row.length - 1) / 2) * BOX_GAP, BOX_Y).setDepth(5);
      const team = this.setup.teams[slot];
      const g = this.add.graphics();
      const tag = this.add.text(-BOX_W / 2 + 12, -BOX_H / 2 + 6, tagOf(this.setup, slot), bold(20, '#ffffff', 5));
      const label = this.add.text(BOX_W / 2 - 12, -BOX_H / 2 + 6, TEAMS[team], bold(20, TEAM_CSS[team], 5)).setOrigin(1, 0);
      const name = this.add.text(44, 16, '?', bold(22, '#ffd84a', 5)).setOrigin(0.5).setAlign('center');
      c.add([g, tag, label, name]);
      return { c, g, name, color: TEAM_COLORS[team], img: null };
    });
    this.showTurn();
  }

  // Tới lượt ai: băng tên và vòng cuộn theo họ, viền trắng ô của họ
  showTurn() {
    this.ready[0] = this.picks.length >= this.order.length;
    this.bands[0].setText(this.bandText());
    this.paintBand(this.bandArt[0], this.centers[0], this.colorOf());
    this.boxes.forEach((b, i) => {
      const { g } = b;
      const ch = ROSTER[this.picks[i]];
      const box = (m, color) => (g.fillStyle(color, 1), g.fillRect(-BOX_W / 2 - m, -BOX_H / 2 - m, BOX_W + m * 2, BOX_H + m * 2));
      g.clear();
      const on = i === this.picks.length;
      box(on ? 9 : 7, on ? 0xffffff : INK);
      box(3, b.color);
      box(0, ch ? 0x3a1f55 : 0x1b1026);
      b.img?.destroy();
      b.img = !ch ? null : ch === RANDOM ? this.add.text(-78, 16, '?', bold(60, '#ffd84a', 8)).setOrigin(0.5) : this.previewImage(ch, GOLD).setScale(0.3).setPosition(-78, 20);
      if (b.img) b.c.add(b.img);
      b.name.setText(ch ? ch.name.replace(' ', '\n').toUpperCase() : '?');
    });
    this.refresh();
  }

  refresh() {
    super.refresh();
    for (const t of this.readyText) t.setText('');
  }

  confirm() {
    if (this.starting || this.ready[0]) return;
    const c = this.colorOf();
    this.picks.push(this.cursor[0]);
    play('ui_lock');
    this.cameras.main.flash(140, (c >> 16) & 255, (c >> 8) & 255, c & 255, true);
    this.showTurn();
    if (this.picks.length < this.order.length) return;
    this.starting = true;
    const chars = this.picks.map((i) => ROSTER[i].id);
    this.time.delayedCall(600, () => this.scene.start('StageScene', toMatch(this.setup, chars, loadSettings())));
  }

  goBack() {
    if (this.starting) return;
    play('ui_back');
    if (!this.picks.length) return void this.scene.start('TeamScene');
    this.picks.pop();
    this.showTurn();
  }
}
