# Jojo 2P

Game đối kháng người que 2D, vật lý ragdoll, 2 người chơi trên cùng một điện thoại.
Làm bằng Phaser 3 + Matter.js + Vite.

## Cách chạy

1. Mở PowerShell trong thư mục này.
2. Lần đầu tiên: `npm install`
3. Chạy game: `npm run dev`
4. Mở địa chỉ hiện ra (ví dụ http://localhost:5173) bằng trình duyệt.
   Muốn chơi trên điện thoại: điện thoại và máy tính dùng chung Wi-Fi, mở địa chỉ "Network" hiện ra, rồi xoay ngang điện thoại.
5. Tắt game: bấm Ctrl + C trong PowerShell.

## Cách chơi (giai đoạn 1)

Hai người que mềm oặt kiểu ragdoll đấm nhau. Mỗi cú đấm trúng trừ 10 máu (trên 100). Hết máu là thua.

| | Người 1 (XANH) | Người 2 (ĐỎ) |
|---|---|---|
| Đi trái / phải | A / D | Mũi tên trái / phải |
| Nhảy | W | Mũi tên lên |
| Đấm | F | L |

Trên điện thoại: người 1 dùng các nút ảo ở góc trái dưới, người 2 dùng các nút ở góc phải dưới.
Hết trận bấm "Chơi lại" (hoặc nhấn Enter).

Số "fps" ở giữa trên cùng cho biết game chạy mượt đến đâu (60 là mượt nhất).

## Điều khiển đã chốt cho các giai đoạn sau

Trên điện thoại mỗi người chỉ có **1 joystick** và **1 nút chiêu**.

- Joystick: kéo trái/phải để đi, giữ lên khoảng 0,2-0,3 giây để nhảy, giữ xuống khoảng 0,2-0,3 giây để đỡ đòn.
- Nút chiêu: chạm nhanh là đòn thường; giữ 1-2 giây rồi thả là chiêu đặc biệt (dùng xong sẽ ra một chiêu mới ngẫu nhiên);
  chiêu tối thượng cũng giữ rồi thả nhưng cần đạt điều kiện riêng (ví dụ gây đủ sát thương hoặc nhặt đủ vật phẩm).
Bàn phím giữ như bảng trên, phím đấm F / L trở thành phím chiêu.

## Các giai đoạn

- [x] Giai đoạn 1: hai người que đánh nhau được, nút ảo, bàn phím, thanh máu, thắng thua.
- [ ] Linh thể và chiêu đặc biệt
- [ ] Đấu với máy
- [ ] Chơi offline (PWA), đưa lên GitHub Pages
- [ ] Đóng gói Android bằng Capacitor
