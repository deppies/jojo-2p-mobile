# Jotaro Kujo (Phần 3)

Người dùng duyệt bộ chiêu 2026-12-24. Đã viết mã: src/moves/jotaro.js (chiêu), src/flurry.js (đấm liên hoàn), src/timestop.js (dừng thời gian). Đã test bằng script 2026-12-24. Tư liệu wiki: design/ghi-chu/jotaro.md.

Người dùng đã chốt (2026-12-24):
- Lối chơi: áp sát rồi dồn đòn liên tục.
- Điểm yếu: sợ kẻ đánh xa, giữ khoảng cách.
- Star Platinum chỉ hiện khi ra đòn rồi biến mất.
- Chiêu thường: một cú đấm "ORA!" nặng, có lấy đà rõ, trúng thì Đánh bay.
- Chiêu đặc biệt: Ora Ora (đấm liên hoàn), Star Finger, dừng thời gian (có hồi chiêu, không phải chiêu tối thượng), hít mạnh.
- Hít mạnh (cảnh hút sạch Justice; phần kéo người là tự thêm): hít khoảng 1 giây, kéo đối thủ phía trước lại gần; tầm vừa phải, đứng xa hẳn thì không hút tới.
- Dừng thời gian: 5 giây như truyện; Jotaro đi lại và ra đòn tự do, đối thủ đứng yên. Mã: src/timestop.js.
- Ora Ora: đau hơn hẳn Kinetic Barrage của Sale (30), hồi cũng khoảng 8 giây.
- Star Finger: đâm rất đau, chảy máu, lấy đà lâu, hụt thì hở.
- Star Finger dài theo anime: tầm trung, xa hơn hẳn cú đấm.
- Hít mạnh chỉ kéo đối thủ, không kéo vật bay.
- Dừng thời gian, chi tiết: dùng được mọi chiêu theo hồi chiêu bình thường. Đòn trúng thì dồn lại: đối thủ đứng yên, hết giờ mọi đòn nổ cùng lúc, cộng hết sát thương rồi Đánh bay, không có mức trần. Hồi khoảng 45 giây. KHÔNG gì cắt được: Jotaro bị đánh bay lúc lấy đà thì thời gian vẫn dừng. Đầu trận dùng được ngay.
- Hai Jotaro (DIO sau này theo cùng luật): đang bị dừng vẫn bấm được chiêu dừng thời gian của mình để cử động. Người dừng trước hết 5 giây thì tới lượt họ đứng yên, người dừng sau vẫn cử động tới hết giờ của mình.
- Hai người cùng dừng, ví dụ: giây 0 A dừng; giây 2 B dừng, cả hai cùng cử động; giây 5 A hết giờ, đứng yên; giây 7 B hết giờ, thời gian chạy lại.
- Ringo tua ngay sau đó: giữ luật tua cả trận, trả lại cả máu lẫn lượt dừng thời gian của Jotaro.
- Hình lúc dừng thời gian: theo video mẫu, xem design/ghi-chu/dung-thoi-gian.md; bắt buộc có vệt khí đông cứng quanh cảnh.
- Hít mạnh: đi hay chạy ngược lại thì bị kéo chậm hơn, có thể thoát. Hít xong đối thủ rảnh ngay, không Khựng. Đang bị hút thì chỉ đi, nhảy, đổi chiêu, không ra đòn; hút xong cả hai ra đòn được cùng lúc (người dùng yêu cầu 2026-12-26; hushUntil).
- Tên và số tạm (người dùng chơi thử rồi chỉnh):
  | Ô | Tên | Sát thương | Hồi | Lấy đà |
  |---|---|---|---|---|
  | thường | ORA! | 15 | 2,5 giây | 0,2 giây |
  | 1 | Ora Ora Rush | 45 trong 2 giây | 8 giây | 0,2 giây |
  | 2 | Star Finger | 35 | 8 giây | 0,5 giây |
  | 3 | Inhale | 0 | 8 giây | 0,25 giây |
  | 4 | Star Platinum: The World | – | 45 giây | 0,5 giây |
- Người sau bấm dừng thời gian: đòn đang dồn lên họ nổ ngay lúc đó (đủ giết thì thua luôn). Lúc cả hai cùng cử động thì đòn trúng ai nổ luôn trên người đó. Ai đang đứng yên thì đòn trúng họ lại dồn tới hết giờ.
- Sóng đảo màu lúc bắt đầu: khoảng 1 giây, chưa tính vào 5 giây, cả hai đứng yên.
- KHÔNG có aura vàng riêng của chiêu quanh Jotaro, chỉ giữ màu thật. Aura Stand bình thường thì vẫn hiện như ngoài lúc dừng (người dùng yêu cầu 2026-12-25): người còn cử động aura vẫn cháy, người bị dừng aura đứng yên và ngả lạnh theo họ (timestop.js). KHÔNG hiện đồng hồ hay dấu hiệu sắp hết giờ, người chơi tự canh.

Claude đặt, người dùng đã duyệt 2026-12-24:
- Lúc dừng: hồi chiêu của Jotaro vẫn chạy, của đối thủ thì đứng. Vật bay, bẫy, cơ chế map đứng yên, chạm vào không sao; thời gian chạy lại mới có tác dụng. 6 giây tua của Ringo không tính quãng dừng.
- Ora Ora Rush: đi chậm, đối thủ choáng tại chỗ, cú cuối Đánh bay, đòn nhẹ không cắt được (như Sale). (Lúc đầu không chặn vật bay để giữ điểm yếu; đổi 2026-12-26, xem dòng dưới.)
- Star Finger: đâm một mục tiêu; trúng người vẫn vươn hết chiều dài, xuyên qua bục mỏng (người dùng yêu cầu 2026-12-26; TUNE.finger.pierce, bề dày bục là thick trong plats), đất, vách, đồ dày thì chặn; tầm 450 (lúc đầu 350, sửa trên trang chỉnh số 2026-12-24); hụt thì hở khoảng 0,6 giây.
- Inhale: tầm khoảng 400; Jotaro đứng yên lúc hít. Kéo đối thủ tới sát (TUNE.inhale.stop) thì tự dừng, không hít hết giờ (người dùng yêu cầu 2026-12-24). Đổi hướng được lúc đang hít, Jotaro được giảm 30% sát thương lúc hít (người dùng yêu cầu 2026-12-24; TUNE.inhale.turn, cut). Đòn nhẹ không cắt được, chỉ đòn mạnh cắt (người dùng chốt 2026-12-24).
- Đầu Star Platinum to bằng đầu Jotaro (người dùng yêu cầu 2026-12-24; headScale 0.93).

Thêm lúc viết mã, người dùng chưa xem:
- Ora Ora Rush xoay hướng được lúc đang đấm, giống Kinetic Barrage (TUNE.rush.turn).
- ORA! (đấm thường) và Ora Ora Rush đánh bật vật bay ở phía đang đấm, chúng bay đi hướng ngẫu nhiên nhưng luôn về phía đang đấm, giữ nguyên hiệu ứng bay lúc mới bắn ra, chỉ là hình, không gây sát thương (người dùng yêu cầu 2026-12-26). Áp dụng cho cả DIO và Josuke; Sale giữ nguyên là ghim lại. Vật có hại đang treo lúc dừng thời gian cũng đấm bay được, ai còn cử động thì đấm được. Mã: src/deflect.js.
- Star Finger đâm trúng thì chỉ bận thêm 0,24 giây, không bị hở 0,6 giây như lúc hụt.
- Đang bị dừng mà bấm dừng thời gian của mình thì không có động tác lấy đà (người đang đứng yên), sóng đảo màu chạy ngay.
- Đòn dồn nổ ra: lực văng là TỔNG lực của mọi đòn đã trúng, tối đa 80 (hit.stashMax trong src/rules.js), không có mức tối thiểu (người dùng chốt 2026-12-26); bay theo hướng chung của các lực. DIO cũng vậy.
- Inhale: lực kéo là TUNE.inhale.pull; chạy ngược lại thì nhích ra được, chạy tăng tốc hay nhảy ra xa thì thoát.
- Inhale hút xong (tới sát hay hết giờ) mà đối thủ còn trong luồng gió: họ choáng 0,5 giây (người dùng yêu cầu 2026-12-27; TUNE.inhale.daze). Claude tự chọn: Jotaro bị cắt ngang thì không có choáng, chiêu không gì cắt được thì không bị choáng, chữ STUNNED!.
- Dáng đi: sải bước dài, chậm, lưng thẳng, tay vung rất ít.

Super Fly: ORA! dội như cú đấm thường, Ora Ora Rush dội như Kinetic Barrage, Star Finger dội bằng bàn tay thép vươn hai ngón (kiểu finger trong ARM). Inhale và dừng thời gian không phải cú đánh nên không dội.

Máy đấu máy trên CLASSIC 2026-12-24, sau khi nâng máy (thắng – thua – hoà, mỗi cặp 40 trận): Jotaro – Sale 30 – 10, Jotaro – Ringo 23 – 16 – 1 (sau khi tăng sức Ringo), Jotaro – Westwood khoảng 40 – 60 (đo hai lần).
Các cặp khác: Sale – Ringo và Westwood – Ringo xem chi-tiet/ringo.md, Sale – Westwood 24 – 16. Trước khi nâng máy (50 trận): Jotaro thắng Sale 43 – 7, Ringo 36 – 11 – 3, Westwood 33 – 17.
Chưa chỉnh số của Jotaro, chờ người dùng quyết.

## Judge (người dùng yêu cầu trên Trello 2026-12-26)
Giữ nút ở ô 1. Người dùng nêu: Star Platinum lao tới một đoạn rồi tóm cổ, trúng thì một tay giữ, một tay đấm liên hoàn, Jotaro nói "the one to judge... is my Stand" rồi đấm mạnh; không phá được nhưng hơi chậm.
Lấy từ trận với Kakyoin (chương 119): Star Platinum bóp cổ Hierophant Green, đấm liên tục rồi kết bằng cú móc mạnh.
Claude tự chọn: tên Judge, giữ nút 0,26 giây, lấy đà 0,55 giây, tầm 330, 55 sát thương (2 + 14 cú 2 + 25), hồi 14 giây chung ô 1, hụt thì hở 0,7 giây. "Không phá được" = từ lúc lấy đà tới cú đấm cuối vẫn mất máu nhưng không bị cắt, không bị túm; hết máu thì vẫn thua. Loạt đấm không kết liễu, để dành cho cú cuối. Đối thủ đang bị nhốt trong tường, bị ghim cứng hay đang là sói thì không tóm mà ăn luôn cú đấm mạnh. Map xoay (Cape Canaveral) thì buông ra.
- Tiếng Star Platinum hiện ra ở Judge KHÔNG kêu hai lần: máy test từng báo vậy là đo nhầm (người dùng nghe và chốt 2026-12-27), đừng sửa, đừng ghi lại thành lỗi.
Máy: chờ đối thủ hở (`openFor`) rồi mới chộp, hợp tính lạnh, đợi sơ hở; lâu lâu liều chộp người đang đứng ngoài tầm đấm. Người khác thấy Star Platinum lấy đà thì chạy khỏi tầm.
Super Fly: cú lao tới dội như cú đấm; lúc đang giữ cổ thì không dội.

## Máy: tính cách (2026-12-26)
Lạnh, đọc đối thủ: ít đổi ý, chờ họ đánh hụt là phạt, áp sát dồn đòn, để dành dừng thời gian.
Số: `temper` trong khối `ai` (EASY, NORMAL, HARD), `habits` (EXPERT) ở src/moves/jotaro.js.

## Máy: Star Finger (sửa 2026-12-27)
Mọi mức khó chỉ đâm khi đối thủ còn hở hơn 0,3 giây hay đang bị đánh văng. Trước đó NORMAL đâm cả người đang rảnh: ngoài lúc dừng thời gian chỉ trúng 5 trong 35 lần, 10 lần bị cắt ngang; giờ 7 trong 21, không bị cắt.
