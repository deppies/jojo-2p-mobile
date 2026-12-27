// Chỉ để XEM tầm đánh trên trang chỉnh số (design/chinh-so.html, nút "Tầm đánh"): mỗi chỗ đo trúng/trượt báo hình đo ra đây.
// Trong game thật scene.reachOn không bật nên hàm này không làm gì, không ảnh hưởng trận đấu.
// Hình: { seg: [x0, y0, x1, y1, r] } ống tròn dọc cánh tay, chân, đường bay; { c: [x, y, r] } vòng tròn, { box: [x0, y0, x1, y1] }, { poly: [{x, y}, ...] }, { body } khối vật lý.
// k: 'hit' đòn đang có hiệu lực (đỏ), 'range' tầm chờ hay tầm khoá (cam), 'trap' bẫy (hồng).
export function showReach(scene, shape) {
  if (!scene.reachOn) return;
  (scene.reachShapes ||= []).push(shape);
}

// Đòn tay chân: một ống tròn từ a tới b, bán kính r, đặt đúng chỗ cánh tay, cẳng chân, vệt quẹt đang được vẽ. Báo hình rồi xét chạm đối thủ o:
// { touched: điểm trên Stand của họ bị chạm (hoặc null), body: chạm đầu, thân, chân của họ }. Hai bên đều đo theo hình thật, không nới quanh người đánh (người dùng chốt 2026-12-27)
export function strike(scene, o, a, b, r, now, k = 'hit') {
  showReach(scene, { seg: [a.x, a.y, b.x, b.y, r], k });
  const touched = o.standTouch(b.x, b.y, r, now, a.x, a.y);
  return { touched, body: o.bodyTouch(b.x, b.y, r, a.x, a.y) };
}
