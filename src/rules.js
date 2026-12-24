// Luật chung cho mọi nhân vật (máu, chạy nhảy, trúng đòn...). Số riêng từng nhân vật nằm ở src/moves/<tên>.js.
// Trang design/chinh-so.html (thẻ "Luật chung") đọc và ghi thẳng khối này; mã đọc TUNE lúc chạy nên đổi là trận dùng ngay.
export const TUNE = {
  // Máu và va đập
  life: {
    hp: 200, // máu gốc, nhân với HP trong Settings (áp dụng từ trận mới)
    slamSpeed: 13, // bị đánh bay vào tường, đất nhanh hơn mức này thì tường nứt, mất thêm máu
    slamDamage: 5, // máu mất khi đập tường/đất
    fallDamage: 12, // máu mất khi rớt khỏi màn
  },
  // Chạy, nhảy, trèo mép
  move: {
    run: 7, // tốc độ chạy
    sprint: 9.6, // chạy liền một hướng đủ lâu thì tăng tốc tới mức này
    sprintGround: 0.79, // chạy tăng tốc trên mặt đất chỉ đạt bấy nhiêu phần sprint (trên không thì đủ)
    sprintAfter: 400, // chạy liền bấy lâu thì tăng tốc (ms)
    jump: 25, // lực nhảy (đủ tới mọi bục)
    climbMs: 420, // tự trèo mép tối đa bấy lâu (ms)
    climbSpeed: 9, // tốc độ trèo lên
    gravity: 0.8, // trọng lực, tác động mọi lúc lên mọi người: tốc độ rơi tăng thêm bấy nhiêu mỗi khung hình (đổi số này thì nhảy cao thấp theo, chỉnh jump cho vừa)
    duckLow: 70, // cúi: hạ người xuống bấy nhiêu, vùng trúng đòn hạ theo
    duckLean: 1.15, // cúi: ngả người tới trước bấy nhiêu (radian; 0 là thẳng lưng, 1.57 là nằm ngang), ngả nhiều thì đầu càng thấp
    duckWalk: 0.4, // đang cúi: đi bằng bấy nhiêu phần tốc độ chạy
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
    strong: 15, // lực (knock) của chiêu từ mức này là đòn mạnh: bay đúng hướng lực, đập tường thì nứt
    power: 1.1, // đòn mạnh: tốc độ lúc văng đi = lực x số này (lớn hơn thì vòng cung cao và xa hơn)
    lock: 500, // bị đánh bay: mất điều khiển tối đa bấy lâu (ms)
    stick: 220, // đập tường đủ mạnh: dính lại bấy lâu, vẫn nằm trong thời gian mất điều khiển (ms)
    crackMs: 2600, // vết nứt mờ dần rồi hết sau bấy lâu (ms)
    koPower: 1.25, // đòn mạnh kết liễu: lực nhân thêm bấy nhiêu, để bay được tới tường
    koStick: 1100, // đòn kết liễu: dính tường bấy lâu rồi mới gục xuống (ms)
    rise: 0.7, // đòn mạnh đánh ngang người đang đứng: độ dốc lúc văng lên (0.7 là chếch 35 độ, 1 là 45 độ; nhỏ thì bay là là mặt đất)
    lift: 0.55, // đòn chưa đủ mạnh, đánh ngang: hất lên bằng bấy nhiêu phần lực văng (lớn hơn thì bay cao hơn)
    air: 0.996, // đang bị đánh bay: sức cản không khí, mỗi khung hình giữ lại bấy nhiêu đà (gần 1 thì vòng cung đều như ngoài đời; nhỏ thì mất đà ngang rồi rơi thẳng đứng)
    land: 180, // rơi xuống đất sớm thì còn choáng thêm bấy lâu, không quá lock (ms)
    lightMax: 2, // trúng quá bấy nhiêu đòn nhẹ liên tiếp thì đòn sau thành đòn hất văng (chống khoá choáng)
    lightMs: 900, // đòn nhẹ cách nhau dưới bấy lâu thì tính là liên tiếp (ms)
    knockLowHp: 0.45, // càng ít máu càng bay xa: hết máu thì bay xa thêm tỉ lệ này
  },
};
