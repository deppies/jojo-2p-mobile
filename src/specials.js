// Luật chung cho chiêu: đòn thường, và cách bốc chiêu đặc biệt ngẫu nhiên.
// Chiêu riêng của từng nhân vật nằm trong characters.js.

export const BASIC = { damage: 10, speed: 22, knock: 9, lunge: 4, active: 220, cooldown: 420 };

// Bốc ngẫu nhiên một chiêu trong bộ chiêu, khác chiêu vừa dùng (nếu có thể)
export function pickSpecial(list, current) {
  if (!list.length) return null; // nhân vật chưa có chiêu đặc biệt
  const choices = list.length > 1 ? list.filter((s) => s !== current) : list;
  return choices[Math.floor(Math.random() * choices.length)];
}
