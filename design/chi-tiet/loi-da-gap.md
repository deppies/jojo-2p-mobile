# Lỗi đã gặp, đừng lặp lại

Người dùng yêu cầu 2026-12-28. Đọc trước khi vẽ hình, làm chiêu, làm hiệu ứng. Gặp lỗi nào (người dùng báo hay tự thấy) thì ghi ngay vào đây trong lần sửa đó:
lỗi trông thế nào, vì sao, cách tránh. Lỗi đã có trong sổ mà gặp lại thì thêm "(gặp lại, ngày)" và viết cách tránh rõ hơn. Trước khi báo xong, soát việc vừa làm theo mục "Soát nhanh".

## Soát nhanh trước khi báo xong
- [ ] Đồ vật, hiệu ứng mới có che mặt, bàn tay, cánh tay, thân người không? Chụp gần, đủ các dáng (đứng, đi, đánh, tạo dáng), cả hai hướng mặt, đủ nhân vật.
- [ ] Xem ở cỡ thật trong trận: thu nhỏ rồi còn nhận ra là vật gì không?
- [ ] Xem hình trong GAME, không chỉ ở trang phác thảo: hai nơi vẽ bằng hai cách khác nhau.

## Vật và hiệu ứng che người (gặp nhiều nhất)
- **Đĩa che hết bàn tay, che thân lúc Pucci cầm** (2026-12-28). Vì đĩa đặt đúng tâm bàn tay, vẽ sau cùng, quay nguyên mặt ra ngoài. Tránh: vật cầm tay thì cầm ở MÉP hay ở cán, chìa ra khỏi đầu ngón tay theo hướng cẳng tay, nhìn nghiêng cho dẹt, có ngón tay đè lên (`gripDisc` trong src/discs.js).
  (gặp lại, 2026-12-28) Đĩa ở tay SAU vẫn đè lên người lúc đi, vì cả hai đĩa đều vẽ sau khi đã vẽ xong người. Tránh: vật ở tay xa vẽ TRƯỚC khi vẽ người, vật ở tay gần vẽ sau (`drawHeld`, gọi hai lần).
- **Đĩa lòi che hết mặt** (2026-12-28, sửa ba lần). Vật cắm vào người thì chỉ vẽ phần ở ngoài, phần trong phải cắt hẳn (`cutPen`, stick/pucci.js).
- **Hiệu ứng thủng ngực, lộn ngược che mất tay** (Heart Pierce, Inversion). Hiệu ứng nằm trên thân thì vẽ sau thân, trước cánh tay (`sinkUnder`, `sinkOver`), hoặc chia lớp trước và lớp sau người.
- **Đầu, cổ Stand che cánh tay đang giơ** (Disc Steal, dáng đấm). Tay giơ lên cao hay vươn qua mặt thì vẽ sau đầu.
- **Hiệu ứng to tràn ra ngoài người** (Inversion). Hiệu ứng trên người thì phải nằm gọn trong dáng người.
- **Pucci che mất Stand đang tạo dáng.** Stand đứng sau thì lùi đủ xa để thấy cả người.

## Cách vẽ trong game
- **Bẻ cong khung toạ độ để giấu, bóp hình thì trang phác thảo đúng mà trong game không ăn** (2026-12-28). Bộ vẽ nhanh coi khung là phép biến đổi thẳng. Muốn cắt, bẻ thì tính ra điểm rồi vẽ bằng `free`.
- **Ghép số đổi theo khung hình vào chuỗi hình của F, P, L** (2026-12-28). Mỗi chuỗi được giữ lại mãi nên đầy bộ nhớ dần. Hình động thì vẽ bằng `free`, `band` (hay `live` trong stick/pucci.js).
- **Tự vẽ thêm một cánh tay cho chiêu** (Heart Pierce). Dùng đúng tay có sẵn của hình, chỉ đổi dáng.

## Soát hình
- **Báo đã soát mà lỗi vẫn còn** (đĩa ở tay sau, 2026-12-28). Kịch bản chụp chỉ đẩy hướng ngắm nên nhân vật đứng yên, không phải đang đi. Tránh: nhìn chân trong ảnh xem có bước thật không; tay chân vung thì chụp nhiều khung liên tiếp trong một bước.

## Điều khiển, hướng
- **Pucci hụt chân ở góc bồn cây, rơi xuống rồi mới lên lại** (2026-12-28). Chân nảy khỏi mặt một hai khung hình mà mã coi ngay là đang rơi. Tránh: chỉ coi là hụt chân sau một lúc ngắn (`SLIP` trong src/gravity.js), và nhớ mặt vừa đứng.
- **Pucci đi xuyên qua trước quầy vé, không bước lên** (2026-12-28). Đồ vật đứng ở hàng sau nên chân đồ cao hơn chân người khoảng 60 px, mã đòi hai chân bằng nhau. Tránh: so độ cao với đồ vật thì chừa khoảng này, đo ở map có đồ thật.
- **Tự đặt giới hạn rồi người dùng phải nhắc** (Pucci không đi được mặt dưới, trần, 2026-12-28). Luật người dùng nói chung chung ("đi được trên mặt") thì làm cho mọi trường hợp, đừng tự chừa ra.
- **Chân bị khựng khi đi trên trần** (2026-12-28). Chỗ chặn người ở trần thấp hơn mặt đứng 6 px nên chân cọ vào suốt. Tránh: chỗ chặn phải ở SAU mặt đứng vài px như dưới đất (`SINK`); đo nhật ký đứng/hụt chân, thấy nhấp nháy là lỗi chứ đừng bỏ qua.
- **Tự thêm thao tác người dùng không xin** (ấn xuống để buông khỏi tường, trần, 2026-12-28, bị bắt bỏ). Tránh: hỏi trước khi gán thêm việc cho nút.
- **Lái Stand đi xa mà màn hình chia đôi vẫn nhìn Pucci** (2026-12-28). Thêm vật người chơi điều khiển thì soát cả camera liền lẫn camera chia đôi.
- **Đi về bên trái thì hụt góc, đi bên phải thì không** (2026-12-28). Chân vừa rời mép, `groundY` trả về mặt đất ở xa. Tránh: dùng `footOf`, và luôn đo cả hai chiều đi.
- **Hiểu nhầm chiều joystick khi đứng trên tường** (2026-12-28). Joystick theo chân nhân vật, không theo màn hình.
- **Thả joystick rồi mà Stand vẫn đi.** `aim` còn giữ 0,6 giây sau khi thả để dành cho cú đấm. Muốn biết đang đẩy thật thì xem `input.dragging`.
- **Lái Stand mà người cũng quay theo.** Lúc lái, `f.face` là hướng Stand, hướng Pucci là `f._face`.
- **Đấm chéo 45 độ không đặt được bẫy** (Sale, C-MOON). Chiêu dùng góc ngắm thì đo thử cả góc chéo, không chỉ thẳng và xuống.
- **Stand nhảy chỗ khác lúc đang mờ đi sau chiêu.** Chỗ đứng lúc thu về phải tính theo `end` của đòn, không theo `until`.

## Làm theo anime
- **Đoán hiệu ứng rồi bị trả lại nhiều lần** (Inversion, đĩa lòi). Xem đúng cảnh trong anime trước khi vẽ, ghi lại cảnh nào, giây nào, thấy gì.

## Đặt tên, dữ liệu map
- **Đối thủ bị ném xuống vực liên tục ở vài map lúc rơi lên trời** (2026-12-28). Thêm `sky` (độ cao trần) vào khai báo map mà map đã có `sky` là màu trời, nên màu bị đọc thành độ cao. Tránh: thêm khoá vào def, TUNE thì tìm cả thư mục xem tên đó đã dùng chưa; đo đủ mọi map chứ không chỉ map vừa sửa; đếm cả số lần đổi trạng thái, vì chỉ xem có lỗi mã hay không thì sót.

## Tiếng
- **Hai file cắt chồng cùng một đoạn gốc, phát cùng lúc** (2026-12-28, tự thấy: tiếng Stand hiện ra nằm cả trong câu gọi Whitesnake). Nghe to gấp đôi, đục. Tránh: cắt xong thì đo xem lúc ra chiêu những tiếng nào phát cùng lúc, đoạn gốc không được trùng nhau.
- **Script đo không tìm thấy module để import** (2026-12-28, tự thấy khi thêm file tiếng): trình duyệt chỉ nhớ 250 tài nguyên, thêm mp3 thì danh sách bị cắt. Tránh: gọi `performance.setResourceTimingBufferSize(3000)` trước khi mở trang.
- **Cắt tiếng từ nhầm file** (2026-12-28, người dùng báo: mốc giây là của cmoon 3, đã cắt từ cmoon). Dấu hiệu bỏ qua: nhiều mốc không khớp phổ (1:55 không có cú đấm, 5:37 không có loạt đấm) mà vẫn tự đoán lại mốc. Tránh: từ hai mốc trở lên không khớp thì dừng, so các file khác trong tai-ve hay hỏi người dùng, không tự sửa mốc.
- **Lọt tiếng hét của người khác vào tiếng chiêu** (2026-12-28, người dùng báo: tiếng đặt bẫy C-MOON có Jolyne hét). Vì sao: soi phổ cả dải thì vệt giọng ngân lẫn vào nền, tưởng là nhạc. Tránh: đoạn nào dài hơn nửa giây thì soi thêm phổ 0–4500 Hz; thấy vệt sáng lượn ở 600–1500 Hz thì coi là giọng, cắt bỏ cả đoạn.
- **Stand lái từ xa nhảy cao gấp rưỡi người, vừa đấm liên hoàn vừa nhảy, bay được** (2026-12-28, người dùng báo). Vì sao: tự viết lại cách đi mà chỉ chép lực nhảy, quên sức cản không khí (`frictionAir`) và quên điều kiện `busy` của người. Tránh: viết lại cách di chuyển của người cho thứ khác thì chép đủ mọi điều kiện trong Fighter.update, rồi đo hai bên cạnh nhau.
