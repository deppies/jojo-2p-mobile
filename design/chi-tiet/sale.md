# Sale

Tách từ CLAUDE.md. Đổi chiêu, số liệu hay ngoại hình thì sửa ở đây và ở design/bo-chieu.md. Ghi chú wiki, ảnh gốc: design/ghi-chu/.

- Sale (Vento Aureo) — Stand Kraft Work (cận chiến): điều khiển động năng, ghim vật/người đứng yên giữa không trung và tích năng lượng.
  Ngoại hình: gầy, tóc cam dựng nhọn hai bên, KHÔNG vẽ vết đạn (người dùng chọn), áo trắng dài không tay cổ chữ V sâu, hai bên eo khoét, vạt trơn không sao, băng tay và quần xanh lá đậm có sao vàng, giày nâu.
  Kraft Work: màu xanh lá như anime (người dùng chọn), giáp chia đốt bằng vạch sẫm, mào sọc trên đầu, gai ở đầu, vai, lưng, mặt nạ xanh xám, miệng nhe răng, mắt đỏ hồng như anime.
  Lối chơi: ghim vật bay giữa trời rồi gõ cho nó bay vào đối thủ. Code riêng ở src/moves/sale.js, Fighter.js và GameScene.js chỉ móc vào.
  Nội tại (Sale gõ nhẹ nhiều lần vào viên đạn bị ghim để nạp lực): đứng cách vật đang bị ghim dưới 180 thì Kraft Work tự bay tới gõ chậm 4 cú trong 1 giây rồi bắn nó vào đối thủ
  (+14 sát thương, tối đa 40); bỏ dở thì lần sau gõ tiếp. Không gõ sỏi Pebble Throw.
  Chiêu thường Kinetic Punch (hồi 2,4 giây; người dùng đổi từ Kinetic Touch 2026-12-23): Kraft Work vặn mình ngả ra sau lấy đà 0,17 giây (quầng xanh co vào nắm đấm), bung đấm cả thân lao theo, có vệt đấm và sóng xung kích (posePunch, drawPunchTrail, GameScene.shock), rồi thu về; đấm theo hướng ngắm; không đẩy joystick thì đấm thẳng về phía mặt.
  KHÔNG tự với tới vật bay, KHÔNG tự đặt bẫy dưới chân. Cú đấm chạm gì trước thì tính cái đó, một cú một tác dụng (atk.spent).
  Trúng người hay Stand của họ: 10 sát thương, đánh bay theo hướng đấm (đòn mạnh: ngang thì bay xa, chếch lên thì bay cao), không làm gì được cho tới khi rơi xuống. Tầm khoảng 180.
  Trúng đạn/thiên thạch thì ghim nó 10 giây (LOCK!); trúng vật đang bị ghim thì bắn đi ngay (mỗi cú một viên). Xét cả cánh tay và cả đoạn vật vừa bay, nên đạn nhanh không lọt qua.
  Đấm vào mặt đất, tường hay bục (tầm 200) thì đặt bẫy ở đó 4 giây, tối đa 1 bẫy (TUNE.trap.max; đặt mới thì bẫy cũ mất), KHÔNG có dấu hiệu gì. Đối thủ chạm phần nào vào bẫy (một bàn chân, một bàn tay hoặc đầu) thì chỉ đúng phần đó bị ghim cứng tại điểm chạm 2 giây (LOCKED!), không khóa cả chân, cả tay hay cả người;
  cẳng chân (cẳng tay) đó kẹt cứng; đẩy joystick thì cả người còn lại vẫn cố đi, giằng và lắc lắc quanh chỗ kẹt, chân kia vẫn bước; không nhảy, không quay người được; vẫn đánh được; bị đánh văng cũng không rời ra; như bàn tay Mista dính vào tay nắm xe tải mà cả người vẫn vùng vẫy. Mỗi bẫy chỉ bắt một phần rồi hết; đang dính một chỗ thì không dính thêm chỗ khác. Đấm ngang mà có vách thấp bên cạnh thì bẫy nằm trên vách, trừ khi đối thủ đang ở ngay phía đó.
  Chiêu đặc biệt:
  Pebble Throw (vung tay ném thấp 4 viên sỏi dẹt, khựng giữa trời 20 giây, xếp thành hàng thẳng chéo lên làm bậc thang; như cảnh ghim sỏi để leo lại lên xe.
  Sale bước lên được, nhảy từ dưới thì xuyên qua; đối thủ va vào như vật rắn; chạm vào không mất máu; không gõ bắn đi được),
  Tap Shot (Kraft Work đưa viên đạn lên ghim trước mặt, gõ 4 cú thấy rõ, mỗi cú toé vàng như anime, rồi bắn, 18; như cảnh bắn trúng bụng Mista;
  Sale bị đánh lúc đang gõ thì đạn VẪN bị ghim giữa trời, đứng gần thì nội tại gõ tiếp),
  Kinetic Field (tự sáng tạo, dựa trên việc Kraft Work ghim nhiều viên đạn lơ lửng quanh Sale: bắt chéo tay rồi bung ra, 1 giây các vòng sóng xanh lan to dần quanh Sale, bán kính 240; đạn/thiên thạch của đối thủ chạm sóng thì bị ghim 10 giây, thành của Sale).
  Hiệu ứng khóa của Sale: thứ gì bị khóa thì CHÍNH NÓ chuyển màu xanh lá và có viền xanh ôm sát hình, không vẽ vòng tròn hay khung quanh. Dính bẫy thì chỉ xanh đúng bàn tay, bàn chân hay đầu bị ghim;
  đạn, sỏi, thiên thạch bị ghim cũng xanh cả vật (tinted trong draw.js).
  Mọi vật bị ghim hết thời gian thì mất hết động năng, rơi xuống (rơi trúng người: sát thương nhỏ).
  Thiên thạch đã nạp lực gây sát thương được cho cả Westwood gọi ra nó (ngoại lệ của miễn nhiễm). Số liệu: khối TUNE đầu src/moves/sale.js (TUNE.pin là vật bị ghim).
