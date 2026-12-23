# Ringo Roadagain

Tách từ CLAUDE.md. Đổi chiêu, số liệu hay ngoại hình thì sửa ở đây và ở design/bo-chieu.md. Ghi chú wiki, ảnh gốc: design/ghi-chu/.

- Ringo Roadagain (Steel Ball Run) — Stand Mandom: quay ngược thời gian đúng 6 giây.
  Ngoại hình: tóc bạc vuốt chéo có mái rủ và vài sợi vểnh, ria dài mảnh, râu cằm hình đầu lâu, áo trắng cổ dựng cao mở tới thắt lưng, tay áo bồng, găng xám hở ngón, đồng hồ vàng, đai đạn vàng khóa hồng, bao súng, vạt da nâu sau hông, gấu quần loe có một hàng đinh tán vòng ngang.
  Mandom: đầu bầu dục tím hồng gắn hạt vàng nối hình thoi, tấm ghép đốt ôm vai, nẹp vai nhỏ ghép tấm dưới đầu, chỉ 2 xúc tu ngắn mảnh (một mọc từ đầu, một từ nẹp vai) bám sát người; trong trận CHỈ hiện khi tua thời gian (Six Second Rewind, nội tại Second Chance).
  Lối đánh (người dùng chốt): tay súng (khẩu Colt), dùng súng giữ khoảng cách, dùng tua thời gian để sửa sai lầm. Code riêng ở src/moves/ringo.js.
  Chiêu thường Quick Draw (hồi 2 giây; người dùng chốt 2026-12-22: gần thì rút nhanh, đau, đẩy nhiều; xa thì ít đau, ít đẩy). Ngắm theo joystick; bị đánh trước khi bắn thì mất phát bắn.
  Đối thủ cách dưới TUNE.basic.near lúc thả joystick: bắn từ hông (với tay xuống bao, rút súng ngang hông, bắn ngay, súng giật, tra lại; nearDraw ms). Xa hơn: với tay xuống bao, rút lên, ĐỨNG YÊN ngắm farAim ms rồi bắn.
  Sát thương tính lúc trúng theo quãng đạn đã bay (closeFlight): gần thì closeDamage và đánh văng; xa thì farDamage, chỉ đẩy lùi nhẹ farKnock, không khựng không ngã. Đạn bị ghim hay dội lại: tính như phát xa.
  Máy: bị áp sát mà súng sẵn thì đứng lại bắn từ hông thay vì lùi.
  Nội tại Second Chance (1 lần mỗi trận): chết vì bất cứ gì thì cả trận tự tua về 6 giây trước, tua xong không được miễn đòn (người dùng bỏ 2026-12-22) (như lúc Ringo tua ngay trước khi cả hắn và Gyro cùng chết).
  Chặn ở đầu endMatch (deathRewind). Việc đã dùng (deathRewound) KHÔNG lưu vào snapshot. history giữ 12 giây để vừa tua xong vẫn còn đủ 6 giây mà tua tiếp.
  Khi dùng Six Second Rewind, Ringo làm động tác vặn đồng hồ: tay đeo đồng hồ gập ngang ngực, tay kia véo núm, đồng hồ vàng nhỏ có kim quay.
  Chiêu đặc biệt: Six Second Rewind (vặn đồng hồ 0,4 giây rồi tua CẢ TRẬN về 6 giây trước, gồm máu, vị trí, đạn của cả hai; chỉ chiêu đang cầm của Ringo không bị tua để khỏi tua mãi),
  Self Defense (6 + 12, tự sáng tạo theo yêu cầu người dùng: túm áo, đá vào bụng cho gập người, rút súng nện báng vào gáy, đối thủ bất tỉnh 1 giây; túm qua cả Stand; Ringo bị đánh giữa chừng thì tuột tay),
  Deadeye (32, tự sáng tạo theo yêu cầu người dùng: hai tay ghì súng; đối thủ vào tầm 480 thì bị khóa, ngắm vào đầu 1,2 giây rồi bắn, đã khóa thì chạy ra ngoài tầm vẫn trúng;
  không ai vào tầm trong 1,8 giây thì cất súng, không bắn, hồi chiêu còn 2 giây. Dấu hiệu DUY NHẤT là ống ngắm trên đầu đối thủ to dần, chỉ hiện khi đã khóa, KHÔNG vẽ vạch ngắm (người dùng chọn). Không ngắm bằng joystick; bị đánh lúc đang ngắm thì mất phát bắn).
