# Bộ chiêu các nhân vật

Bản tóm tắt để tra nhanh. Số liệu gốc nằm trong `src/characters.js`; đổi chiêu thì sửa cả file này.
Cập nhật lần cuối: 2026-12-20.

| Nhân vật | Stand | Lối đánh | Tình trạng |
|---|---|---|---|
| Viviano Westwood | Planet Waves | Gọi thiên thạch rơi chậm, giữ hoặc đẩy đối thủ vào | Xong |
| Sale | Kraft Work | Cận chiến, ghim và phản đòn | Xong |
| Ringo Roadagain | Mandom | Tay súng, tua thời gian | Xong |
| N'Doul | Geb | – | Chưa duyệt chiêu, tạm dùng cú đấm chung |
| Secco | Oasis | – | Chưa duyệt chiêu, tạm dùng cú đấm chung |

Chiêu tối thượng: chưa nhân vật nào có.

## Cách dùng chung
- **Chiêu thường:** chạm nhanh nút chiêu.
- **Chiêu đặc biệt:** giữ nút 0,25 giây, hồi 8 giây. Dùng xong thì bốc ngẫu nhiên chiêu kế tiếp trong bộ.
- **Rút hồi chiêu:** mỗi chiêu thường trúng rút 1 giây hồi chiêu đặc biệt (bị đỡ: 0,35 giây).

## Viviano Westwood (Planet Waves)
Tự đánh, tự đỡ. Stand chỉ hiện khi gọi thiên thạch. Chỉ miễn nhiễm thiên thạch của chính mình: hai Westwood đấu nhau thì đánh trúng nhau được.

| Chiêu | Sát thương | Cách hoạt động |
|---|---|---|
| **Cell Lock** (thường, hồi 2,5 giây) | 4 + 7 | Lao một quãng ngắn tới kẹp cổ, ghì 0,7 giây rồi quật ra. Đỡ và né được, hụt thì khựng. |
| **Meteor Shower** | 5 viên × 5, viên cuối 10 | Gọi 0,7 giây, thiên thạch rơi chậm, tới nơi sau khoảng 1,7 giây nữa. Lượn từ phía sau đối thủ về Westwood. Năm viên đầu làm khựng, viên cuối hất văng. |
| **Giant Meteor** | 40 | Gọi 1,1 giây. Một viên to gấp 10 lần bay thẳng từ điểm ngẫu nhiên trên trời về chỗ Westwood đang đứng, mất 3,2 giây. Không có dấu báo trước. |
| **Baton Strike** | 10 | Rút dùi cui vung ngang, đối thủ trượt lùi thẳng về sau. Đang trượt vẫn bị thiên thạch đánh trúng. Đỡ được thì trượt gần nửa quãng. |

Thứ tự chiêu: gọi thiên thạch xong thì chiêu kế tiếp luôn là Baton Strike, chỉ hồi 1,6 giây (sau Meteor Shower) hoặc 2,2 giây (sau Giant Meteor). Sau Baton Strike hồi 8 giây như thường rồi bốc ngẫu nhiên một chiêu thiên thạch.

Đang gọi mà bị đánh văng, bị ghim cứng hay bị khóa cổ thì mất thiên thạch; đòn nhẹ không cắt được.

Kết hợp: đang khóa Cell Lock vẫn tung được chiêu đặc biệt.
- Meteor Shower: ghì luôn tới khi thiên thạch tới.
- Giant Meteor: ghì tới lúc gọi xong rồi quật ra, phải giữ hoặc đẩy thêm lần nữa.
- Baton Strike: buông ra đánh ngay.

## Sale (Kraft Work)
Stand cận chiến: Kraft Work đứng trước đánh và đỡ thay Sale.

| Chiêu | Sát thương | Cách hoạt động |
|---|---|---|
| **Lock Punch** (thường, hồi 3 giây) | 9 | Chân đối thủ dính đất 2 giây (STUCK!): không đi, không nhảy, vẫn đánh và đỡ được. |
| **Pebble Trap** | 6 mỗi viên, cộng lực đấm | Ghim 4 viên sỏi giữa trời 20 giây, xếp chéo lên. Sale leo được, đối thủ bị chặn; chạm vào không mất máu. Đấm vào một viên thì nó bay vào đối thủ. |
| **Tap Shot** | 18 | Gõ 4 cú nạp lực vào viên đạn rồi bắn. Bị đánh lúc đang gõ thì đạn rơi. |
| **Kinetic Guard** | – | Thủ thế 0,8 giây. Đạn chạm vào bị ghim 10 giây và thành của Sale. Kẻ đánh cận chiến bị ghim cứng 2,5 giây, Sale chỉ chịu 20% sát thương. |

Cơ chế ghim:
- Lock Punch trúng đạn hay thiên thạch thì ghim nó lại 10 giây.
- Đấm thêm một cú vào vật đang ghim thì nó bay vào đối thủ, cộng 8 sát thương (tối đa 28).
- Thiên thạch bị đấm trả gây sát thương được cho cả Westwood.
- Hết thời gian ghim thì vật rơi xuống; rơi trúng người gây sát thương nhỏ.
- Người bị ghim cứng thì trúng phát thứ hai mới văng.

## Ringo Roadagain (Mandom)
Tự bắn, tự đỡ. Mandom chỉ hiện khi tua thời gian.

| Chiêu | Sát thương | Cách hoạt động |
|---|---|---|
| **Quick Draw** (thường, hồi 2 giây) | 10 | Rút Colt bắn một phát sau 0,23 giây, ngắm bằng joystick. Bị đánh lúc đang rút thì mất phát bắn. |
| **Six Second Rewind** | – | Vặn đồng hồ 0,4 giây, rồi cả trận (máu, vị trí, đạn) quay về 6 giây trước. |
| **Fair Duel** | 6 + 6 + 11 | Cúi chào, nhảy lùi, rồi bắn liền 3 phát. Bị đánh trúng giữa chừng thì mất các phát còn lại. |
| **Turn of the Watch** | – | Đánh dấu thời điểm hiện tại. Trong 6 giây sau, giữ nút 0,25 giây là tua về lúc đó, không cần hồi chiêu. Hết 6 giây thì tự tua. Đối thủ không thấy dấu hiệu gì. |
