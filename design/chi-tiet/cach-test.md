# Cách test

Tách từ CLAUDE.md 2026-12-27. Có luật mới thuộc loại việc này thì ghi vào đây.

## Luật
- KHÔNG tự test sau mỗi lần người dùng giao việc (người dùng chốt 2026-12-24). Làm xong thì ghi những gì cần test vào design/can-test.md, rồi hỏi người dùng muốn test luôn hay giao việc khác.
  Chỉ test khi người dùng bảo; đã bảo test thì test HẾT mọi mục trong design/can-test.md, không chỉ phần vừa làm (người dùng chốt 2026-12-24); trừ mục đánh dấu 📱 (cần điện thoại thật): bỏ qua, để người dùng tự thử. Ghi mục mới mà cần điện thoại thật thì đánh dấu 📱 luôn.
  Test chạy ở đâu (người dùng chốt 2026-12-26):
  - Máy đấu máy không cần hình (tỉ lệ thắng, cân bằng, thử số mới, so mức khó, chạy nhiều trận tìm lỗi, máy có dùng đủ chiêu không): từ khoảng 200 trận thì chạy trên GitHub cho đỡ tốn CPU máy người dùng: `node tools/do-nhanh.mjs 1000 --github`. Ít trận hơn thì chạy trên máy (bỏ `--github`).
  - Từng chiêu, hình vẽ, menu, nút bấm, trang chỉnh số: trình duyệt ẩn trên máy, không mở nhiều cái cùng lúc.
  - Nghe tiếng, cảm giác chơi, điện thoại thật: để người dùng tự thử.
  - Chạy trên GitHub là đưa mã trận mới nhất, kể cả phần chưa commit, lên kho công khai. Người dùng nói "test trên máy thôi" thì KHÔNG gửi lên.
  - Công cụ đo chỉ có trên máy này, không commit vào kho game (tools/mo-phong/README.md).
  Test xong mục nào thì xoá mục đó khỏi file. Các dòng trong những file chi tiết khác bảo thử trong trận, chụp từng khung hình, thử trên trang chỉnh số... đều theo luật này: ghi vào danh sách, đợi người dùng bảo mới làm.
