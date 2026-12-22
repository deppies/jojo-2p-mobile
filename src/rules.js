// Luật chung cho mọi nhân vật (máu, chạy nhảy, đỡ đòn, Perfect...). Số riêng từng nhân vật nằm ở src/moves/<tên>.js.
// Trang design/chinh-so.html (thẻ "Luật chung") đọc và ghi thẳng khối này; mã đọc TUNE lúc chạy nên đổi là trận dùng ngay.
export const TUNE = {
  // Máu và va đập
  life: {
    hp: 150, // máu gốc, nhân với HP trong Settings (áp dụng từ trận mới)
    slamSpeed: 9, // bị văng vào tường/đất nhanh hơn mức này thì mất thêm máu
    slamDamage: 5, // máu mất khi đập tường/đất
    fallDamage: 12, // máu mất khi rớt khỏi màn
  },
  // Chạy, nhảy, trèo mép
  move: {
    run: 7, // tốc độ chạy
    sprint: 9.6, // chạy liền một hướng đủ lâu thì tăng tốc tới mức này
    sprintAfter: 400, // chạy liền bấy lâu thì tăng tốc (ms)
    jump: 16.8, // lực nhảy (đủ tới mọi bục)
    climbMs: 420, // tự trèo mép tối đa bấy lâu (ms)
    climbSpeed: 9, // tốc độ trèo lên
    reachCliff: 120, // mép vách đất cao hơn bàn chân tối đa bấy nhiêu thì với tới
    reachPlat: 70, // mép bục cao hơn bàn chân tối đa bấy nhiêu thì với tới
    turnBack: 250, // dừng đi bấy lâu rồi mới quay mặt về đối thủ (ms)
  },
  // Điều khiển: giữ joystick, giữ nút bao lâu
  input: {
    holdUp: 160, // giữ joystick lên bấy lâu thì nhảy (ms)
    holdDown: 150, // giữ xuống bấy lâu thì đỡ; gạt nhanh hơn rồi thả là tụt khỏi bục (ms)
    specialHold: 250, // giữ nút chiêu bấy lâu thì thành chiêu đặc biệt (ms)
    buffer: 180, // bấm sớm bấy lâu (đang thu tay, đang khựng) vẫn tính (ms)
  },
  // Hồi chiêu đặc biệt
  special: {
    cooldown: 8000, // hồi chiêu đặc biệt, tính từ lúc tung chiêu (ms)
    hitRefund: 1000, // mỗi chiêu thường trúng người: hồi sớm bấy lâu (ms)
    blockRefund: 350, // chiêu thường trúng thế đỡ: hồi sớm bấy lâu (ms)
    rageHp: 0.25, // máu dưới tỉ lệ này: MENACING, chiêu đặc biệt hồi nhanh hơn
    rageCooldown: 0.7, // lúc MENACING, hồi chiêu nhân với số này
  },
  // Trúng đòn
  hit: {
    stagger: 290, // đòn nhẹ trúng: khựng bấy lâu, không ngã (ms)
    lightMax: 2, // trúng quá bấy nhiêu đòn nhẹ liên tiếp thì đòn sau thành đòn hất văng (chống khoá choáng)
    lightMs: 900, // đòn nhẹ cách nhau dưới bấy lâu thì tính là liên tiếp (ms)
    knockLowHp: 0.45, // càng ít máu càng bay xa: hết máu thì bay xa thêm tỉ lệ này
    iframe: 300, // bị đánh văng: miễn mọi đòn tới lúc hết choáng + bấy lâu (ms)
  },
  // Đỡ đòn và thanh Guard
  guard: {
    maxStand: 120, // thanh guard của Stand cận chiến
    maxSelf: 100, // thanh guard của người tự đỡ
    regenStand: 20, // Stand cận chiến hồi bấy nhiêu điểm mỗi giây
    regenSelf: 30, // người tự đỡ hồi bấy nhiêu điểm mỗi giây
    rest: 1000, // thôi đỡ và không bị đánh bấy lâu thì guard mới hồi (ms)
    costBasic: 1.5, // chiêu thường bị đỡ: trừ guard = sát thương gốc × số này
    costSpecial: 2, // chiêu đặc biệt bị đỡ: trừ guard = sát thương gốc × số này
    basicTaken: 0.3, // đang đỡ: chiêu thường còn tỉ lệ sát thương này
    specialTaken: 0.4, // đang đỡ: chiêu đặc biệt còn tỉ lệ sát thương này
    basicPush: 0.3, // đỡ chiêu thường: bị đẩy lùi tỉ lệ lực này
    specialPush: 0.6, // đỡ chiêu đặc biệt: bị đẩy lùi tỉ lệ lực này
    lag: 90, // thả đỡ phải chờ bấy lâu mới đánh được (ms)
    breakStunSelf: 800, // GUARD BREAK: người tự đỡ choáng bấy lâu (ms)
    breakStunStand: 600, // GUARD BREAK: người dùng Stand cận chiến choáng bấy lâu (ms)
    breakNoGuardStand: 1000, // GUARD BREAK: Stand cận chiến không đỡ được trong bấy lâu (ms)
  },
  // Perfect Guard và COUNTER!
  perfect: {
    window: 180, // thế đỡ vừa bật lên trong bấy lâu trước khi trúng đòn là Perfect (ms)
    stagger: 500, // kẻ đánh cận chiến bị khựng bấy lâu (ms)
    counterMs: 1200, // sau Perfect: đòn kế tiếp mạnh hơn trong bấy lâu (ms)
    counterMul: 1.5, // đòn COUNTER! nhân sát thương với số này
  },
};
