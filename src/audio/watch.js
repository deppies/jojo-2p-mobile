// Tiếng theo trạng thái: mỗi khung so người chơi, vật bay, map với khung trước, thấy đổi thì phát tiếng (GameScene.update gọi stepSounds).
// Nhờ vậy mã chiêu không phải gọi tiếng cho từng bước nhỏ. Việc xảy ra đúng một chỗ trong mã (trúng đòn, nổ, vỡ...) thì gọi sfx ngay tại đó.
// Chỉ đọc trạng thái, không bao giờ sửa. Đang tua thời gian (Mandom) thì im, tua xong lấy lại mốc mới.
import { drone, sfx, tape, sfxTurn } from './sfx.js';
import { isReal } from './engine.js';
import { BANK } from './bank.js';
import { LOAD, TUNE as RINGO, loaded } from '../moves/ringo.js';
import { riding } from '../moves/josuke.js';
import { TUNE as DIO } from '../moves/dio.js';
import { TUNE as JOTARO } from '../moves/jotaro.js';
import { TUNE as OKUYASU } from '../moves/okuyasu.js';
import { tapCharge } from '../moves/sale.js';
import { isMoon } from '../moves/pucci.js';
import { standless } from '../discs.js';

const BEAT = 560; // tim đập một nhịp (ms)
const PIT_Y = 720; // rơi quá đây ở chỗ vực thì nghe tiếng rơi

// Tiếng máy xe theo tốc độ v: hai bản ga nhỏ, ga lớn cùng một cao độ, chạy nhanh dần thì chuyển từ bản này sang bản kia
const SLOW_HZ = 27; // cao độ gốc của bike_engine
const FAST_HZ = 42; // của bike_fast
const FULL = 25; // từ tốc độ này máy gầm hết cỡ
function engine(scene, key, x, v) {
  const k = Math.min(1, v / FULL);
  const hz = SLOW_HZ + (48 - SLOW_HZ) * k;
  const mix = Math.max(0, Math.min(1, (k - 0.25) / 0.4));
  if (mix < 1) drone(scene, 'bike_slow' + key, 'bike_engine', x, { rate: hz / SLOW_HZ, vol: Math.sqrt(1 - mix) });
  if (mix > 0) drone(scene, 'bike_fast' + key, 'bike_fast', x, { rate: hz / FAST_HZ, vol: Math.sqrt(mix) });
}

// ---------- Người ----------
function look(f, now) {
  const a = f.attack;
  const { kw } = f;
  const p = kw && kw.phase >= 0 ? f.scene.projectiles.find((q) => q.id === kw.tapId) : null;
  const aiming = f.gunMode === 'duel' || (f.gunMode === 'eye' && !f.drawFired && now > f.drawAt + f.drawUp);
  return {
    at: now, halted: !!f.halted, slot: f.slot, castAt: f.castAt,
    jumpAt: f.jumpAt, ground: f.isGrounded(), vy: f.torso.velocity.y, y: f.torso.position.y, climb: now < f.climbUntil, dropUntil: f.dropUntil, duck: f.duckK > 0.5,
    step: f.wolf ? Math.floor((f.wolf.run || 0) * 2) : f.gaitK > 0.5 ? Math.floor(f.gaitP * 2) : -1,
    no: a ? a.no : 0, live: !!a && now >= a.start, thrown: a?.thrown || 0, beat: a?.flurry ? a.beat : -1, sent: !!a?.sent, stomp: a?.oku === 'stomp' ? a.phase : '', stand: f.standVisible(now),
    self: f.puc?.self || 0, posing: !!f.poseAt, callAt: f.callAt, grip: f.gripTarget, lockEnd: !!f.gripTarget && !f.gripToss && f.clinchUntil - now < 500, tug: f.tugUntil, flyFrom: f.flyFrom, landAt: f.landAt, pins: f.pins.length,
    recoilAt: f.recoilAt, drawAt: f.drawAt, gunMode: f.gunMode, windUntil: f.windUntil, heart: aiming ? Math.floor(now / BEAT) : -1,
    reloadAt: f.reloadAt, reloadN: f.reloadN, load: f.reloadAt ? Math.floor(((loaded(f, now) - LOAD[0]) / (LOAD[1] - LOAD[0])) * RINGO.gun.rounds) : -1,
    phase: kw ? kw.phase : -1, tapId: p?.id, charge: p ? tapCharge(p) : 0, snapped: !!kw?.snapped, snapFrom: kw?.snapFrom || 0, shotFrom: kw?.shotFrom || 0,
    ready: f.readyAts.map((t, i) => now >= t && f.char.specials[i]?.gate?.(f) !== false),
  };
}

const PALM = 20; // erase_rush.mp3: tiếng xoẹt đầu nằm sau bấy lâu (ms). Đã cắt bỏ giọng ở đầu (người dùng chốt 2026-12-27)
// Tiếng thật của đòn đang ra (<voice>_punch, <voice>_rush, có hay không có đuôi _hit), không có file nào thì null
export function cryOf(f) {
  const a = f.attack;
  const voice = f.char?.strike?.voice;
  if (voice && a?.sense && isReal(voice + '_sense')) return voice + '_sense'; // cú đấm tách hồn của Giorno: tiếng hô riêng
  const name = !voice || !a ? null : a.flurry ? voice + '_rush' : a.ora ? voice + '_punch' : null;
  return name && (isReal(name) || isReal(name + '_hit')) ? name : null;
}
// Loạt đấm có tiếng trúng riêng: thôi kêu từng cú
export const rushHit = (f) => !!f.attack?.flurry && !!cryOf(f) && isReal(cryOf(f) + '_hit');
const PUCCI_LINES = { steal: 'steal_line', throw: 'throw_line', pierce: 'pierce_line', gun: 'pistol_line' }; // câu nói lúc ra chiêu của Whitesnake
const MOON_LINES = { zero: 'zero_line', rocks: 'rock_line' }; // của C-MOON
// Câu nói lúc ra chiêu (speak). Thêm câu mới: file trong files/, tên trong bank.js, dòng ở đây
const JO_LINES = { cut: 'cut_line', heart: 'heart_line', pebble: 'pebble_line', bike: 'bike_line' }; // của Josuke
const GIO_LINES = { root: 'root_line', frog: 'frog_line', fish: 'fish_line', tree: 'tree_line', snake: 'snake_line', heal: 'heal_line' }; // của Giorno
const GUN_LINES = { duel: 'duel_line', eye: 'eye_line' }; // của Ringo, theo gunMode
const own = (name, f) => {
  const mine = name + '_' + (isMoon(f) ? 'cmoon' : f.char.id);
  return isReal(mine) ? mine : name;
}; // tiếng riêng của nhân vật, có file mới dùng

// Tiếng kêu lúc bị hạ gục: die_<id>, C-MOON là die_cmoon. GameScene.endMatch gọi
export function dying(scene, f) {
  const name = own('die', f);
  sfx(scene, name, f.x);
  if (scene.heard && isReal(name)) scene.heard.wordsAt = scene.now + BANK[name].d * 1000 + 150; // người thắng tạo dáng ngay, nhưng đợi kêu hết mới nói
}
const lost = (scene, f) => scene.over && !f.wonAt; // vừa thua: thôi hô, thôi nói, chỉ còn tiếng kêu ở trên

// Câu đang nói của người này { name, at (giây) }: mỗi lúc một câu, câu mới cắt câu cũ; bị choáng hay thua thì im, bị dừng thời gian thì đợi rồi nói tiếp
function speak(scene, f, i, lines, now, dt) {
  const q = lines[i];
  if (!q) return;
  if (f.halted && !q.name.startsWith(RESUME)) return; // câu báo hết giờ thì nói cho trọn
  if (f.isStunned(now) || lost(scene, f) || q.at > BANK[q.name].d) return void (lines[i] = null);
  tape(scene, 'line' + i, q.name, f.x, { at: q.at });
  q.at += dt / 1000;
}

// Hết giờ của ai thì người đó nói resume_call_<id>, nói xong đúng lúc mình thôi cử động được, kể cả khi người kia còn đang dừng thời gian (người dùng chốt 2026-12-28).
// Đang hô dở Muda Knife, Donut thì đợi; vừa hô xong đúng lúc thời gian chạy lại thì nói ngay, còn đang hô thì thôi. Map tự dừng thì không ai nói.
// m.told[i]: đã nói cho lần dừng hết lúc nào; dừng thêm lần nữa thì mốc đổi nên lại nói
const RESUME = 'resume_call_';
const resuming = (m, i) => !!m.lines[i]?.name.startsWith(RESUME);
function resumeCall(scene, m, now) {
  const st = scene.stop;
  if (st && m.stop !== st) m.told = []; // lần dừng mới
  const q = st || m.stop;
  m.stop = st;
  if (!q || scene.over || scene.rewind) return;
  const last = Math.max(...q.until, q.map);
  scene.fighters.forEach((f, i) => {
    const end = q.until[i];
    const name = RESUME + f.char.id;
    const a = f.attack;
    const busy = (a?.donut || a?.one) && now < a.end; // đòn đã xong vẫn còn nằm ở f.attack tới lần ra đòn sau
    if (!end || m.told[i] === end || f.hp <= 0 || busy || !isReal(name)) return;
    if (st ? st.wave || now >= end || end - now > BANK[name].d * 1000 : end !== last) return;
    m.told[i] = end;
    m.lines[i] = { name, at: 0 };
  });
}

// Tiếng loạt đấm trúng có nhiều bản (<voice>_rush_hit, _hit2, _hit3): chọn theo số thứ tự của đòn
function hitTurn(name, no) {
  const list = ['_hit', '_hit2', '_hit3'].map((s) => name + s).filter(isReal);
  return list[no % list.length] || name + '_hit';
}
// Giọng hô cả câu và tiếng loạt đấm, chạy theo đòn. c: đòn đang kêu của người này { name, no, flurry, start (giây, lúc nắm đấm ra), hit, over }. Trả về đòn còn kêu tiếp
function cry(scene, f, i, c, now, dt) {
  const a = f.attack;
  const name = cryOf(f);
  if (name && c?.no !== a.no) c = { name, no: a.no, flurry: !!a.flurry, hitName: a.flurry ? hitTurn(name, a.no) : name + '_hit' };
  if (!c || lost(scene, f)) return null;
  if (a && a.no === c.no) {
    c.start = a.start / 1000;
    c.hit = !!a.caught || !!a.sent;
    c.over = a.flurry ? a.beat >= a.hits - 1 : now >= a.start; // tới đây rồi thì kêu cho hết
  } else if (!c.over) return null; // bị cắt ngang
  if (f.halted) {
    if (!a || a.no !== c.no) c.start += dt / 1000;
    return c; // đang bị dừng thời gian: im, chạy lại thì kêu tiếp
  }
  const at = now / 1000 - c.start;
  const hit = c.hitName;
  const lead = BANK[c.name].lead;
  if (at > Math.max(BANK[c.name].d - lead, BANK[hit]?.d || 0)) return null;
  if (isReal(c.name) && !resuming(scene.heard, i)) tape(scene, 'cry' + i, c.name, f.x, { at: at + lead });
  if (c.flurry && isReal(hit)) tape(scene, 'cry_hit' + i, hit, f.x, { at, vol: c.hit ? 1 : 0 }); // chạy ngầm từ đầu, trúng mới nghe
  return c;
}

function hear(scene, f, i, was, is, now) {
  const { x } = f;
  const say = (name, o) => sfx(scene, name, x, o);
  const line = (name) => name && isReal(name) && (resuming(scene.heard, i) || (scene.heard.lines[i] = { name, at: 0 })); // câu nói lúc ra chiêu
  if (is.slot !== was.slot) say('swap');
  if (((is.no && is.no !== was.no) || (is.castAt && !was.castAt) || (is.posing && !was.posing)) && !resuming(scene.heard, i)) scene.heard.lines[i] = null; // đòn mới, dừng thời gian, tạo dáng đều có giọng riêng: thôi câu cũ
  if (is.castAt && !was.castAt) say(own('stop_cast', f));
  is.gripT = is.grip && is.grip === was.grip ? (was.gripT || 0) + (is.halted || was.halted ? 0 : now - was.at) : 0; // đã túm được bấy lâu
  if (is.halted || was.halted) return; // đang bị dừng thời gian: mốc giờ nào cũng trôi theo, không phải việc mới

  // Di chuyển
  if (is.jumpAt !== was.jumpAt) say('jump');
  if (is.landAt && !was.landAt) say('thud');
  else if (is.ground && !was.ground && was.vy > 4 && !f.flyFrom) say('land', { vol: Math.min(1, was.vy / 13) });
  if (is.climb && !was.climb) say('climb');
  if (is.dropUntil !== was.dropUntil) say('drop');
  if (is.duck && !was.duck) say('duck');
  if (is.ground && is.step !== was.step && is.step >= 0 && was.step >= 0) {
    // Đi trên chông (Air Supplena Island): mỗi bước một tiếng đâm xuyên, hai tiếng thay phiên
    if (scene.stage.def.pit && scene.stage.s?.on?.[i]) say(is.step % 2 ? 'spike_stab2' : 'spike_stab');
    else say('step', { vol: 0.8 + 0.7 * (f.wolf ? 1 : f.gaitRun) });
  }
  if (is.y > PIT_Y && was.y <= PIT_Y && !is.ground && scene.terrain.isPit(x)) say('falling');
  if (is.flyFrom && is.flyFrom !== was.flyFrom && f.flyStrong) say('fly');

  // Ra đòn
  const a = f.attack;
  const fresh = is.no !== was.no;
  const whole = cryOf(f); // có tiếng thật cho đòn này: không hô từng tiếng
  const voice = whole ? null : f.char.strike?.voice; // tiếng hô ORA, MUDA
  if (is.sent && (fresh || !was.sent) && !a?.sense) { // Sensory Overload trúng: đã có soul_out
    const name = f.char.strike?.voice + '_punch_hit'; // đấm nặng trúng, cú cuối của loạt đấm trúng
    if (isReal(name)) say(name);
  }
  const judge = fresh && a?.judge; // hô Star Platinum!: trong tiếng hô đã có tiếng Stand hiện ra
  if (judge) say('judge_call');
  // Jotaro đang giữ nút ô 1: chưa biết là Judge (tiếng hô đã có tiếng Stand hiện ra) hay Ora Ora Rush, đợi rõ rồi mới kêu, không thì nghe hai lần
  is.wait = f.pressMs >= 0 && f.char.id === 'jotaro' && isReal('stop_cast_jotaro') && (was.wait || !was.stand);
  if (is.wait) is.stand = false;
  if (is.stand && !was.stand && !((judge || (is.castAt && !was.castAt)) && f.char.id === 'jotaro' && isReal('stop_cast_jotaro'))) say(own('stand_out', f));
  // Tạo dáng: câu nói riêng của nhân vật, bấm gì hay bị đánh thì tắt theo dáng
  const words = own('pose', f);
  is.hush = is.posing && !f.wonAt && (was.hush || resuming(scene.heard, i)); // đang nói câu hết dừng thời gian: lần tạo dáng này thôi nói, trừ khi thắng trận
  if (is.posing && words !== 'pose' && !is.hush) tape(scene, 'pose' + i, words, x, { at: (now - Math.max(f.poseAt, scene.heard.wordsAt)) / 1000 });
  else if (is.posing && !was.posing && !is.hush) say('pose');
  // Muda Knife: dao rời tay rồi thì hô cho hết câu, kể cả khi đòn đã xong
  const { chants } = scene.heard;
  if (a?.one) chants[i] = a.start;
  const said = now - chants[i];
  if ((a?.one && said < 0) || (said >= 0 && said < 1200)) tape(scene, 'chant' + i, 'muda_knife', x, { at: said / 1000 + BANK.muda_knife.lead });
  if (a) {
    if (fresh && a.finger) say('finger_wind');
    // Bản thu dài chạy theo chiêu: bị cắt ngang thì tắt theo
    if (a.inhale && now < a.until) tape(scene, 'inhale' + i, 'inhale', x, { at: (now - a.start + a.windup) / 1000 });
    if (a.donut && now < a.end) {
      tape(scene, 'donut' + i, 'donut_call', x, { at: (now - a.start + a.windup - a.wait) / 1000 });
      tape(scene, 'donut_fly' + i, 'donut_fly', x, { at: (now - a.start + a.windup - a.wait - DIO.donut.call) / 1000 });
    }
    if (a.judge && a.caught) {
      const u = now - a.start;
      const { ms } = JOTARO.judge;
      if (u < ms) tape(scene, 'judge' + i, 'judge_rush', x, { at: u / 1000 });
      else tape(scene, 'judge_line' + i, 'judge_line', x, { at: (u - ms) / 1000 });
    }
    if (fresh && a.knives && !a.one) {
      say('knife_ready');
      // Đang dừng thời gian thì ném không cần hồi chiêu: mỗi lần dừng chỉ nói một câu
      const { mated } = scene.heard;
      if (!scene.stop || mated[i] !== scene.stop) line('checkmate_line');
      mated[i] = scene.stop;
    }
    if (fresh && a.inhale) line('inhale_line');
    if (fresh && a.blink) line('blink_line');
    if (fresh && a.jo) line(JO_LINES[a.jo]);
    if (fresh && (a.jo === 'wall' || a.jo === 'bike')) say(a.jo === 'wall' ? 'wall_wind' : 'bike_build');
    if (fresh && a.jo === 'wall') say('crazy_call');
    if (fresh && a.jo === 'bike') say('restore');
    if (fresh && a.flurry && f.kw) say('kraft_call');
    if (fresh && a.toss) say('westwood_shout');
    if (fresh && a.kick) say('westwood_kick');
    if (fresh && a.gio && !line(GIO_LINES[a.gio])) say('gold_call'); // ba chiêu không có tiếng MUDA: Giorno nói câu riêng, chưa có file thì gọi tên Stand
    if (fresh && (a.gio === 'root' || a.gio === 'tree')) say('root_wind');
    if (fresh && a.gio === 'fish') say('fish_born');
    if (fresh && a.oku) {
      say(a.oku === 'erase' || a.oku === 'scrub' ? 'erase_wind' : a.oku === 'stomp' ? 'stomp_wind' : 'space_wind');
      if (a.oku !== 'stomp') say('hand_call');
    }
    if (a.oku === 'scrub' && now >= a.start - PALM && now < a.end) tape(scene, 'erase_rush' + i, 'erase_rush', x, { at: (now - a.start + PALM) / 1000 }); // Erase Rush: tiếng chạy cùng loạt quẹt; bị cắt ngang thì tắt theo
    if (is.stomp) {
      // Bản thu chạy theo chiêu, bị cắt ngang thì tắt theo
      const { ms, hits } = OKUYASU.stomp;
      const u = now - a.start - a.t0; // từ đầu nhịp này
      const last = ms * (1 - 0.45 / hits); // cú giẫm cuối rơi vào đây, rồi co chân đá
      tape(scene, 'stomp_shout' + i, 'stomp_shout', x, { at: (now - a.start + a.windup) / 1000 });
      if (is.stomp === 'stomp' || is.stomp === 'kick') tape(scene, 'stomp_rush' + i, 'stomp_rush', f.opponent.x, { at: (u + (is.stomp === 'kick' ? last : -0.4 * (ms / hits))) / 1000 });
    }
    if (fresh && f.char.strike?.voice === 'uosha') {
      if (a.basic && !standless(f)) say('uosha_punch');
      else if (PUCCI_LINES[a.puc]) say(PUCCI_LINES[a.puc]);
    }
    if (fresh && f.char.strike?.voice === 'usha') {
      if (a.basic && !standless(f)) {
        sfxTurn(scene, 'usha_punch', 2, x);
        say('usha_swing');
      } else if (MOON_LINES[a.puc]) say(MOON_LINES[a.puc]);
    }
    if (a.puc === 'lure' && now < a.end) tape(scene, 'illusion' + i, 'illusion', x, { at: (now - a.start + a.windup) / 1000 }); // thôi chờ thì tắt theo
    if (is.stomp === 'kick' && was.stomp !== 'kick') say('hand_kick', { delay: 90 });
    if (a.gio === 'heal' && now >= a.start) tape(scene, 'heal' + i, 'self_heal', x, { at: (now - a.start) / 1000 }); // bị đánh ngắt thì tắt theo
    if (is.live && (fresh || !was.live) && !a.flurry && !a.inhale && !a.knives && !a.blink && !a.donut && !a.jo && !a.gio && !a.oku && !a.puc) {
      say(a.finger ? 'finger' : a.kick ? 'kick' : a.rush ? 'grab_swing' : 'punch_swing');
      if (voice && a.ora) say(voice + '_big');
    }
    if (!a.one && is.thrown > (fresh ? 0 : was.thrown)) say('knife_throw');
    if (is.beat >= 0 && (fresh || is.beat !== was.beat)) {
      if (!(a.caught && rushHit(f))) say('flurry_swing');
      if (voice) say(is.beat === a.hits - 1 ? voice + '_big' : voice);
    }
  }

  // Westwood
  if (is.callAt && !was.callAt) say('call');
  if (is.grip && !was.grip) say(f.gripToss ? 'grab' : 'deadlock');
  if (is.grip && !f.gripToss && !is.lockEnd) tape(scene, 'lock' + i, 'lock_line', x, { at: is.gripT / 1000 }); // thoát khoá hay sắp quật thì thôi nói
  if (is.lockEnd && !was.lockEnd) say('lock_out'); // cú va chạm nằm ở giây 0,5 của tiếng: hét trước rồi mới quật
  if (f.heldBy && is.tug && is.tug !== was.tug) say('struggle');

  // Josuke đang lái: tiếng máy theo tốc độ
  if (riding(f)) {
    engine(scene, i, x, Math.abs(f.jo.bike.v));
    if (f.jo.bike.skidAt) tape(scene, 'skid' + i, 'bike_brake', x, { at: (now - f.jo.bike.skidAt) / 1000 });
  }

  // Bẫy của Sale
  if (is.pins > was.pins) say('trap_catch');
  if (!is.pins && was.pins) say('unpin');
  if (is.phase >= 0.5 && was.phase < 0.5) say('tap'); // giữ nguyên tiếng gốc, không đổi cao độ
  if (is.charge >= 1 && was.charge < 1 && is.tapId === was.tapId) say('tap_full');
  if (is.snapFrom && is.snapFrom !== was.snapFrom) say('kraft_call'); // Release: gọi lúc giơ tay, búng tay sau
  if (is.snapped && !was.snapped) say('snap');
  if (is.shotFrom && is.shotFrom !== was.shotFrom) say('bullet_up');

  // C-MOON: Self Inversion, dùng được cả lúc đang bị đánh nên không có f.attack
  if (is.self > was.self) line('self_line');

  // Ringo
  if (is.recoilAt && is.recoilAt !== was.recoilAt) {
    const big = f.gunMode === 'eye' || f.gunMode === 'answer';
    say(f.gunMode === 'fan' ? 'gun_fan' : big ? 'gun_heavy' : 'gun');
    if (f.gunMode !== 'fan') say('cock', { delay: 230 });
  }
  if (is.drawAt && is.drawAt !== was.drawAt) say('gun_out', { delay: f.drawGrab });
  if (!is.drawAt && was.drawAt && !f.isStunned(now)) say('gun_in');
  if (is.gunMode === 'duel' && was.gunMode !== 'duel') say('duel');
  if (is.gunMode !== was.gunMode) line(GUN_LINES[is.gunMode]);
  if (is.heart >= 0 && is.heart !== was.heart) say('heartbeat');
  if (is.windUntil !== was.windUntil && is.windUntil > now) {
    say('watch');
    say('rewind_call'); // dài hơn lúc vặn, vang qua cả cảnh tua
  }
  if (is.reloadAt && !was.reloadAt) say('reload_open');
  if (is.reloadAt && is.reloadN > was.reloadN) say('casing', { delay: 260 }); // vỏ rơi tới đất mới kêu
  if (is.load > was.load && is.load >= 0 && is.load < RINGO.gun.rounds) say('bullet_in');
  if (!is.reloadAt && was.reloadAt && f.ammo > 0) say('reload_close');

  // Chiêu vừa hồi xong: chỉ báo cho người chơi thật
  if (!scene.ais[i] && !scene.over && is.ready.some((r, k) => r && was.ready[k] === false)) say('ready');
}

// ---------- Vật bay ----------
function hearShots(scene, was) {
  const is = new Map();
  for (const p of scene.projectiles) {
    is.set(p.id, { pinned: p.pinned, falling: p.falling, launched: p.launched, star: p.star });
    if (p.kind === 'bike' && !p.pinned && !p.falling) engine(scene, 'loose' + p.id, p.x, Math.hypot(p.vx, p.vy));
    if (!was) continue;
    const q = was.get(p.id);
    const say = (name, o) => sfx(scene, name, p.x, o);
    if (!q) {
      if (p.echoed) say('steel_echo');
      if (p.star) say('star', { rate: p.big ? 0.8 : 1 });
      continue;
    }
    if (p.pinned && !q.pinned && p.kind === 'stone') say('stone_pin');
    else if (p.pinned && !q.pinned) say('pin', { vol: p.kind === 'rubble' ? 0.4 : 1 });
    if (p.falling && !q.falling) say('item_drop');
    if (p.launched && !q.launched) say('launch');
    if (q.star && !p.star) say('meteor_fall', { rate: p.big ? 0.75 : 1 });
  }
  return is;
}

// ---------- Mỗi khung ----------
export function stepSounds(scene, now) {
  const m = (scene.heard ??= { who: null, shots: null, tick: 0, lines: [], chants: [], wordsAt: 0, mated: [], stop: null, told: [] });
  if (scene.rewind) {
    m.who = m.shots = m.cry = null;
    m.lines = [];
    m.stop = null;
    return;
  }
  const who = scene.fighters.map((f) => look(f, now));
  if (m.who) scene.fighters.forEach((f, i) => hear(scene, f, i, m.who[i], who[i], now));
  m.who = who;
  const dt = now - (m.at ?? now);
  m.at = now;
  m.cry = scene.fighters.map((f, i) => cry(scene, f, i, m.cry?.[i], now, dt));
  resumeCall(scene, m, now);
  scene.fighters.forEach((f, i) => speak(scene, f, i, m.lines, now, dt));
  m.shots = hearShots(scene, m.shots);

  // Dừng thời gian: gió, tiếng nền im bặt, chỉ còn kim đồng hồ
  if (scene.stop) {
    const tick = Math.floor(now / 1000);
    if (tick !== m.tick && !scene.stop.wave) sfx(scene, 'stop_tick');
    m.tick = tick;
    return;
  }
  const amb = 'amb_' + scene.stage.def.id;
  if (BANK[amb]) drone(scene, 'amb', amb);
  const { steel, victim } = scene.stage.s; // Super Fly: đang hoá thép
  if (steel && victim >= 0 && !scene.over) drone(scene, 'steel', 'steel_grow', scene.fighters[victim].x, { rate: 0.8 + 0.6 * steel[victim] });
}
