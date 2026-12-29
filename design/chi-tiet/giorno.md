# Giorno Giovanna (Phần 5), Stand Gold Experience

Bộ chiêu bàn với người dùng 2026-12-26 (5 vòng hỏi), đã viết mã (src/moves/giorno.js); làm lại 2026-12-29, xem mục cuối. Tư liệu wiki: design/ghi-chu/giorno.md. Hình: src/figures/stick/giorno.js, cá, cây, rắn: src/figures/stick/giornolife.js. Nghĩa các từ Sinh vật, Dội đòn, Tách hồn: GLOSSARY.md.

## Lối chơi
Cận chiến: dụ đối thủ đánh nhầm vào sinh vật để đòn dội lại, hoặc đấm tách hồn cho đối thủ đứng im rồi dồn đòn.
Chỗ yếu: ếch chỉ che trước ngực (đánh từ sau lưng, túm, vụ nổ vẫn ăn); đòn tay yếu hơn Jotaro, DIO; chữa lành phải đứng yên.
Chiêu tối thượng: người dùng đưa ý tưởng, đừng đề xuất.

## Bộ chiêu (số tạm, người dùng đã duyệt, chơi thử rồi chỉnh)
| Ô | Tên | Làm gì | Số | Hồi |
|---|---|---|---|---|
| thường | USELESS! | một cú đấm nặng như ORA! của Jotaro, yếu hơn | 12 | 2,5 giây |
| 1 | Useless Rush | đấm liên hoàn dùng chung | 15 cú, mỗi cú 2,5 (khoảng 37) | 8 giây |
| 1, giữ | Piranha Toss | ném cá bay thẳng theo joystick, trúng thì bám vào gặm | 15 trong 5 giây | 16 giây, riêng |
| 2 | Root Surge | Gold Experience chạm đất trước mặt Giorno, rễ mọc ra từ đó, lao trên mặt đất sang trái hoặc phải theo joystick; trúng thì đánh bay | 20, dài khoảng 450, rễ tồn tại 10 giây | 10 giây từ lúc tung |
| 2, giữ | Tree of Life | cây trồi lên dưới chân, hất Giorno lên cao, hất văng người đứng sát, đứng lại chặn vật bay | 20, đứng 10 giây | 12 giây, riêng |
| 3 | Life Giver | ếch bám trước ngực Giorno, rồi nhảy xuống, nhảy lung tung | bám 2 giây, sống 20 giây tính từ lúc nhảy xuống | 12 giây từ lúc tung |
| 3, giữ | Cold Blood | rắn tự bò tới cắn | 8 mỗi lần, sống 10 giây | 22 giây, riêng |
| 4, bấm | Sensory Overload | cú đấm tách hồn | 8, tách hồn 2 giây, với xa 220 | 12 giây |
| 4, giữ | Self Heal | đứng yên chữa lành | 30 máu trong 2 giây | 15 giây |

## Luật từng chiêu
- **Dội đòn** (nội tại, mọi sinh vật): người đánh chịu đủ sát thương và bị đánh bay như trúng đòn của chính mình. Không có mức tối đa (thiên thạch khổng lồ 60, Deadeye 50 vẫn dội đủ).
  Vật bay trúng sinh vật thì vỡ, người bắn chịu ngay dù đứng xa. Đấm liên hoàn: từng cú đều dội, đấm trọn loạt là tự ăn trọn loạt.
- **Life Giver:** lúc bám chỉ che phía trước, dội được nhiều đòn tới hết 2 giây; đánh từ sau lưng thì Giorno trúng. Chạm vào ếch không sao, đánh mới bị dội. Giorno không điều khiển được nó.
- **Root Surge:** nhảy là né được, gặp vực thì dừng. Chỉ là rễ, không thành cây đứng lại; rễ nằm lại trên đất tới hết 10 giây, đánh vào thì bị dội. Đối thủ chạm vào rễ đang nằm yên thì không sao (người dùng chốt).
- **Ô 4:** bấm rồi thả nút là Sensory Overload (ra đòn lúc thả), giữ nút là Self Heal. Hai thứ hồi chung ô nhưng số khác nhau: 12 và 15 giây.
- **Sensory Overload:** xác đứng im, linh hồn tách ra; đối thủ lái được linh hồn, nhanh hơn người, không dùng được chiêu. Linh hồn giống xác, hơi trong suốt, có aura vàng; chỉ để nhìn, mọi thứ xuyên qua nó.
  Xác bị đánh thoải mái tới hết giờ. Hết giờ thì hồn về xác, xác vẫn ở chỗ cũ.
- **Self Heal:** giữ nút chỉ để bắt đầu, thả tay vẫn chữa tới hết. Bị đánh giữa chừng thì dừng, giữ phần đã hồi, chiêu vẫn phải hồi lại.

## Trường hợp chung
1. Rễ cũng là sinh vật: đối thủ đánh vào thì bị dội.
2. Giorno đánh trúng ếch của mình thì ếch chết, đánh trúng rễ của mình thì rễ héo; không bị dội.
3. Westwood túm từ phía trước vẫn được, ếch không cản: đây là cách khắc chế.
4. Vụ nổ, bẫy map không bị dội, Giorno vẫn mất máu.
5. Ếch rơi xuống vực thì chết.
6. Đánh vào sinh vật lúc dừng thời gian: đòn dội dồn lại trong im lặng, hết dừng mới trúng đủ sát thương. Dội đòn không có chùm sáng hay chữ, lúc nào cũng vậy (người dùng chốt 2026-12-29).
7. Ringo tua: ếch, rễ, linh hồn, máu đã hồi đều về như 6 giây trước.
8. Sale không ghim được ếch, rễ.
9. Tráo xác ở Colosseum: ếch, rễ vẫn còn tới hết thời gian của chúng; hồn về xác ngay.
10. Xe của Josuke đâm trúng ếch hay rễ (kể cả xe không người lái): xe nổ, Josuke chịu cú tông 20 và bị đánh bay ngược lại (rễ: người dùng yêu cầu 2026-12-26).

## Truyện và phần tự thêm
- Theo truyện: đấm MUDA MUDA vào Cioccolata; ếch dội đòn lại Luca; Bucciarati bị đấm thì ý thức tách ra, thân không theo kịp; tự chữa thương; cây mọc cực nhanh và mạnh (giữ trực thăng).
- Tự thêm: rễ chạy ngang trên mặt đất, linh hồn đi lại được, mọi con số.
- Tự thêm lúc viết mã (chưa hỏi người dùng): chữ SOUL OUT!; đối thủ đang mất hồn mà dừng thời gian thì hồn về xác ngay.

## Trên map
- Super Fly: rễ quật vào cột thì cột đấm thép trả lại. Đòn tay khác như ORA!.
- Trọng lực C-MOON (mọi map): ếch, linh hồn theo chiều của chủ, đổi chiều thì rễ héo (src/gravity.js).
- Bohemian Rhapsody: rễ đánh trúng nhân vật truyện (strikes trong fables.js).

## Người dùng đã chọn khi xem bản chạy (2026-12-26)
- Rễ to, ba thân cuốn vào nhau, KHÔNG gai, KHÔNG lá; trồi từ dưới đất lên (đất nứt, cục đất bắn lên), nhiều chi tiết (thớ vỏ, mắt gỗ, rễ con cắm xuống đất), hết giờ thì héo úa.
- Giorno đấm trúng ếch của mình: ếch nát bét, máu, da, chân, ruột văng ra (`squash` trong src/blood.js), xác nằm lại khoảng 5 giây. Ếch hết 20 giây hay rơi vực thì vẫn tan nhẹ như cũ.
- Rễ hết giờ hay bị Giorno đấm: héo úa dần 4,2 giây (nâu → vàng úa → xám khô, teo lại, bong vỏ, lún xuống đất). Hết giờ thì héo từ ngọn về gốc, bị đấm thì héo lan từ chỗ đấm. Lúc đang héo chỉ để nhìn (`gio.husks`): không dội đòn.
- KHÔNG có sợi nối linh hồn với xác.
- Sensory Overload dùng tiếng MUDA khác với USELESS! (`useless_sense`).
- Ba chiêu không có tiếng MUDA (Root Surge, Life Giver, Self Heal): Giorno gọi tên Stand lúc bắt đầu lấy đà (`gold_call`, người dùng yêu cầu trên Trello 2026-12-26).

## Máy (khối ai cuối src/moves/giorno.js)
Tính cách: bình tĩnh, quan sát rồi mới đánh, bày kế, dùng đòn của địch chống lại địch, thấy cơ hội thì không do dự.
- **Quan sát, dụ đòn:** `temper` nghĩ lâu hơn chút, giữ khoảng cách, phạt đòn hụt, né nhiều hơn mức chung; `habits` (EXPERT) đứng ngoài nhử 1,9 giây rồi phạt.
- **Dùng đòn địch chống lại địch:** gọi ếch đúng lúc đối thủ sắp vào tầm, lúc họ ngắm súng hay có vật bay tới (`shotComing`); ở xa rảnh tay thì thỉnh thoảng gọi sẵn.
- **Bày kế:** Root Surge lúc đối thủ đứng đất, trong 110–430, nhất là khi họ đang hở.
- **Không do dự:** tách hồn xong thì chạy tới xác, Useless Rush trước, Rush chưa hồi thì USELESS!.
- **Self Heal** khi dưới 70% máu và đối thủ ở xa hoặc đang bị đánh văng.
- Người khác dè chừng: nhảy qua rễ đang lao, không đánh vào ếch đang che trước mặt (`danger`).
- `basicSpan` 210: đo trong trận 2026-12-26 ra khoảng 205, bằng ORA!, MUDA!, DORA!.

Đo 2026-12-26, máy đấu máy, chủ yếu NORMAL trên CLASSIC, ít trận nên chỉ xem cho biết, Giorno thắng: Westwood 18% (40 trận), Sale 95% (20), Ringo 33% (40), Jotaro 30% (20), DIO 55% (20), Josuke 50% (20).

## Còn lại
Tiếng còn thiếu (design/tieng-can-them.md); quay GIF sau khi lên web (kịch bản đã có trong tools/quay-chieu.mjs).

## Máy: Sensory Overload (sửa 2026-12-27)
Lấy đà nửa giây nên chỉ đấm khi đối thủ còn hở, hay vừa đánh thường xong. EXPERT trước đó tính theo lấy đà của USELESS! (0,2 giây) nên hay hụt; giờ cũng dùng Useless Rush riêng được, không phải đợi Sensory Overload.

## Làm lại 2026-12-29 (đã viết mã, chờ người dùng chơi thử)
Người dùng chốt qua 4 vòng hỏi, duyệt phác thảo (design/phac-thao-giorno.html). Giữ hình và mọi chiêu cũ, thêm ba chiêu giữ nút. Lối chơi: áp sát, bày trận bằng sinh vật, phản đòn. Mục tiêu thắng Jotaro, DIO khoảng 40% (trước khi làm lại: 17%, 25%).
- **Mọi sinh vật** dội đủ đòn, bao nhiêu con cùng lúc cũng được. Một cú đánh quét qua mấy con chỉ bị dội một lần.
- **Ba chiêu giữ nút hồi RIÊNG** (người dùng chốt): không khoá chiêu bấm cùng ô và ngược lại. Mã: `hold.apart`, `gio.wait`.
- **Piranha Toss:** bay thẳng theo joystick, xa 950 thì rơi. Cắn trúng là bám, gặm 5 giây tổng 15 máu, không gỡ được, chỉ mất máu. Trượt, chạm tường hay đất thì rơi xuống giãy 4 giây, ai chạm vào thì bị cắn. Người bị gặm chết thì cá rơi ra giãy tiếp. Đang bám cũng dội đòn của người khác đánh trúng nó, trừ đòn của chính người bị gặm (người dùng chốt); lúc giãy quẫy bật tới ngang ngực để đấm ngang chạm được.
- **Tree of Life:** phải đứng trên đất. Hất Giorno lên cao rồi rơi tự do; người đứng sát văng 20 máu. Cây cao gấp ba người (nâng gấp rưỡi theo ý người dùng), đứng 10 giây, chặn và dội vật bay ở thân và cành to; người đi xuyên qua.
- **Cold Blood:** gạch hoá rắn, tự bò tới đối thủ gần nhất, dừng ở mép vực và vách. Cắn 8 máu, chỉ mất máu; 2 giây sau cắn tiếp; sống 10 giây.
- Tự thêm lúc viết mã: đấm trúng cá đang bay thì bị dội và cá rơi xuống; Dead Stop của Sale, ếch bám ngực, Zero Gravity chặn được cú cắn đầu của cá; Giorno đánh trúng cá, cây, rắn của mình thì không sao; cá giãy không cắn Giorno; tráo xác thì con cá đang gặm đi theo cái xác; Erase xoá được cá đang bay.
- Hình trong trận nhớ sẵn từng khung (`snakeAt`, `piranhaAt`, `treeAt`) để điện thoại không phải tính lại.
- Máy: thả rắn khi còn khoảng cách, ném cá ở 150–640, dựng cây khi bị áp sát hay có đạn tới. Người khác nhảy khi rắn tới gần, không đấm vào cây hay cá trước mặt.
