// Jotaro Kujo (Phần 3) + Star Platinum
import { F, M, L, fold, dot, free, corner, lerp, add, hem, flat, P, ARM, LEG } from './common.js';

const J = {
  coat: flat('#2a2120'), arm: flat('#3a2f2c'), far: flat('#1b1516'), fold: '#5a4a44', lin: flat('#e2dabd'), linD: flat('#b3a98a'),
  pant: flat('#322927'), pantB: flat('#211a1a'), shoe: flat('#1d1f2a'), shoeB: flat('#14151d'), shoeH: '#4b5168',
  coatD: '#1f1817', coatH: '#4a3d38', armD: '#2b2220', pantD: '#251d1c', pantH: '#463a36', goldH: '#ffe79a',
  skin: flat('#f6cfa8'), skinB: flat('#d3a884'), skinD: '#dfb08a',
  tank: flat('#8f9b86'), tankD: '#76836f', purp: flat('#9c8cc8'),
  hat: flat('#2f2422'), hatH: '#4a3a35', hair: flat('#131118'), hairH: '#3a3648', brim: flat('#1a1313'),
  gold: flat('#f2bd3a'), goldD: '#b57f1c', teal: flat('#2fa596'), pink: '#d9486c', yel: flat('#ecc552'),
};

function arm({ U, L: B }, far) {
  const c = far ? J.far : J.arm;
  P(B, '-6.6,60! 6.6,60! 7,100 5,118 0,126 -5,118 -7,100', far ? J.skinB : J.skin); // cả khúc là da, đầu ống chính là nắm tay
  P(B, '-7.6,0 -5.4,-19 0,-27 5.4,-19 7.6,0! 8.4,84! -8.4,84!', c);
  P(U, ARM, c);
  if (far) return;
  F(B, '-7.6,-2 -2,-8 -3,20 -1.6,50 -2.4,84! -8.4,84!', J.armD); // mảng tối sau tay áo
  F(U, '-7.6,0 -5.4,-19 -2.4,-25 -3.4,10 -1.6,50 -2.6,102 -7,100!', J.armD);
  F(U, '2.4,-18 5.6,-13 6.8,2 6.6,30! 4.6,6', J.coatH); // vệt sáng vai
  F(B, '6.4,14 7.4,40 7.8,72! 5.8,44', J.coatH);
  L(B, '-8,80! 8,80!', 1.1, J.fold);
  for (const y of [52, 62, 72]) dot(B(-4.6, y), 1.2, J.gold);
  F(U, '7.2,66! 0,78 -5,74! 1,84 7,76!', J.armD); // nếp gập ở khuỷu
  F(U, '7,86! 1,96 -5,92! 2,102 6.8,96!', J.armD);
  F(B, '8,24! 2,32 -4,28! 2,36 8,32!', J.armD);
}
function leg({ U, L: B, F: Ft }, far) {
  const c = far ? J.pantB : J.pant;
  P(Ft, '-4.2,-16! 4.2,-16! 4.2,-1! -4.2,-1!', far ? J.skinB : J.skin); // đi giày không tất
  P(Ft, '-5.8,-3.4! 4.6,-2.6! 8,-1.4 15,1.6 20.6,5 19.6,8.4! 2,8.4! 1,7! -2,7! -2.4,8.4! -7,8.4! -7.2,0', far ? J.shoeB : J.shoe);
  if (!far) F(Ft, '7,0.8 13,3 18,5.8! 12,4.8', J.shoeH);
  if (!far) L(Ft, '-7,7.2! -2,6! 2,6! 19.4,7.4!', 0.7, J.shoeH); // đế giày
  P(B, '-9.4,0 -7,-19 0,-27 7,-19 9.4,0 8,40 7.6,68 9.8,88! 2,84.6 -6,86 -11.8,92! -8.4,68 -8.6,36', c); // ống quần cắt ngang, chừa giày
  P(U, LEG, c);
  if (far) return;
  F(U, '-10,0 -7,-19 -2,-25 -4,20 -2,60 -3,104 -9,104!', J.pantD);
  F(B, '-9.4,0 -3,-4 -3,40 -2.4,70 -6,85 -14,92! -8.4,64 -8.6,36', J.pantD);
  F(U, '6,14 7.4,44 6.4,80! 4.6,46', J.pantH); // sống ly quần
  F(B, '5.4,10 5.6,44 5.4,78! 3.6,46', J.pantH);
  F(U, '9,88! 2,98 -5,94! 2,104 9,97!', J.pantD);
  F(B, '8.6,10! 1,17 -5,13! 2,22 8.4,17!', J.pantD);
}
function jotaro(R) {
  const { T, H } = R;
  const h = hem(R, 1.42, 7, 19);
  const dn = { x: 0, y: 1 };
  const mid = lerp(h.b, h.f, 0.5);
  // tà áo phía sau: lớp lót rồi vạt áo phía xa
  free([corner(T(-11, 10)), corner(T(11, 10)), corner(h.f), corner(add(mid, dn, 2)), corner(h.b)], J.linD, 0);
  free([corner(T(5, 10)), corner(T(13, 10)), lerp(T(13, 0), h.f, 0.5), corner(h.f), corner(lerp(h.f, mid, 0.55))], J.far, 0);
  arm(R.armB, true);
  leg(R.legB, true);
  leg(R.legF, false);
  P(T, '-11,52 -6,57 8,57 14,51 14,30 11.4,14 11.4,-3! -10,-3! -10,14 -12,30', J.tank);
  F(T, '-12,52 -2,52 3,36 1,20 2,-3! -10,-3!', J.tankD);
  F(T, '14,39 9,34.4 3.6,36.6 2.6,34.6 9,31.6 14,35.6', J.tankD); // bóng dưới ngực
  L(T, '2.4,30.4 8,28 13,30.6', 0.7, J.tankD);
  for (const [y, w] of [[21, 10.6], [13, 10.2]]) fold(T, `2,${y + 0.8} 6,${y - 1.4} ${w},${y + 1}`, 0.5, J.tankD);
  P(T, '8,57! 11,57! 6.6,45 4.2,44 3.6,46.4', J.purp);
  dot(T(5.2, 46), 0.8, J.gold);
  // hai thắt lưng hoa văn tam giác
  for (const [y0, y1, a] of [[8, 8.6, J.teal], [2.6, -0.6, J.yel]]) {
    P(T, `-4,${y0}! 12,${y1}! 12,${y1 - 4.6}! -4,${y0 - 4.6}!`, a);
    for (let i = 0; i < 5; i++) {
      const x = -3.6 + i * 3.1;
      const y = y0 + ((y1 - y0) * (x + 4)) / 16;
      F(T, `${x},${(y - 4.5).toFixed(2)}! ${x + 1.55},${(y - 0.4).toFixed(2)}! ${x + 3.1},${(y - 4.5).toFixed(2)}!`, J.pink);
    }
  }
  for (const [y, a] of [[6.2, 0], [-0.4, -0.5]]) L(T, `3.4,${y + 2.8}! 8,${y + 2.8 + a}! 8.4,${y - 2.6 + a}! 3.4,${y - 2.6}! 3.4,${y + 2.8}!`, 1.2, J.gold);
  // vạt áo phía xa với ve sáng
  P(T, '9.4,57! 14.4,53 16,44 14.6,28 14.6,4! 11,4! 11.4,28 12,44', J.lin);
  P(T, '12.6,55 15.6,51 17,43 15.6,28 15.6,4! 13.4,4! 13.6,28 14.4,43', J.far);
  F(T, '14.4,53 16,44 14.6,28 14.6,4! 13.2,4! 13.4,28 14.4,44', J.linD);
  // thân áo và tà áo phía gần, một khối liền
  const e = lerp(h.b, h.f, 0.4);
  free([corner(T(-12.4, 14)), corner(T(-1, 14)), lerp(T(0, 2), e, 0.4), corner(e), lerp(e, h.b, 0.45), corner(h.b), lerp(T(-13, 2), h.b, 0.4)], J.coat, 0);
  free([corner(T(-12.4, 14)), corner(T(-9, 14)), lerp(T(-9, 2), lerp(h.b, e, 0.3), 0.5), corner(lerp(h.b, e, 0.3)), corner(h.b), lerp(T(-13, 2), h.b, 0.4)], J.coatD, 0);
  free([corner(T(-6, 8)), corner(lerp(h.b, e, 0.5)), corner(lerp(h.b, e, 0.68))], J.coatD, 0);
  free([corner(T(-3, 10)), corner(lerp(h.b, e, 0.84)), corner(lerp(h.b, e, 0.93))], J.coatH, 0);
  free([corner(T(-1, 13)), lerp(T(0, 2), e, 0.4), corner(e), corner(lerp(e, h.b, 0.07)), lerp(T(-1, 2), e, 0.42)], J.lin, 0); // mép lót
  P(T, '-4,58! -12,54 -14.6,44 -12.6,28 -12.4,12! -1,12! 0,28 3,44 -0.4,55', J.coat);
  F(T, '-4,58! -12,54 -14.6,44 -12.6,28 -12.4,12! -8.4,12! -8.4,28 -9.6,44 -6,55', J.coatD);
  F(T, '-0.6,24 -5,19! -8.4,22 -5,16 -1,20!', J.coatD);
  F(T, '-0.8,52 1.8,44 -0.6,32! -1,42', J.coatH);
  L(T, '-0.4,55 3,44 0,28 -1,12!', 1.3, J.lin);
  for (const y of [40, 29, 18]) dot(T(y > 35 ? -0.4 : -3, y), 1.7, J.goldD), dot(T(y > 35 ? -0.2 : -2.8, y + 0.3), 1.25, J.gold);
  // cổ, rồi ve áo xa dựng lên
  P(T, '-5.6,52! 5.6,52! 5.6,66! -5.6,66!', J.skinB);
  F(T, '-5.6,66! 5.6,66! 5.6,59.6 0,57.6 -5.6,61', '#bb8c6a');
  P(T, '6.4,54! 9,66.6! 14.4,64! 15,53!', J.lin);
  // đầu tròn, mặt trống
  P(H, '0,15.4 10,11.6 14.8,2 13.6,-7 7.6,-14.6 0,-16 -8.6,-13 -14,-5 -14.6,3 -10,11.6', J.skin);
  // tóc gáy ngắn, răng cưa, ôm sát đầu và liền với mũ
  M(H, ['-2.6,10! -2,4! -3.8,6! -4.4,0.4! -7.4,3! -8,-6! -7.4,-12! -10,-10.4! -11.4,-15! -13,-11.4! -16,-13.6! -15.6,-8.6! -19,-9! -17.2,-4.6! -20.8,-3.6! -18,-0.4! -21.6,2! -18.4,4.4! -22,7.6! -18.4,9.4! -21.6,13.4! -17.6,14! -20,18.6! -15.6,18! -10,14!'], J.hair, 0.25);
  for (const s of ['-9.4,-3 -12,-5 -15.6,-5.4', '-10,2 -14,1.6 -17.6,0.4', '-11,8 -15,7.6 -18.4,6', '-12,13 -15.6,13 -18.6,11.6']) fold(H, s, 0.5, J.hairH);
  P(H, '-8.4,2 -5,3 -3.8,0 -5,-4.4 -7.4,-5', J.skin); // tai
  fold(H, '-7,0.8 -5.4,0 -6.2,-3', 0.4, J.skinD);
  dot(H(-6.4, -5.8), 1.3, J.gold);
  // mũ: chóp rộng, phía sau rách hoà vào tóc
  M(H, ['-14.4,6.6! -15.6,14 -12,20 -3,23.4 7,26 15.4,26 20,22.6 19.4,17.4 16.6,12! 15.8,6.6!'], J.hat, 0.25);
  F(H, '-5,22.4 7,25.6 15.2,25.6 19.4,22.4 13,23.4 4,22.4', J.hatH);
  M(H, ['-8,21.4! -10.6,27! -12.4,22.6! -16.6,25.6! -16.2,20.6! -21.4,21.4! -18.2,16.4! -21.6,13.4! -15,9! -11.4,11! -12.6,14! -9.4,15! -10.4,18!'], J.hair, 0.25);
  fold(H, '-12,13 -14.6,16 -18,18.4', 0.5, J.hairH);
  fold(H, '-11,18 -12.6,20.4 -14.6,22.6', 0.5, J.hairH);
  F(H, '-14.4,6.6! -15.6,14 -12,20 -3,23.4 -6,17 -7,11!', J.coatD);
  F(H, '2,14 9,12.6 16.8,13! 17.4,15 9,15 2,17', J.coatD);
  P(H, '-14.6,11.6! 0,10! 16.6,11.8! 16,6.4! 0,4.6 -14.2,6.6!', J.brim);
  L(H, '-14.4,7.4! 0,5.8 16,7.8!', 2, J.gold);
  dot(H(-5, 6.4), 1.5, J.gold);
  F(H, '-9,5! 1,5.4! 13.4,1! 13.6,-1.6! 7,0.6 2,3.6 -2,3.4 -5,5', J.skinD); // bóng lưỡi trai
  P(H, '-1,4.8! 15.8,6.4! 21,5 25.4,1.6 25,0 19,0.4 11,1.8 4,3.6', J.brim);
  F(H, '4,4.8 15.4,5.8! 20.6,4.4 24.8,1.4! 18,2.8 11,4.6', J.hatH);
  dot(H(5, 15.6), 3.7, J.gold);
  dot(H(5, 15.6), 2.5, J.goldD);
  dot(H(4.6, 16), 1.9, J.gold);
  dot(H(4, 16.8), 0.8, J.goldH);
  L(H, '-13,8.1! 0,6.6 15,8.4!', 0.6, J.goldH);
  P(H, '10.6,21.6! 16.4,21.2! 16,11.6! 10.4,11.6!', J.gold);
  F(H, '11.4,16.4! 15.4,16.4! 15,12.6 11.8,12.6', J.goldD); // bàn tay xoè dập nổi
  for (const x of [11.8, 12.9, 14, 15.1]) L(H, `${x},20! ${x},15!`, 0.72, J.goldD);
  // cổ áo dựng phía gần, hai khuy
  P(T, '-1.6,55! -4.6,68.4! -15,66! -14.6,50!', J.coat);
  F(T, '-11,67! -15,66! -14.6,50! -11,50', J.coatD);
  L(T, '-1.6,55! -4.6,68.4! -15,66!', 0.9, J.fold);
  for (const x of [-11.4, -7.6]) P(T, `${x - 1.4},60 ${x},62.8 ${x + 1.4},60 ${x},56`, J.gold);
  // dây xích to xuyên qua cổ áo bên trái (phía xa khi quay phải), rủ trên ve áo
  for (const y of [61, 57.4]) L(T, `9,${y}! 12,${y}!`, 1, J.gold);
  for (let i = 0; i < 8; i++) {
    const x = 12.6 + 3.4 * Math.sin(i * 0.5);
    const y = 63.4 - i * 4.1;
    const m = (u, v) => T(x + u * 1.1, y + v);
    if (i % 2) L(m, '0,2.8! 0,-2.8!', 1.6, J.goldD);
    else L(m, '0,2.9 1.7,2 2.3,0 1.7,-2 0,-2.9 -1.7,-2 -2.3,0 -1.7,2 0,2.9 1.7,2', 1.7, J.gold), L(m, '-1.9,1 -1.3,2.2 0,2.8', 0.6, J.goldH);
  }
  arm(R.armF, false);
}

// ---------- Star Platinum ----------
const Z = {
  skin: flat('#9a86ea'), skinB: flat('#7361c2'), line: '#6a58b8', dark: flat('#4a3a94'), stripe: flat('#f3cf57'), stripeB: flat('#c2a144'),
  hair: flat('#1a1428'), hairH: flat('#8f88bd'), gold: flat('#d6b264'), goldB: flat('#a88746'), goldH: '#f3e2ae', gem: flat('#a8e6ea'),
  shade: '#8571d8', shadeB: '#6351ad', inner: flat('#0c1110'), gloveM: '#2f3d3a',
  scarf: flat('#df5230'), scarfD: flat('#a93722'), scarfH: '#f2764f', glove: flat('#1f2a28'), gloveB: flat('#151d1c'), gloveH: '#465853', white: flat('#eceaf6'), whiteD: flat('#bcb9d6'), stud: flat('#f5cf4a'),
};
// vạch lượn sóng mượt: từ y0 tới y1, quanh trục x (dx: lệch dần về cuối)
const wave = (x, amp, y0, y1, n, dx = 0) => Array.from({ length: 19 }, (_, i) => { const t = i / 18; return `${(x + dx * t + amp * Math.sin(t * n * 2 * Math.PI)).toFixed(2)},${(y0 + (y1 - y0) * t).toFixed(2)}`; }).join(' ');
const W_ARM = wave(0.6, 2.6, 24, 92, 1.5);
const W_LEG = wave(0.4, 3.2, 0, 84, 1.75);
const W_T1 = wave(-5.4, 1.9, 50, 8, 1.75, 0.4);
const W_T2 = wave(11.4, 1.6, 50, 8, 1.75, -2);
function spArm({ U, L: B }, far) {
  const c = far ? Z.skinB : Z.skin;
  const g = far ? Z.gloveB : Z.glove;
  P(B, ARM, c);
  P(U, ARM, c);
  const d = far ? Z.shadeB : Z.shade;
  F(U, '-7.6,0 -5.4,-19 -2,-25 -3,10 -1.6,50 -3,104 -7,104!', d); // mảng tối sau tay
  F(B, '-7.6,0! -2,0! -2.4,60 -2,100 -2.6,122 -5,118 -7,100', d);
  L(U, W_ARM, 1.6, far ? Z.stripeB : Z.stripe); // vạch lượn sóng chạy dọc tay
  dot(U(-4.6, 101), 5, far ? Z.goldB : Z.gold); // giáp khuỷu tròn
  dot(U(-5, 101), 3.7, far ? Z.whiteD : Z.white);
  P(B, '-10,18! -5,13.6 5,14 10,19! 4,27 -4,26', Z.inner); // lòng miệng găng
  P(B, '-7.4,10.5! 7.4,10.5! 7.2,24! -7.2,24!', c);
  F(B, '-7.4,10.5! -2,10.5! -2,24! -7.2,24!', d);
  P(B, '-10,18! -4,25.6 4,26.4 10,19! 9,38 8.2,50 8.4,86! -8.4,86! -8,52 -9.2,38', g); // găng dài, miệng loe
  if (!far) F(B, '10,19! 9,38 8.2,50 8.4,84! 5.6,84! 5.4,50 6.4,34', Z.gloveM);
  L(B, '-8.2,84! 8.2,84!', 1.6, far ? Z.goldB : Z.gold);
  if (!far) {
    fold(B, '8,32 2,40 -5,37', 0.7, Z.gloveH);
    fold(B, '-7.4,46 -2,52 5,49', 0.6, Z.gloveH);
  }
  for (const [x, y] of [[-4.6, 60], [0, 60], [4.6, 60], [-2.3, 68], [2.3, 68], [0, 76]]) dot(B(x, y), 1.25, far ? Z.stripeB : Z.stud); // đinh trên mu găng
  // giáp vai: hoa văn xoáy vuông
  const p = far ? Z.goldB : Z.gold;
  P(U, '-13.6,30! -15,6 -11,-18 0,-29 10.6,-20 14,2 13,28! 0,35', p);
  if (far) return;
  F(U, '-13.6,30! -15,6 -11,-18 -5,-25 -9,0 -8,32.6', Z.goldB);
  F(U, '-3,-27 0,-29 10.6,-20 13.6,0 10,-10 5,-20', '#e6c980');
  L(U, '-13.2,28! 0,33 12.6,26.4!', 1.5, Z.goldB);
  for (const [x, y] of [[-11, 21], [11, 19]]) dot(U(x, y), 1.1, Z.goldH);
  L(U, '-9.6,22! -9.8,-8! -5,-17! 5.6,-17! 10,-8! 9.6,18! -4.6,20! -5,-2! 0,-7! 5,-2! 4.6,9! 0,9!', 1.3, Z.goldH);
}
function spLeg({ U, L: B, F: Ft }, far) {
  const c = far ? Z.skinB : Z.skin;
  const g = far ? Z.gloveB : Z.glove;
  P(Ft, '-7,-10! 7,-10! 9,-3 16,0.6 20.6,5 19.6,8.4! 2,8.4! 1,7! -2,7! -2.4,8.4! -7.2,8.4! -7.4,0', g);
  if (!far) F(Ft, '7,0 13,2.6 18,5.6! 12,4.6', Z.gloveH);
  P(B, '-9.4,0 -7,-19 0,-27 7,-19 9.4,0 8,40 7.4,100! -7.4,100!', c);
  P(U, LEG, c);
  const d = far ? Z.shadeB : Z.shade;
  F(U, '-10,0 -7,-19 -2,-25 -4,20 -2,60 -3,104 -9,104!', d);
  L(U, W_LEG, 1.7, far ? Z.stripeB : Z.stripe);
  P(B, '-11.8,20! -4,11 4,12 11.6,20! 4,30 -4,29', Z.inner); // lòng miệng bốt
  P(B, '-7.4,8! 7,8! 7,28! -7.4,28!', c);
  F(B, '-7.4,8! -2,8! -2,28! -7.4,28!', d);
  P(B, '-11.8,20! -4,28 4,29 11.6,20! 9.4,44 7.6,72 7.6,108! -7.6,108! -8,74 -9.6,46', g); // bốt cao, miệng loe
  if (!far) {
    F(B, '11.6,20! 9.4,44 7.6,72 7.6,106! 4.4,106! 4.4,70 6.4,40', Z.gloveM);
    L(B, '-5.6,34! -3.4,62!', 1.3, Z.gold); // đường viền vàng bên ống bốt
    L(Ft, '10.6,-0.6 9.2,3 9.6,8', 0.6, Z.gloveH); // đường may mũi giày
  }
  if (!far) {
    fold(B, '8,36 1,44 -6,40', 0.7, Z.gloveH);
    fold(B, '-6,62 0,67 5,63', 0.6, Z.gloveH);
  }
  // giáp gối: bi trắng viền vàng
  dot(U(2.4, 99), 7.2, far ? Z.goldB : Z.gold);
  dot(U(2.8, 99), 5.4, far ? Z.whiteD : Z.white);
  if (!far) {
    F((x, y) => U(2.8 + x * 5.4, 99 + y * 15), '-0.95,0.3 -0.5,0.45 0.3,0.4 0.86,-0.4 0.96,0.25 0.5,0.86 -0.3,0.95', Z.whiteD);
    dot(U(1.2, 94.6), 1.7, '#ffffff');
  }
}
function starPlatinum(R) {
  const { T, H } = R;
  const dn = { x: 0, y: 1 };
  const h = hem(R, 0.86, 8, 17);
  // khăn vải phía sau
  free([corner(T(-10, 6)), corner(T(10, 6)), corner(h.f), corner(add(lerp(h.f, h.b, 0.5), dn, 7)), corner(add(lerp(h.f, h.b, 0.7), dn, -3)), corner(add(h.b, dn, 4))], Z.whiteD, 0);
  spArm(R.armB, true);
  spLeg(R.legB, true);
  spLeg(R.legF, false);
  P(T, '-7,61 -15,64 -22.6,61! -19,58.4 -23,53.6! -15,54.6 -9,52', Z.scarfD);
  // thân
  P(T, '-12,52 -6,57 8,57 14.4,51 14.6,42 12,28 10.4,14 11.4,0! -11,0! -10,14 -12,28 -14.4,42', Z.skin);
  F(T, '-12,52 -8,55 -9.4,42 -7,28 -6,14 -7,0! -11,0! -10,14 -12,28 -14.4,42', Z.skinB);
  F(T, '13.8,39 9.6,34 3.6,36.6 -3,33.6 -9,37 -3,35.4 3.6,38.4 9,36', Z.shade); // bóng dưới ngực
  fold(T, '3.4,35 2.8,22 3,6', 0.4, Z.shade);
  for (const y of [27, 19.6, 12.4]) fold(T, `-1.6,${y + 0.6} 3,${y - 0.8} 8,${y + 0.8}`, 0.42, Z.shade);
  L(T, W_T1, 1.5, Z.stripe);
  L(T, W_T2, 1.5, Z.stripe);
  // khăn vải trắng trước, xẻ tà
  const a = add(lerp(h.b, h.f, 0.64), dn, 3);
  const b = add(lerp(h.b, h.f, 0.34), dn, -5);
  free([corner(T(-12, 9)), T(0, 5.6), corner(T(12, 9)), lerp(T(12, 0), h.f, 0.5), corner(add(h.f, dn, -3)), corner(a), corner(b), corner(add(h.b, dn, 2)), lerp(T(-13, 0), h.b, 0.5)], Z.white, 0);
  free([corner(T(-12, 9)), T(-7, 6), corner(b), corner(add(h.b, dn, 2)), lerp(T(-13, 0), h.b, 0.5)], Z.whiteD, 0);
  free([corner(T(1, 5)), corner(lerp(a, b, 0.2)), corner(lerp(a, b, 0.55))], Z.whiteD, 0); // nếp xếp
  free([corner(T(7.4, 6)), corner(lerp(h.f, a, 0.45)), corner(lerp(h.f, a, 0.8))], Z.whiteD, 0);
  fold(T, '-4,6.4 -1,-1 -2,-9', 0.6, Z.whiteD);
  fold(T, '-7,7 2,1.6 9,6.4', 0.6, Z.whiteD);
  L(T, '-12,8.4 0,5 12,8.4', 1.6, Z.gold);
  for (const x of [-4.6, 4.8]) dot(T(x, 5.4), 1.4, Z.goldB), dot(T(x - 0.2, 5.7), 0.9, Z.goldH);
  for (const x of [-10.4, 10.8]) { dot(T(x, 6.4), 4.8, Z.gold); dot(T(x, 6.4), 3.5, Z.white); } // bi trắng hai bên hông
  P(T, '-5.6,50! 5.6,50! 5.6,66! -5.6,66!', Z.skinB);
  // tóc theo ảnh mẫu: khối sẫm, trán dựng thẳng, ngọn nhọn hất lên và ra sau, vân sáng mảnh
  M(H, [
    '-11,-2 -14.6,7 -12.6,16 -5,22 6,25 14.4,22 16.4,14 15,7! 0,6 -6,-2!',
    ['12,16 14.4,23.6 11.4,28.6 9.6,34.4', 4.2], ['7,18 9,26 3.6,31 1,38', 5], ['2,19 1.6,26 -5,30.6 -8,37.4', 5], ['-3,17 -6.4,23.6 -13.4,26 -17.6,32.4', 5],
    ['-6,13.6 -12,18.6 -19.4,19.4 -25,24.6', 5], ['-9,9.6 -16.4,13 -23.6,12.4 -29.6,16', 4.6], ['-10,5.6 -17,7 -23,5 -28.6,6.6', 4.2], ['-10,1 -15.6,0.8 -20,-1.6 -24.6,-1.8', 3.8], ['-10,-3 -13.6,-5 -15.6,-9 -19.6,-11', 3.2],
  ], Z.hair, 0.25);
  for (const s of ['13.4,12 14,18 11.6,24 10.4,30', '10,12.4 10,19 5,26 2.6,33', '5.6,12.6 4,19.6 -2,26 -6,32.6', '1,12.6 -2.4,19 -10,23.4 -15,29', '-3.6,12.4 -9,16.4 -17,18 -22,22', '-7,12.2 -8,14 -11,15.6', '-9.6,8 -16,10.6 -22,10.2 -27,13', '-10,4 -16,5 -21.6,3.6 -26,4.8', '-10.6,0 -15,-0.6 -19.4,-2']) fold(H, s, 0.42, Z.hairH);
  // mặt trống: chỉ mảng tối riêng của Star Platinum
  P(H, '0,15.4 10,11.6 14.6,2 13.4,-7 7.6,-14.6 0,-16 -8.6,-13 -13,-5 -13.4,3 -10,11.6', Z.skin);
  F(H, '-10.6,-6! -5.4,-5! -1.6,-11 4.6,-15.8! 0,-16 -8.6,-13', Z.skinB); // má và quai hàm sẫm hơn
  L(H, '9,-3! 8.2,-8 8.6,-12!', 0.5, Z.line);
  F(H, '-4,9! 14.6,9! 14.2,3.4 12,4.6 10.6,1 9.8,-2.4! 8.6,1.4 6,4.6 1,4.4 -3,5.4', Z.hair); // mảng sẫm từ tóc phủ trên mắt và sống mũi
  P(H, '4.8,-13.4! 10,-12.6! 8.4,-16.4 5.6,-16.8!', Z.hair); // chụp cằm
  M(H, ['-3,14! -4,3.4! -6,5! -7.4,-3! -9,0! -12.6,-9! -16,4! -14,18! 14,18! 14.6,9!'], Z.hair, 0.25);
  dot(H(-6, -0.6), 4.2, Z.skin);
  dot(H(-6, -0.6), 1.9, Z.line);
  // băng trán ba mảnh, giữa là hình bầu dục
  P(H, '-9,12.4! 4,12.8! 4,7.4! -9,7!', Z.gold);
  P(H, '10.4,12.6! 15.4,11.4! 15.6,6.4! 10.4,7.4!', Z.gold);
  L(H, '-9,7.5! 4,7.9!', 0.9, Z.goldB);
  L(H, '10.4,7.9! 15.4,6.9!', 0.9, Z.goldB);
  L(H, '-8,9.9! 3,10.2!', 1.3, Z.hair);
  L(H, '11.6,10! 14.6,9.3!', 1.3, Z.hair);
  P(H, '7.4,15.6 10.4,13 10.8,10 10.4,7 7.4,4.6 4.4,7 4,10 4.4,13', Z.gold);
  P(H, '7.4,13.4 9.2,10 7.4,6.8 5.6,10', Z.gem);
  F(H, '7.2,12.6 7.6,10 6.4,8.6 6.2,10.4', '#e9fbfb');
  // khăn quàng ngắn đỏ
  P(T, '-13,52 -12.6,60 -4,63.4 6,62.4 13,58.6 14,52 8.4,48 4.4,43.6! 0,47 -7,48.6', Z.scarf);
  P(T, '9,56 15.6,60 19.4,66! 13.4,64.6! 10,62', Z.scarf);
  F(T, '-13,52 -12.6,60 -7,62.6 -7.4,55 -3,48 -7,48.6', Z.scarfD);
  fold(T, '-6,59.6 2,54.4 12,57.6', 0.8, Z.scarfD);
  fold(T, '-2,52 4,48.6 10,53', 0.7, Z.scarfD);
  F(T, '-5,62.6 5,61.6 12,58 6,60 -4,61', Z.scarfH);
  F(T, '11.6,61.6 15.4,61 18.4,64.8! 14,63.6!', Z.scarfH);
  spArm(R.armF, false);
}

export default {
  user: { id: 'jotaro', name: 'Jotaro', draw: jotaro, rig: { build: 0.8, chest: 0.92, shoulder: 8.6, headScale: 0.96 } },
  stand: { id: 'sp', name: 'Star Platinum', draw: starPlatinum, rig: { build: 0.86, chest: 1, shoulder: 9.4, headScale: 0.96 } },
  items: [], // chưa vẽ lại: thuốc lá
};
