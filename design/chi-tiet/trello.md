# Tiến độ và Trello

Tách từ CLAUDE.md 2026-12-27. Có luật mới thuộc loại việc này thì ghi vào đây.

## Luật
- Theo dõi tiến độ (người dùng chốt 2026-12-26): file là bản chính, hai bảng Trello được chép từ file bằng `npm run trello` (tools/trello.mjs). KHÔNG sửa Trello bằng kết nối Trello (tốn token, lệch với file).
  - Việc lớn, ý tưởng, thứ đã xong: design/tien-do.md. Việc cần sửa: design/can-sua.md. Cần test: design/can-test.md (Claude test), design/tu-test.md (người dùng tự thử). Bắt đầu, làm xong hay có ý tưởng mới thì sửa file ngay trong lần làm đó.
  - Chỉ chạy `npm run trello` khi người dùng bảo (người dùng chốt 2027-01-02: bảng giữ cho bạn bè xem, thôi đồng bộ sau mỗi việc). Cứ ghi vào file như thường; lúc người dùng bảo thì chạy một lần, báo đã thêm gì. Script in ra những gì người dùng đã sửa trên Trello thì báo người dùng, họ đồng ý mới ghi vào file, ghi xong chạy `npm run trello -- --xong`. RIÊNG lỗi người dùng thêm trên Trello thì sửa luôn, không phải hỏi (người dùng chốt 2026-12-26); sửa xong ghi cái cần thử vào design/can-test.md.
  - Sửa xong lỗi nào thì đánh dấu ngay trong file và trên Trello là đã sửa, ghi rõ đã lên web hay chưa (người dùng chốt 2026-12-27).
  - Mục "Xong chờ test" trong design/tien-do.md (cột cùng tên trên Trello, người dùng thêm 2026-12-26): việc nào làm xong thì chuyển NGAY vào đây trong lần làm đó, không đợi lên web (người dùng chốt 2026-12-27), ghi rõ đã lên web hay chưa. Lỗi người dùng thêm trên Trello, sửa và đẩy lên web xong thì cất thẻ: `npm run trello -- --cat="tên thẻ"`.
  - Bảng "đã hoàn thiện" chỉ có thứ đã lên GitHub Pages và người dùng nói là xong, đừng tự chuyển vào. Chữ trên bảng là tiếng Việt, tên chiêu giữ tiếng Anh. Bảng cho người ngoài xem: đừng ghi chuyện riêng vào các file này.
  - KHÔNG quay GIF chiêu nữa (người dùng bỏ 2027-01-02). tools/quay-chieu.mjs vẫn còn, chỉ dùng khi người dùng bảo.
