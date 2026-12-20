import Phaser from 'phaser';
import { BASE_W, safePad } from './screen.js';

// Điều khiển cho 2 người.
// Điện thoại: mỗi người 1 joystick (góc dưới phía ngoài) + 1 nút chiêu (góc dưới phía trong).
// Bàn phím: người 1 A/D đi, W nhảy, S đỡ, F chiêu; người 2 mũi tên trái/phải đi, lên nhảy, xuống đỡ, L chiêu.
//
// Joystick: kéo trái/phải để đi (chạy liền một hướng thì tự tăng tốc); giữ lên 0,16 giây để nhảy;
// giữ xuống 0,15 giây để đỡ đòn, gạt xuống rồi thả ngay để tụt khỏi bục. Bàn phím thì nhạy hơn (0,06 giây).
// Nút chiêu: chạm nhanh là chiêu thường; giữ đủ 0,25 giây thì chiêu đặc biệt tự tung ngay (không cần thả).

export const HOLD_UP_MS = 160; // giữ joystick lên bao lâu thì nhảy
export const HOLD_DOWN_MS = 150; // giữ xuống bao lâu thì đỡ; gạt nhanh hơn thế rồi thả là tụt qua bục
export const SPECIAL_HOLD_MS = 250; // giữ nút chiêu bao lâu thì thành chiêu đặc biệt

const KEYS = [
  { left: 'A', right: 'D', up: 'W', down: 'S', action: 'F' },
  { left: 'LEFT', right: 'RIGHT', up: 'UP', down: 'DOWN', action: 'L' },
];

const STICK_R = 80; // bán kính đế joystick
const KNOB_R = 34;
const BTN_R = 62;
const STICK_X = 116; // tâm joystick cách mép ngoài
const BTN_X = 420; // tâm nút chiêu cách mép ngoài (màn rộng hơn 16:9 thì xa thêm)
const COLORS = [0x4aa3ff, 0xff5a5a];

export default class Controls {
  // opts.touchPlayers: những người chơi có joystick trên màn hình (chế độ đấu máy chỉ có người 1)
  constructor(scene, opts = {}) {
    this.scene = scene;
    this.touchPlayers = opts.touchPlayers || [0, 1];
    this.keys = KEYS.map((map) => {
      const o = {};
      for (const [name, code] of Object.entries(map)) {
        o[name] = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes[code]);
      }
      return o;
    });

    this.state = [0, 1].map(() => ({
      upSince: -1,
      upFired: false,
      downSince: -1,
      pressSince: -1,
      chargeFrom: -1, // thanh tích tụ bắt đầu đầy từ lúc này (đang hồi chiêu thì chưa tính)
      fired: false, // lần giữ này đã tung chiêu rồi: thả ra mới bấm lại được
      charge: 0,
    }));

    this.touch = scene.sys.game.device.input.touch;
    this.sticks = [];
    this.buttons = [];
    if (this.touch) this.createTouch();
  }

  createTouch() {
    const y = this.scene.scale.height - 110;
    for (const p of this.touchPlayers) {
      const color = COLORS[p];
      const base = this.scene.add.circle(0, y, STICK_R, color, 0.15).setStrokeStyle(3, color, 0.6).setDepth(10);
      const knob = this.scene.add.circle(0, y, KNOB_R, color, 0.5).setDepth(11);
      this.sticks.push({ p, x: 0, y, base, knob, pointerId: null, vx: 0, vy: 0 });

      const circle = this.scene.add.circle(0, y + 20, BTN_R, color, 0.22).setStrokeStyle(3, color, 0.7).setDepth(10);
      const ring = this.scene.add.graphics().setDepth(11);
      const text = this.scene.add
        .text(0, y + 20, '✊', { fontSize: '40px', color: '#ffffff' })
        .setOrigin(0.5)
        .setAlpha(0.85)
        .setDepth(12);
      this.buttons.push({ p, x: 0, y: y + 20, circle, ring, text, pointerId: null });
    }

    this.layout();
    this.scene.input.on('pointerdown', (ptr) => {
      for (const s of this.sticks) {
        if (s.pointerId === null && Phaser.Math.Distance.Between(ptr.x, ptr.y, s.x, s.y) < STICK_R + 50) {
          s.pointerId = ptr.id;
          return;
        }
      }
      for (const b of this.buttons) {
        if (b.pointerId === null && Phaser.Math.Distance.Between(ptr.x, ptr.y, b.x, b.y) < BTN_R + 32) {
          b.pointerId = ptr.id;
          return;
        }
      }
    });
  }

  // Xếp joystick và nút theo bề rộng màn hình (GameScene gọi lại khi cỡ màn đổi)
  layout() {
    const { width } = this.scene.scale;
    const pad = safePad(this.scene.scale);
    const at = (p, d) => (p === 0 ? pad.left + d : width - pad.right - d);
    for (const s of this.sticks) {
      s.x = at(s.p, STICK_X);
      s.base.x = s.knob.x = s.x;
    }
    for (const b of this.buttons) {
      b.x = at(b.p, BTN_X + (width - BASE_W) * 0.13);
      b.circle.x = b.text.x = b.x;
    }
  }

  // Chơi tiếp sau khi tạm dừng: quên nút đang giữ dở, để không tự ra đòn
  reset() {
    for (const st of this.state) Object.assign(st, { upSince: -1, upFired: false, downSince: -1, pressSince: -1, chargeFrom: -1, fired: false, charge: 0 });
  }

  findPointer(id) {
    if (id === null) return null;
    const ptr = this.scene.input.manager.pointers.find((q) => q.id === id);
    return ptr && ptr.isDown ? ptr : null;
  }

  // Đọc joystick và nút chiêu cảm ứng
  readTouch() {
    const out = [
      { vx: 0, vy: 0, btn: false },
      { vx: 0, vy: 0, btn: false },
    ];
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
      if (len > STICK_R) {
        dx = (dx / len) * STICK_R;
        dy = (dy / len) * STICK_R;
      }
      s.knob.setPosition(s.x + dx, s.y + dy);
      out[s.p].vx = dx / STICK_R;
      out[s.p].vy = dy / STICK_R;
    }
    for (const b of this.buttons) {
      const ptr = this.findPointer(b.pointerId);
      if (!ptr) b.pointerId = null;
      out[b.p].btn = !!ptr;
      b.circle.setFillStyle(b.circle.fillColor, ptr ? 0.5 : 0.22);
    }
    return out;
  }

  // Trả về điều khiển của 2 người: { move, jump, guard, basic, special, charge, aim }
  // aim: hướng đang đẩy joystick (vector dài 1), null nếu không đẩy
  // gates[i]: { ready, canAct } — ready: hết hồi chiêu;
  // canAct: không choáng/bận/đỡ, tung được ngay. Thiếu thì coi như được.
  read(now, gates = []) {
    const touch = this.touch ? this.readTouch() : [{ vx: 0, vy: 0, btn: false }, { vx: 0, vy: 0, btn: false }];
    return [0, 1].map((i) => {
      const k = this.keys[i];
      const t = touch[i];
      const st = this.state[i];

      const left = k.left.isDown || t.vx < -0.35;
      const right = k.right.isDown || t.vx > 0.35;
      const move = (right ? 1 : 0) - (left ? 1 : 0);

      // Hướng đánh: joystick đủ 360 độ, bàn phím 8 hướng
      const ax = (k.right.isDown ? 1 : 0) - (k.left.isDown ? 1 : 0) || t.vx;
      const ay = (k.down.isDown ? 1 : 0) - (k.up.isDown ? 1 : 0) || t.vy;
      const al = Math.hypot(ax, ay);
      const aim = al > 0.35 ? { x: ax / al, y: ay / al } : null;

      // Nhấn nút chiêu trước rồi mới đẩy lên/xuống thì chỉ là ngắm, không nhảy hay đỡ
      const held = k.action.isDown || t.btn;
      const aimOnly = (since) => held && st.pressSince >= 0 && (since < 0 || since >= st.pressSince);

      // Giữ lên đủ lâu thì nhảy (mỗi lần giữ chỉ nhảy một lần)
      const upHeld = k.up.isDown || t.vy < -0.55;
      let jump = false;
      if (upHeld) {
        if (aimOnly(st.upSince)) st.upFired = true;
        if (st.upSince < 0) st.upSince = now;
        if (!st.upFired && now - st.upSince >= (k.up.isDown ? 60 : HOLD_UP_MS)) {
          jump = true;
          st.upFired = true;
        }
      } else {
        st.upSince = -1;
        st.upFired = false;
      }

      // Giữ xuống đủ lâu thì đỡ đòn, thả ra là hết
      const downHeld = k.down.isDown || t.vy > 0.55;
      if (downHeld) {
        if (st.downSince < 0 || aimOnly(st.downSince)) st.downSince = now;
      }
      const guard = downHeld && now - st.downSince >= (k.down.isDown ? 60 : HOLD_DOWN_MS);
      // Gạt xuống rồi thả ngay (chưa kịp thành đỡ): tụt xuống khỏi bục. Bàn phím: chạm nhanh phím xuống.
      const drop = !downHeld && st.downSince >= 0 && now - st.downSince < 200 && !held;
      if (!downHeld) st.downSince = -1;

      // Nút chiêu: thả ra trước 0,25 giây là chiêu thường; giữ đủ 0,25 giây thì chiêu đặc biệt tự tung ngay.
      // Đang hồi chiêu thì giữ không tích tụ; giữ quá 0,25 giây rồi thả cũng không ra chiêu thường.
      // Đầy thanh mà đang choáng/bận/đỡ thì chờ, hết là tung (nếu vẫn giữ). Mỗi lần giữ chỉ tung một lần.
      const gate = gates[i] || {};
      const ready = gate.ready !== false;
      const canAct = gate.canAct !== false;
      let basic = false;
      let special = false;
      if (held) {
        if (st.pressSince < 0) {
          st.pressSince = now;
          st.chargeFrom = now;
          st.fired = false;
        }
        if (st.fired) st.charge = 0;
        else if (!ready) {
          st.chargeFrom = now;
          st.charge = 0;
        } else {
          st.charge = Math.min(1, (now - st.chargeFrom) / SPECIAL_HOLD_MS);
          if (st.charge >= 1 && canAct) {
            special = true;
            st.fired = true;
            st.charge = 0;
          }
        }
      } else if (st.pressSince >= 0) {
        if (!st.fired && now - st.pressSince < SPECIAL_HOLD_MS) basic = true;
        st.pressSince = -1;
        st.fired = false;
        st.charge = 0;
      }

      return { move, jump, guard, drop, basic, special, charge: st.charge, aim };
    });
  }

  // Vòng quanh nút chiêu: đang hồi chiêu thì xanh xám đầy dần, xong rồi mới hiện vòng tích tụ
  // Vòng mảnh bên trong: chiêu thường đang hồi
  drawCharge(p, charge, ready, basic = 1) {
    const b = this.buttons.find((q) => q.p === p);
    if (!b) return;
    b.ring.clear();
    if (basic < 1) {
      b.ring.lineStyle(5, 0xffd84a, 0.75);
      b.ring.beginPath();
      b.ring.arc(b.x, b.y, BTN_R - 8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * basic);
      b.ring.strokePath();
    }
    const cooling = ready < 1;
    const part = cooling ? ready : charge;
    if (part <= 0) return;
    const full = !cooling && charge >= 1;
    b.ring.lineStyle(8, cooling ? 0x7f95b8 : full ? 0xffd84a : 0xffffff, full ? 1 : 0.7);
    b.ring.beginPath();
    b.ring.arc(b.x, b.y, BTN_R + 8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * part);
    b.ring.strokePath();
  }
}
