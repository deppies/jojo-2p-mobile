# Việc cần sửa

Người dùng nêu, CHƯA làm. Làm xong mục nào thì xoá mục đó khỏi đây và ghi cái cần thử vào design/can-test.md.

- [ ] **Đá Rubble Lock của Sale có lên 20 mỗi viên không?** Chờ người dùng quyết: đá này không gõ được nên luật "gõ đủ thì ít nhất 20" không chạm tới, hiện vẫn 12 mỗi viên (8 viên). Số ở TUNE.rubble.damage trong src/moves/sale.js.

## Cân bằng: chỗ nên chỉnh (đo 2026-12-26)
Máy đấu máy, NORMAL, CLASSIC, 200 trận mỗi cặp. CHƯA đổi số nào, chờ người dùng quyết. Người chơi thật có thể khác, nhất là với Sale (khó dùng).
Số trong ô: người ở đầu dòng thắng bao nhiêu phần trăm. In đậm: ngoài khoảng 30 – 70.

| Thắng (%) | Westwood | Sale | Ringo | Jotaro | DIO | Josuke | Giorno | Tổng |
|---|---|---|---|---|---|---|---|---|
| Westwood | | 49 | 34 | 56 | 39 | 65 | **79** | 53 |
| Sale | 51 | | 58 | **12** | **14** | **25** | **11** | **28** |
| Ringo | 67 | 42 | | 53 | 36 | **78** | **80** | 59 |
| Jotaro | 45 | **89** | 47 | | 43 | 48 | 69 | 57 |
| DIO | 62 | **87** | 64 | 57 | | 57 | **71** | 66 |
| Josuke | 35 | **76** | **22** | 52 | 43 | | 57 | 47 |
| Giorno | **21** | **89** | **21** | 32 | **30** | 44 | | 39 |

Cả 5 map (NORMAL, 200 trận mỗi cặp): Ringo 66, DIO 60, Jotaro 55, Josuke 49, Westwood 45, Giorno 39, Sale 37.
EXPERT (CLASSIC, 100 trận mỗi cặp): Ringo 79, DIO 69, Westwood 54, Jotaro 53, Josuke 44, Sale 27, Giorno 25. Lệch nhất: DIO thắng Giorno 95%, thắng Sale 95%; Ringo thắng Jotaro 88%, thắng Josuke 88%.

- [ ] **Sale quá yếu trước Stand cận chiến**: chỉ thắng 11 – 25%. Đòn cận chiến của Sale nhẹ hơn hẳn: đấm thường 10 so với 15, đấm liên hoàn 30 so với 45, và họ không ném gì để Sale ghim. Gợi ý, thử từng cái một: `TUNE.basic.damage` 10 → 13; `TUNE.barrage.damage` 2 → 3; `TUNE.rubble.damage` 12 → 16 – 20 (gộp luôn câu hỏi đá Rubble Lock ở trên).
- [ ] **Giorno thua Westwood và Ringo** (đều chỉ thắng 21%), nhưng thắng Sale 89%. Westwood túm và gọi thiên thạch, ếch không cản được túm; Ringo bắn từ xa, Giorno không có đòn tầm xa.
- [ ] **DIO hơi mạnh**: thắng cả 6 người. The World hồi 45 giây, bằng Jotaro, nên phần hơn nằm ở Checkmate (gần 4 lần mỗi trận, 95 máu mỗi trận). Gợi ý, thử từng cái một: `TUNE.knives.damage` 5 → 4, hoặc `TUNE.donut.damage` 50 → 40.
- [ ] **Ringo rất mạnh ở EXPERT (79%) và trên map có bục (66%)**: Quick Draw bắn khoảng 14 lần, 128 máu mỗi trận. Thắng Josuke 78% ngay ở NORMAL.
- [ ] **Ít dùng tới:** máy cầm Josuke dựng Concrete Wall 0,5 lần mỗi trận, hiếm khi nhốt trúng (6 lần trong 147 trận HARD). Fan the Hammer 0,8 lần, Boot Kick 0,9 lần: để vậy cũng được.
- [ ] **HARD chỉ hơn NORMAL một chút** (cùng nhân vật, 200 trận, HARD thắng): Ringo 69%, Sale 67%, Westwood 58%, DIO 57%, Josuke 56%, Jotaro 55%, Giorno 49%. HARD ra chiêu dày gấp 1,7 và né nhiều hơn, có thể tung non và bỏ lỡ lúc áp sát. Gợi ý thử `comHard.dodge` 1.4 → 1.1 và `comHard.cast` 1.7 → 1.4 trong src/rules.js.
- [ ] **Máy né thiên thạch và lưỡi máu kém**: Jotaro dính khoảng 65 – 70% thiên thạch, Westwood dính khoảng 76% lưỡi máu, EASY hay EXPERT gần như nhau. Xe máy thì né tốt (EXPERT dính 23%, EASY 57%).
