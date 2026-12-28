// Máy tự đổi cách đánh theo thông số chiêu (khối TUNE), đọc lúc chạy nên trang chỉnh số đổi là máy đổi ngay.
// Mỗi nhân vật giữ một bảng MỐC: số của chiêu lúc bài đánh được viết và đo. Số hiện tại bằng mốc thì mọi thứ ở đây ra đúng 1 (hay 0),
// máy đánh y như bài viết tay; lệch khỏi mốc thì máy dùng chiêu nhiều hay ít hơn, đứng xa hay gần hơn, đổi thứ tự ưu tiên.
// Nhân vật mới muốn dùng: xem MARK, worth, okuPlan trong moves/okuyasu.js. File này KHÔNG được nhắc chiêu riêng của ai.

const LOW = 0.2; // chiêu yếu tới đâu cũng còn được dùng đôi khi
const HIGH = 4;
const BETTER = 1.25; // phải đáng hơn hẳn mức này mới đổi thứ tự ưu tiên, để chỉnh vài phần trăm thì lối đánh không lật

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Chiêu đáng dùng gấp mấy lần so với mốc: đau hơn thì đáng hơn, lấy đà và thu về lâu hơn thì bớt đáng.
// t: khối số của chiêu; power: tổng sát thương hiện tại (cộng điểm cho hiệu ứng riêng); mark: { power, windup, lag }
export function gain(t, power, mark) {
  const risk = Math.max(1, mark.windup + mark.lag) / Math.max(1, t.windup + t.lag);
  return clamp((power / mark.power) * Math.sqrt(risk), LOW, HIGH);
}

// Trong các chiêu đang dùng được (xếp theo ưu tiên của bài viết tay), lấy chiêu đầu tiên trừ khi chiêu sau đáng hơn hẳn. Mỗi mục có gain
export function pick(list) {
  let best = null;
  for (const c of list) if (c && (!best || c.gain > best.gain * BETTER)) best = c;
  return best;
}

// Tỉ lệ chọn A thay vì B: mốc là p, A đáng gấp ratio lần B
export const lean = (p, ratio) => (p * ratio) / (1 - p + p * ratio);

// Càng đáng thì càng dám đánh lúc họ hở ngắn: part là phần thời gian lấy đà mà họ phải còn hở ở mốc
export const need = (part, worth) => Math.min(Math.max(0.9, part), part / Math.sqrt(worth));

// Bộ đo của một nhân vật. MARK[chiêu]: { power, time, reach, range } lúc viết bài đánh; POWER[chiêu]: tổng sát thương hiện tại;
// TIME[chiêu]: lấy đà cộng thu về (không khai thì windup + lag). reach không có thì lấy length (chiêu lan trên đất)
export function gauge(TUNE, MARK, POWER, TIME = {}) {
  const time = (k) => (TIME[k] ? TIME[k](TUNE[k]) : TUNE[k].windup + TUNE[k].lag);
  // Chiêu đáng dùng gấp mấy lần mốc; chiêu không khai trong MARK (dịch chuyển, chờ thời...) thì luôn là 1
  const worth = (k) => (MARK[k]?.power ? gain({ windup: time(k), lag: 0 }, POWER[k](TUNE[k]), { power: MARK[k].power, windup: MARK[k].time, lag: 0 }) : 1);
  const longer = (k) => (TUNE[k].reach ?? TUNE[k].length) - MARK[k].reach; // với xa hơn mốc bấy nhiêu
  // Vào gần bấy nhiêu thì tung: đi theo reach, trừ khi range đã được chỉnh tay
  const closeIn = (k) => (TUNE[k].range === MARK[k].range ? Math.max(60, TUNE[k].range + longer(k)) : TUNE[k].range);
  return { worth, longer, closeIn };
}

// Chọn chiêu theo bài viết tay, rồi xem có chiêu nào giờ đáng hơn hẳn mà cũng dùng được lúc này không.
// plan(can): bài viết tay, chỉ đưa ra chiêu ở ô can(ô) cho phép; mỗi lựa chọn có key (khối số của chiêu), must: đòn nối, tự cứu... thì khỏi so.
// slots: mỗi ô có những chiêu nào; jab: { ready, key }: đấm thường đang sẵn và vừa tầm
export function weigh(plan, { worth, slots, jab }) {
  const of = (c) => (c.key ? worth(c.key) : 1);
  const first = plan(() => true);
  if (!first) return null;
  let best = first;
  if (!first.must) {
    const bar = of(first) * BETTER;
    const can = slots.map((keys) => keys.some((k) => worth(k) > bar));
    if (can.some(Boolean)) {
      const other = plan((i) => !!can[i]);
      if (other && of(other) > bar) best = other;
    }
    if (jab?.ready && worth(jab.key) > of(best) * BETTER) return null; // đấm thường giờ đáng hơn hẳn: để đấm trước
  }
  return { ...best, odds: best.odds * of(best) };
}
