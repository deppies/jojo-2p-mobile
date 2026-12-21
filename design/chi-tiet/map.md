# Map

Tách từ CLAUDE.md. Ghi chú wiki, ảnh gốc: design/ghi-chu/.

## Ý tưởng 5 map của bản 1.0 (người dùng chốt 2026-12-20)
  - Cape Canaveral: Pucci và C-MOON đi trên map, đứng ở mặt nào thì mặt đó thành sàn cho cả hai, map xoay theo; nút, thanh máu, cách điều khiển giữ nguyên. Chỉ đổi trọng lực, không gây sát thương.
  - Colosseum: Chariot Requiem tráo xác, máu đi theo cơ thể, Stand và chiêu đi theo người chơi, tráo tới khi Requiem biến mất.
  - Cầu trên sông Nile (trận cuối Jotaro và DIO): có lúc dừng thời gian, cả hai đứng yên; dao ném ngẫu nhiên bay một chút rồi khựng, hết dừng thì bay tiếp. Không có xe lu.
  - Super Fly: cột điện giữa map nhốt một người tới khi người khác vào thay, đánh vào cột thì đòn dội lại, như truyện; cảnh xung quanh giống nguyên tác.
  - Bohemian Rhapsody (thị trấn Weather Report gặp Van Gogh): vào tầm chân dung Van Gogh thì tự nhặt súng dưới đất bắn mình 2 phát; chạm Pinocchio thì bị mũi dài ra đâm;
    gần đàn dê thì hoá sói và bị chúng đuổi đánh; nhân vật khác chỉ đi ở nền, không có tác dụng.

## Cape Canaveral (đã làm)
- Cape Canaveral: cảnh ở src/stages/canaveral.js, cơ chế ở src/stages/cmoon.js (số liệu TẠM ở đầu file, người dùng chơi thử rồi chỉnh).
  Pucci và C-MOON đi vòng trong lòng hộp 2400 x 1350, 170 px/giây, dừng 1,5–3 giây giữa mỗi mặt, 30% quay đầu. Còn cách góc 260 px thì C-MOON giơ tay lên, KHÔNG hiện chữ hay mũi tên báo trước (người dùng chọn), rồi bước lên mặt kế: mặt đó thành sàn cho cả hai.
  Không gây sát thương, đánh vào Pucci không có tác dụng. Vật lý luôn kéo xuống: lúc đổi mặt thì xoay 90 độ mọi thứ trong trận (người, đạn, bẫy, chỗ bị ghim, đường bay thiên thạch) rồi camera xoay bù về trong 0,85 giây.
  Địa hình là ĐỒ VẬT trong cảnh (người dùng chọn, không dùng bục trơn): PROPS trong canaveral.js (quầy vé, bồn cây, tàu Explorer, dù, ban công, cục điều hoà, biển MOON CAFE, hộp chảo thu, xe thang, sàn ngắm cảnh trên cột, tên lửa, máy bay T-38, vệ tinh, bảng tên, biểu ngữ, giàn đèn; người dùng không thích thùng hàng).
  Mỗi đồ là hình chữ nhật [x, y, rộng, cao]; map xoay thì cạnh quay lên trên thành bục một chiều. Nhảy cao tối đa khoảng 230 (với mép thêm 70): đặt đồ mới thì hai bậc cách nhau không quá 220, tốt nhất dưới 190, theo hướng của mặt đang làm sàn.
  Chiêu mới có thứ gì nằm trên map hay nhớ toạ độ thì phải thêm vào phần xoay trong cmoon.js. Map hình hộp khai báo bằng def.box.

## Super Fly (đã duyệt cảnh, đang làm cơ chế)
- Cảnh ở src/stages/superfly.js, CHƯA khai báo trong index.js. Ghi chú đối chiếu: design/ghi-chu/superfly.md. Chỗ đứng: ba sàn trong cột (450, 265, 80), nóc nhà kho, nóc xe tải, hai bờ đất hai mép sân.
- Đầu cột 2 tầng nhánh ngắn, không có dây (người dùng chọn).

## Quy tắc làm map
- Bộ chạy map vẫn giữ ở src/stages/index.js để sau này thêm map; mỗi map một file trong src/stages/. Các quy tắc dưới đây dùng khi làm map mới.
- Địa hình ở src/terrain.js: mặt đất là đường gấp khúc (ground), bục một chiều (plats) không có thân vật lý, Fighter tự đứng lên.
- Cơ chế: mọi trạng thái nằm trong s (dữ liệu thuần, đếm bằng dt) để Mandom tua được. s.clock là đồng hồ của StageRunner, cơ chế không được ghi vào; đếm giờ riêng thì dùng tên khác.
  Đòn của map phải báo trước và né được; có advise() để máy biết tránh.
- Nền vẽ một lần thành texture (src/art.js); phần động vẽ ít hình. src/lightarc.js giảm số đoạn của hình tròn cho nhẹ.
