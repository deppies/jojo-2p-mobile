# Sale

Tách từ CLAUDE.md. Đổi chiêu, số liệu hay ngoại hình thì sửa ở đây và ở design/bo-chieu.md. Ghi chú wiki, ảnh gốc: design/ghi-chu/.

- Sale (Vento Aureo) — Stand Kraft Work (cận chiến): điều khiển động năng, ghim vật/người đứng yên giữa không trung và tích năng lượng.
  Ngoại hình: gầy, tóc cam dựng nhọn hai bên, KHÔNG vẽ vết đạn (người dùng chọn), áo trắng dài không tay cổ chữ V sâu, hai bên eo khoét, vạt trơn không sao, băng tay và quần xanh lá đậm có sao vàng, giày nâu.
  Kraft Work: màu xanh lá như anime (người dùng chọn), giáp chia đốt bằng vạch sẫm, mào sọc trên đầu, gai ở đầu, vai, lưng, mặt nạ xanh xám, miệng nhe răng, mắt đỏ hồng như anime.
  Lối chơi (người dùng chốt 2026-12-23, làm lại từ đầu qua phỏng vấn): kẻ phản đòn, áp sát. Sát thương chính từ vật bắt được rồi trả lại, đấm để giữ khoảng cách. Sợ kẻ cận chiến mạnh và bị dồn nhiều đòn (Stand này không thắng bằng sức mạnh, người dùng chọn dù wiki ghi Power A).
  Gặp nhân vật không có vật bay thì yếu đi, người dùng chấp nhận. Hiệu ứng: lúc ghim, lúc gõ im lìm; lúc thả, lúc trúng mới bùng nổ, nặng và gọn. Code: src/moves/sale.js, Fighter.js và GameScene.js chỉ móc vào.
  Luật ghim: vật bị ghim đứng giữa trời 10 giây rồi rơi. Đối thủ chỉ thấy nó xanh lên, KHÔNG thấy lực đã tích hay hướng sẽ bay. CHỈ Release mới làm vật bay đi (đấm vào không bay).
  Gõ đầy thì trả đúng sát thương gốc, không bao giờ hơn; gõ dở thì yếu hơn theo tỉ lệ; chưa gõ thì rơi. Bay theo hướng tới đối thủ ở cú gõ cuối; đã đấm chỉnh hướng thì giữ hướng đấm.
  Nội tại 1, tự gõ: đứng cách vật dưới 180 thì Kraft Work gõ nhẹ, 1 giây là đầy, đầy vật này mới sang vật kia. Không tự bắn. Sale bị đánh thì vật vẫn giữ lực, quay lại gõ tiếp.
  Nội tại 2, thân chặn đạn (cảnh viên đạn dừng ở hộp sọ): vật bay trúng người Sale thì bớt 30% sát thương và bị ghim ngay đó, Sale vẫn bị đẩy lùi, hất văng. Luôn có tác dụng (người dùng chấp nhận Ringo bị khắc).
  Chiêu thường Kinetic Punch (10, hồi 2,4 giây): đấm thẳng, gọn, gần như không lấy đà, khựng cứng ở điểm chạm (người dùng chọn 2026-12-23, thay bản vặn mình lấy đà). Đấm theo hướng ngắm, không tự nhắm, một cú một tác dụng (atk.spent), tầm khoảng 180.
  Trúng người: hất văng. Trúng vật bay (cả thiên thạch khổng lồ, nếu canh đúng lúc): ghim. Trúng vật đang ghim: tính một cú gõ và đổi hướng bay. Trúng đất, tường, bục (tầm 200): đặt bẫy vô hình 4 giây, tối đa 1 bẫy.
  Bẫy: đối thủ chạm phần nào (một bàn chân, một bàn tay hoặc đầu) thì chỉ đúng phần đó bị ghim cứng 2 giây (LOCKED!), như bàn tay Mista dính vào tay nắm xe tải mà cả người vẫn vùng vẫy: vẫn đánh được, không nhảy, không quay người; bị đánh văng cũng không rời ra. Mỗi bẫy bắt một phần rồi hết.
  Đấm ngang mà có vách thấp bên cạnh thì bẫy nằm trên vách, trừ khi đối thủ đang ở ngay phía đó.
  Ô 1 Kinetic Barrage (30 trong 2 giây, hồi 8 giây; tự thêm): đấm liên hoàn kiểu barrage trong anime. Trúng rồi thì đối thủ không thoát ra được, cú cuối hất văng. Sale đi chậm. Chặn mọi vật bay trong tầm, gõ nhanh vật đang ghim (không làm nó bay). Chỉ đòn mạnh cắt được, đòn nhẹ chỉ mất máu.
  Ô 2 Release (hồi 1 giây; tự thêm phần thả cả map): Kraft Work hiện SAU LƯNG Sale, giơ tay búng một cái, mọi vật đang ghim trên cả map cùng bay. Đang khựng, bị đánh bay hay bị khoá vẫn dùng được (phải chọn sẵn ô này). Không có gì để thả: NOTHING LOCKED, không mất hồi chiêu.
  Ô 3 Tap Shot (50, hồi 15 giây; cảnh gõ rồi bắn trúng bụng Mista): đứng yên gõ nhẹ 3 giây KHÔNG hiệu ứng gì, rồi đạn nổ và bay rất nhanh. Tự nhắm, chốt hướng đúng lúc bắn (ngoại lệ của luật không tự nhắm, người dùng chọn). Bị đánh giữa chừng thì viên đạn vẫn đứng đó giữ lực, Release thả được.
  Ô 4 Rubble Lock (12 mỗi viên, hồi 8 giây; từ cảnh ghim sỏi, phần đấm đất là tự thêm): đấm đất, 5 viên đá bật lên, khựng thành vòm trên đầu Sale. Đá rắn, cản đối thủ và vật bay của họ (thiên thạch khổng lồ thì đập vỡ đá, đi tiếp). Không gõ được; Release hay hết 10 giây thì rơi, không bao giờ trúng Sale. Sale và đạn của Sale đi xuyên qua.
  Đã bỏ: Pebble Throw (bậc thang sỏi), Kinetic Field, nội tại tự bắn, đấm vào vật ghim là bắn. Người dùng không thích các ý: khoá cả người đứng yên, khoá hẹn giờ, tự khoá mình giữa trời.
  Màu khoá: thứ gì bị khoá thì CHÍNH NÓ chuyển xanh lá và có viền xanh ôm sát, không vẽ vòng tròn hay khung quanh. Dính bẫy thì chỉ xanh đúng bàn tay, bàn chân hay đầu bị ghim (tinted trong draw.js).
  Thiên thạch bị thả trả gây sát thương được cho cả Westwood gọi ra nó. Số liệu: khối TUNE đầu src/moves/sale.js.
