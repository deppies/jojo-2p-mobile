# Bộ chiêu các nhân vật

Bản tóm tắt để tra nhanh. Số liệu gốc nằm trong khối `TUNE` đầu mỗi file `src/moves/<tên>.js`; đổi chiêu thì sửa cả file này.
Cập nhật lần cuối: 2026-12-20.

| Nhân vật | Stand | Lối đánh | Tình trạng |
|---|---|---|---|
| Viviano Westwood | Planet Waves | Gọi thiên thạch rơi chậm, giữ hoặc đẩy đối thủ vào | Xong |
| Sale | Kraft Work | Ghim vật bay rồi gõ bắn trả, đặt bẫy | Xong |
| Ringo Roadagain | Mandom | Tay súng giữ khoảng cách, tua thời gian để sửa sai | Xong |
| Secco | Oasis | – | Chưa duyệt chiêu, tạm dùng cú đấm chung |

Chiêu tối thượng: chưa nhân vật nào có.

## Cách dùng chung
- **Chiêu thường:** kéo joystick rồi thả, đánh về hướng vừa kéo.
- **Chiêu đặc biệt:** bấm nút chiêu là tung chiêu đang chọn (ô 1 2 3 dưới tên). Nút ⇄ trên joystick đổi sang chiêu kế tiếp 1 → 2 → 3 → 1.
- **Không có đỡ đòn.**
- **Hồi chiêu:** mỗi chiêu hồi riêng 8 giây từ lúc tung (chiêu nào có cooldown trong TUNE thì theo số đó), chỉ theo thời gian.

## Viviano Westwood (Planet Waves)
Tự đánh. Stand chỉ hiện khi gọi thiên thạch. Chỉ miễn nhiễm thiên thạch của chính mình: hai Westwood đấu nhau thì đánh trúng nhau được.

| Chiêu | Sát thương | Cách hoạt động |
|---|---|---|
| **Cell Lock** (thường, hồi 2,5 giây) | 4 + 7 | Lao một quãng ngắn tới kẹp cổ, ghì 0,7 giây rồi quật ra. Đỡ và né được, hụt thì khựng. |
| **Meteor Shower** | 5 viên × 5, viên cuối 10 | Gọi 0,7 giây rồi đi lại bình thường. 4 giây sau khi tung chiêu thiên thạch mới hiện ra, nhắm chỗ đối thủ đứng lúc đó, rơi khoảng 1,7 giây. Lượn từ phía sau đối thủ về Westwood. Năm viên đầu làm khựng, viên cuối hất văng. |
| **Giant Meteor** | 40 | Gọi 1,1 giây rồi đi lại bình thường. 6 giây sau khi tung chiêu mới hiện một viên to gấp 10 lần, bay thẳng từ điểm ngẫu nhiên trên trời về chỗ Westwood đứng lúc đó, mất 3,2 giây. Không có dấu báo trước. |
| **Baton Strike** | 10 | Rút dùi cui vung ngang, đối thủ trượt lùi thẳng về sau. Đang trượt vẫn bị thiên thạch đánh trúng. |

Thứ tự ô: 1 Meteor Shower, 2 Giant Meteor, 3 Baton Strike; mỗi chiêu hồi 8 giây như mọi nhân vật.

Đang gọi mà bị đánh văng, bị ghim cứng hay bị khóa cổ thì mất thiên thạch; đòn nhẹ không cắt được.

Kết hợp: đang khóa Cell Lock vẫn tung được chiêu đặc biệt.
- Meteor Shower: ghì 3,2 giây rồi quật ra; lúc đó thiên thạch chưa hiện, phải giữ hoặc đẩy thêm lần nữa.
- Giant Meteor: ghì tới lúc gọi xong rồi quật ra, phải giữ hoặc đẩy thêm lần nữa.
- Baton Strike: buông ra đánh ngay.

## Sale (Kraft Work)
Stand cận chiến: Kraft Work đứng trước đánh thay Sale. Lối chơi: ghim vật bay giữa trời, rồi gõ cho nó bay vào đối thủ.

| Chiêu | Sát thương | Cách hoạt động |
|---|---|---|
| **Nội tại** | vật đó + 14 (tối đa 40) | Đứng cách vật đang bị ghim dưới 180 thì Kraft Work tự gõ chậm 4 cú trong 1 giây rồi bắn vào đối thủ. Bỏ dở (đi xa, bị đánh) thì quay lại gõ tiếp. Sỏi thì không gõ. |
| **Kinetic Touch** (thường, hồi 2,4 giây) | – | Chạm đạn hay thiên thạch thì ghim nó 10 giây; chạm vật đang bị ghim thì bắn đi ngay. Không đẩy joystick thì với tới vật bay gần nhất; không có vật bay nào trong tầm thì tự đặt bẫy xuống đất ngay dưới chân Sale (đang nhảy cũng được). **Không đánh được người**: chạm đối thủ hay Stand của họ thì không có tác dụng gì. Nhắm joystick vào đất, tường hay bục (trong tầm 200) thì đặt bẫy vô hình 4 giây. |
| **Pebble Throw** | – | Ném 4 viên sỏi ghim giữa trời 20 giây thành bậc thang chéo lên. Sale leo được, đối thủ bị chặn. Không gõ bắn đi được. |
| **Tap Shot** | 18 | Đưa viên đạn lên ghim trước mặt, gõ 4 cú rồi bắn (khoảng 1 giây). Bị đánh giữa chừng thì đạn vẫn bị ghim; quay lại đứng gần là gõ tiếp (bắn ra thành 32). |
| **Kinetic Field** | – | Các vòng sóng xanh lan ra quanh Sale trong 1 giây (bán kính 240). Vật bay của đối thủ chạm sóng thì bị ghim 10 giây, thành của Sale. Vẫn đi lại được, bị choáng thì tắt. |

Bẫy Kinetic Touch:
- Không có dấu hiệu gì. Đối thủ chạm phần nào vào bẫy (một bàn chân, một bàn tay, hoặc đầu) thì chỉ đúng phần đó bị ghim tại điểm chạm 2 giây (LOCKED!) và chuyển xanh; không khóa cả chân, cả tay hay cả người.
- Phần bị ghim (cả cẳng chân hay cẳng tay đó) kẹt cứng tại chỗ. Đẩy joystick thì cả người còn lại vẫn cố đi: giằng, lắc qua lắc lại quanh chỗ kẹt, chân kia vẫn bước, nhưng không thoát ra được. Không nhảy, không trèo, không quay người; vẫn đánh được. Bị đánh văng cũng không kéo ra được.
- Đẩy joystick hướng nào thì ưu tiên đặt hướng đó: có vách hay tường bên cạnh (kể cả vách thấp, mép màn) thì bẫy nằm trên vách, không rơi xuống chân.
- Mỗi bẫy chỉ bắt một phần rồi hết; đang dính một chỗ thì không dính thêm chỗ khác. Kẻ đang ngã hay đang miễn đòn rơi vào vẫn dính. Bẫy trên bục di chuyển thì đi theo bục.

Cơ chế ghim:
- Thiên thạch bị gõ trả gây sát thương được cho cả Westwood.
- Hết thời gian ghim thì vật rơi xuống; rơi trúng người gây sát thương nhỏ (sỏi thì không).

## Ringo Roadagain (Mandom)
Tự bắn. Mandom chỉ hiện khi tua thời gian. Lối chơi: dùng súng giữ khoảng cách, tua thời gian để sửa sai lầm.

| Chiêu | Sát thương | Cách hoạt động |
|---|---|---|
| **Second Chance** (nội tại, 1 lần mỗi trận) | – | Ringo chết vì bất cứ lý do gì thì cả trận tự tua về 6 giây trước, rồi hắn miễn đòn 1 giây. Vừa tua bằng Six Second Rewind vẫn dùng được. Trận chưa đủ 6 giây thì tua về lúc đầu trận. Tua lại không lấy lại được lượt dùng. |
| **Quick Draw** (thường, hồi 2 giây) | 10 | Rút Colt (0,23 giây), đứng yên ngắm 0,5 giây rồi bắn, ngắm bằng joystick. Trúng chỉ mất máu, không khựng, không ngã. Bị đánh trước khi bắn thì mất phát bắn. |
| **Six Second Rewind** | – | Vặn đồng hồ 0,4 giây, rồi cả trận (máu, vị trí, đạn) quay về 6 giây trước. |
| **Self Defense** | 6 + 12 | Vồ tới túm áo (tầm khoảng 1 sải tay, túm qua cả Stand), đá vào bụng cho gập người, nện báng súng vào gáy: bất tỉnh 1 giây (KNOCKED OUT!). Vồ hụt thì khựng 0,42 giây; Ringo bị đánh giữa chừng thì tuột tay. |
| **Deadeye** | 32 | Đứng yên, hai tay ghì súng. Đối thủ vào tầm 480 (khoảng 1/3 màn hình) thì bị khóa: ống ngắm hiện trên đầu, to dần trong 1,2 giây rồi súng nổ, đạn bám theo đầu nên chạy ra ngoài tầm vẫn trúng. Thoát bằng cách đánh Ringo (mất phát bắn), hoặc nấp sau vách. Không ai vào tầm trong 1,8 giây thì Ringo cất súng, không bắn, chiêu hồi còn 2 giây. |

Tương tác:
- Sale ghim được đạn Deadeye như đạn thường.
- Người vừa bị nện bất tỉnh được miễn đòn tới lúc tỉnh dậy + 0,3 giây, theo luật chống stun lock chung.
