# Số cân bằng và trang chỉnh số

Tách từ CLAUDE.md 2026-12-27. Có luật mới thuộc loại việc này thì ghi vào đây.

## Luật
- Số liệu và trang chỉnh số (người dùng tự chỉnh số bằng trang này, nên phải giữ cho nó luôn dùng được):
  - Mọi số cân bằng của nhân vật (sát thương, lực văng, hồi chiêu, thời gian, tầm, tốc độ, số lượng...) đặt trong khối TUNE đầu src/moves/<tên>.js, KHÔNG viết số thẳng trong mã chiêu.
    Mã chiêu đọc TUNE lúc chạy (không chép số ra biến lúc tải file), để đổi trên trang là trận dùng ngay. Số chỉ để vẽ, nhịp động tác thì để ngoài TUNE.
  - Viết TUNE: mỗi số một khoá; chú thích tiếng Việt ở cuối dòng (trang chỉnh số hiện chú thích này), nói rõ đơn vị (ms, khung hình...); dòng chú thích ngay trên một nhóm là mô tả nhóm (tên chiêu, làm gì).
    kind và name của chiêu thường ghi chú "đừng đổi". Khai báo nhân vật có tune: TUNE; chiêu đặc biệt BẮT BUỘC bọc bằng tuned(TUNE.<chiêu>, {...}) để lock, duration, range, cooldown lấy thẳng từ TUNE và trang chỉnh số biết ô nào là chiêu nào.
  - Chỗ nào đo trúng hay trượt (đòn tay, vũ khí, đạn, vùng túm, tầm khoá, bẫy, sóng...) thì gọi showReach (src/reach.js) đúng hình đo đó, để nút Tầm đánh vẽ ra. Game thật không bật nên không tốn gì.
    Vùng trúng phải khớp cái người chơi thấy (người dùng chốt 2026-12-27): đặt dọc tay, chân, vũ khí, vệt đang được vẽ, dùng `strike` (src/reach.js); không phủ lên người đánh hay khoảng giữa họ và Stand, không tính lúc tay chân còn ở sau lưng. Làm xong thì bật Tầm đánh soi từng khung.
  - Làm xong chiêu thì thử trên design/chinh-so.html: tự cầm nhân vật tung chiêu đó (bật No cooldown để thử liền), bật Tầm đánh, dừng và chạy từng khung để soát ba phần lấy đà, ra đòn, thu về và tầm trúng; đổi thử vài số trong TUNE xem trận có đổi theo không.
  - Đổi cách chạy trận (vòng lặp, scene, camera, phím) thì thử lại trang chỉnh số: Dừng, +1 khung, tốc độ, Hộp va chạm, Tầm đánh, Lưu vào file (có bảng xác nhận).
  - Luật chung cho mọi nhân vật (máu, va đập, chạy nhảy, giữ joystick/nút, hồi chiêu đặc biệt, trúng đòn) nằm trong khối TUNE của src/rules.js, cùng cách viết như trên;
    trang chỉnh số mở bằng nút "Luật chung" ở thanh dưới. Thêm luật chung mới có số thì đặt vào đây, đọc qua TUNE lúc chạy, không viết hằng số trong Fighter.js.
  - Số cân bằng của cơ chế map (người dùng yêu cầu 2026-12-27) nằm trong khối TUNE đầu file cơ chế (src/stages/<tên>.js), cùng cách viết như trên: số luôn nằm trong một nhóm, không dùng mảng (tách thành ...Min, ...Max).
    Khai `tunes: { <tên file>: TUNE }` trong gimmick thì nút "Thông số map" trên trang chỉnh số tự hiện; map mới BẮT BUỘC có.
- Máy tự đổi cách đánh theo TUNE (người dùng yêu cầu 2026-12-28, đủ 9 nhân vật), mã ở src/aitune.js:
  - Số bằng mốc (`MARK` trong moves/<tên>.js) thì đánh y bài viết tay. Chỉnh TUNE thì KHÔNG sửa `MARK`.
  - Sát thương tăng, lấy đà và thu về ngắn lại: dùng chiêu đó dày hơn (0,2 tới 4 lần); đáng hơn chiêu khác trên 25% thì được chọn trước. `reach` đổi thì khoảng cách áp sát đổi theo; `range` chỉnh tay thì theo đúng số đó.
  - Hiệu ứng riêng tính thành máu, Claude tự đặt: mất tay chân 25; mất đĩa 25; tách hồn, nhốt, choáng, khoá mỗi giây 10; Deadlock giữ mỗi giây 3,3; lộn ngược tính 5 giây mất máu; túm quăng 10.
  - Không so với chiêu khác: dừng thời gian, tua thời gian, Self Heal, Self Inversion, Release, Glass Heart, đòn nối. Self Heal vẫn dày thưa theo số máu hồi.
  - Chưa tính: lực văng, tốc độ đạn; hồi chiêu thì chỉ theo lúc nào hồi xong. Kinetic Punch của Sale, Guard Toss của Westwood không có `reach` nên khoảng cách đấm thường không tự đổi.
- Bộ chiêu các nhân vật lưu ở design/bo-chieu.md (bảng tóm tắt cho người dùng tra). Thêm, sửa hay bỏ chiêu, đổi số liệu trong khối TUNE thì cập nhật file này ngay trong cùng lần làm.
