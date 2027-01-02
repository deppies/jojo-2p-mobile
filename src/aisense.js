// Mắt của máy (ComAI.js và phần máy trong moves/*.js): đối thủ đang hở hay đang nguy hiểm.
// Chỉ dùng thứ người chơi cũng thấy được trên màn hình (dáng, chiêu đang ra, ô chiêu đang hồi).
//
// File này, ComAI.js và comsharp.js KHÔNG được nhắc tên nhân vật hay chiêu riêng nào. Cái gì riêng thì nhân vật tự khai trong khối `ai` ở cuối src/moves/<tên>.js,
// nên thêm nhân vật mới không phải sửa máy của người cũ. Mục nào cũng bỏ được (bỏ hết thì máy vẫn đánh được, chỉ không khôn).
// me là máy đang nghĩ, foe là đối thủ của nó, f là chính nhân vật khai khối này.
//
// A. Máy cầm nhân vật này thì đánh thế nào:
//   plan(me, foe, gap, now, scene, com)  chọn chiêu: { slot, odds: tỉ lệ tung mỗi khung hình, now: tung ngay không chờ vào tầm, close: chỉ tung khi sát, slow: chiêu đứng yên lâu, duel: đứng lại nhận đòn, range: vào gần bấy nhiêu thì tung (không khai thì lấy range của chiêu) } hay null
//                                        muốn máy tự đổi cách đánh theo TUNE: src/aitune.js
//   basicAt(me)                          vào gần bấy nhiêu thì đánh thường (không khai thì theo loại đánh thường)
//   temper(me, foe)                      tính cách, mọi mức dưới EXPERT: { wait, think, dodge, cast, space, punish...: nhân số của mức khó với bấy nhiêu }; đổi được theo thế trận. EXPERT dùng `habits` ở khai báo nhân vật
//   steer(me, foe, now, out, scene)      đang làm việc phải tự lái (ngắm súng, lái xe, chọn hướng): sửa out rồi trả về true
//   rescue(me, now, scene)               đang rơi vực, có chiêu tự cứu: { slot, aim } hay null
//   trap(me, foe, now)                   đang có bẫy, tường: đứng đâu, bấm gì (ComAI.playTrap làm theo) hay null
//   advice(me, foe, now, scene)          { basic, aim } đánh thường ngay; { move, stay } đứng chỗ nào; {} hay null: như thường
//   stand(me, foe, now)                  { move, jump } chỗ nên đứng, hay null
//   move(dist, toward, me, scene)        đi lại riêng (tay súng giữ khoảng cách): -1, 0, 1
//   stop(me, foe, now, out, scene)       mình đang dừng thời gian: sửa out, trả về ô chiêu muốn chọn hay -1
//   aim(me, foe, now, out)               máy EXPERT: ngắm đón đầu cho chiêu đang ra, hay undefined
//   mayBasic(me, now)                    máy EXPERT: false là khoan đánh thường
//   channeling(me, now)                  đang giữ một chiêu kéo dài phải xoay theo đối thủ (đấm liên hoàn thì khỏi khai)
//   hold(me, foe, now)                   ô đang chọn có bản giữ nút (src/holdkey.js): true là lần bấm này tung bản giữ
//   shaky(me)                            out.aim do steer đưa ra có lệch theo mức khó không
//   pushing(me)                          đang đấm liên hoàn mà muốn bước ép tới
//   dodge                                tỉ lệ lùi né đòn thường (mặc định 0.42); noDuck: true là không cúi né đạn
//   basicBox: [cao, thấp], basicClose    máy EXPERT: đánh thường với tới đối thủ cao hơn, thấp hơn mình bao nhiêu; dính sát người vẫn trúng
//   waits: true                          gặp vật dội đòn (mirror) thì đứng chờ nó đi, không vòng qua
//   help(me, foe, now, scene)            TEAM BATTLE: đi chữa đồng đội: { to, near: vào gần bấy nhiêu, slot (không có: đánh thường), odds, ready } hay null (src/aimate.js)
//   nursing(me, mate, now)               đang chữa cho mate: máy cầm mate đứng yên; healing(me): lần bấm này là để chữa, khỏi ngại đồng đội chắn đường
// B. Máy cầm NGƯỜI KHÁC phải dè chừng nhân vật này ra sao:
//   decoy(f)                             đang thả một thân khác ra đánh từ xa: { x, y tâm thân, vx, vy, face, lay, floor, land }, hay null. Máy đối thủ gần thân nào hơn thì đánh thân đó
//   danger(f, now)                       chiêu nguy hiểm đang ra: xem dangerOf, hay null
//   attack(atk)                          đòn đang ra thuộc loại nào: { slip: false: nhảy lùi không né được, touch: false: không phải đòn chạm người, dodge: tỉ lệ lùi né, known: tỉ lệ lùi né khi đã biết trước }
//   shut(f)                              đang đứng yên nhưng KHÔNG hở; lagUntil(f): còn đứng thu chiêu tới lúc nào
//   holdLeft(f, o)                       f đang nhốt, giữ o thêm bấy lâu (ms)
//   casting(f, now, gap)                 đang tung chiêu tầm xa; farReady(f, now): 1 chiêu tầm xa đáng sợ đã sẵn, 0 chưa (không khai thì xem range của các chiêu)
//   blocksShots(f, me, now)              lúc này chặn hết đạn từ phía me (đấm liên hoàn thì khỏi khai); catchesShots: true: thân tự bắt đạn
//   muzzle(f, now)                       súng đang giơ lên, sắp nổ: [{ id, x, y, vx, vy, r, damage, owner, wait: bấy nhiêu khung nữa thì rời nòng }] hay null (src/comparry.js)
//   storm(f)                             đang xả đạn liên tục
//   snapping(f, now)                     vật treo sẵn sắp bay ra: đã giơ tay bấy lâu (ms), hay null
//   loaded(f, scene)                     có vật treo sẵn chĩa về phía đối thủ
//   shotSoon(f, now)                     sắp nổ phát bắn mạnh: mốc giờ (mỗi phát một số), hay 0
// C. Đồ của nhân vật này nằm trên map (hỏi cả hai người trong trận, đồ của ai cũng tính):
//   incoming(scene, me)                  vật lớn sắp bay qua chỗ me: { id, dir: chạy về phía nào }
//   overhead(scene, me)                  có đồ của đối thủ treo trên đầu me
//   obstacle(scene, me, dir, far)        có vật chắn đường phải nhảy qua
//   mirror(scene, me, aim, far, gap)     me đánh theo hướng aim, với xa far (đối thủ cách gap) thì chạm vật dội đòn: { key, jump: phải nhảy qua, stops: đòn bị chặn hẳn, không tới được đối thủ } hay null. Chiêu không bị dội (túm, thế đỡ) thì khai noBounce: true ở chiêu đó

import { isFoe, others } from './sides.js';
const NONE = {};
export const aiOf = (f) => f?.char.ai || NONE;
// Hỏi khối ai của cả hai người, lấy câu trả lời đầu tiên có nghĩa
export function askBoth(scene, key, ...args) {
  for (const f of scene.fighters) {
    const r = aiOf(f)[key]?.(scene, ...args);
    if (r) return r;
  }
  return null;
}

// Dùng cho ai.muzzle: mỗi mốc giờ trong list là một viên rời tay f theo hướng aim, từ (x, y), không ghi thì từ ngang ngực
export const comingShots = (f, now, id, list, aim, B, r, x = f.x + aim.x * 34, y = f.torso.position.y - 20 + aim.y * 34) => list.filter((t) => t > now).map((t) => ({
  id: `${f.seat}:${id}`, owner: f, x, y, vx: aim.x * B.speed, vy: aim.y * B.speed, r, damage: B.damage, wait: (t - now) / (1000 / 60),
}));

const inBarrage = (f, now) => !!f.attack?.flurry && now < f.attack.until;

// Đối thủ còn đứng hở bao lâu nữa (ms): thu tay sau đòn hụt, chờ hụt, bắn trượt, đang ngắm, đang choáng. 0: không hở
// Đối thủ thả một thân khác ra đánh từ xa (ai.decoy), máy chọn đánh thân đó: trả về đối thủ nhưng đứng ở chỗ thân đó, mọi thứ khác như thật.
// Bản này chỉ để đọc. So xem vật bay của ai thì dùng isFoe(p.owner, me), đừng so với foe
export const atDecoy = (foe, d) => Object.create(foe, {
  torso: { value: { position: { x: d.x, y: d.y }, velocity: { x: d.vx, y: d.vy } } },
  face: { value: d.face },
  lay: { value: d.lay },
  floorY: { value: d.floor },
  isGrounded: { value: () => d.land },
});

export function openFor(foe, now) {
  if (foe.hp <= 0) return 0;
  const ai = aiOf(foe);
  const held = Math.max(0, ...others(foe).map((g) => aiOf(g).holdLeft?.(g, foe) || 0));
  if (held) return held; // đang bị nhốt
  if (ai.shut?.(foe) || foe.gripTarget || foe.castAt) return 0;
  if (foe.attack && now < foe.attack.until) return 0;
  const free = Math.max(foe.busyUntil || 0, foe.rootUntil || 0, foe.staggerUntil || 0, ai.lagUntil?.(foe) || 0);
  return Math.max(0, free - now, foe.isStunned(now) || foe.pins.length ? 260 : 0);
}

// Đối thủ đang làm gì phải dè chừng: { key: mỗi lần một số riêng, far: đứng xa ít nhất bấy nhiêu, still: đừng đánh vào, leap: nhảy lúc này, wide: ở xa cũng phải nhảy }
export function dangerOf(foe, now, me = foe.opponent) {
  if (foe.castAt) return { key: `c${foe.castAt}`, far: 9999 }; // sắp dừng thời gian
  const own = aiOf(foe).danger?.(foe, now, me);
  if (own) return own;
  const atk = foe.attack;
  return inBarrage(foe, now) ? { key: `f${atk.no}`, far: atk.B.reach + 60 } : null;
}

// Đòn đối thủ đang ra thuộc loại nào (khối ai.attack)
export const kindOf = (foe) => (foe.attack && aiOf(foe).attack?.(foe.attack)) || NONE;

// Chiêu tầm xa của đối thủ với tới được chỗ me: 2 đang tung (hay có vật đang bay tới), 1 đã hồi xong, có thể tung bất cứ lúc nào, 0 không có
const FAR = 250; // chiêu với xa hơn mức này là tầm xa
export function farThreat(foe, me, now) {
  if (foe.isStunned(now) || foe.halted) return 0;
  const gap = Math.abs(foe.x - me.x);
  const atk = foe.attack;
  const ai = aiOf(foe);
  if (foe.castAt > now || ai.casting?.(foe, now, gap)) return 2;
  if (foe.drawAt && !foe.drawFired) return 2;
  if (atk?.special && !atk.flurry && now < atk.until && gap < 700) return 2;
  if (foe.scene.projectiles.some((p) => isFoe(p.owner, me) && !p.dead && !p.pinned && !p.harmless && (me.x - p.x) * p.vx > 0 && Math.abs(me.x - p.x) < 600)) return 2;
  if (foe.char.gun) return foe.ammo > 0 && !foe.reloadAt ? 1 : 0;
  if (ai.farReady) return ai.farReady(foe, now);
  return foe.char.specials.some((sp, i) => (sp.range || 0) > FAR && gap < sp.range && foe.specialReady(now, i) >= 1) ? 1 : 0;
}

// Đối thủ đang chặn hết đạn từ phía me (Ở sau lưng họ thì bắn được)
// Đấm liên hoàn của ai cũng chặn hết vật bay từ phía đang đấm (src/deflect.js); cách chặn khác thì nhân vật tự khai blocksShots
const punchesAt = (foe, me) => (me.x - foe.x) * foe.attack.aim.x + (me.torso.position.y - foe.torso.position.y) * foe.attack.aim.y > 0;
export const shotsBlocked = (foe, me, now) => (inBarrage(foe, now) && punchesAt(foe, me)) || !!aiOf(foe).blocksShots?.(foe, me, now);
