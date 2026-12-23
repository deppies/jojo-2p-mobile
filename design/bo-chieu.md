# Bộ chiêu các nhân vật

Bản tóm tắt để tra nhanh. Số liệu gốc nằm trong khối `TUNE` đầu mỗi file `src/moves/<tên>.js`; đổi chiêu thì sửa cả file này.
Cập nhật lần cuối: 2026-12-23.

| Nhân vật | Stand | Lối đánh | Tình trạng |
|---|---|---|---|
| Viviano Westwood | Planet Waves | Gọi thiên thạch rơi chậm, giữ hoặc đẩy đối thủ vào | Xong |
| Sale | Kraft Work | Ghim vật bay rồi gõ bắn trả, đặt bẫy | Xong |
| Ringo Roadagain | Mandom | Tay súng dám liều, sai thì tua lại | Xong |

Chiêu tối thượng: chưa nhân vật nào có.

## Cách dùng chung
- **Chiêu thường:** kéo joystick rồi thả, đánh về hướng vừa kéo.
- **Chiêu đặc biệt:** bấm nút chiêu là tung chiêu đang chọn (ô 1 2 3 dưới tên). Nút ⇄ trên joystick đổi sang chiêu kế tiếp 1 → 2 → 3 → 1.
- **Không tự nhắm:** không đẩy joystick thì đòn ra thẳng theo hướng mặt; đang ngắm súng cũng không tự xoay theo đối thủ. Chỉ thiên thạch, phát bắn trả True Man's World và nội tại của Sale tự nhắm (bản chất chiêu).
- **Không có đỡ đòn, không có miễn đòn (iframe):** đang bị đánh văng hay choáng vẫn trúng đòn tiếp.
- **Bị đánh bay (đòn mạnh):** văng theo hướng lực: đánh ngang thì bay xa, chếch lên thì bay cao trên trời, đập xuống thì bay thấp; càng ít máu càng bay xa. Không điều khiển được cho tới khi rơi xuống đất 0,18 giây (tối đa khoảng 1,5 giây). Rơi xuống còn đà thì trượt đi. Áp dụng cho mọi đòn không ghi là đòn nhẹ.
- **Bị đẩy lùi, khựng (đòn nhẹ):** không đi, nhảy, đổi chiêu hay ra đòn được cho tới khi hết khựng (đòn nhẹ 0,29 giây).
- **Hồi chiêu:** mỗi chiêu có số hồi riêng (cooldown trong TUNE, đa số là 8 giây, Cell Lock 6 giây, Deadeye 10 giây), tính từ lúc tung, chỉ theo thời gian.

## Viviano Westwood (Planet Waves)
Tự đánh. Stand chỉ hiện khi gọi thiên thạch. Thiên thạch của mình sắp đâm vào mình thì bay chậm dần, nhỏ dần rồi tan thành khói bụi, không chạm người. Chỉ miễn nhiễm thiên thạch của chính mình: hai Westwood đấu nhau thì đánh trúng nhau được.

| Chiêu | Sát thương | Cách hoạt động |
|---|---|---|
| **Baton Strike** (thường, hồi 2,5 giây) | 10 | Rút dùi cui vung ngang, đánh bay đối thủ về sau khoảng 250. Đang bay vẫn bị thiên thạch đánh trúng. |
| **Meteor Shower** | 5 viên × 5, viên cuối 10 | Gọi 0,7 giây rồi đi lại bình thường. 4 giây sau khi tung chiêu thiên thạch mới hiện ra, nhắm chỗ đối thủ đứng lúc đó, rơi khoảng 1,7 giây. Lượn từ phía sau đối thủ về Westwood. Năm viên đầu làm khựng, viên cuối hất văng. |
| **Giant Meteor** | 6 mảnh × 15 (viên to 40) | Gọi 1,1 giây rồi đi lại bình thường. 6 giây sau khi tung chiêu mới hiện một viên to gấp 10 lần, bay thẳng từ điểm ngẫu nhiên trên trời về chỗ Westwood đứng lúc đó, mất 3,2 giây. Bay được 7 phần 10 đường thì viên đá nứt đỏ rồi vỡ tung một phát: 6 mảnh to bắn ra mọi phía cùng lúc rồi rơi xuống (mỗi mảnh 15, làm khựng). Trúng viên to trước khi vỡ thì mất 40. Không có dấu báo trước. |
| **Cell Lock** | 4 + 7 | Lao một quãng ngắn tới kẹp cổ, ghì 3 giây rồi quật ra. Né được, hụt thì khựng. |

Thứ tự ô: 1 Meteor Shower, 2 Giant Meteor, 3 Cell Lock; hai chiêu đầu hồi 8 giây, Cell Lock hồi 6 giây.

Đang gọi mà bị đánh văng, bị ghim cứng hay bị khóa cổ thì mất thiên thạch; đòn nhẹ không cắt được.

Kết hợp: đang khóa Cell Lock vẫn đổi chiêu và tung được chiêu đặc biệt khác. Đánh thường thì không: thả joystick lúc đang khóa không làm tuột tay.
- Meteor Shower: ghì 3,2 giây rồi quật ra; lúc đó thiên thạch chưa hiện, phải giữ hoặc đẩy thêm lần nữa.
- Giant Meteor: ghì tới lúc gọi xong rồi quật ra, phải giữ hoặc đẩy thêm lần nữa.

## Sale (Kraft Work)
Stand cận chiến: Kraft Work đứng trước đánh thay Sale. Lối chơi: ghim vật bay giữa trời, rồi gõ cho nó bay vào đối thủ.

| Chiêu | Sát thương | Cách hoạt động |
|---|---|---|
| **Nội tại** | vật đó + 14 (tối đa 40) | Đứng cách vật đang bị ghim dưới 180 thì Kraft Work tự gõ chậm 4 cú trong 1 giây rồi bắn vào đối thủ. Bỏ dở (đi xa, bị đánh) thì quay lại gõ tiếp. Sỏi thì không gõ. |
| **Kinetic Punch** (thường, hồi 2,4 giây) | 10 | Kraft Work đấm theo hướng ngắm (không đẩy joystick thì đấm thẳng về phía mặt, không tự nhắm). Chạm gì trước thì tính cái đó, một cú một tác dụng. **Người hay Stand** (cách tới khoảng 180): 10 sát thương, đánh bay theo hướng đấm. **Đạn, thiên thạch**: dừng lại, ghim 10 giây; đấm vào vật đang bị ghim thì nó bay vào đối thủ ngay. **Đất, tường, bục** (trong tầm 200): đặt bẫy vô hình 4 giây, tối đa 1 bẫy, đặt bẫy mới thì bẫy cũ mất. |
| **Pebble Throw** | – | Ném 4 viên sỏi ghim giữa trời 20 giây thành bậc thang chéo lên. Sale leo được, đối thủ bị chặn. Không gõ bắn đi được. |
| **Tap Shot** | 18 | Đưa viên đạn lên ghim trước mặt, gõ 4 cú rồi bắn (khoảng 1 giây). Bị đánh giữa chừng thì đạn vẫn bị ghim; quay lại đứng gần là gõ tiếp (bắn ra thành 32). |
| **Kinetic Field** | – | Các vòng sóng xanh lan ra quanh Sale trong 1 giây (bán kính 240). Vật bay của đối thủ chạm sóng thì bị ghim 10 giây, thành của Sale. Vẫn đi lại được, bị choáng thì tắt. |

Bẫy Kinetic Punch:
- Không có dấu hiệu gì. Đối thủ chạm phần nào vào bẫy (một bàn chân, một bàn tay, hoặc đầu) thì chỉ đúng phần đó bị ghim tại điểm chạm 2 giây (LOCKED!) và chuyển xanh; không khóa cả chân, cả tay hay cả người.
- Phần bị ghim (cả cẳng chân hay cẳng tay đó) kẹt cứng tại chỗ. Đẩy joystick thì cả người còn lại vẫn cố đi: giằng, lắc qua lắc lại quanh chỗ kẹt, chân kia vẫn bước, nhưng không thoát ra được. Không nhảy, không trèo, không quay người; vẫn đánh được. Bị đánh văng cũng không kéo ra được.
- Đấm hướng nào thì bẫy nằm ở mặt đất, tường hay bục hướng đó. Đấm ngang mà có vách thấp bên cạnh thì bẫy nằm trên vách (trừ khi đối thủ đang ở ngay phía đó).
- Mỗi bẫy chỉ bắt một phần rồi hết; đang dính một chỗ thì không dính thêm chỗ khác. Kẻ đang bị đánh văng rơi vào vẫn dính. Bẫy trên bục di chuyển thì đi theo bục.

Cơ chế ghim:
- Thiên thạch bị gõ trả gây sát thương được cho cả Westwood.
- Hết thời gian ghim thì vật rơi xuống; rơi trúng người gây sát thương nhỏ (sỏi thì không).

## Ringo Roadagain (Mandom)
Tự bắn. Mandom chỉ hiện khi tua thời gian. Lối chơi: tay súng dám liều, vì sai thì tua lại. Bị áp sát là điểm yếu.

Khẩu Colt có 6 viên, mọi chiêu súng dùng chung (ổ đạn hiện cạnh ô chiêu). Hết đạn thì tự nạp cả ổ trong 4 giây, vẫn đi chậm được. Bấm chiêu súng lúc đó chỉ hiện CLICK!, không mất hồi chiêu.
Đang rút súng hay đang ngắm: đòn nhẹ không cắt được, đòn mạnh, bị ghim cứng hay bị khóa cổ thì mất phát bắn.

| Ô | Chiêu | Sát thương | Hồi | Cách hoạt động |
|---|---|---|---|---|
| – | **Quick Draw** (thường) | 16 | 2 giây | Rút súng, duỗi một tay bắn một phát (nổ sau 0,35 giây), rồi kéo búa. Lúc bắn đi chậm lại. Làm khựng và đẩy lùi. |
| 1 | **Fan the Hammer** | 7 mỗi viên | 8 giây | Bắn hết đạn còn trong ổ, cách nhau 0,11 giây, viên nào cũng hất văng. Xoay hướng bằng joystick. Mỗi viên nòng nảy lên 13 độ (phải kéo joystick ghì xuống) và đẩy Ringo lùi lại, có thể tự rơi vực. |
| 2 | **True Man's World** | 30 | 8 giây | Đứng chờ 1,5 giây. Bị đối thủ gây sát thương (kể cả đạn, thiên thạch, bị túm) thì mất đủ máu nhưng đứng vững, bắn trả ngay một phát tự nhắm. Bẫy map và đòn cột Super Fly dội về không tính. Hết máu thì thua, không bắn trả. Không ai đánh thì đứng hở 0,45 giây. |
| 3 | **Deadeye** | 16 tới 45 | 10 giây | Đứng yên ngắm bằng joystick, bấm nút chiêu lần nữa để bắn. Ngắm đủ 1,5 giây thì đau hết mức, quá 4 giây thì tự bắn. Trượt thì đứng hở 1 giây. Không có dấu hiệu báo trước. |
| 4 | **Six Second Rewind** | – | 8 giây | Vặn đồng hồ 0,4 giây rồi cả trận (máu, vị trí, đạn, hồi chiêu, đạn trong ổ) quay về đúng 6 giây trước. Bị đánh giữa chừng vẫn tua, chỉ chết mới cản được. |

Tương tác:
- Sale ghim được mọi viên đạn của Ringo; cột Super Fly dội lại được.
- Không còn tự cứu khi chết (Second Chance đã bỏ 2026-12-23): muốn sống thì phải tua trước khi hết máu.
