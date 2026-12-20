// Phần 6: Johngalli A. (Manhattan Transfer), Enrico Pucci (Whitesnake, C-MOON, Made in Heaven), Weather Report (Stand cùng tên).
import { S, F, M, L, fold, dot, free, band, corner, at, muscles, tone, sh, hi, hem, lerp, add, INK } from './core.js';

// ---------- Johngalli A. ----------
const JG = { skin: '#eac6a8', hair: '#cdd8e2', shirt: '#c3bfee', tie: '#96287c', belt: '#7d3f90', pants: '#463c6c', shoe: '#352d56', stud: '#dfe3ea' };
// mảnh vải khoét tròn gần kín, còn dính một bên nên vểnh ra
const flap = (m, c, r = 3.1) => {
  const q = (u, v) => m(u * r, v * r);
  F(q, '-1.15,-0.1 -0.85,1 0,1.5 0.95,1 1.15,-0.05 0.6,0.7 -0.5,0.75', tone(c, 0.42));
  F(q, '-0.95,-0.1 -0.5,-0.8 0.45,-0.85 0.95,-0.15 0.6,0.75 -0.4,0.8', tone(c, 1.16));
};
export const johngalli = {
  skin: JG.skin, torso: JG.shirt, hips: JG.pants, thigh: JG.pants, foot: JG.shoe, uArm: JG.shirt, fArm: JG.shirt, hand: JG.skin,
  build: 1.08, chest: 1.12, sleeve: true,
  behind: ({ H }) => {
    // tóc dài thẳng xõa sau lưng tới thắt lưng
    M(H, ['-8,14 -17,6 -19,-12 -22,-34 -24,-58 -17,-66! -14,-54 -12,-70! -7,-52 -3,-62! -1,-30 0,0', ['-16,-20 -28,-44 -40,-58', 5], ['-15,-8 -27,-26 -40,-34', 4]], sh(JG.hair));
    fold(H, '-14,0 -16,-26 -16,-52', 1.2, JG.hair);
    fold(H, '-8,-6 -10,-28 -9,-48', 1, JG.hair);
  },
  arm: ({ U, L: B }, back, c) => {
    const s = c(JG.shirt);
    flap(at(U, 2.4, 14, 3.5), s);
    flap(at(U, -3.6, 42, 3.5), s, 2.8);
    flap(at(U, 3.4, 62, 3.5), s, 2.8);
    flap(at(B, 0, 14, 3.5), s, 2.8);
    flap(at(B, 2.2, 44, 3.5), s, 2.5);
    S(B, '-4.8,76! 4.8,76! 4.8,97! -4.8,97!', s); // cổ tay áo sơ mi
    F(B, '-4.8,76! -1.4,76! -1.4,97! -4.8,97!', sh(s));
    dot(B(2.4, 87), 0.7, c(JG.stud));
  },
  leg: ({ U, L: B, F: Ft }, back, c) => {
    const p = c(JG.pants);
    fold(U, '8,2 1,9 -7,5', 0.9, sh(p));
    flap(at(U, 3, 66, 2.8), p, 3);
    flap(at(U, -4, 84, 2.8), p, 2.8);
    flap(at(B, 2.4, 10, 2.8), p, 3);
    flap(at(B, -3.6, 34, 2.8), p, 2.9);
    flap(at(B, 1.6, 56, 2.8), p, 2.8);
    S(B, '-5.4,74 4.8,74 6.2,96 2,99! -2,96 -6.8,99', p); // ống quần chùm lên giày
    F(B, '-5.4,74 -1.6,74 -2,96 -6.8,99', sh(p));
    F(Ft, '-6,7.4! 18,7.4! 18.2,6.2! -6.2,6.2!', c('#8d86a6')); // đế sáng
  },
  body: ({ T }) => {
    const s = JG.shirt;
    for (const [x, y, r] of [[8.6, 46, 3.2], [-6.4, 46, 3], [10, 32, 3], [-5.4, 30, 3], [7.4, 18, 2.8], [-5.6, 14, 2.8]]) flap(at(T, x, y, -1), s, r);
    fold(T, '12,37 8,33 5.4,35', 0.9, sh(s));
    fold(T, '-9,8 0,11 9,7', 0.9, sh(s));
  },
  mid: ({ T }) => {
    S(T, '-12.2,5 11.6,5 11.2,0 -12,0', JG.belt);
    F(T, '-12.2,5 -5,5 -5,0 -12,0', sh(JG.belt));
    for (const x of [-9, -4, 8.6]) F(T, `${x},5.6! ${x + 1.4},5.6! ${x + 1.4},-0.6! ${x},-0.6!`, JG.pants);
    S(T, '5.6,5.4! 8,5.4! 8,-0.4! 5.6,-0.4!', JG.stud, 0.7);
    // cà vạt đầu vuông đục lỗ, dài quá thắt lưng
    S(T, '0.4,57! 5.4,57! 5,34 5.2,14 5.8,-8! 0,-8! 0.6,14', JG.tie);
    F(T, '0.4,57! 1.8,57! 1.7,14 1.5,-8! 0,-8! 0.6,14', sh(JG.tie));
    for (const y of [50, 41, 32, 23, 14, 5, -4]) {
      dot(T(3.1, y), 1.05, JG.stud);
      dot(T(3.1, y), 0.5, tone(JG.tie, 0.5));
    }
  },
  hair: ({ H }) => {
    const h = JG.hair;
    // dấu đen dưới mắt giống chữ pi: một vạch ngang, hai sọc chảy xuống
    for (const x of [2.6, 9]) {
      L(H, `${x - 1.5},-0.6 ${x + 1.7},-0.9`, 0.75, INK);
      fold(H, `${x - 0.7},-0.6 ${x - 0.9},-3.4 ${x - 0.8},-6`, 0.42, INK);
      fold(H, `${x + 0.9},-0.7 ${x + 0.8},-2.8 ${x + 0.9},-4.6`, 0.42, INK);
    }
    F(H, '5,-12.4! 8,-12.6! 7,-14.6 6.2,-15.4', tone(h, 0.62)); // chỏm râu dưới môi
    fold(H, '1,3.2 3.2,1.8 5.6,1.9', 0.6, tone(h, 0.62));
    fold(H, '7.6,1.9 9.6,1.9 11.4,3.2', 0.55, tone(h, 0.62));
    M(H, [
      '3,16.5 -8,15.5 -14.5,7 -15,-8 -13,-24 -14,-44 -10,-54! -7,-40 -6.6,-20 -7.6,-4 -5,6 2,12.5', // mảng tóc bên gần, thả trước vai
      '3,16.5 10,14 13.4,6 14,-6 13,-20 13.8,-31! 11.4,-18 11.4,-4 9.4,7 2,12.5', // lọn bên kia khuôn mặt
      ['-2,15 -6,20 -14,21', 1.7], ['0,15.4 2,20.4 -4,23.6', 1.5], // mấy sợi cột dựng trên đỉnh
    ], h);
    fold(H, '-12,5 -12,-12 -10.4,-40', 1.1, sh(h));
    fold(H, '-9,8 -10,-8 -9,-32', 0.7, hi(h));
    fold(H, '-10,11 -3,14.4 5,13.4', 1, hi(h));
    fold(H, '11.6,6 12.6,-6 12.4,-20', 0.6, sh(h));
    for (const [x, y] of [[3, 10.6], [5.6, 9.4], [8, 7.4], [9.9, 4.8], [11, 1.8]]) dot(H(x, y), 1.35, h, 0.8); // bím tóc nhỏ viền mặt
  },
  collar: ({ T }) => {
    S(T, '-5.6,56 8,56 7.4,62 3,60.4 -4.6,62.4', JG.tie);
    F(T, '-5.6,56 -0.6,56 -0.6,61 -4.6,62.4', sh(JG.tie));
    S(T, '0.8,59.6! 5.2,59.6! 4.6,55! 1.4,55!', JG.tie, 0.7);
  },
};

// Manhattan Transfer: vệ tinh lượn trên đầu Johngalli: lõi cầu, bốn cánh dẹt, vành tua như cây nhiệt đới, hai chìa khoá ăng-ten
const MT = { blue: '#6a74d8', mid: '#8f96e6', tip: '#e4e6fa', ink: '#232a44', in: '#1d1226', core: '#a97fe0', key: '#bccbdc' };
const TUFTS = [-15, -10.6, -6, -1.4, 3.4, 8, 12.4, 16];
const FRONT_TUFTS = [-11, -6.4, -1.8, 2.8, 7.4, 11.6];
export const manhattanTransfer = {
  draw: ({ neck, k }) => {
    const Q = (x, y) => ({ x: neck.x + x * k * 1.12, y: neck.y - 6 - y * k * 1.12 });
    const lines = (a) => a.forEach((s) => L(Q, s, 1.25, MT.ink));
    // hai cánh phía xa
    S(Q, '-6,2! -36,9! -44,5! -42,2! -8,-5!', sh(MT.blue));
    F(Q, '-34,8.6! -36,9! -44,5! -42,2! -33,3.6!', sh(MT.tip));
    S(Q, '8,3! 36,12! 43,9! 41,5.6! 10,-4!', sh(MT.blue));
    F(Q, '33,11! 36,12! 43,9! 41,5.6! 32,4.4!', sh(MT.tip));
    // vành tua phía sau, mặt trong tối
    M(Q, ['-15,2 -17,14 -16,22 -8,24 0,25 9,24 16,21 17,12 14,2', ...TUFTS.map((x, i) => [`${x * 0.94},18 ${x * 1.06},24 ${x * 1.16},${29 - (i % 2) * 1.6}`, 2.4])], MT.in);
    for (const x of TUFTS) fold(Q, `${x},21 ${x * 1.08},25 ${x * 1.15},28`, 0.8, MT.mid);
    // hai chìa khoá ăng-ten treo dưới lõi
    for (const [x, y] of [[-3.4, -12], [5, -11]]) {
      L(Q, `${x},${y + 4} ${x},${y}`, 1, MT.key);
      S(Q, `${x - 3.2},${y - 1}! ${x},${y + 1}! ${x + 3.2},${y - 1}! ${x + 3.2},${y - 6}! ${x + 1.2},${y - 8}! ${x + 1.2},${y - 16}! ${x - 1.2},${y - 16}! ${x - 1.2},${y - 8}! ${x - 3.2},${y - 6}!`, MT.key, 0.9);
      dot(Q(x, y - 2.6), 1.1, MT.ink);
      F(Q, `${x - 2.4},${y - 2}! ${x - 1.2},${y - 1.4}! ${x - 1.2},${y - 6.6}! ${x - 2.4},${y - 5.6}!`, hi(MT.key));
    }
    // lõi cầu tím có gân chữ thập
    S(Q, '-11,4 -8,13 0,17 8,13 11,4 6,-6 -6,-6', MT.core);
    F(Q, '-11,4 -8,13 -3,16 -5,4 -4,-6 -6,-6', sh(MT.core));
    F(Q, '3,13.6 7,10 8,5 4,7', hi(MT.core));
    fold(Q, '-10,4 0,9 10.6,5', 1, MT.in);
    fold(Q, '1,16.6 2.6,8 1.6,-3', 1, MT.in);
    // hai cánh phía gần: dẹt, hoa văn kẻ ô đen ở đầu cánh
    S(Q, '-12,4! -3,-9! -8,-13 -34,-21! -43,-13! -17,0', MT.blue);
    F(Q, '-28,-5.6! -43,-13! -34,-21! -22,-17!', MT.tip);
    F(Q, '-12,3! -17,-1! -38,-10.6! -41,-12! -16,-3', hi(MT.blue), 0.6);
    lines(['-25,-4.4! -20,-16.4!', '-33,-8! -27,-18.8!', '-38,-11.6! -23,-11!', '-31,-13! -37,-17.6!']);
    S(Q, '12,4! 4,-9! 9,-13 32,-23! 42,-15! 18,-1', MT.blue);
    F(Q, '27,-6.4! 42,-15! 32,-23! 21,-18!', MT.tip);
    F(Q, '12,3! 18,-2! 37,-12.4! 40,-14! 16,-4', hi(MT.blue), 0.6);
    lines(['25,-5! 19,-17.4!', '33,-9.8! 26,-20.4!', '38,-13! 23,-12!', '30,-14.6! 36,-19.2!']);
    // vành tua phía trước, gập ra ngoài, có khuyên kim loại
    M(Q, ['-13,5 -6,-1 2,-3.4 10,-1 14,6 9,2 1,0.4 -8,2', ...FRONT_TUFTS.map((x) => [`${x},0 ${x * 1.1},-4 ${x * 1.16},-7.4`, 2.3])], MT.mid);
    for (const x of FRONT_TUFTS) fold(Q, `${x * 1.02},-2 ${x * 1.1},-4.4 ${x * 1.14},-6.6`, 0.7, MT.tip);
    for (const x of [-15, 15]) {
      L(Q, `${x},3 ${x * 1.14},1 ${x * 1.08},-2`, 1.7, '#c9d2dc');
      L(Q, `${x * 1.22},1 ${x * 1.36},-1 ${x * 1.28},-4`, 1.7, '#c9d2dc');
    }
  },
};

// ---------- Enrico Pucci ----------
const PC = { skin: '#b9775a', hair: '#ecebf7', black: '#2b2e39', gold: '#eeb862', rim: '#a65a3a', white: '#dfe6ea', teal: '#35a6bf', tan: '#d99a55', shoe: '#3f4266', red: '#b02c3c', pants: '#20222b' };
const makePucci = (moon) => ({
  skin: PC.skin, torso: PC.black, hips: PC.black, uArm: PC.black, fArm: PC.black, hand: PC.skin, thigh: PC.pants, foot: PC.shoe,
  build: 1.04, chest: 1.14, sleeve: true,
  behind: ({ H }) => {
    if (moon) M(H, [['-10,-8 -22,-6 -34,-12', 3.4], ['-10,-10 -24,-14 -30,-24', 3.2], ['-9,-6 -20,2 -32,0', 2.8]], PC.hair); // ba lọn đuôi tóc luồn qua cổ áo
  },
  arm: ({ U, L: B }, back, c) => {
    const b = c(PC.black);
    fold(U, '5,14 6,36 4,60', 1.2, hi(b), 0.55);
    fold(U, '-6,86 0,78 5.4,86', 1, hi(b), 0.4);
    fold(B, '4,10 4.4,36 3,58', 1, hi(b), 0.5);
    if (moon) {
      S(B, '-5,78 4.8,78 5.2,100 -5.2,100', c(PC.teal));
      F(B, '-5,78 -1.6,78 -1.6,100 -5.2,100', sh(c(PC.teal)));
    } else {
      S(B, '-4.8,74 4.6,74 4.6,86 -4.8,86', c(PC.gold)); // dải vàng ở cổ tay
      L(B, '-4.7,78 4.5,78', 0.7, c(PC.rim));
      S(B, '-5,86 4.8,86 5.2,100 -5.2,100', b);
    }
  },
  leg: ({ L: B, F: Ft }, back, c) => {
    fold(B, '3,50 2.6,74 3,94', 0.9, hi(c(PC.pants)), 0.5);
    F(Ft, '-6,7.4! 18,7.4! 18.2,6! -6.2,6!', c('#8a90b4'));
    fold(Ft, '-4,-3 1,0 6,-2', 0.7, hi(c(PC.shoe)));
  },
  body: ({ T }) => {
    const b = PC.black;
    F(T, '8,50 12.6,47 13.6,41 10,38', hi(b), 0.35);
    fold(T, '13,37 9,33 5,35.4', 0.9, hi(b), 0.45);
    fold(T, '10,24 6,20 5,13', 0.8, hi(b), 0.4);
  },
  mid: (R) => {
    const { T } = R;
    const b = PC.black;
    const g = PC.gold;
    const h = hem(R, 1.42, 13, 14);
    const low = add(h.m, { x: 0, y: 1 }, 5);
    const q = hem(R, 0.5, 8, 9);
    // thân áo chùng phủ tới giữa ống chân
    free([corner(T(-12.2, 8)), corner(T(11.6, 8)), q.f, corner(h.f), add(lerp(h.f, low, 0.5), { x: 0, y: 1 }, 2), low, add(lerp(h.b, low, 0.5), { x: 0, y: 1 }, 1), corner(h.b), q.b], b);
    free([corner(T(-12.2, 8)), T(-5, 8), lerp(q.b, q.f, 0.22), corner(lerp(h.b, low, 0.45)), corner(h.b), q.b], sh(b), 0);
    band([T(-4, 0), lerp(q.b, q.f, 0.36), lerp(h.b, low, 0.8)], (t) => 1.3 * t, hi(b), 0);
    band([T(9, 2), lerp(q.b, q.f, 0.9), lerp(low, h.f, 0.72)], (t) => 1.5 * t, hi(b), 0);
    // sọc vàng chạy dọc giữa áo tới gấu
    const a = lerp(q.b, q.f, 0.64);
    const e = lerp(low, h.f, 0.36);
    for (const [w, c] of [[2.9, PC.rim], [2.1, g], [0.45, PC.rim]]) band([T(2.9, 54), T(2.7, 30), T(2.8, 8), a, e], () => w, c, 0);
    // thánh giá vàng lớn ngang ngực, đầu xoè như lá
    const cross = (k, c) => {
      const C = (x, y) => T(2.8 + x * k, 41.4 + y * k);
      F(C, '-2,2! -5.6,1.8! -5.2,5.4 -3.6,7.8! -8.2,6.8 -9.4,3! -13.4,0! -9.4,-3! -8.2,-6.8 -3.6,-7.8! -5.2,-5.4 -5.6,-1.8! -2,-2!', c);
      F(C, '2,2! 4.4,1.8! 4.2,5.2 3,7.4! 6.6,6.6 7.4,3! 10.4,0! 7.4,-3! 6.6,-6.6 3,-7.4! 4.2,-5.2 4.4,-1.8! 2,-2!', c);
    };
    cross(1.08, PC.rim);
    cross(0.92, g);
    band([T(2.8, 46), T(2.8, 36)], () => 2.1, g, 0);
    if (moon) {
      S(T, '-12.4,8 -2,3.6 11.8,7 11.6,2.4 -1,-1.4 -12.4,3.4', PC.teal); // thắt lưng xanh ngọc, mảng da đục lỗ, khoá bạc
      S(T, '-10,7.4 -4.6,5 -4,-0.6 -10,2', PC.tan, 0.6);
      S(T, '6.6,5.4 10.6,6.4 10.4,1.6 6.6,0.4', PC.tan, 0.6);
      for (const [x, y] of [[-8.6, 4.6], [-6, 3.4], [8.4, 3.4]]) dot(T(x, y), 0.65, PC.rim);
      S(T, '-0.8,5.4! 5.2,5.6! 5.2,-1.2! -0.8,-1.6!', PC.white, 0.8);
      F(T, '0.8,4! 3.8,4! 3.8,0.2! 0.8,0!', PC.teal);
    }
  },
  hair: ({ H }) => {
    const h = PC.hair;
    S(H, '-11,-1! -13.6,4 -12,12 -5,17 4,17.2 11,12.6 13,6! 9.6,8 5,9.6 0,9.4 -3.6,6! -6,4.4 -8,4 -8.6,-0.6!', h); // tóc húi sát, chân tóc gãy góc
    F(H, '-11,-1! -13.6,4 -12,12 -6,16 -8,9 -8.2,4 -8.6,-0.6!', sh(h));
    const line = (s) => L(H, s, 0.95, PC.skin);
    if (moon) {
      line('-9,4.6 -7,10 -1,14.4'); // ba vạch cạo chéo sau thái dương
      line('-10.8,5.6 -9,11.4 -4,15.6');
      line('3,16.6 6.6,14.4 10,11.4');
      L(H, '0.4,9.6! 2.6,5.4! 5,8.4! 7.4,5! 10.6,8.4!', 1.05, h); // các lọn nối lông mày thành hình sao trên trán
      L(H, '2.6,5.4! 0.2,2.8! 5.6,1.4!', 1.05, h);
      L(H, '7.4,5! 11,3.6! 6.6,0.6!', 1.05, h);
      L(H, '-7.4,2! -2,-1.4! 5.4,0.6!', 0.8, h); // tóc mai nối lên mày
      L(H, '-7.4,0.4! -1.4,-4.4! -2.4,-1.6!', 0.8, h);
    } else {
      line('-6.6,16 -5,11 -1.8,7.6'); // hai vạch cạo ôm mảng tóc lục giác
      line('6.4,16 7.4,12.6 9,9.6');
      L(H, '0.6,9.4! 2.8,7! 1.2,5.2! 3,3.4! 1.4,2!', 1, h); // lọn ngoằn ngoèo nối xuống lông mày
      L(H, '10.4,8.6! 9,6.6! 11,5! 10.2,3.4! 11.6,2.4!', 0.9, h);
    }
    fold(H, '0.4,3 3,1.4 6,0.9', 0.85, h);
    fold(H, '8,0.9 10,1.2 12,2.8', 0.75, h);
    L(H, '-7.6,1 -6.6,-4 -3,-8 -1,-10.6', 0.95, h); // tóc mai mảnh chạy tới giữa hàm, đầu xoè
    F(H, '-1.8,-8.6! 1,-9.4 0.4,-12.4! -2.4,-10.6', h);
  },
  collar: ({ T }) => {
    const b = PC.black;
    S(T, '-6.6,54 8.6,54 8.2,62 3,60.4 -5.6,63', b);
    F(T, '-6.6,54 -1.4,54 -1.2,61.6 -5.6,63', sh(b));
    fold(T, '-5.8,62.6 2,60 8.2,61.8', 0.8, PC.white);
    S(T, '0.8,61.4! 5,61.4! 5.4,54! 0.4,54!', PC.white, 0.8); // miếng cổ trắng của linh mục
    const gem = moon ? PC.red : PC.gold;
    for (const x of [-4.4, -2.2, 6.6]) {
      dot(T(x, 58), 0.65, gem);
      F(T, `${x - 0.7},56.8 ${x + 0.7},56.8 ${x + 0.8},55 ${x},54.4 ${x - 0.8},55`, gem);
    }
  },
});
export const pucci = makePucci(false);
export const pucciMoon = makePucci(true); // sau khi hợp nhất với Green Baby (dùng C-MOON, Made in Heaven)

// ---------- Whitesnake ----------
const WS = { body: '#e2e0fa', ink: '#5d74ad', black: '#1d1930', hl: '#4a3f80', gold: '#e2b455' };
// một chữ của dãy GΔCT, cao 3 đơn vị
const GLYPH = { G: '1.1,1.2 0,1.7 -1.1,0.4 -0.8,-1.3 0.6,-1.5 1.1,-0.3 0.2,-0.2', D: '0,1.5! 1.1,-1.4! -1.1,-1.4! 0,1.5!', C: '1,1.2 -0.4,1.6 -1.1,0 -0.4,-1.5 1,-1.2', T: '-1.1,1.4! 1.1,1.4! 0,1.4! 0,-1.5!' };
const gact = (map, x, y, n, c, from = 0, ky = 1, w = 0.42) => {
  for (let i = 0; i < n; i++) L(at(map, x + i * 3.1, y, ky), GLYPH['GDCT'[(i + from) % 4]], w, c);
};
const stripes = (map, ys, x0, x1, c) => {
  for (const y of ys) L(map, `${x0},${y} ${(x0 + x1) / 2},${y - 0.8} ${x1},${y}`, 0.6, c);
};
export const whitesnake = {
  skin: WS.body, torso: WS.body, hips: WS.black, uArm: WS.body, fArm: WS.body, hand: WS.body, thigh: WS.body, shin: WS.body, foot: WS.black,
  build: 1.14, chest: 1.2, scale: 1.04, noEar: true,
  arm: ({ U, L: B, W }, back, c) => {
    const i = c(WS.ink);
    stripes(U, [22, 38, 54, 70, 86], -6.6, 6.8, i);
    gact(U, -3.6, 30, 3, i, 0, -3.4);
    gact(U, -3.6, 62, 3, i, 2, -3.4);
    stripes(B, [10, 26], -5.6, 5.8, i);
    gact(B, -3.2, 18, 3, i, 1, -3.4);
    S(B, '-6.6,40 6.6,38 5.4,94 -5.4,94', c(WS.black)); // bao cổ tay da đen
    F(B, '2.4,44 5,44 3.8,86 2,86', c(WS.hl), 0.8);
    S(B, '-7,38 7,36 6.6,44 -6.6,46', c(WS.black));
    for (const [x, y] of [[-3.4, 5], [-0.8, 5.8], [1.8, 5.6], [4.2, 4.4]]) M(W, [`${x - 0.9},${y} ${x},${y + 2.8}! ${x + 0.9},${y} ${x},${y - 1.4}!`], c(WS.gold), 0.5); // nhẫn gai vàng
  },
  leg: ({ U, L: B, F: Ft }, back, c) => {
    const i = c(WS.ink);
    const k = c(WS.black);
    stripes(U, [44, 58, 72, 86], -8, 9, i);
    gact(U, -5, 51, 4, i, 1, -2.8);
    gact(U, -4.4, 79, 4, i, 3, -2.8);
    S(U, '-3,92 4.6,90 5,102 1,106 -3,102', k, 0.6); // vết đen dưới gối
    stripes(B, [22, 34], -6.6, 5.6, i);
    gact(B, -4.6, 28, 3, i, 2, -2.8);
    S(B, '-6,50 5.6,49 5.4,57 -5.8,58', k); // đai trên của bốt
    S(B, '0.6,56! 4.4,56! 3.8,90! 0.6,90!', k); // nẹp dọc đinh vàng
    for (const y of [62, 72, 82]) dot(B(2.3, y), 0.95, c(WS.gold));
    S(B, '-5,86 5,85 5.4,98 -5.4,98', k);
    fold(Ft, '4,-3 9,1 14,3.4', 0.9, c(WS.hl));
    F(Ft, '-6,7.4! 18,7.4! 18.3,6! -6.4,6!', c('#8f86d6'));
    dot(Ft(5, 0.4), 0.9, c(WS.gold));
    dot(Ft(11, 3), 0.9, c(WS.gold));
  },
  body: ({ T }) => {
    const i = WS.ink;
    muscles(T, sh(WS.body));
    stripes(T, [10, 16, 22, 28, 34, 40], -10.4, 11, i);
    gact(T, -8.6, 13, 2, i, 2);
    gact(T, 6.6, 13, 2, i, 0);
    gact(T, -8.6, 25, 2, i, 1);
    gact(T, 7, 25, 1, i, 3);
    gact(T, -10, 37, 3, i, 0);
    gact(T, 6.8, 37, 2, i, 2);
    S(T, '-0.8,50! 6,50! 5,30 5.6,2! -0.4,2! 0.2,30', WS.black); // dải da đen giữa thân
    F(T, '2.8,48! 4.8,48! 4,30 4.4,4! 2.8,4!', WS.hl, 0.8);
  },
  mid: (R) => {
    const { T } = R;
    const h = hem(R, 0.36, 10, 10);
    free([corner(T(-12.4, 6)), corner(T(11.8, 6)), corner(h.f), corner(lerp(h.f, T(4.4, -8), 0.4)), T(3.6, -1.5), corner(lerp(h.b, T(1, -12), 0.5)), corner(h.b)], WS.black); // váy ngắn xẻ trước
    free([corner(T(-12.4, 6)), T(-6, 6), corner(lerp(h.b, T(1, -12), 0.3)), corner(h.b)], tone(WS.black, 0.6), 0);
    band([T(8, 3), lerp(h.f, T(8, 0), 0.4)], (t) => 1.1 * (1 - t) + 0.3, WS.hl, 0);
    S(T, '-12.6,7.4 12,7.4 11.8,2.6 -12.4,2.6', WS.black);
    for (const x of [-9.6, -5, -0.2, 4.6, 9]) dot(T(x, 5), 0.95, WS.gold);
  },
  hair: ({ H }) => {
    const i = WS.ink;
    stripes(H, [-4.6, -9], -8, 11.6, i);
    gact(H, -1, -6.8, 4, i, 1);
    gact(H, 3, -11.4, 2, i, 3);
    // mặt nạ da đen che từ sống mũi lên, đỉnh thành vương miện năm chóp cao
    M(H, [
      '-13.4,-2 -14.4,6 -13.6,20 -11,27 5,27 12.4,21 14,8 13.4,-1.4 10,-2.8 6.6,-0.6 2,-3 -4,-1.6 -8,-3.6',
      '-13.8,18! -15.6,38! -11.4,40! -8.6,22!', '-9.6,22! -9.4,43! -5,44! -3.4,23!', '-3.6,23! -1,46! 3,45.4! 2.6,23!', '2.4,23! 7,44.6! 10.4,42.6! 8.4,22!', '8,21! 13.6,39! 16,36.4! 13.4,14!',
    ], WS.black);
    for (const s of ['-12.6,20 -13.4,30 -13,38', '-7,24 -7.4,34 -6.8,42', '0,25 0.6,36 1.4,44', '5.6,24 8,34 9,41', '10.8,18 13,28 14.4,35']) fold(H, s, 0.75, WS.hl);
    F(H, '3,21 5.4,16 4.6,10.6 2.6,9 0.8,11 1.2,16', tone(WS.black, 0.5));
    fold(H, '-11,5 -2,8 1,4', 0.8, WS.hl);
    fold(H, '6,4 9.4,7.6 12.8,5', 0.8, WS.hl);
    L(H, '-13.4,-2 -8,-3.4 -4,-1.6', 0.7, WS.hl);
  },
  collar: ({ T }) => {
    const k = WS.black;
    S(T, '-15,48 -13,56 -6,61 7,61 13.6,55 15.6,47 9,46 3,42 -5,45 -10,45', k); // áo choàng vai nhỏ
    F(T, '-15,48 -13,56 -6,61 -4,52 -8,46', tone(k, 0.6));
    fold(T, '-9,53 2,47 12,52', 1, WS.hl);
    for (const [x, y] of [[-12.6, 48], [-7, 46.8], [-1.6, 45], [4, 44], [9, 47.6], [13.4, 49]]) dot(T(x, y), 1.05, WS.gold);
    S(T, '-5.4,64 6.6,64 7,58.6 -6,58.6', k); // vòng cổ gai
    for (const [x, d] of [[-5, -2.4], [-1.6, -1], [2.2, 0.4], [5.8, 2.2]]) M(T, [`${x - 1.1},62.4 ${x + 1.1},62.4 ${x + d},57.6!`], WS.gold, 0.6);
  },
};

// ---------- C-MOON ----------
const CM = { body: '#cfcfe0', dark: '#4c4663', green: '#86b46c', gd: '#5c8a54', skirt: '#b9bd4e', gold: '#ecc04c', ink: '#9aa4d0' };
// tua hình mũi tên chĩa ra ngoài
const arrowTag = (m, c) => M(m, ['-0.8,-1! -0.8,3! -2.4,3! 0,6.6! 2.4,3! 0.8,3! 0.8,-1!'], c, 0.8);
const turn = (m, a) => {
  const s = Math.sin(a);
  const c = Math.cos(a);
  return (u, v) => m(u * c + v * s, -u * s + v * c);
};
export const cMoon = {
  skin: CM.green, torso: CM.body, hips: CM.green, uArm: CM.green, fArm: CM.green, hand: CM.body, thigh: CM.body, shin: CM.body, foot: CM.body, neck: CM.body,
  build: 1.1, chest: 1.2, scale: 1.04, noEar: true, sleeve: true,
  armUnder: ({ U, L: B }, back, c) => {
    for (const y of [26, 54, 82]) arrowTag(turn(at(U, -6.6, y, 3.4), -1.35), c(CM.green));
    arrowTag(turn(at(B, -6, 14, 3.4), -1.35), c(CM.green));
  },
  arm: ({ U, L: B }, back, c) => {
    const b = c(CM.body);
    F(U, '1,44 6.6,40 6.4,90 0,96 -1.6,70', b); // mảng da xám ở bắp tay
    fold(U, '1,46 -0.6,70 0,94', 0.6, sh(b));
    F(B, '-6,0 -1,4 -2,40 -5.4,34', b); // mảng xám ở khuỷu
    S(B, '-5.4,84 5.4,84 5.8,97 -5.8,97', c(CM.green));
    fold(B, '3.4,10 3.6,40 2.4,78', 0.8, hi(c(CM.green)));
  },
  leg: ({ U, L: B, F: Ft }, back, c) => {
    const b = c(CM.body);
    fold(U, '-6,84 0,94 6.6,86', 0.8, sh(b));
    S(B, '-4,-6 4.6,-7 5.6,8 1,14 -4,8', b, 0.7); // xương bánh chè nổi
    fold(B, '-5,84 0,89 4.8,84', 0.8, sh(b));
    S(B, '-5.6,91 5.4,90 5.8,99 -5.8,100', b, 0.8);
    F(Ft, '-6,7.4! 18,7.4! 18.3,5.8! -6.4,5.8!', c(CM.gd));
    F(Ft, '2,-4! 5,-5! 10,0.4! 12,-0.6! 12.6,4! 7.4,4! 8.4,2!', c(CM.green)); // mũi tên xanh trên mu giày
  },
  body: ({ T }) => {
    // ngực sọc tối có chữ, bụng sáu múi, eo rất thon
    S(T, '-12,50 13.6,50 14,41 10.4,32 3,30 -7,31 -12.6,40', CM.dark);
    for (const y of [45.6, 39.6, 34]) {
      L(T, `-11,${y} 2,${y - 1} 13,${y}`, 2.2, CM.body);
      gact(T, -8, y - 0.8, 7, CM.dark, Math.round(y) % 4, 1, 0.45);
    }
    const b = sh(CM.body);
    for (const y of [23, 15.6, 8.4]) {
      S(T, `-2.6,${y + 5.4} 2.4,${y + 5.6} 2.4,${y} -2.4,${y}`, CM.body, 0.8);
      S(T, `3.2,${y + 5.6} 7.6,${y + 5.2} 7.2,${y} 3.2,${y}`, hi(CM.body), 0.8);
    }
    fold(T, '-6,28 -5,16 -6,6', 0.8, b);
    fold(T, '-11,48 -3,40 -9,30', 1.9, CM.gd); // dây xanh chéo dưới nách
    fold(T, '13,48 8,40 11,31', 1.9, CM.green);
  },
  mid: (R) => {
    const { T } = R;
    const h = hem(R, 0.42, 11, 11);
    free([corner(T(-12, 4)), corner(T(11.6, 4)), corner(h.f), lerp(h.f, h.b, 0.4), corner(lerp(T(3, 0), h.m, 0.55)), lerp(h.b, h.f, 0.3), corner(h.b)], CM.skirt);
    free([corner(T(-12, 4)), T(-5, 4), lerp(h.b, h.f, 0.2), corner(h.b)], sh(CM.skirt), 0);
    band([T(9, 2), lerp(h.f, h.b, 0.3), lerp(T(3, 0), h.m, 0.6)], (t) => 1.1 * Math.sin(Math.PI * t) + 0.2, sh(CM.skirt), 0);
    band([T(10, -2), h.f], (t) => 0.9 * Math.sin(Math.PI * t) + 0.2, sh(CM.skirt), 0);
    // đai lông xanh, đầu đai thõng xuống như mũi tên
    M(T, ['-13,10 -4,8 4,7 12.4,9.6 12.6,1 4,-2.4 -5,-1 -13,2', '3,0! 8,-1! 9,-9! 6,-13! 1.6,-9!', ...[-11, -7, -2, 9.6].map((x) => [`${x},1 ${x - 0.6},-2 ${x - 1.6},-4`, 2])], CM.gd);
    fold(T, '-11,6 0,4 11,6.4', 1, CM.green);
    for (const [x, y] of [[-8, 4], [-4, 3], [9, 4]]) fold(T, `${x},${y} ${x - 0.6},${y - 2} ${x - 1.6},${y - 3}`, 0.5, CM.green);
    L(T, '0.4,7! 5.4,7.4! 6,0! 1,-0.6! 0.4,7!', 1.4, CM.gold);
  },
  hair: ({ H }) => {
    const g = CM.green;
    M(H, ['-12.4,-6 -14.6,4 -13.4,14 -6,20 5,20 11.6,14 13.4,4 13,-4! 9.6,2 4,4 -2,2 -6,-4 -8,-16!', '-1.6,18! 0.4,30 3.4,31 6,19!', ['-9,17 -10.4,23 -8.6,28', 2.6], ['10,14 13,19 13.2,24', 2.2]], g); // mũ trùm ôm đầu, mào như vây
    F(H, '-12.4,-6 -14.6,4 -13.4,14 -8,18 -9.6,6 -8,-16!', CM.gd);
    for (const s of ['-12,-2 -13,-4 -14.6,-5', '-13.4,4 -14.6,3 -16,3', '-12.6,10 -14,11 -15,13']) fold(H, s, 0.7, CM.gd); // lông viền mũ
    S(H, '-7,12 -6,17.6 -1.4,18.4 -0.6,12.6 -3.6,10', CM.dark, 0.7); // khoảng da đầu hở có chữ
    S(H, '6,12 6.6,17.4 9.6,14.6 10.6,9.4 8,8.6', CM.dark, 0.7);
    gact(H, -5.4, 14.4, 2, CM.ink, 0);
    F(H, '0,-7 11,-8 10.4,-12.6 6,-16 2,-15.4 -3,-12', CM.gd); // vạch tối tách hàm dưới
    fold(H, '-5,-8 2,-6 12,-7.4', 0.8, tone(CM.gd, 0.6));
    // gân vàng uốn từ trán xuống, lông mi gai vàng
    L(H, '6,17 4.4,14 6.2,12.2 3.6,10.4 5,8 2.6,6.4 3,3.6', 0.85, CM.gold);
    for (const [x, y, r] of [[4.4, 10.8, 1.3], [3.6, 7.4, 1.5]]) L(H, `${x - r},${y} ${x},${y + r} ${x + r},${y} ${x},${y - r} ${x - r},${y}`, 0.6, CM.gold);
    M(H, [['2,1.6 -0.4,3.4 -3.4,4', 0.8], ['1.6,0.8 -1.2,1.4 -4,1', 0.7], ['9.4,1.6 12,3.4 14.6,4.6', 0.8], ['10,0.8 12.6,1.4 15,1.2', 0.7]], CM.gold, 0.4);
    L(H, '1.6,1.4 3.6,2.2 5.8,1.2', 0.8, CM.gold);
    L(H, '8,1.2 9.6,2 11.4,1.2', 0.8, CM.gold);
    L(H, '2.6,-2.4 4,-4.4 2.6,-6', 0.8, CM.gold);
  },
  collar: ({ T }) => {
    const g = CM.green;
    for (const [x, y, a] of [[-13, 54, -0.9], [-8.6, 58, -0.5], [12.6, 55, 0.8]]) arrowTag(turn(at(T, x, y), a), g);
    S(T, '-16,47 -14,55 -7,59.6 7.4,59.6 14,55 16.4,47 9,47.6 2.6,44.6 -5,47', g); // yếm vai rộng
    F(T, '-16,47 -14,55 -7,59.6 -5,52 -8,47.4', CM.gd);
    fold(T, '-8,54 2,49.6 11,54', 0.9, hi(g));
    M(T, ['-4.6,55! -3.6,63! -1.6,55!', '5.6,55! 8,62.6! 9,55!'], g, 0.8);
  },
};

// ---------- Made in Heaven ----------
const MH = { body: '#d8dae8', black: '#1b212c', gold: '#e8c650', vine: '#62b266', pink: '#ee9fdd', mint: '#d5f0ec', blue: '#23759f', rein: '#b2304f', face: '#f3f6fb' };
// đồng hồ tròn gắn trên thân: viền xanh, mặt trắng, kim vàng. gear: vành bánh răng vàng
function clock(p, r, a = 0.7, gear = false) {
  if (gear) {
    for (let i = 0; i < 9; i++) dot({ x: p.x + Math.cos(i * 0.698) * r * 1.4, y: p.y + Math.sin(i * 0.698) * r * 1.4 }, r * 0.3, MH.gold);
    dot(p, r * 1.36, MH.gold, 1);
  }
  dot(p, r * 1.12, MH.blue, gear ? 0 : 1);
  dot(p, r * 0.84, MH.face);
  const I = (x, y) => ({ x: p.x + x * r, y: p.y + y * r });
  for (const s of ['0.6,0 0.78,0', '0.42,0.42 0.55,0.55', '0,0.6 0,0.78', '-0.42,0.42 -0.55,0.55', '-0.6,0 -0.78,0', '-0.42,-0.42 -0.55,-0.55', '0,-0.6 0,-0.78', '0.42,-0.42 0.55,-0.55']) L(I, s, 0.35, MH.black);
  L((x) => ({ x: p.x + Math.cos(a) * x * r, y: p.y - Math.sin(a) * x * r }), '0,0 0.62,0', 0.8, '#c9962a');
  dot(p, r * 0.18, '#c9962a');
}
export const madeInHeaven = {
  skin: MH.body, torso: MH.body, hips: MH.body, thigh: MH.body, shin: MH.body, foot: MH.gold,
  build: 1.02, chest: 1.12, scale: 1.04, noEar: true, ownFoot: true,
  thighPath: '0,-22 13,-10 14.6,16 11.4,50 6.4,92 0,104 -6.2,92 -10,55 -14,20 -13,-10',
  shinPath: '0,-9 5.8,0 4.4,18 3,50 3.2,84 4.6,97 0,101 -4.6,97 -3.2,84 -3,50 -4.8,22 -5.4,0',
  behind: ({ T }) => {
    // ống vàng nối lưng người với mông ngựa cụt
    const P = [T(-9, 42), T(-26, 44), T(-35, 26), T(-30, 4), T(-17, -5)];
    band(P, () => 3, MH.gold);
    for (let i = 0; i < 9; i++) {
      const t = (0.12 + i * 0.1) * 4;
      const j = Math.min(3, Math.floor(t));
      dot(lerp(P[j], P[j + 1], t - j), 1.1, sh(MH.gold));
    }
    M(T, [['-4,52 -22,64 -34,82', 4.6], ['-4,50 -26,56 -44,64', 4.6], ['-4,48 -26,46 -44,46', 4.4], ['-2,54 -14,70 -20,90', 4.4]], MH.pink); // lông vũ hồng quanh cổ
    for (const s of ['-4,52 -14,58 -22,66', '-4,50 -16,53 -28,58', '-4,48 -16,46 -28,46', '-2,54 -9,64 -13,74']) fold(T, s, 2.6, MH.mint);
  },
  between: ({ T }) => {
    // thân ngựa cụt phía sau, ngực ngựa phía trước
    S(T, '-11,8 -20,3 -23,-8 -17,-20 -6,-24 8,-23 18,-14 18,-1 12,8', MH.body);
    F(T, '-11,8 -20,3 -23,-8 -17,-20 -6,-24 -8,-10 -9,0', sh(MH.body));
    S(T, '-23,-1 -19,2 -15,-4 -18,-10 -23,-9', MH.gold);
    dot(T(-19.4, -4), 2, sh(MH.gold));
  },
  arm: ({ L: B, W, sh: o }, back, c) => {
    const b = c(MH.body);
    fold(B, '-6,16 -8.4,40 -5,66', 1.4, sh(b));
    M(B, [['-5,24 -8,32 -9,44', 1.7], ['-5,40 -8,50 -8.4,62', 1.6], ['-4.6,56 -7,66 -7,76', 1.4]], b, 0.8); // lông ở cẳng tay
    if (!back) {
      clock(o, 3.6, 1.2);
      clock(B(0.6, 24), 3, 2.2);
      clock(W(0, 1.6), 2.4, 0.4);
    }
  },
  leg: ({ U, L: B, F: Ft }, back, c) => {
    const b = c(MH.body);
    fold(U, '8,40 2,60 3,84', 1, sh(b));
    F(U, '0,92 4,96 2,106 -2,104', c(MH.black));
    S(B, '-4.6,93 4.6,93 5.6,100 -5.4,100', b, 0.8);
    S(Ft, '-4.6,-2! 5,-2! 9.4,7.4! -5.4,7.4!', c(MH.gold)); // móng vàng
    F(Ft, '-4.6,-2! -1.6,-2! -1.8,7.4! -5.4,7.4!', sh(c(MH.gold)));
    L(Ft, '-4.8,1 5.8,1', 0.7, sh(c(MH.gold)));
    if (!back) clock(U(1, 14), 4.4, 2.4);
  },
  body: ({ T }) => {
    muscles(T, sh(MH.body));
    F(T, '6,50 12,48 13.4,42 8,39', '#ffffff', 0.7);
  },
  mid: ({ T, armF, armB }) => {
    // cổ và đầu ngựa vươn ra trước bụng, gục mặt xuống
    const X = (x, y) => T(13 + x, 6 + y);
    S(X, '-12,-8 -10,8 -2,20 8,25 15,21 12,8 8,-8 3,-20 -6,-20', MH.body);
    F(X, '-12,-8 -10,8 -4,17 -2,4 -2,-20 -6,-20', sh(MH.body));
    L(X, '-9,10 -2,-12 11,-2', 1.9, MH.black); // vòng cổ sẫm
    M(X, [['-4,15 -9,18 -11,23', 1.8], ['0,20 -4,24 -5,29', 1.8]], sh(MH.body), 0.9); // bờm ngắn
    M(X, ['4,22! 2,33 5,38! 10,30 11,22', '12,21! 13,30 17,34! 18.6,27 17,19'], MH.body); // hai tai
    F(X, '5.4,24 4.4,31 5.4,34.6 8.6,29 9,24', MH.black);
    S(X, '4,24 14,26 21,20 26,8 32,-6 31,-13 25,-15 19,-9 12,2 5,8 2,16', MH.body); // đầu ngựa
    F(X, '4,24 2,16 5,8 12,2 19,-9 25,-15 24,-9 16,4 9,12', sh(MH.body));
    S(X, '10,10! 17,14! 20,3! 13,-1!', MH.gold); // miếng che mắt vàng
    clock(X(15, 6.6), 2.7, 0.8);
    clock(X(15.6, 19), 3.4, 1.3, true); // đồng hồ bánh răng giữa trán
    S(X, '9.4,27.4! 13,28! 13.4,33! 9.8,32.6!', MH.gold, 0.8);
    L(X, '18,-8 23,-4 29.4,-2', 1.7, MH.rein); // dây cương đỏ
    L(X, '5,14 13,0 20,-6', 1.5, MH.rein);
    const rein = (hd) => band([hd, add(lerp(hd, X(20, -6), 0.5), { x: 0, y: 1 }, 8), X(20, -6)], () => 0.9, MH.rein, 0.6);
    rein(armB.hd);
    rein(armF.hd);
  },
  hair: ({ H }) => {
    // sọ dài đen bóng, đồng hồ tốc độ ở giữa mặt, dây leo quấn quanh đầu
    S(H, '-13,3 -13.6,12 -9,22 1,27 9.6,22 13.4,12 13,1 11.4,-6 8,-10.6 4,-9 1,-3 -6,-1', MH.black);
    F(H, '-9,17 -5,22 1,24 -2,17 -6,11', '#46536b', 0.9);
    fold(H, '-5,-10 -3,-5 1.4,-3', 1.2, sh(MH.body));
    for (const s of ['-13.6,8 -2,14 12.4,8', '-13,14 0,10 13,14', '-12,17.4 -1,16 11,19', '-13.6,10.6 0,18 12,11', '-11,19.6 2,12 13.4,9.6']) {
      L(H, s, 1.5, sh(MH.vine));
      L(H, s, 0.85, MH.vine);
    }
    clock(H(5.6, 1), 4.4, 0.9, true);
    S(H, '-11.6,4 -8.4,4.6 -7.8,-2 -10.4,-3.6 -12,0', MH.gold); // tai vàng
  },
  collar: ({ T }) => {
    M(T, [['8,52 20,62 26,76', 4.2], ['8,50 24,54 36,60', 4.2], ['6,54 14,68 14,84', 3.8]], MH.pink); // lông vũ phía trước
    for (const s of ['6,52 13,57 18,65', '6,50 15,52 24,56', '5,54 10,62 12,72']) fold(T, s, 2.3, MH.mint);
  },
};

// ---------- Weather Report ----------
const WR = { skin: '#f1c19f', fur: '#eef0f8', suit: '#475390', belt: '#c8405f', gold: '#ecc24c', sole: '#b98a34' };
const heartCut = (m, c, r = 1.5) => F((x, y) => m(x * r, y * r), '0,-1.3! 1,-0.1 0.75,0.8 0,0.4! -0.75,0.8 -1,-0.1', c);
export const weatherReport = {
  skin: WR.skin, torso: WR.suit, hips: WR.suit, uArm: WR.suit, fArm: WR.suit, hand: WR.skin, thigh: WR.suit, foot: WR.suit,
  build: 1.04, chest: 1.14, sleeve: true, noEar: true,
  shoe: '-5,-7! 4.2,-7! 8,0 15,3 18.4,5.6 18,7.4! 4,7.4! 1.6,4.6 -1.6,4.6! -2.4,7.4! -6.4,7.4! -6.2,0',
  arm: ({ U, L: B }, back, c) => {
    const s = c(WR.suit);
    const f = c(WR.fur);
    S(U, '-8.6,8 -9.4,-6 -4,-18 4,-18 9.4,-6 8.8,10 4,14 -4,14', s); // vai áo bồng
    F(U, '-8.6,8 -9.4,-6 -4,-18 -2,-10 -4,14', sh(s));
    fold(U, '4,-12 7,-2 6,10', 1, hi(s));
    fold(U, '-5,84 0,78 5.6,85', 0.8, sh(s));
    fold(B, '3.6,8 4,32 3,54', 0.9, hi(s), 0.7);
    M(B, ['-7,68 -2,66 3,66 7.4,68 8,80 7,95 2,99 -3,99 -7.4,95 -8,80', ['-6,92 -8,98 -9,105', 2], ['-1,94 -1.6,102 -2.4,108', 2.2], ['5,92 6,100 7,106', 2], ['-6.4,72 -9,74 -11,80', 1.8], ['6.6,72 9,75 10.6,82', 1.8]], f); // cổ tay lông trắng
    F(B, '-7,68 -3,67 -4,98 -7.4,95 -8,80', sh(f));
    fold(B, '2,72 3,80 2,88', 0.6, sh(f));
  },
  leg: ({ U, L: B, F: Ft }, back, c) => {
    const s = c(WR.suit);
    const g = c(WR.gold);
    fold(U, '8,2 1,9 -7,5', 0.9, sh(s));
    fold(U, '6,50 1,60 -5,57', 0.8, sh(s));
    S(U, '-7.6,80 7.4,79 7.2,87 -7.4,88', g); // đai vàng trên và dưới gối
    F(U, '-7.6,80 -2.4,79.6 -2.4,88 -7.4,88', sh(g));
    S(B, '-7.2,11 6.8,10 6.8,18 -7.6,19', g);
    F(B, '-7.2,11 -2.4,10.6 -2.6,19 -7.6,19', sh(g));
    fold(B, '-5,80 0,86 4.6,79', 0.8, sh(s));
    F(Ft, '4,7.4! 18,7.4! 18.4,5.6! 10,5.8! 2.8,5.2!', c(WR.sole));
    F(Ft, '-2.4,7.4! -6.4,7.4! -6.3,1! -2,4.6!', c(WR.sole)); // gót vàng
  },
  body: ({ T }) => {
    const s = WR.suit;
    S(T, '-9,58.5 10.4,58.5 12,53.6 4,48.6 -6,50', WR.skin); // cổ thuyền rộng hở vai
    fold(T, '-2,54 3,51.4 9,54.6', 0.6, sh(WR.skin));
    for (const [x, y] of [[-8.6, 47.4], [-4.6, 46.6], [-0.4, 45.8], [3.8, 45.2], [8, 46.6], [11.6, 49]]) heartCut(at(T, x, y), WR.skin);
    // các khe hình mũi tên toả từ giữa ngực và bụng
    for (const p of ['2,41! 12,43.6! 9.6,40.6! 13.4,38.6!', '2,37! 12,35.8! 9.4,34.2! 12,31.4!', '2,33! 10.6,28.4! 7.6,28.4! 8.6,25!', '0.6,41! -8.6,44! -6.4,40.8! -10,39.4!', '0.6,37! -8.6,36.4! -6.4,34.4! -9.4,32!', '3,20! 9,18.6! 6.8,16.6! 8.6,13.6!', '0.6,20! -6.4,19! -4.6,17! -7,14!', '2.2,24! 4,16! 2.2,17.8! 0.2,15.8!']) F(T, p, WR.skin);
    fold(T, '10,24 6,21 2,22', 0.8, sh(s));
    fold(T, '-9,9 0,11.4 9,8', 0.8, sh(s));
  },
  mid: ({ T }) => {
    S(T, '-12.4,6.4 -2,3.4 11.8,6 11.6,1.4 -1,-1 -12.4,2', WR.belt);
    F(T, '-12.4,6.4 -5,4.2 -5,0 -12.4,2', sh(WR.belt));
    S(T, '-1.4,-2 2.6,-0.6 7.4,-1.6 8.6,-5 5.6,-9 5,-14 2.6,-16.4 0,-14 -0.4,-9 -3,-5.4', WR.gold); // miếng che vàng
    F(T, '-1.4,-2 0.6,-1.2 1.4,-9 1.8,-16 0,-14 -0.4,-9 -3,-5.4', sh(WR.gold));
    fold(T, '3.4,-4 4.6,-6 4,-10', 0.8, hi(WR.gold));
    L(T, '-1.2,6.6! 0.8,-0.4! 2.8,4.6! 4.8,-0.4! 6.8,6.6!', 2.3, sh(WR.gold)); // khoá chữ W
    L(T, '-1.2,6.6! 0.8,-0.4! 2.8,4.6! 4.8,-0.4! 6.8,6.6!', 1.4, WR.gold);
  },
  hair: ({ H }) => {
    const f = WR.fur;
    fold(H, '1.4,2.6 4,1 6.8,1', 0.9, '#8b8a93'); // lông mày dày
    fold(H, '8.6,1 10.4,1.2 12.2,2.7', 0.8, '#8b8a93');
    // mũ lông trâu cao, đỉnh bằng, rủ xuống che hai bên mặt
    M(H, [
      '-13,-11 -16.6,-8 -17.4,6 -16,22 -14,29.6 -4,32.4 8,32 15,28.6 16.8,16 16.8,3 15.8,-8! 13.2,-4 12.4,3 9.4,8 5.4,11.4! 0,8 -4,3 -5.6,-5 -7,-14 -10,-15.4',
      ...['-12,-12 -13.4,-15 -13,-17.4', '-8.6,-13 -9,-16.4 -8,-18.6', '-16,-5 -18.6,-7 -19,-9.6', '-16.6,4 -19,3 -20,1', '-16,14 -18.6,13.6 -19.8,11.6', '-14.6,24 -17.4,24.6 -18.8,23.4', '-6,31 -7.4,33.6 -9.4,34.4', '3,31.6 3,34 4.4,35.6', '11,30 12.4,32.4 14.6,32.6', '15.8,20 18,20.4 19.4,19.4', '16.2,9 18.4,8 19.4,6', '15.6,-3 17.6,-5 17.8,-7.4', '-6,-9 -4.6,-11 -4.8,-13.4', '-4.6,0 -3,-1.4 -2.8,-3.6', '12.6,1 11,-1 11.2,-3.4'].map((t) => [t, 1.9]), // lông xù quanh viền
    ], f);
    F(H, '-13,-11 -16.6,-8 -17.4,6 -16,22 -14,29.6 -10,31 -9.4,18 -10,4 -8.6,-13 -10,-15.4', sh(f));
    F(H, '12.4,30 15,28.6 16.8,16 16.8,3 15.8,-8! 14.4,4 13.6,18', sh(f), 0.6);
    for (const s of ['-12,22 -11,17 -12,12', '-6,8 -7,2 -6.6,-5', '13,10 13.6,5 13.4,0']) fold(H, s, 0.6, sh(f));
    F(H, '-5.6,21 -4,17 -5.4,13.4! -7.4,18', '#3a3550'); // khe dưới gốc sừng
    F(H, '10,21 12,17.6 10.6,13.6! 8.8,18', '#3a3550');
    M(H, ['-4.4,19 -8,23.6 -12,27! -11.6,21 -8,17.4', '8.6,19.6 11,24 14.6,28! 15,21.6 12.2,17.6'], WR.gold); // hai sừng ngắn
    fold(H, '-7,18.6 -10,21.6 -11.4,25', 0.9, sh(WR.gold));
    fold(H, '12,18.6 13.8,21.6 14.2,25.6', 0.8, sh(WR.gold));
  },
};

// Stand Weather Report: người mây trắng, gai trên đầu, cuộn mây ở vai, gối, cổ chân, mây lượn quanh
const WC = { body: '#d3e6ef', line: '#6b7fb8', cloud: '#eef5f8', cs: '#b3d0d8', iron: '#8fb0cc' };
const curl = (m, k = 1, c = WC.body) => {
  const q = (x, y) => m(x * k, y * k);
  M(q, ['-5,0 -4,4.6 0,6 4.4,4 5.4,-0.6 2.6,-4.8 -2.6,-4.6', ['-2,4 -2,10 1.6,16', 3.4], ['2,4.4 4.4,8 8.6,10', 2.2]], c, 0.9);
  L(q, '3.4,1.4 1,3.6 -2.4,2 -2.4,-1.6 0.8,-2.4 1.6,0 -0.2,0.6', 0.75, WC.line);
};
export const cloud = (p, k) => {
  const q = (x, y) => ({ x: p.x + x * k, y: p.y - y * k });
  S(q, '-22,-2! -13,1 -12,7 -6,11 0,9.6 5,12 11,8.6 12,3 24,0! 12,-2.4 4,-1.4 -8,-3', WC.cloud);
  F(q, '-22,-2! -13,0 -7,2.6 -2,0.4 4,3 10,1 24,0! 12,-2.4 4,-1.4 -8,-3', WC.cs);
  fold(q, '-9,5 -6,8 -2,6.6', 0.7, WC.cs);
  fold(q, '3,8 7,9 9.4,5.6', 0.7, WC.cs);
};
export const weatherStand = {
  skin: WC.body, torso: WC.body, hips: WC.body, thigh: WC.body, foot: WC.body,
  build: 1.12, chest: 1.24, scale: 1.04, noEar: true,
  behind: ({ T }) => {
    cloud(T(-30, 30), 0.85);
    cloud(T(26, 62), 0.6);
  },
  arm: ({ L: B, W, sh: o }, back, c) => {
    const b = c(WC.body);
    curl((x, y) => ({ x: o.x + x - 1, y: o.y - y }), 1.2, b);
    M(B, [['-4,6 -8,10 -8,22', 2.2], ['-4,20 -8,26 -7.6,38', 2]], b, 0.8); // đuôi mây ở khuỷu
    S(W, '-4.6,3.4 4.8,3.2 5,5.6 -4.6,6', c(WC.iron), 0.7); // bao khớp ngón tay
    for (const x of [-3.2, -0.6, 2, 4.2]) dot(W(x, 4.6), 0.85, hi(c(WC.iron)));
  },
  leg: ({ U, kn, ft }, back, c) => {
    const b = c(WC.body);
    fold(U, '7,20 1,48 3,86', 0.9, sh(b));
    curl((x, y) => ({ x: kn.x + 1 - x * 0.9, y: kn.y - y * 0.8 }), 0.95, b);
    M((x, y) => ({ x: ft.x + x, y: ft.y - y }), [['-3,0 -9,3 -13,10', 2.8], ['-3,-2 -9,-2 -15,2', 2.4]], b, 0.9); // cánh mây ở cổ chân như giày Hermes
  },
  body: ({ T }) => {
    muscles(T, WC.line, 0.75);
    F(T, '6,50 12.4,48 13.6,42 8,39.4', '#ffffff', 0.85);
    F(T, '-3,48 1.6,48 1.6,40 -4,40', '#ffffff', 0.4);
    fold(T, '-11,4 0,-1 11,4', 0.9, WC.line, 0.7);
  },
  hair: ({ H }) => {
    const b = WC.body;
    M(H, [['-11,10 -20,15 -27,15', 3], ['-9,14 -16,23 -22,28', 3], ['-4,17 -7,27 -8,34', 3], ['3,17.6 5,28 5.6,36', 3], ['9,14 15,22 20,28', 2.8], ['12,8 19,12 25,13', 2.6]], WC.iron); // gai nhọn trên đầu
    S(H, '-12.6,0 -14,8 -10,16 -1,19 8,17 13,10 13.6,2 10,4 3,5 -5,3', b);
    F(H, '-12.6,0 -14,8 -10,16 -6,17.6 -8,8 -7,2.4', sh(b));
    for (const s of ['-4,4 -4.6,12 -1,18.4', '1.6,5 2,13 3.4,18.4', '7,5 8,12 7.4,16.8']) L(H, s, 0.9, WC.line); // gờ mũ
    S(H, '4.6,1! 8.6,1! 8.8,-5 8,-10! 5.4,-10! 5,-5', WC.iron, 0.7); // thanh mặt nạ giữa mặt
    L(H, '-6,-3 0,-7.4 5,-8', 0.8, WC.line);
    L(H, '8.6,-7.6 11.6,-6 13,-3', 0.7, WC.line);
    fold(H, '-0.6,1 2,2.4 4.6,0.8', 0.6, WC.line);
    fold(H, '8.6,0.8 10.6,2.2 12.8,1', 0.6, WC.line);
    S(H, '-11,3 -8.4,5 -6.4,2 -7.8,-2 -10.6,-1.6', b, 0.8);
    L(H, '-7.4,2.4 -9.6,3 -10,0.4 -8.4,-0.6', 0.6, WC.line);
  },
  over: ({ T, floorY, legF, legB }) => {
    const y = Math.min(floorY, Math.max(legF.ft.y, legB.ft.y) + 8);
    cloud({ x: lerp(legF.ft, legB.ft, 0.5).x, y: y - 2 }, 1.05);
    cloud(T(22, 4), 0.55);
  },
};
