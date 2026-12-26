// Nhạc nền. Bài trong music/menu/ phát ở các màn menu, music/battle/ phát trong trận; bốc ngẫu nhiên, hết một lượt mới lặp lại.
// Thêm, bớt hay đổi chỗ bài: chỉ cần chép file mp3 vào đúng thư mục. Nén bài mới: node tools/nen-nhac.mjs.
// Phát thẳng từ file (thẻ audio), chỉ tải bài đang nghe; cho chạy qua AudioContext của engine.js vì iPhone không cho chỉnh âm lượng thẻ audio.
import { onAudio } from './engine.js';

const list = (o) => Object.values(o);
const SONGS = {
  menu: list(import.meta.glob('./music/menu/*.mp3', { eager: true, query: '?url', import: 'default' })),
  battle: list(import.meta.glob('./music/battle/*.mp3', { eager: true, query: '?url', import: 'default' })),
};
const LOUD = 0.14; // độ to khi MUSIC 100%: phải nhỏ hơn tiếng đòn (LOUD trong engine.js)
const FADE = 0.12; // nhỏ dần, to dần: hằng số thời gian (giây)

let ctx = null;
let gain = null;
let el = null;
let volume = 1;
let mode = ''; // 'menu' | 'battle'
let hush = false; // tạm dừng trận, dừng thời gian: nhạc ngưng tại chỗ, xong thì phát tiếp
let song = '';
let swapAt = 0; // lúc đổi sang bài mới (bài cũ đang nhỏ dần)
let offAt = 0;
let aim = 0; // độ to đang hướng tới
let fails = 0;
const bag = { menu: [], battle: [] };

function draw(m) {
  if (!bag[m].length) {
    bag[m] = [...SONGS[m]];
    for (let i = bag[m].length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[m][i], bag[m][j]] = [bag[m][j], bag[m][i]];
    }
    if (bag[m].length > 1 && bag[m].at(-1) === song) bag[m].reverse(); // hết lượt: đừng phát lại ngay bài vừa xong
  }
  return bag[m].pop() || '';
}
function start() {
  swapAt = 0;
  song = draw(mode);
  if (song) el.src = song;
  else el.removeAttribute('src');
}

export function initMusic(v) {
  volume = v;
  onAudio((c) => {
    // Gọi ngay trong cú chạm đầu tiên: iPhone chỉ cho thẻ audio phát từ đó
    ctx = c;
    el = new Audio();
    el.preload = 'auto';
    el.onended = start;
    el.onplaying = () => (fails = 0);
    el.onerror = () => song && ++fails < 5 && start(); // file hỏng: sang bài khác
    gain = ctx.createGain();
    gain.gain.value = 0;
    ctx.createMediaElementSource(el).connect(gain).connect(ctx.destination);
    if (mode) start();
    if (song && volume > 0) el.play().catch(() => {});
  });
}
export function setMusicVolume(v) {
  volume = v;
}
// Trận mới: bài mới
export function nextSong() {
  if (el && !swapAt) swapAt = ctx.currentTime + FADE * 3;
}

// Gọi mỗi khung: m là đang ở menu hay trong trận, quiet là phải ngưng nhạc
export function stepMusic(m, quiet) {
  if (mode !== m) {
    mode = m;
    nextSong();
  }
  hush = quiet;
  if (!el || ctx.state !== 'running') {
    if (el && !el.paused) el.pause(); // chuyển sang ứng dụng khác
    return;
  }
  const t = ctx.currentTime;
  const on = !hush && !swapAt && volume > 0;
  const want = on ? volume * LOUD : 0;
  if (want !== aim) gain.gain.setTargetAtTime((aim = want), t, FADE); // chỉ gọi khi đổi: mỗi khung một lệnh thì dồn thành đống
  if (swapAt && t >= swapAt) start();
  if (on && song) {
    offAt = 0;
    if (el.paused && !el.ended && fails < 5) el.play().catch(() => {});
  } else if (!swapAt && !el.paused) {
    offAt ||= t + FADE * 4; // nhỏ hẳn rồi mới ngưng
    if (t >= offAt) el.pause();
  }
}
export const musicState = () => ({ mode, hush, song: decodeURIComponent(song), paused: el?.paused, at: el?.currentTime, vol: gain?.gain.value, left: bag[mode]?.length });
