# Ringo Roadagain

Tách từ CLAUDE.md. Đổi chiêu, số liệu hay ngoại hình thì sửa ở đây và ở design/bo-chieu.md. Ghi chú wiki, ảnh gốc: design/ghi-chu/.

- Ringo Roadagain (Steel Ball Run) — Stand Mandom: quay ngược thời gian đúng 6 giây.
  Ngoại hình: tóc bạc vuốt chéo có mái rủ và vài sợi vểnh, ria dài mảnh, râu cằm hình đầu lâu, áo trắng cổ dựng cao mở tới thắt lưng, tay áo bồng, găng xám hở ngón, đồng hồ vàng, đai đạn vàng khóa hồng, bao súng, vạt da nâu sau hông, gấu quần loe có một hàng đinh tán vòng ngang.
  Mandom: đầu bầu dục tím hồng gắn hạt vàng nối hình thoi, tấm ghép đốt ôm vai, nẹp vai nhỏ ghép tấm dưới đầu, chỉ 2 xúc tu ngắn mảnh (một mọc từ đầu, một từ nẹp vai) bám sát người; trong trận CHỈ hiện khi tua thời gian (Six Second Rewind).
  Làm lại cả bộ chiêu 2026-12-23 (người dùng chốt từng điểm qua buổi hỏi đáp). Đã bỏ: Second Chance, Self Defense, Deadeye tự khoá, Quick Draw phân biệt gần xa. Bản cũ ở commit d202546.
  Lối đánh: kẻ thao túng thời gian, dám liều vì sai thì tua lại; súng là nguồn sát thương chính (nghiêng về, chưa chốt hẳn); bị áp sát là điểm yếu. Hiệu ứng gọn và nặng: ít màu, dồn vào khựng, khói bụi, lực văng.
  Súng theo khẩu Colt thật: ổ 6 viên chung cho mọi chiêu súng, bắn đơn phải kéo búa sau mỗi phát. Hết đạn thì tự nạp cả ổ 4 giây (dựng nòng đẩy 6 vỏ ra, chúc nòng nhét 6 viên), vẫn đi chậm được, bị đánh vẫn nạp tiếp.
  Bấm chiêu súng lúc hết đạn: CLICK!, không mất hồi chiêu (game chưa có âm thanh, làm tiếng "cạch" khi làm phần âm thanh). Số đạn hiện bằng ổ quay 6 lỗ cạnh ô chiêu (drawCylinder).
  Chỉ đòn mạnh cắt được lúc rút súng hay đang ngắm.
  Quick Draw (thường, 16, hồi 2 giây): bắn một tay như trong truyện, đi chậm lại khi bắn, làm khựng. Súng giật mạnh, đẩy Ringo lùi (người dùng chốt 2026-12-24).
  Fan the Hammer (7 mỗi viên, hồi 8 giây; từ cách bắn "fanning" của Colt thật): bắn hết ổ, viên nào cũng hất văng. Đang đẩy joystick về hướng nào thì bắn đúng hướng đó, không đẩy thì nòng nảy nhẹ; người bị đẩy lùi ít (người dùng chê bản cũ giật quá mạnh, 2026-12-24).
  True Man's World (30, hồi 8 giây; từ trận Gaucho: bị sượt vai rồi bắn trúng ngực): đứng chờ 1,5 giây, tay lơ lửng bên bao súng run nhẹ; bị đối thủ gây sát thương kiểu gì cũng kích hoạt (kể cả đạn và bị túm), mất đủ máu nhưng đứng vững, bắn trả tự nhắm. Bẫy map thì không.
  Deadeye (16 tới 45, hồi 10 giây; tự sáng tạo): đứng yên ngắm bằng joystick, bấm lần nữa để bắn, đủ 1,5 giây mới đau hết mức, quá 4 giây tự bắn, trượt thì hở 1 giây. KHÔNG có dấu hiệu nào cho đối thủ, họ tự thấy ngắm lâu là biết.
  Six Second Rewind (hồi 6 giây tính từ lúc tua xong, MENACING không rút): luôn đúng 6 giây, tua cả trận kể cả đạn trong ổ, bị đánh vẫn tua, chỉ chết mới cản được. Hết máu là thua.
  Tua bao nhiêu lần cũng được, nhưng không lùi quá mốc vừa tua về (người dùng chốt 2026-12-24): tua xong thì GameScene.playRewind bỏ hết lịch sử trước mốc đó. Cứ hồi xong là tua thì trận gần như không tiến lên.
  Cảnh tua: màn ngả đỏ, mặt đồng hồ vàng thật to, mỗi giây lùi lại kim giật ngược một nấc, cuối cùng dừng cứng và cả trận khựng.
  Khi vặn đồng hồ: tay đeo đồng hồ gập ngang ngực, tay kia véo núm.
