// Bộ phát tiếng (Web Audio, không thư viện). Danh sách tiếng ở bank.js; trong trận thì gọi qua sfx.js.
// Tiếng là file src/audio/files/<tên tiếng>.mp3 (hoặc ogg, wav, m4a), bỏ vào là dùng ngay, không phải sửa mã. Tiếng chưa có file thì im.
import { BANK } from './bank.js';

const RATE = 44100;
const VOICES = 28; // nhiều nhất bấy nhiêu tiếng cùng lúc, quá thì tiếng nhỏ bị bỏ
const GAP = 0.04; // cùng một tiếng thì cách nhau ít nhất bấy nhiêu giây
const CEIL = 3; // mức vào cao nhất của bước gọt đỉnh cuối

const files = Object.fromEntries(
  Object.entries(import.meta.glob('./files/*.{mp3,ogg,wav,m4a}', { eager: true, query: '?url', import: 'default' })).map(([path, url]) => [path.split('/').pop().replace(/\.\w+$/, ''), url]),
);
// Tiếng chưa có file riêng thì dùng lại file của tiếng khác (use trong bank.js)
const fileOf = (name) => (name in files ? name : BANK[name]?.use);
export const isReal = (name) => fileOf(name) in files;
const speed = (name) => (name in files ? 1 : BANK[name].rate || 1);

let ctx = null;
const LOUD = 0.2; // độ to chung của cả game khi SOUND 100% (1 là chưa giảm gì; người dùng chê quá to hai lần 2026-12-25, đã thử 0.45)
let master = null;
let bed = null; // mọi tiếng thường đi qua đây; đòn cực mạnh (duck) thì đè bed nhỏ xuống một nhịp để nổi lên
let volume = 1;
let quiet = false; // trang chỉnh số đo tỉ lệ thắng: im hẳn
let voices = 0;
const buffers = {}; // tên → AudioBuffer
const last = {}; // tên → lần phát gần nhất
const loops = new Map(); // khoá → { src, gain }

// ---------- Mở tiếng ----------
const waiting = []; // nhạc nền (music.js) đợi AudioContext mở ra ở cú chạm đầu tiên
export const onAudio = (fn) => (ctx ? fn(ctx) : waiting.push(fn));
// Trình duyệt chỉ cho phát tiếng sau cú chạm hay phím đầu tiên; iPhone còn ngắt tiếng khi có cuộc gọi, nên chạm lần nào cũng thử mở lại
function unlock() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  if (!ctx) {
    ctx = new Ctx({ latencyHint: 'interactive' });
    // Nhiều tiếng chồng nhau thì nén lại, không bị vỡ tiếng
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -9;
    comp.ratio.value = 8;
    comp.attack.value = 0.006; // chậm một chút: giữ cú chát đầu đòn
    comp.release.value = 0.16;
    master = ctx.createGain();
    master.gain.value = volume;
    const low = ctx.createBiquadFilter(); // nâng tiếng trầm cho có sức nặng
    low.type = 'lowshelf';
    low.frequency.value = 110;
    low.gain.value = 2;
    // Chốt cuối: đánh dồn dập vẫn vượt mức tối đa, phần vượt 0,7 thì gọt tròn cho khỏi vỡ tiếng
    const half = ctx.createGain(); // đường cong chỉ nhận -1 tới 1 nên thu nhỏ trước, CEIL là mức vào cao nhất
    half.gain.value = 1 / CEIL;
    const round = ctx.createWaveShaper();
    round.curve = Float32Array.from({ length: 2049 }, (_, i) => {
      const x = (i / 1024 - 1) * CEIL;
      const m = Math.abs(x);
      return m > 0.7 ? Math.sign(x) * (0.7 + 0.28 * Math.tanh((m - 0.7) / 0.28)) : x;
    });
    const out = ctx.createGain(); // chỉnh sau cùng: mọi tiếng nhỏ đi như nhau, to nhỏ giữa các tiếng giữ nguyên
    out.gain.value = LOUD;
    master.connect(low).connect(comp).connect(half).connect(round).connect(out).connect(ctx.destination);
    bed = ctx.createGain();
    bed.connect(master);
    for (const fn of waiting) fn(ctx);
  }
  if (ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {});
}

export function initAudio(v) {
  setVolume(v);
  for (const e of ['pointerdown', 'pointerup', 'touchend', 'keydown']) window.addEventListener(e, unlock, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => {});
  });
  loadAll();
}

// v: 0 (tắt) tới 1
export function setVolume(v) {
  volume = v;
  if (master) master.gain.setTargetAtTime(v, ctx.currentTime, 0.02);
}
export function setQuiet(v) {
  quiet = v;
}

// ---------- Nạp tiếng ----------
async function loadAll() {
  await Promise.all(Object.keys(BANK).filter((n) => n in files).map(async (name) => {
    try {
      const data = await (await fetch(files[name])).arrayBuffer();
      const c = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, RATE, RATE);
      buffers[name] = await c.decodeAudioData(data);
    } catch (e) {
      console.warn('Không nạp được tiếng', name, e);
    }
  }));
}

// ---------- Phát ----------
function chain(name, vol, pan) {
  const src = ctx.createBufferSource();
  src.buffer = buffers[fileOf(name)];
  const gain = ctx.createGain();
  gain.gain.value = vol;
  let end = src.connect(gain);
  let side = null;
  if (ctx.createStereoPanner) {
    side = ctx.createStereoPanner();
    side.pan.value = pan;
    end = end.connect(side);
  }
  end.connect(BANK[name].duck ? master : bed);
  return { src, gain, side };
}
const ready = (name) => ctx?.state === 'running' && !quiet && volume > 0 && !!buffers[fileOf(name)];

// Một tiếng ngắn. vol: nhân với độ to gốc; rate: cao độ (1 là gốc); pan: -1 trái, 1 phải; delay: trễ bao lâu (ms)
export function play(name, { vol = 1, rate = 1, pan = 0, delay = 0 } = {}) {
  if (!ready(name)) return;
  const def = BANK[name];
  const t = ctx.currentTime;
  const loud = def.v * vol;
  if (t + delay / 1000 - (last[name] ?? -1) < (def.gap ?? GAP) || (voices >= VOICES && loud < 0.5)) return;
  last[name] = t + delay / 1000;
  const { src } = chain(name, loud, pan);
  src.playbackRate.value = rate * speed(name);
  voices += 1;
  src.onended = () => (voices -= 1);
  src.start(t + delay / 1000);
  if (def.duck) {
    const g = bed.gain;
    const at = t + delay / 1000;
    g.cancelScheduledValues(at);
    g.setTargetAtTime(1 - def.duck, at, 0.008);
    g.setTargetAtTime(1, at + 0.12 + def.duck * 0.35, 0.18);
  }
}

// Tiếng kéo dài: gọi mỗi khung lúc còn cần, thôi gọi (hết chiêu, tạm dừng, rời trận) thì tự nhỏ dần rồi tắt
export function hold(key, name, { vol = 1, rate = 1, pan = 0 } = {}) {
  if (!ready(name)) return;
  const t = ctx.currentTime;
  let q = loops.get(key);
  if (q && q.name !== name) q = null;
  if (!q) {
    q = { name, ...chain(name, 0, pan) };
    q.src.loop = true;
    const mine = q;
    q.src.onended = () => loops.get(key) === mine && loops.delete(key);
    q.src.start(t, Math.random() * q.src.buffer.duration);
    loops.set(key, q);
  }
  const g = q.gain.gain;
  g.cancelScheduledValues(t);
  g.setTargetAtTime(BANK[name].v * vol, t, 0.05);
  g.setTargetAtTime(0, t + 0.12, 0.06);
  q.src.playbackRate.setTargetAtTime(rate * speed(name), t, 0.05);
  if (q.side) q.side.pan.setTargetAtTime(pan, t, 0.05);
  q.src.stop(t + 0.6); // mỗi khung lại hẹn muộn thêm
}

// Bản thu dài chạy theo chiêu: gọi mỗi khung với at = đang ở giây thứ mấy của bản thu. Thôi gọi (bị cắt, tạm dừng) thì tắt êm; gọi lại thì phát tiếp từ đúng chỗ at.
// Hai bản cùng at chạy song song thì đổi qua lại bằng vol, không lệch nhịp.
export function track(key, name, { at, vol = 1, pan = 0 }) {
  if (!ready(name) || at < 0) return;
  const t = ctx.currentTime;
  const long = buffers[fileOf(name)].duration;
  let q = loops.get(key);
  if (q && (q.name !== name || at < q.at - 0.3)) q = null; // chiêu mới
  const loud = BANK[name].v * vol;
  if (!q) {
    if (at > long - 0.05) return;
    q = { name, ...chain(name, loud, pan) };
    const mine = q;
    const end = t + long - at - 0.02;
    // Hết bản thu thì giữ lại dấu done, để không phát lại đoạn đuôi khi trận khựng làm at đi sau tiếng
    q.src.onended = () => {
      if (loops.get(key) !== mine) return;
      if (ctx.currentTime >= end) mine.done = true;
      else loops.delete(key);
    };
    q.src.start(t, at);
    loops.set(key, q);
  }
  q.at = at;
  if (q.done) return;
  const g = q.gain.gain;
  g.cancelScheduledValues(t);
  g.setTargetAtTime(loud, t, 0.015);
  g.setTargetAtTime(0, t + 0.12, 0.06);
  if (q.side) q.side.pan.setTargetAtTime(pan, t, 0.05);
  q.src.stop(t + 0.6);
}
