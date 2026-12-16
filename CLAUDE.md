# Jojo 2P

## Ý tưởng game
- Game đối kháng người que 2D, vật lý ragdoll, kiểu Supreme Duelist Stickman.
- Game làm để chơi riêng trên máy cá nhân, không công khai.
- Tất cả nhân vật là nhân vật JoJo, vẫn vẽ dạng người que.
- Mỗi nhân vật có "linh thể" là Stand của họ, dùng để tung chiêu đặc biệt.
- Không chép hình ảnh hay âm thanh gốc: tự vẽ bằng hình đơn giản (nét, khối, màu sắc đặc trưng).

## Chế độ chơi
- 2 người cùng một điện thoại.
- Đấu với máy.

## Công nghệ
- Phaser 3 + Matter.js, JavaScript, Vite.
- PWA chơi offline, deploy lên GitHub Pages.
- Đóng gói Android bằng Capacitor.

## Điều khiển và hiệu năng
- Điện thoại: mỗi người chỉ có 1 joystick và 1 nút chiêu, đặt ở góc dưới bên mình.
  - Joystick: kéo trái/phải để đi, vuốt lên để nhảy.
  - Nút chiêu: chạm nhanh là đánh thường, giữ là tung Stand, đầy thanh năng lượng thì ra chiêu lớn.
  - Không có nút đấm hay nút nhảy riêng. Nút to, trong suốt, hai người bấm cùng lúc không bị kẹt.
- Máy tính (bàn phím, tương ứng): người 1 A/D đi, W nhảy, F chiêu; người 2 mũi tên trái/phải đi, mũi tên lên nhảy, L chiêu.
- Chạy mượt 60fps trên điện thoại tầm trung.
- Màn hình ngang.

## Quy tắc làm việc
- Làm từng giai đoạn.
- Hỏi trước khi thêm thư viện mới.
- Commit sau mỗi giai đoạn.
- Cập nhật README.
