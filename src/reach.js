// Chỉ để XEM tầm đánh trên trang chỉnh số (design/chinh-so.html, nút "Tầm đánh"): mỗi chỗ đo trúng/trượt báo hình đo ra đây.
// Trong game thật scene.reachOn không bật nên hàm này không làm gì, không ảnh hưởng trận đấu.
// Hình: { c: [x, y, r] } vòng tròn, { box: [x0, y0, x1, y1] }, { poly: [{x, y}, ...] }, { body } khối vật lý.
// k: 'hit' đòn đang có hiệu lực (đỏ), 'range' tầm chờ hay tầm khoá (cam), 'trap' bẫy (hồng).
export function showReach(scene, shape) {
  if (!scene.reachOn) return;
  (scene.reachShapes ||= []).push(shape);
}
