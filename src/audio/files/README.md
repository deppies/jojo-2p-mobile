Bỏ file tiếng thật vào thư mục này để game có tiếng (chưa có file thì im). Tên file = tên tiếng trong src/audio/bank.js (xem và nghe ở design/nghe-tieng.html), đuôi mp3, ogg, wav hay m4a.

Ví dụ: time_stop.mp3 (dừng thời gian), time_resume.mp3 (thời gian chạy lại), time_erase.mp3 (xoá thời gian), rewind.mp3 (Mandom tua ngược).
Tiếng hô: ora.mp3, muda.mp3 là MỘT tiếng ngắn (khoảng 0,13 giây, mỗi cú đấm phát một lần); ora_big.mp3, muda_big.mp3 là tiếng hô dài.

Độ to: chỉnh `v` của tiếng đó trong bank.js. File thật giữ nguyên độ to gốc, không tự cân lại.

Theo đòn (thay cho từng tiếng ora, muda): ora_punch.mp3, ora_rush.mp3 là giọng hô cả câu; thêm đuôi _hit là tiếng va chạm, chỉ nghe khi trúng.
Tiếng riêng của một nhân vật: <tên tiếng>_<id nhân vật>.mp3, ví dụ stand_out_jotaro.mp3.

3 file của Star Platinum cắt từ tai-ve/Sp.mp3 (giây): stand_out_jotaro 1,86–3,26 (+3 dB); ora_punch_hit 19,765–21,38 (+7 dB); ora_rush_hit 115,11–117,36.
Giọng hô ORA cắt từ bản phối cũ Star plat.mp3 (file gốc đã xoá, bản cắt còn ở tai-ve/ban-cu-co-giong/): ora_punch 8,960–9,860; ora_rush 12,900–15,450.
Mọi tiếng khác: giây gốc, độ to, cách ghép lớp nằm ở mục "game" trong design/kho-tieng/<thư mục>/chu-thich.json (tiếng chung ở ghep-chung), làm lại bằng node tools/cat-tieng.mjs design/kho-tieng/<thư mục> game.
