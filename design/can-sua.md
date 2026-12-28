# Việc cần sửa

Người dùng nêu, CHƯA làm. Làm xong mục nào thì xoá mục đó khỏi đây và ghi cái cần thử vào design/can-test.md.

- [ ] **Đá Rubble Lock của Sale có lên 20 mỗi viên không?** Chờ người dùng quyết: đá này không gõ được nên luật "gõ đủ thì ít nhất 20" không chạm tới, hiện vẫn 12 mỗi viên (8 viên). Số ở TUNE.rubble.damage trong src/moves/sale.js.


- [ ] **Okuyasu thiếu tiếng**: đã cắt "the hand.mp3" thành 141 đoạn (design/kho-tieng/the-hand/), mới gán erase (th-134) và space_swipe (th-059) theo dạng sóng, chờ người dùng nghe xác nhận. Tiếng hô đã ghép 2026-12-28 từ file giọng của Okuyasu; tiếng khác đang mượn tạm. Danh sách: design/tieng-can-them.md.

## Máy chưa dùng hết chiêu, hay dùng sai lúc (người dùng nhờ 2026-12-28, đã sửa một lượt)
Đã sửa Pucci, DIO, Jotaro, Okuyasu, Josuke, Giorno; soát Sale, Ringo, Westwood. Số đo trước và sau: design/tien-do.md. Khi sửa tiếp: liệt kê hết tác dụng của từng chiêu (đọc mã và bo-chieu.md) rồi mới dạy lúc nào dùng (người dùng dặn).
Còn lại:
- [ ] **Máy Pucci vẫn yếu nhất**: thắng khoảng 22% (43 trong 192 trận, đối thủ đã biết đánh Stand) và ít khi thành C-MOON: trận dài chừng 45 giây mà phải đọc 14 giây. Có sẵn C-MOON thì thắng 36% (23 trong 64). Muốn hơn nữa thì phải chỉnh số.
- [ ] **Máy cầm C-MOON đôi khi còn đứng lâu** (đo 2026-12-28 sau khi sửa, 81 trận): 10 trận hết 3 phút chưa xong, đoạn không ai mất máu dài nhất 87 giây ở COLOSSEUM, 82 giây ở PHILADELPHIA SEASIDE (đối thủ dính trên trần, Pucci gọi Stand về). Trước khi sửa có đoạn 179 giây.
- [ ] **Vài chiêu máy không dùng nhiều hơn khi tăng sát thương** (đo 2026-12-28): Disc Steal, Heart Pierce gần như không đổi; giảm còn một phần năm thì Muda Knife của DIO, Judge của Jotaro không dùng nữa; Ringo để 2 viên thì không bắn Fan the Hammer, 10 viên thì không dùng True Man's World.
- [ ] **Máy Okuyasu EXPERT hầu như không dùng Stomp Rush**: phải sát người 95 trong lúc họ còn hở, ép dùng thì trượt hết.
- [ ] **Sensory Overload của Giorno chỉ dính khoảng 1 trong 6 lần**: lấy đà nửa giây nên họ kịp ra khỏi tầm. Bỏ bớt hay siết chặt đều không thắng nhiều hơn.
- [ ] **Concrete Wall của Josuke hiếm khi nhốt được** (khoảng 1 trong 15 lần): máy đã dựng thêm để chắn người bắn xa. Dựng mỗi lần đánh văng họ thì Josuke yếu đi, vì tường chắn luôn đồ của mình.
- [ ] **Ringo thắng 86%**: máy không sai, do số của chiêu (Deadeye, xem mục dưới).

## Tìm thấy lúc test 2026-12-27, chờ người dùng quyết
- [ ] **Cúi thì né trọn cả loạt đấm liên hoàn đánh ngang**: trước khi chỉnh vùng trúng theo hình thì vẫn dính đủ 45 máu. Đấm thường ngang thì xưa nay vẫn trượt người cúi (đúng luật ở bo-chieu.md). Đánh chếch xuống 25 độ thì loạt đấm trúng lại.
- [ ] **Space Pull kéo được người đang an toàn trong khoang Love Train ra ngoài** (không mất máu). Teleport thì bị vách chặn. Muốn vách chặn luôn cả Space Pull không?
- [ ] **Máy cầm Sale gần như không né Erase**: từ NORMAL trở lên dính 14 trong 14 lần (EASY 10 trong 14). Josuke dính 64 – 86%, Jotaro EXPERT 14 trong 14; Westwood, DIO, Giorno né tốt.

## Cân bằng: chỗ nên chỉnh (đo 2026-12-27)
- [ ] **Tỉ lệ thắng mới, hai máy EXPERT, 1.944 trận, 9 map** (đo 2026-12-28, trước khi sửa máy C-MOON): Ringo thắng 69 – 96% với mọi người. Pucci thua cả 8 người: Ringo 4%, Westwood 13%, Jotaro 13%, DIO 20%, Josuke 25%, Okuyasu 31%, Sale 39%, Giorno 43%. Cặp lệch khác: Jotaro – Sale 91, Jotaro – Giorno 83, Jotaro – Okuyasu 81, DIO – Giorno 80, Westwood – Okuyasu 72, DIO – Okuyasu 70.
Máy đấu máy, NORMAL, cả 9 map, 72 trận mỗi cặp, đo sau khi sửa máy 2026-12-27 (bảng trước lần sửa này đã bỏ). CHƯA đổi số nào của chiêu, chờ người dùng quyết. Người chơi thật có thể khác, nhất là với Sale (khó dùng).
Số trong ô: người ở đầu dòng thắng bao nhiêu phần trăm. In đậm: ngoài khoảng 30 – 70. Mỗi ô sai số khoảng 11 điểm.

| Thắng (%) | Westwood | Sale | Ringo | Jotaro | DIO | Josuke | Giorno | Okuyasu | Tổng |
|---|---|---|---|---|---|---|---|---|---|
| Westwood |  | 42 | 32 | 32 | 36 | 42 | 39 | 67 | 41 |
| Sale | 58 |  | 32 | **21** | 32 | 46 | **28** | 51 | 38 |
| Ringo | 68 | 68 |  | 43 | 58 | **74** | **81** | **85** | 68 |
| Jotaro | 68 | **79** | 57 |  | 65 | 68 | **79** | 64 | 69 |
| DIO | 64 | 68 | 42 | 35 |  | 67 | **82** | 47 | 58 |
| Josuke | 58 | 54 | **26** | 32 | 33 |  | 53 | 47 | 43 |
| Giorno | 61 | **72** | **19** | **21** | **18** | 47 |  | 38 | 39 |
| Okuyasu | 33 | 49 | **15** | 36 | 53 | 53 | 62 |  | 43 |

- [ ] **Pucci đấu Giorno ở AIR SUPPLENA ISLAND còn dài** (đo 2026-12-28, hai máy EXPERT, 9 trận): từ 1,3 tới 7,7 phút, một trận 15 phút chưa xong. C-MOON đẩy Giorno lên trần, Giorno tự chữa, hai bên ít chạm nhau. Các trận khác đã hết kẹt.
- [ ] **Deadeye của Ringo gần như không né được** (đo 2026-12-27): trúng 86 – 100% với mọi người trừ Giorno. Máy bắn sớm (ngắm 0,1 – 0,6 giây) lúc đối thủ đang bận ra đòn, đạn 46 mỗi khung hình nên có nhảy cũng không kịp; đã thử dạy máy nhảy né, không ăn thua. Muốn Ringo bớt mạnh thì phải chỉnh số, ví dụ `TUNE.deadeye.minDamage` 20 → 12 để bắn vội thì ít đau.
- [ ] **Jotaro cũng thành quá mạnh sau khi sửa máy**: tổng 69 – 71%, gần bằng Ringo; Star Finger không còn bị đâm hụt vô ích. Chưa đổi số nào.
- [ ] **Okuyasu mức EXPERT rất yếu** (thắng 25%): đối thủ EXPERT né hết đòn lấy đà lâu của The Hand.

Các số dưới đây tới hết mục Cân bằng là từ TRƯỚC lần sửa máy này.

Tổng theo map (NORMAL, theo thứ tự Westwood / Sale / Ringo / Jotaro / DIO / Josuke / Giorno): CLASSIC 52 / 30 / 77 / 53 / 48 / 44 / 47, PHILADELPHIA SEASIDE 45 / 33 / 76 / 56 / 49 / 46 / 47, AIR SUPPLENA ISLAND 37 / 40 / 64 / 60 / 58 / 53 / 39 (100 trận mỗi cặp); DIO'S CASTLE 52 / 27 / 75 / 57 / 50 / 45 / 45 (200 trận mỗi cặp).
CAIRO BRIDGE EXPERT (58 trận mỗi cặp): Ringo 94, DIO 63, Jotaro 49, Westwood 45, Josuke 43, Sale 34, Giorno 22.
Không trận nào lỗi, không hoà, trận dài trung bình 38 – 46 giây.
Các mục dưới đây viết theo lần đo 2026-12-26 trên sân cũ (sân 1600), số trong đó đã cũ.

- [ ] **Okuyasu do máy cầm còn hơi yếu, Ringo khắc nặng** (đo 2026-12-27 sau khi sửa máy, CLASSIC, NORMAL, 28 trận mỗi cặp nên sai số còn lớn): Ringo 14%, Sale 25%, Westwood 29%, Jotaro 32%, DIO 39%, Josuke 50%, Giorno 57%; tổng 35% (trước khi sửa máy: 15%); gộp cả 9 map thì 112 trong 252 trận (44%). Stomp Rush vẫn ít, 0,5 lần mỗi trận. EXPERT yếu hơn, 12 trong 42 trận. Ringo vốn quá mạnh với nhiều người, xem mục dưới. Chưa đổi số nào.
- [ ] **Ringo quá mạnh từ khi sân rộng 4800**: thắng 76% cả 9 map (sân cũ 59 – 66%), 94% ở CAIRO BRIDGE EXPERT. Đoán (chưa đo riêng): vào trận đứng xa gấp đôi nên Ringo bắn được lâu trước khi bị áp sát.
- [ ] **Sale quá yếu trước Stand cận chiến**: chỉ thắng 11 – 25%. Đòn cận chiến của Sale nhẹ hơn hẳn: đấm thường 10 so với 15, đấm liên hoàn 30 so với 45, và họ không ném gì để Sale ghim. Gợi ý, thử từng cái một: `TUNE.basic.damage` 10 → 13; `TUNE.barrage.damage` 2 → 3; `TUNE.rubble.damage` 12 → 16 – 20 (gộp luôn câu hỏi đá Rubble Lock ở trên).
- [ ] **Giorno thua Westwood và Ringo** (đều chỉ thắng 21%), nhưng thắng Sale 89%. Westwood túm và gọi thiên thạch, ếch không cản được túm; Ringo bắn từ xa, Giorno không có đòn tầm xa.
- [ ] **DIO hơi mạnh**: thắng cả 6 người. The World hồi 45 giây, bằng Jotaro, nên phần hơn nằm ở Checkmate (gần 4 lần mỗi trận, 95 máu mỗi trận). Gợi ý, thử từng cái một: `TUNE.knives.damage` 5 → 4, hoặc `TUNE.donut.damage` 50 → 40.
- [ ] **Ringo rất mạnh ở EXPERT (79%) và trên map có bục (66%)**: Quick Draw bắn khoảng 14 lần, 128 máu mỗi trận. Thắng Josuke 78% ngay ở NORMAL.
- [ ] **Ít dùng tới:** máy cầm Josuke dựng Concrete Wall 0,5 lần mỗi trận, hiếm khi nhốt trúng (6 lần trong 147 trận HARD). Fan the Hammer 0,8 lần, Boot Kick 0,9 lần: để vậy cũng được.
- [ ] **HARD chỉ hơn NORMAL một chút** (cùng nhân vật, 200 trận, HARD thắng): Ringo 69%, Sale 67%, Westwood 58%, DIO 57%, Josuke 56%, Jotaro 55%, Giorno 49%. HARD ra chiêu dày gấp 1,7 và né nhiều hơn, có thể tung non và bỏ lỡ lúc áp sát. Gợi ý thử `comHard.dodge` 1.4 → 1.1 và `comHard.cast` 1.7 → 1.4 trong src/rules.js.
- [ ] **Máy né thiên thạch kém** (lưỡi máu đã dạy nhảy qua 2026-12-27, từ khoảng 250 trở lên mới kịp): Jotaro dính khoảng 65 – 70% thiên thạch, Westwood dính khoảng 76% lưỡi máu, EASY hay EXPERT gần như nhau. Xe máy thì né tốt (EXPERT dính 23%, EASY 57%).
