# Hướng dẫn chi tiết

Cách chạy, chỉnh số, tiếng, Trello, đưa lên web và cách chơi. Giới thiệu ngắn về game: [README](../README.md).

## Cách chạy

1. Mở PowerShell trong thư mục gốc của game.
2. Lần đầu tiên: `npm install`
3. Chạy game: `npm run dev`
4. Mở địa chỉ hiện ra (ví dụ http://localhost:5173) bằng trình duyệt.
   Muốn chơi trên điện thoại: điện thoại và máy tính dùng chung Wi-Fi, mở địa chỉ "Network" hiện ra, rồi xoay ngang điện thoại.
5. Tắt game: bấm Ctrl + C trong PowerShell.

## Tự chỉnh số liệu nhân vật

Trang chỉnh số: chạy `npm run dev`, mở http://localhost:5173/design/chinh-so.html (mở cửa sổ to, máy tính).

- Giữa là trận đấu, hai bên là số liệu của hai nhân vật đang đấu kèm chú thích. Đổi số là trận dùng ngay số mới; ô đã đổi tô vàng, nút ↺ trả một ô về số trong file.
- **Lưu vào file**: hiện trước bảng mọi số đã đổi (file, tên số, số cũ → số mới), bấm Xác nhận mới ghi vào `src/moves/<tên>.js` (chú thích và phần còn lại giữ nguyên), Huỷ thì không ghi gì. **Về số trong file**: bỏ hết số chưa lưu.
- Đang gõ số thì phím không điều khiển nhân vật. Gõ xong bấm Enter (hay Esc), hoặc bấm vào bất kỳ chỗ nào khác, là phím lại điều khiển nhân vật.
- Ô chọn ở đầu mỗi bên: đổi nhân vật. Bên dưới, mỗi chiêu là một ô: bấm vào thì số của chiêu đó (có cả hồi chiêu `cooldown`) hiện ra ngay bên dưới, ô đang mở tự đóng. Ô có số đã đổi chưa lưu thì hiện số lượng màu cam.
- Thanh dưới: chế độ (COM VS COM, người 1 đấu máy, 2 người bàn phím), map, mức khó của từng máy, Trận mới; Dừng / +1 khung (xem từng hình động tác), tốc độ ×1 ×0.5 ×0.25 ×0.1, ô **Tốc độ ×** gõ số lần muốn tăng (2, 3, 5... tối đa 100) rồi Enter, máy không kịp thì hiện tốc độ thực tế;
  Hộp va chạm (khung vật lý), Tầm đánh, Đầy máu, Khoá máu (không ai chết), Tắt knockback (trúng đòn vẫn mất máu nhưng đứng tại chỗ), Freeze projectile (vật bay treo tại chỗ, không trúng ai), No cooldown (đánh thường và mọi chiêu của hai bên không phải hồi, bấm lại để tắt). Phím Space: dừng / chạy.
- **Tầm đánh**: vẽ đúng những gì game dùng để tính trúng hay trượt. Mảng xanh dương là phần thân bị đánh trúng được (đầu, thân, đùi, cẳng chân; tay không tính), vòng xanh dương là Stand.
  Mảng đỏ là đòn đang có hiệu lực, đặt đúng chỗ tay, chân, vũ khí đang vẽ: chạm mảng xanh dương của đối thủ là trúng (đấm, đá, túm, đạn, thiên thạch, loạt đấm liên hoàn; cú tự đấm thì cẳng tay tô đỏ chạm thân đối thủ là trúng).
  Vòng hay khung cam là tầm chờ: tầm tự gõ của Sale. Dải hồng là bẫy Kinetic Punch.
- Số liệu nằm ở khối `TUNE` đầu file nhân vật; mỗi nhân vật nằm trọn trong `src/moves/<tên>.js`, `src/characters.js` chỉ là danh sách.
- **Thông số map** (nút ở thanh dưới, mở bảng nổi): số cơ chế của map đang chọn, đổi map thì bảng đổi theo; lưu vào `src/stages/`. CLASSIC không có cơ chế nên không có số. Kéo thanh tên để dời bảng, bấm ✕ hoặc bấm lại nút để đóng.
- **Luật chung** (nút ở thanh dưới, mở bảng nổi): máu, va đập, chạy nhảy, giữ joystick/nút bao lâu, hồi chiêu đặc biệt, trúng đòn, bốn mức khó của máy (`comEasy`, `comNormal`, `comHard`, `comExpert`). Áp dụng cho mọi nhân vật, lưu vào `src/rules.js`. Máu gốc (`life.hp`) đổi từ trận mới.
- Đo tỉ lệ thắng máy đấu máy: mở Console của trang, gõ `await winRate('sale', 'ringo', { matches: 20, stage: 'classic' })`. Trận chạy nhanh hết mức, dùng số đang có trên trang, đổi bên sau mỗi trận. Thêm `levels: ['hard', 'easy']` để chọn mức khó cho từng bên (không ghi thì cả hai NORMAL). Ngoài bốn mức trong game còn ba máy chỉ để test: `neutral`, `passive`, `aggressive`. Đo nhanh nhiều trận cùng lúc: `node tools/do-may.mjs 20` (cần `npm run dev` đang chạy và trình duyệt Edge).
- Trang này chỉ có khi chạy `npm run dev`, bản chơi trên web và Android không có.

## Tiếng động

Tiếng trong game là các file ở `src/audio/files/`, cắt từ mp3 tự đưa vào; danh sách tên ở `src/audio/bank.js`. Tiếng nào chưa có file thì chỗ đó im. Nghe thử từng tiếng: `npm run dev` rồi mở http://localhost:5173/design/nghe-tieng.html.
Muốn thêm tiếng: bỏ file vào `src/audio/files/`, đặt tên trùng tên tiếng, như `time_stop.mp3`. 

Nhạc nền ở `src/audio/music/`: bài trong `menu/` phát ở các màn menu, bài trong `battle/` phát trong trận, bốc ngẫu nhiên. Bài nào sai chỗ thì kéo file sang thư mục kia. Tải thêm bài vào `tai-ve/music/` rồi chạy `node tools/nen-nhac.mjs` để nén và đưa vào game.
Danh sách tiếng cần thêm, tiếng nào đã có file thật: [design/tieng-can-them.md](tieng-can-them.md) (tự cập nhật khi `npm run dev` đang chạy, hoặc chạy `npm run tieng`).

## Trello

Hai bảng Trello (đã hoàn thiện, chưa hoàn thiện) được chép từ các file trong `design/`: `tien-do.md`, `can-sua.md`, `can-test.md`, `tieng-can-them.md`, `bo-chieu.md`.

Lấy khoá, làm một lần:
1. Mở https://trello.com/power-ups/admin, tạo một Power-Up mới (tên tuỳ ý, chọn workspace của game, ô Iframe connector URL điền `https://deppies.github.io/jojo-2p-mobile/`, chỉ để Trello cho tạo, script không dùng tới).
2. Cột bên trái: **Authorization → Trello Auth** (không phải OAuth 2.0), tạo khoá nếu chưa có rồi chép **API key** (không phải Secret).
3. Bấm link **Token** ở cạnh khoá, bấm cho phép, chép token hiện ra.
4. Mở file `.env.trello` trong thư mục gốc của game, dán vào sau `TRELLO_KEY=` và `TRELLO_TOKEN=` rồi lưu. File này không lên GitHub; ai có token là sửa được Trello của bạn, đừng gửi cho ai.

Dùng:
- `npm run trello`: đẩy thay đổi lên. Thẻ nào bạn đã sửa trên Trello thì chỉ được liệt kê, chưa bị đụng tới.
- `npm run trello -- --thu`: xem trước các thẻ, không gọi Trello.
- `npm run trello -- --xem`: xem bạn đã đổi gì trên Trello.
- `npm run trello -- --xong`: đã ghi các thay đổi đó vào file rồi, thẻ lấy lại theo file.
- `npm run trello -- --cat="tên thẻ"`: cất thẻ lỗi bạn tự thêm khi đã sửa xong.
- `npm run trello -- --cong-khai`: mở công khai cả hai bảng. Lúc mới tạo, bảng ở chế độ riêng tư.
- `node tools/quay-chieu.mjs`: quay lại GIF từng chiêu và hình bìa (cần `npm run dev` đang chạy). GIF nằm ở `design/trello/gif/`, không lên GitHub.

## Tải mp3 từ YouTube

1. Cài một lần: mở PowerShell, chạy `winget install yt-dlp.yt-dlp` (kéo theo cả ffmpeg và Deno).
2. Chạy `npm run dev`, mở http://localhost:5173/design/tai-mp3.html trên máy tính, dán link rồi bấm Tải. Dán tiếp link khác được ngay: tải cùng lúc tối đa 4 file, nhiều hơn thì tự xếp hàng. Dán link playlist thì trang hiện danh sách bài (tối đa 200 bài đầu), bỏ tick bài không cần rồi bấm Tải. Cả playlist nằm trong một thư mục con của `tai-ve/`, tên thư mục sửa được ngay trên danh sách.

Dùng từ điện thoại, không cần chung mạng: chạy `npm run tai-mp3`, mở link hiện ra trên điện thoại. Máy tính phải bật và cửa sổ đó phải mở; mỗi lần chạy lại thì link đổi.
Phần sau dấu # của link là khoá, ai có link đầy đủ là dùng được. Lỡ lộ thì xoá `tai-ve/.khoa` rồi chạy lại. Cần `cloudflared.exe` trong thư mục `.cloudflared` của người dùng (tải ở https://github.com/cloudflare/cloudflared/releases).

File nằm trong `tai-ve/`, không đưa lên GitHub. Đặt tên file ở ô dưới link (bỏ trống thì lấy tên video; trùng tên thì tự thêm số). Tải nhầm thì bấm Xoá ở file đó (xoá hẳn, không vào thùng rác). Muốn dùng trong game thì chép vào `src/audio/files/` và đặt đúng tên tiếng.
Video giới hạn độ tuổi: cài Firefox trên máy tính (`winget install --id Mozilla.Firefox -e`), đăng nhập YouTube trong đó (nên dùng tài khoản phụ, đủ 18 tuổi, vì YouTube có thể khoá tài khoản dùng để tải). Trang tự thử lại bằng phiên Firefox khi gặp video bị chặn; video khác không dùng tới tài khoản.
Tải lỗi sau một thời gian dùng được: YouTube hay đổi, chạy `winget upgrade yt-dlp.yt-dlp`.

## Chơi trên mạng (GitHub Pages)

Link chơi: https://deppies.github.io/jojo-2p-mobile/ (xoay ngang điện thoại).

Mỗi lần `git push` lên nhánh `main`, GitHub tự build và cập nhật trang sau khoảng 1–2 phút (xem tiến độ ở tab **Actions** của repo).
Cách làm: `.github/workflows/deploy.yml` build bằng `npm run build`; `vite.config.js` đặt đường dẫn gốc `/jojo-2p-mobile/` cho bản build.
Muốn xem thử bản build trên máy: `npm run build` rồi `npm run preview`, mở http://localhost:4173/jojo-2p-mobile/.
Lần đầu cần bật một lần: repo → **Settings → Pages** → *Source* chọn **GitHub Actions** (tài khoản miễn phí thì repo phải để Public).

## Cách chơi

Mở game là vào **màn Start**:
- **VERSUS**: **PLAYER VS PLAYER** (2 người một máy) **PLAYER VS COM** (đấu với máy; người 1 điều khiển, bạn chọn nhân vật cho cả mình lẫn máy) hoặc **COM VS COM** (hai máy tự đấu, bạn chọn nhân vật cho cả hai rồi ngồi xem). Mỗi nhân vật do máy cầm đánh theo tính cách riêng ở mọi mức. **COM LEVEL** ở cùng trang chọn mức khó của máy: **EASY**, **NORMAL**, **HARD**, **EXPERT** (chỉ khác độ nhanh, độ tinh và độ ngắm chuẩn; HARD còn biết đứng ngoài tầm nhử bạn đánh hụt rồi lao vào phạt; EXPERT giỏi nhất: nhảy né lúc bạn lấy đà, bắn đón, chỉ đánh khi chắc trúng, không thêm máu hay sát thương); được lưu lại, RESET trong Settings đưa về NORMAL.
- **SETTINGS**: **HEALTH** (hệ số máu tối đa) và **DAMAGE** (hệ số sát thương), mỗi cái chọn ×0.5, ×0.75, ×1, ×1.5, ×2, ×3. **SOUND** là âm lượng: bấm vào số để gõ số bất kỳ từ 0 tới 100, bấm mũi tên thì thêm bớt 5%; gõ được cả trong menu tạm dừng. **MUSIC** là âm lượng nhạc nền, chỉnh y như vậy. Cài đặt được lưu lại cho lần sau. **RESET** đưa về mặc định (không đụng tới CONTROLS).
- **SETTINGS → CONTROLS**:
  - **TOUCH LAYOUT** (điện thoại): kéo joystick, nút chiêu, nút đổi chiêu tới chỗ muốn; chạm để chọn rồi bấm − / + đổi cỡ (50% đến 160%). Có hai bố cục riêng: **1 PLAYER** (đấu với máy, đặt đâu trên màn cũng được) và **2 PLAYERS** (mỗi người trong nửa màn của mình, **COPY TO** chép sang bên kia). Tự lưu; **RESET** đưa bố cục đang xem về mặc định.
  - **KEYBOARD** (máy tính): chạm vào ô rồi bấm phím mới. Phím đang dùng ở ô khác thì hai ô đổi cho nhau. Không đặt được Esc, P (tạm dừng), Ctrl, Alt, phím Windows, F1–F12. Phím ở các màn menu không đổi theo.
- Điện thoại: chạm vào nút; ở dòng HEALTH/DAMAGE chạm mũi tên trái/phải để đổi. Bàn phím: W/S hoặc ↑/↓ chọn, Enter chọn, A/D hoặc ←/→ đổi giá trị, Esc quay lại.
- Màn chọn nhân vật có nút **◀ BACK** (Esc) để về menu. Hết trận có nút chơi lại, đổi nhân vật (Esc), **Main menu** (M).
- Chọn nhân vật xong thì vào trận luôn.
- **Tạm dừng**: nút ⏸ giữa phía trên, hoặc phím P / Esc. Có RESUME, RESTART, SOUND, MUSIC, CHANGE STAGE, CHANGE CHARACTERS, MAIN MENU. Chuyển sang ứng dụng khác thì tự tạm dừng.

Máy (COM): đi tới dùng chiêu thường, thỉnh thoảng lùi, có lúc lùi ra hay nhảy né khi thấy bạn ra đòn, chiêu đang chọn còn hồi thì bấm đổi sang chiêu đã xong.

Trước mỗi trận, mỗi người chọn một nhân vật (chạm vào thẻ, hoặc dùng phím: người 1 A/D đổi, F chọn; người 2 mũi tên đổi, L chọn).
Hai người que ragdoll đánh nhau: bị đánh bay thì lưng bụng bị kéo đi trước, tay chân duỗi lại phía sau; hết máu mới ngã oặt. Hết máu (150) là thua. Chữ trong game là tiếng Anh.

### Map

Chọn nhân vật xong thì chọn map. Ô **RANDOM** bốc một map bất kỳ. Cơ chế của map tắt được trong Settings (GIMMICKS). Máy quay tự đi theo và thu phóng theo hai người.

- **CLASSIC**: sàn phẳng, không cơ chế.
- **CAPE CANAVERAL**: Pucci đi lại trên sân; lúc C-MOON hiện ra thì cả hai người rơi ngang ra xa Pucci, đứng ngang trên tường và mặt bên đồ vật, một lúc sau rơi lại xuống đất. Không mất máu. Đứng và trèo lên được quầy vé, tàu Explorer, sàn ngắm cảnh, tên lửa treo, ban công...
- **SUPER FLY**: cột điện nhốt người. Có người trong cột thì Toyohiro trèo dần lên đỉnh (cột trống thì đứng yên chờ), bắn dây rồi đu ra ngoài. Từ lúc đó ai rời cột sau cùng sẽ hoá thép từ chân lên đầu trong 5 giây rồi chết, trừ khi có người vào cột. Đạn hay thiên thạch chạm chân cột hay mặt sàn trong cột thì vỡ; 2 giây sau cột tạo bản sao bắn ngược lại theo đường cũ (đòn tay thì cánh tay thép thò ra đánh lại), ai đứng đó đều trúng.
- **COLOSSEUM**: sau 10 giây Chariot Requiem trồi lên, mỗi trận một lần. Cả hai ngủ gục 4 giây rồi tỉnh dậy trong xác của nhau: máu ở lại với cơ thể, Stand và chiêu đi theo người chơi. Hiện ra được khoảng 45 giây thì màn hình xoẹt giật như bị xoá thời gian, Diavolo hiện ra cho King Crimson đập vỡ quả cầu ánh sáng sau lưng hắn; Requiem tan, ai về xác nấy. Đánh nó không có tác dụng.
- **BOHEMIAN RHAPSODY**: nhân vật truyện tranh thay phiên chui ra từ sách. Chạm Van Gogh thì súng bay vào tay, khoảng 10 giây sau tự bắn vào đầu hai phát là chết, trong lúc đó vẫn đi và đánh được, hạ Van Gogh kịp thì thoát; chạm Pinocchio thì bị mũi đâm văng ra; tới gần đàn dê thì hoá thành sói, chỉ đi và cắn được, bị chúng đuổi đánh. Mỗi nhân vật có 50 máu, đánh hết máu thì nó chết và bùa tan.

11 map JoJo trước đây đã bỏ (còn trong lịch sử git).

### Nhân vật

| Nhân vật | Stand | Chiêu đặc biệt |
|---|---|---|
| Viviano Westwood (tóc húi cua, áo xanh nhạt tay ngắn, tự đánh) | Planet Waves (người cơ bắp đỏ cam, chỉ hiện khi gọi thiên thạch: một tay chỉ lên trời, ngửa đầu nhìn lên) | Lính gác vật lộn: túm, khoá, đá đối thủ vào đường bay của thiên thạch. Chiêu thường **Guard Toss** (4, hồi 2,5 giây): túm theo hướng joystick, giữ 1 giây rồi quăng, đang giữ thì đẩy joystick đổi được hướng ném. **Deadlock** (6, hồi 12 giây): đứng sát thì khoá 6 giây rồi quật, đối thủ lắc joystick thì còn 4 giây; đang khoá vẫn gọi được thiên thạch. **Boot Kick** (25, hồi 6 giây): đá hất chéo lên trời. **Meteor Call** (45, hồi 5 giây) và **Giant Meteor** (60, hồi 8 giây, xuyên bục và vách): giữ joystick chọn hướng thiên thạch tới, buông ra là gọi, 3 giây sau tới nơi. Thiên thạch tan sát người gọi; hai Westwood đấu nhau thì trúng thiên thạch của nhau. |
| Sale (tóc cam dựng, áo trắng dài không tay) | Kraft Work (giáp xanh lá; Stand cận chiến: ra đánh thay Sale) | Lối chơi: phản đòn, áp sát. **Nội tại**: vật bay trúng người Sale thì bớt 30% sát thương và bị ghim lại; đứng gần vật đang ghim thì Kraft Work tự gõ nạp lực. Chiêu thường **Kinetic Punch** (10, hồi 2,4 giây): đấm người, ghim vật bay, chỉnh hướng vật đang ghim, đặt bẫy vô hình lên đất hay tường. Chiêu đặc biệt: **Kinetic Barrage** (30, đấm liên hoàn 2 giây, đối thủ choáng tại chỗ, chặn hết vật bay trong tầm), **Release** (búng tay thả mọi vật đang ghim, dùng được cả lúc đang bị đánh, hồi 1 giây), **Tap Shot** (50, gõ 3 giây rồi bắn, tự nhắm, hồi 15 giây), **Rubble Lock** (mảnh đá ghim ngẫu nhiên quanh Sale, 12 mỗi viên khi rơi) |
| Ringo Roadagain (tóc bạc, áo trắng cổ cao, đai đạn vàng) | Mandom (bám trên vai Ringo, chỉ hiện khi tua thời gian) | Khẩu Colt 6 viên, hết thì tự nạp 2,5 giây. Chiêu thường **Quick Draw** (20, hồi 2 giây). Fan the Hammer (bắn hết ổ, mỗi viên 7 và hất văng, bay đúng hướng đang đẩy joystick), True Man's World (đứng chờ 1,5 giây, bị đánh thì vẫn đứng vững và bắn trả 30), Deadeye (ngắm bằng joystick, thả joystick là bắn, đủ 1,5 giây thì 45, trượt thì hở 1 giây), Six Second Rewind (cả trận quay về 6 giây trước, hồi 6 giây, không lùi quá mốc vừa tua về, chỉ chết mới cản được) |
| Jotaro Kujo Phần 3 (mũ và áo khoác đen dài) | Star Platinum (tím; Stand cận chiến: ra đánh thay Jotaro) | Lối chơi: áp sát, dồn đòn. Chiêu thường **ORA!** (15, hồi 2,5 giây). Ora Ora Rush (đấm liên hoàn 45; giữ nút là **Judge**: tóm cổ đấm liên hoàn rồi đấm mạnh, 55, hồi 14 giây), Star Finger (35, tầm 450), Inhale (hít, kéo đối thủ lại gần), Star Platinum: The World (dừng thời gian 5 giây, đòn dồn lại rồi nổ cùng lúc, hồi 45 giây) |
| DIO Phần 3 (áo khoác vàng, băng trán xanh) | The World (vàng; Stand cận chiến: ra đánh thay DIO) | Lối chơi: áp sát, dịch chuyển, ném dao. Chiêu thường **MUDA!** (15, hồi 2,5 giây); lúc đang dừng thời gian thì chiêu 3 thành **Donut** (The World ra sau lưng đấm thủng bụng, 50). Muda Muda Rush (đấm liên hoàn 45), Checkmate (2 lượt, mỗi lượt 5 con dao xoè quạt, 5 mỗi con, hồi 12 giây; giữ nút là **Muda Knife**: hô MUDA liên tục 2,55 giây rồi DIO tự tay ném một con dao 50), Blink (dịch chuyển khoảng 250 theo joystick, hồi 5 giây), The World (dừng thời gian 5 giây, hồi 30 giây) |
| Josuke Higashikata Phần 4 (đồng phục xanh đậm, tóc pompadour) | Crazy Diamond (hồng, xanh nhạt; Stand cận chiến: ra đánh thay Josuke) | Lối chơi: đặt bẫy, đa năng. Chiêu thường **DORA!** (15, hồi 2,5 giây). Dorarara Rush (đấm liên hoàn 45, đấm vỡ tường thì văng mảnh), Concrete Wall (dựng tường, mọc trúng đối thủ thì nhốt 3 giây, hồi 12 giây), Blood Cutter (15, bấm lần 2 bắn mảnh kính hình trái tim đuổi theo 25, lần 1 trượt thì búng sỏi 10), Motorcycle Rush (lái xe máy đâm 20, nổ 30, hồi 15 giây) |
| Giorno Giovanna Phần 5 (đồng phục tím, tóc vàng tết bím) | Gold Experience (vàng; Stand cận chiến: ra đánh thay Giorno) | Lối chơi: gài sinh vật cho đối thủ đánh nhầm. Chiêu thường **USELESS!** (12, hồi 2,5 giây). Useless Rush (đấm liên hoàn 37,5), Root Surge (rễ lao trên mặt đất, 20), Life Giver (ếch che trước ngực rồi nhảy quanh map, ai đánh trúng thì tự chịu đòn), ô 4 bấm là Sensory Overload (8, tách hồn 2 giây), giữ là Self Heal (hồi 30 máu), hồi 12 và 15 giây, chung ô |
| Okuyasu Nijimura Phần 4 (đồng phục navy ngắn hở eo, tóc đen ngắn) | The Hand (trắng, giáp xanh, gai vàng; Stand cận chiến: ra đánh thay Okuyasu) | Lối chơi: ít đòn nhưng rất nặng. Chiêu thường **Heavy Knuckle** (15, hồi 2,5 giây). ô 1 bấm là Hand Rush (đấm liên hoàn 45), giữ là Erase Rush (tay phải quẹt xoá liên tục 1,2 giây, tổng 40, mất nhiều nhất một tay hay một chân, hồi 14 giây); Erase (lấy đà 1,5 giây rồi quẹt, không gì cắt được: 50 và mất một tay hay một chân tới hết trận; xoá luôn vật bay, đất, bục, tường của Josuke), ô 3 bấm là Space Pull (kéo đối thủ tới trước mặt, tầm 600), giữ là Teleport (tự dịch chuyển tới 600), cả hai kéo luôn vật đang bay vào mình, đau thêm 50%; Stomp Rush (đấm ngã, giẫm liên hồi rồi đá bay, tổng 45, hồi 12 giây) |
| Enrico Pucci Phần 6 (áo choàng linh mục đen; có C-MOON thì tóc trăng non) | Whitesnake, rồi C-MOON (Stand cận chiến: ra đánh thay Pucci) | Lối chơi: mưu mô, đánh úp. Whitesnake: chiêu thường **Disc Punch** (12) làm một chiếc đĩa lòi khỏi đầu đối thủ; Uoshaa Rush (đấm liên hoàn 37,5); ô 2 bấm là Disc Steal (giật chiếc đĩa đó: mất đĩa Stand thì không gọi được Stand, mất đĩa ký ức thì quên 2 chiêu, mất cả hai thì 5 giây sau chết), giữ là Disc Throw; ô 3 bấm là Melting Illusion (phản đòn, người đánh choáng 1 giây), giữ là Fourteen Words (đọc đủ 14 từ thì thành C-MOON); ô 4 bấm là Heart Pierce (25, sau lưng 45, đối thủ trượt xuống rồi nằm, tổng 2 giây), giữ là Pistol (4 phát). C-MOON: **Inversion Punch** (8, rồi mất 2 máu mỗi giây tới khi bị đấm lại; đấm xuống đất thì đất lật lên kẹp người), Ushaa Rush (15, hai giây sau người lộn ngược lỗ chỗ mất thêm 30), Zero Gravity (phản đòn, đối thủ lơ lửng 5 giây), Self Inversion (bất tử 1 giây), Rock Launch (4 mảnh đất). Giữ nút đổi chiêu để lái Stand từ xa: Stand đi, nhảy như người, giữ lên 0,5 giây thì bay. Ở CAPE CANAVERAL, Pucci có C-MOON đi vào tường nào thì tường đó thành sàn |

Mất một tay thì đòn tay yếu đi 30%, mất hai tay thì chỉ còn chiêu không cần tay. Mất một chân thì nhảy lò cò, mất hai chân thì bò. Lấy lại bằng Self Heal của Giorno hoặc khi Ringo tua về trước đó.

Nhân vật vẽ trên khung người que: khối màu hai tông sáng tối, mép mảnh cùng tông, nếp vải, tóc nhiều lớp; không vẽ mắt, mũi, miệng nhưng có đủ râu, sẹo, hình xăm, trang sức.
Bảng tóm tắt bộ chiêu từng nhân vật: `design/bo-chieu.md`.

Mã vẽ: `src/figures/` (`core.js` bộ vẽ chung, `props.js` khung vẽ đồ vật, `stick/` từng nhân vật). Xem tất cả hình bằng `npm run dev` rồi mở `/design/tat-ca.html`.
Phong cách vẽ (JoJo Stick Nodes, không viền, dáng mảnh): `src/figures/stick/`, mỗi nhân vật một file gồm người, Stand và đồ vật. Đã vào game: Sale, Westwood, Ringo, Jotaro, DIO, Josuke, Giorno, Okuyasu, Pucci (nối ở `stick/index.js`). Vẽ xong, chưa vào game: Jonathan, Dio Phần 1, Johngalli A. (kèm Manhattan Transfer). Ghi chú đối chiếu với ảnh gốc: `design/ghi-chu/`. Xem ở `/design/thu-phong-cach.html?who=dio` và `/design/thu-do-vat.html?who=johngalli`.

Đã có hình, chưa có bộ chiêu nên chưa vào màn chọn: DIO + The World, Made in Heaven của Pucci, Jonathan, Dio (Phần 1), Johngalli A. + Manhattan Transfer. Hình cũ đã xoá, phải vẽ mới: Death 13, Weather Report + Stand.

Dưới tên nhân vật là các ô chiêu 1, 2, 3...: viền trắng là chiêu đang chọn, ô vàng là dùng được, ô tối là đang hồi (phần sáng dâng dần lên).

### Trên điện thoại

Nút **bốn góc vuông** (góc trên phải ở menu và màn chọn nhân vật, giữa phía trên khi đang đấu) bật/tắt **toàn màn hình**; trên Android còn giữ màn hình nằm ngang. Safari trên iPhone không hỗ trợ nên không hiện nút này.

Game tự phủ kín màn hình ngang của điện thoại, không cần bật toàn màn hình (cao cố định, màn càng dài thì nhìn được càng rộng); joystick và thanh máu tự chừa tai thỏ.

Mỗi người có **1 joystick** (sát mép ngoài), **1 nút chiêu ✊** (phía trong; chiêu đang chọn xem ở ô dưới tên) và **1 nút đổi chiêu ⇄** (phía trên joystick), ở góc dưới bên mình.

- Joystick: kéo trái/phải để đi; giữ lên khoảng 0,16 giây để nhảy (một lần). Không có đỡ đòn.
- Chạy liền một hướng 0,4 giây thì tự tăng tốc. Rơi sát mép vực hay bục thì tự trèo lên. Gạt xuống rồi thả ngay: tụt khỏi bục. Giữ xuống khi đứng trên đất: cúi, đi chậm được.
- Đánh thường: kéo joystick rồi thả, đánh về hướng vừa kéo (lên, xuống, chéo, ra sau; mũi tên quanh người chỉ hướng khi đánh thường đã hồi). Kéo về giữa rồi thả thì huỷ. Vừa gạt xuống tụt bục thì thả ra không đánh. Vòng vàng mảnh quanh joystick là đánh thường đang hồi. Đánh lên hất đối thủ cao hơn.
- Nút chiêu: bấm là tung chiêu đang chọn, theo hướng đang đẩy joystick; không đẩy thì ra thẳng theo hướng mặt (game không tự nhắm hộ). Gọi thiên thạch: bấm nút rồi giữ joystick chọn hướng nó tới, buông ra là gọi (không đẩy thì từ trên đầu xuống), nó luôn bay về Westwood; phát bắn trả True Man's World tự nhắm. Bấm lúc đang bận thì chiêu ra ngay khi rảnh (trong 0,18 giây).
- Nút đổi chiêu ⇄: bấm là đổi sang chiêu kế tiếp (1 → 2 → 3 → ... → 1), đổi được cả lúc chiêu đang hồi và lúc đang choáng, bị đánh bay.
- Mỗi chiêu có số hồi riêng (đa số 8 giây; Westwood 12, 6, 5, 8 giây; Deadeye 10 giây), tính từ lúc tung, chỉ theo thời gian (vòng xanh xám quanh nút chiêu và ô chiêu dưới tên đầy dần).

### Trên máy tính

Phím mặc định (đổi được ở SETTINGS → CONTROLS → KEYBOARD):

| | Người 1 (XANH) | Người 2 (ĐỎ) |
|---|---|---|
| Đi trái / phải | A / D | Mũi tên trái / phải |
| Nhảy | W | Mũi tên lên |
| Chạm nhanh: tụt khỏi bục | S | Mũi tên xuống |
| Giữ: cúi | S | Mũi tên xuống |
| Đánh thường: nhả hết phím hướng, đánh về hướng vừa giữ | (như joystick) | (như joystick) |
| Tung chiêu đang chọn | F | L |
| Đổi chiêu | R | O |

Người không tự quay về phía đối thủ: đi hướng nào thì quay mặt hướng đó và giữ nguyên khi dừng lại; lúc đánh hay tung chiêu thì quay theo hướng joystick, lúc ngắm súng thì theo hướng ngắm; đang nhảy hoặc bị đánh văng thì giữ hướng cũ. Người tự đánh (không có Stand cận chiến) đấm luân phiên từng tay một, tay kia buông thả.

Lúc gọi Stand (tung chiêu đặc biệt), người dùng có aura màu Stand của mình (Planet Waves cam đỏ, Kraft Work xanh lá, Mandom tím): viền sáng ôm dáng người và lưỡi lửa uốn lượn bốc lên.

### Sát thương

- Mỗi nhân vật có một **chiêu thường** riêng, hồi khoảng 2–3 giây (xem bảng nhân vật).
- Hai người đấm cùng lúc vào nhau: **CLASH**, hai nắm đấm chạm nhau rồi cả hai bật ra, không ai mất máu. Hai loạt đấm liên hoàn cũng CLASH: đấm chạm nhau tới hết loạt, không ai mất máu, cả hai bị đẩy ra nên không ai tiến sát lại được, cú cuối thì cùng bật lùi.
- Đòn mạnh đánh bay theo hướng lực, càng mạnh càng xa. Đập mạnh vào tường hay đất: **SLAM**, tường nứt, dính lại một nhịp, mất thêm 5. Càng ít máu càng bay xa.
- Bị đánh bay chỉ mất điều khiển tối đa 0,5 giây, sau đó đang trên không vẫn lái và đánh được.
- Máu dưới 25%: **MENACING**, hồi chiêu nhanh hơn 30%.
- Chiêu đặc biệt: xem bảng nhân vật ở trên.
- Không có đỡ đòn: muốn tránh thì lùi ra hay nhảy.
- Không có miễn đòn: bị đánh văng hay choáng vẫn trúng đòn tiếp được.
- Bẫy Kinetic Punch của Sale ghim được cả người đang bị đánh văng rơi vào.
- Đánh trúng Stand đang hiện ra thì người dùng cũng mất máu.
- Chiêu tối thượng: chưa làm (điều kiện mở chưa chốt).

Số "fps" ở giữa trên cùng cho biết game chạy mượt đến đâu (60 là mượt nhất).

## Các giai đoạn

- [x] Giai đoạn 1: hai người que đánh nhau được, thanh máu, thắng thua.
- [x] Điều khiển mới: joystick + nút chiêu, đỡ đòn, chiêu đặc biệt ngẫu nhiên (tạm thời).
- [x] Điều khiển kiểu ô chiêu: thả joystick là đánh thường, nút chiêu, nút đổi chiêu, ô 1 2 3 có hồi riêng. Bỏ đỡ đòn (Guard, PERFECT).
- [x] 2 nhân vật JoJo đầu tiên: Viviano Westwood (Planet Waves), Sale (Kraft Work), màn chọn nhân vật.
- [x] Hình dạng 3 nhân vật mới: Ringo Roadagain (Mandom), N'Doul (Geb), Secco (Oasis).
- [x] Chiêu đặc biệt của Ringo Roadagain (Mandom)
- [x] Sửa cơ chế chính: ragdoll mềm hơn, Stand đỡ sát người, trúng Stand mất máu, hồi chiêu 3,5 giây
- [x] Joystick điều khiển hướng đòn đánh
- [x] Làm lại Westwood (vật túm: Meteor Shower, Meteor Grip, Sky Kick), aura cho Stand cận chiến
- [x] Đổi bộ chiêu Westwood: thiên thạch rơi chậm, Giant Meteor, Baton Strike; bỏ Meteor Grip, Sky Kick
- [x] Màn chọn nhân vật dạng cuộn: mỗi bên hiện 3 nhân vật, vuốt/chạm thẻ bên cạnh để cuộn, chạm thẻ giữa để chọn (bàn phím: A/D, F và ←/→, L)
- [x] Menu chọn nhân vật kiểu JoJo: nền tím chấm lưới, chữ vàng viền đen, vạch sét chia đôi; thẻ hai bên là bóng đen có dấu hỏi trắng trên ngực
- [x] Màn chọn nhân vật chạy nhẹ: nền và hình nhân vật vẽ một lần rồi lưu thành ảnh (trước ~147 ms/khung, giờ ~1,5 ms); thêm chữ ゴゴゴ rung rinh, chữ VS, chớp sáng khi chốt nhân vật
- [x] Thanh máu kiểu truyện tranh: khung nghiêng vàng viền mực, vệt hồng cho thấy máu vừa mất, dưới 30% thì đỏ nhấp nháy; băng tên nhân vật và Stand; bỏ chữ BLUE/RED (màn thắng hiện tên nhân vật)
- [x] Hệ thống đỡ đòn: thanh Guard, GUARD BREAK, PERFECT, chống stun lock; máy biết thả đỡ khi guard sắp vỡ
- [x] Bỏ N'Doul (Geb); thiên thạch của Westwood hiện ra muộn hơn, không ép Baton Strike
- [x] Làm lại Westwood lần nữa: Guard Toss, Deadlock, Boot Kick, Meteor Call và Giant Meteor chọn được hướng; bỏ dùi cui và Meteor Shower
- [ ] Thêm nhân vật JoJo, chiêu tối thượng
- [x] Màn Start: Versus (PvP, Player vs COM), Settings (hệ số máu, hệ số sát thương); máy đánh cơ bản
- [x] Màn đấu sa mạc Arizona lúc hoàng hôn (không khí Steel Ball Run): trời chuyển tím-hồng-cam, mặt trời lặn sau dãy mesa, xương rồng saguaro, đá, mây trôi và bụi cát bay; nền vẽ một lần thành ảnh nên nhẹ. (đã bỏ)
- [x] 11 map JoJo rộng có địa hình và cơ chế riêng, màn chọn map, chiêu thường riêng từng nhân vật, làm lại đỡ và di chuyển, menu tạm dừng, COM VS COM
- [x] Bỏ 11 map JoJo cũ
- [x] Map Cape Canaveral (đổi trọng lực), màn chọn map có RANDOM, nút tắt cơ chế
- [x] Map Super Fly (Toyohiro, hoá thép, cột dội đòn)
- [x] Map Colosseum: Chariot Requiem tráo xác
- [x] Map Bohemian Rhapsody (Van Gogh, Pinocchio, đàn dê và sói)
- [x] Đưa lên GitHub Pages: tự build và cập nhật mỗi lần push
- [ ] Chơi offline (PWA)
- [ ] Đóng gói Android bằng Capacitor
