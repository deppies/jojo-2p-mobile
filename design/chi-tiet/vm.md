# Làm việc với vm

Người dùng chốt 2027-01-02. Có luật mới thuộc loại việc này thì ghi vào đây.

## Chia việc
- Máy Windows (thư mục OneDrive): chỉ THIẾT KẾ và QUYẾT ĐỊNH, tức chữ trong design/ (ghi chú wiki, danh sách chiêu, phác một nét, chốt số, sổ theo dõi). Agent ở đây giữ quyền chặt. Không sửa src/, tools/ ở đây, trừ lúc gộp nhánh từ vm.
- vm (Ubuntu trong WSL2): MỌI việc viết mã, kể cả vẽ hình nhân vật, Stand, map; tự test; đo cân bằng; sửa lỗi. Agent ở đây chạy quyền thoáng (người dùng tự bật Bypass permissions cho phiên vm).
- Windows giữ nhánh `main` và là nơi duy nhất đẩy lên GitHub. vm làm trên nhánh riêng.

## vm là gì, có gì
- Trong app: máy SSH tên `vm` (host `ubuntu-wsl` trong ~/.ssh/config của Windows, cổng 2222). Thư mục dự án: `/home/dinhp/jojo-2p-mobile`.
- Bị cắt khỏi Windows: không có /mnt/c, không chạy được chương trình Windows. Không có quyền đẩy lên GitHub (kéo từ GitHub thì được, kho công khai). RAM tối đa 4 GB, dùng chung CPU với máy.
- Có: Node (nvm), Claude Code, Playwright + Chromium, kho mp3 đã cắt (design/kho-tieng), công cụ đo tỉ lệ thắng (bị git bỏ qua qua .git/info/exclude, giữ nguyên, KHÔNG commit).
- Không có: tai-ve/ (mp3 gốc 875 MB), .env.trello (không chạy `npm run trello` trên vm).
- Tác vụ Windows "Ubuntu WSL giu chay" bật Ubuntu khi đăng nhập. SSH báo "Connection refused" thì xem `wsl -l -v`, chạy lại tác vụ đó.

## Giao một việc cho vm
1. Trên Windows: phần liên quan đã commit và đẩy lên GitHub (vm chỉ thấy những gì có trên GitHub).
2. Phiên chính trên Windows mở phiên trên máy `vm`, mỗi việc một worktree và một nhánh riêng (ví dụ `vm/giap`), cắt từ `origin/main` mới nhất. Nhiều phiên cùng lúc thì mỗi phiên một worktree, không đụng file của nhau.
3. Lời giao việc ghi rõ: đọc CLAUDE.md và các file bắt buộc của việc đó, làm gì, xong thì thế nào. Phiên vm theo mọi luật trong CLAUDE.md (báo chiêu trước, đọc ghi chú wiki, TUNE, showReach...).
4. Phiên vm làm xong: tự test (cach-test.md), commit vào nhánh của mình (KHÔNG commit công cụ đo), rồi báo: đã làm gì, số đo, ảnh chụp để duyệt, mục đã ghi vào design/tu-test.md.

## Kéo kết quả về và duyệt
- Duyệt theo buổi: cuối buổi gom các nhánh xong, cho người dùng xem ảnh chụp và tóm tắt một lần.
- Kéo về Windows qua SSH (remote `vm` trỏ tới `ubuntu-wsl:jojo-2p-mobile`): `git fetch vm <nhánh>`, xem diff, người dùng duyệt xong thì gộp vào `main` rồi đẩy lên.
- Hai nhánh cùng sửa một file thì gộp từng nhánh, chạy lại test trên bản đã gộp.
- Sau khi đẩy, vm `git pull` để bản main trên vm khớp.

## Chép file không nằm trong git sang vm
- Từ Windows: `wsl -u root` kèm dữ liệu qua stdin (tar), hoặc chép vào `\\wsl$\Ubuntu\home\dinhp\...`. KHÔNG bật lại automount hay interop.
- KHÔNG chép khoá, mật khẩu (.env.trello, token GitHub) sang vm nếu người dùng chưa đồng ý.
