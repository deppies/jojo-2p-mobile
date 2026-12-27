// Phác thảo nét 4 map nới lên 4800 (một nét, không tô màu). Chạy: node tools/phac-thao-4800.mjs -> design/phac-thao-map-4800.html và design/anh/phac-thao-4800/*.png
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
const W = 4800, F = 640;
let o = [];
const f = (v) => Math.round(v * 10) / 10;
const p = (d) => o.push(`<path d="${d}"/>`);
const S = (d) => o.push(`<path fill="#fff" d="${d}"/>`); // khối đứng trước: nền trắng che nét phía sau
const L = (...q) => p('M' + q.map((v, i) => (i % 2 ? f(v) : (i ? 'L' : '') + f(v))).join(' '));
const R = (x, y, w, h) => p(`M${f(x)} ${f(y)}h${f(w)}v${f(h)}h${f(-w)}z`);
const C = (x, y, r, q = r) => o.push(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(q)}"/>`);
const T = (s, x, y, z = 34) => o.push(`<text x="${f(x)}" y="${f(y)}" font-size="${z}">${s}</text>`);
const arch = (x, y, w, h) => p(`M${f(x - w / 2)} ${f(y)}V${f(y - h + w / 2)}A${w / 2} ${w / 2} 0 0 1 ${f(x + w / 2)} ${f(y - h + w / 2)}V${f(y)}`);
const cloud = (x, y, s) => p(`M${x - s} ${y}q${s * 0.1} ${-s * 0.35} ${s * 0.45} ${-s * 0.25}q${s * 0.25} ${-s * 0.45} ${s * 0.65} ${-s * 0.1}q${s * 0.4} ${-s * 0.2} ${s * 0.5} ${s * 0.15}q${s * 0.4} 0 ${s * 0.4} ${s * 0.2}z`);
const bush = (x, y, w, h) => p(`M${x} ${y}q${w * 0.02} ${-h * 0.8} ${w * 0.25} ${-h * 0.6}q${w * 0.2} ${-h * 0.7} ${w * 0.45} ${-h * 0.1}q${w * 0.3} ${-h * 0.1} ${w * 0.3} ${h * 0.7}z`);
const palm = (x, y, h) => { p(`M${x - 7} ${y}Q${x} ${y - h / 2} ${x + 8} ${y - h}M${x + 7} ${y}Q${x + 12} ${y - h / 2} ${x + 14} ${y - h}`); for (const [a, b] of [[-90, 40], [-75, -10], [-40, -45], [10, -60], [55, -45], [90, -10], [105, 40]]) p(`M${x + 11} ${y - h}q${a / 2} ${b - 35} ${a} ${b}`); };
const man = (x, y = F) => { C(x, y - 132, 14); L(x, y - 118, x, y - 66, x - 16, y); L(x, y - 66, x + 16, y); L(x - 24, y - 72, x, y - 108, x + 24, y - 72); };
const bracket = (x0, x1, s, y) => { L(x0 + 8, y - 22, x0 + 8, y, x1 - 8, y, x1 - 8, y - 22); T(s, (x0 + x1) / 2, y + 44, 38); };
const maps = [];
const done = (id, name, top, bottom) => { maps.push({ id, name, top, bottom, body: o.join('') }); o = []; };

// ---------- CAPE CANAVERAL: giữ nguyên hai nửa cũ ở hai đầu, chèn 2400 vào giữa ----------
{
  const TOP = -710, S = 2400;
  R(0, TOP, W, F - TOP);
  R(240, -575, W - 480, 1080); // dãy phía sau
  for (const [x, X] of [[0, 240], [W, W - 240]]) { L(x, F, X, 505); L(x, TOP, X, -575); for (const y of [-400, -100, 200]) L(x, y, X, -35 + (y + 35) * 0.8); }
  for (let u = 300; u < W; u += 300) { const v = Math.min(3600, Math.max(1200, u)); L(u, F, v + (u - v) / 1.25, 505); L(u, TOP, v + (u - v) / 1.25, -575); }
  for (const [x, y, s] of [[1060, 60, 110], [1980, -260, 120], [3000, -290, 110], [3760, 20, 110]]) cloud(x, y, s);
  // nhà đón khách mái vòm kính ở giữa
  p('M2164 357A236 128 0 0 1 2636 357'); L(2400, 357, 2400, 229); L(1990, 369, 2810, 369, 2810, 505, 1990, 505, 1990, 369); for (const x of [2060, 2195, 2400, 2605, 2740]) R(x - 50, 403, 100, 102);
  const rig = (x) => { R(x, -560, 300, 40); L(x + 30, TOP, x + 30, -560); L(x + 270, TOP, x + 270, -560); for (let i = 0; i < 4; i++) p(`M${x + 30 + i * 72} -520l-8 22h40l-8 -22`); };
  const ban = (x) => { R(x, -160, 60, 240); L(x + 30, TOP, x + 30, -160); T('NASA', x + 30, -30, 20); };
  const deck = (x) => { R(x, 195, 220, 44); L(x + 110 - 16, TOP, x + 110 - 16, 195); L(x + 110 + 16, TOP, x + 110 + 16, 195); L(x + 94, 239, x + 94, F - 20); L(x + 126, 239, x + 126, F - 20); L(x, 195, x, 150, x + 220, 150, x + 220, 195); };
  const jet = (x) => { p(`M${x - 34} -130L${x + 70} -170H${x + 230}l40 -56h22l-6 116H${x + 60}z`); L(x + 120, -128, x + 190, -98, x + 235, -98, x + 214, -128); L(x + 96, TOP, x + 96, -170); L(x + 220, TOP, x + 220, -170); };
  const sat = (x) => { R(x, -170, 113, 60); R(x + 217, -170, 113, 60); R(x + 127, -186, 76, 92); L(x + 165, TOP, x + 165, -186); for (const d of [38, 76, 254, 292]) L(x + d, -170, x + d, -110); };
  const rocket = (x) => { p(`M${x} 65l74 -45h356v90h-356z`); L(x + 380, 20, x + 440, -10, x + 450, 20); L(x + 380, 110, x + 440, 140, x + 450, 110); L(x + 110, TOP, x + 110, 20); L(x + 360, TOP, x + 360, 20); T('USA', x + 240, 80, 44); };
  const board = (x) => { R(x, -360, 390, 50); L(x + 40, TOP, x + 40, -360); L(x + 350, TOP, x + 350, -360); T('SPACE CENTER', x + 195, -323, 34); };
  const booth = (x) => { R(x, 356, 200, 22); R(x + 10, 378, 180, 250); R(x + 30, 424, 140, 62); T('TICKETS', x + 100, 535, 26); C(x + 56, 298, 43, 29); L(x + 56, 327, x + 56, 356); };
  const planter = (x) => { R(x, 512, 180, 116); palm(x + 82, 512, 112); bush(x + 14, 512, 150, 40); };
  const stairs = (x) => { R(x, 506, 124, 22); L(x, 528, x - 80, 628); L(x + 24, 528, x - 50, 628); for (let i = 1; i < 6; i++) L(x - i * 15 + 4, 510 + i * 20, x - i * 15 + 28, 510 + i * 20); L(x + 16, 528, x + 16, 628); L(x + 108, 528, x + 108, 628); };
  const explorer = (x) => { p(`M${x} 450q30 -70 80 -70h390l50 -90h34l-8 186H${x + 50}q-40 0 -50 -26z`); p(`M${x + 40} 420l26 -26h40v18z`); T('EXPLORER', x + 250, 425, 26); L(x + 230, 452, x + 390, 440, x + 530, 476); for (const d of [110, 190, 390, 470]) L(x + d, 476, x + d, 628); };
  const parasol = (x) => { R(x, 450, 200, 34); for (let i = 1; i < 6; i++) L(x + i * 33, 450, x + i * 33, 484); L(x + 100, 484, x + 100, 628); C(x + 100, 566, 64, 12); C(x + 36, 598, 20, 7); C(x + 164, 598, 20, 7); };
  // đầu trái (cũ)
  R(109, 170, 191, 150); R(109, -10, 86, 140); C(152, 60, 32); booth(330); planter(610); deck(590); ban(440); rig(560); jet(620);
  // đầu phải (cũ)
  R(2110 + S, 210, 182, 140); T('MOON', 2200 + S, 270, 38); T('CAFE', 2200 + S, 318, 38); R(2205 + S, 30, 87, 130); C(2248 + S, 95, 30);
  stairs(1264 + S); explorer(1390 + S); parasol(2030 + S); deck(1590 + S); ban(1900 + S); rig(1540 + S); sat(1490 + S);
  // giữa (mới)
  rocket(2175); board(2205); booth(1770); parasol(2840); planter(1330); planter(3130); deck(1640); deck(2940); ban(1560); ban(3420); rig(1700); rig(2800); sat(1180); jet(3060);
  man(2130); man(2740);
  bracket(0, 1200, 'giữ nguyên', 700); bracket(1200, 3600, 'mới (tên lửa, bảng tên dời vào giữa)', 700); bracket(3600, W, 'giữ nguyên', 700);
  done('cape-canaveral', 'CAPE CANAVERAL', -760, 780);
}

// ---------- SUPER FLY: chỉ có những gì thấy trong manga và anime ----------
{
  const cx = 2400;
  const half = (y) => (y > -300 ? 62 + ((y + 300) / 940) * 208 : (62 * (y + 650)) / 350);
  for (const [x, y, s] of [[420, 40, 190], [1300, -150, 230], [1750, 150, 150], [3250, -60, 230], [4250, 90, 200], [3700, -260, 150]]) cloud(x, y, s);
  // núi xa, đồi cỏ có bờ thửa
  p('M0 330Q260 250 520 320T1100 300T1700 335T2400 315T3100 325T3800 310T4400 325T4800 315');
  p('M0 400Q900 350 1900 395T3600 385T4800 395'); p('M0 455Q1200 420 2400 450T4800 445');
  for (const [x, y] of [[200, 372], [700, 364], [1250, 372], [3000, 398], [3500, 388], [4300, 386]]) p(`M${x} ${y}q60 30 40 ${70}M${x + 40} ${y + 34}q120 -16 240 10`);
  // cột điện nhỏ và xóm nhà phía xa
  for (const [x, h] of [[3080, 90], [3180, 64], [3250, 46]]) { L(x - h * 0.13, 400, x, 400 - h, x + h * 0.13, 400); L(x - h * 0.2, 400 - h * 0.8, x + h * 0.2, 400 - h * 0.8); L(x - h * 0.15, 400 - h * 0.62, x + h * 0.15, 400 - h * 0.62); }
  for (let i = 0; i < 8; i++) { const x = 3380 + i * 44, y = 398 + (i % 3) * 7; S(`M${x} ${y}v-16l14 -11l14 11v16z`); }
  T('xóm nhà, cột điện xa', 3400, 345, 28);
  // cánh đồng vàng chia ô (anime 31)
  S('M330 475L1010 462L1180 560L200 585Z'); for (const [a, b, c, d] of [[500, 472, 440, 579], [670, 469, 690, 573], [840, 466, 935, 567]]) L(a, b, c, d); L(285, 512, 1072, 498); L(243, 548, 1124, 528);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) L(330 + i * 85 - r * 16, 496 + r * 36, 330 + i * 85 - r * 16 + 26, 495 + r * 36);
  T('cánh đồng vàng chia ô (anime)', 670, 448, 28);
  // suối và hai bờ lở phía sau, bên trái cột (manga)
  p('M1230 600Q1500 560 1720 500Q1840 470 1960 468'); p('M1300 630Q1600 590 1800 525Q1900 492 2010 486');
  p('M1190 560Q1460 525 1690 474L1715 492'); for (let i = 0; i < 10; i++) { const x = 1240 + i * 46; L(x, 553 - i * 8.5, x + 6, 590 - i * 9.5); }
  for (const [x, y] of [[1420, 590], [1560, 560], [1700, 524]]) p(`M${x} ${y}q18 -8 36 -4t36 -8`);
  T('con suối, bờ lở', 1500, 505, 28);
  // bờ đất lở phía sau bên phải (anime, manga)
  p('M2790 560L2880 500L2990 478L3300 470L3900 480L4300 470L4570 505'); p('M2790 560L2900 566L3010 540L3300 530L3900 540L4300 528L4570 560'); for (let i = 0; i < 26; i++) L(2890 + i * 64, 502 - Math.min(i, 5) * 5, 2884 + i * 64, 556 - Math.min(i, 4) * 6);
  // cây thông nhọn, lùm cây lá rộng (manga)
  const pine = (x, y, h) => { const q = []; for (let i = 0; i <= 7; i++) q.push(`L${f(x - h * 0.02 * (i + 1) - (i % 2 ? h * 0.05 : 0))} ${f(y - h + (h * i) / 8)}`); const r = []; for (let i = 7; i >= 0; i--) r.push(`L${f(x + h * 0.02 * (i + 1) + (i % 2 ? h * 0.05 : 0))} ${f(y - h + (h * i) / 8)}`); S(`M${x} ${y - h - 8}${q.join('')}${r.join('')}Z`); L(x, y - h / 8, x, y); };
  for (const [x, y, h] of [[1110, 640, 150], [1290, 560, 90], [2850, 560, 210], [2960, 600, 170], [3030, 560, 200], [3120, 610, 130], [3640, 590, 190], [3720, 620, 150], [4010, 600, 220], [4090, 640, 160]]) pine(x, y, h);
  const tree = (x, y, w, h) => { L(x - 8, y, x - 4, y - h * 0.5); L(x + 8, y, x + 6, y - h * 0.5); S(`M${x - w / 2} ${y - h * 0.4}q${-w * 0.14} ${-h * 0.2} ${w * 0.1} ${-h * 0.27}q${w * 0.02} ${-h * 0.26} ${w * 0.3} ${-h * 0.24}q${w * 0.22} ${-h * 0.14} ${w * 0.36} ${h * 0.08}q${w * 0.26} ${h * 0.02} ${w * 0.2} ${h * 0.24}q${w * 0.14} ${h * 0.14} ${-w * 0.06} ${h * 0.24}q${-w * 0.42} ${h * 0.12} ${-w * 0.9} ${-h * 0.05}z`); };
  tree(3270, 610, 210, 240); tree(3420, 630, 190, 200); tree(4350, 630, 240, 260); tree(4480, 640, 180, 190);
  // thân cột
  const lv = [F, 450, 265, 80, -65, -190, -300];
  for (const s of [-1, 1]) L(cx + s * half(F), F, cx + s * half(-300), -300, cx, -650);
  lv.forEach((y, i) => { L(cx - half(y), y, cx + half(y), y); if (i) { const q = lv[i - 1]; L(cx - half(q), q, cx + half(y), y); L(cx + half(q), q, cx - half(y), y); } });
  for (const [y, l] of [[-360, 185], [-480, 145]]) L(cx - l, y, cx + l, y, cx, y - 56, cx - l, y);
  p(`M${cx - 74} 265v-58h136v58M${cx - 74} 235h136M${cx - 148} 265v-60h50v60M${cx + 100} 265v-52h40v52`);
  for (const s of [-1, 1]) S(`M${cx + s * 270 - 34} ${F}l10 -22h48l10 22z`);
  // mặt đất phẳng, hai mép là vách đá lở (manga)
  L(230, F, 4570, F); S(`M0 505H215L238 540L226 585L250 ${F}H0Z`); S(`M${W} 505H4588L4562 545L4576 590L4550 ${F}H${W}Z`);
  for (const m of [0, 1]) { const X = (x) => (m ? W - x : x); for (const q of [[40, 505, 52, 570, 30, 640], [100, 505, 92, 560, 116, 600, 104, 640], [165, 505, 176, 580, 160, 640], [52, 570, 92, 560], [116, 600, 170, 610], [176, 580, 228, 585], [30, 610, 42, 606]]) L(...q.map((v, i) => (i % 2 ? v : X(v)))); }
  // đá tảng (manga)
  const rock = (x, w, h) => { S(`M${x - w / 2} ${F}l${w * 0.12} ${-h * 0.62}l${w * 0.24} ${-h * 0.38}h${w * 0.32}l${w * 0.2} ${h * 0.34}l${w * 0.12} ${h * 0.66}z`); L(x - w * 0.14, F - h, x - w * 0.06, F - h * 0.5, x - w * 0.16, F); L(x + w * 0.18, F - h, x + w * 0.1, F - h * 0.4, x + w * 0.24, F - h * 0.1); L(x - w * 0.06, F - h * 0.5, x + w * 0.1, F - h * 0.4); };
  rock(1510, 170, 78); rock(3290, 170, 78); rock(760, 230, 120); rock(930, 120, 60); rock(3830, 250, 125); rock(4190, 130, 64);
  bush(1990, F, 110, 44); bush(2560, F, 90, 36); bush(1210, F, 130, 50); bush(3500, F, 130, 54); bush(560, F, 120, 46);
  T('Toyohiro ngồi ở tảng đá này', 1510, 690, 26); T('hoặc tảng này', 3290, 690, 26);
  // bãi đất trọc dưới cột và đường mòn chạy về phía người xem
  p(`M1990 ${F}q80 50 260 60q30 50 -60 100t10 90M2830 ${F}q-110 60 -330 62q60 50 -10 96t40 92`); T('đường đất mòn', 2350, 830, 28);
  for (let i = 0; i < 30; i++) { const x = 80 + i * 160; if (Math.abs(x - 2400) > 460) L(x, 740 + (i % 3) * 40, x + 6, 722 + (i % 3) * 40, x + 12, 740 + (i % 3) * 40, x + 20, 726 + (i % 3) * 40); }
  man(2080); man(2720);
  done('super-fly', 'SUPER FLY', -690, 860);
}

// ---------- COLOSSEUM: thêm chi tiết theo toàn cảnh anime tập 33, sân của ASBR, EoH ----------
{
  const cv = (x) => ((x - 2400) / 2400) ** 2;
  const row = (y, k) => { let d = ''; for (let x = 0; x <= W; x += 100) d += `${x ? 'L' : 'M'}${x} ${f(y - k * cv(x))}`; p(d); };
  const at = (x, y, k) => y - k * cv(x);
  for (const [x, y, s] of [[2250, -120, 190], [2900, -60, 210], [3500, -170, 170], [4250, -150, 130]]) cloud(x, y, s);
  // tường ngoài cao bên trái, mép phải vỡ xiên
  p('M0 -330L600 -260L1250 -170L1500 -130L1530 -70L1575 -40L1590 10L1640 45L1650 95'); L(1240, -170, 1235, 70); for (const [x, y] of [[300, -230], [760, -170], [1130, -120]]) R(x, y, 34, 40);
  // hàng cửa sổ vuông, giữa vỡ thấp
  { let a = '', b = ''; for (let x = 0; x <= 1900; x += 100) a += `${x ? 'L' : 'M'}${x} ${f(at(x, 95, 200))}`; for (let x = 2900; x <= W; x += 100) b += `${x > 2900 ? 'L' : 'M'}${x} ${f(at(x, 95, 200))}`; p(a + 'L1930 120L2010 150L2200 142L2420 156L2640 140L2830 152L2870 110L2900 88' + b.replace('M', 'L')); }
  for (let x = 90; x < W; x += 150) if (x < 1880 || x > 2920) R(x - 14, at(x, 108, 195), 28, 32);
  row(165, 180);
  // hàng vòm có mái dốc nhỏ
  for (let x = 75; x < W; x += 150) { const y = at(x, 235, 160); arch(x, y, 74, 56); L(x - 58, y - 44, x - 30, y - 68, x + 40, y - 68, x + 62, y - 50); }
  row(238, 160);
  // tầng vòm giữa có gạch rẻ quạt, tường chống xiên
  for (let x = 1500; x <= 3300; x += 150) { const y = 400; arch(x, y, 80, 116); arch(x, y, 104, 130); for (let i = 1; i < 6; i++) { const t = (Math.PI * i) / 6; L(x - 40 * Math.cos(t), 324 - 40 * Math.sin(t), x - 52 * Math.cos(t), 322 - 52 * Math.sin(t)); } R(x - 30, 330, 60, 40); }
  for (const [x, s] of [[1425, 1], [1725, 1], [2025, 1], [2775, -1], [3075, -1], [3375, -1]]) S(`M${x} 245h${s * 26}l${s * 8} 60l${s * 34} 95h${-s * 68}z`);
  // hai mái dốc lớn hứng trăng, có mảng thủng, dưới là hàng vòm to
  for (const m of [0, 1]) { const X = (x) => (m ? W - x : x); const q = (...v) => v.map((n, i) => (i % 2 ? n : X(n))); const [a, b, c, d, e, g, h, i] = q(0, 130, 520, 165, 1160, 262, 1330, 330); S(`M${a} ${b}L${c} ${d}L${e} ${g}L${h} ${i}L${X(700)} 300L${X(0)} 262Z`); L(...q(330, 170, 430, 184, 520, 214, 400, 206, 330, 170)); L(...q(690, 212, 800, 232, 850, 262, 730, 246, 690, 212)); L(...q(0, 278, 700, 316, 1330, 346)); for (const [x, y, w, hh] of [[330, 430, 150, 126], [520, 430, 120, 116], [690, 430, 120, 106], [850, 430, 104, 94], [1000, 430, 100, 88], [1140, 430, 92, 80], [1260, 430, 84, 74]]) arch(X(x), y, w, hh); }
  L(0, 432, W, 432);
  // lan can: trụ đá thấp xen song sắt nhọn, chạy suốt phía sau sàn
  for (let x = 420; x < 4460; x += 230) { S(`M${x} 560v-66h-6v-14h62v14h-6v66z`); for (let i = 1; i < 9; i++) L(x + 50 + i * 20, 556, x + 50 + i * 20, 496, x + 50 + i * 20, 488); L(x + 56, 508, x + 224, 508); L(x + 56, 546, x + 224, 546); }
  // hố hầm phía sau: miệng hố cong, dãy tường chạy về điểm tụ
  L(390, 572, 4470, 572); for (let x = 460; x < 4440; x += 130) { const k = (x - 2400) * 0.07; L(x, 576, x + k, 636); L(x + 42, 576, x + 42 + k * 1.1, 636); }
  // mặt sân và hai khán đài sập ở hai đầu (giữ nguyên)
  S(`M0 ${F}H${W}V880H0Z`);
  S(`M0 130L100 156L160 186L240 226L262 262L250 340L262 430V535H390V${F}H0Z`); L(0, 430, 262, 430); L(190, 430, 190, 535, 262, 535); arch(80, 430, 130, 200);
  S(`M4470 ${F}V520H4504L4510 420L4552 300L4600 240L4680 196L4800 156V${F}Z`); L(4470, 520, W, 520); arch(4666, 520, 164, 236); for (const d of [-60, -36, -12, 12, 36, 60]) L(4666 + d - 5, 366, 4666 + d, 346, 4666 + d + 5, 366, 4666 + d, 366, 4666 + d, 520); L(4590, 400, 4742, 400); L(4586, 488, 4746, 488);
  const brick = (x, y, w, h) => { for (let r = 0, q = y; q < y + h; q += 24, r++) for (let u = x + (r % 2 ? 40 : 10); u < x + w - 30; u += 92) L(u, q, u + 30, q); };
  const ruin = (x, y, w) => { S(`M${x - w / 2 + 6} ${y + 17}L${x - w / 2 - 6} ${F}H${x + w / 2 + 6}L${x + w / 2 - 6} ${y + 17}Z`); S(`M${x - w / 2} ${y}h${w}v17h${-w}z`); arch(x, F, 100, 140); for (const s of [-1, 1]) L(x + s * (w / 2 - 30), y + 17, x + s * (w / 2 - 30), F); };
  const arc = (x, y, n, ux, uy, m) => { const w = n * 134 + 28, u = m * 136 + 28; S(`M${ux - u / 2 + 4} ${uy + 19}H${ux + u / 2 - 4}V${y}H${ux - u / 2 + 4}Z`); S(`M${x - w / 2 + 4} ${y + 19}H${x + w / 2 - 4}V${F}H${x - w / 2 + 4}Z`); S(`M${x - w / 2} ${y}h${w}v19h${-w}z`); S(`M${ux - u / 2} ${uy}h${u}v19h${-u}z`); for (let i = 0; i < n; i++) arch(x + (i - (n - 1) / 2) * 134, F, 96, 140); for (let i = 0; i < m; i++) arch(ux + (i - (m - 1) / 2) * 136, y, 92, 136); };
  // phiến đá đổ (anime 33, thay khúc cột)
  const slabs = (x) => { S(`M${x - 90} ${F}v-34l16 -10h150l14 10v34z`); L(x - 90, 606, x + 90, 606); S(`M${x - 50} 596l10 -30h104l12 30z`); L(x - 10, 566, x - 14, 596); S(`M${x + 96} ${F}l14 -26h40l12 26z`); };
  // tường chống xiên bậc vỡ (ASBR, anime)
  const butt = (x, s) => { const X = (d) => f(x + s * d); S(`M${X(-120)} ${F}V452H${X(-40)}L${X(-34)} 482L${X(-26)} 520H${X(44)}L${X(52)} 548L${X(60)} 582H${X(120)}L${X(130)} ${F}Z`); L(X(-120), 466, X(-38), 466); L(X(-26), 534, X(48), 534); L(X(60), 596, X(122), 596); brick(x - 100, 552, 200, 80); };
  // bệ tường gạch thấp phủ phiến đá (Golden Spirit)
  const block = (x, w) => { S(`M${x - w / 2 + 8} 566h${w - 16}V${F}h${16 - w}z`); S(`M${x - w / 2} 548h${w}v18h${-w}z`); L(x - w * 0.2, 548, x - w * 0.16, 566); L(x + w * 0.24, 548, x + w * 0.2, 566); brick(x - w / 2 + 8, 584, w - 16, 50); };
  butt(560, 1); block(820, 230);
  // khối nhà mái dốc có hàng vòm (ASBR)
  S(`M1040 470H1470V${F}H1040Z`); S('M1020 470L1052 440H1462L1490 470Z'); for (let x = 1090; x < 1470; x += 48) L(x, 440, x - 8, 470); for (const x of [1125, 1255, 1385]) { arch(x, F, 80, 124); arch(x, F, 100, 136); }
  S('M1180 440V300L1200 284L1240 292L1262 276L1330 282V440Z'); L(1176, 300, 1336, 300); arch(1256, 440, 72, 104); T('khối nhà mái dốc (ASBR)', 1256, 258, 28);
  slabs(1660);
  ruin(1990, 468, 250); arc(2420, 458, 3, 2450, 276, 2); slabs(2745); ruin(2960, 455, 220);
  block(3240, 210);
  // cổng vòm lớn bít gạch, đá khối nứt (EoH)
  S(`M3420 ${F}V470L3440 452H3500L3520 400L3560 350L3590 300H3850L3862 350L3900 396V452H3960V${F}Z`); arch(3705, F, 230, 250); arch(3705, F, 280, 282); for (let i = 1; i < 10; i++) { const t = (Math.PI * i) / 10; L(3705 - 115 * Math.cos(t), 505 - 115 * Math.sin(t), 3705 - 140 * Math.cos(t), 498 - 140 * Math.sin(t)); } brick(3600, 460, 210, 170); L(3590, 314, 3852, 314); L(3420, 552, 3560, 552); L(3850, 440, 3860, 500, 3846, 548); L(3500, 452, 3500, 552); L(3900, 452, 3900, F); L(3850, 548, 3960, 548); T('cổng vòm bít gạch (Eyes of Heaven)', 3700, 276, 28);
  // Narancia: hàng song sắt nhọn dựng đứng, hoa Giorno trồng dưới chân (anime 35)
  for (let i = 0; i < 6; i++) { const x = 4030 + i * 22; L(x - 6, 470, x, 446, x + 6, 470, x, 470, x, F); } L(4018, 500, 4152, 500); L(4018, 612, 4152, 612);
  p(`M4020 ${F}q20 -50 50 -40t40 -46t44 10M4150 ${F}q-10 -40 -40 -54`); for (const [x, y] of [[4036, 612], [4070, 588], [4100, 560], [4126, 600], [4146, 566], [4090, 622]]) { C(x, y, 5); for (let i = 0; i < 5; i++) { const t = (i * Math.PI * 2) / 5; C(x + 10 * Math.cos(t), y + 10 * Math.sin(t), 6); } } T('song sắt và hoa của Narancia', 4085, 425, 28);
  butt(4310, -1);
  // cỏ dại ở kẽ đá
  for (const x of [700, 990, 1530, 1840, 2170, 3110, 3380, 3985, 4440]) L(x - 14, F, x - 18, F - 20, x - 6, F, x, F - 28, x + 6, F, x + 16, F - 18, x + 14, F);
  // lát đá mặt sân, vách hầm hai tầng vòm phía dưới
  L(0, F, W, F); L(0, 662, W, 662); for (let i = 0; i < 40; i++) L(60 + i * 122, F, 50 + i * 122, 662); L(0, 686, W, 686);
  for (let x = 90; x < W; x += 154) { p(`M${x - 46} 880V776A46 46 0 0 1 ${x + 46} 776V880`); for (let i = 1; i < 6; i++) { const t = (Math.PI * i) / 6; L(x - 46 * Math.cos(t), 776 - 46 * Math.sin(t), x - 60 * Math.cos(t), 774 - 60 * Math.sin(t)); } }
  man(2160); man(2668);
  done('colosseum', 'COLOSSEUM', -350, 880);
}

// ---------- BOHEMIAN RHAPSODY: khu phố cũ ở giữa, mỗi đầu thêm một dãy phố ----------
{
  const X = 1200;
  L(0, F, W, F); L(0, 736, W, 736); L(0, 763, W, 763); for (let x = 40; x < W; x += 260) L(x, 800, x + 130, 800);
  for (const [x, y, s] of [[620, -90, 200], [1900, 40, 170], [2600, -60, 220], [4300, -110, 200]]) cloud(x, y, s);
  const sash = (x, y, w = 56, h = 84) => { R(x - w / 2, y, w, h); L(x - w / 2, y + h / 2, x + w / 2, y + h / 2); };
  const awn = (l, r, y) => { L(l + 10, y, r - 10, y, r, y + 45, l, y + 45, l + 10, y); for (let x = l + 40; x < r; x += 40) L(x, y, x, y + 45); };
  const door = (x, y, w = 80) => { R(x - w / 2, y, w, F - y); C(x + w / 2 - 12, (y + F) / 2, 4); };
  const wall = (l, r, y) => { L(l, F, l, y); L(r, F, r, y); R(l - 6, y, r - l + 12, 24); };
  const car = (x, s) => { p(`M${x - 142} 622v-36l10 -8l50 -4l22 -24h110l34 26l50 8l8 38z`); C(x - 92, 621, 22); C(x + 92, 621, 22); T(s, x, 606, 22); };
  // cũ
  wall(1160, 1670, 270); awn(1206, 1664, 465); T('CHOCOLATE', 1435, 450, 30); for (const x of [1270, 1435, 1590]) sash(x, 318); R(1216, 512, 292, 106); door(1576, 526);
  R(1683, 566, 124, 74); L(1682, 392, 1878, 392, 1878, 344, 1682, 344, 1682, 392); for (let x = 1700; x < 1878; x += 22) L(x, 344, x, 392); L(1720, 392, 1720, 530); L(1756, 392, 1756, 530);
  wall(1890, 2050, 300); T('BOOKS', 1970, 490, 28); sash(1933, 352, 42, 76); sash(2007, 352, 42, 76); R(1902, 504, 84, 106); door(2018, 516, 50);
  car(2210, 'POLICE'); L(2620, F, 2620, 354); L(2390, 412, 2628, 412); for (const x of [2426, 2522]) { R(x - 15, 429, 30, 74); for (const d of [14, 37, 60]) C(x, 429 + d, 8); }
  L(2090, 620, 2320, 556); L(2650, 620, 2420, 556); R(2110, 200, 150, 80); L(2185, 280, 2185, 545); T('ORLANDO', 2185, 250, 24);
  wall(2690, 3210, 258); R(2678, 452, 544, 24); for (const x of [2790, 2890, 3010, 3110]) sash(x, 306, 58, 96); R(2744, 502, 306, 106); T('TV SALE!!', 2897, 566, 34); door(3120, 508);
  wall(3210, 3640, 60); for (const x of [3310, 3415, 3520]) sash(x, 118); R(3270, 318, 312, 14); for (let x = 3280; x < 3582; x += 22) L(x, 274, x, 318); L(3270, 274, 3582, 274); R(3256, 500, 340, 20); R(3276, 540, 190, 76); door(3526, 544, 74); R(3222, 214, 38, 240);
  // trái mới: rạp phim, ngõ có xe tải kem, tiệm đĩa
  wall(-20, 560, 230); T('CINEMA', 280, 330, 74); R(90, 440, 380, 58); T('NOW SHOWING', 280, 482, 36); for (const x of [90, 470]) sash(x, 520, 60, 90); door(230, 524, 84); door(330, 524, 84); T('áp phích trống', 105, 420, 24);
  R(590, 566, 110, 74); L(560, 340, 740, 340); T('ngõ', 650, 400, 28);
  wall(740, 1160, 290); awn(760, 1130, 470); T('RECORDS', 945, 455, 34); for (const x of [830, 945, 1060]) sash(x, 335); C(840, 565, 36); C(840, 565, 10); C(930, 565, 36); C(930, 565, 10); R(790, 518, 190, 94); door(1060, 530);
  // phải mới: quảng trường có cọ, quán ăn, khách sạn
  palm(3720, F, 260); palm(3860, F, 220); R(3740, 590, 130, 12); L(3755, 602, 3755, F); L(3855, 602, 3855, F); T('khoảng trống có cọ, ghế', 3800, 260, 26);
  wall(3940, 4380, 420); R(3930, 420, 460, 20); T('DINER', 4160, 400, 64); R(3970, 480, 240, 90); for (const x of [4030, 4090, 4150]) L(x, 480, x, 570); door(4310, 500);
  wall(4400, 4820, 20); T('HOTEL', 4610, 110, 60); for (const y of [150, 370]) for (const x of [4480, 4610, 4740]) sash(x, y, 60, 84); R(4430, 290, 340, 14); R(4430, 480, 340, 22); door(4610, 530, 110);
  car(4060, 'TAXI');
  man(2100); man(2740);
  bracket(0, 1160, 'mới', 850); bracket(1160, 3640, 'giữ nguyên', 850); bracket(3640, W, 'mới', 850);
  done('bohemian-rhapsody', 'BOHEMIAN RHAPSODY', -240, 920);
}

const svg = (m) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-40 ${m.top - 80} 4880 ${m.bottom - m.top + 80}"><g fill="none" stroke="#111" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${m.body.replace(/<text[^]*?<\/text>/g, '')}</g><g fill="#111" stroke="#fff" stroke-width="10" paint-order="stroke" stroke-linejoin="round" text-anchor="middle" font-family="Arial">${(m.body.match(/<text[^]*?<\/text>/g) || []).join('')}<text x="0" y="${m.top - 14}" font-size="60" text-anchor="start">${m.name}, rộng 4800</text></g></svg>`;
const html = `<!doctype html><meta charset="utf-8"><title>Phác thảo map 4800</title><style>body{margin:20px;background:#fff}svg{display:block;width:100%;margin:0 0 40px}</style>${maps.map(svg).join('\n')}`;
writeFileSync('design/phac-thao-map-4800.html', html);
mkdirSync('design/anh/phac-thao-4800', { recursive: true });
const b = await chromium.launch({ channel: 'msedge' });
const g = await b.newPage({ viewport: { width: 2480, height: 1000 } });
await g.setContent(html);
const els = await g.$$('svg');
for (let i = 0; i < els.length; i++) await els[i].screenshot({ path: `design/anh/phac-thao-4800/${maps[i].id}.png` });
await b.close();
