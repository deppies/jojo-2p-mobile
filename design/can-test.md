# Việc cần test

Lỗi và thay đổi người dùng muốn nhưng chưa làm: design/can-sua.md.
Từ 2027-01-02 Claude tự test ngay sau mỗi việc (design/chi-tiet/cach-test.md). File này chỉ còn những mục Claude test được mà chưa test xong (việc dở, mục cần hỏi lại). Test xong mục nào thì xoá mục đó.
Mục người dùng tự test (điện thoại, nghe tiếng, cảm giác chơi, đúng nguyên tác): design/tu-test.md. Test lượt 2027-01-02 xong, còn lại mấy mục cần hỏi dưới đây.

## Trang tải mp3 từ YouTube, 2026-12-25
- [x] BỎ (người dùng không cho tải thật, 2027-01-02). Tải thật nhiều link cùng lúc: phần trăm từng file, hai link trùng tên (đã thử bằng máy chủ giả: mỗi lúc 4 file, xếp hàng, huỷ một cái, thử lại cái lỗi đều đúng).
  - cần hỏi: phải tải thật nhiều video từ YouTube về máy. Có cho tải không, và dùng link nào?
- [x] BỎ (người dùng không cho tải thật, 2027-01-02). Video giới hạn độ tuổi (thêm 2026-12-27): trang báo "thử lại bằng Firefox" rồi tải xong; bấm Huỷ lúc đang thử lại thì dừng hẳn; video thường vẫn tải như cũ.
  - cần hỏi: phải tải thật một video giới hạn độ tuổi từ YouTube. Có cho tải không, và dùng link nào?

## Hình Pucci sửa cho đồng bộ, 2026-12-27
- [ ] Cape Canaveral: Pucci và C-MOON của map đi, bước lên tường vẫn đúng dáng với hình mới, tà áo xẻ không vỡ hình, không giật. (Người dùng xác nhận 2027-01-02: Pucci của map vẫn chạy trên tường; phiên test chưa gặp, phải chạy map lâu hơn hay ép cảnh đó.)
  - Máy đã test 2027-01-02: Pucci và C-MOON của map đi trên sàn đúng dáng, tà áo không vỡ hình.
  - cần hỏi: chạy thử nhiều lượt vẫn không thấy Pucci của map bước lên tường. Lúc nào thì họ bước lên tường, hay phần đó đã bỏ?

## Pucci: Whitesnake và C-MOON, 2026-12-27
- [ ] Whitesnake, C-MOON cầm đĩa (hai lúc: Whitesnake đứng tạo dáng cạnh Pucci cầm một đĩa; Disc Steal vừa giật xong, đĩa nằm trong tay Stand chừng 0,2 giây): đĩa không che bàn tay (Pucci cầm hai đĩa lúc đứng, đi, nhảy, đấm, tạo dáng, hai hướng: đã soát).
  - Máy đã test 2027-01-02: Whitesnake giật đĩa thì đĩa nằm ở mép tay, không che tay, cả hai hướng.
  - cần hỏi: không tìm thấy lúc nào C-MOON cầm đĩa. Chiêu nào làm C-MOON cầm đĩa?
