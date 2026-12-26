// Nén nhạc nền: tai-ve/music/*.mp3 (nhạc người dùng tải) → src/audio/music/menu/ và src/audio/music/battle/.
// Chạy: node tools/nen-nhac.mjs. Bài đã có trong một trong hai thư mục thì bỏ qua, nên chuyển bài từ thư mục này sang thư mục kia vẫn giữ nguyên.
// Chỉ chỉnh to nhỏ cho mọi bài đều nhau và nén 96 kbps, không lọc gì. Cần ffmpeg.
import { execFile } from 'node:child_process';
import fs from 'node:fs';

const FROM = 'tai-ve/music/';
const TO = 'src/audio/music/';
const LEVEL = -16; // độ to chung (LUFS)
// Bài nhẹ nhàng, chậm: phát ở menu. Mã trong ngoặc vuông ở cuối tên file. Không có ở đây thì vào battle
const MENU = new Set(`S9KBNiyMDjU VmXKRplbeYw oG7jKUHsLfY HAZAGVHc3BQ Ssxo1pqbjtc vxlWUKGIXfw 6I9_d0XWJQQ ZfqHiIw6YuY IlgRXAGonLg _niDScM5WCM 4JkIs37a2JE
tVmNZExjNMM D5O_W8yDig4 qg-FL_HnDX8 x1vqWVXnHJs bdlFqOpTC04 8_TE0BTo7Go 89r6zylfMAM K2wKBYrDxew tMnGmoLS6zo cPCLFtxpadE`.split(/\s+/));

const run = (args) => new Promise((ok, no) => execFile('ffmpeg', ['-hide_banner', '-nostdin', '-y', ...args], { maxBuffer: 1e8 }, (e, out, err) => (e ? no(new Error(err.slice(-400))) : ok(err))));
const idOf = (f) => f.match(/\[([\w-]{11})\]\.mp3$/)?.[1] || f;
const short = (f) => {
  const name = f.replace(/\s*\[[\w-]{11}\]\.mp3$|\.mp3$/, '').replace(/^JoJo's Bizarre Adventure[：:]?\s*/i, '').replace(/[^\p{L}\p{N} '～~-]+/gu, ' ').replace(/\s+/g, ' ').trim();
  return `${[...name].slice(0, 60).join('').trim()} [${idOf(f)}].mp3`;
};

const have = new Set();
for (const d of ['menu', 'battle']) {
  fs.mkdirSync(TO + d, { recursive: true });
  for (const f of fs.readdirSync(TO + d)) have.add(idOf(f));
}
const todo = fs.readdirSync(FROM).filter((f) => f.endsWith('.mp3') && !have.has(idOf(f)));
await Promise.all([...Array(6)].map(async () => {
  for (let f; (f = todo.shift()); ) {
    const log = await run(['-i', FROM + f, '-map', '0:a', '-af', 'ebur128=peak=true', '-f', 'null', '-']);
    const sum = log.slice(log.lastIndexOf('Summary'));
    const [loud, peak] = [/I:\s+(-?[\d.]+)/, /Peak:\s+(-?[\d.]+)/].map((r) => Number(sum.match(r)[1]));
    const gain = Math.min(LEVEL - loud, -1 - peak); // bài thu nhỏ thì nâng tới sát mức vỡ tiếng là cùng
    const tmp = `${TO}${idOf(f)}.tmp`;
    await run(['-i', FROM + f, '-map', '0:a', '-map_metadata', '-1', '-af', `volume=${gain.toFixed(1)}dB`, '-ar', '44100', '-ac', '2', '-c:a', 'libmp3lame', '-b:a', '96k', '-f', 'mp3', tmp]);
    fs.renameSync(tmp, `${TO}${MENU.has(idOf(f)) ? 'menu' : 'battle'}/${short(f)}`);
  }
}));
for (const d of ['menu', 'battle']) {
  const l = fs.readdirSync(TO + d);
  console.log(`${d}: ${l.length} bài, ${Math.round(l.reduce((n, f) => n + fs.statSync(`${TO}${d}/${f}`).size, 0) / 1e6)} MB`);
}
