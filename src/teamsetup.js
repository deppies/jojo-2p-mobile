// TEAM BATTLE: bốn ô người chơi, mỗi ô tự chọn phe (design/chi-tiet/team-battle.md). Chỉ có dữ liệu, màn hình ở TeamScene.js, TeamPickScene.js.
// Mỗi ô là 'p1', 'p2', 'com' hoặc 'empty'. Người 1, người 2, ô trống mỗi thứ chỉ có một, nên trận có 3 hoặc 4 người.
// Phe (0 tới 3, hiện TEAM 1 tới TEAM 4) chọn tuỳ ý, miễn là có ít nhất hai phe khác nhau.
import { LEVELS, MULTIPLIERS } from './settings.js';

const KINDS = ['com', 'p1', 'p2', 'empty'];
export const LABELS = { p1: 'PLAYER 1', p2: 'PLAYER 2', com: 'COM', empty: 'EMPTY' };
const TAGS = { p1: 'P1', p2: 'P2', com: 'COM' };
export const TEAMS = ['TEAM 1', 'TEAM 2', 'TEAM 3', 'TEAM 4'];
export const TEAM_COLORS = [0x4aa3ff, 0xff5a5a, 0x4fd66a, 0xffc93a]; // VERSUS dùng hai màu đầu
export const TEAM_CSS = ['#4aa3ff', '#ff5a5a', '#4fd66a', '#ffc93a'];

// Nhớ tới khi tắt game. levels: mức khó từng máy, null thì theo COM LEVEL trong Settings. hp, dmg: hệ số riêng của người đứng một mình một phe
export function loadSetup(registry) {
  if (!registry.has('team')) registry.set('team', { slots: ['p1', 'com', 'com', 'com'], teams: [0, 0, 1, 1], levels: [null, null, null, null], hp: [1, 1, 1, 1], dmg: [1, 1, 1, 1] });
  return registry.get('team');
}

export const tagOf = (setup, i) => TAGS[setup.slots[i]];

// Số người mỗi phe có mặt, theo thứ tự phe: [2, 1, 1]
export function sizes(setup) {
  const n = [0, 0, 0, 0];
  setup.slots.forEach((k, i) => k !== 'empty' && n[setup.teams[i]]++);
  return n.filter(Boolean);
}
export const isReady = (setup) => sizes(setup).length > 1;

// Có hệ số riêng: một mình một phe, và phe nào đó đông hơn
export function isOutnumbered(setup, i) {
  if (setup.slots[i] === 'empty') return false;
  const mates = setup.slots.filter((k, n) => k !== 'empty' && setup.teams[n] === setup.teams[i]).length;
  return mates === 1 && isReady(setup) && Math.max(...sizes(setup)) > 1;
}

// Đổi ô i sang loại kế tiếp (d = 1) hay loại trước (d = -1). Người 1, người 2, ô trống đang ở ô khác thì hai ô đổi cho nhau.
// Chỉ có một người thật thì luôn là người 1
export function stepSlot(setup, i, d) {
  const old = setup.slots;
  for (let k = 1; k < KINDS.length; k++) {
    const kind = KINDS[(KINDS.indexOf(old[i]) + d * k + KINDS.length * k) % KINDS.length];
    const slots = [...old];
    const at = kind === 'com' ? -1 : old.indexOf(kind);
    if (at >= 0) slots[at] = old[i];
    slots[i] = kind;
    if (!slots.includes('p1') && slots.includes('p2')) slots[slots.indexOf('p2')] = 'p1';
    if (slots.every((q, n) => q === old[n])) continue;
    setup.slots = slots;
    return;
  }
}

const ring = (list, v, d) => list[(list.indexOf(v) + d + list.length) % list.length];
export const levelOf = (setup, i, settings) => setup.levels[i] || settings.level;
export const stepSlotLevel = (setup, i, d, settings) => (setup.levels[i] = ring(LEVELS, levelOf(setup, i, settings), d));
export const stepTeam = (setup, i, d) => (setup.teams[i] = ring([0, 1, 2, 3], setup.teams[i], d));
export const stepMul = (setup, key, i, d) => (setup[key][i] = ring(MULTIPLIERS, setup[key][i], d));

// Lần lượt chọn nhân vật: người 1, người 2, rồi các máy từ trái sang phải. Đây cũng là thứ tự trong trận (người thật đứng đầu để giữ joystick, phím của mình)
export const pickOrder = (setup) => [...['p1', 'p2'].map((k) => setup.slots.indexOf(k)).filter((i) => i >= 0), ...setup.slots.flatMap((k, i) => (k === 'com' ? [i] : []))];

// Dữ liệu cho StageScene và GameScene. chars: id nhân vật theo pickOrder
export function toMatch(setup, chars, settings) {
  const order = pickOrder(setup);
  const mul = (key) => order.map((i) => (isOutnumbered(setup, i) ? setup[key][i] : 1));
  return {
    chars, mode: 'team', levels: order.map((i) => levelOf(setup, i, settings)),
    team: { sides: order.map((i) => setup.teams[i]), coms: order.map((i) => setup.slots[i] === 'com'), tags: order.map((i) => tagOf(setup, i)), hp: mul('hp'), dmg: mul('dmg') },
  };
}

// Chỗ xuất phát của từng người: { x, face }. Các phe trải đều giữa hai chỗ xuất phát của map (def.spawns), theo thứ tự phe từ trái sang phải; cả phe đứng quanh chỗ của phe.
// Map có hố chông giữa sân (def.pit): đứng hết trên hai bờ, phe khác nhau cách xa hơn đồng đội
const MATE_GAP = 150;
const TEAM_GAP = 260;
export function spawnSpots(def, sides) {
  const [a, b] = def.spawns;
  const mid = (a + b) / 2;
  const teams = [...new Set(sides)].sort();
  const homes = teams.map((_, k) => a + ((b - a) * k) / Math.max(1, teams.length - 1));
  const out = sides.map((side, i) => {
    const mates = sides.flatMap((s, k) => (s === side ? [k] : []));
    const home = homes[teams.indexOf(side)];
    return { x: home + (mates.indexOf(i) - (mates.length - 1) / 2) * MATE_GAP, face: home > mid ? -1 : 1, side };
  });
  if (!def.pit || sides.length < 3) return out;
  for (const face of [1, -1]) {
    const bank = out.filter((q) => q.face === face).sort((p, q) => (q.x - p.x) * face); // từ mép hố ra ngoài
    let x = face > 0 ? a : b;
    bank.forEach((q, k) => {
      if (k) x -= face * (q.side === bank[k - 1].side ? MATE_GAP : TEAM_GAP);
      q.x = x;
    });
  }
  return out;
}

// Màn chọn nhân vật của chế độ này
export const pickScene = (mode) => (mode === 'team' ? 'TeamPickScene' : 'SelectScene');
