// Luật chung cho chiêu: đòn thường, và cách nối số TUNE vào chiêu đặc biệt.
// Chiêu riêng của từng nhân vật nằm trong moves/<tên>.js.

// Cú đấm chung cho nhân vật chưa có chiêu thường riêng.
// active: còn tính trúng trong bấy lâu; lag: nghỉ sau cú đấm; cooldown: hồi chiêu thường.
export const BASIC = { kind: 'punch', name: 'Punch', damage: 12, knock: 11, lunge: 6, windup: 90, active: 220, lag: 350, cooldown: 1600 };

// Chiêu đặc biệt lấy lock, duration, range (và cooldown nếu có: hồi riêng của chiêu đó) thẳng từ khối TUNE của nhân vật mỗi lần dùng,
// nên đổi TUNE trong Console (bản dev) là có tác dụng ngay, không cần tải lại trang.
export function tuned(t, def) {
  for (const k of ['lock', 'duration', 'range', 'cooldown']) {
    if (k in t && !(k in def)) Object.defineProperty(def, k, { get: () => t[k], enumerable: true });
  }
  Object.defineProperty(def, 'tune', { value: t }); // trang chỉnh số dựa vào đây để biết nhóm số nào của chiêu nào
  return def;
}
