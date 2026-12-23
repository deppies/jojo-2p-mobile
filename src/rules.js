// Luật chung cho mọi nhân vật (máu, chạy nhảy, trúng đòn...). Số riêng từng nhân vật nằm ở src/moves/<tên>.js.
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
  },
  // Điều khiển: giữ joystick bao lâu
  input: {
    holdUp: 160, // giữ joystick lên bấy lâu thì nhảy (ms)
    aimKeep: 600, // thả joystick ra đòn: giữ hướng vừa thả cho đòn đó bấy lâu (ms)
    buffer: 180, // bấm sớm bấy lâu (đang thu tay, đang khựng) vẫn tính (ms)
  },
  // Hồi chiêu đặc biệt (mỗi chiêu hồi riêng)
  special: {
    cooldown: 8000, // chỉ dùng cho chiêu đặc biệt không có số hồi riêng (ms); hiện mọi chiêu đều có số riêng, chỉnh ở ô của chiêu
    rageHp: 0.25, // máu dưới tỉ lệ này: MENACING, chiêu đặc biệt hồi nhanh hơn
    rageCooldown: 0.7, // lúc MENACING, hồi chiêu nhân với số này
  },
  // Trúng đòn
  hit: {
    stagger: 290, // đòn nhẹ trúng: khựng bấy lâu, không ngã, không đi hay làm gì được (ms)
    slide: 0.75, // lúc khựng: mỗi khung hình giữ lại bấy nhiêu đà bị đẩy lùi (gần 1 thì trượt xa hơn)
    lift: 0.55, // đòn mạnh đánh ngang: hất lên bằng bấy nhiêu phần lực văng (lớn hơn thì bay cao hơn)
    air: 0.985, // đang bị đánh bay: mỗi khung hình giữ lại bấy nhiêu đà (nhỏ hơn thì bay ngắn hơn)
    land: 180, // rơi xuống đất còn choáng thêm bấy lâu (ms)
    flyMax: 1500, // bay lâu tới mấy cũng chỉ choáng tới mức này (ms)
    lightMax: 2, // trúng quá bấy nhiêu đòn nhẹ liên tiếp thì đòn sau thành đòn hất văng (chống khoá choáng)
    lightMs: 900, // đòn nhẹ cách nhau dưới bấy lâu thì tính là liên tiếp (ms)
    knockLowHp: 0.45, // càng ít máu càng bay xa: hết máu thì bay xa thêm tỉ lệ này
  },
};
