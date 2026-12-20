# Bộ chiêu các nhân vật

Bản tóm tắt để tra nhanh. Số liệu gốc nằm trong `src/characters.js`; đổi chiêu thì sửa cả file này.
Cập nhật lần cuối: 2026-12-20.

| Nhân vật | Stand | Lối đánh | Tình trạng |
|---|---|---|---|
| Viviano Westwood | Planet Waves | Vật túm, khóa mục tiêu | Xong, người dùng sẽ sửa sau |
| Sale | Kraft Work | Ghim vật bay rồi gõ bắn trả, đặt bẫy | Xong |
| Ringo Roadagain | Mandom | Tay súng, tua thời gian | Xong |
| N'Doul | Geb | – | Chưa duyệt chiêu, tạm dùng cú đấm chung |
| Secco | Oasis | – | Chưa duyệt chiêu, tạm dùng cú đấm chung |

Chiêu tối thượng: chưa nhân vật nào có.

## Cách dùng chung
- **Chiêu thường:** chạm nhanh nút chiêu.
- **Chiêu đặc biệt:** giữ nút 0,5 giây, hồi 8 giây. Dùng xong thì bốc ngẫu nhiên chiêu kế tiếp trong bộ.
- **Rút hồi chiêu:** mỗi chiêu thường trúng rút 1 giây hồi chiêu đặc biệt (bị đỡ: 0,35 giây).

## Viviano Westwood (Planet Waves)
Tự đánh, tự đỡ. Stand chỉ hiện khi gọi thiên thạch. Miễn nhiễm thiên thạch của mình.

| Chiêu | Sát thương | Cách hoạt động |
|---|---|---|
| **Cell Lock** (thường, hồi 2,5 giây) | 4 + 7 | Lao tới kẹp cổ, ghì 0,7 giây rồi quật ra. Đỡ và né được, hụt thì khựng. |
| **Meteor Shower** | 5 viên × 4, viên cuối 8 | Thiên thạch lượn từ phía sau đối thủ về Westwood. Năm viên đầu làm khựng, viên cuối hất văng. Ra khỏi đường bay thì né được. |
| **Meteor Grip** | 20 | Khóa cổ bằng hai tay, túm qua cả Stand và thế đỡ, rồi gọi một thiên thạch to lao xuyên qua người bị khóa. |
| **Sky Kick** | 16 | Đá hất đối thủ bay thẳng lên trời. |

Kết hợp: đang khóa Cell Lock vẫn tung được chiêu đặc biệt.
- Meteor Shower: ghì thêm tới khi thiên thạch tới.
- Meteor Grip: khóa luôn, không cần vồ.
- Sky Kick: buông ra đá ngay.

## Sale (Kraft Work)
Stand cận chiến: Kraft Work đứng trước đánh và đỡ thay Sale. Lối chơi: ghim vật bay giữa trời, rồi gõ cho nó bay vào đối thủ.

| Chiêu | Sát thương | Cách hoạt động |
|---|---|---|
| **Nội tại** | vật đó + 14 (tối đa 40) | Đứng cách vật đang bị ghim dưới 180 thì Kraft Work tự gõ chậm 4 cú trong 1 giây rồi bắn vào đối thủ. Bỏ dở (đi xa, bị đánh, đỡ) thì quay lại gõ tiếp. Sỏi thì không gõ. |
| **Kinetic Touch** (thường, hồi 2,4 giây) | – | Chạm đạn hay thiên thạch thì ghim nó 10 giây; chạm vật đang bị ghim thì bắn đi ngay. Không đẩy joystick thì với tới vật bay gần nhất; không có vật bay nào trong tầm thì tự đặt bẫy xuống đất ngay dưới chân Sale (đang nhảy cũng được). **Không đánh được người**: chạm đối thủ hay Stand của họ thì không có tác dụng gì. Nhắm joystick vào đất, tường hay bục (trong tầm 200) thì đặt bẫy vô hình 4 giây. |
| **Pebble Throw** | – | Ném 4 viên sỏi ghim giữa trời 20 giây thành bậc thang chéo lên. Sale leo được, đối thủ bị chặn. Không gõ bắn đi được. |
| **Tap Shot** | 18 | Đưa viên đạn lên ghim trước mặt, gõ 4 cú rồi bắn (khoảng 1 giây). Bị đánh giữa chừng thì đạn vẫn bị ghim; quay lại đứng gần là gõ tiếp (bắn ra thành 32). |
| **Kinetic Field** | – | Các vòng sóng xanh lan ra quanh Sale trong 1 giây (bán kính 240). Vật bay của đối thủ chạm sóng thì bị ghim 10 giây, thành của Sale. Vẫn đi lại được, bị choáng thì tắt. |

Bẫy Kinetic Touch:
- Không có dấu hiệu gì. Đối thủ chạm phần nào vào bẫy (một bàn chân, một bàn tay, hoặc đầu) thì chỉ đúng phần đó bị ghim tại điểm chạm 2 giây (LOCKED!) và chuyển xanh; không khóa cả chân, cả tay hay cả người.
- Phần bị ghim (cả cẳng chân hay cẳng tay đó) kẹt cứng tại chỗ. Đẩy joystick thì cả người còn lại vẫn cố đi: giằng, lắc qua lắc lại quanh chỗ kẹt, chân kia vẫn bước, nhưng không thoát ra được. Không nhảy, không trèo, không quay người; vẫn đánh và đỡ được. Bị đánh văng cũng không kéo ra được.
- Đẩy joystick hướng nào thì ưu tiên đặt hướng đó: có vách hay tường bên cạnh (kể cả vách thấp, mép màn) thì bẫy nằm trên vách, không rơi xuống chân.
- Mỗi bẫy chỉ bắt một phần rồi hết; đang dính một chỗ thì không dính thêm chỗ khác. Kẻ đang ngã hay đang miễn đòn rơi vào vẫn dính. Bẫy trên bục di chuyển thì đi theo bục.

Cơ chế ghim:
- Thiên thạch bị gõ trả gây sát thương được cho cả Westwood.
- Hết thời gian ghim thì vật rơi xuống; rơi trúng người gây sát thương nhỏ (sỏi thì không).

## Ringo Roadagain (Mandom)
Tự bắn, tự đỡ. Mandom chỉ hiện khi tua thời gian.

| Chiêu | Sát thương | Cách hoạt động |
|---|---|---|
| **Quick Draw** (thường, hồi 2 giây) | 10 | Rút Colt bắn một phát sau 0,23 giây, ngắm bằng joystick. Bị đánh lúc đang rút thì mất phát bắn. |
| **Six Second Rewind** | – | Vặn đồng hồ 0,4 giây, rồi cả trận (máu, vị trí, đạn) quay về 6 giây trước. |
| **Fair Duel** | 6 + 6 + 11 | Cúi chào, nhảy lùi, rồi bắn liền 3 phát. Bị đánh trúng giữa chừng thì mất các phát còn lại. |
| **Turn of the Watch** | – | Đánh dấu thời điểm hiện tại. Trong 6 giây sau, giữ nút 0,5 giây là tua về lúc đó, không cần hồi chiêu. Hết 6 giây thì tự tua. Đối thủ không thấy dấu hiệu gì. |
