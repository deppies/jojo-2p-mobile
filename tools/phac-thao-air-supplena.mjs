// Phác thảo nét map AIR SUPPLENA ISLAND (một nét, không tô màu). Chạy: node tools/phac-thao-air-supplena.mjs -> design/phac-thao-air-supplena.html và design/anh/phac-thao-air-supplena/*.png
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
const W = 4800, F = 640, PL = 1850, PR = 2950, TIP = 680, BED = 860;
const o = [], t = [];
const f = (v) => Math.round(v * 10) / 10;
const p = (d) => o.push(`<path d="${d}"/>`);
const S = (d) => o.push(`<path fill="#fff" d="${d}"/>`); // khối đứng trước che nét phía sau
const L = (...q) => p('M' + q.map((v, i) => (i % 2 ? f(v) : (i ? 'L' : '') + f(v))).join(' '));
const B = (x, y, w, h) => S(`M${f(x)} ${f(y)}h${f(w)}v${f(h)}h${f(-w)}z`);
const C = (x, y, r, q = r) => o.push(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(q)}"/>`);
const T = (s, x, y, z = 34) => t.push(`<text x="${f(x)}" y="${f(y)}" font-size="${z}">${s}</text>`);
const arch = (x, y, w, h) => S(`M${f(x - w / 2)} ${f(y)}V${f(y - h + w / 2)}A${w / 2} ${w / 2} 0 0 1 ${f(x + w / 2)} ${f(y - h + w / 2)}V${f(y)}z`);
const cloud = (x, y, s) => p(`M${x - s} ${y}q${s * 0.1} ${-s * 0.2} ${s * 0.45} ${-s * 0.16}q${s * 0.25} ${-s * 0.28} ${s * 0.65} ${-s * 0.06}q${s * 0.4} ${-s * 0.12} ${s * 0.5} ${s * 0.1}q${s * 0.4} 0 ${s * 0.4} ${s * 0.12}z`);
const man = (x, y = F) => { C(x, y - 132, 14); L(x, y - 118, x, y - 66, x - 16, y); L(x, y - 66, x + 16, y); L(x - 24, y - 72, x, y - 108, x + 24, y - 72); };
const bricks = (x, y, w, h, n) => { for (let i = 0; i < n; i++) { const a = x + 14 + ((i * 97) % Math.max(1, w - 70)), b = y + 22 + ((i * 61) % Math.max(1, h - 34)); L(a, b, a + 42, b, a + 42, b + 16); } };
const wave = (x, y, s) => p(`M${x} ${y}q${s * 0.25} ${-s * 0.2} ${s * 0.5} 0t${s * 0.5} 0`);

// ---------- trời, biển, đảo chính ở xa ----------
for (const [x, y, s] of [[500, -330, 240], [1350, -120, 170], [2050, -480, 230], [3080, -260, 200], [3950, -520, 250], [4450, -180, 170], [1000, -760, 220], [2900, -800, 240]]) cloud(x, y, s);
L(0, 420, W, 420); p('M1850 474q30 -12 60 -4H2780q30 -4 50 6q-40 14 -120 10H1960q-70 4 -110 -12z'); // chân trời, bờ đảo chính
{
  const c = 2330, y = 470; // tháp khổng lồ giữa đảo chính
  S(`M${c - 38} ${y}L${c - 28} 150h-10v-22h12v-14h52v14h12v22h-10L${c + 38} ${y}z`); S(`M${c - 24} 114L${c} 30L${c + 24} 114z`);
  for (const q of [200, 260, 320, 380]) L(c - 31, q, c + 31, q - 8);
  const r = [];
  for (let i = 0; i < 25; i++) { const x = 1890 + i * 37, h = 40 + ((i * 53) % 60) + 62 * Math.max(0, 1 - Math.abs(x - c) / 420); r.push([x, h]); }
  for (const [x, h] of r) { if (Math.abs(x - c) < 30) continue; S(`M${x - 17} ${y}v${-h}l17 ${-26 - (h % 30)}l17 ${26 + (h % 30)}v${h}z`); arch(x, y - h * 0.35, 9, 20); }
  for (const x of [2110, 2215, 2470, 2590]) { S(`M${x - 9} ${y}V270l9 -52l9 52V${y}z`); }
}
for (let i = 0; i < 34; i++) wave(60 + i * 141, 440 + (i % 4) * 26, 60);

// cầu gỗ gấp khúc: từ cổng vòm sang đảo chính (manga: lối vào duy nhất), càng xa càng hẹp
const BR = [[1335, 604, 1455, 604], [1400, 542, 1480, 564], [1700, 526, 1715, 542], [1775, 494, 1800, 506], [1905, 474, 1915, 482]]; // mép xa, mép gần
const bridge = () => {
  for (let i = BR.length - 2; i >= 0; i--) {
    const [a, b, c, d] = BR[i], [A, B2, C2, D] = BR[i + 1];
    const n = Math.max(3, Math.round(Math.hypot(C2 - c, D - d) / (26 - i * 4)));
    for (let k = 0; k <= n; k += 2) { const q = k / n, x = c + (C2 - c) * q, y = d + (D - d) * q; L(x, y, x, y + 26 - (i + q) * 5); } // cọc cắm xuống nước
    S(`M${a} ${b}L${A} ${B2}L${C2} ${D}L${c} ${d}z`);
    for (let k = 1; k < n; k++) { const q = k / n; L(a + (A - a) * q, b + (B2 - b) * q, c + (C2 - c) * q, d + (D - d) * q); }
  }
};
bridge();

// ---------- hai đầu map: tường đá cao ----------
for (const m of [0, 1]) {
  const X = (x) => (m ? W - x : x);
  S(`M${X(-40)} ${F}V-240H${X(20)}v30H${X(50)}v-30H${X(90)}v30H${X(120)}v-30H${X(165)}L${X(180)} 40L${X(215)} 90L${X(205)} 300L${X(240)} 350L${X(250)} ${F}z`);
  for (let i = 0; i < 22; i++) { const y = -180 + i * 37, x = 20 + ((i * 47) % 100); L(X(x), y, X(x + 50), y, X(x + 50), y + 18); }
}

// ---------- tường đá phía sau, thấp dần về phía hố (thấy biển ở giữa) ----------
S(`M240 ${F - 40}V300H330v26h40v-26h60v26h40v-26h50L560 380H700v24h40v-24h70L850 ${F - 40}z`); bricks(250, 330, 560, 250, 16);
S(`M4560 ${F - 40}V330H4480v26h-40v-26h-60v26h-40v-26h-60L4240 420H4120L4090 ${F - 40}z`); bricks(4120, 370, 430, 210, 12);
// pháo đài tròn có răng cưa (manga)
S(`M930 ${F - 40}V400h-12v-40h26v18h22v-18h26v18h22v-18h26v18h22v-18h26v40h-12V${F - 40}z`); arch(1015, 520, 34, 62); arch(970, 470, 20, 40); arch(1060, 470, 20, 40);
// lan can cột nhỏ quanh sân tròn (anime), chạy phía sau
for (const [a, b] of [[1650, 1850], [2950, 3420]]) { B(a, 548, b - a, 10); for (let x = a + 14; x < b; x += 30) L(x, 558, x, 594); }

// ---------- hố chông ----------
S(`M${PL} ${F}Q${PL + 40} 596 ${PL + 170} 586H${PR - 170}Q${PR - 40} 596 ${PR} ${F}V${BED}H${PL}z`); // mép hố bên kia
p(`M${PL + 60} 628Q${PL + 110} 606 ${PL + 190} 602H${PR - 190}Q${PR - 110} 606 ${PR - 60} 628`);
for (let x = PL + 230; x < PR - 200; x += 80) L(x, 586, x, 602);
for (let i = 0; i < 74; i++) { const x = PL + 22 + i * 14.4, y = 636 + ((i * 7) % 5) * 4; L(x - 4, TIP + 12, x, y, x + 4, TIP + 12); } // hàng xa
for (let i = 0; i < 50; i++) { const x = PL + 12 + i * 22; S(`M${f(x - 8)} ${BED}L${f(x)} ${TIP + ((i * 5) % 3) * 3}L${f(x + 8)} ${BED}z`); } // hàng gần, chân đứng trên đầu chông

// ---------- hai bờ đá ----------
S(`M0 ${F}H${PL}V1010H0z`); S(`M${PR} ${F}H${W}V1010H${PR}z`); S(`M${PL} ${BED}H${PR}V1010H${PL}z`);
for (const [a, b] of [[0, PL], [PR, W]]) {
  L(a, F - 40, b, F - 40); L(a, 676, b, 676);
  for (let x = a + 60; x < b; x += 130) { L(x, F - 40, x - 18, F); L(x + 40, F, x + 40, 676); }
  for (let r = 0; r < 4; r++) { L(a, 760 + r * 84, b, 760 + r * 84); for (let x = a + 50 + (r % 2) * 90; x < b; x += 180) L(x, 676 + r * 84, x, 760 + r * 84); }
}
for (let x = PL + 90; x < PR; x += 180) L(x, BED, x, 1010);
L(PL, 928, PR, 928);
// bệ đá và bình đá ở hai sân (manga)
for (const x of [1105, PR + 170]) { B(x - 30, 596, 60, 44); S(`M${x - 14} 596q-26 -28 -10 -50h48q16 22 -10 50z`); }

// ---------- bờ trái: bậc tường gãy, cổng vòm, cột tượng cánh ----------
const LEDGE = (x, y, w, s) => { B(x, y, w, 18); L(x + 8, y + 9, x + w - 8, y + 9); if (s) T(s, x + w / 2, y - 20, 26); };
S(`M430 ${F}V500H700L712 560L700 ${F}z`); bricks(440, 510, 240, 110, 7); LEDGE(424, 488, 284, 'tường gãy, đứng được');
S(`M1150 ${F}V330H1215V262H1290V180H1500V262H1575V330H1640L1652 420L1640 ${F}z`); // cổng
arch(1395, F, 230, 340); p('M1262 640V415A133 133 0 0 1 1528 415V640');
// nhìn qua cổng: biển và cầu
o.push('<clipPath id="gate"><path d="M1280 600V415A115 115 0 0 1 1510 415V600z"/></clipPath><g clip-path="url(#gate)">'); L(1280, 420, 1510, 420); wave(1300, 452, 50); wave(1420, 474, 50); wave(1296, 520, 50); bridge(); o.push('</g>'); L(1280, 600, 1510, 600);
C(1395, 236, 40); C(1395, 236, 24); C(1395, 236, 8); for (const x of [1210, 1580]) { C(x, 420, 20); p(`M${x + 6} 406q-20 14 0 28`); }
bricks(1158, 440, 100, 190, 5); bricks(1534, 440, 100, 190, 5);
LEDGE(1140, 318, 88, ''); LEDGE(1562, 318, 88, ''); LEDGE(1278, 164, 234, 'đỉnh cổng vòm');
B(900, 470, 170, 18); L(916, 488, 916, F); L(1054, 488, 1054, F); L(930, 488, 930, F); L(1040, 488, 1040, F); T('bệ đá', 985, 452, 26);
S(`M1656 ${F}V360h-10v-20h76v20h-10V${F}z`); for (let y = 390; y < F; y += 44) L(1656, y, 1712, y + 8); S('M1666 340l8 -44l-34 -34l44 14l44 -30l-24 48l4 46z');

// ---------- bờ phải: tháp mái vòm ----------
{
  const c = 3760;
  S(`M${c - 230} ${F}V470H${c + 230}V${F}z`); for (let i = -3; i <= 3; i++) arch(c + i * 62, F, 40, 118);
  S(`M${c - 185} 460V200H${c + 185}V460z`); for (const i of [-2, -1, 0, 1, 2]) { arch(c + i * 68, 420, 34, 84); arch(c + i * 68, 300, 26, 50); } L(c - 185, 330, c + 185, 330);
  S(`M${c - 200} 206h400v-22h-400z`); S(`M${c - 150} 100h300v84h-300z`); for (let i = -3; i <= 3; i++) arch(c + i * 40, 176, 20, 52);
  S(`M${c - 162} 100h324q-16 -170 -162 -190q-146 20 -162 190z`); for (const k of [-0.6, -0.25, 0.25, 0.6]) p(`M${c + 162 * k} 100Q${c + 150 * k} -40 ${c} -90`);
  S(`M${c - 26} -88v-46h52v46z`); S(`M${c - 32} -134q32 -46 64 0z`); L(c, -157, c, -205); C(c, -178, 6);
  LEDGE(c - 246, 458, 492, 'ban công tháp, đứng được'); LEDGE(c - 206, 288, 412, 'gờ tầng hai');
}
S(`M3180 ${F}V520H3400V${F}z`); bricks(3186, 530, 200, 100, 5); LEDGE(3172, 508, 236, 'tường gãy, đứng được');
S(`M4130 ${F}V500H4330L4342 560L4330 ${F}z`); bricks(4136, 520, 190, 110, 5); LEDGE(4122, 488, 216, 'bậc tường');
S(`M4400 ${F}V150h-12v-22h84v22h-12V${F}z`); S('M4392 128q38 -70 76 0z'); L(4430, 92, 4430, 50); for (const y of [230, 340, 450]) arch(4430, y, 24, 54); // tháp canh nhỏ (manga)

// ---------- dưới cùng: chân đảo, sóng, cầu gỗ gấp khúc ----------
S(`M0 1010H${W}V1130H0z`); for (let x = 60; x < W; x += 210) arch(x + 60, 1130, 90, 84);
for (let i = 0; i < 26; i++) p(`M${i * 190 - 30} 1150q30 -54 62 -20q26 -50 62 4q30 -20 66 16`);
for (let r = 0; r < 6; r++) for (let i = 0; i < 18; i++) wave(40 + i * 270 + (r % 2) * 130, 1215 + r * 80, 120);


man(1775); man(3025);
// một người đứng trên chông, máu toé
man(2380, TIP); for (const [a, b] of [[-46, -30], [-34, -52], [-14, -40], [16, -44], [36, -50], [50, -26]]) { L(2380 + a * 0.35, TIP + b * 0.3, 2380 + a, TIP + b); C(2380 + a * 1.25, TIP + b * 1.3, 4); }

T('đảo chính và tháp Hell Climb Pillar ở xa', 2330, -10, 32);
T('máu toé liên tục', 2520, 520, 30); T('hố chông rộng 1100, chân đứng trên đầu chông', 2400, 830, 32);
T('cầu sang đảo chính', 1880, 190, 28); L(1840, 204, 1840, 476); T('tháp mái vòm', 3760, -230, 32); T('cổng vòm, cột tượng cánh', 1480, 80, 32);
T('tường đá cao', 200, -270, 30); T('tường đá cao', 4600, -270, 30); T('tháp canh nhỏ', 4400, 20, 28); T('pháo đài tròn', 1015, 340, 26);
T('chân đảo, sóng: chỉ thấy lúc camera lùi xa', 2500, 1190, 34);
T('P1', 1775, 672, 30); T('P2', 3025, 672, 30);

const svg = (title, x, y, w, h) => { const k = w / 4800; return `<h2>${title}</h2><svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}"><g fill="none" stroke="#111" stroke-width="${3 * Math.max(0.6, k)}" stroke-linecap="round" stroke-linejoin="round">${o.join('')}</g><g fill="#111" stroke="#fff" stroke-width="8" paint-order="stroke" stroke-linejoin="round" text-anchor="middle" font-family="Arial">${t.join('')}</g></svg>`; };
const V = [['toan-canh', 'Toàn cảnh, rộng 4800', 0, -900, 4800, 2600], ['giua', 'Giữa map: hố chông', 1600, -60, 1600, 920], ['trai', 'Bờ trái: tường gãy, cổng vòm', 0, -300, 2000, 1160], ['cau', 'Cổng vòm và cầu sang đảo chính', 1100, 60, 1100, 640], ['phai', 'Bờ phải: tháp mái vòm', 2800, -300, 2000, 1160]];
const html = `<!doctype html><html lang="vi"><meta charset="utf-8"><title>Phác thảo map AIR SUPPLENA ISLAND</title><style>body{margin:20px;background:#fff;color:#111;font:15px system-ui,sans-serif}h2{font-size:18px;margin:24px 0 6px}svg{display:block;width:100%;border:1px solid #111}</style><h1>AIR SUPPLENA ISLAND: phác thảo một nét</h1>${V.map(([, ...v]) => svg(...v)).join('\n')}</html>`;
writeFileSync('design/phac-thao-air-supplena.html', html);
mkdirSync('design/anh/phac-thao-air-supplena', { recursive: true });
const b = await chromium.launch({ channel: 'msedge' });
const g = await b.newPage({ viewport: { width: 1900, height: 1000 } });
await g.setContent(html);
const els = await g.$$('svg');
for (let i = 0; i < els.length; i++) await els[i].screenshot({ path: `design/anh/phac-thao-air-supplena/${V[i][0]}.png` });
await b.close();
