// Luật chung cho mọi nhân vật (máu, chạy nhảy, trúng đòn...). Số riêng từng nhân vật nằm ở src/moves/<tên>.js.
// Trang design/chinh-so.html (nút "Luật chung") đọc và ghi thẳng khối này; mã đọc TUNE lúc chạy nên đổi là trận dùng ngay.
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
    stick: 220, // bị nện xuống đất, đập trần đủ mạnh: dính lại bấy lâu, vẫn nằm trong thời gian mất điều khiển (ms)
    stickWall: 500, // đập vào tường hay mép màn hình: dính lại bấy lâu rồi mới rơi, chưa rơi thì chưa điều khiển được (ms)
    edgeSpeed: 18, // vừa bị đánh văng mà tốc độ ngang từ mức này: mép màn hình trái, phải cũng đập vào được như tường, dù không có tường (đặt 99 là tắt)
    crackMs: 2600, // vết nứt mờ dần rồi hết sau bấy lâu (ms)
    koPower: 1.25, // đòn mạnh kết liễu: lực nhân thêm bấy nhiêu, để bay được tới tường
    koStick: 1100, // đòn kết liễu: dính tường bấy lâu rồi mới gục xuống (ms)
    rise: 0.7, // đòn mạnh đánh ngang người đang đứng: độ dốc lúc văng lên (0.7 là chếch 35 độ, 1 là 45 độ; nhỏ thì bay là là mặt đất)
    lift: 0.55, // đòn chưa đủ mạnh, đánh ngang: hất lên bằng bấy nhiêu phần lực văng (lớn hơn thì bay cao hơn)
    air: 0.996, // đang bị đánh bay: sức cản không khí, mỗi khung hình giữ lại bấy nhiêu đà (gần 1 thì vòng cung đều như ngoài đời; nhỏ thì mất đà ngang rồi rơi thẳng đứng)
    land: 180, // rơi xuống đất sớm thì còn choáng thêm bấy lâu, không quá lock (ms)
    stashMax: 80, // hết dừng thời gian: lực văng cộng dồn tối đa bấy nhiêu (chặn văng xuyên tường)
    lightMax: 2, // trúng quá bấy nhiêu đòn nhẹ liên tiếp thì đòn sau thành đòn hất văng (chống khoá choáng)
    lightMs: 900, // đòn nhẹ cách nhau dưới bấy lâu thì tính là liên tiếp (ms)
    knockLowHp: 0.45, // càng ít máu càng bay xa: hết máu thì bay xa thêm tỉ lệ này
  },
  // Mất tay chân (Erase của Okuyasu quẹt trúng): giữ tới hết trận
  limbs: {
    arm: 0.7, // mất một tay: sát thương đòn dùng tay nhân với số này
    hop: 0.5, // mất một chân, nhảy lò cò: tốc độ đi nhân với số này
    crawl: 0.25, // mất hai chân, phải bò: tốc độ đi nhân với số này
    hopMs: 380, // mỗi bước lò cò dài bấy lâu (ms)
    blood: 40, // máu toé ra lúc mất: như trúng đòn mất bấy nhiêu máu (chỉ để nhìn)
  },
  // Chỗ đặt chân: đứng trên đầu người khác, đứng ở mép đất, mép bục
  footing: {
    head: 30, // đứng được trên đầu khi lệch khỏi đầu họ không quá bấy nhiêu px
    hang: 10, // ở mép: thân ra khỏi mép quá bấy nhiêu px thì trượt xuống
    slip: 3, // tốc độ trượt ra khỏi mép, khỏi người khác
    snag: 120, // mắc lơ lửng bấy lâu mà chân không chạm gì thì tự trượt ra (ms)
  },
  // Tạo dáng: đứng yên không bấm gì thì người và Stand cùng tạo dáng (chỉ để nhìn, Stand lúc đó không đánh, không trúng đòn)
  pose: {
    after: 3000, // đứng yên bấy lâu thì tạo dáng (ms)
    win: 600, // thắng trận xong bấy lâu thì tạo dáng (ms)
  },
  // CLASH đấm liên hoàn: hai loạt đấm chạm nhau thì đẩy hai người ra
  clash: {
    gap: 240, // đứng gần nhau hơn bấy nhiêu thì bị đẩy ra tới khoảng này (px; quá 300 là ngoài tầm CLASH)
    push: 9, // tốc độ đẩy ra tối đa của mỗi người
    part: 9, // cú cuối: cả hai bật lùi với tốc độ này (CLASH đấm thường cũng là 9)
  },
  // TEAM BATTLE: đánh trúng đồng đội
  team: {
    aside: 70, // đồng đội phải gần đường đánh hơn đối thủ bấy nhiêu px thì đòn tay mới trúng đồng đội; càng to càng khó đánh nhầm
    careHp: 0.6, // máy Josuke, Giorno đi chữa đồng đội khi họ còn dưới bấy nhiêu phần máu, hay thiếu tay chân (0 tới 1)
    careSafe: 300, // đối thủ phải cách máy hơn bấy nhiêu thì nó mới đi chữa (px)
    careFar: 900, // đồng đội ở xa hơn bấy nhiêu thì thôi (px)
  },
  // Máy mức EASY: phản ứng chậm, hay bỏ lỡ, ngắm lệch
  comEasy: {
    react: 380, // thấy đòn, chiêu nguy hiểm rồi bấy lâu mới phản ứng (ms)
    think: 320, // bao lâu đổi ý đi đứng một lần (ms)
    dodge: 0.4, // nhân tỉ lệ né khi thấy đối thủ ra đòn ở gần (1 là 42% với đòn thường, 60% với chiêu)
    heed: 0.45, // tỉ lệ nhận ra chiêu phải dè chừng: đấm liên hoàn, dừng thời gian... (0 tới 1)
    duck: 0.2, // tỉ lệ kịp cúi né đạn (0 tới 1)
    parry: 0.15, // tỉ lệ nghĩ tới việc đấm vật đang bay tới mình (0 tới 1; chỉ Stand đấm được)
    meteor: 0.2, // tỉ lệ kịp chạy khỏi thiên thạch (0 tới 1)
    alert: 0.55, // tỉ lệ để ý tới cơ chế của map (0 tới 1)
    open: 700, // đối thủ còn hở lâu hơn bấy nhiêu thì mới biết mà lao vào đánh (ms); càng nhỏ càng tinh
    wait: 2, // nhân thời gian chần chừ giữa hai lần ra đòn (lớn thì đánh thưa)
    cast: 0.35, // nhân độ hăng tung chiêu đặc biệt
    aim: 9, // ngắm lệch tối đa bấy nhiêu độ khi đối thủ đứng yên
    aimMove: 9, // đối thủ đang chạy hay nhảy nhanh: ngắm lệch thêm tối đa bấy nhiêu độ
    space: 0, // tỉ lệ biết đứng ngoài tầm đánh thường của đối thủ mà nhử, thay vì cứ lao vào (0 tới 1; Ringo không dùng)
    bait: 1500, // nhử tối đa bấy lâu, đối thủ không mắc thì vào đánh (ms)
    punish: 0, // tỉ lệ thấy đối thủ vừa dùng đánh thường thì lao vào phạt lúc nó đang hồi (0 tới 1; Ringo không dùng)
  },
  // Máy mức NORMAL
  comNormal: {
    react: 210, // thấy đòn, chiêu nguy hiểm rồi bấy lâu mới phản ứng (ms)
    think: 180, // bao lâu đổi ý đi đứng một lần (ms)
    dodge: 1, // nhân tỉ lệ né khi thấy đối thủ ra đòn ở gần (1 là 42% với đòn thường, 60% với chiêu)
    heed: 0.85, // tỉ lệ nhận ra chiêu phải dè chừng: đấm liên hoàn, dừng thời gian... (0 tới 1)
    duck: 0.55, // tỉ lệ kịp cúi né đạn (0 tới 1)
    parry: 0.45, // tỉ lệ nghĩ tới việc đấm vật đang bay tới mình (0 tới 1; chỉ Stand đấm được)
    meteor: 0.5, // tỉ lệ kịp chạy khỏi thiên thạch (0 tới 1)
    alert: 0.8, // tỉ lệ để ý tới cơ chế của map (0 tới 1)
    open: 250, // đối thủ còn hở lâu hơn bấy nhiêu thì mới biết mà lao vào đánh (ms); càng nhỏ càng tinh
    wait: 1, // nhân thời gian chần chừ giữa hai lần ra đòn (lớn thì đánh thưa)
    cast: 1, // nhân độ hăng tung chiêu đặc biệt
    aim: 2, // ngắm lệch tối đa bấy nhiêu độ khi đối thủ đứng yên
    aimMove: 3, // đối thủ đang chạy hay nhảy nhanh: ngắm lệch thêm tối đa bấy nhiêu độ
    space: 0, // tỉ lệ biết đứng ngoài tầm đánh thường của đối thủ mà nhử, thay vì cứ lao vào (0 tới 1; Ringo không dùng)
    bait: 1500, // nhử tối đa bấy lâu, đối thủ không mắc thì vào đánh (ms)
    punish: 0, // tỉ lệ thấy đối thủ vừa dùng đánh thường thì lao vào phạt lúc nó đang hồi (0 tới 1; Ringo không dùng)
  },
  // Máy mức HARD: phản ứng nhanh, ít sai (không thêm máu hay sát thương)
  comHard: {
    react: 130, // thấy đòn, chiêu nguy hiểm rồi bấy lâu mới phản ứng (ms)
    think: 110, // bao lâu đổi ý đi đứng một lần (ms)
    dodge: 1.4, // nhân tỉ lệ né khi thấy đối thủ ra đòn ở gần (1 là 42% với đòn thường, 60% với chiêu)
    heed: 0.97, // tỉ lệ nhận ra chiêu phải dè chừng: đấm liên hoàn, dừng thời gian... (0 tới 1)
    duck: 0.75, // tỉ lệ kịp cúi né đạn (0 tới 1)
    parry: 0.7, // tỉ lệ nghĩ tới việc đấm vật đang bay tới mình (0 tới 1; chỉ Stand đấm được)
    meteor: 0.75, // tỉ lệ kịp chạy khỏi thiên thạch (0 tới 1)
    alert: 0.95, // tỉ lệ để ý tới cơ chế của map (0 tới 1)
    open: 150, // đối thủ còn hở lâu hơn bấy nhiêu thì mới biết mà lao vào đánh (ms); càng nhỏ càng tinh
    wait: 0.6, // nhân thời gian chần chừ giữa hai lần ra đòn (lớn thì đánh thưa)
    cast: 1.7, // nhân độ hăng tung chiêu đặc biệt
    aim: 0, // ngắm lệch tối đa bấy nhiêu độ khi đối thủ đứng yên
    aimMove: 1, // đối thủ đang chạy hay nhảy nhanh: ngắm lệch thêm tối đa bấy nhiêu độ
    space: 0.9, // tỉ lệ biết đứng ngoài tầm đánh thường của đối thủ mà nhử, thay vì cứ lao vào (0 tới 1; Ringo không dùng)
    bait: 1500, // nhử tối đa bấy lâu, đối thủ không mắc thì vào đánh (ms)
    punish: 0.95, // tỉ lệ thấy đối thủ vừa dùng đánh thường thì lao vào phạt lúc nó đang hồi (0 tới 1; Ringo không dùng)
  },
  // Máy mức EXPERT: giỏi nhất, biết né, bắn đón, đánh theo nết từng nhân vật (không thêm máu hay sát thương)
  comExpert: {
    react: 60, // thấy đòn, chiêu nguy hiểm rồi bấy lâu mới phản ứng (ms)
    think: 80, // bao lâu đổi ý đi đứng một lần (ms)
    dodge: 1.4, // nhân tỉ lệ né khi thấy đối thủ ra đòn ở gần (1 là 42% với đòn thường, 60% với chiêu)
    heed: 1, // tỉ lệ nhận ra chiêu phải dè chừng: đấm liên hoàn, dừng thời gian... (0 tới 1)
    duck: 0.9, // tỉ lệ kịp cúi né đạn (0 tới 1)
    parry: 0.9, // tỉ lệ nghĩ tới việc đấm vật đang bay tới mình (0 tới 1; chỉ Stand đấm được)
    meteor: 0.9, // tỉ lệ kịp chạy khỏi thiên thạch (0 tới 1)
    alert: 1, // tỉ lệ để ý tới cơ chế của map (0 tới 1)
    open: 100, // đối thủ còn hở lâu hơn bấy nhiêu thì mới biết mà lao vào đánh (ms); càng nhỏ càng tinh
    wait: 0.4, // nhân thời gian chần chừ giữa hai lần ra đòn (lớn thì đánh thưa)
    cast: 3, // nhân độ hăng tung chiêu đặc biệt
    aim: 0, // ngắm lệch tối đa bấy nhiêu độ khi đối thủ đứng yên
    aimMove: 0.5, // đối thủ đang chạy hay nhảy nhanh: ngắm lệch thêm tối đa bấy nhiêu độ
    space: 0.9, // tỉ lệ biết đứng ngoài tầm đánh thường của đối thủ mà nhử, thay vì cứ lao vào (0 tới 1; Ringo không dùng)
    bait: 1500, // nhử tối đa bấy lâu, đối thủ không mắc thì vào đánh (ms)
    punish: 0.95, // tỉ lệ thấy đối thủ vừa dùng đánh thường thì lao vào phạt lúc nó đang hồi (0 tới 1; Ringo không dùng)
    sharp: 1, // 1: biết nhảy qua đòn tay, chỉ đấm khi chắc trúng, dùng chiêu khôn hơn (src/comsharp.js); 0: đánh như các mức kia
  },
};
