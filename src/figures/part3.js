// Phần 3: DIO (The World), Jotaro Kujo (Star Platinum), Death 13 (Stand của Mannish Boy).
import { S, F, M, L, fold, dot, free, band, corner, at, heart, muscles, tone, sh, hi, hem, lerp, add, INK } from './core.js';
import { px, scythe, cigarette } from './props.js';

// ---------- DIO ----------
const DI = { skin: '#f0d0b8', hair: '#ecd04c', jacket: '#f0a93c', black: '#1e1d28', green: '#5cb44c', wrist: '#b08c44', boot: '#b49b62', lining: '#8f93a8' };
const makeDio = (high) => ({
  skin: DI.skin, torso: DI.black, hips: DI.black, uArm: high ? DI.skin : DI.jacket, fArm: high ? DI.skin : DI.jacket, hand: DI.skin, thigh: DI.jacket, shin: DI.boot, foot: DI.boot,
  build: 1.24, chest: 1.28, shoulder: 9, sleeve: !high,
  thighPath: '0,-12 10,-7 13,18 12,50 8,90 0,104 -7.6,92 -11,56 -12.6,22 -10.4,-6',
  shoe: '-5,-7! 4.2,-7! 8,-1 15,3 21.6,2.4! 20,7.4! 4,7.4! 2,5.4 -1.6,5.4! -2,7.4! -6.2,7.4! -6.4,0',
  behind: ({ T }) => {
    // dây đeo quần buông vòng ra sau hông
    L(T, '-6,3 -16,-12 -19,-10 -13,2', 2.9, sh(DI.green));
    L(T, '-6,3 -16,-12 -19,-10 -13,2', 1.8, DI.green);
    if (!high) S(T, '-12,54 -17,40 -17,20 -13,12! -6,16 -4,40', sh(DI.jacket)); // lưng áo khoác
  },
  arm: ({ U, L: B, W }, back, c) => {
    const j = c(DI.jacket);
    if (high) {
      S(U, '-6,-6 -4,-16 3,-17 7,-8 4,-2 -2,0', c(DI.black), 0.7); // quai áo ba lỗ
      fold(U, '5,10 7,30 2,44', 0.8, sh(c(DI.skin)));
      fold(U, '-6,56 0,66 6,58', 0.7, sh(c(DI.skin)));
    } else {
      S(U, '-9,26 -12.6,6 -10,-14 -2,-24 8,-20 12.6,-4 11.6,18 8,30 0,34', j); // vai áo phồng vuông
      F(U, '-9,26 -12.6,6 -10,-14 -4,-21 -5,0 -3,32', sh(j));
      F(U, '0,-20 8,-18 11,-4 8,6 2,-4', hi(j), 0.85);
      S(U, '-8,34 -9.4,60 -8,92 0,102 8,92 9.4,60 8.6,34 0,40', j); // ống tay rộng
      F(U, '-8,34 -9.4,60 -8,92 -2,98 -3,60 -3,38', sh(j));
      fold(U, '8,40 2,50 -6,48', 1.1, sh(j));
      fold(U, '9,66 2,74 -7,72', 1.1, sh(j));
      S(B, '-8,-4 8,-4 9.4,20 8,50 6,64! 0,60 -6,66! -8.6,44 -9.4,18', j);
      F(B, '-8,-4 -3,-3 -3,30 -4,63 -6,66! -8.6,44 -9.4,18', sh(j));
      fold(B, '8.6,16 3,24 -6,22', 1, sh(j));
      fold(B, '8,38 3,46 -5,44', 0.9, sh(j));
    }
    for (let i = 0; i < 5; i++) { // vòng kim loại xếp chồng ở cổ tay
      const y = 66 + i * 6.6;
      S(B, `-5.8,${y} 5.8,${y - 1} 5.8,${y + 5} -5.8,${y + 6}`, c(DI.wrist), 0.6);
      F(B, `1,${y + 0.6} 4.6,${y} 4.6,${y + 2} 1,${y + 2.6}`, hi(c(DI.wrist)));
    }
    for (const [x, y] of [[-2.8, 8], [-0.2, 8.4], [2.4, 8]]) F(W, `${x - 0.8},${y - 1} ${x},${y + 1} ${x + 0.8},${y - 1}`, INK); // móng đen
  },
  leg: ({ U, L: B, F: Ft }, back, c) => {
    const j = c(DI.jacket);
    const g = c(DI.green);
    F(U, '0,-13 10,-8 12,8! 1,0! -11,12! -10.4,-7', c(DI.black)); // quần chaps: cạp hở lộ quần đen
    fold(U, '11.6,9 1,1 -10.6,13', 0.9, sh(j));
    fold(U, '9,60 1,74 -7,70', 1.1, sh(j));
    fold(U, '8,82 0,90 -7,86', 1, sh(j));
    F(U, '5,14 9.6,28 8.4,48 5.4,34', hi(j), 0.8);
    for (let y = 52; y < 96; y += 7) fold(B, `-5,${y} 0,${y + 4} 4.8,${y - 1}`, 0.6, sh(c(DI.boot))); // bốt chun nhiều vòng
    // ống quần cắt nham nhở viền xanh
    S(B, '-8,-2 7,-4 8.6,18 8,44 9,62! 4,52! 1.6,72! -2.6,56! -8.4,68! -9.4,40 -9.6,14', j);
    F(B, '-8,-2 -2,-3 -2.6,30 -2.6,56! -8.4,68! -9.4,40 -9.6,14', sh(j));
    L(B, '8.6,61! 4,51.6! 1.6,71! -2.6,55.6! -8.2,67!', 1.3, g);
    fold(B, '8,14 2,24 -7,20', 1, sh(j));
    heart(at(U, 1.4, 97, -2.8), 0, 0, 7.6, g); // trái tim che gối
    for (const s of ['5,-3 8,0 9,4', '9,-0.6 12,2 13,5.4']) fold(Ft, s, 0.7, sh(c(DI.boot)));
    F(Ft, '-6,7.4! 20,7.4! 20.4,6.2! -6.2,6!', tone(c(DI.boot), 0.5));
  },
  body: ({ T }) => {
    muscles(T, '#6c6c86', 0.9);
    F(T, '6,47 11,47 12,42 8,39', '#6c6c86', 0.6);
    if (!high) {
      S(T, '9,57! 13.4,53 16,43 14,28 14,16 11.6,12! 10.4,20 8,34 7.4,46', DI.lining); // vạt áo phía xa lật lớp lót
      S(T, '11,56! 14.4,52 16.6,42 14.6,28 14.4,16 11.6,12! 12,24 10.4,34 10.6,46', DI.jacket);
      S(T, '-7,58! -13,53 -15,43 -14,28 -14.4,14 -9,11! -5.6,18 -3,32 -0.6,44 -2,54', DI.jacket); // vạt áo phía gần
      F(T, '-7,58! -13,53 -15,43 -14,28 -14.4,14 -9,11! -9,28 -7,44', sh(DI.jacket));
      L(T, '-5,57 -0.8,44 -3.2,32 -5.8,18 -9,11', 1.2, DI.lining);
      fold(T, '-3,36 -8,32 -13,34', 1, sh(DI.jacket));
    }
  },
  mid: ({ T }) => {
    const g = DI.green;
    S(T, '-12.4,8 0,4 12,7 11.8,2.4 0,-0.6 -12.4,3.4', g); // thắt lưng đốt xanh
    for (const x of [-10.6, -8.4, -6.2, -4, 8.4, 10.4]) L(T, `${x},${6.4 - (x + 12) * 0.14} ${x},${2 - (x + 12) * 0.12}`, 0.7, sh(g));
    for (const s of ['-4,2 -8,-8 -11.6,-16', '7.4,2 11,-8 15,-11']) { // hai dây đeo thả lỏng trước hông
      L(T, s, 4, tone(g, 0.5));
      L(T, s, 2.8, g);
    }
    dot(T(-4.4, 1), 0.8, tone(g, 0.5));
    dot(T(7.8, 1), 0.8, tone(g, 0.5));
    heart(T, 2.4, 2.6, 5, g);
  },
  hair: ({ H }) => {
    const h = DI.hair;
    M(H, [
      '-12,-3! -14.4,6 -13,14 -6,19 4,20 11,15 13.4,7! 10,9.4 6,7.4 2,9.4 -3,7.6 -6,4 -8,-2!',
      '-13.4,6 -21,13 -23.6,22! -15,19 -9,17', '-12,12 -17,24 -16.4,33! -9,26 -4,18', '-7,16 -8,30 -3,41! 1,29 3,18', '0,18 4,30 11,37! 10,26 9,16',
      '6,17 14,24 21,28! 18,18 12,11', '-13,2 -20,4 -25,9! -19,9.6 -12,10', ['11,12 17,13 22,17', 3], ['-11,-2 -16,-7 -17,-14', 3], ['-9,-4 -11.6,-10 -10,-17', 2.2],
    ], h);
    for (const s of ['-12,14 -14.4,22 -15.4,29', '-5,20 -4.6,29 -3,36', '3,20 5.4,28 9,33', '10,16 14,20 18,24', '-15,6 -19,9 -22,16']) fold(H, s, 1, sh(h));
    for (const s of ['-9,15 -11.6,22 -13,27', '-1,21 0,28 -1,33', '7,18 10,22 14,25']) fold(H, s, 0.9, hi(h));
    if (!high) {
      L(H, '-9,7.6 -2,9 5,9 12,7', 1.8, sh(DI.green)); // vòng trán xanh có trái tim
      L(H, '-9,8 -2,9.4 5,9.4 12,7.4', 1, DI.green);
    }
    M(H, [['1,12 0.6,7 2.8,3', 1.9], ['4,12 4.6,8 3.4,5', 1.5], ['10,11.6 12.6,8 12,3.6', 1.7]], h, 0.8); // tóc mái
    if (!high) heart(H, 7, 9.2, 3.5, DI.green, 0.8);
    fold(H, '2,3.8 4.6,1.9 6.6,1.8', 0.75, '#b8962e');
    fold(H, '8.4,1.8 10,1.9 12,3.8', 0.65, '#b8962e');
    for (const y of [-4.4, -6.6]) dot(H(-5.4, y), 0.95, '#f0c22e', 0.8); // hai khuyên tai vàng
    if (high) { // vết máu nhuộm thái dương
      fold(H, '1,6 0,2 1.4,-3', 0.7, '#b02c3c');
    }
  },
  collar: ({ T, H }) => {
    L(H, '-6.4,-13.4 -1,-15.6 3.6,-18', 0.8, '#b0637a'); // sẹo nối cổ (thân của Jonathan)
    S(T, '-6,55 8,55 7.4,61 1,59.4 -5.4,61.4', DI.black);
    fold(T, '-5,60.4 1,58.4 7,60', 0.8, '#6c6c86');
    if (!high) {
      S(T, '-7.6,56 -9,64! -4.6,61 -3,56', DI.lining, 0.8); // cổ áo xám bẻ ra
      S(T, '7.6,56 10.6,62! 11.6,56', DI.lining, 0.8);
    }
  },
});
export const dio = makeDio(false);
export const dioHigh = makeDio(true); // sau khi hút máu Joseph: cởi áo khoác, bỏ vòng trán

// ---------- The World ----------
const TW = { gold: '#f2c63a', pale: '#f6e7a6', blue: '#93a0c2', green: '#58b04a', belt: '#8a5a34', tank: '#d9a92c' };
export const theWorld = {
  skin: TW.blue, torso: TW.gold, hips: TW.gold, uArm: TW.gold, fArm: TW.gold, hand: TW.gold, finger: TW.blue, thigh: TW.gold, shin: TW.gold, foot: TW.gold,
  build: 1.3, chest: 1.32, shoulder: 9, scale: 1.04, noEar: true,
  shoe: '-5,-7! 4.2,-7! 8,-1 15,2 22,3! 19,7.4! -6,7.4! -6.6,1',
  behind: ({ T }) => {
    // hai bình khí trên lưng, dây nối lên mặt nạ
    for (const [x, c] of [[-2, sh(TW.tank)], [-11, TW.tank]]) {
      const Q = at(T, x, 0);
      S(Q, '-6,62! -4,66.5! 3,66.5! 5,62! 5,26! 3,22! -4,22! -6,26!', c);
      F(Q, '-6,62! -4,66.5! -2.6,66.5! -2.6,22! -4,22! -6,26!', sh(c));
      F(Q, '1.6,62! 3.4,62! 3.4,28! 1.6,28!', hi(c));
      L(Q, '-6,58 5,58', 0.9, sh(c));
      L(Q, '-6,30 5,30', 0.9, sh(c));
    }
  },
  arm: ({ U, L: B, W }, back, c) => {
    const g = c(TW.gold);
    // dải đốt ôm vai như xích xe tăng
    S(U, '-9,20 -10.4,2 -7,-14 1,-20 8,-15 10.6,0 9.4,18 0,24', c(TW.pale));
    F(U, '-9,20 -10.4,2 -7,-14 -3,-18 -4,0 -3,22', sh(c(TW.pale)));
    for (const s of ['-10,8 0,13 10,7', '-10,-3 0,1 10.4,-4', '-7,-12 1,-9 8.6,-13']) L(U, s, 0.9, tone(c(TW.pale), 0.55));
    S(U, '-7,82 6.6,81 6,100 0,106 -6,100', c(TW.blue), 0.7); // khuỷu hở
    fold(U, '-4,90 0,94 4.6,90', 0.7, sh(c(TW.blue)));
    S(B, '-7.4,8! 0,2 7.6,8! 7.4,22 5,76 -5,76 -7.2,24', g); // găng giáp vàng
    F(B, '-7.4,8! -2,4 -2,76 -5,76 -7.2,24', sh(g));
    F(B, '3,12 6,16 4.4,50 2.6,36', hi(g), 0.9);
    S(B, '-6,74 6,73 6,81 -6,82', g, 0.8);
    S(B, '-5,84 5,83 5,90 -5,91', c(TW.belt), 0.6);
    dot(W(0, 1.2), 2.8, c(TW.pale), 0.8); // mặt đồng hồ trên mu bàn tay
    dot(W(0, 1.2), 1.2, c('#7fa4c8'));
    for (const [x, y] of [[-3.6, 4.6], [-1, 5.6], [1.8, 5.4], [4.2, 4]]) dot(W(x, y), 1.35, c('#f7b62e'), 0.7); // bi vàng khớp ngón
  },
  leg: ({ U, L: B, F: Ft }, back, c) => {
    const g = c(TW.gold);
    fold(U, '8,24 1,50 4,84', 1, sh(g));
    F(U, '5,14 9,28 8,48 5.6,32', hi(g), 0.8);
    S(B, '-8,6 0,0 7.6,5 7,16 -8,18', c(TW.pale));
    L(B, '-8,12 0,8 7.4,10.6', 0.8, sh(c(TW.pale)));
    heart(at(U, 1.2, 96, -2.8), 0, 0, 6.8, c(TW.green));
    S(B, '-5.6,78 5.4,77 5.6,90 -5.8,91', c(TW.pale));
    L(B, '-5.6,84.6 5.4,83.6', 0.8, sh(c(TW.pale)));
    fold(Ft, '4,-2 9,2 16,4', 0.8, sh(g));
    F(Ft, '-6,7.4! 19,7.4! 19.6,6! -6.3,6!', c(TW.belt));
  },
  body: ({ T }) => {
    muscles(T, sh(TW.gold));
    F(T, '6,48 12.4,48 13.8,42 9,38.6', hi(TW.gold));
    for (const y of [24, 16.4, 9]) F(T, `3.6,${y} 7,${y} 6.8,${y - 4.6} 3.6,${y - 4.6}`, hi(TW.gold), 0.8);
    // hai dây đốt chạy từ vai xuống thắt lưng
    for (const [a, b, c] of [['-4.4,59! -9.6,59! -10.6,44 -9,28 -10,6! -5,6! -4.6,28 -5.4,44', -7.4, TW.pale], ['9.4,58! 13,55 13.4,44 11,28 10.6,6! 7.4,6! 8,28 9.6,44', 10, sh(TW.pale)]]) {
      S(T, a, c);
      for (const y of [52, 45, 38, 31, 24, 17, 10]) L(T, `${b - 2.8},${y - 0.6} ${b + 2.4},${y}`, 0.8, tone(c, 0.55));
    }
  },
  mid: ({ T }) => {
    S(T, '-12.6,7 12,7 11.8,1 -12.4,1', TW.belt);
    F(T, '-12.6,7 -6,7 -6,1 -12.4,1', sh(TW.belt));
    heart(T, 2.4, 3, 4.6, TW.green);
    heart(T, 9.4, 4, 2.6, TW.green, 0.6);
    dot(T(-8, 3.6), 4.2, TW.pale, 1); // đĩa tròn bên hông
    dot(T(-8, 3.6), 2.4, TW.gold, 0.5);
  },
  hair: ({ H }) => {
    const g = TW.gold;
    L(H, '-9,-6 -15,-9 -17,-17 -13,-22', 3, sh(TW.pale)); // ống khí từ mặt nạ ra sau
    L(H, '-9,-6 -15,-9 -17,-17 -13,-22', 2, TW.pale);
    // mặt nạ: tam giác ngược, đỉnh phẳng rộng
    S(H, '-19,17! -4,25! 18,21! 14.6,5 11,-6 7.6,-12! 0,-4 -6,0 -9.4,-3.4!', g);
    F(H, '-19,17! -4,11! 0,-4 -6,0 -9.4,-3.4!', sh(g));
    F(H, '-19,17! -4,25! 18,21! 7,11.6!', sh(hi(g)));
    F(H, '-6,14.6! 7,11.6! 7.4,-10.6! 0,-4', hi(g), 0.7);
    L(H, '7,11.6! 7.2,0 7.6,-11.4!', 0.8, sh(g));
    fold(H, '1,3.4 3.6,1.4 6,1', 0.8, tone(g, 0.5)); // gờ mày trên mặt nạ
    fold(H, '8.4,1 10.4,1.6 12.6,4', 0.7, tone(g, 0.5));
    heart(H, 7, -14.6, 2.3, TW.green, 0.8); // trái tim dưới cằm
  },
  collar: ({ T }) => {
    fold(T, '-5,57 2,53.6 9,57', 1, sh(TW.blue));
  },
};

// ---------- Jotaro Kujo ----------
const JT = { skin: '#eeb88e', coat: '#2a2b3a', light: '#5b5e7c', lining: '#ece6d2', tank: '#8f9c84', strap: '#a99ad0', gold: '#eab83c', pants: '#22232f', teal: '#35a08c', pink: '#d5506a', yellow: '#eccb58', hair: '#1b1c28' };
export const jotaro = {
  skin: JT.skin, torso: JT.tank, hips: JT.pants, uArm: JT.coat, fArm: JT.coat, hand: JT.skin, thigh: JT.pants, foot: '#262633',
  build: 1.26, chest: 1.24, shoulder: 9, sleeve: true,
  behind: (R) => {
    const { T } = R;
    const h = hem(R, 1.55, 15, 22);
    const low = add(h.m, { x: 0, y: 1 }, 2);
    // lưng áo và lớp lót sáng phía trong
    free([corner(T(-12, 14)), corner(T(13, 14)), corner(h.f), lerp(h.f, low, 0.6), corner(lerp(h.b, h.f, 0.42)), lerp(h.b, low, 0.3), corner(h.b)], JT.lining);
    free([corner(T(10, 14)), corner(T(14.4, 14)), corner(h.f), corner(lerp(h.f, h.b, 0.16))], sh(JT.coat));
    band([T(-2, 4), lerp(h.b, h.f, 0.34)], (t) => 1.5 * t, sh(JT.lining), 0);
  },
  arm: ({ U, L: B }, back, c) => {
    const k = c(JT.coat);
    const l = c(JT.light);
    S(U, '-9,22 -11,2 -7,-16 1,-21 8,-16 11,0 9.6,22 8.6,60 7,98 -6.4,98 -8.6,60', k); // tay áo rộng
    F(U, '3,-16 8,-10 9.4,4 7,16 4.6,2', l, 0.8);
    fold(U, '9,30 2,40 -6,36', 1, l, 0.7);
    fold(U, '8,66 1,76 -6,72', 1.1, l, 0.7);
    S(B, '-7.4,-4 7.4,-4 8,24 7,66 7.6,97! -7,99! -6.8,60 -8.4,24', k);
    fold(B, '7,10 1,18 -6,14', 1, l, 0.7);
    fold(B, '4.6,26 5,52 4.4,84', 1, l, 0.7);
    for (const y of [72, 84]) dot(B(-3.4, y), 1.6, c(JT.gold), 0.8);
    L(B, '-6.8,98 7.4,96.4', 1.2, c(JT.lining));
  },
  leg: ({ U, L: B }, back, c) => {
    const p = c(JT.pants);
    const l = c(JT.light);
    fold(U, '8,4 1,12 -7,8', 0.9, l, 0.6);
    fold(U, '6.6,62 1,72 -5,70', 0.9, l, 0.6);
    S(B, '-7,-4 6.6,-4 6,24 6.4,66 8.6,102! 0,105 -9.4,103! -7.4,62 -8.2,26', p); // ống quần loe
    F(B, '-7,-4 -2,-3 -2.6,50 -4,104 -9.4,103! -7.4,62 -8.2,26', tone(JT.pants, 0.6));
    fold(B, '3.6,16 3,50 4.6,96', 1, l, 0.6);
    fold(B, '-5,30 0,38 5,32', 0.8, l, 0.5);
  },
  body: ({ T }) => {
    const t = JT.tank;
    S(T, '-4,58.5 9,58.5 7,51.4 2,48.4 -2,52', JT.skin);
    fold(T, '7.4,55 4,52 1,53.4', 0.6, sh(JT.skin));
    fold(T, '12.6,36 7,30.6 1,34', 1.2, sh(t));
    fold(T, '9,24 4,20 1,22', 1, sh(t));
    fold(T, '9,13 4,10 0,12', 0.9, sh(t));
    F(T, '5,46 10,47 11,42 7,38', hi(t), 0.7);
    S(T, '9.6,55 4.4,47.4 2.6,46.4 1.8,49 7.4,57.6', JT.strap, 0.7); // quai tím cài khuy
    dot(T(3.4, 48), 0.9, JT.gold, 0.5);
    // vạt áo: bên xa lật lớp lót, bên gần phủ nửa thân, hàng khuy vàng
    S(T, '9.6,58! 14,53 16.4,42 14,28 13.4,4! 10,4! 11.4,28 12,42', JT.lining);
    S(T, '12.6,54 14.6,52 17,42 14.6,28 14.4,4! 12.2,4! 13,28 14.4,42', JT.coat, 0.8);
    S(T, '-5,59! -13,53 -15.4,43 -12.6,28 -13.4,4! -2.6,4! -0.6,28 0.4,44', JT.coat);
    F(T, '-5,59! -13,53 -15.4,43 -12.6,28 -13.4,4! -8.6,4! -8,28 -9,44', tone(JT.coat, 0.6));
    fold(T, '-2,40 -7,34 -12,37', 1.1, JT.light, 0.7);
    fold(T, '-2.6,20 -7,15 -11.6,18', 0.9, JT.light, 0.6);
    for (const y of [46, 35, 24, 13]) dot(T(-2, y), 1.3, JT.gold, 0.7);
  },
  mid: (R) => {
    const { T } = R;
    // hai thắt lưng hoa văn tam giác bắt chéo
    const belt = (y0, y1, a, b) => {
      S(T, `-3,${y0}! 11.8,${y1}! 11.8,${y1 - 3.4}! -3,${y0 - 3.4}!`, a, 0.8);
      for (let i = 0; i < 5; i++) {
        const x = -2.4 + i * 2.9;
        const y = y0 + ((y1 - y0) * (x + 3)) / 14.8;
        F(T, `${x},${(y - 3.2).toFixed(2)}! ${x + 1.4},${(y - 0.3).toFixed(2)}! ${x + 2.8},${(y - 3.2).toFixed(2)}!`, b);
      }
    };
    belt(5.4, 7, JT.teal, JT.pink);
    belt(2, -2, JT.yellow, JT.pink);
    L(T, '3,6.6! 6.4,6.8! 6.4,2.4! 3,2.2! 3,6.6!', 1, JT.gold);
    L(T, '3,1.4! 6.4,0.8! 6.4,-3.4! 3,-2.8! 3,1.4!', 1, JT.gold);
    // tà áo phía gần, bay về sau
    const h = hem(R, 1.55, 15, 22);
    const e = lerp(h.b, h.f, 0.36);
    free([corner(T(-13, 10)), corner(T(-2.4, 8)), lerp(T(-2, 4), e, 0.5), corner(e), lerp(h.b, e, 0.5), corner(h.b), lerp(T(-13, 4), h.b, 0.5)], JT.coat);
    free([corner(T(-13, 10)), T(-9, 6), lerp(h.b, e, 0.3), corner(h.b), lerp(T(-13, 4), h.b, 0.5)], tone(JT.coat, 0.6), 0);
    band([T(-5, 0), lerp(T(-5, 0), lerp(h.b, e, 0.66), 0.5), lerp(h.b, e, 0.66)], (t) => 1.3 * Math.sin(Math.PI * t * 0.9), JT.light, 0);
    band([T(-2.4, 8), lerp(T(-2, 4), e, 0.5), e], () => 0.6, JT.lining, 0);
  },
  hair: ({ H }) => {
    const k = JT.hair;
    fold(H, '1.6,2.6 4.4,1.2 6.8,1.4', 1, k);
    fold(H, '8.4,1.4 10.2,1.4 12,2.8', 0.85, k);
    // tóc gáy rối liền với mũ rách
    M(H, [
      '-9,-3! -13,-2 -15,6 -14,16 -8,20 0,12 -5,5 -7,2!', ['-12,-2 -17,-5 -18,-11', 3], ['-9,-4 -12,-9 -11,-14', 2.6], ['-14,5 -20,4 -23,0', 3.2],
      ['-13.6,11 -20,12 -24,10', 3.2], ['-12,16 -18,20 -22,20', 3.2], ['-7,18 -11,24 -15,26', 3], ['-5,3 -5,-1 -3.6,-4', 1.8],
    ], k);
    fold(H, '-13,2 -14,9 -11,15', 0.9, JT.light);
    fold(H, '-10,0 -11,-5 -11,-10', 0.8, JT.light);
    S(H, '-10,7 -10.4,17 -8,23.6 2,25.6 11,23.6! 13,15 13.4,8 4,5', JT.coat); // thân mũ
    F(H, '2,24.6 10,22.8 11.6,15 10,12 8,20', JT.light, 0.7);
    M(H, [['-9,18 -13,22 -14,27', 2.6], ['-7,21 -9,26 -7,30', 2.4]], JT.coat, 0.7);
    S(H, '-2,5.6 5,7.6 13,7.4 19.6,4.4! 18.6,2.6 12,3.2 5,2.8 0,3.4', tone(JT.coat, 0.75)); // lưỡi trai
    fold(H, '4,6 12,5.8 18,4', 0.7, JT.light);
    L(H, '-9.6,8.4 0,7.4 13,9.4', 1.7, tone(JT.gold, 0.6));
    L(H, '-9.6,8.6 0,7.6 13,9.6', 1, JT.gold);
    dot(H(5.4, 15), 2.7, JT.gold, 0.8); // khuy tròn và phù hiệu bàn tay
    dot(H(4.8, 15.8), 1, hi(JT.gold));
    S(H, '8.8,19.4! 12,19! 12.2,11.8! 9,12!', JT.gold, 0.7);
    for (const x of [9.6, 10.5, 11.4]) L(H, `${x},18.2! ${x},15!`, 0.45, '#7a4a1c');
    F(H, '9.4,15 11.6,15 11.2,12.8 9.8,12.8', '#7a4a1c');
    dot(H(-5.6, -3.6), 0.9, JT.gold, 0.6); // khuyên tai
  },
  collar: ({ T }) => {
    S(T, '8,56 10,68! 15,66! 14,54', JT.lining, 0.9); // cổ áo dựng cao
    S(T, '-5,57 -8.6,69! -15,66.6! -14,52 -8,52', JT.coat);
    F(T, '-9.6,66 -13.6,64.6 -13,55 -10,56', JT.light, 0.5);
    for (const x of [-12, -9.4]) S(T, `${x - 1},61 ${x},62.8 ${x + 1},61 ${x},57.4`, JT.gold, 0.6);
    // dây xích vàng to từ cổ áo xuống ngực
    const ring = (x, y, r) => {
      L(at(T, x, y), `0,${r} ${r * 0.8},0 0,${-r} ${-r * 0.8},0 0,${r}`, 1.9, tone(JT.gold, 0.55));
      L(at(T, x, y), `0,${r} ${r * 0.8},0 0,${-r} ${-r * 0.8},0 0,${r}`, 1.2, JT.gold);
    };
    [[11.4, 64], [13.4, 60.4], [14.6, 56.2], [15, 51.8], [15, 47.4], [14.6, 43]].forEach(([x, y]) => ring(x, y, 2.4));
  },
};
// Jotaro ngậm điếu thuốc (đồ kèm, dùng cho cảnh chờ)
export const jotaroSmoke = { ...jotaro, over: ({ H }) => cigarette(px(H(9, -7.4), -0.15)) };

// ---------- Star Platinum ----------
const SP = { body: '#8d83dc', dark: '#5c52b0', hair: '#272040', hl: '#5b4c86', gold: '#d8b45a', line: '#f0cf4c', scarf: '#d9542f', glove: '#27332f', white: '#e3e7f2', orb: '#f1f3fa', boot: '#2b3a36' };
export const starPlatinum = {
  skin: SP.body, torso: SP.body, hips: SP.body, thigh: SP.body, shin: SP.boot, foot: SP.boot, hand: SP.glove, finger: SP.body,
  build: 1.32, chest: 1.34, shoulder: 9, scale: 1.04,
  behind: ({ H }) => {
    M(H, ['-4,18 -14,16 -24,20 -34,16! -28,10 -37,6! -27,2 -35,-6! -23,-6 -25,-14! -14,-8 -6,0', ['-10,17 -22,26 -33,27', 5]], SP.hair); // mảng tóc sau bay dài
    for (const s of ['-12,12 -22,14 -30,15', '-12,6 -22,5 -31,6', '-12,0 -20,-2 -29,-4']) fold(H, s, 1.2, SP.hl);
  },
  arm: ({ U, L: B, W }, back, c) => {
    const g = c(SP.gold);
    L(U, '4,24 -2,36 4,50 -2,64 3.6,80 0,98', 1.5, c(SP.line)); // đường vàng lượn sóng
    S(U, '-9.6,18 -11.4,0 -8,-15 1,-21 9,-16 12,-2 10.4,16 2,22', g); // giáp vai vàng hoa văn xoắn
    F(U, '-9.6,18 -11.4,0 -8,-15 -3,-19 -5,0 -3,21', sh(g));
    L(U, '-7,12! -7.6,-6! 0,-14! 8,-8! 7.6,10! -1,13! -2,0! 2,-5! 4,1!', 1.2, c(SP.white));
    S(U, '-6,94 0,88 6,94 5,106 -4.6,106', c(SP.white), 0.7); // giáp khuỷu trắng
    S(B, '-8,10! 0,4 8.6,8! 8,30 6,50 5,82 -5,83 -7,52 -8.6,30', c(SP.glove)); // găng dài nhăn
    F(B, '-8,10! -2.4,7 -2.6,50 -2,83 -5,83 -7,52 -8.6,30', tone(c(SP.glove), 0.6));
    fold(B, '7.4,22 1,32 -6,28', 1, hi(c(SP.glove)), 0.6);
    fold(B, '6,44 1,52 -5,48', 0.9, hi(c(SP.glove)), 0.6);
    L(B, '-4.8,86 4.8,85', 1.7, g);
    for (const [x, y] of [[-3.4, 4.8], [-0.8, 5.8], [2, 5.6], [4.4, 4.2]]) dot(W(x, y), 1.2, c(SP.line), 0.7);
  },
  leg: ({ U, L: B, F: Ft }, back, c) => {
    const k = c(SP.boot);
    L(U, '2,2 -4,16 3,30 -4,44 3,58 -2,72 2,84', 1.5, c(SP.line));
    fold(U, '8,22 5,48 6,82', 1, sh(c(SP.body)));
    S(B, '-9.6,16! -4,8 4,9 8.6,14! 7,40 4.6,96 -4.6,97 -7.6,44', k); // bốt cao rộng miệng
    F(B, '-9.6,16! -4,8 -2.4,12 -2,96 -4.6,97 -7.6,44', tone(k, 0.6));
    fold(B, '5,26 4,56 3,84', 1, hi(k), 0.6);
    fold(B, '-5,64 0,72 5,66', 0.8, hi(k), 0.4);
    dot(U(1.6, 98), 6.2, c(SP.gold), 0.9); // bi trắng che gối
    dot(U(2, 98), 4.9, c(SP.orb));
    dot(U(0.4, 95), 1.6, '#ffffff');
    fold(Ft, '4,-2 9,1 14,3', 0.8, hi(k), 0.6);
  },
  body: ({ T }) => {
    muscles(T, SP.dark);
    F(T, '6,48 12.4,48 13.8,42 9,38.6', hi(SP.body));
    F(T, '-2,47 2.4,47 2,38 -3,38', hi(SP.body), 0.6);
    for (const y of [24, 16.4, 9]) F(T, `3.6,${y} 7.6,${y} 7.2,${y - 4.6} 3.6,${y - 4.6}`, hi(SP.body), 0.6);
    L(T, '-9,50 -5.6,43 -9,36 -5.4,29 -8.6,22 -5.4,15 -8,6', 1.5, SP.line);
    L(T, '11.6,50 13.4,43 10.6,36 11,29 8.6,22 9.4,14 9,6', 1.3, SP.line);
  },
  mid: (R) => {
    const { T } = R;
    const h = hem(R, 0.78, 10, 14);
    const a = lerp(h.b, h.f, 0.5);
    // khăn vải trắng rủ trước và sau
    free([corner(T(-12.4, 7)), T(0, 4), corner(T(11.8, 7)), lerp(T(11, 0), h.f, 0.55), corner(h.f), lerp(h.f, a, 0.5), corner(add(a, { x: 0, y: 1 }, 5)), lerp(a, h.b, 0.5), corner(h.b), lerp(T(-12, 0), h.b, 0.5)], SP.white);
    free([corner(T(-12.4, 7)), T(-6, 4), lerp(h.b, a, 0.3), corner(h.b), lerp(T(-12, 0), h.b, 0.5)], sh(SP.white), 0);
    band([T(4, 3), lerp(T(4, 3), lerp(a, h.f, 0.3), 0.5), lerp(a, h.f, 0.3)], (t) => 1.5 * t, sh(SP.white), 0);
    band([T(9, 3), lerp(a, h.f, 0.75)], (t) => 1.3 * t, sh(SP.white), 0);
    fold(T, '-4,5 2.4,0 8,5', 1, sh(SP.white));
    dot(T(-3, 5), 1.2, SP.gold, 0.6);
    dot(T(7, 5), 1.2, SP.gold, 0.6);
    dot(T(-11, 4.4), 5, SP.gold, 0.9); // bi trắng bên hông
    dot(T(-11, 4.4), 3.8, SP.orb);
    dot(T(11.6, 5), 3.2, SP.orb, 0.8);
  },
  hair: ({ H }) => {
    const h = SP.hair;
    M(H, [
      '-9,-5! -14.6,0 -16,10 -12,19 -2,23 8,20 13.4,13 13.6,8! 4,9 -4,8 -7,3!',
      '-14,8 -24,16 -30,27! -18,24 -8,20', '-11,16 -16,28 -14,40! -5,30 2,21', '-3,20 0,32 9,41! 8,29 10,17', '6,19 14,25 22,27! 18,17 12,11', ['-12,-3 -19,-8 -23,-17', 4],
    ], h); // tóc dựng cuồn cuộn
    for (const s of ['-13,12 -19,19 -25,23', '-8,20 -11,28 -12,35', '1,22 3,30 7,36', '9,18 13,21 18,23', '-13,2 -14,8 -12,14']) fold(H, s, 1.2, SP.hl);
    S(H, '-9,6.4! -8,11! 4,11.6! 5,6.6!', SP.gold, 0.8); // băng trán ba mảnh
    S(H, '9,6.8! 9.6,11.4! 13.4,9.6! 13.2,5.4!', SP.gold, 0.8);
    S(H, '3.8,5.6! 3.8,12.4! 10.4,12.4! 10.4,5.8!', SP.gold, 0.8);
    F(H, '-6.6,8! -5.6,9.8! 2.4,10! 2.6,8.2!', INK);
    dot(H(7.1, 9.1), 1.8, '#8fd0e6', 0.7);
    fold(H, '1.4,3 4.4,1 6.8,1.4', 1, h);
    fold(H, '8.6,1.4 10.4,1.2 12.4,3', 0.9, h);
    L(H, '2,-2 3,-6 2,-9', 0.7, SP.dark); // vạch má
  },
  collar: ({ T }) => {
    const s = SP.scarf;
    M(T, ['-12,54 -12.6,61 -4,64 6,62 12.4,59.6 12,53 8,48 4.6,42.6! -1,48 -7,51', '10,58 15,62 17,66! 11,64'], s); // khăn đỏ
    F(T, '-12,54 -12.6,61 -6,63.6 -4,56 -7,51', sh(s));
    fold(T, '-8,60 2,54 11,58', 1.2, sh(s));
    fold(T, '-5,55 4,49 9,54', 1, sh(s));
    fold(T, '0,61.6 6,59.6 11,58.6', 0.9, hi(s));
  },
};

// ---------- Death 13 ----------
const DT = { cloak: '#3b3358', dark: '#262040', line: '#7a6cab', pink: '#d8628f', trim: '#8fb0ee', gold: '#dcb93c', pad: '#8d4f9c', steel: '#b9c3d4', white: '#eceaf4', red: '#d23350', green: '#3fbf8a' };
export const death13 = {
  skin: DT.white, legless: true, noTorso: true, ownHand: true, sleeve: true, uArm: DT.cloak, fArm: DT.steel, hand: DT.steel, build: 1.12, chest: 1.3, scale: 1.05, shoulder: 10,
  face: '-12,8 -7,15 3,16 10.5,12 12.8,4 12.2,-5 9.6,-13 6.8,-20 3.4,-21 -1.6,-14 -7,-8 -11.4,-2',
  behind: (R) => {
    const { T, hip, floorY, pose } = R;
    const t = (pose.t ?? 0) * 2;
    const y = Math.min(floorY + 2, hip.y + 80);
    const w = (x, d) => ({ x: hip.x + x + Math.sin(t + x * 0.1) * 1.5, y: y + d });
    // áo choàng tím phủ tới đất, không có chân
    free([corner(T(-12, 53)), corner(T(12, 53)), T(17, 30), lerp(T(16, 6), w(22, 0), 0.4), w(26, -8), corner(w(31, 1)), w(18, -5), corner(w(13, 4)), w(3, -4), corner(w(-5, 4)), w(-13, -5), corner(w(-21, 3)), w(-28, -6), corner(w(-37, 0)), w(-27, -20), lerp(T(-17, 6), w(-22, 0), 0.4), T(-18, 30)], DT.cloak);
    free([corner(T(-12, 53)), T(-7, 40), lerp(T(-9, 6), w(-12, 0), 0.5), corner(w(-21, 3)), w(-28, -6), corner(w(-37, 0)), w(-27, -20), lerp(T(-17, 6), w(-22, 0), 0.4), T(-18, 30)], DT.dark, 0);
    for (const [a, b, d] of [[-12, -16, -4], [-8, -8, -2], [13, 17, -6], [14, 23, -7]]) band([T(a, 26), lerp(T(a, 4), w(b, d), 0.45), w(b, d)], (s) => 1.4 * Math.sin(Math.PI * s), DT.line, 0);
    // dải hồng đan lưới, loe dần xuống gấu
    const A = [T(-2.4, 46), T(-1.4, 24), T(-1, 2), w(-3, -34), w(-9, -5)];
    const B = [T(7, 46), T(6, 24), T(6.4, 2), w(8, -34), w(15, -5)];
    free([...A.map((p, i) => (i % 4 ? p : corner(p))), w(3, 0), ...B.slice().reverse().map((p, i) => (i % 4 ? p : corner(p)))], DT.pink);
    free([corner(A[0]), A[1], A[2], A[3], corner(A[4]), w(-3, -4), w(1, -34), T(1.4, 2), T(1, 24)], sh(DT.pink), 0);
    const side = (P, s) => { const i = Math.min(3, Math.floor(s)); return lerp(P[i], P[i + 1], s - i); };
    for (let i = 0; i < 7; i++) {
      const s = i * 0.5;
      band([side(A, s), side(B, s + 0.5)], () => 0.65, DT.trim, 0);
      band([side(B, s), side(A, s + 0.5)], () => 0.65, DT.trim, 0);
    }
    for (const u of [0.18, 0.4, 0.6, 0.82]) band([lerp(A[3], B[3], 0.5), lerp(A[4], B[4], u)], () => 0.6, DT.trim, 0); // nan quạt ở gấu
    band(A, () => 1, DT.trim, 0.6);
    band(B, () => 1, DT.trim, 0.6);
    // giáp vai tím bằng kim loại, rộng ngang
    S(T, '-6,56 -22,58 -32,51 -33,46! -22,45 -8,47', DT.pad);
    F(T, '-6,50 -22,50 -32,48 -33,46! -22,45 -8,47', sh(DT.pad));
    L(T, '-10,54! -24,55! -29,50.6! -12,49.6! -10,54!', 0.9, hi(DT.pad));
    S(T, '8,56 20,57 28,51 29,46.6! 19,45.6 9,47', DT.pad);
    L(T, '12,54! 21,54! 25.4,50.4! 12,49.6! 12,54!', 0.9, hi(DT.pad));
  },
  arm: (a, back, c) => {
    const { U, L: B, W } = a;
    const k = c(DT.cloak);
    S(U, '-9,14 -8,-12 1,-18 9,-12 11,14 13,60 11,104! 4,96 0,112! -5,98 -14,108! -13,60', k); // tay áo choàng rộng
    F(U, '-9,14 -8,-12 -3,-15 -4,40 -5,98 -14,108! -13,60', c(DT.dark));
    fold(U, '4,10 5,50 4,92', 1.3, c(DT.line));
    const s = c(DT.steel);
    S(B, '-5.6,34 5.6,33 5.6,86 -5.4,87', s); // găng sắt nhiều đốt
    F(B, '-5.6,34 -1.6,34 -1.6,87 -5.4,87', sh(s));
    for (const y of [44, 55, 66, 77]) L(B, `-5.4,${y} 0,${y + 3} 5.4,${y - 1}`, 0.8, sh(sh(s)));
    S(B, '-6.6,84 6.4,82 7.4,100 -7.4,102', s);
    dot(B(0, 92), 2.6, s, 0.7);
    dot(B(0, 92), 1.2, sh(s));
    S(W, '-5,-3 4.6,-3 6.4,1 6,6 2.6,9 -3.4,8.4 -6,4', s);
    for (const x of [-2.6, 0.4, 3.2]) fold(W, `${x},8.8 ${x + 0.4},5 ${x},1.6`, 0.6, sh(sh(s)));
    S(W, '3,-3 7,-0.6 6.4,4 3.4,3.4 2,0', s, 0.6);
    F(W, '-3,-1.6 2,-1.6 2.6,0.4 -3.4,0.4', hi(s));
  },
  collar: ({ T }) => {
    const g = DT.gold;
    // cổ áo vàng xếp vành như vòng cổ Ai Cập
    for (const [k, c] of [[1, sh(g)], [0.8, g], [0.6, sh(g)], [0.42, hi(g)]]) S((x, y) => T(2 + x * k * 0.92, 49.6 + y * k), '-17,0 -15,8 -6,12 6,12 15,8 17,0 12,-8 4,-12.6 -4,-12.6 -12,-8', c, 0.8);
    for (const [x, y] of [[-11, 48], [-8, 42.6], [-2.2, 39.6], [5.2, 39.4], [11.4, 42.6], [14.6, 48]]) dot(T(x, y), 1, tone(g, 0.5));
    S(T, '-2,39! 7,39! 5,31! 2.4,28! 0,31!', g, 0.8);
  },
  mid: () => {},
  hair: ({ H }) => {
    const g = DT.gold;
    // mặt nạ hề: quầng đen, vệt lệ, chấm đỏ mũi, lưỡi (mặt nạ của Stand, là nét riêng không bỏ được)
    S(H, '-11,3 -7.6,4.4 -6,1.4 -6.8,-3.4 -9.6,-3', DT.white, 0.6);
    for (const x of [3, 10]) {
      S(H, `${x - 2.4},0.6 ${x},2.6 ${x + 2.2},0.6 ${x},0`, '#2a2438', 0.3);
      F(H, `${x - 0.9},-0.6! ${x + 0.9},-0.6! ${x},-5!`, '#5a62d0');
      dot(H(x, -6.4), 0.6, DT.red);
      fold(H, `${x - 2.6},5 ${x},7 ${x + 2.4},5`, 0.6, '#8d86a6');
    }
    dot(H(7.4, -4), 1.7, DT.red, 0.5);
    fold(H, '2,-8.6 6.6,-12 11.4,-8.4', 0.9, '#2a2438');
    S(H, '5.6,-11! 9,-10.8! 9,-15 7.4,-17 5.8,-15', DT.red, 0.5);
    // mũ cao bo tròn, trang trí bầu dục vàng
    S(H, '-13.4,8 -14.4,22 -12.4,38 -6,48 2,50 9,46 13,36 14,22 13.4,8', DT.cloak);
    F(H, '-13.4,8 -14.4,22 -12.4,38 -6,48 -7,34 -8,18 -8,8', DT.dark);
    F(H, '9,42 11.6,34 12,20 9.8,30', DT.line);
    S(H, '5.4,13 2.4,18 1.8,28 3,37 6,42 8.6,37 9.6,28 8.6,18', g, 0.9);
    F(H, '5.6,15 4,20 3.8,29 5.6,39 7.4,29 7.2,20', sh(g));
    for (const y of [18, 21.6, 25.2, 28.8, 32.4, 36]) L(H, `4.4,${y} 6.8,${y}`, 0.8, hi(g));
    S(H, '-14.6,11 0,8.6 14.6,10.4 14.4,6 1,4 -14.4,6.6', g);
    L(H, '-14.4,8.8 0,6.4 14.4,8.2', 0.8, sh(g));
    S(H, '3.6,7 6.6,9.4 9.6,7 6.6,2', g, 0.8);
    dot(H(6.6, 6), 1.5, DT.green, 0.5);
  },
  heldF: ({ armF }) => scythe(px(armF.W(0, 3), -0.32)),
};
