# Bộ chiêu các nhân vật

Bản tóm tắt để tra nhanh. Số liệu gốc nằm trong khối `TUNE` đầu mỗi file `src/moves/<tên>.js`; đổi chiêu thì sửa cả file này.
Cập nhật lần cuối: 2026-12-23.

| Nhân vật | Stand | Lối đánh | Tình trạng |
|---|---|---|---|
| Viviano Westwood | Planet Waves | Lính gác vật lộn: túm, khoá, đá đối thủ vào đường bay của thiên thạch | Xong |
| Sale | Kraft Work | Phản đòn, áp sát: bắt vật bay, gõ nạp lực, thả trả đồng loạt; đặt bẫy | Xong |
| Ringo Roadagain | Mandom | Tay súng dám liều, sai thì tua lại | Xong |

Chiêu tối thượng: chưa nhân vật nào có.

## Cách dùng chung
- **Chiêu thường:** kéo joystick rồi thả, đánh về hướng vừa kéo.
- **Chiêu đặc biệt:** bấm nút chiêu là tung chiêu đang chọn (ô 1 2 3 dưới tên). Nút ⇄ trên joystick đổi sang chiêu kế tiếp 1 → 2 → 3 → 1.
- **Không tự nhắm:** không đẩy joystick thì đòn ra thẳng theo hướng mặt; đang ngắm súng cũng không tự xoay theo đối thủ. Thiên thạch luôn bay về Westwood (người chơi chọn hướng nó tới). Chỉ phát bắn trả True Man's World của Ringo, Tap Shot và nội tại gõ của Sale tự nhắm.
- **Không có đỡ đòn, không có miễn đòn (iframe):** đang bị đánh văng hay choáng vẫn trúng đòn tiếp.
- **Bị đánh bay (đòn mạnh):** văng theo hướng lực: đánh ngang thì bay xa, chếch lên thì bay cao trên trời, đập xuống thì bay thấp; càng ít máu càng bay xa. Không điều khiển được cho tới khi rơi xuống đất 0,18 giây (tối đa khoảng 1,5 giây). Rơi xuống còn đà thì trượt đi. Áp dụng cho mọi đòn không ghi là đòn nhẹ.
- **Bị đẩy lùi, khựng (đòn nhẹ):** không đi, nhảy, đổi chiêu hay ra đòn được cho tới khi hết khựng (đòn nhẹ 0,29 giây).
- **Hồi chiêu:** mỗi chiêu có số hồi riêng (cooldown trong TUNE, đa số là 8 giây; Westwood 12, 6, 5, 8 giây; Sale 8, 1, 15, 8 giây; Deadeye 10 giây; Six Second Rewind 6 giây tính từ lúc tua xong), tính từ lúc tung, chỉ theo thời gian.

## Viviano Westwood (Planet Waves)
Tự đánh. Stand chỉ hiện khi gọi thiên thạch. Tay để giữ, quăng, đá đối thủ; sát thương chính là vài viên thiên thạch nặng. Khắc tinh: kẻ nhanh, khó giữ.

| Ô | Chiêu | Sát thương | Hồi | Cách hoạt động |
|---|---|---|---|---|
| – | **Guard Toss** (thường) | 4 | 2,5 giây | Vươn tay túm theo hướng joystick, túm được thì ghì 1 giây, nhấc vòng qua đầu lấy đà rồi quăng. Đang giữ thì đẩy joystick để đổi hướng ném (có mũi tên chỉ); không đẩy thì ném theo hướng đã túm. Hụt thì hở lâu (khoảng 0,6 giây). |
| 1 | **Deadlock** | 6 | 12 giây | Không lao, phải đứng sát. Khoá cổ từ sau lưng 6 giây rồi quật ra; đối thủ lắc joystick liên tục thì còn 4 giây. Đang khoá chỉ gọi được thiên thạch. Hụt thì hở ngắn. |
| 2 | **Boot Kick** | 25 | 6 giây | Đá, luôn hất đối thủ chéo lên trời. |
| 3 | **Meteor Call** | 45 | 5 giây | Gọi một viên thiên thạch. Gặp bục hay vách thì nổ, nên đối thủ núp được. |
| 4 | **Giant Meteor** | 60 | 8 giây | Viên to hơn, xuyên qua bục và vách. |

Gọi thiên thạch: bấm nút rồi giữ joystick xoay hướng nó sẽ tới, buông ra là gọi (không tính là đánh thường). Không đẩy joystick thì nó tới từ thẳng trên đầu. Đứng yên lúc chọn, giữ bao lâu cũng được; bị đánh văng hay bị giữ vẫn chọn tiếp, chỉ chết mới mất.
- 3 giây sau khi buông thì tới nơi. Nó bám theo Westwood, nửa giây cuối mới khoá đường bay.
- Không có mũi tên chỉ hướng, Planet Waves luôn chỉ thẳng lên trời. Khoảng 1 giây trước khi tới có một đốm sáng nhỏ ở xa, rồi nó vụt tới thành vệt trắng, trúng người mới bùng lửa.
- Tới sát Westwood thì tan. Đâm xuống đất thì nổ nhỏ, không gây sát thương. Có thể có hai viên cùng lúc trên trời.
- Hai Westwood đấu nhau thì trúng thiên thạch của nhau.

Kết hợp: đang khoá Deadlock, gọi thiên thạch từ phía đối thủ (trước mặt); từ sau lưng thì nó tan trước khi tới. Người bị khoá trúng thiên thạch vẫn bị giữ tới hết giờ. Khoá rồi trúng cả hai viên: 60 + 45 + 6 = 111.

## Sale (Kraft Work)
Stand cận chiến: Kraft Work đứng trước đánh thay Sale. Kẻ phản đòn, áp sát: bắt vật bay, gõ nạp lực, rồi thả trả. Khắc tinh: kẻ cận chiến mạnh, và bị dồn nhiều đòn một lúc.

| Ô | Chiêu | Sát thương | Hồi | Cách hoạt động |
|---|---|---|---|---|
| – | **Kinetic Punch** (thường) | 10 | 2,4 giây | Đấm thẳng, gọn, tầm khoảng 180, một cú một tác dụng. Trúng người: hất văng. Trúng vật bay: ghim lại, kể cả thiên thạch khổng lồ. Trúng vật đang ghim: tính một cú gõ và đổi hướng bay theo hướng đấm. Trúng đất, tường, bục: đặt bẫy vô hình 4 giây, tối đa 1 bẫy. |
| 1 | **Kinetic Barrage** | 30 | 8 giây | Đấm liên hoàn 2 giây (15 cú, mỗi cú 2), đi chậm. Trúng rồi thì đối thủ không thoát ra được, cú cuối hất văng. Chặn mọi vật bay trong tầm và gõ nhanh vật đang ghim. Chỉ đòn mạnh cắt được. |
| 2 | **Release** | theo vật | 1 giây | Kraft Work đứng sau lưng búng tay: mọi vật đang ghim trên cả map cùng bay đi, chưa gõ thì rơi xuống. Đang bị đánh hay bị khoá vẫn dùng được, miễn là đã chọn sẵn ô này. Không có gì để thả thì không mất hồi chiêu. |
| 3 | **Tap Shot** | 50 | 15 giây | Đứng yên gõ nhẹ 3 giây, rồi đạn nổ và bay rất nhanh. Tự nhắm, chốt hướng đúng lúc bắn. Bị đánh giữa chừng thì viên đạn vẫn đứng đó, giữ lực đã gõ. |
| 4 | **Rubble Lock** | 12 mỗi viên | 8 giây | Đấm đất, 5 viên đá bật lên, đứng thành vòm trên đầu Sale 10 giây. Đá rắn, cản đối thủ và vật bay của họ. Release hay hết giờ thì rơi xuống. Không trúng Sale. |

Nội tại:
- **Tự gõ:** đứng cách vật đang ghim dưới 180 thì Kraft Work gõ, 1 giây là đầy, đầy vật này mới sang vật kia.
- **Thân chặn đạn:** vật bay trúng người Sale thì bớt 30% sát thương và bị ghim ngay tại đó. Sale vẫn bị đẩy lùi.

Luật ghim:
- Chỉ Release mới làm vật bay đi. Gõ đầy thì trả đúng sát thương gốc, gõ dở thì yếu hơn theo tỉ lệ.
- Bay về phía đối thủ đứng lúc gõ cú cuối, nên đối thủ chạy đi thì có thể trượt. Đã đấm chỉnh hướng thì giữ hướng đấm.
- Đối thủ chỉ thấy vật xanh lên, không thấy lực hay hướng.
- Hết 10 giây thì rơi; rơi trúng người đau nhẹ (đá thì đủ 12).
- Thiên thạch bị trả gây sát thương được cho cả Westwood.
- Thiên thạch khổng lồ đập vỡ đá Rubble Lock mà đi tiếp.

Bẫy Kinetic Punch:
- Không có dấu hiệu gì. Đối thủ chạm phần nào vào bẫy (một bàn chân, một bàn tay, hoặc đầu) thì chỉ đúng phần đó bị ghim 2 giây (LOCKED!) và chuyển xanh.
- Người còn lại vẫn giằng, lắc quanh chỗ kẹt. Không nhảy, không trèo, không quay người; vẫn đánh được. Bị đánh văng cũng không kéo ra được.
- Đấm ngang mà có vách thấp bên cạnh thì bẫy nằm trên vách (trừ khi đối thủ đang ở ngay phía đó).
- Mỗi bẫy bắt một phần rồi hết; đang dính một chỗ thì không dính thêm. Bẫy trên bục di chuyển thì đi theo bục.

## Ringo Roadagain (Mandom)
Tự bắn. Mandom chỉ hiện khi tua thời gian. Lối chơi: tay súng dám liều, vì sai thì tua lại. Bị áp sát là điểm yếu.

Khẩu Colt có 6 viên, mọi chiêu súng dùng chung (ổ đạn hiện cạnh ô chiêu). Hết đạn thì tự nạp cả ổ trong 4 giây, vẫn đi chậm được. Bấm chiêu súng lúc đó chỉ hiện CLICK!, không mất hồi chiêu.
Đang rút súng hay đang ngắm: đòn nhẹ không cắt được, đòn mạnh, bị ghim cứng hay bị khóa cổ thì mất phát bắn.

| Ô | Chiêu | Sát thương | Hồi | Cách hoạt động |
|---|---|---|---|---|
| – | **Quick Draw** (thường) | 16 | 2 giây | Rút súng, duỗi một tay bắn một phát (nổ sau 0,35 giây), rồi kéo búa. Lúc bắn đi chậm lại. Làm khựng và đẩy lùi đối thủ. Súng giật mạnh, đẩy Ringo lùi khoảng nửa bước. |
| 1 | **Fan the Hammer** | 7 mỗi viên | 8 giây | Bắn hết đạn còn trong ổ, cách nhau 0,11 giây, viên nào cũng hất văng. Đang đẩy joystick về hướng nào thì mọi viên bay đúng hướng đó, vẫn xoay được giữa chừng. Không đẩy thì mỗi viên nòng nảy nhẹ lên 4 độ (tối đa 16). Mỗi viên đẩy Ringo lùi một chút. |
| 2 | **True Man's World** | 30 | 8 giây | Đứng chờ 1,5 giây. Bị đối thủ gây sát thương (kể cả đạn, thiên thạch, bị túm) thì mất đủ máu nhưng đứng vững, bắn trả ngay một phát tự nhắm. Bẫy map và đòn cột Super Fly dội về không tính. Hết máu thì thua, không bắn trả. Không ai đánh thì đứng hở 0,45 giây. |
| 3 | **Deadeye** | 16 tới 45 | 10 giây | Đứng yên ngắm bằng joystick, bấm nút chiêu lần nữa để bắn. Ngắm đủ 1,5 giây thì đau hết mức, quá 4 giây thì tự bắn. Trượt thì đứng hở 1 giây. Không có dấu hiệu báo trước. |
| 4 | **Six Second Rewind** | – | 6 giây, tính từ lúc tua xong | Vặn đồng hồ 0,4 giây rồi cả trận (máu, vị trí, đạn, hồi chiêu, đạn trong ổ) quay về đúng 6 giây trước. Tua bao nhiêu lần cũng được nhưng không bao giờ lùi quá mốc vừa tua về; MENACING không rút hồi chiêu này. Bị đánh giữa chừng vẫn tua, chỉ chết mới cản được. |

Tương tác:
- Trúng đạn thì tóe máu (cả Tap Shot của Sale và súng của Van Gogh), chỉ để nhìn.
- Sale ghim được mọi viên đạn của Ringo; cột Super Fly dội lại được.
- Không còn tự cứu khi chết (Second Chance đã bỏ 2026-12-23): muốn sống thì phải tua trước khi hết máu.
