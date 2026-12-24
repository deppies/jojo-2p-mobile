// Cài đặt trận đấu, lưu trong máy (localStorage) để lần sau mở game vẫn còn.
// hpMul: nhân máu tối đa (life.hp trong src/rules.js x hpMul). dmgMul: nhân mọi sát thương.
// stage: map chọn lần trước ('random' thì mỗi trận bốc một map). gimmicks: bật tắt cơ chế của map.

export const MULTIPLIERS = [0.5, 0.75, 1, 1.5, 2, 3];
const KEY = 'jojo2p-settings';
export const DEFAULTS = { hpMul: 1, dmgMul: 1, stage: 'canaveral', gimmicks: true };

export function loadSettings() {
  try {
    const s = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
    for (const k of ['hpMul', 'dmgMul']) if (!MULTIPLIERS.includes(s[k])) s[k] = DEFAULTS[k];
    return s;
  } catch {
    return { ...DEFAULTS };
  }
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

export const fmtMul = (v) => '×' + v;
