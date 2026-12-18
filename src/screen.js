import Phaser from 'phaser';

// Co giãn lại khi xoay máy hoặc vào/thoát toàn màn hình.
// Phaser 3 có lỗi: lúc xoay, nó co canvas theo cỡ khung CŨ rồi mới ghi nhận cỡ mới, nên không chỉnh lại nữa
// và game bị co nhỏ. Ở đây đọc cỡ mới trước rồi mới co, làm lại lần nữa khi trình duyệt đã xoay xong hẳn.
export function watchScreenSize(game) {
  const fit = () => {
    game.scale.getParentBounds();
    game.scale.refresh();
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
// Trình duyệt không hỗ trợ (ví dụ Safari trên iPhone) thì không hiện nút.
export function addFullscreenButton(scene, x, y) {
  const { scale } = scene;
  if (!scale.fullscreen.available) return;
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
}
