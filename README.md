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

## Cách chơi

Hai người que mềm oặt kiểu ragdoll đánh nhau. Hết máu (100) là thua. Hết trận bấm "Chơi lại" (hoặc nhấn Enter).

### Trên điện thoại

Mỗi người có **1 joystick** (phía ngoài) và **1 nút chiêu ✊** (phía trong), ở góc dưới bên mình.

- Joystick: kéo trái/phải để đi; giữ lên khoảng 0,25 giây để nhảy; giữ xuống khoảng 0,25 giây để đỡ đòn, thả ra là hết đỡ.
- Nút chiêu: chạm nhanh là đòn thường; giữ từ 1 giây trở lên (vòng quanh nút chuyển vàng) rồi thả là chiêu đặc biệt.

### Trên máy tính

| | Người 1 (XANH) | Người 2 (ĐỎ) |
|---|---|---|
| Đi trái / phải | A / D | Mũi tên trái / phải |
| Nhảy (giữ 0,25 giây) | W | Mũi tên lên |
| Đỡ đòn (giữ) | S | Mũi tên xuống |
| Nút chiêu | F | L |

### Sát thương

- Đòn thường: 10 máu.
- Chiêu đặc biệt (tạm thời, dùng chung cho tới khi có nhân vật JoJo): Cú đấm mạnh 25, Lướt tới 15, Loạt đấm 6 cú x 5.
  Tên chiêu đang có hiện dưới thanh máu. Dùng xong sẽ ra một chiêu mới ngẫu nhiên.
- Đang đỡ đòn (quay mặt về phía đối thủ): đòn thường không mất máu, chiêu đặc biệt mất một nửa.
- Chiêu tối thượng: chưa làm (điều kiện mở chưa chốt).

Số "fps" ở giữa trên cùng cho biết game chạy mượt đến đâu (60 là mượt nhất).

## Các giai đoạn

- [x] Giai đoạn 1: hai người que đánh nhau được, thanh máu, thắng thua.
- [x] Điều khiển mới: joystick + nút chiêu, đỡ đòn, chiêu đặc biệt ngẫu nhiên (tạm thời).
- [ ] Nhân vật JoJo và Stand riêng, chiêu tối thượng
- [ ] Đấu với máy
- [ ] Chơi offline (PWA), đưa lên GitHub Pages
- [ ] Đóng gói Android bằng Capacitor
