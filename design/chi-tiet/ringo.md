# Ringo Roadagain

Tách từ CLAUDE.md. Đổi chiêu, số liệu hay ngoại hình thì sửa ở đây và ở design/bo-chieu.md. Ghi chú wiki, ảnh gốc: design/ghi-chu/.

- Ringo Roadagain (Steel Ball Run) — Stand Mandom: quay ngược thời gian đúng 6 giây.
  Ngoại hình: tóc bạc vuốt chéo có mái rủ và vài sợi vểnh, ria dài mảnh, râu cằm hình đầu lâu, áo trắng cổ dựng cao mở tới thắt lưng, tay áo bồng, găng xám hở ngón, đồng hồ vàng, đai đạn vàng khóa hồng, bao súng, vạt da nâu sau hông, gấu quần loe có một hàng đinh tán vòng ngang.
  Mandom: đầu bầu dục tím hồng gắn hạt vàng nối hình thoi, tấm ghép đốt ôm vai, nẹp vai nhỏ ghép tấm dưới đầu, chỉ 2 xúc tu ngắn mảnh (một mọc từ đầu, một từ nẹp vai) bám sát người; trong trận CHỈ hiện khi tua thời gian (Six Second Rewind, nội tại Second Chance).
  Lối đánh (người dùng chốt): tay súng (khẩu Colt), dùng súng giữ khoảng cách, dùng tua thời gian để sửa sai lầm. Code riêng ở src/moves/ringo.js.
  Chiêu thường Quick Draw (10, hồi 2 giây): với tay xuống bao súng, rút lên, ĐỨNG YÊN ngắm 0,5 giây rồi bắn, súng giật rồi tra lại; bị đánh trước khi bắn thì mất phát bắn. Ngắm theo joystick.
  Trúng thì CHỈ mất máu: không khựng, không ngã, không văng (noKnock; người dùng chọn).
  Nội tại Second Chance (1 lần mỗi trận): chết vì bất cứ gì thì cả trận tự tua về 6 giây trước, rồi miễn đòn 1 giây (như lúc Ringo tua ngay trước khi cả hắn và Gyro cùng chết).
  Chặn ở đầu endMatch (deathRewind). Việc đã dùng (deathRewound) KHÔNG lưu vào snapshot. history giữ 12 giây để vừa tua xong vẫn còn đủ 6 giây mà tua tiếp.
  Khi dùng Six Second Rewind, Ringo làm động tác vặn đồng hồ: tay đeo đồng hồ gập ngang ngực, tay kia véo núm, đồng hồ vàng nhỏ có kim quay.
  Chiêu đặc biệt: Six Second Rewind (vặn đồng hồ 0,4 giây rồi tua CẢ TRẬN về 6 giây trước, gồm máu, vị trí, đạn của cả hai; chỉ chiêu đang cầm của Ringo không bị tua để khỏi tua mãi),
  Self Defense (6 + 12, tự sáng tạo theo yêu cầu người dùng: túm áo, đá vào bụng cho gập người, rút súng nện báng vào gáy, đối thủ bất tỉnh 1 giây; túm qua cả thế đỡ; Ringo bị đánh giữa chừng thì tuột tay),
  Deadeye (32, tự sáng tạo theo yêu cầu người dùng: hai tay ghì súng; đối thủ vào tầm 480 thì bị khóa, ngắm vào đầu 1,2 giây rồi bắn, đã khóa thì chạy ra ngoài tầm vẫn trúng;
  không ai vào tầm trong 1,8 giây thì cất súng, không bắn, hồi chiêu còn 2 giây. Dấu hiệu DUY NHẤT là ống ngắm trên đầu đối thủ to dần, chỉ hiện khi đã khóa, KHÔNG vẽ vạch ngắm (người dùng chọn). Không ngắm bằng joystick; bị đánh lúc đang ngắm thì mất phát bắn).
