// Cài đặt trận đấu, lưu trong máy (localStorage) để lần sau mở game vẫn còn.
// hpMul: nhân máu tối đa (life.hp trong src/rules.js x hpMul). dmgMul: nhân mọi sát thương.
// stage: map chọn lần trước ('random' thì mỗi trận bốc một map). gimmicks: bật tắt cơ chế của map.
// level: mức khó của máy (số ở comEasy, comNormal, comHard, comExpert trong src/rules.js).
// volume: âm lượng, 0 (tắt) tới 1, số nào cũng được (gõ vào ở volumebox.js). music: nhạc nền, cũng vậy.
// layout: chỗ và cỡ joystick, nút trên điện thoại (LayoutScene). keys: phím của hai người (KeysScene).

export const MULTIPLIERS = [0.5, 0.75, 1, 1.5, 2, 3];
export const LEVELS = ['easy', 'normal', 'hard', 'expert'];
const KEY = 'jojo2p-settings';

// ---------- Nút trên điện thoại ----------
// x: tâm cách mép ngoài bên người đó, y: tâm cách mép dưới, k: cỡ (1 là gốc).
// solo: một người chơi với máy, đặt nút ở đâu trên màn cũng được; duo: hai người chung máy, mỗi người trong nửa màn của mình
export const SIZE_MIN = 0.5;
export const SIZE_MAX = 1.6;
export const TOUCH = ['stick', 'skill', 'swap'];
const side = () => ({ stick: { x: 150, y: 150, k: 1 }, skill: { x: 430, y: 110, k: 1 }, swap: { x: 60, y: 324, k: 1 } });
export const defaultLayout = (mode) => (mode === 'solo' ? [side()] : [side(), side()]);

// ---------- Phím ----------
export const ACTIONS = ['left', 'right', 'up', 'down', 'action', 'cycle'];
// mã phím (keyCode): A D W S F R, và ← → ↑ ↓ L O
export const defaultKeys = () => [
  { left: 65, right: 68, up: 87, down: 83, action: 70, cycle: 82 },
  { left: 37, right: 39, up: 38, down: 40, action: 76, cycle: 79 },
];
const NAMES = {
  8: 'BACKSPACE', 9: 'TAB', 13: 'ENTER', 16: 'SHIFT', 20: 'CAPS', 32: 'SPACE', 33: 'PAGE UP', 34: 'PAGE DOWN', 35: 'END', 36: 'HOME', 37: '←', 38: '↑', 39: '→', 40: '↓', 45: 'INSERT', 46: 'DELETE',
  59: ';', 61: '=', 173: '-', 186: ';', 187: '=', 188: ',', 189: '-', 190: '.', 191: '/', 192: '`', 219: '[', 220: '\\', 221: ']', 222: "'",
  106: 'NUM *', 107: 'NUM +', 109: 'NUM -', 110: 'NUM .', 111: 'NUM /',
};
export function keyName(code) {
  if (NAMES[code]) return NAMES[code];
  if (code >= 96 && code <= 105) return 'NUM ' + (code - 96);
  if ((code >= 48 && code <= 57) || (code >= 65 && code <= 90)) return String.fromCharCode(code);
  return 'KEY ' + code;
}
// Phím không cho đặt: Esc và P (tạm dừng), Ctrl, Alt, phím Windows, F1–F12 (trình duyệt dùng), phím không rõ mã
export const canBind = (code) => code > 7 && code < 229 && ![17, 18, 27, 80, 91, 92, 93].includes(code) && !(code >= 112 && code <= 123);

// Đặt phím cho một việc. Phím đó đang dùng cho việc khác thì hai việc đổi phím cho nhau; trả về việc bị đổi { p, action } hoặc null
export function bindKey(keys, p, action, code) {
  const old = keys[p][action];
  let swapped = null;
  keys.forEach((map, q) => {
    for (const a of ACTIONS) {
      if (map[a] !== code || (q === p && a === action)) continue;
      map[a] = old;
      swapped = { p: q, action: a };
    }
  });
  keys[p][action] = code;
  return swapped;
}

// ---------- Đọc, ghi ----------
export const DEFAULTS = { hpMul: 1, dmgMul: 1, stage: 'canaveral', gimmicks: true, level: 'normal', volume: 1, music: 1 };

const num = (v, lo, hi, or) => (Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : or);
function cleanLayout(saved) {
  const one = (mode) => defaultLayout(mode).map((d, p) => {
    const s = saved?.[mode]?.[p];
    for (const n of TOUCH) d[n] = { x: num(s?.[n]?.x, -200, 2000, d[n].x), y: num(s?.[n]?.y, 0, 720, d[n].y), k: num(s?.[n]?.k, SIZE_MIN, SIZE_MAX, d[n].k) };
    return d;
  });
  return { solo: one('solo'), duo: one('duo') };
}
function cleanKeys(saved) {
  const keys = defaultKeys().map((d, p) => Object.fromEntries(ACTIONS.map((a) => [a, saved?.[p]?.[a] ?? d[a]])));
  const all = keys.flatMap((m) => Object.values(m));
  return all.every((c) => Number.isInteger(c) && canBind(c)) && new Set(all).size === all.length ? keys : defaultKeys();
}

export function loadSettings() {
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {};
  } catch {
    // chưa lưu gì, hay dữ liệu hỏng: dùng mặc định
  }
  const s = { ...DEFAULTS, ...saved, layout: cleanLayout(saved.layout), keys: cleanKeys(saved.keys) };
  for (const k of ['hpMul', 'dmgMul']) if (!MULTIPLIERS.includes(s[k])) s[k] = DEFAULTS[k];
  if (!LEVELS.includes(s.level)) s.level = DEFAULTS.level;
  for (const k of ['volume', 'music']) s[k] = num(s[k], 0, 1, DEFAULTS[k]);
  return s;
}

export function saveSettings(s) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    // không lưu được (chế độ ẩn danh...) thì thôi, vẫn chơi được
  }
}

// Bước sang mức kế tiếp (d = 1) hoặc mức trước (d = -1)
export function stepMultiplier(v, d) {
  const i = MULTIPLIERS.indexOf(v);
  return MULTIPLIERS[Math.max(0, Math.min(MULTIPLIERS.length - 1, (i < 0 ? 2 : i) + d))];
}

// Mức khó kế tiếp, hết thì quay vòng (chạm vào nút cũng đi hết được mọi mức)
export const stepLevel = (v, d) => LEVELS[(LEVELS.indexOf(v) + d + LEVELS.length) % LEVELS.length];

export const fmtMul = (v) => '×' + v;

// Âm lượng: mỗi lần bấm mũi tên thêm bớt 5%
export const stepVolume = (v, d) => Math.max(0, Math.min(100, Math.round(v * 100) + d * 5)) / 100;
export const fmtVolume = (v) => (v ? Math.round(v * 100) + '%' : 'OFF');
