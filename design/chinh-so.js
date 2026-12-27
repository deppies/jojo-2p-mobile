// Trang chỉnh số liệu (chỉ dùng với `npm run dev`): game ở giữa, khối TUNE của hai nhân vật đang đấu ở hai bên, nút thử ở dưới.
// Đổi số là trận đang chạy dùng ngay số mới; "Lưu vào file" ghi vào src/moves/<tên>.js (tools/tune-server.js).
// Hai nút ở thanh dưới mở bảng nổi: "Luật chung" (src/rules.js, id 'rules') và "Thông số map" (cơ chế của map đang chọn, src/stages/<tên>.js, id 'map-<tên>').
// Nhân vật nào có `tune`, cơ chế map nào có `tunes: { <tên file>: TUNE }` trong khai báo thì tự hiện ở đây, không phải khai báo thêm.
import '../src/main.js';
import { CHARACTERS } from '../src/characters.js';
import { STAGES } from '../src/stages/index.js';
import { LEVELS as GAME_LEVELS } from '../src/settings.js';
import { STYLES } from './may-thu.js';
import { TUNE as RULES } from '../src/rules.js';
import { setQuiet } from '../src/audio/engine.js';
import { startSkip } from './xem-ket-qua.js';

const game = window.game;
const $ = (sel) => document.querySelector(sel);
const el = (tag, props = {}, ...kids) => {
  const e = Object.assign(document.createElement(tag), props);
  for (const k of kids) if (k != null) e.append(k);
  return e;
};

// Chú thích chung cho những tên hay gặp (file không ghi chú riêng thì dùng cái này)
const COMMON = {
  damage: 'máu bị trừ (máu gốc: life.hp ở Luật chung)',
  knock: 'lực hất văng',
  cooldown: 'hồi chiêu (ms)',
  duration: 'người dùng bận bấy lâu (ms)',
  windup: 'lấy đà (ms)',
  active: 'còn tính trúng trong bấy lâu (ms)',
  lag: 'nghỉ sau đòn (ms)',
  recover: 'thu về sau đòn (ms)',
  lock: 'tung lúc đang Cell Lock: ghì thêm bấy lâu (ms)',
  range: 'máy chỉ tung khi đối thủ trong tầm này',
  speed: 'tốc độ',
  size: 'cỡ (bán kính)',
};

const LEVELS = [...GAME_LEVELS, ...Object.keys(STYLES)]; // các mức trong game và 3 kiểu máy chỉ để test

// ---------- Trạng thái ----------
const state = {
  chars: ['westwood', 'sale'],
  mode: 'cvc',
  stage: 'classic',
  levels: ['normal', 'normal'], // mức khó của máy ở mỗi bên
  speed: 1,
  paused: false,
  step: 0,
  testing: false, // winRate đang chạy
  hitbox: false,
  reach: false,
  lockHp: false,
  noKnock: false, // trúng đòn không bị đánh bay hay đẩy lùi
  freezeShots: false, // vật bay treo tại chỗ
  noCd: false, // không phải hồi chiêu
  open: { 0: 'basic', 1: 'basic', rules: null, map: null }, // ô đang mở ở mỗi bên và mỗi bảng nổi ('nhóm trong TUNE', null: đóng hết)
  pops: { rules: false, map: false }, // bảng nổi nào đang hiện
};
const saved = {}; // id nhân vật -> { 'basic.damage': số đang nằm trong file }
const notes = {}; // id nhân vật -> { đường dẫn: chú thích }
const charOf = (id) => CHARACTERS.find((c) => c.id === id);
const MAPS = {}; // 'map-<tên file>' -> TUNE của cơ chế map (một map có thể có nhiều file)
for (const s of STAGES) for (const [f, t] of Object.entries(s.gimmick?.tunes || {})) MAPS['map-' + f] = t;
const stageOf = () => STAGES.find((s) => s.id === state.stage);
const mapIds = () => Object.keys(stageOf()?.gimmick?.tunes || {}).map((f) => 'map-' + f); // của map đang chọn
const tuneOf = (id) => (id === 'rules' ? RULES : MAPS[id] || charOf(id)?.tune);
const fileOf = (id) => (id === 'rules' ? 'src/rules.js' : MAPS[id] ? `src/stages/${id.slice(4)}.js` : `src/moves/${id}.js`);
// Mọi khối số đang chỉnh được. Đổi sang map khác thì số map cũ vừa sửa vẫn còn trong danh sách chờ lưu
const tuneIds = () => [...new Set(state.chars), 'rules', ...Object.keys(MAPS)];
const scene = () => game.scene.getScene('GameScene');
const inMatch = () => game.scene.isActive('GameScene') || game.scene.isActive('PauseScene');

// Đọc/ghi một số trong TUNE theo đường dẫn 'basic.damage'
const getAt = (o, p) => p.split('.').reduce((a, k) => a?.[k], o);
function setAt(o, p, v) {
  const ks = p.split('.');
  const last = ks.pop();
  ks.reduce((a, k) => a[k], o)[last] = v;
}
// Mọi số trong TUNE: [['basic.damage', 4], ...] theo đúng thứ tự trong file
function leaves(o, pre = '') {
  const out = [];
  for (const [k, v] of Object.entries(o)) {
    const p = pre ? pre + '.' + k : k;
    if (typeof v === 'number') out.push([p, v]);
    else if (v && typeof v === 'object' && !Array.isArray(v)) out.push(...leaves(v, p));
  }
  return out;
}

async function loadInfo(id) {
  if (saved[id] || !tuneOf(id)) return;
  try {
    const r = await fetch('/__tune/info?file=' + id);
    const j = await r.json();
    saved[id] = j.values || {};
    notes[id] = j.notes || {};
  } catch {
    saved[id] = Object.fromEntries(leaves(tuneOf(id)));
    notes[id] = {};
  }
}

const unsaved = (id) => {
  const t = tuneOf(id);
  return t ? leaves(t).filter(([p, v]) => saved[id] && p in saved[id] && saved[id][p] !== v) : [];
};

// ---------- Bảng số hai bên ----------
function renderSide(side) {
  const box = $('#p' + (side + 1));
  const id = state.chars[side];
  const ch = charOf(id);
  box.innerHTML = '';
  const color = side ? '#ff5a5a' : '#4aa8ff';
  box.append(el('h2', {}, el('span', { className: 'dot', style: `background:${color}` }), side ? 'NGƯỜI 2' : 'NGƯỜI 1'));
  const pickChar = el('select', { title: 'Nhân vật (bấm Trận mới để đổi người trong trận)' });
  for (const c of CHARACTERS) pickChar.append(el('option', { value: c.id, textContent: c.name, selected: c.id === id }));
  pickChar.onchange = async () => {
    state.chars[side] = pickChar.value;
    state.open[side] = 'basic';
    await loadInfo(pickChar.value);
    newMatch();
  };
  box.append(pickChar);

  if (!ch.tune) {
    box.append(el('div', { className: 'empty', textContent: `${ch.name} chưa có khối TUNE (chưa có chiêu riêng).` }));
    return;
  }
  boxes(box, movesOf(id, ch).map((m) => ({ id, ...m })), side, () => renderSide(side));
}

// Mỗi nhóm số trong TUNE là một ô: đánh thường, các chiêu đặc biệt theo thứ tự ô chiêu, rồi các nhóm còn lại (nội tại, bẫy...)
function movesOf(id, ch) {
  const N = notes[id] || {};
  const list = [];
  const add = (key, tag, title) => ch.tune[key] && !list.some((m) => m.key === key) && list.push({ key, tag, title });
  add('basic', 'Thường', ch.basic.name);
  ch.specials.forEach((s, i) => add(Object.keys(ch.tune).find((k) => ch.tune[k] === s.tune), String(i + 1), s.name));
  for (const k of Object.keys(ch.tune)) add(k, 'Khác', (N[k] || k).split(/[:(.]/)[0].trim());
  return list;
}

// Các ô gập mở của hai cột và hai bảng nổi. where: 0, 1 (cột), 'rules', 'map'; list: [{ id, key, tag, title }]
// Bấm một ô thì số của nó hiện ra ngay bên dưới, ô đang mở tự đóng; bấm lại thì đóng
function boxes(box, list, where, redraw) {
  for (const m of list) {
    const me = typeof where === 'number' ? m.key : m.id + '.' + m.key; // map có hai file thì tên nhóm có thể trùng
    const open = state.open[where] === me;
    const head = el('button', { className: 'move' + (open ? ' on' : ''), type: 'button' },
      m.tag ? el('span', { className: 'tag', textContent: m.tag }) : null, el('span', { className: 'name', textContent: m.title }), el('span', { className: 'count' }), el('span', { className: 'arrow', textContent: open ? '▾' : '▸' }));
    head.dataset.tune = m.id;
    head.dataset.group = m.key;
    head.setAttribute('aria-expanded', open);
    head.onclick = () => {
      state.open[where] = open ? null : me;
      const top = box.scrollTop;
      redraw();
      box.scrollTop = top;
      box.querySelector(`.move[data-tune="${m.id}"][data-group="${m.key}"]`).scrollIntoView({ block: 'nearest' });
    };
    box.append(head);
    if (open) {
      const body = el('div', { className: 'moveBody' });
      tuneRows(body, m.id, tuneOf(m.id), where, m.key);
      box.append(body);
    }
  }
  markBoxes();
}

// Ô nào có số đã đổi chưa lưu thì ghi số lượng lên ô, đang đóng cũng thấy
function markBoxes() {
  for (const b of document.querySelectorAll('.move')) {
    const n = unsaved(b.dataset.tune).filter(([p]) => p.split('.')[0] === b.dataset.group).length;
    const c = b.querySelector('.count');
    c.textContent = n || '';
    c.title = n ? `${n} số đã đổi, chưa lưu` : '';
  }
}

// Các dòng số của một nhóm trong khối TUNE (id: tên nhân vật, 'rules' hoặc 'map-<tên file>'); tên nhóm đã nằm trên ô
function tuneRows(box, id, tune, where, only) {
  const N = notes[id] || {};
  let group = null;
  for (const [p, v] of leaves(tune)) {
    const top = p.split('.')[0];
    if (top !== only) continue;
    if (top !== group) {
      group = top;
      if (N[top]) box.append(el('div', { className: 'group' }, el('small', { textContent: N[top] })));
    }
    const key = p.split('.').pop();
    const note = N[p] || COMMON[key] || '';
    const input = el('input', { type: 'number', value: v, step: 'any' });
    const reset = el('button', { textContent: '↺', title: 'Về số trong file' });
    const row = el('div', { className: 'row' }, el('label', { textContent: p.split('.').slice(1).join('.') || key }, note ? el('small', { textContent: note }) : null), input, reset);
    const mark = () => row.classList.toggle('changed', saved[id] && p in saved[id] && saved[id][p] !== getAt(tune, p));
    const syncOther = () => {
      if (typeof where === 'number' && state.chars[1 - where] === id) renderSide(1 - where); // hai bên cùng nhân vật
    };
    input.oninput = () => {
      const n = Number(input.value);
      if (input.value === '' || !Number.isFinite(n)) return;
      setAt(tune, p, n);
      mark();
      refreshStatus();
      syncOther();
    };
    reset.onclick = () => {
      setAt(tune, p, saved[id][p]);
      input.value = saved[id][p];
      mark();
      refreshStatus();
      syncOther();
    };
    row.dataset.path = p;
    mark();
    box.append(row);
  }
}

// ---------- Bảng nổi: Luật chung, Thông số map ----------
const POPS = {
  rules: {
    title: () => 'Luật chung',
    note: () => 'Áp dụng cho cả hai bên và mọi nhân vật. Máu gốc (life.hp) đổi từ trận mới.',
    ids: () => ['rules'],
  },
  map: {
    title: () => 'Thông số map: ' + (stageOf().name || stageOf().id),
    note: () => (mapIds().length ? 'Cơ chế của map đang chọn. Quãng chờ đang đếm dở thì từ lần sau mới theo số mới.' : 'Map này không có cơ chế nên không có số để chỉnh.'),
    ids: mapIds,
  },
};
const popBox = (which) => $('#pop-' + which);

function renderPop(which) {
  const box = popBox(which);
  box.hidden = !state.pops[which];
  buttons[which]?.classList.toggle('on', state.pops[which]);
  if (box.hidden) return;
  if (!box.style.top) box.style.bottom = $('#bar').offsetHeight + 10 + 'px'; // nằm ngay trên thanh nút (chưa bị kéo đi)
  const P = POPS[which];
  const x = el('button', { textContent: '✕', title: 'Đóng bảng', className: 'close' });
  x.onclick = () => togglePop(which);
  const head = el('div', { className: 'popHead', title: 'Kéo để dời bảng' }, el('b', { textContent: P.title() }), x);
  head.onpointerdown = (e) => dragPop(e, box);
  const body = el('div', { className: 'popBody' }, el('div', { className: 'empty', textContent: P.note() }));
  box.replaceChildren(head, body);
  const list = P.ids().flatMap((id) => Object.keys(tuneOf(id)).map((key) => ({ id, key, title: (notes[id]?.[key] || key).split(/[:(.]/)[0].trim() })));
  boxes(body, list, which, () => {
    const top = body.scrollTop;
    renderPop(which);
    box.querySelector('.popBody').scrollTop = top;
  });
}

function togglePop(which) {
  state.pops[which] = !state.pops[which];
  renderPop(which);
}

// Kéo thanh tên để dời bảng khỏi chỗ đang đánh nhau
function dragPop(e, box) {
  if (e.target.closest('button')) return;
  const r = box.getBoundingClientRect();
  const [dx, dy] = [e.clientX - r.left, e.clientY - r.top];
  const move = (m) => {
    box.style.left = Math.max(0, Math.min(innerWidth - r.width, m.clientX - dx)) + 'px';
    box.style.top = Math.max(0, Math.min(innerHeight - 60, m.clientY - dy)) + 'px';
    box.style.right = box.style.bottom = 'auto';
  };
  const up = () => {
    removeEventListener('pointermove', move);
    removeEventListener('pointerup', up);
    removeEventListener('pointercancel', up);
  };
  addEventListener('pointermove', move);
  addEventListener('pointerup', up);
  addEventListener('pointercancel', up);
}

const renderSides = () => {
  [0, 1].forEach(renderSide);
  Object.keys(POPS).forEach(renderPop);
};

// ---------- Thanh nút ----------
const buttons = {};
// Tính thẳng trận đang chạy tới kết quả. Khoá máu thì trận không bao giờ hết nên phải tắt
function skipNow() {
  const g = scene();
  if (!g || state.testing) return;
  state.lockHp = false;
  if (state.paused) togglePause();
  if (game.scene.isActive('PauseScene')) game.scene.stop('PauseScene');
  if (g.scene.isPaused()) g.scene.resume();
  refreshButtons();
  startSkip(g);
}

function bar() {
  const b = $('#bar');
  const btn = (key, text, title, fn) => {
    const x = el('button', { textContent: text, title });
    x.onclick = fn;
    buttons[key] = x;
    b.append(x);
    return x;
  };
  const sep = () => b.append(el('span', { className: 'sep' }));

  const mode = el('select', { title: 'Ai điều khiển' });
  for (const [v, t] of [['cvc', 'COM VS COM'], ['com', 'Người 1 vs máy'], ['pvp', '2 người (bàn phím)']]) mode.append(el('option', { value: v, textContent: t, selected: v === state.mode }));
  mode.onchange = () => {
    state.mode = mode.value;
    newMatch();
    refreshButtons();
  };
  const stage = el('select', { title: 'Map' });
  for (const s of STAGES) stage.append(el('option', { value: s.id, textContent: s.name || s.id, selected: s.id === state.stage }));
  stage.onchange = () => {
    state.stage = stage.value;
    state.open.map = null;
    newMatch();
  };
  const levels = [0, 1].map((i) => {
    const pick = el('select', { title: `Mức khó của máy cầm người ${i + 1} (số ở Luật chung: comEasy, comNormal, comHard)` });
    for (const v of LEVELS) pick.append(el('option', { value: v, textContent: `Máy ${i + 1}: ${v.toUpperCase()}`, selected: v === state.levels[i] }));
    pick.onchange = () => {
      state.levels[i] = pick.value;
      newMatch();
    };
    return pick;
  });
  b.append(mode, stage, ...levels);
  btn('new', 'Trận mới', 'Bắt đầu lại trận với nhân vật, map và chế độ đang chọn', newMatch);
  btn('instant', 'Instant result', 'COM VS COM: vào trận mới và tính thẳng tới kết quả, không chiếu trận', () => {
    newMatch();
    skipNow();
  });
  btn('skip', 'Skip to result', 'COM VS COM: tính thẳng từ lúc này của trận đang chạy tới kết quả', skipNow);
  sep();
  btn('pause', '⏸ Dừng', 'Dừng / chạy tiếp (Space khi không gõ số)', togglePause);
  btn('step', '+1 khung', 'Đang dừng: chạy thêm đúng một khung hình (1/60 giây) để xem từng động tác', () => {
    if (!state.paused) togglePause();
    state.step++;
  });
  for (const s of [1, 0.5, 0.25, 0.1]) btn('speed' + s, '×' + s, 'Tốc độ trận', () => setSpeed(s));
  const fast = el('input', { type: 'number', id: 'speed', min: 0.1, max: MAX_SPEED, step: 'any', value: state.speed, title: `Tốc độ trận gấp mấy lần: gõ 2, 3, 5... (tối đa ${MAX_SPEED}) rồi Enter` });
  fast.onchange = () => setSpeed(Number(fast.value));
  b.append(el('label', { className: 'speed' }, 'Tốc độ ×', fast), el('span', { id: 'realSpeed' }));
  sep();
  btn('hitbox', 'Hộp va chạm', 'Hiện khung vật lý của người và vật', toggleHitbox);
  btn('reach', 'Tầm đánh', 'Vẽ đúng các điểm và vòng mà game dùng để tính đòn trúng hay trượt', toggleReach);
  btn('heal', 'Đầy máu', 'Hồi đầy máu cả hai', () => eachFighter((f) => (f.hp = f.maxHp)));
  btn('lock', 'Khoá máu', 'Không ai chết: máu luôn đầy, đánh bao lâu cũng được', () => {
    state.lockHp = !state.lockHp;
    refreshButtons();
  });
  btn('knock', 'Tắt knockback', 'Trúng đòn vẫn mất máu và khựng, nhưng không bị đánh bay hay đẩy lùi', () => {
    state.noKnock = !state.noKnock;
    refreshButtons();
  });
  btn('shots', 'Freeze projectile', 'Đạn, dao, thiên thạch, sỏi... treo tại chỗ, không trúng ai; bấm lại thì bay tiếp', () => {
    state.freezeShots = !state.freezeShots;
    refreshButtons();
  });
  btn('cd', 'No cooldown', 'Đánh thường và mọi chiêu của cả hai bên không phải hồi; động tác thu về và luật riêng của chiêu vẫn còn', () => {
    state.noCd = !state.noCd;
    refreshButtons();
  });
  sep();
  btn('rules', 'Luật chung', 'Máu, chạy nhảy, trúng đòn, mức khó của máy... chung cho mọi nhân vật (src/rules.js)', () => togglePop('rules'));
  btn('map', 'Thông số map', 'Số của cơ chế map đang chọn (src/stages)', () => togglePop('map'));
  sep();
  btn('revert', 'Về số trong file', 'Bỏ hết số vừa đổi chưa lưu', revertAll);
  btn('save', 'Lưu vào file', 'Ghi các số đã đổi vào src/moves/<tên>.js, src/rules.js và src/stages/<tên>.js', saveAll).classList.add('save');
  b.append(el('span', { id: 'status' }));
  refreshButtons();
}

function refreshButtons() {
  buttons.pause.textContent = state.paused ? '▶ Chạy' : '⏸ Dừng';
  buttons.pause.classList.toggle('on', state.paused);
  for (const s of [1, 0.5, 0.25, 0.1]) buttons['speed' + s].classList.toggle('on', state.speed === s);
  $('#speed').value = state.speed;
  buttons.hitbox.classList.toggle('on', state.hitbox);
  buttons.reach.classList.toggle('on', state.reach);
  buttons.lock.classList.toggle('on', state.lockHp);
  buttons.knock.classList.toggle('on', state.noKnock);
  buttons.cd.classList.toggle('on', state.noCd);
  buttons.instant.disabled = buttons.skip.disabled = state.mode !== 'cvc';
  buttons.shots.classList.toggle('on', state.freezeShots);
}

function refreshStatus() {
  const ids = tuneIds();
  const n = ids.reduce((a, id) => a + unsaved(id).length, 0);
  const s = $('#status');
  s.textContent = n ? `${n} số đã đổi, chưa lưu` : 'Số trong trận = số trong file';
  s.classList.toggle('warn', n > 0);
  buttons.save.disabled = !n;
  buttons.revert.disabled = !n;
  markBoxes();
}

function revertAll() {
  for (const id of tuneIds()) {
    const t = tuneOf(id);
    if (t) for (const [p] of unsaved(id)) setAt(t, p, saved[id][p]);
  }
  renderSides();
  refreshStatus();
}

// Trước khi ghi: hiện mọi số đã đổi (file, tên số, số cũ → số mới), bấm Xác nhận mới ghi
function confirmSave(groups) {
  return new Promise((done) => {
    const rows = [];
    for (const [id, list] of groups) {
      for (const [p, v] of list) {
        rows.push(el('tr', {}, el('td', { textContent: fileOf(id) }), el('td', { textContent: p }), el('td', { className: 'num', textContent: saved[id][p] }), el('td', { textContent: '→' }), el('td', { className: 'num new', textContent: v })));
      }
    }
    const ok = el('button', { className: 'ok', textContent: 'Xác nhận, ghi vào file' });
    const no = el('button', { textContent: 'Huỷ' });
    const box = el('div', { className: 'modal' },
      el('div', { className: 'dialog' },
        el('h3', { textContent: `Ghi ${rows.length} số vào file?` }),
        el('table', {}, el('thead', {}, el('tr', {}, ...['File', 'Số', 'Cũ', '', 'Mới'].map((t) => el('th', { textContent: t })))), el('tbody', {}, ...rows)),
        el('div', { className: 'buttons' }, no, ok)));
    const close = (v) => {
      box.remove();
      document.removeEventListener('keydown', key, true);
      done(v);
    };
    const key = (e) => {
      if (e.key === 'Escape') close(false);
    };
    ok.onclick = () => close(true);
    no.onclick = () => close(false);
    box.onclick = (e) => e.target === box && close(false);
    document.addEventListener('keydown', key, true);
    document.body.append(box);
    no.focus();
  });
}

async function saveAll() {
  const s = $('#status');
  const groups = tuneIds().map((id) => [id, unsaved(id)]).filter(([, l]) => l.length);
  if (!groups.length) return;
  const wasPaused = state.paused;
  state.paused = true; // dừng trận trong lúc xem lại
  refreshButtons();
  const yes = await confirmSave(groups);
  state.paused = wasPaused;
  refreshButtons();
  if (!yes) {
    s.textContent = 'Đã huỷ, chưa ghi gì';
    return;
  }
  const done = [];
  for (const [id, list] of groups) {
    try {
      const r = await fetch('/__tune/save', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ file: id, values: Object.fromEntries(list) }) });
      const j = await r.json();
      if (!j.ok) throw new Error(j.error);
      for (const [p, v] of list) saved[id][p] = v;
      done.push(`${fileOf(id).split('/').pop()}: ${j.changed} số`);
    } catch (e) {
      s.textContent = 'Lưu lỗi: ' + e.message;
      return;
    }
  }
  renderSides();
  refreshStatus();
  if (done.length) s.textContent = 'Đã lưu ' + done.join(', ');
}

// ---------- Điều khiển trận ----------
function newMatch() {
  for (const s of game.scene.getScenes(true)) game.scene.stop(s.scene.key);
  game.scene.start('GameScene', { chars: [...state.chars], mode: state.mode, stage: state.stage, levels: [...state.levels] });
  state.paused = false;
  refreshButtons();
  renderSides();
  refreshStatus();
}

function eachFighter(fn) {
  const g = scene();
  if (inMatch() && g?.fighters) g.fighters.forEach(fn);
}

function togglePause() {
  state.paused = !state.paused;
  refreshButtons();
}

const MAX_SPEED = 100;
function setSpeed(s) {
  if (s > 0) state.speed = Math.min(MAX_SPEED, Math.max(0.1, s)); // gõ sai thì giữ tốc độ cũ
  $('#realSpeed').textContent = '';
  refreshButtons();
}

function toggleHitbox() {
  state.hitbox = !state.hitbox;
  drawHitbox();
  refreshButtons();
}
function toggleReach() {
  state.reach = !state.reach;
  const g = scene();
  if (g) g.reachOn = state.reach;
  drawHitbox();
  refreshButtons();
}

// Tầm đánh: đỏ là đòn đang có hiệu lực, cam là tầm chờ hay tầm khoá, hồng là bẫy Kinetic Punch.
// Xanh dương là phần thân bị đánh trúng được (đầu, thân, đùi, cẳng chân; tay không tính) và Stand đang hiện ra.
// Ống tròn từ (x0, y0) tới (x1, y1), bán kính r
function drawSeg(x0, y0, x1, y1, r) {
  const a = Math.atan2(y1 - y0, x1 - x0);
  const pts = [];
  for (let k = 0; k <= 10; k++) pts.push({ x: x1 + Math.cos(a - Math.PI / 2 + (k * Math.PI) / 10) * r, y: y1 + Math.sin(a - Math.PI / 2 + (k * Math.PI) / 10) * r });
  for (let k = 0; k <= 10; k++) pts.push({ x: x0 + Math.cos(a + Math.PI / 2 + (k * Math.PI) / 10) * r, y: y0 + Math.sin(a + Math.PI / 2 + (k * Math.PI) / 10) * r });
  hb.fillPoints(pts, true);
  hb.strokePoints(pts, true);
}
const REACH_COLOR = { hit: 0xff3b3b, range: 0xffa030, trap: 0xff5ad8 };
function drawReach(g) {
  for (const s of g.reachShapes || []) {
    const col = REACH_COLOR[s.k] || 0xff3b3b;
    hb.lineStyle(2, col, 0.95);
    hb.fillStyle(col, s.k === 'range' ? 0.06 : 0.2);
    if (s.seg) drawSeg(...s.seg);
    else if (s.c) {
      hb.fillCircle(s.c[0], s.c[1], s.c[2]);
      hb.strokeCircle(s.c[0], s.c[1], s.c[2]);
    } else if (s.box) {
      const [x0, y0, x1, y1] = s.box;
      hb.fillRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0));
      hb.strokeRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0));
    } else {
      const v = s.poly || s.body?.vertices;
      if (!v) continue;
      hb.lineStyle(3, col, 1);
      hb.beginPath();
      hb.moveTo(v[0].x, v[0].y);
      for (let k = 1; k < v.length; k++) hb.lineTo(v[k].x, v[k].y);
      hb.closePath();
      hb.fillPath();
      hb.strokePath();
    }
  }
  const now = g.now;
  for (const f of g.fighters || []) {
    hb.lineStyle(2, 0x4aa8ff, 0.9);
    hb.fillStyle(0x2b7bff, 0.12);
    for (const s of f.bodyShape()) drawSeg(...s);
    for (const q of f.standBody(now)) hb.strokeCircle(q.x, q.y, 18);
  }
}

// Khung vật lý: xanh lá là thân người và vật bay, vàng là đất và tường, hồng là vùng cảm ứng
let hb = null;
function drawHitbox() {
  const g = scene();
  if (!inMatch() || !g?.matter?.world || !g.uiCam) return;
  if (!hb || hb.scene !== g || !hb.active) {
    hb = g.add.graphics().setDepth(2000);
    hb.cameraFilter = g.uiCam.id | g.bgCam.id; // chỉ vẽ ở camera trận để đi theo nhân vật
    if (!g.tuneHooked) {
      // scene được dùng lại cho mọi trận, nên chỉ móc một lần
      g.tuneHooked = true;
      g.events.on('postupdate', drawHitbox); // vẽ lại sau vật lý, trước khi lên hình
    }
  }
  hb.clear();
  if (state.reach) drawReach(g);
  if (!state.hitbox) return;
  for (const body of g.matter.world.localWorld.bodies) {
    for (const part of body.parts.length > 1 ? body.parts.slice(1) : body.parts) {
      const col = part.isSensor ? 0xff4af0 : body.isStatic ? 0xffd84a : 0x00ff88;
      const v = part.vertices;
      hb.lineStyle(2, col, 0.9);
      hb.fillStyle(col, 0.15);
      hb.beginPath();
      hb.moveTo(v[0].x, v[0].y);
      for (let k = 1; k < v.length; k++) hb.lineTo(v[k].x, v[k].y);
      hb.closePath();
      hb.fillPath();
      hb.strokePath();
    }
  }
}

// Mỗi khung hình trước khi game chạy: khoá máu, dọn hình đo của khung trước
function beforeStep() {
  const g = scene();
  if (!inMatch() || !g?.fighters) return;
  g.reachOn = state.reach;
  g.noKnock = state.noKnock;
  g.freezeShots = state.freezeShots;
  g.reachShapes = []; // hình đo của khung trước đã vẽ xong; khung này đo lại từ đầu
  if ((state.reach || state.hitbox) && (!hb || hb.scene !== g || !hb.active)) drawHitbox(); // trận mới: tạo lại lớp vẽ
  if (state.lockHp) for (const f of g.fighters) if (f.hp > 0) f.hp = f.maxHp;
  if (state.noCd) {
    for (const f of g.fighters) {
      f.basicReadyAt = Math.min(f.basicReadyAt, g.now);
      f.readyAts = f.readyAts.map((t) => Math.min(t, g.now));
    }
  }
}

// ---------- Vòng lặp và tốc độ ----------
// Trang này tự giữ đồng hồ của game: mỗi khung hình là đúng 1/60 giây, chạy nhanh thì tính nhiều khung cho một lần vẽ,
// chạy chậm thì bỏ bớt lần chạy. Vật lý và hiệu ứng (tween) cũng theo đồng hồ này nên ở tốc độ nào trận cũng diễn ra như nhau.
const FRAME = 1000 / 60;
const BUDGET = 30; // mỗi lần vẽ chỉ tính tối đa bấy lâu (ms), máy không kịp thì chạy chậm hơn số đã nhập chứ không treo trang
const clock = { t: 0, delta: 0, n: 0, run: null };

// Chạy một khung. draw = false: tính đủ vật lý, đòn đánh, máy đấu nhưng không vẽ
function tick(delta, draw) {
  for (const s of game.scene.scenes) {
    const tw = s.sys.tweens;
    if (tw && !tw.tuneClock) {
      tw.tuneClock = true;
      tw.getDelta = () => clock.delta; // tween của Phaser vốn chạy theo giờ thật
    }
  }
  clock.delta = delta;
  const runner = scene()?.matter?.world?.runner;
  if (runner) {
    // Bộ chạy vật lý tự đo giờ và lấy trung bình các khung trước: đổi tốc độ hay vào trận mới thì nó còn nhớ nhịp cũ
    runner.timeLastTick = clock.t;
    if (delta === FRAME) runner.frameDeltaHistory.length = 0;
  }
  clock.t += delta;
  game.loop.time = clock.t;
  beforeStep();
  if (draw) return clock.run(clock.t, delta);
  const ev = game.events;
  ev.emit('prestep', clock.t, delta);
  ev.emit('step', clock.t, delta);
  // Dựng hình tốn gấp mấy lần tính trận: khung không lên màn hình thì chỉ dựng 1 trong 6 khung
  // (vẫn phải dựng, vì map Bohemian Rhapsody đặt f.wolf lúc vẽ; hụt vài khung không đổi kết quả)
  const g = scene();
  const skip = g && ++clock.n % 6 !== 0;
  if (skip) g.drawAll = () => {};
  try {
    game.scene.update(clock.t, delta);
  } finally {
    if (skip) delete g.drawAll;
  }
  ev.emit('poststep', clock.t, delta);
  game.scene.isProcessing = false; // bình thường bước vẽ làm việc này
}

function hookLoop() {
  const loop = game.loop;
  clock.run = loop.callback;
  clock.t = loop.time;
  let acc = 0;
  let from = performance.now(); // đo tốc độ thật, nửa giây một lần
  let done = 0;
  let last = from; // giờ thật của lần chạy trước (delta của Phaser đã bị làm mượt, máy yếu thì sai)
  loop.callback = (_, delta) => {
    const gone = Math.min(100, performance.now() - last);
    last = performance.now();
    if (state.testing) return; // winRate đang tự chạy trận
    if (state.paused) {
      acc = done = 0;
      from = performance.now();
      if (state.step > 0) {
        state.step--;
        tick(FRAME, true);
      }
      return;
    }
    if (state.speed === 1) {
      acc = 0;
      done += delta;
      tick(delta, true);
    } else {
      acc += (gone * state.speed) / FRAME;
      const stop = performance.now() + BUDGET;
      while (acc >= 1) {
        acc -= 1;
        if (acc >= 1 && performance.now() > stop) acc = 0; // không kịp: bỏ phần còn lại
        done += FRAME;
        tick(FRAME, acc < 1);
      }
    }
    const now = performance.now();
    if (now - from > 500) {
      showSpeed(done / (now - from));
      from = now;
      done = 0;
    }
  };
}

// Tốc độ nhanh mà máy không theo kịp thì ghi tốc độ thật bên cạnh ô nhập
function showSpeed(real) {
  const late = state.speed > 1 && real < state.speed * 0.9;
  $('#realSpeed').textContent = late ? `thực tế ×${real.toFixed(1)}` : '';
}

// Đo tỉ lệ thắng, gõ trong Console: await winRate('sale', 'ringo', { matches: 20, stage: 'classic' })
// levels: mức khó của a và b, ví dụ ['hard', 'easy'].
// Máy đấu máy, chạy nhanh hết mức, không vẽ, dùng số đang có trên trang; đổi bên sau mỗi trận. limit: quá bấy nhiêu giây trong trận thì tính hoà.
window.winRate = async (a, b, { matches = 20, stage = 'classic', limit = 180, levels = ['normal', 'normal'] } = {}) => {
  for (const id of [a, b]) if (!charOf(id)) throw new Error('Không có nhân vật ' + id);
  if (!STAGES.some((s) => s.id === stage)) throw new Error('Không có map ' + stage);
  if (levels.length !== 2 || levels.some((v) => !LEVELS.includes(v))) throw new Error('levels phải là hai mức trong: ' + LEVELS.join(', '));
  if (state.testing) throw new Error('Đang đo dở');
  const old = { chars: state.chars, mode: state.mode, stage: state.stage, levels: state.levels, lockHp: state.lockHp, noKnock: state.noKnock, freezeShots: state.freezeShots, noCd: state.noCd };
  const out = { a, b, stage, matches, winA: 0, winB: 0, draw: 0, seconds: 0 }; // seconds: một trận dài trung bình bấy nhiêu giây
  const pipe = new MessageChannel(); // nhường trình duyệt giữa chừng; setTimeout bị kìm lại khi tab ẩn
  const rest = () => new Promise((ok) => {
    pipe.port1.onmessage = ok;
    pipe.port2.postMessage(0);
  });
  state.testing = true;
  setQuiet(true); // trận chạy nhanh hết mức: tắt tiếng
  Object.assign(state, { mode: 'cvc', stage, lockHp: false, noKnock: false, freezeShots: false, noCd: false });
  try {
    for (let i = 0; i < matches; i++) {
      const flip = i % 2 === 1;
      state.chars = flip ? [b, a] : [a, b];
      state.levels = flip ? [levels[1], levels[0]] : [...levels];
      newMatch();
      $('#status').textContent = `Đo ${i}/${matches}: ${a} ${out.winA} – ${out.winB} ${b}`;
      const g = scene();
      let won = -1;
      g.endMatch = function (winner) {
        if (!this.over && !this.rewind) won = this.fighters.indexOf(winner);
        return Object.getPrototypeOf(this).endMatch.call(this, winner);
      };
      let t = 0;
      let stop = performance.now() + 40;
      while (won < 0 && t < limit * 1000) {
        if (game.scene.isActive('PauseScene') || g.scene.isPaused()) {
          game.scene.stop('PauseScene'); // chuyển sang tab khác thì trận tự tạm dừng
          g.scene.resume();
        }
        tick(FRAME, false);
        t += FRAME;
        if (performance.now() > stop) {
          await rest();
          stop = performance.now() + 40;
        }
      }
      delete g.endMatch;
      out.seconds += t / 1000 / matches;
      if (won < 0) out.draw++;
      else if ((won === 0) !== flip) out.winA++;
      else out.winB++;
    }
  } finally {
    delete scene().endMatch;
    pipe.port1.close();
    state.testing = false;
    setQuiet(false);
    Object.assign(state, old);
    newMatch();
  }
  out.seconds = Math.round(out.seconds);
  return out;
};

// Đang gõ số trong ô thì phím không tới game (mũi tên, A/D... không điều khiển nhân vật); Space để dừng/chạy khi không gõ
// Gõ xong bấm Enter (hay Esc), chọn xong một ô chọn, bấm một nút, hay bấm vào bất kỳ chỗ nào khác (kể cả khung game):
// thôi giữ bàn phím, phím lại điều khiển nhân vật.
const release = () => {
  const a = document.activeElement;
  if (a && a !== document.body && a.matches('#app input, #app select, #app button')) a.blur();
};
document.addEventListener('pointerdown', (e) => {
  if (!e.target.closest('input, select, .dialog')) release(); // bắt ngay từ đầu, trước khi game kịp chặn cú bấm
}, true);
document.addEventListener('change', (e) => {
  if (e.target.matches('#app select')) setTimeout(release, 0);
}, true);
document.addEventListener('click', (e) => {
  if (e.target.closest('#app button')) setTimeout(release, 0);
}, true);
for (const id of ['#p1', '#p2', '#bar', '#pop-rules', '#pop-map']) {
  for (const type of ['keydown', 'keyup']) {
    $(id).addEventListener(type, (e) => {
      if (!e.target.matches('input, select')) return;
      e.stopPropagation();
      if (type === 'keydown' && e.target.matches('input') && (e.key === 'Enter' || e.key === 'Escape')) {
        e.preventDefault();
        e.target.blur();
      }
    });
  }
}
document.addEventListener('keydown', (e) => {
  if (e.code === 'Space' && !e.target.matches('input, select, button')) {
    e.preventDefault();
    togglePause();
  }
});

// ---------- Bắt đầu ----------
async function start() {
  await Promise.all([...CHARACTERS.map((c) => c.id), 'rules', ...Object.keys(MAPS)].map(loadInfo));
  bar();
  hookLoop();
  window.dispatchEvent(new Event('resize')); // khung game vừa ô giữa
  newMatch();
}
if (game.isBooted) start();
else game.events.once('ready', start);
