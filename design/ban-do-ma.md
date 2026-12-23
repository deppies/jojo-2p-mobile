# Bản đồ mã

Đọc file này trước khi sửa mã, rồi mở đúng hàm cần sửa (tìm theo tên hàm, đừng đọc cả file).
Ghi tên hàm chứ không ghi số dòng, vì số dòng đổi liên tục. Đổi cấu trúc (thêm file, đổi tên hàm, thêm chỗ móc) thì sửa file này luôn.

## Một trận chạy thế nào
1. `GameScene.update` mỗi khung: `Controls.read` (người) hoặc `ComAI.read` (máy) cho ra `{ move, jump, drop, basic, special, cycle, aim }`.
2. `Fighter.update(input)`: đi, nhảy, trèo, quay mặt, rồi `useBasic` (đánh thường) hay `useSpecial` (chiêu đặc biệt đang chọn → `special.run(f, opp, now, scene)` trong moves/<tên>.js).
3. Đòn tay: `Fighter.punch` / `rushLock` / `standPunch` tạo `f.attack` → `GameScene.checkHit`, `checkStandHits` xét trúng → `GameScene.applyHit` → `Fighter.takeHit` (máu, văng, khựng).
4. Vật bay: `GameScene.spawnProjectile` → `updateProjectiles` (di chuyển, xét trúng bằng `Fighter.bodyTouch` / `standTouch` theo cả đoạn bay trong khung) → `applyHit`.
5. Map: `StageRunner` (stages/index.js) gọi `update`, `draw`, `advise` (gợi ý cho máy) của cơ chế map.
6. Thời gian trong trận: `scene.now`. Tua (Mandom): `GameScene.record` / `restore` / `startRewind`, mỗi Fighter `snapshot` / `restore`.

## File chung
| File | Làm gì | Hàm hay sửa |
|---|---|---|
| src/rules.js | TUNE luật chung: life, move, input (buffer, aimKeep, holdUp), special (cooldown), hit (stagger, lightMax) | – |
| src/specials.js | `BASIC` (cú đấm chung, hiện không ai dùng), `tuned()` nối TUNE vào chiêu | – |
| src/Controls.js | joystick, nút chiêu, nút đổi chiêu, bàn phím; thả joystick = đánh thường | `read`, `readTouch`, `layout`, vẽ: `drawState`, `showCycle` |
| src/ComAI.js | máy: `read` (tự đưa hướng nhắm khi ra đòn) → `think` (quyết đi, nhảy, đánh); `attack` | gọi riêng từng nhân vật: `saleAdvice`, `ringoMove`/`ringoPlan`/`ringoSteer`, `meteorComing`/`dodgeGiant` |
| src/Fighter.js | thân ragdoll, di chuyển, ra đòn, trúng đòn, vẽ | `update`, `useBasic`, `rushLock`, `punch`, `useSpecial`, `cycleSpecial`, `takeHit`, bị đánh bay `startFly`/`flyBack`/`flyShape`, `holdShape`, `shoot`, `gunDir`/`gunHand`, `bodyTouch`, `standTouch`, `standPunch`, `snapshot`/`restore`, `pose`, `draw` |
| src/GameScene.js | trận: camera, máu, ô chiêu, vật bay, va chạm, tua thời gian, kết trận | `update`, `applyHit`, `checkHit`, `checkStandHits`, `clash`, `spawnProjectile`, `updateProjectiles`, `pinProjectile`/`firePinned`, `drawSlots`, `drawHealth`, `endMatch` |
| src/reach.js | `showReach`: vẽ hình đo tầm cho nút Tầm đánh | – |
| src/characters.js | danh sách nhân vật ở màn chọn | – |
| src/screen.js | khung 720 cao, rộng 1280–2000, safePad | – |
| src/settings.js | cài đặt lưu máy (GIMMICKS, nhân máu...) | – |
| design/chinh-so.html + .js, tools/tune-server.js | trang chỉnh số | xem mục Trang chỉnh số bên dưới |

Cờ trong khai báo nhân vật mà Fighter/GameScene đọc: `standMelee` (Stand đứng trước đánh thay), `standCling` (Mandom bám vai), `standWorn` (Stand mặc trên người), `standMoves` (chiêu nào mới hiện Stand), `rewinds`, `gun` (có ổ đạn, dáng bắn của Ringo), `lean`, `look`/`standLook` (hình vẽ), `basic.kind` (`punch` | `baton` | `shot`).

## Nhân vật
Mỗi file src/moves/<tên>.js: `TUNE` ở đầu, mã chiêu ở giữa, khai báo nhân vật ở cuối (`specials: [tuned(TUNE.x, { name, run })]`).
Chi tiết lối chơi: design/chi-tiet/<tên>.md. Bảng chiêu: design/bo-chieu.md.

### Westwood — src/moves/westwood.js
| Chiêu | TUNE | Mã |
|---|---|---|
| Cell Lock | `cellLock` | run trong khai báo → `Fighter.rushLock`, `driveRush`, `clinch`, `clinchThrow`, `specialInClinch` (tung chiêu lúc đang khóa) |
| Meteor Shower | `meteorShower` | `callMeteors` (Planet Waves gọi), run trong khai báo; bay: `GameScene.pullMeteor`/`stepPull` |
| Giant Meteor | `giantMeteor` | `giantMeteor`, `stepGiant`, `pathClear`; vỡ tung: `untilBreak`, `shatterGiant`, tan gần Westwood (mọi thiên thạch): `meltNear`, `willHit`; vết nứt `giantCracks` + `GameScene.drawCracks` |
| Baton Strike (thường, `kind: 'baton'`) | `basic` | `batonStrike`, `hitBaton` (GameScene gọi), dáng `batonPose`, `batonStance`, vẽ `drawBaton`, `batonLine` |
| Dáng | – | `actingHand`, `actingLean`, `standLift` |
| Máy | – | `meteorComing`, `dodgeGiant`, `meteorsOf` |

### Sale — src/moves/sale.js
| Chiêu | TUNE | Mã |
|---|---|---|
| Kinetic Punch (thường, `kinetic: true`) | `basic`, `trap` | qua `Fighter.punch`, đường đấm `Fighter.standPunch`; xét chạm: `GameScene.checkStandHits` (vật bay `punchShots` → người → bẫy `placeTrap`; `atk.spent`: cú này đã dùng); dáng và vệt đấm `posePunch`, `drawPunchTrail`, sóng xung kích `GameScene.shock`; mặt bị đấm: `punchSpot`, `findSurface`, `castRay`; bẫy: `stepTraps`, `pin`, `releasePins`, `freeLimb` |
| Nội tại gõ vật bị ghim | `pin`, `tap` | `stepTap`, `hitTap`, `tapBase`; GameScene `pinProjectile`, `firePinned`, `punchShots` |
| Pebble Throw | `pebble` | `startThrow`, run trong khai báo |
| Tap Shot | `tapShot` | `startTapShot`, `stepShot`; viên đạn bay khi hết `holdUntil` trong `GameScene.updateProjectiles` |
| Kinetic Field | `field` | `startField`, `stepField`, vẽ `drawField` |
| Chung | – | `newKW` (trạng thái `f.kw`), `stepSale` (GameScene gọi mỗi khung), `interruptSale`, `saveSale`/`loadSale` (tua thời gian) |
| Máy | – | `saleAdvice` (gần cuối file) |

### Ringo — src/moves/ringo.js
Trạng thái chính là `f.gunMode` (quick, fan, duel, whiff, answer, eye), `f.ammo`, `f.reloadAt`.
| Chiêu | TUNE | Mã |
|---|---|---|
| Quick Draw (thường, `kind: 'shot'`) | `basic` | `quickDraw`, `tickDraw` |
| Fan the Hammer | `fan` | `startFan`, `tickFan` (độ nảy `fanClimb`, đẩy lùi) |
| True Man's World | `duel` | `startDuel`; `Fighter.takeHit` hỏi `standsFirm` rồi gọi `answerHit`; `applyHit` bỏ qua `onHit` khi `res.firm` |
| Deadeye | `deadeye` | `startEye`, bấm lần nữa trong `ringoTick`, `fireEye` |
| Six Second Rewind | `rewind` | run trong khai báo → `Fighter.windWatch`, `GameScene.startRewind`, `playRewind`, cảnh `drawRewind` |
| Ổ đạn | `gun` | `canShoot`, `dryFire`, `tickReload`, `gunWalk`, ổ đạn trên màn hình `drawCylinder`; chiêu cần đạn ghi `can` trong khai báo |
| Dáng | – | `ringoPose` (`poseShot`, `poseDuel`, `poseReload`), `cockTilt`; Fighter `gunDir`, `gunHand`, `shoot`, `cancelDraw`, `drawGun` |
| Hiệu ứng | – | `muzzle`, `heavyHit`, `dropCasing` |
| Chung | – | `newGun`, `draw`, `drawTimes`, `ringoTick` (Fighter gọi mỗi khung), `RINGO_STATE`/`RINGO_TIMERS` (thêm trạng thái mới vào đây để tua lại được) |
| Máy | – | `ringoMove`, `ringoPlan` (chọn chiêu), `ringoSteer` (lái súng), `deadeyeSoon` |

## Map
| Map | Cảnh | Cơ chế |
|---|---|---|
| danh sách, bộ chạy | src/stages/index.js (`STAGES`, `StageRunner`) | src/terrain.js (sàn, bục, vực) |
| CLASSIC | stages/classic.js | – |
| CAPE CANAVERAL | stages/canaveral.js | stages/cmoon.js (map hộp xoay: `turnFighter`, `turnProjectile`, `turnWorld`) |
| SUPER FLY | stages/superfly.js | stages/towerman.js (Toyohiro, hoá thép: src/steel.js), stages/towerecho.js (cột dội đòn: `catchShots`, `catchBlows`, `tipOf`, bảng `ARM`) |
| COLOSSEUM | stages/colosseum.js | stages/requiem.js (Chariot Requiem), stages/timeerase.js (cảnh xoá thời gian, src/timeskip.js) |
| BOHEMIAN RHAPSODY | stages/bohemian.js | stages/fables.js (`strikes`, `struck`, `aimHit`, sói), stages/fabledraw.js (dáng), stages/parade.js (người đi nền) |

## Hình vẽ
- src/figures/stick/<tên>.js: phong cách mới (người, Stand, đồ vật); stick/index.js: `GAME`, `ITEMS`, `STICK`. stick/common.js: đồ nghề chung.
- src/figures/core.js: bộ vẽ chung, chia tam giác (`begin`, `drawBody`, `rigOf`); src/gfxmesh.js đẩy vào card đồ hoạ.
- src/figures/props.js: `px` (khung để vẽ đồ vật); figures/index.js: `LOOKS` (chính là `STICK`).
- src/render.js: vẽ người + Stand (trận và màn chọn); src/sticknodes.js: cửa vào; src/draw.js: súng, hiệu ứng; src/art.js: vẽ nền map.

## Trang chỉnh số
Ba file: design/chinh-so.html (khung trang và toàn bộ CSS), design/chinh-so.js (mọi thứ chạy trên trang), tools/tune-server.js (đọc và ghi file, chỉ có khi `npm run dev`, nối vào ở vite.config.js).

Luồng số: `CHARACTERS[].tune` là chính object `TUNE` mà trận đang đọc → gõ số thì `setAt` ghi thẳng vào đó, trận dùng ngay → `unsaved` so với `saved` (số trong file) → `saveAll` gửi `/__tune/save` ghi vào file. `id` nhân vật phải trùng tên file trong src/moves; `'rules'` là src/rules.js.

| Muốn sửa | Ở đâu (chinh-so.js, trừ khi ghi khác) |
|---|---|
| Bố cục, màu, cỡ chữ | chinh-so.html: `#app` (lưới 3 cột), `.side` (bảng hai bên), `.move` / `.moveBody` (ô chiêu và phần mở ra), `.group` (mô tả nhóm), `.row` (một số), `#bar` (thanh nút), `.dialog` (bảng xác nhận) |
| Cả một bên: thẻ Nhân vật / Luật chung, ô chọn nhân vật | `renderSide` |
| Có những ô nào, thứ tự, tên, nhãn (Thường, 1 2 3, Khác) | `movesOf`: chiêu đặc biệt khớp với nhóm số nhờ `sp.tune` do `tuned()` (src/specials.js) gắn; nhóm không thuộc chiêu nào là "Khác", tên lấy từ phần đầu chú thích nhóm |
| Bấm mở, đóng ô; ô nào đang mở | `moveBoxes`, `state.open[bên]` (mỗi bên mở một ô) |
| Số lượng chưa lưu màu cam trên ô | `markBoxes` (`refreshStatus` gọi) |
| Dòng số: ô nhập, nút ↺, tô vàng, hai bên cùng nhân vật | `tuneRows` (Luật chung cũng dùng, không truyền `only`), `syncOther` bên trong |
| Chú thích của số | viết trong khối TUNE; không ghi thì lấy `COMMON`; đọc từ file bằng `loadInfo` ← `scanTune` (tune-server.js) |
| Thêm nút, ô chọn chế độ, map | `bar` (`btn(khoá, chữ, mô tả, hàm)`), nút bật tắt thì thêm dòng trong `refreshButtons` |
| Hồi tất cả chiêu, Đầy máu, Khoá máu | `bar`; khoá máu chạy trong `beforeStep` |
| Dừng, +1 khung, tốc độ | `togglePause`, `setSpeed`, `hookLoop` (thay `game.loop.callback`), `beforeStep` (mỗi khung trước khi game chạy) |
| Hộp va chạm, Tầm đánh | `drawHitbox`, `drawReach`, `REACH_COLOR`; hình đo do `showReach` (src/reach.js) trong mã chiêu gửi ra |
| Trận mới, đổi nhân vật hay map | `newMatch` (mở lại GameScene theo `state`) |
| Lưu, bảng xác nhận, về số trong file | `saveAll`, `confirmSave`, `revertAll`; ghi file: `/__tune/save` trong tune-server.js (chỉ thay con số, `handleHotUpdate` chặn tải lại trang sau khi lưu) |
| Phím: đang gõ số thì không điều khiển nhân vật, Space dừng | `release` và các bộ nghe phím ngay sau `hookLoop` |

Trang chỉ hiện số viết thẳng kiểu `khoá: số` trong TUNE (nhóm lồng nhau được); chữ, true/false, mảng, phép tính thì không hiện hoặc không lưu được.
Nhân vật và chiêu mới tự hiện, không phải sửa trang.

## Thêm hay sửa một chiêu thì phải sửa theo
1. `TUNE` trong moves/<tên>.js (chiêu đặc biệt phải có `cooldown` và bọc bằng `tuned`; mỗi số một khoá, chú thích tiếng Việt có đơn vị), mã đọc TUNE lúc chạy.
2. `showReach` ở chỗ đo trúng.
3. Trạng thái mới trên Fighter: thêm vào `RINGO_STATE`/`RINGO_TIMERS`, `saveSale`/`loadSale`, hoặc `TIMERS` / `snapshot` trong Fighter.js, để tua thời gian không làm hỏng.
4. Máy: ComAI.js và hàm máy riêng của nhân vật. Máy phải tự đưa `out.aim` (game không tự nhắm).
5. Super Fly: stages/towerecho.js (`catchShots` chép trường trong `COPY`; đòn tay mới thêm vào `ARM` và `tipOf`).
6. Bohemian Rhapsody: `strikes()` trong stages/fables.js (đòn tay kiểu mới), `aimHit` (tầm của máy).
7. Vật nằm trên map hay nhớ toạ độ: thêm vào phần xoay của stages/cmoon.js.
8. Tài liệu: design/bo-chieu.md, design/chi-tiet/<tên>.md, README.
9. Thử trên design/chinh-so.html: tự cầm nhân vật tung chiêu, Hồi tất cả chiêu, Tầm đánh, Dừng, +1 khung.

## Mẹo thử bằng script (khung trình duyệt ẩn thì trận không tự chạy)
- Lấy trận: `game.scene.getScene('GameScene')`; tắt máy: `gs.ais = [null, null]`.
- Chạy từng khung: `game.loop.callback(T += 1000 / 60, 1000 / 60)`.
- Nếu PauseScene đang mở: `game.scene.stop('PauseScene'); gs.scene.resume()`.
- Trang chỉnh số có "Khoá máu": đếm trúng bằng cách bọc `gs.applyHit`, đừng đọc `hp`.
