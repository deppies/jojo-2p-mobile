// Ai là đối thủ của ai trong một trận 2 tới 4 người.
//   f.side: phe (0 tới 3, VERSUS: 0 trái, 1 phải). f.seat: số thứ tự người trong trận, không bao giờ đổi, dùng để nhớ "người này" trong trạng thái chép được (tường đang nhốt ai, hồn của ai...).
//   f.opponent: đối thủ mà f đang nhằm tới LÚC NÀY. Trận 2 người thì luôn là người kia; đông hơn thì GameScene chọn lại mỗi khung (pickFoe).
//   Lúc đang ra đòn thì f.opponent có thể là ĐỒNG ĐỘI (đứng trên đường đánh thì trúng họ). f.foe thì luôn là người phe kia: máy đọc cái này.
// Vì vậy: chiêu đánh một người thì dùng f.opponent. Bẫy, xe, nổ, rễ... trúng ai cũng được thì xét cả targets(f), others(f).
// Đòn trúng đồng đội: đủ mọi tác dụng, chỉ không mất máu (GameScene.applyHit lo, softHit). Đòn map dội lại hay chuyển sang, và đòn bị ếch, rễ dội lại, thì mất máu như thường.
// "Ai đang nhốt tôi, tôi đang cầm đĩa của ai" thì nhớ bằng seat rồi tìm bằng who(), KHÔNG suy từ f.opponent.
// Chỉ import số (rules.js): file nào cũng dùng được mà không sợ vòng tròn.
import { TUNE as R } from './rules.js';

const NEAR = 80; // máy, người đang nhằm một đối thủ: người khác phải gần hơn bấy nhiêu px mới đổi sang

// Bản đọc của máy (aisense.atDecoy) là vật khác nhưng cùng seat, nên luôn so seat chứ không so ===
const all = (f) => f.scene?.fighters || [f, f.opponent].filter(Boolean);
export const others = (f) => all(f).filter((q) => q.seat !== f.seat);
export const foes = (f) => all(f).filter((q) => q.side !== f.side);
export const isFoe = (a, b) => a.side !== b.side;
export const isMate = (a, b) => a.side === b.side && a.seat !== b.seat; // đồng đội, không tính chính mình
// Đòn này không làm mất máu: của đồng đội, không phải do map (map: vật map dội lại, dao mưa), không phải bị ếch, rễ của Giorno dội lại. soft: chỗ gọi tự nói là không mất máu
// counter: seat của người bị ếch, rễ dội đòn lại: mất máu như đối thủ, kể cả khi là đồng đội. Các phản đòn khác (True Man's World, Melting Illusion, Zero Gravity) vẫn kích hoạt nhưng đồng đội không mất máu (người dùng chốt 2026-12-28)
export const softHit = (by, o, atk) => !!atk.soft || (isMate(by, o) && !atk.map && atk.counter !== o.seat);
export const who = (scene, seat) => scene.fighters.find((q) => q.seat === seat) || null;

// Đòn của f trúng được những ai: mọi người khác còn sống, kể cả đồng đội (phe kia chết hết rồi thì trả về họ, để cảnh sau trận chạy như thường)
const enemies = (f) => {
  const live = foes(f).filter((q) => q.hp > 0);
  return live.length ? live : foes(f);
};
export function targets(f) {
  const live = others(f).filter((q) => q.hp > 0);
  return live.some((q) => isFoe(f, q)) ? live : foes(f);
}
export const canHit = (by, o) => targets(by).some((q) => q.seat === o.seat);

// o trúng đòn, vật nổ của by: tính là đòn của ai. Tự làm đau mình hay người cùng phe thì tính cho đối thủ đang nhằm
export const hitBy = (o, by) => (by && isFoe(by, o) ? by : o.foe || enemies(o)[0]);

// Người còn sống ở gần x nhất trong danh sách
export const nearest = (list, x) => list.reduce((a, b) => (!a || Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a), null);
// Giữa những người còn sống (map đặt đồ, nhân vật truyện vào chỗ dễ thấy)
export function midX(scene) {
  const live = scene.fighters.filter((f) => f.hp > 0);
  const xs = (live.length ? live : scene.fighters).map((f) => f.x);
  return (Math.min(...xs) + Math.max(...xs)) / 2;
}

const gapTo = (a, b) => Math.hypot(a.x - b.x, a.torso.position.y - b.torso.position.y);

// Đang dính với một người (túm, giữ cổ, đâm xuyên, giẫm, đấm nhau CLASH, Donut, bắn trả): không được đổi mục tiêu
const TIED = ['hold', 'pull', 'chop', 'rip', 'out', 'chase', 'go', 'stomp', 'kick'];
function tied(f, now) {
  if (f.gripTarget || f.gunMode === 'answer') return true;
  const a = f.attack;
  return !!a && now < Math.max(a.end || 0, a.until || 0) && !!(a.caught || a.donut || a.meet || a.versus || TIED.includes(a.phase));
}

// Đang ra đòn: người nằm gần đường đánh nhất, tính từ người đánh (hay Stand đang lái đi xa)
function onLine(f, list) {
  const u = f.attack.aim || { x: f.face, y: 0 };
  const from = f.puc?.out && !f.puc.out.home ? f.puc.out : f.torso.position;
  const l = Math.hypot(u.x, u.y) || 1;
  const score = (o) => {
    const [dx, dy] = [o.x - from.x, o.torso.position.y - from.y];
    const along = (dx * u.x + dy * u.y) / l;
    const off = Math.abs(dx * u.y - dy * u.x) / l;
    return (along < -30 ? 4000 : 0) + Math.abs(along) + off * 3 + (isFoe(f, o) ? 0 : R.team.aside);
  };
  return list.reduce((a, b) => (score(b) < score(a) ? b : a));
}

// Đối thủ f đang để ý: người gần nhất, đang dính với ai thì là người đó. Luôn là người phe kia
export function pickFoe(f, now) {
  const list = enemies(f);
  if (list.length < 2) return list[0];
  const old = f.foe;
  if (f.prey && isFoe(f.prey, f) && tied(f, now)) return f.prey;
  const best = list.reduce((p, q) => (gapTo(f, q) < gapTo(f, p) ? q : p));
  return list.includes(old) && gapTo(f, old) < gapTo(f, best) + NEAR ? old : best;
}

// Người mà đòn của f nhằm vào ở khung này (gọi sau pickFoe): đang ra đòn thì ai chắn trên đường đánh trước, kể cả đồng đội; không ra đòn thì là f.foe
export function pickPrey(f, now) {
  const list = targets(f);
  if (list.length < 2) return list[0];
  if (f.gripTarget) return f.gripTarget;
  if (f.prey && tied(f, now)) return f.prey;
  const a = f.attack;
  return a && now < Math.max(a.end || 0, a.until || 0) ? onLine(f, list) : f.foe;
}
