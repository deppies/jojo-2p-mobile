import Phaser from 'phaser';
import { BASE_W, safePad } from './screen.js';
import { loadSettings } from './settings.js';
import { TUNE as R } from './rules.js'; // giữ joystick bao lâu: R.input

// Điều khiển cho 2 người.
// Điện thoại: mỗi người 1 joystick (góc dưới phía ngoài), 1 nút chiêu (góc dưới phía trong), 1 nút đổi chiêu (trên joystick).
// Chỗ và cỡ của chúng người chơi đổi được (LayoutScene, lưu ở settings.layout).
// Bàn phím mặc định: người 1 W/A/S/D là joystick, F chiêu, R đổi chiêu; người 2 bốn mũi tên là joystick, L chiêu, O đổi chiêu. Đổi được (KeysScene, settings.keys).
//
// Joystick: kéo trái/phải để đi (chạy liền một hướng thì tự tăng tốc); giữ lên 0,16 giây để nhảy (bàn phím 0,06 giây);
// gạt xuống rồi thả ngay để tụt khỏi bục. Không có đỡ đòn.
// Thả joystick (bàn phím: nhả hết phím hướng): đánh thường về hướng vừa kéo (trừ lúc vừa gạt xuống để tụt).
// Nút chiêu: bấm là tung chiêu đang chọn, theo hướng đang đẩy joystick (không đẩy thì ra thẳng theo hướng mặt, không tự nhắm).
// Nút đổi chiêu: bấm là đổi sang chiêu kế tiếp (1 → 2 → 3 → ... → 1).

const STICK_R = 112; // bán kính đế joystick
const KNOB_R = 46;
const BTN_R = 64; // nút chiêu
const CYC_R = 36; // nút đổi chiêu
export const RADIUS = { stick: STICK_R, skill: BTN_R, swap: CYC_R }; // cỡ gốc (k = 1)
export const KNOB = KNOB_R / STICK_R;
const GRAB = { stick: 50, skill: 32, swap: 22 }; // chạm lệch ra ngoài mép bấy nhiêu vẫn tính
export const COLORS = [0x4aa3ff, 0xff5a5a];
const DEAD = 0.35; // đẩy joystick quá mức này mới tính là có hướng

// Màn rộng hơn 16:9 thì nút chiêu lùi vào trong thêm một chút
export const wideShift = (name, scale) => (name === 'skill' ? (scale.width - BASE_W) * 0.13 : 0);

// Chỗ của joystick hay nút trên màn hình: { x, y, r }. o: một mục trong settings.layout ({ x, y, k }). Luôn nằm trọn trong màn
export function placeTouch(name, p, o, scale) {
  const pad = safePad(scale);
  const { width, height } = scale;
  const r = RADIUS[name] * o.k;
  const d = o.x + wideShift(name, scale);
  const x = p === 0 ? pad.left + d : width - pad.right - d;
  return { x: Phaser.Math.Clamp(x, r, width - r), y: Phaser.Math.Clamp(height - o.y, r, height - r), r };
}

export default class Controls {
  // opts.touchPlayers: những người chơi có joystick trên màn hình (chế độ đấu máy chỉ có người 1)
  constructor(scene, opts = {}) {
    this.scene = scene;
    this.touchPlayers = opts.touchPlayers || [0, 1];
    this.colors = opts.colors || COLORS; // TEAM BATTLE: theo màu phe của từng người
    const { keys, layout } = loadSettings();
    this.places = this.touchPlayers.length > 1 ? layout.duo : [layout.solo[0], layout.solo[0]]; // một người chơi với máy: bố cục riêng
    this.keys = keys.map((map) => {
      const o = {};
      for (const [name, code] of Object.entries(map)) {
        o[name] = scene.input.keyboard.addKey(code);
      }
      return o;
    });

    this.state = [0, 1].map(() => this.fresh());

    this.touch = scene.sys.game.device.input.touch;
    this.sticks = [];
    this.buttons = [];
    this.cyclers = [];
    if (this.touch) this.createTouch();
  }

  fresh() {
    return {
      upSince: -1,
      upFired: false,
      downSince: -1,
      last: null, // hướng joystick ở khung trước (để biết thả ra về hướng nào)
      keepAim: null, // vừa thả joystick ra đòn: giữ hướng đó một lúc cho đòn đang ra
      keepUntil: 0,
      kAction: false,
      kCycle: false,
    };
  }

  createTouch() {
    const add = this.scene.add;
    for (const p of this.touchPlayers) {
      const color = this.colors[p];
      const base = add.circle(0, 0, STICK_R, color, 0.15).setStrokeStyle(3, color, 0.6).setDepth(10);
      const ring = this.scene.add.graphics().setDepth(11);
      const knob = add.circle(0, 0, KNOB_R, color, 0.5).setDepth(11);
      this.sticks.push({ name: 'stick', p, x: 0, y: 0, r: STICK_R, base, ring, knob, pointerId: null });

      const circle = add.circle(0, 0, BTN_R, color, 0.22).setStrokeStyle(3, color, 0.7).setDepth(10);
      const bring = add.graphics().setDepth(11);
      const text = add.text(0, 0, '✊', { fontSize: '44px', color: '#ffffff' }).setOrigin(0.5).setAlpha(0.9).setDepth(12);
      this.buttons.push({ name: 'skill', p, x: 0, y: 0, r: BTN_R, circle, ring: bring, text, pointerId: null });

      const cc = add.circle(0, 0, CYC_R, color, 0.22).setStrokeStyle(3, color, 0.7).setDepth(10);
      const ct = add.text(0, 0, '⇄', { fontSize: '34px', color: '#ffffff' }).setOrigin(0.5).setAlpha(0.9).setDepth(12);
      this.cyclers.push({ name: 'swap', p, x: 0, y: 0, r: CYC_R, circle: cc, text: ct, pointerId: null });
    }

    this.layout();
    this.scene.input.on('pointerdown', (ptr) => {
      // Chạm trúng cái nào gần mép nhất thì tính cái đó (người chơi có thể xếp các nút sát nhau)
      let best = null;
      let gap = Infinity;
      for (const o of [...this.cyclers, ...this.buttons, ...this.sticks]) {
        const d = Phaser.Math.Distance.Between(ptr.x, ptr.y, o.x, o.y) - o.r;
        if (o.pointerId !== null || d >= GRAB[o.name] || d >= gap) continue;
        best = o;
        gap = d;
      }
      if (!best) return;
      best.pointerId = ptr.id;
      if (best.name !== 'stick') best.tapped = true; // nhớ cú chạm ngay lúc chạm, để chạm thật nhanh (lọt giữa hai khung hình) vẫn tính
    });
  }

  // Xếp joystick và nút theo bố cục người chơi đã chỉnh (GameScene gọi lại khi cỡ màn đổi)
  layout() {
    for (const o of [...this.sticks, ...this.buttons, ...this.cyclers]) {
      const { k } = this.places[o.p][o.name];
      Object.assign(o, placeTouch(o.name, o.p, this.places[o.p][o.name], this.scene.scale));
      const disc = o.base || o.circle;
      disc.setRadius(o.r).setPosition(o.x, o.y);
      if (o.knob) o.knob.setRadius(KNOB_R * k).setPosition(o.x, o.y);
      if (o.text) o.text.setScale(k).setPosition(o.x, o.y);
    }
  }

  // Chơi tiếp sau khi tạm dừng: quên nút đang giữ dở, để không tự ra đòn
  reset() {
    this.state = [0, 1].map(() => this.fresh());
    for (const o of [...this.buttons, ...this.cyclers]) o.tapped = false;
  }

  findPointer(id) {
    if (id === null) return null;
    const ptr = this.scene.input.manager.pointers.find((q) => q.id === id);
    return ptr && ptr.isDown ? ptr : null;
  }

  // Đọc joystick và các nút cảm ứng
  readTouch() {
    const out = [0, 1].map(() => ({ vx: 0, vy: 0, held: false, btn: false, hold: false, cyc: false, cycHeld: false }));
    for (const s of this.sticks) {
      const ptr = this.findPointer(s.pointerId);
      if (!ptr) {
        s.pointerId = null;
        s.knob.setPosition(s.x, s.y);
        continue;
      }
      let dx = ptr.x - s.x;
      let dy = ptr.y - s.y;
      const len = Math.hypot(dx, dy);
      if (len > s.r) {
        dx = (dx / len) * s.r;
        dy = (dy / len) * s.r;
      }
      s.knob.setPosition(s.x + dx, s.y + dy);
      out[s.p].vx = dx / s.r;
      out[s.p].vy = dy / s.r;
      out[s.p].held = true;
    }
    for (const b of this.buttons) {
      const ptr = this.findPointer(b.pointerId);
      if (!ptr) b.pointerId = null;
      out[b.p].btn = !!b.tapped;
      out[b.p].hold = !!ptr;
      b.tapped = false;
      b.circle.setFillStyle(b.circle.fillColor, ptr ? 0.5 : 0.22);
    }
    for (const c of this.cyclers) {
      const ptr = this.findPointer(c.pointerId);
      if (!ptr) c.pointerId = null;
      out[c.p].cyc = !!c.tapped;
      out[c.p].cycHeld = !!ptr;
      c.tapped = false;
      c.circle.setFillStyle(c.circle.fillColor, ptr ? 0.5 : 0.22);
    }
    return out;
  }

  // Trả về điều khiển của 2 người: { move, jump, drop, basic, special, cycle, aim, dragging }
  // up: đang giữ lên (nút nhảy).
  // basic/special/cycle chỉ đúng ở khung vừa kích hoạt. hold: nút chiêu còn đang được giữ (máy không có trường này).
  // aim: hướng đánh (vector dài 1), null thì ra thẳng theo hướng mặt. dragging: đang kéo joystick có hướng (để vẽ mũi tên).
  read(now) {
    const none = { vx: 0, vy: 0, held: false, btn: false, hold: false, cyc: false, cycHeld: false };
    const touch = this.touch ? this.readTouch() : [none, none];
    return [0, 1].map((i) => {
      const k = this.keys[i];
      const t = touch[i];
      const st = this.state[i];

      const left = k.left.isDown || t.vx < -DEAD;
      const right = k.right.isDown || t.vx > DEAD;
      const move = (right ? 1 : 0) - (left ? 1 : 0);

      // Hướng đang đẩy: joystick đủ 360 độ, bàn phím 8 hướng
      const ax = (k.right.isDown ? 1 : 0) - (k.left.isDown ? 1 : 0) || t.vx;
      const ay = (k.down.isDown ? 1 : 0) - (k.up.isDown ? 1 : 0) || t.vy;
      const al = Math.hypot(ax, ay);
      const pushed = al > DEAD ? { x: ax / al, y: ay / al } : null;

      // Giữ lên đủ lâu thì nhảy (mỗi lần giữ chỉ nhảy một lần)
      const upHeld = k.up.isDown || t.vy < -0.55;
      let jump = false;
      if (upHeld) {
        if (st.upSince < 0) st.upSince = now;
        if (!st.upFired && now - st.upSince >= (k.up.isDown ? 60 : R.input.holdUp)) {
          jump = true;
          st.upFired = true;
        }
      } else {
        st.upSince = -1;
        st.upFired = false;
      }

      // Gạt xuống rồi thả ngay: tụt xuống khỏi bục (không ra đòn). Bàn phím: chạm nhanh phím xuống.
      const downHeld = k.down.isDown || t.vy > 0.55;
      if (downHeld && st.downSince < 0) st.downSince = now;
      const drop = !downHeld && st.downSince >= 0 && now - st.downSince < 200;
      const duck = downHeld && now - st.downSince > 90; // giữ xuống: cúi (Fighter chỉ cho cúi khi đứng trên đất)
      if (!downHeld) st.downSince = -1;

      // Thả joystick (bàn phím: nhả hết phím hướng): đánh thường về hướng vừa kéo
      const keyHeld = k.left.isDown || k.right.isDown || k.up.isDown || k.down.isDown;
      const held = t.held || keyHeld;
      const stick = held && al > DEAD ? pushed : null;
      let basic = false;
      let aim = pushed;
      if (!held && st.last && !drop) {
        basic = true;
        st.keepAim = st.last;
        st.keepUntil = now + R.input.aimKeep;
      }
      st.last = stick; // kéo về giữa rồi thả: huỷ, không đánh
      if (pushed) st.keepUntil = 0;
      else if (now < st.keepUntil) aim = st.keepAim;

      const edge = (key, v) => {
        const was = st[key];
        st[key] = v;
        return v && !was;
      };
      const special = edge('kAction', k.action.isDown) || t.btn;
      const cycle = edge('kCycle', k.cycle.isDown) || t.cyc;

      return { move, jump, up: upHeld, drop, duck, basic, special: !!special, hold: k.action.isDown || t.hold, cycle: !!cycle, cycleHold: k.cycle.isDown || t.cycHeld, aim, dragging: !!stick };
    });
  }

  // Nút chiêu: vòng hồi chiêu của chiêu đang chọn. Joystick: vòng vàng mảnh là đánh thường đang hồi.
  // ready: chiêu đang chọn hồi được bao nhiêu phần (1 = dùng được), basic: đánh thường hồi bao nhiêu phần
  drawState(p, ready, basic = 1) {
    const b = this.buttons.find((q) => q.p === p);
    if (b) {
      b.text.setAlpha(ready >= 1 ? 0.95 : 0.45);
      b.ring.clear();
      if (ready < 1) {
        b.ring.lineStyle(8, 0x7f95b8, 0.8);
        b.ring.beginPath();
        b.ring.arc(b.x, b.y, b.r + 8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ready);
        b.ring.strokePath();
      }
    }
    const s = this.sticks.find((q) => q.p === p);
    if (s) {
      s.ring.clear();
      if (basic < 1) {
        s.ring.lineStyle(6, 0xffd84a, 0.75);
        s.ring.beginPath();
        s.ring.arc(s.x, s.y, s.r + 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * basic);
        s.ring.strokePath();
      }
    }
  }

  // Ẩn nút đổi chiêu khi nhân vật chỉ có một chiêu
  showCycle(p, on) {
    const c = this.cyclers.find((q) => q.p === p);
    if (c) c.circle.setVisible(on), c.text.setVisible(on);
  }
}
