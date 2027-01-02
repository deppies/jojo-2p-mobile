# Cách test

Tách từ CLAUDE.md 2026-12-27. Có luật mới thuộc loại việc này thì ghi vào đây.

## Luật
- Làm xong việc nào thì TỰ TEST luôn việc đó, không hỏi trước (người dùng chốt 2027-01-02, thay luật "KHÔNG tự test" cũ). Test cả những phần cũ mà việc đó có thể làm hỏng.
  - Đạt: báo kết quả (số đo, ảnh chụp) trong lần báo xong.
  - Hỏng: sửa luôn nếu thuộc việc đang làm; không thì ghi vào design/can-sua.md (và design/chi-tiet/loi-da-gap.md nếu là loại lỗi mới).
  - design/can-test.md chỉ còn những mục Claude test được mà chưa test (ví dụ việc dở, mục cần hỏi lại). Test xong mục nào thì xoá mục đó.
- Cái Claude KHÔNG test được thì ghi vào design/tu-test.md cho người dùng tự thử, nhóm theo bốn loại: 📱 Điện thoại thật, 🔊 Nghe tiếng, 🎮 Cảm giác chơi (nặng tay, khó dễ), 🎨 Đúng nguyên tác. Mục vừa có phần test được vừa có phần không thì test phần được, ghi phần còn lại vào tu-test.md. Người dùng thử xong mục nào thì xoá mục đó.
- Hình map vẫn phải tự soát trước khi báo xong.
- Test chạy ở đâu (người dùng chốt 2026-12-26, cập nhật 2027-01-02):
  - Việc làm trên vm thì test trên vm (design/chi-tiet/vm.md). vm dùng chung CPU với máy người dùng, nên chạy nặng trên vm cũng không làm máy nhẹ đi.
  - Máy đấu máy không cần hình (tỉ lệ thắng, cân bằng, thử số mới, so mức khó, chạy nhiều trận tìm lỗi, máy có dùng đủ chiêu không): từ khoảng 200 trận thì chạy trên GitHub cho đỡ tốn CPU: `node tools/do-nhanh.mjs 1000 --github`. Ít trận hơn thì chạy tại chỗ (bỏ `--github`).
  - Từng chiêu, hình vẽ, menu, nút bấm, trang chỉnh số: trình duyệt ẩn (Playwright), không mở nhiều cái cùng lúc.
  - Chạy trên GitHub là đưa mã trận mới nhất, kể cả phần chưa commit, lên kho công khai. Người dùng nói "test trên máy thôi" thì KHÔNG gửi lên.
  - Công cụ đo không commit vào kho game (tools/mo-phong/README.md, .git/info/exclude).
