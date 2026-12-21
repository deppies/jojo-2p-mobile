// Các nhân vật truyện chỉ đi ở nền map Bohemian Rhapsody (src/stages/parade.js): không có tác dụng gì trong trận.
// Theo màu anime tập 25-26 (Peter Pan, Tinker Bell theo manga màu). Ghi chú ngoại hình: design/ghi-chu/bohemian.md.
// Hình nhỏ nên vẽ gọn: thân, tay chân là ống màu phẳng, chi tiết dồn vào tóc, mũ, quần áo.
import { F, L, dot, fold, flat, P, ARM, LEG, nline } from './common.js';

const SKIN = flat('#f2cfae');
const SKIN_B = flat('#c99a78');
const PALE = flat('#f6dcd0');
const PALE_B = flat('#d3aea4');

const HEADP = '0,15.4 10,11.6 14.6,2 13.2,-7 7.4,-14.8 0,-16 -8.6,-13 -14,-5 -14.4,3 -10,11.6';
const SHOE = '-6.4,-10! 5.6,-10! 7.6,-2 14,1 18.6,4.4 18.6,8! -7,8! -7.4,0';

// Một người đơn giản. c: màu từng phần { skin, skinB, arm: [trước, sau], fore, thigh, shin, foot, body, bodyD }; coat: hình thân
function man(R, c, { torso, head, over, under } = {}) {
  const arm = ({ U, L: B }, i) => {
    P(B, ARM, c.fore?.[i] ?? (i ? c.skinB : c.skin));
    P(U, ARM, c.arm[i]);
  };
  const leg = ({ U, L: B, F: Ft }, i) => {
    P(Ft, SHOE, c.foot[i]);
    P(B, LEG, (c.shin || c.thigh)[i]);
    P(U, LEG, c.thigh[i]);
  };
  under?.(R);
  arm(R.armB, 1);
  leg(R.legB, 1);
  leg(R.legF, 0);
  const T = R.T;
  P(T, '-9,57! 9,57! 14,50 12.6,32 10.4,14 12,-4! 6,-9 -6,-9 -12,-4! -10.6,14 -12.6,32 -14,50', c.body);
  F(T, '-9,57! -5,57! -7,34 -6,-9! -12,-4! -10.6,14 -12.6,32 -14,50', c.bodyD);
  torso?.(T, R);
  P(R.H, '-5,-9! 6,-9! 6,-22! -5,-22!', c.skinB);
  P(R.H, HEADP, c.skin);
  head?.(R.H, T);
  arm(R.armF, 0);
  over?.(R);
}

// ---------- Bạch Tuyết: tóc đen hai búi cuộn, băng đô bạc có hai quả cầu, nơ đỏ, váy xanh nhạt ----------
const SW = { hair: flat('#1f1c2b'), hairL: '#454058', dress: flat('#a9dcf6'), dressD: '#7db8dc', dressB: flat('#7db8dc'), band: flat('#c4bfe0'), bow: flat('#e2263e'), shoe: flat('#dfe6f5'), shoeB: flat('#a8b3cf') };
function snowwhite(R) {
  man(R, { skin: PALE, skinB: PALE_B, arm: [PALE, PALE_B], thigh: [PALE, PALE_B], foot: [SW.shoe, SW.shoeB], body: SW.dress, bodyD: SW.dressD }, {
    torso(T) {
      P(T, '-10,12! 10,12! 17,-14 20,-30! 10,-33 0,-31 -10,-34 -20,-30! -17,-14', SW.dress); // váy xoè
      F(T, '-10,12! -5,12! -8,-14 -11,-33.4! -20,-30! -17,-14', SW.dressD);
      for (const s of ['2,8 3,-14 2,-30', '8,6 11,-12 12,-30']) fold(T, s, 1, SW.dressD);
      P(T, '-10,60 -5,64 0,61 5,64 10,60 11,54 4,51 -4,51 -11,54', SW.dress); // cổ áo bèo
      fold(T, '-9,57 0,54 9,57', 1, SW.dressD);
    },
    head(H) {
      P(H, '-3,8! 12.6,9! 13,14 6,19.6 -4,20 -13,16 -17.4,7 -17,-3 -20,-9 -25,-15 -20,-23 -12,-21 -9,-14 -12.6,-10 -10,-3 -6,2', SW.hair);
      fold(H, '-14,-13 -19,-12 -20,-17 -15.6,-18.6', 1.2, SW.hairL);
      fold(H, '-10,14 -2,17 7,15', 1, SW.hairL);
      L(H, '-13,13! -3,20.6 8.6,18!', 3.2, SW.band);
      for (const [a, b, x, y] of [[-8, 18, -11, 29], [5, 19.6, 7, 30]]) {
        L(H, `${a},${b}! ${x},${y}!`, 1.6, SW.band);
        dot(H(x, y), 3.2, SW.band);
      }
      P(H, '-13,8! -22,14! -21,3!', SW.bow);
      P(H, '-13,8! -7,14! -5,4!', SW.bow);
      dot(H(-13, 8), 2, SW.bow);
    },
  });
}

// ---------- Hoàng tử (chủ tiệm sô cô la): trán hói, hai chỏm tóc nâu đen, vương miện, ria cong, cổ xếp nếp, áo phồng đỏ sọc cam ----------
const PR = { suit: flat('#8e1e2c'), suitB: flat('#651420'), suitD: '#651420', line: '#d97a34', hair: flat('#33202a'), gold: flat('#eecb45'), goldD: '#b8912e', ruff: flat('#eef2fa'), ruffD: '#b4bfd4', hose: flat('#e6e2ee'), hoseB: flat('#b0a9c2'), shoe: flat('#4a2330'), shoeB: flat('#341822') };
function prince(R) {
  man(R, { skin: SKIN, skinB: SKIN_B, arm: [PR.suit, PR.suitB], fore: [PR.suit, PR.suitB], thigh: [PR.hose, PR.hoseB], foot: [PR.shoe, PR.shoeB], body: PR.suit, bodyD: PR.suitD }, {
    torso(T) {
      for (const s of ['-6,50 -7,30 -5,8', '1,50 1,28 1,6', '7,50 8,30 6,8']) L(T, s, 1.8, PR.line);
      P(T, '-12,8! 12,8! 17,-4 15,-18 6,-22 0,-19! -6,-22 -15,-18 -17,-4', PR.suit); // quần phồng
      F(T, '-12,8! -6,8! -9,-6 -6,-21.6! -15,-18 -17,-4', PR.suitD);
      for (const s of ['-10,4 -12,-8 -9,-18', '4,4 6,-8 5,-19', '10,4 13,-8 11,-18']) L(T, s, 1.6, PR.line);
    },
    head(H, T) {
      P(H, '-6,9! -12,13 -19,15! -16.6,9 -21,5! -16.4,1 -16,-6 -11,-7 -9,0', PR.hair);
      P(H, '11,7! 14.6,10 19,17! 18.6,8 14,2!', PR.hair);
      L(H, '3,-9 7,-6.4 11,-7.4 13.4,-11.6!', 1.7, PR.hair);
      L(H, '3,-9 0.6,-8.4 -0.6,-12!', 1.7, PR.hair);
      P(H, '-7,14! 7,14! 8.6,25! 4.4,20! 0.6,26! -3.4,20! -8,25!', PR.gold);
      F(H, '-7,14! 7,14! 7.4,16.6! -7.4,16.6!', PR.goldD);
      P(T, '-14,60 -10,66 -4,64 1,67 6,64 12,65.6 15,59 12,52 6,54.6 0,51.6 -6,54.6 -12,52', PR.ruff);
      for (const x of [-9, -3, 3, 9]) L(T, `${x},63.6! ${x + 0.6},54.6!`, 1, PR.ruffD);
    },
    over(R2) {
      for (const m of [R2.armF.U, R2.armF.L]) for (const x of [-3, 3]) L(m, `${x},6! ${x},92!`, 1.5, PR.line);
    },
  });
}

// ---------- Chú lùn: mũ chùm mỗi người một màu, áo khoác đỏ sẫm sọc vàng, tay áo sọc đen vàng ----------
const DW = { coat: flat('#8f1f2b'), coatB: flat('#64141e'), coatD: '#64141e', trim: '#eecb45', stripe: flat('#e8b838'), stripeB: flat('#b0862a'), black: '#2a2028', pant: flat('#4b3a35'), pantB: flat('#33261f'), shoe: flat('#d9a53c'), shoeB: flat('#a57a28') };
const CAPS = ['#58a6e8', '#f2cf52', '#7f5bc8', '#3fb5a6', '#ec7a3a', '#8bc34a', '#e86a9a'].map(flat);
function dwarf(R) {
  const cap = CAPS[(R.pose.no || 0) % CAPS.length];
  man(R, { skin: SKIN, skinB: SKIN_B, arm: [DW.coat, DW.coatB], fore: [DW.stripe, DW.stripeB], thigh: [DW.pant, DW.pantB], foot: [DW.shoe, DW.shoeB], body: DW.coat, bodyD: DW.coatD }, {
    torso(T) {
      P(T, '-13,30 -16,10 -17,-12! 0,-15 17,-12! 16,10 13,30', DW.coat);
      F(T, '-13,30 -16,10 -17,-12! -9,-14! -9,10 -8,30', DW.coatD);
      L(T, '3,54! 4,-14!', 2.2, DW.trim);
      L(T, '-16.6,-10! 0,-12.8 16.6,-10!', 2, DW.trim);
    },
    head(H) {
      P(H, '-15,4! 15,4! 14.6,11 16,19 9,25 2,24 -6,29 -17,30! -13.4,20 -15.6,12', cap);
      F(H, '-15,4! 15,4! 14.8,8 0,6.4 -15,8', '#ffffff', 0.35);
    },
    over({ armF, armB }) {
      for (const a of [armB, armF]) for (const y of [20, 48, 76]) L(a.L, `-7,${y}! 7,${y}!`, 1.3, DW.black);
    },
  });
}

// ---------- Cô bé quàng khăn đỏ: khăn trùm nhọn đỏ, tóc vàng, váy xanh cổ trắng, giỏ mây ----------
const RH = { hood: flat('#d8203c'), hoodD: '#a01430', hair: flat('#f6d648'), hairD: '#d3a92c', dress: flat('#3b52c8'), dressB: flat('#2a3a94'), dressD: '#2a3a94', white: flat('#f4f3fa'), whiteB: flat('#c5c3d6'), basket: flat('#a86a35'), basketD: '#7c4a22' };
function redhood(R) {
  man(R, { skin: SKIN, skinB: SKIN_B, arm: [RH.dress, RH.dressB], thigh: [RH.white, RH.whiteB], foot: [RH.hood, RH.hood], body: RH.dress, bodyD: RH.dressD }, {
    torso(T) {
      P(T, '-10,12! 10,12! 17,-12 19,-26! 0,-29 -19,-26! -17,-12', RH.dress);
      F(T, '-10,12! -5,12! -8,-12 -10,-27.6! -19,-26! -17,-12', RH.dressD);
      fold(T, '4,8 7,-10 7,-26', 1, RH.dressD);
      P(T, '-10,58! 10,58! 13,49 3,46 -7,48 -13,51', RH.white);
      P(T, '0,56! 7,57! 11,46! 6,48! 3,40!', RH.hood); // nơ khăn dưới cằm
    },
    head(H) {
      P(H, '0,12! 12,12! 15,2 11.6,-6 9,2 2,6', RH.hair);
      P(H, '-12,-4! -9,-14 -16,-26! -20,-14 -18,-3', RH.hair);
      P(H, '14.6,9! 8,17.6 -4,20 -17,24 -33,20! -23,11 -17,1 -13,-10! -4,-17 4,-17! -2,-7 -1,3 4,10', RH.hood);
      F(H, '-33,20! -23,11 -17,1 -13,-10! -4,-17 4,-17! -7,-10 -10,2 -14,12', RH.hoodD);
    },
    over(R2) {
      const W = R2.armF.W;
      L(W, '-9,12 -7,1 7,1 9,12', 2, RH.basketD);
      P(W, '-13,11! 13,11! 11,28 -11,28', RH.basket);
      for (const y of [15, 19.6, 24]) L(W, `-12,${y}! 12,${y}!`, 1, RH.basketD);
      P(W, '-13.6,9! 13.6,9! 13.4,13! -13.4,13!', RH.basket);
    },
  });
}

// ---------- Hình người trên biển báo: một màu đen, đầu tròn rời thân ----------
const INKY = flat('#22252f');
function signman(R) {
  for (const a of [R.armB, R.armF]) { P(a.L, ARM, INKY); P(a.U, ARM, INKY); }
  for (const a of [R.legB, R.legF]) { P(a.L, LEG, INKY); P(a.U, LEG, INKY); }
  P(R.T, '-11,54 0,57 11,54 13,44 11,20 11,-4 -11,-4 -11,20 -13,44', INKY);
  dot(R.H(0, 3), 13.6, INKY);
}

// ---------- Peter Pan: tóc nâu dài, áo lá xanh gấu răng cưa, quần tất xanh nhạt, ủng nâu ----------
const PP = { hair: flat('#a4582c'), hairD: '#7c3f1f', top: flat('#6f8f3a'), topB: flat('#4f6a28'), topD: '#4f6a28', hose: flat('#a9cc62'), hoseB: flat('#7f9d44'), boot: flat('#a8794a'), bootB: flat('#7d5732'), badge: '#f2d23c' };
function peterpan(R) {
  man(R, { skin: SKIN, skinB: SKIN_B, arm: [PP.top, PP.topB], thigh: [PP.hose, PP.hoseB], shin: [PP.boot, PP.bootB], foot: [PP.boot, PP.bootB], body: PP.top, bodyD: PP.topD }, {
    torso(T) {
      P(T, '-11,12! 11,12! 19,-9! 12,-5! 9,-17! 3,-7! -1,-19! -6,-7! -12,-17! -13,-5! -19,-8!', PP.top);
      F(T, '-11,12! -6,12! -9,-6! -12,-17! -13,-5! -19,-8!', PP.topD);
      dot(T(6, 42), 3, PP.badge);
      for (const s of ['-2,48 0,40 -3,34', '4,30 2,24 5,18']) fold(T, s, 0.9, PP.topD);
    },
    head(H) {
      P(H, '14,8! 8,17 -3,18.6 -13,15 -18,6 -20,-8 -26,-22! -17,-18 -12,-22! -9,-12 -8,0 -2,6 6,7', PP.hair);
      F(H, '-13,15 -18,6 -20,-8 -26,-22! -17,-18 -15,-4 -11,10', PP.hairD);
    },
  });
}

// ---------- Tinker Bell: tí hon, cánh trong, váy lá xanh ----------
const TB = { hair: flat('#3c3a24'), dress: flat('#7f8f2c'), dressD: '#5b6a1c', wing: flat('#eef6ff'), wingD: '#b9d4ee' };
function tinker(R) {
  const f = Math.sin((R.pose.t || 0) / 28); // vỗ cánh
  for (const s of [0.5, 1.15]) {
    const a = s + f * 0.3;
    const m = (x, y) => R.T(-4 - x * Math.cos(a) - y * Math.sin(a), 46 + x * Math.sin(a) - y * Math.cos(a));
    P(m, '0,0! 14,11 40,15 58,6! 42,-6 16,-6', TB.wing);
    L(m, '2,0 24,4 52,5', 1, TB.wingD);
  }
  man(R, { skin: SKIN, skinB: SKIN_B, arm: [SKIN, SKIN_B], thigh: [SKIN, SKIN_B], foot: [TB.dress, TB.dress], body: TB.dress, bodyD: TB.dressD }, {
    torso(T) { P(T, '-11,10! 11,10! 18,-10! 9,-6! 6,-18! 0,-7! -6,-18! -9,-6! -18,-10!', TB.dress); },
    head(H) {
      P(H, '14,7! 6,17 -6,17 -15,10 -16,-2 -10,-8 -7,2 2,8', TB.hair);
      dot(H(-13, 15), 6, TB.hair);
    },
  });
}

// ---------- Aladdin: khăn xếp trắng, áo gi lê tím, quần trắng phồng, đai xanh ----------
const AL = { skin: flat('#d9a878'), skinB: flat('#aa7a52'), white: flat('#f5f3fa'), whiteB: flat('#c8c4da'), whiteD: '#c8c4da', vest: flat('#9a62c8'), vestD: '#74459c', sash: flat('#3f8f6a'), hair: flat('#33241f'), gold: '#eecb45', red: '#c8283a' };
function aladdin(R) {
  man(R, { skin: AL.skin, skinB: AL.skinB, arm: [AL.white, AL.whiteB], thigh: [AL.white, AL.whiteB], foot: [AL.skin, AL.skinB], body: AL.white, bodyD: AL.whiteD }, {
    torso(T) {
      P(T, '-9,57! -3,57! -2,40 -4,20! -11,20! -13,34 -14.4,50', AL.vest);
      P(T, '9,57! 7,56! 9,40 8,20! 11.4,20! 13,34 14.4,50', AL.vest);
      F(T, '-9,57! -7,57! -8,38 -8,20! -11,20! -13,34 -14.4,50', AL.vestD);
      P(T, '-11.4,18! 11,18! 11.6,6! -11.8,6!', AL.sash);
    },
    head(H) {
      P(H, '-4,6! 12,8! 6,2 2,4 -2,-4 -6,-10 -14,-12! -16,2 -13,10', AL.hair);
      P(H, '-15,7 -17,15 -10,25 2,27.6 13,22 16.4,13 14,6 0,9', AL.white);
      fold(H, '-14,13 0,17 15,11', 1.2, AL.whiteD);
      fold(H, '-11,20 0,22.6 13,17', 1.1, AL.whiteD);
      dot(H(8, 16), 2.4, AL.red);
      dot(H(8, 16), 1.1, AL.gold);
    },
  });
}

// ---------- Thần đèn: da xanh lá, búi tóc, vòng hạt tím, đai đỏ, đuôi khói xoắn thay chân ----------
const GN = { skin: flat('#4fa85a'), skinB: flat('#35793f'), skinD: '#35793f', skinL: '#7cc782', hair: flat('#3a2230'), bead: flat('#8d5cc0'), sash: flat('#b8283a'), gold: flat('#eecb45') };
function genie(R) {
  const { T, H } = R;
  P(T, '-11,4! 12,4! 16,-14 10,-32 -8,-42 -30,-40 -50,-28 -58,-6 -56,14! -48,-6 -36,-18 -20,-18 -12,-10', GN.skin); // đuôi
  F(T, '-11,4! -12,-10 -20,-18 -36,-18 -48,-6 -56,14! -54,-8 -40,-26 -20,-28 -6,-18', GN.skinD);
  P(R.armB.L, ARM, GN.skinB);
  P(R.armB.U, ARM, GN.skinB);
  P(T, '-11,58 11,58 18,50 16,30 11,14 12,2 -12,2 -11,14 -16,30 -18,50', GN.skin);
  F(T, '-11,58 -6,58 -9,36 -6,2! -12,2 -11,14 -16,30 -18,50', GN.skinD);
  fold(T, '-6,36 2,30 12,35', 1, GN.skinD);
  P(T, '-13,8! 13,8! 13,0! -13,0!', GN.sash);
  P(H, HEADP, GN.skin);
  P(H, '-4,1! -8,6 -20,13! -15,2 -7,-4!', GN.skin);
  F(H, '-6,1! -11,5 -17,9.4! -12,1.4', GN.skinD);
  P(H, '-4,14! 4,14! 5,20 10,30! 2,26 -4,33! -5,24 -12,26! -5,19', GN.hair);
  for (const [x, y] of [[-9, 57], [-6, 51], [-1, 47.6], [4, 47.6], [9, 51], [11, 57]]) dot(T(x, y), 2.6, GN.bead);
  P(R.armF.L, ARM, GN.skin);
  P(R.armF.U, ARM, GN.skin);
  P(R.armF.L, '-8.4,70! 8.4,70! 8.4,94! -8.4,94!', GN.gold);
}
// Thảm bay: gốc giữa thảm, x dọc theo hướng bay
export function carpet(m) {
  const C = { red: flat('#c4262f'), redD: '#8f1922', gold: flat('#eecb45') };
  P(m, '-74,2 -40,8 0,3 40,8 76,4! 62,-9 24,-7 -12,-12 -52,-7 -86,-12!', C.red);
  F(m, '-86,-12! -52,-7 -12,-12 24,-7 62,-9 65,-6 24,-3 -12,-8 -52,-3 -82,-8!', C.redD);
  nline(m, '-70,-2 -40,4 0,-1 40,4 68,1', 1.6, C.gold);
  for (const [x, y] of [[-74, 2], [76, 4], [62, -9], [-86, -12]]) dot(m(x, y), 3.4, C.gold);
}

// ---------- Ba robot bay ngang trời ----------
const AS = { hair: flat('#1c1a22'), short: flat('#23202c'), shortB: flat('#15131c'), boot: flat('#d8283a'), bootB: flat('#9c1826'), belt: '#54b04a' };
function astro(R) {
  man(R, { skin: SKIN, skinB: SKIN_B, arm: [SKIN, SKIN_B], thigh: [SKIN, SKIN_B], shin: [AS.boot, AS.bootB], foot: [AS.boot, AS.bootB], body: SKIN, bodyD: '#d3a27e' }, {
    torso(T) {
      P(T, '-11.6,12! 11.4,12! 13,-6 6,-12 -6,-12 -13,-6', AS.short);
      L(T, '-11.6,11! 11.4,11!', 4, AS.belt);
    },
    head(H) {
      P(H, '14,4! 11,12 15,19 14,31! 3,21 -7,20 -15,24 -28,24! -19,13 -17,2 -14,-8! -8,-2 -5,6 5,9', AS.hair);
    },
  });
}
const MZ = { black: flat('#24232f'), blue: flat('#2b4aa0'), blueB: flat('#1c3270'), grey: flat('#dfe4ee'), greyB: flat('#a2aabd'), red: flat('#d9282c'), redD: '#9c181e', gold: '#f2cf3c' };
function mazinger(R) {
  man(R, { skin: MZ.grey, skinB: MZ.greyB, arm: [MZ.grey, MZ.greyB], fore: [MZ.blue, MZ.blueB], thigh: [MZ.grey, MZ.greyB], shin: [MZ.blue, MZ.blueB], foot: [MZ.blue, MZ.blueB], body: MZ.black, bodyD: '#14131c' }, {
    under(R2) {
      for (const s of [1, -1]) { // cánh Jet Scrander đỏ
        P((x, y) => R2.T(-4 + x * s, y), '0,46! 16,52 58,72! 48,48! 40,36! 14,32 0,30!', MZ.red);
        F((x, y) => R2.T(-4 + x * s, y), '0,34! 14,36 44,42! 40,36! 14,32 0,30!', MZ.redD);
      }
    },
    torso(T) {
      P(T, '-13,50! 0,44! 13,50! 12,40! 0,34! -12,40!', MZ.red);
      P(T, '-11,8! 11,8! 11,-9 -11,-9', MZ.black);
    },
    head(H) {
      P(H, '15,2! 12,14 15,26! 6,19 0,24 -6,19 -15,26! -13,12 -16,0 -10,-12 -4,-2 6,3', MZ.black);
      P(H, '-5,20! 5,20! 3,27 -3,27', MZ.red);
      P(H, '6,-8! 14,-8! 10,-16 2,-17', MZ.blue);
    },
  });
}
const TJ = { body: flat('#4d6072'), bodyB: flat('#334252'), bodyD: '#334252', light: '#7d94a8', red: '#b03a34' };
function tetsujin(R) {
  man(R, { skin: TJ.body, skinB: TJ.bodyB, arm: [TJ.body, TJ.bodyB], thigh: [TJ.body, TJ.bodyB], foot: [TJ.body, TJ.bodyB], body: TJ.body, bodyD: TJ.bodyD }, {
    under(R2) {
      for (const x of [-9, 3]) { // hai ống phản lực sau lưng
        P((u, v) => R2.T(x - 8 + u, v), '-6,54 0,58 6,54! 6,10! -6,10!', TJ.bodyB);
        L((u, v) => R2.T(x - 8 + u, v), '-6,20! 6,20!', 1.6, TJ.red);
      }
    },
    torso(T) {
      P(T, '-14,56 14,56 18,46 15,28 11,16 -11,16 -15,28 -18,46', TJ.body);
      F(T, '-14,56 -7,56 -9,34 -6,16! -11,16 -15,28 -18,46', TJ.bodyD);
      L(T, '-12,14! 12,14!', 2.6, TJ.light);
    },
    head(H) {
      P(H, '-13,-8 -15,6 -10,17 0,20.6 10,17 15,8! 21,6! 14,1! 13,-9 4,-16 -6,-15', TJ.body); // mũi khoằm nhô ra
      F(H, '-13,-8 -15,6 -10,17 -4,19.6 -8,8 -7,-15 ', TJ.bodyD);
      L(H, '-14,5! 14,7!', 2.2, TJ.light);
      P(H, '-2,18! 4,18! 1.6,27!', TJ.body);
    },
  });
}

const cast = (id, name, draw, scale, rig = {}) => ({ id, name, draw, rig: { scale, build: 0.86, chest: 0.95, shoulder: 8, headScale: 0.95, headGap: 23 * scale, ...rig } });

export default {
  user: [
    cast('snowwhite', 'Bạch Tuyết', snowwhite, 0.72),
    cast('prince', 'Hoàng tử', prince, 0.76, { build: 1, chest: 1.15 }),
    cast('dwarf', 'Chú lùn', dwarf, 0.4, { headScale: 1.3, headGap: 25 * 0.4 }),
    cast('redhood', 'Cô bé quàng khăn đỏ', redhood, 0.62, { headScale: 1.05 }),
    cast('signman', 'Người trên biển báo', signman, 0.68),
    cast('peterpan', 'Peter Pan', peterpan, 0.62),
    cast('tinker', 'Tinker Bell', tinker, 0.26, { headScale: 1.1 }),
    cast('aladdin', 'Aladdin', aladdin, 0.6),
    cast('genie', 'Thần đèn', genie, 0.74, { build: 1.2, chest: 1.1 }),
    cast('astro', 'Astro Boy', astro, 0.44, { headScale: 1.3, headGap: 25 * 0.44 }),
    cast('mazinger', 'Mazinger Z', mazinger, 0.8, { build: 1.15, chest: 1.1 }),
    cast('tetsujin', 'Tetsujin 28', tetsujin, 0.74, { build: 1.35, chest: 1.2 }),
  ],
  items: [{ id: 'carpet', name: 'Thảm bay', draw: carpet, big: 2 }],
};
