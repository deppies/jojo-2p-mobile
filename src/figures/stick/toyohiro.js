// Toyohiro Kanedaichi (Phần 4), chủ cột điện Super Fly. Nhân vật phụ đi trên map Super Fly (src/stages/superfly.js), không chọn được.
// Theo màu anime tập 31-32, mặt nạ thứ nhất. Ghi chú ngoại hình: design/ghi-chu/toyohiro.md.
import { F, L, dot, fold, flat, P, ARM, LEG, nline, nP, ring } from './common.js';

const K = {
  skin: flat('#f0c795'), skinB: flat('#c08a66'), skinD: '#d3a274',
  hat: flat('#49a35b'), hatD: '#2f7d48', hatH: '#74c67c', visor: flat('#3a8f50'),
  hair: flat('#a63a35'), hairD: '#78272e', mask: flat('#1c1a26'), scar: '#b5623c',
  pur: flat('#5b34b4'), purB: flat('#40248a'), purD: '#40248a', lil: flat('#b99bea'),
  vest: flat('#9bd68d'), vestD: '#70b472', vestL: '#3f7f52',
  strap: flat('#3a9455'), strapD: '#27703f',
  gold: flat('#eecb45'), goldB: flat('#b8912e'), goldD: '#a87a26', pink: flat('#cf6fc4'),
  spider: '#8a6a1e', wing: flat('#7a6cf0'), wingD: '#3f34a8',
  pant: flat('#24402f'), pantB: flat('#18301f'), pantD: '#182c22', seam: '#5d9a3e',
  iron: flat('#c9ced8'), ironB: flat('#8f96a8'), ironD: '#8f96a8', ironH: '#f3f6fa', red: '#a8443f',
  boot: flat('#7a62c4'), bootB: flat('#54408f'), bootD: '#54408f', sole: '#a03a86', belt: flat('#6b3f2a'),
  steel: flat('#cfd6e2'), steelD: '#8d97aa', grip: flat('#3d3a52'), gripH: '#6d6a8c',
};

function arm({ U, L: B }, far) {
  P(B, ARM.replace('0,-27', '0,-22'), far ? K.skinB : K.skin);
  P(U, ARM, far ? K.skinB : K.skin);
  if (!far) {
    F(U, '-7.6,34! -4,40 -3.8,80 -4.4,108 -7,100!', K.skinD);
    F(B, '-7.4,8 -4.2,2 -3.8,60! -7.3,60!', K.skinD);
  }
  // vòng tay vàng bản to, khắc lá
  P(B, '-8.6,64! 8.6,61! 9.4,74 8.8,90! -8.8,88! -9.6,75', far ? K.goldB : K.gold);
  if (!far) {
    F(B, '-8.6,64! -4.6,63.4! -5,88.2! -8.8,88! -9.6,75', K.goldD);
    L(B, '0.6,67! 1,84!', 1, K.goldD);
    for (const y of [71, 76, 81]) L(B, `-3,${y - 4}! 0.8,${y}! 5,${y - 4}!`, 0.8, K.goldD);
  }
  // tay áo tím ngắn, xắn sát vai
  const c = far ? K.purB : K.pur;
  P(U, '-9,-2 -6.8,-21 0,-29 6.8,-21 9,-2! 9.8,22 8.9,32! 4,29! 0,33! -4.6,29! -9,32! -9.8,22', c);
  if (!far) {
    F(U, '-9,-2 -6.8,-21 -3,-27 -4.8,0 -4.6,29! -9,32! -9.8,22', K.purD);
    fold(U, '6.4,25 2,19 -3,23', 1, K.lil);
  }
}

function leg({ U, L: B, F: Ft }, far) {
  const [c, b] = far ? [K.pantB, K.bootB] : [K.pant, K.boot];
  // giày cao cổ tím, đế tím hồng
  P(Ft, '-6.4,-12! 6,-12! 7.6,-2 14,1 19.4,4.4 19.4,8.6! -7.4,8.6! -7.6,0', b);
  F(Ft, '-7.5,6! 19.6,6! 19.4,9! -7.4,9!', K.sole);
  P(B, '-7.4,68! 7.4,68! 7,104! -6.8,104!', b);
  if (!far) {
    F(Ft, '-6.4,-12! -2.6,-12! -3.4,0 -2,6! -7.5,6! -7.6,0', K.bootD);
    fold(Ft, '6,-2 9,3 8.6,6', 0.8, K.bootD);
    F(B, '-7.4,68! -3.4,68! -3.4,104! -6.8,104!', K.bootD);
    L(B, '-7,84! 7,82!', 1.2, K.bootD);
    F(B, '1.4,80! 6.2,79.4! 6.2,87! 1.4,87.6!', K.gold);
    F(B, '2.8,82! 5,81.7! 5,85! 2.8,85.3!', K.bootD);
  }
  // quần rộng, ống bó vào cổ giày
  P(B, '-9,0 -6.4,-20 0,-27 6.4,-20 9,0 10,40 9,66 8.4,76! 2,72! -3,77! -8.6,74! -9.6,44', c);
  P(U, LEG.replace(/-10,0/, '-11.4,0').replace(/ 10,0!/, ' 11.4,0!'), c);
  if (far) {
    L(B, '-8.6,-10! 8,-7!', 3, '#74302f');
    P(B, '0.6,-22 7.4,-18 11.6,-5 9.4,9 2.6,13 -3.4,7 -5,-6 -3,-17', K.ironB);
    return;
  }
  F(U, '-11.4,0 -7,-19 -3,-26 -4.6,40 -4,112 -6.4,117 -9,100!', K.pantD);
  F(B, '-9,0 -5,-12 -5,40 -5,75.6! -8.6,74! -9.6,44', K.pantD);
  // đường may xanh sáng dọc ống
  L(U, '6,-8 7.6,20 5.6,60 6.4,98', 1.7, K.seam);
  L(B, '6.4,18 7.4,44 5.6,72', 1.7, K.seam);
  fold(U, '-2,84 3,76 5,66', 0.9, K.seam);
  // miếng sắt bọc gối, đai đỏ
  L(B, '-8.6,-10! 8,-7!', 3, K.red);
  P(B, '0.6,-22 7.4,-18 11.6,-5 9.4,9 2.6,13 -3.4,7 -5,-6 -3,-17', K.iron);
  F(B, '-3,-17 0,-19 -1,-6 2,6 6,12 2.6,13 -3.4,7 -5,-6', K.ironD);
  F(B, '4,-16 7.6,-12 8.6,-4 5.6,-8', K.ironH);
}

// Trâm vàng hình đa giác, đầu dưới gắn khuy hồng tím
function brooch(T, x, fn) {
  const m = (u, v) => T(x + u, 43 + v);
  L(m, '-3.8,6! -5,-0.6! 0,-6.4! 5,-0.6! 3.8,6!', 1.3, K.gold);
  for (const [u, v] of [[-3.8, 6], [-5, -0.6], [5, -0.6], [3.8, 6]]) dot(m(u, v), 1.25, K.gold);
  fn(m);
  dot(m(0, -6.8), 2.5, K.pink);
  dot(m(0, -6.8), 1.1, K.purD);
}

function torso(T) {
  // hông quần và bụng trần
  P(T, '-12.4,8! 12.4,8! 13,-3 9,-9 -9,-9 -13,-3', K.pant);
  F(T, '-12.4,8! -6,8! -6,-8.6 -9,-9 -13,-3', K.pantD);
  P(T, '-9.6,30! 9.6,30! 9.4,18 10.6,7! -10.6,7! -9.4,18', K.skin);
  F(T, '-9.6,30! -5.4,30! -5,18 -6,7! -10.6,7! -9.4,18', K.skinD);
  L(T, '2.4,25 2.8,17 2.4,10', 0.9, K.skinD);
  for (const y of [21, 15.6]) L(T, `-2.4,${y}! 2.4,${y - 0.8} 7,${y}!`, 0.8, K.skinD);
  // áo trong tím ló ở cổ và nách
  P(T, '-8,58! 8,58! 14.4,52 13.6,42! -13.6,42! -13.6,53', K.pur);
  // áo ngoài cụt, hở nách, vạt cài lệch
  P(T, '-9.4,57.4! -6,56.6! 0.6,49! 6.6,56.6! 9.6,57.2! 12.8,50 11.4,42 12.4,33 11,24.6! 5,26! 0,23.8! -6,26! -11,24.4! -12.4,34 -11.6,42 -12.8,51', K.vest);
  F(T, '-9.4,57.4! -6.4,56.8! -7.4,44 -6.8,34 -7.6,25.6! -11,24.4! -12.4,34 -11.6,42 -12.8,51', K.vestD);
  L(T, '-1.6,49! 1.6,45 6.4,41.6 7,34 3.4,27.6 -2.6,28 -4,33', 0.9, K.vestL);
  for (const [x, y] of [[-1.8, 41], [-2.2, 35], [3.4, 39], [4, 33]]) dot(T(x, y), 1.1, K.gold);
  fold(T, '10.8,31 6.4,29 8,26', 0.8, K.vestD);
  // hai dây đeo từ trâm xuống thắt lưng
  for (const [x, e, c] of [[-7.6, -7.2, K.strapD], [8, 7.4, null]]) {
    P(T, `${x - 1.9},37! ${x + 1.9},37! ${e + 1.7},9! ${e - 1.7},9!`, K.strap);
    if (c) F(T, `${x - 1.9},37! ${x - 0.3},37! ${e - 0.2},9! ${e - 1.7},9!`, c);
    L(T, `${e - 1.7},11.8! ${e},9.6! ${e + 1.7},11.8!`, 1, K.pink);
  }
  brooch(T, -7.6, (m) => { // nhện vàng
    for (const s of [-1, 1]) for (const [a, b] of [[3.6, 3.8], [2, 4.4], [-0.2, 4.2], [-2.2, 3.4]]) L(m, `0,0.8! ${s * b * 0.55},${a}! ${s * b * 0.86},${a - 1.8}!`, 0.7, K.spider);
    dot(m(0, -0.6), 1.7, K.spider);
    dot(m(0, 1.8), 1.1, K.spider);
  });
  brooch(T, 8, (m) => { // bướm tím
    for (const s of [-1, 1]) {
      F(m, `0,0.6! ${s * 1.6},3.6 ${s * 4.2},4! ${s * 3.6},0.8 ${s * 1},0!`, K.wing);
      F(m, `0,0.4! ${s * 3},-0.4 ${s * 2.6},-3.4! ${s * 0.6},-1.6!`, K.wingD);
    }
    L(m, '0,2.6! 0,-2.6!', 0.8, K.wingD);
  });
  // thắt lưng nâu, khoá vàng khắc lá, khuy treo
  P(T, '-12.6,10! 0,8.4 12.6,10! 12.8,4.6! 0,3 -12.8,4.6!', K.belt);
  for (const x of [-8.6, -5.6, 9.6]) dot(T(x, 6.6), 0.9, K.gold);
  P(T, '-1.6,10.6! 6.6,10.6! 7.4,6.6 6.6,1.8! -1.6,1.8! -2.4,6.4', K.gold);
  F(T, '-1.6,10.6! 0,10.6! 0,1.8! -1.6,1.8! -2.4,6.4', K.goldD);
  L(T, '1.4,3.2! 4.8,9!', 0.8, K.goldD);
  L(T, '1.6,6.6! 3,6! 3,3.8!', 0.7, K.goldD);
  L(T, '3,8.8! 4,7.6! 5.6,6.6!', 0.7, K.goldD);
}

function head(T, H) {
  // cổ, cổ áo tím dựng viền tím nhạt xẻ giữa
  P(H, '-5,-9! 6,-9! 6,-22! -5,-22!', K.skin);
  F(H, '-5,-9! 6,-9! 6,-14.6 -5,-18!', K.skinD);
  P(T, '-7.6,55! 7,55! 1.8,50.4!', K.skin);
  P(T, '-8.6,64.4! -4.4,62! 1.6,51.6! 6,61.4! 8.4,62.8! 9.6,55.4! 4,47.6! -8.6,53!', K.pur);
  F(T, '-8.6,64.4! -5.8,62.8! -5.4,53! -8.6,53!', K.purD);
  L(T, '-4.6,61.6! -1.2,56.4! -0.8,53.6! 1.7,50.8! 4,54! 4.2,57! 6,61!', 1.5, K.lil);
  // mặt
  P(H, '0,15.4 10,11.6 14.6,2 13.2,-7 7.4,-14.8 0,-16 -8.6,-13 -14,-5 -14.4,3 -10,11.6', K.skin);
  F(H, '-11,-6 -5,-6.6 -1.6,-11 4.6,-15.6! 0,-16 -8.6,-13', K.skinD);
  // nửa trên mặt đen như đeo mặt nạ
  F(H, '-4.6,8! 14.2,8! 15.2,1.6! 13.6,-2.8 9.4,-1.2 7.6,-3 3,-3.2 -1,-0.6 -4.2,2!', K.mask);
  // vết như đường chỉ khâu trên má
  L(H, '4,-3.6! 3.4,-12.4!', 1.3, K.scar);
  for (const y of [-5.4, -8, -10.6]) L(H, `1.4,${y - 0.3}! 6,${y + 0.3}!`, 1.05, K.scar);
  L(H, '11.6,-3.4! 11,-9.4!', 1, K.scar);
  for (const y of [-5.2, -7.8]) L(H, `9.8,${y}! 12.8,${y + 0.4}!`, 0.9, K.scar);
  // tóc nâu đỏ ló dưới mũ: mai tóc vểnh và chỏm sau gáy
  P(H, '-14.8,8! -4,9! -2.6,2.6! -4.6,3.6! -5,-1.2! -7.4,1.8! -8.8,-4! -10.8,-8.4! -12,-6! -14.4,-10.4! -16.4,-2 -16.4,4', K.hair);
  F(H, '-14.8,8! -11,8.4! -11.4,0 -12,-6! -14.4,-10.4! -16.4,-2 -16.4,4', K.hairD);
  P(H, '-10,1.6 -7,3 -5.6,0.6 -6.4,-5 -8.6,-6', K.skin);
  L(H, '-8.8,0.4 -7.2,0.4 -7.4,-3.4', 0.8, K.skinD);
  // mũ: chóp phồng to đổ ra sau, dải mũ có khuy vàng, lưỡi trai cong hất cao
  P(H, '-14.4,9! -20.6,12.6 -21.6,19.4 -15,25.4 -4,28 7.4,27.6 15.4,23.4 18.2,16.4 15,9.4!', K.hat);
  F(H, '-14.4,9! -20.6,12.6 -21.6,19.4 -15,25.4 -9,27 -14.6,20 -11,12 -6,10!', K.hatD);
  F(H, '1,25.6 8,25.4 13.6,21.6 14.6,17.6 9,22', K.hatH);
  L(H, '-8,24.4 -10.6,19 -7.6,13.4', 1, K.hatD);
  L(H, '16.6,17 7,18.6 -1,17', 1, K.hatD);
  P(H, '-15,11! -4,13.4 8,13.6 15.8,11.8! 15.6,6.2! 4,7.4 -6,7 -14.8,4.6!', K.visor);
  L(H, '-14.6,9.6! -4,11.8 7,12 15.4,10.4!', 0.7, K.gold);
  for (const x of [-9, -3.6]) dot(H(x, 8.2 + (x + 9) * 0.12), 1.2, K.gold);
  P(H, '-0.6,8.2! 8,11.4 16,13.2 24.4,13.4 26,10.6 20,6.8 11,4.8 2,5.4!', K.hat);
  F(H, '-0.6,8.2! 2,5.4! 11,4.8 20,6.8 26,10.6 25.4,12.4 17,9 8,7.2', K.hatD);
  L(H, '2.4,9.4 10,11.8 20,13', 0.8, K.hatH);
}

function toyohiro(R) {
  arm(R.armB, true);
  leg(R.legB, true);
  leg(R.legF, false);
  torso(R.T);
  arm(R.armF, false);
  head(R.T, R.H);
}

// ---------- Đồ vật ----------
// Dao gập giấu trong lòng bàn tay chai. m: gốc ở chỗ gập, x dọc theo lưỡi
function knife(m) {
  nP(m, '0,-1.7! 11,-1.9! 17,0.4! 11,1.6! 0,1.6!', K.steel);
  F(m, '0,0.2! 17,0.4! 11,1.6! 0,1.6!', K.steelD);
  nP(m, '1,-2.2! -13,-2.6 -15,0 -13,2.6 1,2.2!', K.grip);
  nline(m, '-12.6,-1! -1,-0.8!', 0.8, K.gripH);
  ring(m, 0, 0, 1.2, K.goldD);
}
// Móc thép đầu dây cáp, để bắn ra ngoài cột. x hướng bay
function hook(m) {
  nline(m, '-14,0! -4,0!', 2.2, K.grip);
  nP(m, '-6,-2.6! 3,-2.2! 3,2.2! -6,2.6!', K.steel);
  F(m, '-6,0.4! 3,0.4! 3,2.2! -6,2.6!', K.steelD);
  for (const s of [-1, 1]) {
    nline(m, `2,0! 9,${s * 2.4} 11,${s * 6.6} 6.4,${s * 9.4}!`, 2.2, K.steelD);
    nline(m, `2,-0.4! 8.6,${s * 2 - 0.4} 10.4,${s * 6 - 0.4}`, 0.9, K.ironH);
  }
  ring(m, -6, 0, 2.6, K.gold);
  ring(m, -6, 0, 1.1, K.grip);
}

export default {
  user: { id: 'toyohiro', name: 'Toyohiro Kanedaichi', draw: toyohiro, rig: { build: 0.84, chest: 1, shoulder: 9, headScale: 0.8 } },
  items: [
    { id: 'pocketKnife', name: 'Dao gập', draw: knife, big: 7 },
    { id: 'cableHook', name: 'Móc đầu dây cáp', draw: hook, big: 7 },
  ],
};
