import Phaser from 'phaser';

// Khung game cao cố định 720, rộng thay đổi theo tỉ lệ màn hình: 16:9 thì 1280, điện thoại dài hơn thì rộng thêm.
export const BASE_W = 1280;
export const BASE_H = 720;
export const MAX_W = 2000;

export function gameWidth(w, h) {
  return h > 0 ? Math.round(Phaser.Math.Clamp((BASE_H * w) / h, BASE_W, MAX_W)) : BASE_W;
}

// Lề tránh tai thỏ và góc bo, tính theo đơn vị trong game: { left, right }.
// Tai thỏ nằm giữa cạnh máy, còn nút và thanh máu nằm ở góc, nên chỉ cần chừa nửa phần trình duyệt báo.
export function safePad(scale) {
  const css = getComputedStyle(document.getElementById('safe'));
  const k = scale.width / (scale.displaySize.width || scale.width);
  const bar = Math.max(0, (scale.parentSize.width - scale.displaySize.width) / 2); // dải trống sẵn có hai bên
  const pad = (v) => Math.max(0, (parseFloat(v) || 0) - bar) * k * 0.5;
  return { left: pad(css.paddingLeft), right: pad(css.paddingRight) };
}

// Gọi fn ngay và mỗi lần cỡ màn hình đổi, tới khi scene đóng
export function onLayout(scene, fn) {
  const { scale } = scene;
  fn();
  scale.on('resize', fn);
  scene.events.once('shutdown', () => scale.off('resize', fn));
}

// Các màn menu xếp chỗ trong khung 1280x720, khung này luôn nằm giữa màn hình.
// left / right: những thứ bám mép ngoài, mỗi mục [vật, cách mép].
export function menuLayout(scene, { left = [], right = [] } = {}) {
  onLayout(scene, () => {
    const side = (scene.scale.width - BASE_W) / 2;
    const pad = safePad(scene.scale);
    scene.cameras.main.setScroll(-side, 0);
    for (const [o, d] of left) o.x = -side + pad.left + d;
    for (const [o, d] of right) o.x = BASE_W + side - pad.right - d;
  });
}

// Nền menu phủ kín màn hình, vẽ một lần thành ảnh; cỡ màn đổi thì vẽ lại.
// paint(g, x0, x1): vẽ từ x0 tới x1 trong toạ độ khung 1280.
export function wideBackground(scene, key, paint) {
  const img = scene.add.image(0, 0, '__DEFAULT').setOrigin(0).setDepth(-10);
  onLayout(scene, () => {
    const w = scene.scale.width;
    const side = (w - BASE_W) / 2;
    const full = `${key}-${w}`;
    const { textures } = scene;
    if (!textures.exists(full)) {
      const g = scene.make.graphics({ x: 0, y: 0 }, false);
      paint(g, -side, BASE_W + side);
      textures.addDynamicTexture(full, w, BASE_H).draw(g, side, 0);
      g.destroy();
    }
    const old = img.texture.key;
    img.setTexture(full).setX(-side);
    if (old !== full && old.startsWith(key + '-')) textures.remove(old);
  });
}

// Nền tím chuyển màu với chấm lưới to dần về hai góc, dùng chung cho các màn menu
export function paintPurple(g, x0, x1) {
  g.fillGradientStyle(0x4a1670, 0x1b0c33, 0x1b0c33, 0x6a1d4f, 1);
  g.fillRect(x0, 0, x1 - x0, BASE_H);
  for (let y = 0; y <= BASE_H; y += 22) {
    for (let x = x0 + ((y / 22) % 2 ? 11 : 0); x <= x1; x += 22) {
      const t = Math.max(1 - Math.hypot(x - x0, y) / 700, 1 - Math.hypot(x1 - x, BASE_H - y) / 700, 0);
      if (t > 0.02) {
        g.fillStyle(0xffffff, 0.07);
        g.fillCircle(x, y, 1 + t * 5);
      }
    }
  }
}

// Nền có tia sáng tỏa từ giữa: màn Start và màn chọn map
export function menuBackground(scene) {
  wideBackground(scene, 'menu-bg', (g, x0, x1) => {
    paintPurple(g, x0, x1);
    g.fillStyle(0xffd84a, 0.05);
    const cx = BASE_W / 2;
    const cy = 380;
    const r = 1200;
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const w = 0.04;
      g.fillTriangle(cx, cy, cx + Math.cos(a - w) * r, cy + Math.sin(a - w) * r, cx + Math.cos(a + w) * r, cy + Math.sin(a + w) * r);
    }
  });
}

// Co giãn lại khi xoay máy hoặc vào/thoát toàn màn hình.
// Phaser 3 có lỗi: lúc xoay, nó co canvas theo cỡ khung CŨ rồi mới ghi nhận cỡ mới, nên không chỉnh lại nữa
// và game bị co nhỏ. Ở đây đọc cỡ mới trước rồi mới co, làm lại lần nữa khi trình duyệt đã xoay xong hẳn.
export function watchScreenSize(game) {
  const fit = () => {
    const { scale } = game;
    scale.getParentBounds();
    const w = gameWidth(scale.parentSize.width, scale.parentSize.height);
    if (w !== scale.width) scale.setGameSize(w, BASE_H);
    else scale.refresh();
  };
  const refit = () => {
    requestAnimationFrame(fit);
    setTimeout(fit, 300);
  };
  window.addEventListener('resize', refit);
  window.addEventListener('orientationchange', refit);
  document.addEventListener('fullscreenchange', refit);
}

// Nút bật/tắt toàn màn hình (bốn góc vuông), tâm ở (x, y).
// Trình duyệt không hỗ trợ (ví dụ Safari trên iPhone) thì không hiện nút. Trả về các vật tạo nên nút để xếp chỗ.
export function addFullscreenButton(scene, x, y) {
  const { scale } = scene;
  if (!scale.fullscreen.available) return [];
  const g = scene.add.graphics({ x, y }).setDepth(30);
  const draw = () => {
    const on = scale.isFullscreen;
    g.clear();
    for (const [w, color] of [[10, 0x14081f], [5, 0xffd84a]]) {
      g.lineStyle(w, color, 1);
      for (const sx of [-1, 1]) {
        for (const sy of [-1, 1]) {
          // Chưa bật: góc quay ra ngoài; đang bật: góc quay vào trong
          const c = on ? 5 : 15;
          const e = on ? 15 : 5;
          g.beginPath();
          g.moveTo(sx * e, sy * c);
          g.lineTo(sx * c, sy * c);
          g.lineTo(sx * c, sy * e);
          g.strokePath();
        }
      }
    }
  };
  draw();

  const zone = scene.add.zone(x, y, 72, 64).setDepth(30).setInteractive({ useHandCursor: true });
  // Không để chạm vào nút lọt xuống màn chơi. Trình duyệt chỉ cho bật toàn màn hình lúc nhấc ngón tay.
  zone.on('pointerdown', (ptr, lx, ly, ev) => ev.stopPropagation());
  zone.on('pointerup', () => {
    if (scale.isFullscreen) scale.stopFullscreen();
    else scale.startFullscreen();
  });

  const events = Phaser.Scale.Events;
  const onEnter = () => {
    draw();
    // Android: giữ màn hình ngang khi đang toàn màn hình; máy không hỗ trợ thì bỏ qua
    const o = window.screen.orientation;
    if (o && o.lock) o.lock('landscape').catch(() => {});
  };
  scale.on(events.ENTER_FULLSCREEN, onEnter);
  scale.on(events.LEAVE_FULLSCREEN, draw);
  scene.events.once('shutdown', () => {
    scale.off(events.ENTER_FULLSCREEN, onEnter);
    scale.off(events.LEAVE_FULLSCREEN, draw);
  });
  return [g, zone];
}
