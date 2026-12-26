# Việc cần sửa

Người dùng nêu, CHƯA làm. Làm xong mục nào thì xoá mục đó khỏi đây và ghi cái cần thử vào design/can-test.md.

- [ ] **Đá Rubble Lock của Sale có lên 20 mỗi viên không?** Chờ người dùng quyết: đá này không gõ được nên luật "gõ đủ thì ít nhất 20" không chạm tới, hiện vẫn 12 mỗi viên (8 viên). Số ở TUNE.rubble.damage trong src/moves/sale.js.

## Cân bằng: chỗ nên chỉnh (đo 2026-12-26)
Máy đấu máy, NORMAL, CLASSIC, 44 trận mỗi cặp. CHƯA đổi số nào, chờ người dùng quyết. Người chơi thật có thể khác, nhất là với Sale (khó dùng).

| Thắng – thua | Westwood | Sale | Ringo | Jotaro | DIO | Josuke | Tổng |
|---|---|---|---|---|---|---|---|
| Westwood | | 27 – 17 | 14 – 30 | 25 – 19 | 18 – 26 | 26 – 18 | 50% |
| Sale | 17 – 27 | | 26 – 18 | **3 – 41** | **12 – 32** | **9 – 35** | **30%** |
| Ringo | 30 – 14 | 18 – 26 | | 24 – 20 | 16 – 28 | 23 – 21 | 50% |
| Jotaro | 19 – 25 | 41 – 3 | 20 – 24 | | 17 – 27 | 16 – 28 | 51% |
| DIO | 26 – 18 | 32 – 12 | 28 – 16 | 27 – 17 | | 26 – 18 | **63%** |
| Josuke | 18 – 26 | 35 – 9 | 21 – 23 | 28 – 16 | 18 – 26 | | 55% |

- [ ] **Sale quá yếu trước Stand cận chiến** (quá mức 30 – 70; sợ cận chiến là đúng thiết kế, nhưng 3 – 41 thì không còn cửa). Đòn cận chiến của Sale nhẹ hơn hẳn: đấm thường 10 so với 15, đấm liên hoàn 30 so với 45, và họ không ném gì để Sale ghim. Gợi ý, thử từng cái một: `TUNE.basic.damage` 10 → 13; `TUNE.barrage.damage` 2 → 3; `TUNE.rubble.damage` 12 → 16 – 20 (gộp luôn câu hỏi đá Rubble Lock ở trên).
- [ ] **Giorno lệch với Sale và Westwood** (đo ít trận, 20 – 40 mỗi cặp): thắng Sale 90 – 95%, chỉ thắng Westwood 15 – 18%. Sale vốn yếu trước Stand cận chiến; Westwood túm và gọi thiên thạch, ếch không cản được túm. Chưa đổi số nào.
- [ ] **DIO hơi mạnh**: tổng cao nhất, thắng cả 5 người, tuy chưa cặp nào quá 30 – 70 ngoài Sale. The World hồi 45 giây, bằng Jotaro, nên phần hơn nằm ở Checkmate (khoảng 4 lần mỗi trận, ném được từ xa) và Donut 50 máu. Gợi ý, thử từng cái một: `TUNE.knives.damage` 5 → 4, hoặc `TUNE.donut.damage` 50 → 40.
- [ ] **Westwood thua Ringo 14 – 30**, sát mép 30 – 70: phải đứng sát mới túm được, Ringo giữ khoảng cách. Đúng khắc chế, có thể để vậy.
- [ ] **Ít dùng tới:** Concrete Wall 0,8 lần mỗi trận (đã tăng từ 0,5), nhốt trúng khoảng 1 trong 10 lần dựng. Muốn tường đáng sợ hơn thì rút ngắn `TUNE.wall.pound` 480 và `TUNE.wall.form` 800 (đang mất 1,4 giây mới xong). Fan the Hammer 0,6 lần, Boot Kick 0,9 lần: để vậy cũng được.
- [ ] **HARD chưa khó hơn NORMAL** với Jotaro và Westwood (12 – 12). HARD ra chiêu dày gấp 1,7 và né nhiều hơn, có thể tung non và bỏ lỡ lúc áp sát. Gợi ý thử `comHard.dodge` 1.4 → 1.1 và `comHard.cast` 1.7 → 1.4 trong src/rules.js.
- Bảng trên đo TRƯỚC khi máy biết né Tap Shot đúng lúc (trước đó dính gần như mọi phát, giờ khoảng 2 trong 3), nên Sale có thể còn thấp hơn chút nữa.
- EXPERT chỉ đo 6 trận mỗi cặp nên chỉ xem cho biết: Ringo 67%, Jotaro 67%, DIO 60%, Josuke 40%, Westwood 37%, Sale 30%.
- EXPERT trên 4 map (10 trận mỗi người mỗi map): Sale kém ở cả 4 (2, 3, 4, 1 trận thắng); Westwood kém ở Super Fly (1 trong 10); Ringo rất mạnh ở Cape Canaveral (9) và Bohemian Rhapsody (8).

