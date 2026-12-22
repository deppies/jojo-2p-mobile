// Khung để vẽ vũ khí và đồ vật: mỗi món là hàm (m) với m là khung px, x sang phải (hướng mặt), y lên trên.
// Gốc (0, 0) là chỗ tay cầm (vũ khí) hoặc tâm vật. Hình từng món nằm trong stick/<tên nhân vật>.js.

// Khung px tại điểm p, xoay ngược chiều kim đồng hồ a radian
export const px = (p, a = 0, k = 1) => {
  const c = Math.cos(a) * k;
  const s = Math.sin(a) * k;
  return (x, y) => ({ x: p.x + x * c - y * s, y: p.y - x * s - y * c });
};
