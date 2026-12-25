// Ô gõ âm lượng (0 tới 100), dùng ở SETTINGS và menu tạm dừng. Là ô HTML đè lên game để điện thoại bật được bàn phím số.
import { setVolume } from './audio/engine.js';

const CSS = `
#volbox{position:fixed;inset:0;z-index:20;background:rgba(20,8,31,.72);display:flex;justify-content:center;align-items:flex-start;padding-top:7vh;touch-action:manipulation;font-family:Impact,"Arial Black","Arial Narrow Bold",sans-serif;color:#ffd84a}
#volbox form{display:flex;align-items:center;gap:12px;padding:14px 20px;background:#2a1640;border:5px solid #14081f;box-shadow:7px 7px 0 #d0347f;font-size:26px}
#volbox input{width:84px;padding:4px 8px;border:3px solid #ffd84a;border-radius:0;background:#14081f;color:#fff;font:inherit;text-align:center;outline:none}
#volbox button{padding:5px 18px;border:0;border-radius:0;background:#ffd84a;color:#14081f;font:inherit;cursor:pointer}`;

// volume: 0 tới 1. Gõ tới đâu nghe thử tới đó. done(số mới): bấm OK hay Enter; Esc, chạm ra ngoài thì giữ số cũ
export function askVolume(volume, done) {
  if (document.getElementById('volbox')) return;
  const make = (tag, props, ...kids) => {
    const e = Object.assign(document.createElement(tag), props);
    e.append(...kids);
    return e;
  };
  const input = make('input', { type: 'text', inputMode: 'numeric', maxLength: 3, value: String(Math.round(volume * 100)), ariaLabel: 'Sound volume, 0 to 100' });
  const form = make('form', { autocomplete: 'off' }, 'SOUND', input, '%', make('button', { type: 'submit', textContent: 'OK' }));
  const box = make('div', { id: 'volbox' }, make('style', { textContent: CSS }), form);
  const read = () => (input.value === '' ? volume : Math.min(100, Number(input.value)) / 100);
  const openedAt = performance.now();

  const close = (v) => {
    window.removeEventListener('keydown', keys, true);
    box.remove();
    setVolume(v);
    if (v !== volume) done(v);
  };
  // Chặn hết phím không cho lọt xuống game (W, S, Enter, Esc... là phím của menu); chữ vẫn gõ được vào ô
  const keys = (e) => {
    e.stopImmediatePropagation();
    if (e.key === 'Escape') close(volume);
    else if (e.key === 'Enter') {
      e.preventDefault();
      if (!e.repeat) close(read());
    }
  };
  window.addEventListener('keydown', keys, true);
  input.oninput = () => {
    input.value = input.value.replace(/\D/g, '');
    if (Number(input.value) > 100) input.value = '100';
    setVolume(read());
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    close(read());
  };
  box.onclick = (e) => {
    if (e.target === box && performance.now() - openedAt > 350) close(volume); // cú chạm vừa mở ô thì bỏ qua
  };
  (document.fullscreenElement || document.body).append(box);
  input.focus();
  input.select();
}
