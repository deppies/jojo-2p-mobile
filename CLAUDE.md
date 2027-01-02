# Jojo 2P

Game đối kháng người que 2D, vật lý ragdoll, kiểu Supreme Duelist Stickman. Mọi nhân vật là nhân vật JoJo.
Link web công khai (GitHub Pages) và bản cài Android cho người dùng và bạn bè; không đưa lên cửa hàng ứng dụng.
Phaser 3 + Matter.js, JavaScript, Vite, PWA, Capacitor. Nghĩa các từ: GLOSSARY.md.

## Luật cho mọi việc
- Trả lời người dùng bằng tiếng Việt. Toàn bộ chữ hiển thị trong game là TIẾNG ANH.
- Chia việc (người dùng chốt 2027-01-02): máy Windows chỉ làm thiết kế và quyết định (chữ trong design/); mọi việc viết mã, kể cả vẽ hình, làm trên vm (Ubuntu) ở nhánh riêng. Cách giao việc, kéo kết quả: design/chi-tiet/vm.md.
- Làm từng giai đoạn. Xong thì cho xem kết quả (ảnh chụp, bản chạy thử); người dùng DUYỆT rồi mới commit, duyệt theo buổi (gom cả loạt một lần). Cập nhật README.
- Hỏi trước khi thêm thư viện mới, tải thêm file.
- Làm xong việc nào thì TỰ TEST luôn việc đó, không cần hỏi. Cái Claude không test được (📱 điện thoại thật, 🔊 nghe tiếng, 🎮 cảm giác chơi, 🎨 đúng nguyên tác) ghi vào design/tu-test.md cho người dùng. Cách test: design/chi-tiet/cach-test.md.
- Nhân vật, chiêu mới: báo trước chiêu và ngoại hình, chờ đồng ý rồi mới viết code. Map mới hay sửa map: gửi phác thảo một nét, duyệt rồi mới vẽ.
- Chiêu tối thượng: NGƯỜI DÙNG đưa ý tưởng, đừng đề xuất.
- Thứ gì lấy từ JoJo: trước khi làm phải đọc wiki (jojowiki.com, cả chữ lẫn ảnh, nhất là Gallery) và ghi vào design/ghi-chu/<tên>.md. Đã có ghi chú thì dùng ghi chú, không mở lại wiki. Báo rõ phần nào theo truyện, phần nào tự thêm.
- Bắt đầu hay xong việc: sửa design/tien-do.md, design/can-sua.md ngay trong lần làm đó. Chỉ chạy `npm run trello` khi người dùng bảo. Không sửa Trello trực tiếp.
- Gặp lỗi nào (người dùng báo hay tự thấy) thì ghi ngay vào design/chi-tiet/loi-da-gap.md: lỗi gì, vì sao, cách tránh. Trước khi báo xong thì soát theo sổ đó, không để lặp lại.

## BẮT BUỘC đọc trước khi làm
| Làm việc gì | Đọc file nào |
|---|---|
| Sửa bất kỳ mã nào | design/ban-do-ma.md (đổi cấu trúc mã thì cập nhật luôn), design/chi-tiet/loi-da-gap.md |
| Vẽ, sửa hình nhân vật, Stand, đồ vật | design/chi-tiet/cach-ve.md, design/ghi-chu/<tên>.md |
| Chiêu, máy, cân bằng của một nhân vật | design/chi-tiet/nhan-vat-moi.md, design/chi-tiet/<tên>.md, design/bo-chieu.md |
| Thêm nhân vật mới, viết máy (ComAI) | design/chi-tiet/nhan-vat-moi.md, design/ghi-chu/<tên>.md |
| Thứ gì lấy từ JoJo | design/chi-tiet/doc-wiki.md |
| Luật Stand, joystick, nút, bị đánh bay, dáng đi, camera | design/chi-tiet/dieu-khien.md |
| Map, cơ chế map, địa hình | design/chi-tiet/map.md |
| Thêm hay đổi số cân bằng, trang chỉnh số | design/chi-tiet/chinh-so.md |
| Tiếng, nhạc, cắt mp3 | design/kho-tieng/README.md |
| Test (sau mỗi việc, hay người dùng bảo) | design/chi-tiet/cach-test.md, design/can-test.md, design/tu-test.md |
| Giao việc cho vm, kéo kết quả về, làm trên vm | design/chi-tiet/vm.md |
| Trello | design/chi-tiet/trello.md |

Tên file nhân vật: westwood, sale, ringo, jotaro, dio, josuke, giorno, okuyasu.

## Luật thiết kế không được phá
- KHÔNG tự nhắm (trừ vài chiêu ghi ở dieu-khien.md), KHÔNG tự quay mặt về đối thủ.
- Trọng lực tác động mọi lúc; bị đánh bay luôn theo vòng cung.
- Hình: màu phẳng hai tông, không viền, dáng mảnh, KHÔNG vẽ mắt mũi miệng (trừ mặt không phải mặt người).
- Mọi chiêu có đủ ba phần: lấy đà, ra đòn, thu về.
- Mọi số cân bằng nằm trong khối TUNE và đọc lúc chạy, không viết số thẳng trong mã. Đổi số hay chiêu thì cập nhật design/bo-chieu.md.
- Chỗ nào đo trúng trượt thì gọi showReach (src/reach.js).
- Tiếng chỉ lấy từ mp3 người dùng đưa. Chiêu, cơ chế, nút mới phải có tên trong BANK và chỗ gọi; báo tiếng còn thiếu.
- Chiêu mới phải chạy đúng với cơ chế mọi map: Super Fly dội lại, Bohemian Rhapsody, Philadelphia Seaside, Cape Canaveral xoay (cách làm: map.md).
- Nhân vật mới KHÔNG được sửa máy chung hay máy của nhân vật cũ.
- Cân bằng: không ép 50–50; cặp lệch khoảng 30–70 là được nếu có lý do từ bộ chiêu. Claude tự chỉnh số để giữ trong khoảng đó, báo số đo trước và sau (người dùng chốt 2027-01-02).
- Máy khó hơn KHÔNG tăng máu hay sát thương.
- Trong trận dùng scene.now, không dùng this.time.now. Không viết cứng 1280: dùng this.scale.width, pin(), menuLayout.
- Chạy 60fps trên điện thoại tầm trung.

## Tổ chức
- Mỗi nhân vật một file src/moves/<tên>.js (TUNE, chiêu, khai báo) và một file hình src/figures/stick/<tên>.js; danh sách ở src/characters.js.
- Luật chung: src/rules.js. Cơ chế map: src/stages/.
- Nhiều session cùng làm: chỉ sửa file của phần mình, không sửa stick/common.js, core.js.
- Phạm vi bản 1.0 (bản web; không thêm nhân vật mới tới khi ra 1.0), design/chi-tiet/ban-1.0.md; việc đã làm và chưa làm: design/tien-do.md.
- Thêm luật mới: ghi vào file chi tiết đúng việc; chỉ ghi vào đây khi luật áp dụng cho mọi việc.
