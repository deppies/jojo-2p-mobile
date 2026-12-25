// Trang tải mp3 từ link YouTube. Phần tải thật nằm ở tools/mp3-server.js (chỉ có khi `npm run dev`).
const $ = (id) => document.getElementById(id);
const MOST = 4; // tải cùng lúc bấy nhiêu, còn lại xếp hàng (trình duyệt chỉ mở 6 đường tới một máy chủ, phải chừa chỗ để nghe và xem danh sách)
const jobs = []; // { url, name, folder, state: 'wait' | 'run' | 'bad', box, note, bar, retry, abort }
const boxes = new Map(); // tên file -> ô đang hiện, giữ lại để đang nghe thì không bị ngắt khi có file mới

function status(text, kind = '') {
  $('status').textContent = text;
  $('status').className = kind;
}

// Mở từ internet: khoá nằm sau dấu # của link (không gửi kèm địa chỉ), đổi lấy cookie rồi xoá khỏi thanh địa chỉ
async function login() {
  const key = location.hash.slice(1);
  if (!key) return;
  history.replaceState(null, '', location.pathname);
  await fetch('/login', { method: 'POST', body: key });
}

async function refresh() {
  const res = await fetch('/__mp3/list');
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  $('missing').hidden = data.ready;
  $('open').hidden = data.remote;
  $('missing').innerHTML = 'Máy chưa cài ' + data.missing.join(' và ') + '. Mở PowerShell, chạy <code>winget install yt-dlp.yt-dlp</code> rồi tải lại trang này.';
  const first = !boxes.size;
  for (const name of boxes.keys()) if (!data.files.some((f) => f.name === name)) boxes.delete(name);
  const list = data.files.map(({ name, size }) => {
      if (boxes.has(name)) return boxes.get(name);
      const box = document.createElement('div');
      box.className = 'file';
      const info = document.createElement('small');
      info.textContent = ` ${(size / 1048576).toFixed(1)} MB`;
      const audio = document.createElement('audio');
      audio.controls = true;
      audio.preload = 'none';
      audio.src = '/tai-ve/' + name.split('/').map(encodeURIComponent).join('/');
      const save = document.createElement('a');
      save.href = audio.src;
      save.download = name.split('/').pop();
      save.textContent = 'Lưu về máy';
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'del';
      del.textContent = 'Xoá';
      del.setAttribute('aria-label', 'Xoá ' + name);
      del.onclick = () => remove(name, del);
      const [file, folder] = name.split('/').reverse();
      if (folder) box.append(Object.assign(document.createElement('b'), { textContent: folder + ' / ' }));
      box.append(file, info, audio, save, del);
      if (!first) box.classList.add('new');
      boxes.set(name, box);
      return box;
  });
  const old = [...$('files').children];
  if (!list.length) $('files').textContent = 'Chưa có file nào.';
  else if (!old.length) $('files').replaceChildren(...list);
  else {
    // Chỉ bỏ ô đã xoá và chèn ô mới: dời ô đang nghe thì tiếng bị ngắt
    for (const box of old) if (!list.includes(box)) box.remove();
    list.forEach((box, i) => {
      if (box !== $('files').children[i]) $('files').insertBefore(box, $('files').children[i] || null);
    });
  }
}

async function remove(name, button) {
  if (!confirm(`Xoá hẳn file này?\n\n${name}`)) return;
  button.disabled = true;
  try {
    const res = await fetch('/__mp3/delete', { method: 'POST', body: JSON.stringify({ name }) });
    if (!res.ok) throw new Error((await res.json()).error);
    status('Đã xoá: ' + name);
    await refresh();
  } catch (err) {
    button.disabled = false;
    status('Không xoá được: ' + err.message, 'bad');
  }
}

// ---------- Đang tải ----------
function addJob(url, name, folder = '', label = name || url) {
  const make = (tag, props) => Object.assign(document.createElement(tag), props);
  const job = { url, name, folder, state: 'wait', abort: null };
  job.box = make('div', { className: 'file', textContent: label });
  job.bar = make('progress', { max: 100 });
  job.note = make('small', {});
  job.retry = make('button', { type: 'button', textContent: 'Thử lại' });
  job.retry.onclick = () => {
    job.state = 'wait';
    pump();
  };
  const drop = make('button', { type: 'button', textContent: 'Huỷ' });
  drop.onclick = () => {
    removeJob(job);
    job.abort?.abort();
    pump();
  };
  const row = make('div', { className: 'row' });
  row.append(job.note, job.retry, drop);
  job.box.append(job.bar, row);
  jobs.push(job);
  $('jobs').append(job.box);
  pump();
}

function removeJob(job) {
  const i = jobs.indexOf(job);
  if (i >= 0) jobs.splice(i, 1);
  job.box.remove();
}

// Còn chỗ thì cho cái đang xếp hàng chạy, rồi vẽ lại trạng thái
function pump() {
  for (const job of jobs) if (job.state === 'wait' && jobs.filter((j) => j.state === 'run').length < MOST) run(job);
  for (const job of jobs) {
    if (job.state === 'wait') job.note.textContent = 'Đang xếp hàng...';
    job.box.classList.toggle('bad', job.state === 'bad');
    job.retry.hidden = job.state !== 'bad';
    job.bar.hidden = job.state !== 'run';
  }
  const active = jobs.filter((j) => j.state !== 'bad').length;
  $('jobsBox').hidden = !jobs.length;
  $('jobsTitle').textContent = active ? `Đang tải (${active})` : 'Chưa tải được';
}

async function run(job) {
  job.state = 'run';
  job.abort = new AbortController();
  job.bar.removeAttribute('value'); // chưa biết phần trăm: thanh chạy qua lại
  job.note.textContent = 'Đang tìm video...';
  let done = '';
  let error = '';
  const read = (msg) => {
    if (msg.percent !== undefined) {
      job.bar.value = msg.percent;
      job.note.textContent = `Đang tải ${Math.round(msg.percent)}%`;
    } else if (msg.step) {
      job.bar.removeAttribute('value');
      job.note.textContent = msg.step;
    } else if (msg.done) done = msg.done;
    else if (msg.error) error = msg.error;
  };
  try {
    const res = await fetch('/__mp3/get', { method: 'POST', body: JSON.stringify({ url: job.url, name: job.name, folder: job.folder }), signal: job.abort.signal });
    const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
    let rest = '';
    for (;;) {
      const { value, done: end } = await reader.read();
      const lines = (rest + (value || '')).split('\n');
      rest = end ? '' : lines.pop();
      for (const line of lines) if (line) read(JSON.parse(line));
      if (end) break;
    }
  } catch (err) {
    if (err.name === 'AbortError') return; // bấm Huỷ: ô đã bỏ rồi
    error = err.message;
  }
  if (done) {
    removeJob(job);
    status('Xong: ' + done, 'good');
    refresh().catch((err) => status('Lỗi: ' + err.message, 'bad'));
  } else {
    job.state = 'bad';
    job.note.textContent = 'Không tải được: ' + (error || 'mất kết nối giữa chừng');
  }
  pump();
}

// ---------- Playlist ----------
const watch = (id) => 'https://www.youtube.com/watch?v=' + id;
// Link có playlist không: { video: mã video đi kèm (link lấy lúc đang xem một bài trong playlist), hay null }
function listLink(text) {
  try {
    const u = new URL(text);
    if (!u.searchParams.get('list')) return null;
    return { video: u.searchParams.get('v') || (u.hostname === 'youtu.be' ? u.pathname.slice(1) : null) };
  } catch {
    return null;
  }
}

// Hiện danh sách bài cho chọn, bấm Tải thì mỗi bài thành một lượt tải trong hàng
async function openList(url, name, video) {
  const make = (tag, props) => Object.assign(document.createElement(tag), props);
  const box = make('div', { className: 'file' });
  const head = make('b', { textContent: 'Đang đọc playlist...' });
  const row = make('div', { className: 'row' });
  const note = make('small', {});
  const abort = new AbortController();
  const close = make('button', { type: 'button', textContent: 'Đóng' });
  close.onclick = () => {
    abort.abort();
    box.remove();
  };
  row.append(note);
  if (video) {
    const one = make('button', { type: 'button', textContent: 'Chỉ tải bài đang mở' });
    one.onclick = () => {
      close.onclick();
      addJob(watch(video), name);
    };
    row.append(one);
  }
  row.append(close);
  box.append(head, row);
  $('lists').append(box);
  try {
    const res = await fetch('/__mp3/playlist', { method: 'POST', body: JSON.stringify({ url }), signal: abort.signal });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    head.textContent = data.title;
    const songs = make('div', { className: 'songs' });
    const ticks = data.items.map(({ title, have }, i) => {
      const tick = make('input', { type: 'checkbox', checked: !have });
      const line = make('label', {});
      line.append(tick, ` ${i + 1}. ${title}${have ? ' (đã tải)' : ''}`);
      songs.append(line);
      return tick;
    });
    const go = make('button', { type: 'button' });
    const all = make('button', { type: 'button' });
    const count = () => {
      const n = ticks.filter((t) => t.checked).length;
      go.textContent = `Tải ${n} bài`;
      go.disabled = !n;
      all.textContent = n === ticks.length ? 'Bỏ chọn hết' : 'Chọn hết';
      note.textContent = `${ticks.length} bài` + (data.more ? ' đầu của playlist (dài quá, chỉ lấy tới đây)' : '');
    };
    songs.onchange = count;
    all.onclick = () => {
      const on = ticks.some((t) => !t.checked);
      for (const t of ticks) t.checked = on;
      count();
    };
    go.onclick = () => {
      box.remove();
      data.items.forEach(({ id, title }, i) => ticks[i].checked && addJob(watch(id), '', folder.value.trim(), title));
    };
    const folder = make('input', { type: 'text', value: name || data.title, maxLength: 100, placeholder: 'Bỏ trống: để ngay trong tai-ve/' });
    const where = make('label', { className: 'folder' });
    where.append('Tên thư mục', folder);
    count();
    head.after(where, songs);
    row.insertBefore(all, note.nextSibling);
    row.insertBefore(go, all);
  } catch (err) {
    if (err.name === 'AbortError') return;
    box.classList.add('bad');
    head.textContent = 'Không đọc được playlist';
    note.textContent = err.message;
  }
}

$('stopAll').addEventListener('click', () => {
  for (const job of [...jobs]) {
    removeJob(job);
    job.abort?.abort();
  }
  pump();
});
$('form').addEventListener('submit', (e) => {
  e.preventDefault();
  status('');
  const url = $('url').value.trim();
  const name = $('name').value.trim();
  const list = listLink(url);
  if (list) openList(url, name, list.video);
  else addJob(url, name);
  $('url').value = $('name').value = '';
  $('url').focus();
});
window.addEventListener('beforeunload', (e) => {
  if (jobs.some((j) => j.state !== 'bad')) e.preventDefault();
});
$('open').addEventListener('click', () => fetch('/__mp3/open', { method: 'POST' }));
login().then(refresh).catch((err) => status('Lỗi: ' + err.message, 'bad'));
