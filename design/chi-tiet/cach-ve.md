# Cách vẽ nhân vật, Stand, đồ vật

Tách từ CLAUDE.md 2026-12-27. Có luật mới thuộc loại việc này thì ghi vào đây.

## Cách vẽ
Cách vẽ (phong cách mới, đang vẽ lại lần lượt từng nhân vật): kiểu JoJo Stick Nodes trên khung ragdoll. Màu phẳng hai tông sáng tối, KHÔNG viền đen, KHÔNG viền phát sáng;
dáng mảnh, không cơ bắp cuồn cuộn (người dùng chê bản cũ "buffed"); tay chân là ống tròn đều, đầu ống bo tròn, bàn tay là đầu ống trơn không ngón; đầu tròn trơn. KHÔNG vẽ mắt, mũi, miệng, nhưng tóc, mũ, quần áo phải chi tiết và đẹp.
  Stand cũng vậy: chỉ làm những điểm đặc trưng, chỉ vẽ mặt khi đó KHÔNG phải mặt người (King Crimson mặt trống, chỉ Epitaph trên trán có mặt; Star Platinum, The World mặt trống).
Mẫu chuẩn để vẽ theo: Jotaro + Star Platinum, DIO + The World.
Thiết kế nhân vật mới (hay vẽ lại): TRƯỚC KHI vẽ phải xem hình các nhân vật hiện có (design/tat-ca.html) và mã của vài người gần kiểu nhất để tham khảo tỉ lệ, độ dày, cách tô bóng, nếp vải, mức chi tiết; vẽ xong đặt đứng cạnh họ để soát cho đồng bộ.
Tổ chức file: MỖI NHÂN VẬT MỘT FILE trong src/figures/stick/ (jotaro.js, dio.js, johngalli.js...), gồm cả người, Stand và vũ khí, đồ vật của họ (export default { user, stand, items }; nhiều Stand thì stand là mảng). Đồ nghề dùng chung ở stick/common.js.
Xem tất cả hình một lượt: design/tat-ca.html. Trang xem tự tìm file, không phải khai báo thêm: design/thu-phong-cach.html?who=<id người hoặc Stand>, design/thu-do-vat.html?who=<tên file>.
Đã nối vào game: Sale, Westwood, Ringo, Jotaro, DIO, Josuke Phần 4, Giorno (người, Stand, đồ vật); Pucci trăng non + C-MOON (stick/pucci.js, chỉ đi trên map Cape Canaveral; cùng file đã vẽ mới Pucci lúc đầu, Whitesnake, Made in Heaven, đĩa, thánh giá, xương, CHƯA dùng trong trận). Muốn nối thêm nhân vật: thêm vào GAME trong src/figures/stick/index.js, gọi đồ vật trong trận qua ITEMS, bọc lúc vẽ chân bằng around và thêm legs (để bẫy Kinetic Punch phủ xanh hai chân).
Chariot Requiem (stick/requiem.js, chỉ đi trên map Colosseum, luôn cầm Mũi tên).
Diavolo + King Crimson (stick/diavolo.js, nhân vật phụ trên map Colosseum, cảnh kết ở src/stages/timeerase.js).
Van Gogh, Pinocchio, đàn dê và sói, dàn nhân vật truyện (stick/vangogh.js, pinocchio.js, beasts.js, fablecast.js; chỉ trên map Bohemian Rhapsody).
Gyro chở Lucy trên Valkyrie, Johnny trên Slow Dancer (stick/gyro.js, johnny.js, khung ngựa chung horse.js; nhân vật phụ, chỉ trên map Philadelphia Seaside).
  Hình của Gyro, Lucy, Johnny và hai con ngựa chỉ là TẠM THỜI (người dùng chốt 2026-12-27): đừng tự vẽ lại; khi người dùng bảo làm ngoại hình cho họ thì vẽ mới rồi thay vào map này.
Jonathan, Dio Phần 1 (dio1.js), Johngalli A. + Manhattan Transfer đã vẽ, CHƯA nối. Hình cũ (part*.js, đồ vật trong props.js) đã xoá 2026-12-22, còn trong lịch sử git.
Nhiều session vẽ cùng lúc: mỗi session một nhân vật, chỉ sửa file của nhân vật đó, KHÔNG sửa stick/common.js, core.js hay trang xem; cần thêm đồ nghề thì viết ngay trong file của mình.
Lúc vẽ: mở trang ảnh gốc và trang xem bản vẽ ở khung bên phải cho người dùng theo dõi; vẽ xong đặt cạnh ảnh gốc soát ít nhất một lần rồi mới gửi.
Trên mặt vẫn phải vẽ đủ những nét riêng khác cho đúng nguyên tác: râu, sẹo, vết bớt, hình xăm, hoa văn, trang sức, mặt nạ, lông mày đặc trưng...
Thiết kế nhân vật thì vẽ LUÔN vũ khí và vật dụng liên quan tới họ (súng, dao, đĩa, mũi tên...) để lúc làm bộ chiêu không phải thiết kế lại.
Vẽ xong phải đối chiếu lại từng điểm với ảnh gốc, thiếu điểm nào thì bổ sung tới khi đủ.
Ngoại hình theo hình gốc (manga/anime, xem nhiều ảnh nhiều góc trong Gallery trên wiki), tự vẽ lại bằng khối màu. Xem hình: design/tat-ca.html (mở bằng npm run dev; dùng đúng mã vẽ của game).
Trong trận, hình được chia tam giác sẵn và đẩy thẳng vào card đồ hoạ (mesh trong core.js, src/gfxmesh.js): khung toạ độ phải là phép biến đổi thẳng, và không ghép số thay đổi theo khung hình vào chuỗi hình.
Stand vẽ cùng phong cách, cỡ ngang người dùng (không to hơn nhiều). Dấu tam giác màu trên đầu cho biết người chơi XANH/ĐỎ.

## Đã có hình, chưa có chiêu
- Đã có hình (src/figures/stick/), CHƯA có chiêu nên chưa vào màn chọn: Pucci + Whitesnake, C-MOON, Made in Heaven (đĩa, thánh giá, xương DIO), Jonathan (kiếm Luck & Pluck),
  Dio Phần 1 (mặt nạ đá, mặt nạ bật gai, dao găm, đầu trong lọ), Johngalli A. + Manhattan Transfer (súng giấu trong gậy, súng lục giảm thanh, đầu đạn, vỏ đạn).
  Hình cũ đã xoá, phải vẽ mới từ đầu: Death 13 (lưỡi hái, Mannish Boy, bọ cạp), Weather Report + Stand (mây, sét, ếch độc, cầu vồng, ốc sên),
  DIO không áo, dao, xe lu. Chữ hay mắt răng chỉ giữ ở mặt nạ, mặt Stand không phải mặt người và mặt hề của Death 13.
