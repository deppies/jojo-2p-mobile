// Một ô chiêu hai công dụng: bấm rồi thả là chiêu thường của ô đó, giữ nút là chiêu khác (Ora Ora Rush / Judge của Jotaro, Checkmate / Muda Knife của DIO).
// Chiêu nào có thì khai trong khai báo nhân vật: hold: { ms: () => giữ bấy lâu (ms), can: (f) => lúc này giữ được không (bỏ trống: luôn được), open: (f) => bản giữ có hồi riêng và đã hồi xong (Release của Sale), part: (f) => bản giữ hồi riêng đã hồi được bao nhiêu phần, có nó thì ô chiêu trên màn hình cắt chéo làm hai, apart: (f) => bắt đầu tính hồi riêng của bản giữ, có nó thì tung bản giữ không đụng tới hồi của ô (Giorno), bare: true là bản giữ không dùng Stand nên lúc chờ Stand không hiện },
// rồi trong run gọi takeHold(f): true là người chơi đã giữ. Ô 4 của Giorno có cách riêng (moves/giorno.js giornoTick).
// Máy không có nút để giữ (input.hold không có): hỏi ai.hold(me, foe, now) lúc bấm (src/aisense.js).
import { TUNE as RULES } from './rules.js';
import { aiOf } from './aisense.js';

const FRAME = 1000 / 60;
export const HOLD_STATE = ['pressMs', 'pressSlot', 'heldWant']; // pressMs: đã giữ bấy lâu, -1: không giữ; heldWant: lần tung sắp tới là bản giữ

export function newHold(f) {
  f.pressMs = -1;
  f.pressSlot = -1;
  f.heldWant = false;
}

const holdOf = (f) => {
  const h = f.special?.hold;
  return h && h.can?.(f) !== false ? h : null;
};
const soon = (f) => f.specialOpen(f.scene.now + RULES.input.buffer) || !!f.special?.hold?.open?.(f); // sắp hồi xong cũng cho bắt đầu giữ, như nút thường

// Fighter.update gọi trước khi xử lý phím
export function holdTick(f, input, now) {
  if (!input) return input;
  const h = holdOf(f);
  if (!h || (f.isStunned(now) && !f.special.anytime) || // anytime: Release của Sale giữ được cả lúc choáng
     (f.pressMs >= 0 && f.slot !== f.pressSlot)) {
    f.pressMs = -1;
    if (input.special) f.heldWant = false;
    return input;
  }
  if (input.hold === undefined) {
    if (input.special) f.heldWant = input.held ?? !!aiOf(f).hold?.(f, f.opponent, now); // held: máy quay GIF ép bản giữ (tools/quay-chieu.mjs)
    return input;
  }
  if (input.special && soon(f)) begin(f);
  if (f.pressMs < 0) return input;
  f.pressMs += f.scene.game.loop.delta || FRAME;
  const held = f.pressMs >= h.ms();
  if (held || !input.hold) {
    f.pressMs = -1;
    f.heldWant = held;
    f.specialBuf = now + RULES.input.buffer;
    return { ...input, special: false }; // đã nhớ vào specialBuf rồi
  }
  if (!h.bare) f.standUntil = Math.max(f.standUntil, now + 90); // Stand hiện ra chờ
  return { ...input, special: false };
}

function begin(f) {
  f.pressMs = 0;
  f.pressSlot = f.slot;
}

// Bấm nút lúc cả trận đang khựng (Fighter.bufferInput): chưa biết là bấm hay giữ, đợi holdTick
export function holdWait(f, input) {
  if (input.hold === undefined || !holdOf(f)) return false;
  if (soon(f)) begin(f);
  return true;
}

// Máy: ô đang chọn còn hồi, nhưng bản giữ hồi riêng (hold.apart), đã xong, và máy đang muốn đúng bản đó
export const holdReady = (f, foe, now) => {
  const h = f.special?.hold;
  return !!h?.apart && h.open(f) && !!aiOf(f).hold?.(f, foe, now);
};

export function takeHold(f) {
  const v = f.heldWant;
  f.heldWant = false;
  return v;
}
