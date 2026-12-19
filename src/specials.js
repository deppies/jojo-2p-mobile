// Luật chung cho chiêu: đòn thường, và cách bốc chiêu đặc biệt ngẫu nhiên.
// Chiêu riêng của từng nhân vật nằm trong characters.js.

// Cú đấm chung cho nhân vật chưa có chiêu thường riêng.
// active: còn tính trúng trong bấy lâu; lag: nghỉ sau cú đấm; cooldown: hồi chiêu thường.
export const BASIC = { kind: 'punch', name: 'Punch', damage: 12, knock: 11, lunge: 6, windup: 90, active: 220, lag: 350, cooldown: 1600 };

// Bốc ngẫu nhiên một chiêu trong bộ chiêu, khác chiêu vừa dùng (nếu có thể)
export function pickSpecial(list, current) {
  if (!list.length) return null; // nhân vật chưa có chiêu đặc biệt
  const choices = list.length > 1 ? list.filter((s) => s !== current) : list;
  return choices[Math.floor(Math.random() * choices.length)];
}
