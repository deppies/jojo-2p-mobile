# Bộ chiêu các nhân vật

Bản tóm tắt để tra nhanh. Số liệu gốc nằm trong `src/characters.js`; đổi chiêu thì sửa cả file này.
Cập nhật lần cuối: 2026-12-20.

| Nhân vật | Stand | Lối đánh | Tình trạng |
|---|---|---|---|
| Viviano Westwood | Planet Waves | Vật túm, khóa mục tiêu | Xong, người dùng sẽ sửa sau |
| Sale | Kraft Work | Cận chiến, ghim và phản đòn | Xong |
| Ringo Roadagain | Mandom | Tay súng giữ khoảng cách, tua thời gian để sửa sai | Xong |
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
Tự bắn, tự đỡ. Mandom chỉ hiện khi tua thời gian. Lối chơi: dùng súng giữ khoảng cách, tua thời gian để sửa sai lầm.

| Chiêu | Sát thương | Cách hoạt động |
|---|---|---|
| **Second Chance** (nội tại, 1 lần mỗi trận) | – | Ringo chết vì bất cứ lý do gì thì cả trận tự tua về 6 giây trước, rồi hắn miễn đòn 1 giây. Vừa tua bằng Six Second Rewind vẫn dùng được. Trận chưa đủ 6 giây thì tua về lúc đầu trận. Tua lại không lấy lại được lượt dùng. |
| **Quick Draw** (thường, hồi 2 giây) | 10 | Rút Colt (0,23 giây), đứng yên ngắm 0,5 giây rồi bắn, ngắm bằng joystick. Trúng chỉ mất máu, không khựng, không ngã. Bị đánh trước khi bắn thì mất phát bắn. |
| **Six Second Rewind** | – | Vặn đồng hồ 0,4 giây, rồi cả trận (máu, vị trí, đạn) quay về 6 giây trước. |
| **Self Defense** | 6 + 12 | Vồ tới túm áo (tầm khoảng 1 sải tay, túm qua cả thế đỡ và Stand), đá vào bụng cho gập người, nện báng súng vào gáy: bất tỉnh 1 giây (KNOCKED OUT!). Vồ hụt thì khựng 0,42 giây; Ringo bị đánh giữa chừng thì tuột tay. |
| **Deadeye** | 32 | Đứng yên, hai tay ghì súng. Đối thủ vào tầm 480 (khoảng 1/3 màn hình) thì bị khóa: ống ngắm hiện trên đầu, to dần trong 1,2 giây rồi súng nổ, đạn bám theo đầu nên chạy ra ngoài tầm vẫn trúng. Thoát bằng cách đánh Ringo (mất phát bắn), đỡ, hoặc nấp sau vách. Không ai vào tầm trong 1,8 giây thì Ringo cất súng, không bắn, chiêu hồi còn 2 giây. |

Tương tác:
- Sale đang Kinetic Guard mà bị túm thì Ringo bị ghim; Sale ghim được đạn Deadeye như đạn thường.
- Người vừa bị nện bất tỉnh được miễn đòn tới lúc tỉnh dậy + 0,3 giây, theo luật chống stun lock chung.
