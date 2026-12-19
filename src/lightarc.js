import Phaser from 'phaser';

// Phaser chia mọi cung tròn thành 100 đoạn, kể cả chấm bé 3px: mỗi khung hình tốn cả chục nghìn tam giác thừa.
// Ở đây chia theo bán kính (chấm nhỏ ~10 đoạn, vòng to ~40 đoạn): mắt thường không thấy khác mà nhẹ hơn nhiều.
// Hình tròn, vòng tròn, khung bo góc trong Graphics đều đi qua hàm arc này.
const PI2 = Math.PI * 2;

Phaser.GameObjects.Graphics.prototype.arc = function arc(x, y, r, from, to, anticlockwise = false, overshoot = 0) {
  let sweep = to - from;
  if (anticlockwise) {
    if (sweep < -PI2) sweep = -PI2;
    else if (sweep > 0) sweep = -PI2 + (sweep % PI2);
  } else if (sweep > PI2) sweep = PI2;
  else if (sweep < 0) sweep = PI2 + (sweep % PI2);
  const full = Math.min(64, 8 + Math.sqrt(Math.abs(r)) * 3.2); // số đoạn cho cả vòng
  const n = Math.max(2, Math.ceil((full * Math.abs(sweep)) / PI2));
  const end = 1 + overshoot;
  for (let i = 0; i <= n; i++) {
    const a = from + sweep * end * (i / n);
    this.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  return this;
};
