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
| src/ComAI.js | máy, mức khó ở `skill` (số: `comEasy`, `comNormal`, `comHard`, `comExpert` trong rules.js), `blur` ngắm lệch, tính cách nhân lên mức khó: `ai.temper` (EXPERT: `habits`), `spacing` nhử đòn hụt rồi phạt (tầm đánh thường: `basicSpan` ở khai báo nhân vật); chỗ quay ngẫu nhiên mỗi khung hình thì dùng `chance` (src/chance.js), đừng dùng Math.random: `read` (tự đưa hướng nhắm khi ra đòn) → `think` (quyết đi, nhảy, đánh); `attack`; `target` (đánh đối thủ hay thân họ thả ra, qua `ai.decoy`); `wary` (dè chừng chiêu nguy hiểm), `flee`. src/aisense.js: `openFor` (đối thủ còn hở bao lâu), `dangerOf`, `farThreat` (chiêu tầm xa của đối thủ), `atDecoy` (đối thủ nhưng đứng ở chỗ thân họ thả ra; so chủ của vật bay thì dùng `me.opponent`, đừng so với `foe`), `kindOf` (loại đòn đang ra), `shotsBlocked`; `stick`: đang đấm liên hoàn trúng thì không lùi. Map cho biết `unsteady` (sắp xoay, sắp ngủ) | KHÔNG nhắc tên nhân vật: hỏi khối `ai` ở cuối moves/<tên>.js qua `aiOf`, `askBoth` (nghĩa từng mục ở đầu aisense.js); thiếu mục nào thì đánh theo lối chung |
| src/comparry.js | máy dùng đánh thường hay đấm liên hoàn của Stand đỡ vật đang bay vào người; tỉ lệ đỡ `parry` ở từng mức khó (rules.js). Chiêu đỡ được thì khai `blocks: true`; súng, dao sắp ra tay thì khai `ai.muzzle` (đầu aisense.js) | `parry` (ComAI.think gọi) |
| src/Fighter.js | thân ragdoll, di chuyển, ra đòn, trúng đòn, vẽ | `update`, `useBasic`, `rushLock`, `punch`, `useSpecial`, `switchInput` (nút đổi chiêu, bấm được mọi lúc), `takeHit`, cúi `duckK` (trong `update`), `holdShape`, `shoot`, `gunDir`/`gunHand`, `bodyTouch`, `standTouch`, `standPunch`, `snapshot`/`restore`, `pose`, `draw` |
| src/GameScene.js | trận: camera, máu, ô chiêu, vật bay, va chạm, tua thời gian, kết trận | `update`, `applyHit`, `checkHit`, `checkStandHits`, `spawnProjectile`, `updateProjectiles`, `pinProjectile`/`dropProjectile`, `addPanels` (khung máu, tên, ô chiêu mỗi người; cỡ ở `PANEL`, `SLOT`), `drawSlots`, `drawHealth`, `addTags`/`placeTags` (P1, P2, COM trên đầu), `rightTeams` (phe nào có khung ở mép phải), `powerOf` (hệ số sát thương của một người), `fell` (một người hết máu: gục, hay cả phe thua), `endMatch`; trận theo phe: `init({ team: { sides, coms } })` |
| src/sides.js | trận 2 tới 4 người: ai là đối thủ của ai. `f.side` phe, `f.seat` số thứ tự người, `f.foe` đối thủ đang để ý, `f.opponent` người mà đòn đang nhằm vào (có thể là đồng đội) | `pickFoe`, `pickPrey` (GameScene chọn lại mỗi khung), `softHit` (đòn không làm mất máu; phản đòn đặt `atk.counter`, chỉ ếch và rễ của Giorno), `foes`, `targets`, `others`, `isFoe`, `isMate`, `who` (tìm người theo seat), `hitBy`, `nearest`, `swapPair` |
| src/blood.js | máu tóe khi trúng đạn (`scene.blood`, dữ liệu thuần nên tua được) | `bleed`, `bulletWound` (`updateProjectiles` gọi), `stepBlood`, `drawBlood` |
| src/flight.js | bị đánh bay, dính tường, vết nứt (`scene.cracks`), dải máu; số ở rules.js `hit`, `life.slamSpeed` | `blowAway` (bắt đầu bay), `screenWall`, `hitScreenEdge`, `facingEdge` (đập vào mép màn hình, số ở `hit.edgeSpeed`), `stepFlight`, `coast` (sức cản không khí lúc bay), `glide` (hết choáng vẫn bay nốt vòng cung), `poseFlight` (dáng), `stickTo`, `drawRibbons`, `addCrack`/`drawCracks` (vết nứt chỉ nằm trong mặt bị đập, tìm mặt bằng `surfaceAt`); xét đập tường: `GameScene.checkSlam` → `smash` |
| src/barrage.js | đấm liên hoàn dùng chung (Kraft Work, cánh tay thép Super Fly; Stand mới cũng dùng), chỉ có hình và nhịp, không có số cân bằng | `barrageArm` (hai tay), `poseBarrage` (dáng Stand), `drawBarrageBack`/`drawBarrageFront` (nắm đấm nhoè, vệt chấn động), `barrageHit` (chớp trúng đòn), `finishAt` (cú cuối), `flash`, `starShape`, `hash`, `stillWild` (cú cuối chưa co tay) |
| src/deflect.js | đấm liên hoàn và ORA!, MUDA!, DORA! (`ora`) đánh bật vật bay (Sale thì ghim); phần bay đi chỉ để nhìn (giữ hình, vệt, tốc độ gốc), nằm ở `scene.scraps`, `drawProjectiles` vẽ chung | `deflectShots` (checkStandHits gọi), `punchedAt` (vật có lọt vào loạt đấm không, `stepBarrage` của Sale cũng dùng), `blockedAt` (như vậy với vùng bất kỳ, `wipeShots` của Erase Rush dùng), `stepScraps`, `driftScraps` (lúc dừng thời gian), chạm đất: `GameScene.landScrap`; máy biết đừng bắn vào: `shotsBlocked` (aisense.js) |
| src/clash.js | CLASH: đấm thường (`attack.meet`, `meetAt`) và đấm liên hoàn (`attack.versus`), `attack.mate`: seat của người đang CLASH với mình | `stepClash` (đầu checkStandHits gọi cho từng cặp khác phe), `meetPlan` (Fighter.standPunch: nắm đấm vươn tới chỗ gặp), không cho tiến sát lúc hai loạt đấm chạm nhau: `holdOff` (Fighter.update gọi), `repel` (lực đẩy, số ở rules.js `clash`); chỗ Stand đứng lúc đấm chạm nhau: `flurryBase` (flurry.js); hình `boom` |
| src/holdkey.js | một ô hai chiêu: bấm hay giữ nút (Judge, Muda Knife); khai `hold: { ms, can, open }` ở chiêu (open: bản giữ hồi riêng, Release của Sale; apart: tung bản giữ không khoá ô, Giorno), `run` gọi `takeHold(f)`; máy: `ai.hold` | `holdTick` (Fighter.update), `holdWait` (Fighter.bufferInput), `takeHold` |
| src/flurry.js | đấm liên hoàn dùng chung, phần luật (Kinetic Barrage, Ora Ora Rush); số truyền vào từ TUNE của chiêu (`attack.B`), màu `attack.colors` | `startFlurry`, `steerFlurry` (xoay theo joystick, phần xoay chung `turnAim`), `stepFlurry` (xét trúng, choáng; `onBeat`: việc thêm mỗi cú), `inFlurry`, `flurryWalk`, `flurryZone` (vùng trúng khớp loạt nắm đấm đang vẽ), `inZone`, `flurryPath` (đường chắn cho tường, vách), `flurryStance`/`flurryHand`, `flurryBase`, `poseFlurry`, `drawFlurryBack`/`drawFlurryFront`, `standLegs`, `punchImpact`; `stepActing` (chiêu kéo dài `f.acting` bị cắt thì hết bận) |
| src/limbs.js | mất tay chân `f.lost` (mảng 'aL', 'aR', 'lL', 'lR'; mỗi lần đổi là mảng mới), nằm đất `f.downUntil`; số ở rules.js `limbs` | `loseLimb`, `growLimb`, bảng `NEED` (`canBasic`, `canSpecial`), `weaken` (đầu applyHit; bỏ qua đòn có `legs`, `kick`, `meteor`, `armless`, `noEcho`), `legSpeed`, `limbStance`, `limbHand`, `lieDown`, `lostPose` |
| src/idlepose.js | đứng yên 3 giây hoặc thắng trận (`wonAt`) thì tạo dáng, Stand tạo dáng cùng; số ở rules.js `pose`; xem hình: design/thu-tao-dang.html | bảng góc `POSES` (`front`: Stand đứng trước mặt), `stepIdle` (đầu Fighter.update), `occupied` (lúc nào không tính là đứng yên), `idleStance`, `idleArm`, `idleStandPose`; vẽ: `Fighter.drawIdleStand` (GameScene.drawAll và timestop.js gọi, trước và sau người dùng) |
| src/cutrig.js | vẽ phần đã mất thành mỏm cụt; thay cho `rigOf` ở sticknodes.js, steel.js, `drawPinned` của Sale | `cutRig` |
| src/terrain.js | đất, bục, vực; chỗ bị Erase quẹt mất `terrain.marks` (mỗi lần đổi là mảng mới, tua được); `plat.hard`: không xoá được | `erase`, `canDig`, `cutOf`, `setMarks`, `turn` (đổi mặt sàn, khoét lại hố), `onTurn`, `unturn` |
| src/rift.js | hình vết rách không gian của Space Pull, Teleport (chỉ để nhìn) | `drawRift`, `drawGel`, `playRift`, `playPop` |
| src/footing.js | chỗ đặt chân ngoài đất và bục: đứng trên đầu người khác (`f.perch`), ở mép (`f.edge`), gỡ người mắc kẹt (`f.propped`) | `stepFooting`, `footTop` (Fighter.groundAt hỏi), `dropOff` |
| src/erased.js | tính hình hố và các mẩu bục còn lại từ `marks` | `digGround`, `pitDepth`, `piecesOf`, `heightOn` |
| src/timestop.js | dừng thời gian: `scene.stop`, người bị dừng `f.halted`, đòn dồn `f.stash`; màu lạnh, sóng đảo màu, vệt khí | `stepStop` (đầu mỗi khung), `begin`, `halt`/`release`, `haltedInput`, `stashHit` (applyHit gọi), `burstStash`, `clearStop`, `drawStop` (thay phần vẽ thường của `drawAll`), `drawWave`, `paintAir`, `coldPipe`; mốc giờ của người bị dừng: `Fighter.delay` |
| src/gravity.js | trọng lực lấy Pucci làm tâm, mọi map: `f.lay`, `inFrame`/`inOwn`/`eachFrame`/`drawIn` (chạy, vẽ trong khung của người đứng ngang), `stepGravity` (ai rơi về đâu), `cornerAhead`, `stepRound` (Pucci bước qua góc), `sideTerrain` (mặt bên, mặt dưới đồ vật), `flipInput` (joystick lúc ngược đầu); Stand lái từ xa dùng chung `cornerAhead`; số: `gravity` trong TUNE của pucci.js |
| src/splitview.js | chia đôi màn hình lúc C-MOON làm hai người rơi xa nhau, mọi map, chỉ trận 2 người (`placeCameras`, GameScene.updateCamera gọi), `viewBox`, `eyeOn`; đang lái Stand thì nửa của Pucci nhìn theo Stand (`spot`) |
| src/gait.js | bước chân lúc đi, chạy, dừng; dáng từng người ở khối `GAIT` trong moves/<tên>.js | `stepGait` (nhịp bước), `gaitLegs`, `gaitBody`, `gaitArm`; gọi trong `Fighter.update` |
| src/reach.js | `showReach`: vẽ hình đo tầm cho nút Tầm đánh; `strike`: báo hình rồi xét một ống tròn (tay, chân, vệt) chạm thân hay Stand đối thủ, mọi đòn cận chiến dùng | thân bị đánh trúng: `Fighter.bodyShape`, `bodyTouch`, `standTouch` |
| src/characters.js | danh sách nhân vật; ô RANDOM ở màn chọn (mã `random` đi tới GameScene mới bốc người) | `ROSTER`, `pickCharacter` |
| src/screen.js | khung 720 cao, rộng 1280–2000, safePad | – |
| src/settings.js | cài đặt lưu máy (GIMMICKS, `level` mức khó của máy, `volume` âm lượng, nhân máu, `layout` chỗ và cỡ nút, `keys` phím) | `loadSettings` (lọc dữ liệu hỏng), `defaultLayout`, `defaultKeys`, `bindKey`, `keyName`, `canBind` |
| src/LayoutScene.js | màn chỉnh chỗ, cỡ nút cảm ứng; vẽ bằng `placeTouch` của Controls.js nên khớp với trong trận | `put`, `resize`, `copySide`, `draw` |
| src/KeysScene.js | màn đổi phím | `listen`, `take`, `navigate` |
| src/volumebox.js | ô gõ âm lượng (HTML đè lên game), dùng ở SETTINGS và menu tạm dừng | `askVolume` |
| src/teamsetup.js | TEAM BATTLE: ai ở ô nào, phe nào, mức khó, hệ số riêng; tên và màu phe `TEAMS`, `TEAM_COLORS`; chỉ dữ liệu | `loadSetup`, `stepSlot`, `stepTeam`, `isOutnumbered`, `spawnSpots` (chỗ xuất phát), `pickOrder`, `toMatch` (dữ liệu cho GameScene), `pickScene` |
| src/TeamScene.js | màn xếp phe | `list` (các ô), `build`, `walk`, `press` |
| src/TeamPickScene.js | từng người chọn nhân vật; kế thừa SelectScene | `showTurn`, `confirm`, `goBack` |
| src/menuui.js | nút nghiêng, kiểu chữ chung cho hai màn trên | `slantButton` |
| src/audio/bank.js | danh sách mọi tiếng (`BANK`: `v` độ to, `d` nên dài bao lâu, `duck` đè tiếng khác xuống, `loop` kéo dài, `vi` tả tiếng); tiếng thật là file cùng tên trong src/audio/files/, chưa có thì im. Nghe thử: design/nghe-tieng.html | – |
| src/audio/engine.js | nạp file trong src/audio/files/ lúc mở game rồi phát; mở tiếng sau cú chạm đầu; nâng trầm, nén, gọt đỉnh | `play`, `hold` (tiếng kéo dài, gọi mỗi khung), `track` (bản thu dài chạy theo chiêu), `isReal` (có file chưa), `setVolume`, `setQuiet`, `initAudio` |
| src/audio/music.js | nhạc nền: bốc bài trong music/menu/ hay music/battle/, nhỏ dần lúc đổi bài, ngưng lúc tạm dừng và dừng thời gian; main.js gọi mỗi khung | `initMusic`, `stepMusic`, `nextSong`, `setMusicVolume` |
| src/audio/sfx.js | gọi tiếng trong trận, tự nghiêng trái phải theo chỗ xảy ra | `sfx(scene, tên, x)`, `sfxTurn` (nhiều bản thay phiên: tên, tên2, tên3...), `drone` |
| src/audio/watch.js | tiếng theo trạng thái: so với khung trước (bước chân, nhảy, vung đòn, rút súng, nạp đạn, gõ, ghim, Stand hiện, tiếng nền map...) | `look` (ghi gì), `hear` (đổi thì kêu), `hearShots` (vật bay), `stepSounds`; câu nói lúc ra chiêu: `JO_LINES`, `GIO_LINES`, `GUN_LINES`, `line`, `speak`; tiếng kêu lúc thua: `dying` (GameScene.endMatch gọi) |
| design/chinh-so.html + .js, tools/tune-server.js | trang chỉnh số | xem mục Trang chỉnh số bên dưới |
| design/xem-ket-qua.js | COM VS COM: tính thẳng tới kết quả, bỏ vẽ và tiếng (chỉ có ở trang chỉnh số, game chính không có) | `startSkip`, gọi từ nút Instant result, Skip to result trong chinh-so.js |
| src/aitune.js | máy tự đổi cách đánh theo TUNE, mọi nhân vật: so số hiện tại với bảng mốc `MARK` của nhân vật | `gauge` (bộ đo: `worth` chiêu đáng dùng gấp mấy lần mốc, `longer` với xa hơn bao nhiêu, `closeIn` vào gần bao nhiêu thì tung), `weigh` (bọc bài đánh, đổi sang chiêu đáng hơn hẳn), `need`; Okuyasu viết trước nên dùng thẳng `gain`, `pick`, `lean`. Mẫu cho nhân vật mới: moves/jotaro.js |
| src/comsharp.js | tài đánh của máy EXPERT (số ở `comExpert` trong rules.js; `me.sharp` là đang ở mức này): `slip` nhảy né đòn tay và cú búng tay của Sale, `sureHit`, `sureRush` chỉ đánh khi chắc trúng, `leadShot` bắn đón, `goodStop` | nết riêng từng nhân vật: `habits` ở khai báo nhân vật trong src/moves/<tên>.js; chọn chiêu khôn hơn: các chỗ hỏi `me.sharp` trong hàm máy của nhân vật |
| src/aimate.js | máy có đồng đội (TEAM BATTLE): không đánh nhầm, đi chữa, đứng yên cho người ta chữa; số ở khối `team` trong rules.js; chiêu không nhắm theo đường thẳng thì khai `aimless: true` | `teamwork`, `holdFire`, `mateInWay`, `neediest`; nhân vật khai `ai.help`, `ai.nursing`; map khai `flingRisk` |
| design/thu-4-nguoi.html + .js, tools/do-4-nguoi.mjs | đo độ mượt lúc có 4 nhân vật (TEAM BATTLE), không phải chế độ chơi; chạy đúng trận 2 đấu 2 của game, `?that=1` thì cho gục thật | `FourScene`, `round` (một lượt đo) |
| design/may-thu.js, tools/do-may.mjs | 3 máy chỉ để test (neutral, passive, aggressive; không có trong game thật) và lệnh đo máy base đấu với chúng | số ở `STYLES`; nối vào trận qua `TEST_AIS` (ComAI.js). Chạy: `npm run dev` rồi `node tools/do-may.mjs 20 passive` (máy khác đóng vai base: đặt biến BASE, ví dụ `hard`) |
| design/tai-mp3.html + .js, tools/mp3-server.js | trang tải mp3 từ link YouTube về `tai-ve/` (gọi yt-dlp và ffmpeg trên máy; chỉ có khi `npm run dev`, chỉ nhận lệnh từ localhost) | `download` (video giới hạn độ tuổi thì chạy lại bằng phiên Firefox), `playlist` (đọc danh sách bài; trang hiện ở `openList`), `tools` (tìm chương trình), `fromHere`, `handleMp3` |
| design/kho-tieng/ | tiếng cắt sẵn từ mp3 người dùng đưa, có chú thích, kể cả đoạn chưa dùng; nghe ở design/nghe-tieng.html | `chu-thich.json` |
| design/tieng-can-them.md, tools/sound-list.js | danh sách mọi tiếng, đã có file thật hay chưa; tự viết từ bank.js và src/audio/files/, đừng sửa tay (`npm run tieng`) | `write`, `FIRST` (tiếng nên thêm trước) |
| tools/mp3-public.js | `npm run tai-mp3`: máy chủ riêng chỉ có trang tải mp3, có khoá, đưa ra internet qua cloudflared | `isKey` |

Cờ trong khai báo nhân vật mà Fighter/GameScene đọc: `standMelee` (Stand đứng trước đánh thay), `standCling` (Mandom bám vai), `standWorn` (Stand mặc trên người), `standMoves` (chiêu nào mới hiện Stand), `rewinds`, `stopsTime` (dừng được thời gian; ghi cả ở chiêu), `gait` (dáng đi, chạy), `gun` (có ổ đạn, dáng bắn của Ringo), `lean`, `look`/`standLook` (hình vẽ), `basic.kind` (`punch` | `toss` | `shot`).

## Nhân vật
Mỗi file src/moves/<tên>.js: `TUNE` ở đầu, mã chiêu ở giữa, khai báo nhân vật ở cuối (`specials: [tuned(TUNE.x, { name, run })]`).
Chi tiết lối chơi: design/chi-tiet/<tên>.md. Bảng chiêu: design/bo-chieu.md.

### Westwood — src/moves/westwood.js
| Chiêu | TUNE | Mã |
|---|---|---|
| Guard Toss (thường, `kind: 'toss'`) | `basic` | `guardToss` → `reachOut`, `hitGrab` (GameScene gọi), `Fighter.driveRush`, `clinch`, `clinchThrow` (`throwBlow`), chỗ người bị giữ `gripSpot`, nhịp quăng `tossBeat`, lúc buông `tossOut`; `f.gripToss` là hướng sắp quăng |
| Deadlock | `deadlock` | như trên (`gripToss` = null); lắc thoát `struggle` (Fighter gọi); `inClinch: true` trong khai báo: chiêu tung được lúc đang khoá |
| Boot Kick | `kick` | `bootKick`, `hitKick` (GameScene gọi), dáng `bodyStance`, `actingHand`, vệt quét `drawSwing` (cả cú quăng) |
| Meteor Call, Giant Meteor | `call` (chung), `meteor`, `giant` | chọn hướng: `startCall`, `westwoodTick` (đầu Fighter.update), `release` → `spawnMeteor`; bay: `stepMeteor`, `follow`, `blocked`, `isCalled`; trúng: `meteorBlow`, `meteorHit`; hết đường: `endMeteor`; vẽ `drawCalled`. Bị Sale ghim hay cột Super Fly dội thì thành vật bay thường, vẫn vẽ vệt sáng: `drawLoose`, đà lúc bị ghim nhớ bằng `keepStreak` (`sx`, `sy`; pinProjectile gọi); nổ: `GameScene.rockBoom`, viên Sale thả ra (`isHurled`) nổ lửa lớn bằng `endMeteor`, `meteorHit` |
| Trạng thái | – | `WESTWOOD_STATE`, `WESTWOOD_TIMERS`, `newGuard` (Mandom tua lại được) |
| Stand | – | `standLift` (tay Planet Waves) |
| Máy | – | khối `ai`: `westwoodPlan`, `westwoodSteer`, `guardStand`, `grabNow`, `dodgeMeteor` (bị khoá thì lắc: `ComAI.shakeFree`) |

### Sale — src/moves/sale.js
| Chiêu | TUNE | Mã |
|---|---|---|
| Kinetic Punch (thường, `kinetic: true`) | `basic`, `trap` | qua `Fighter.punch`, đường đấm `Fighter.standPunch` + `punchReach`; xét chạm: `GameScene.checkStandHits` (vật bay `punchShots` → người → bẫy `placeTrap`; `atk.spent`: cú này đã dùng); dáng `posePunch`, vệt `drawPunchTrail`, chỗ chạm `punchImpact` (flurry.js); mặt bị đấm: `punchSpot`, `findSurface`, `castRay`; bẫy: `stepTraps`, `pin`, `releasePins`, `freeLimb` |
| Ghim, gõ, thả | `pin`, `tap` | `claim` (vừa bị ghim), `tapOn` (một cú gõ, hướng `p.ox`/`p.oy`), `punchPinned`, `stepTap` (tự gõ), `tapCharge`, `launch`, vẽ `blast`, `drawLaunched`; GameScene `pinProjectile`, `dropProjectile` |
| Nội tại thân chặn đạn | `body` | trong `GameScene.updateProjectiles` (`target.kw`), `catchOnBody` |
| Kinetic Barrage | `barrage` | luật, xoay hướng, dáng, hình: src/flurry.js và src/barrage.js; riêng của Sale là `stepBarrage` (checkStandHits gọi): ghim vật bay, gõ vật đang ghim |
| Dead Stop (bấm ô 2) | `deadStop` | `startStop`, `stopOn`; chặn đòn: `saleGuard` (GameScene.applyHit), `stopShot` (vật bay, updateProjectiles), `stopping` (checkStandHits, stepFlurry hỏi để khỏi vẽ tia trúng đòn); `foil` bỏ đòn và ghim tay họ; dáng Sale `saleStance`, `saleHand` |
| Release (giữ ô 2) | `release` | `releaseTick` (trong `saleTick`, đầu Fighter.update; hồi ở `kw.relReady`), `startRelease`, `releaseAll`; `anytime`: giữ được cả lúc choáng (holdTick); ngón tay búng `drawSnap`; đứng sau lưng `saleBehind` |
| Tap Shot | `tapShot` | `startTapShot`, `stepShot`; viên đạn là vật bị ghim có `p.shot`; bấm lần hai: `secondPress` → `fireShot` (`kw.snapId`: búng tay chỉ thả viên này) |
| Loose Stones (bấm ô 4) | `stones` | `startStones`, `stepThrow`, `throwStones` (vật bay `kind: 'stone'`); bấm lần hai: `secondPress` → `pinStones` |
| Rubble Lock (giữ ô 4) | `rubble` | `startRubble`, `raiseRubble`, chỗ khựng ngẫu nhiên `rubbleSpot`; hình 4 mảnh `SHARDS` trong figures/stick/sale.js; vỡ `crumble`; đá không có thân rắn, người và vật bay đều đi xuyên qua |
| Chung | – | `newKW` (trạng thái `f.kw`), `stepSale` (GameScene gọi mỗi khung), `interruptSale`, `saveSale`/`loadSale` (tua thời gian), chỗ Stand đứng `tapBase`, khi nào Stand hiện `saleOut`, dáng `poseSale`; bị dừng thời gian `delaySale` |
| Máy | – | khối `ai`: `tapStance` (lùi xa rồi mới gõ Tap Shot), `salePlan` (chọn chiêu), `stopChance` (lúc nào Dead Stop), `saleSteer` (Release và các lần bấm hai), `saleAdvice` (đấm chặn đạn, đặt bẫy, đứng gõ) |

### Jotaro — src/moves/jotaro.js
| Chiêu | TUNE | Mã |
|---|---|---|
| ORA! (thường, `ora: true`) | `basic` | qua `Fighter.punch`, đường đấm `Fighter.standPunch` + `punchReach` (sale.js), dáng `poseOra`, vệt `drawJotaroBack`, chỗ chạm `oraImpact` (checkStandHits gọi) |
| Ora Ora Rush | `rush` | src/flurry.js |
| Judge (giữ nút ở ô 1, `attack.judge`) | `judge` | bấm hay giữ: src/holdkey.js; `startJudge`, `stepJudge` (checkStandHits gọi: chộp), `stepHeld` (đang giữ cổ), `judging` (Fighter.takeHit, hurt: không cắt được), `judgeHand` (tay lúc lao tới, Super Fly và Bohemian hỏi), `judgeBase`, `poseJudge`, `drawJudge` |
| Star Finger (`attack.finger`) | `finger` | `startFinger`, `stepFinger` (checkStandHits gọi), đầu ngón `fingerTip`, vẽ `drawFinger` |
| Inhale (`attack.inhale`) | `inhale` | `startInhale`, `steerInhale` (xoay hướng), `stepInhale` (checkStandHits gọi), khoá ra đòn người bị hút: `hushUntil` (Fighter.update), choáng lúc hút xong `dazeFoe`, giảm sát thương `inhaleGuard` (applyHit, hazard gọi), vẽ `drawInhale` |
| Star Platinum: The World | `world` | `startCast` đặt `f.castAt`, phần còn lại ở src/timestop.js; loé sao `castFlash` |
| Chung | – | `newJotaro`, `JOTARO_TIMERS`, `jotaroOut` (Stand hiện lúc nào), `jotaroBase`, `poseJotaro`, `jotaroStance`/`jotaroHand` |
| Máy | – | khối `ai`: `jotaroPlan` (chọn chiêu), `stopSteer` (đối thủ đang bị dừng); mình bị dừng: `ComAI.inStop` |

### DIO — src/moves/dio.js
| Chiêu | TUNE | Mã |
|---|---|---|
| MUDA! (thường, `ora: true`) | `basic` | chung với ORA! của Jotaro; tiếng hô và màu ở `strike` trong khai báo nhân vật |
| Donut (chiêu 3 lúc đang dừng thời gian, `donut`) | `donut` | chung ô với Blink: `gate`, `run` trong khai báo tự chọn; `startDonut`, `donutBase` (chỗ Stand đứng, Fighter.standBase hỏi), `stepDonut`, `breakDonut` (bị đánh thì mất chiêu, Fighter.takeHit gọi), `poseDonut`, `drawHoles` (lỗ thủng, timestop.drawStop vẽ); lớp `art.behind` để thân đối thủ che cánh tay |
| Muda Muda Rush | `rush` | src/flurry.js |
| Checkmate (`attack.knives`, vật bay kind `knife`) | `knives` | `startKnives`, `steerKnives` (xoay lượt sau), `stepKnives` (checkStandHits gọi: ném), `stickKnife` (dao cắm, nằm trong `scene.blood`, vẽ ở src/blood.js), `stepHung` (dao `p.hung` ném lúc dừng thời gian; `drawStop` vẽ, `clearStop` thả), dáng `poseDio`, dao trong tay `drawKnivesInHand` |
| Muda Knife (giữ nút ở ô 2, `attack.knives` + `attack.one`) | `knife` | chung mã với Checkmate, số lấy qua `specOf`; DIO tự ném: `bareThrow` (Fighter ẩn Stand), `knifeHand`, `dioStance`; dừng thời gian: `canChant`; tiếng trúng riêng `atk.sound` |
| Blink (`attack.blink`) | `blink` | `startBlink`, `stepBlink` (checkStandHits gọi), chỗ đến `freeSpot`, chớp đảo màu `negFlash` (timestop.js) |
| The World | `world` | `startCast` (jotaro.js), src/timestop.js |
| Chung | – | `gate` của chiêu (true: dùng ngay, false: không dùng được, undefined: theo hồi chiêu), đọc ở `Fighter.specialOpen`/`specialReady`; `throwing`, `dioHand` |
| Máy | – | khối `ai`: `dioPlan`, `canCall` (lúc nào dám hô Muda Knife), `dioStop` (đối thủ đang bị dừng), `dioRescue` (rơi vực) |

### Josuke — src/moves/josuke.js
Trạng thái nằm trong `f.jo` (wall, cut, marked, bike, loose), mọi khoảng thời gian là số ms còn lại; lưu và tua bằng `saveJosuke`, `loadJosuke`. Đòn đang ra: `attack.jo` ('wall', 'cut', 'heart', 'pebble', 'bike'), lấy đà xong thì `stepJosukeMove` (checkStandHits gọi).
| Chiêu | TUNE | Mã |
|---|---|---|
| DORA! (thường, `ora: true`) | `basic` | chung với ORA!; trúng tường: `strikeWalls` |
| Dorarara Rush | `rush` | src/flurry.js; trúng tường `rushWall` (onBeat), cú cuối nhốt đối thủ `rushSeal` (onLast) |
| Concrete Wall | `wall` | đấm xuống đất `pound` (vẽ `drawPound`), chỗ dựng `wallSpot`, các mảnh bắn lên `raiseWall` (`wall.form` còn > 0 là chưa chắn gì, vẽ `drawForming`), ghép xong `settleWall`, nhốt `jail`, vỡ `breakWall`, mảnh đá văng `throwChunks`, đổ xuống `dropPieces`; hình 8 mảnh `PIECES` trong stick/josuke.js; thân vật lý và chỗ đứng trên đầu tường `syncWalls` (một bục trống nằm sẵn trong `terrain.plats`) |
| Tường bị đánh | `wall` | đòn tay của mọi người `strikeWalls` (trả về true: tường chắn mất đòn), vật bay `wallCatch`, người đang bị nhốt trúng đòn `jailBlow` (applyHit) và `jailHurt` (Fighter.hurt) |
| Blood Cutter, Glass Heart, Pebble Shot | `cutter`, `heart`, `pebble` | `gate` cho bấm lần 2; vật bay kind `cutter`, `heart` (đuổi theo: `steerHeart`), `pebble`, `chunk`; vẽ `drawJosukeShot` |
| Motorcycle Rush | `bike` | `mount`, lái mỗi khung `ride` (Fighter.update gọi thay phần đi đứng), nhảy `smashBike`, ghép lại `josukeTick`, bỏ xe `bail`, xe không người lái `stepLoose` + `boomLoose`, nổ `blast`, bị đánh `bikeHit`, mất xe `dropBike` |
| Lửa vàng hồi phục | – | `flames` + `RESTORE` (src/aura.js), aura người và Stand cũng ở đó (`Fighter.drawAura`) |
| Tia sáng lúc Ringo bị hạ gục | `deathAura` (khai báo nhân vật) | `Fighter.drawDeathAura`, gọi `skyRays`, `halo`, `flames` (src/aura.js) |
| Chung | – | `stepJosuke` (mỗi khung, không chạy lúc dừng thời gian), `clearJosuke` (map cắt ngang), dáng `poseJosuke`, `josukeStance`, `josukeHand`, vẽ `drawJosukeBack`, `drawJosukeFront` |
| Máy | – | khối `ai`: `josukePlan`, `josukeTrap` (đang có tường hay đang nhốt được: đứng đâu, bấm gì; ComAI.playTrap làm theo), `josukeSteer` (đang lái), `wallAhead` (mọi máy: nhảy qua tường), `cutterDanger` (mọi máy: nhảy qua lưỡi máu) |
| Map | – | Super Fly: xe tông cột ở `catchBlows`, `catchShots`; Bohemian Rhapsody: `struck`; Cape Canaveral: `turnWorld` gọi `clearJosuke` |

### Giorno — src/moves/giorno.js
Trạng thái nằm trong `f.gio` (life: danh sách mọi sinh vật, husks, wait: hồi riêng ba chiêu giữ, soul, press, want, healed; chú thích đầu file), thời gian là số ms; lưu và tua bằng `saveGiorno`, `loadGiorno`. Đòn đang ra: `attack.gio` ('root', 'frog', 'fish', 'tree', 'snake', 'heal'); cú đấm tách hồn là `attack.sense`.
| Chiêu | TUNE | Mã |
|---|---|---|
| USELESS! (thường, `ora: true`), Useless Rush | `basic`, `rush` | chung với ORA! và src/flurry.js |
| Root Surge | `root` | `stepGiorno` cho rễ lao, `stopRoot`, `killRoot`, đầu rễ `rootTip`; xác rễ héo dần `gio.husks`, `stepHusks`, màu héo `faded` |
| Piranha Toss | `fish` | `throwFish` (vật bay kind 'piranha', `alive: true`: không bị đánh bật, ghim), `stepFish` (GameScene.updateProjectiles gọi), `latch` (bám), `stepBite`, `stepFlop`; đòn `gnaw: true` chỉ trừ máu (Fighter.takeHit, GameScene.applyHit) |
| Tree of Life | `tree` | `plant`, `stepTree`, vùng cản `TREE_WOOD` |
| Cold Blood | `snake` | `hatch`, `stepSnake`, `stepFang` |
| Hình cá, cây, rắn | – | src/figures/stick/giornolife.js: `piranhaAt`, `treeAt`, `snakeAt` |
| Life Giver, dội đòn | `frog` | ếch chết `killFrog`, bị Giorno đấm nát `squash` (src/blood.js); che trước ngực `frogGuard` (đầu applyHit, trả về `redirected`), đòn tay trúng ếch, rễ `strikeLife`, vật bay trúng `lifeCatch`; đòn dội đi qua stashHit lúc dừng thời gian |
| Sensory Overload, Self Heal (ô 4) | `sense`, `heal` | bấm hay giữ: `holdFirst` (Fighter.bufferInput) và `giornoTick`, đọc `input.hold` (Controls.js); máy đặt trước `gio.want`; tách hồn `soulOut`, lái hồn `driveSoul` |
| Chung | – | `calmGiorno`, dáng `poseGiorno`, `giornoStance`, `giornoHand`, vẽ `drawGiornoBack`, `drawGiornoFront` |
| Máy | – | khối `ai`: `giornoPlan`, `giornoAdvice` (đang tách hồn), `shotComing`, `danger` |
| Map | – | C-MOON: `loose`, `uproot`, `hideLife` (src/gravity.js); tráo xác `swapBites`; Love Train `living`; Super Fly `rootTip` trong towerecho.js; Bohemian Rhapsody `strikes()` |

### Okuyasu — src/moves/okuyasu.js
Đòn đang ra: `attack.oku` ('erase', 'scrub', 'pull', 'warp', 'stomp'); dữ liệu thuần nên tua được. GameScene.checkStandHits gọi `stepOku` mỗi khung.
| Chiêu | TUNE | Mã |
|---|---|---|
| Heavy Knuckle (thường, `ora: true`), Hand Rush | `basic`, `rush` | chung với ORA! và src/flurry.js |
| Erase Rush (giữ ô 1) | `scrub` | `startScrub`, `strokeOf` (cú thứ mấy, tay tới đâu), `drawScrub` (vệt, chỉ lúc quẹt xuống); xoá chung hàm `eraseHere` với Erase |
| Erase (`atk.erase`: trúng ai thì mất tay hay chân) | `erase` | `startSwipe`, `swipeOf` (nhịp cú quẹt), `steerOku`, `eraseHere`; tường Josuke `wallHitBy`, `eraseWall`; đất, bục `terrain.erase` rồi `stage.showHoles`; ếch, rễ `strikeLife` |
| Space Pull, Teleport (giữ nút ở ô 3) | `space` | `pull`, `warp`, chỗ dừng `clearRun`, dời người `carry`, vật bay bị kéo `yankShots`, hình `closeGap` |
| Stomp Rush (`attack.phase`: punch, chase, go, stomp, kick, back) | `stomp` | `startStomp`, `stepStomp`, `finishStomp`; đòn nhẹ không cắt được `okuFirm` |
| Chung | – | `okuOut`, `okuBase` (chỗ The Hand đứng), `okuWalk`, `poseOku`, `okuStance`, `okuHand`, vệt quẹt `drawScrape` |
| Máy | – | khối `ai`: `okuPlan`, `okuRescue` (rơi vực), `hold` (lúc nào dùng Teleport) |
| Map | – | `okuFist`: Super Fly, Love Train coi Erase như cú đấm dài, Erase Rush như đấm liên hoàn; trọng lực C-MOON đổi chiều thì ngắt Stomp Rush; hố, bục bị cắt `showHoles` (stages/index.js) |

### Pucci — src/moves/pucci.js, src/discs.js
Hai khai báo cùng id `pucci`: `whitesnake` (mặc định) và `cMoon`; đủ 14 từ thì `evolve` đổi `f.char` (nằm trong STATE của Fighter nên tua được). Đòn đang ra: `attack.puc`. GameScene.checkStandHits gọi `stepPucciMove`.
src/discs.js lo phần xảy ra lên BẤT KỲ ai (`f.puc`, dữ liệu thuần, `stepDiscs` mỗi khung): đĩa lòi, đĩa rơi và nhặt lại, chiêu nào còn dùng được khi mất đĩa (`slotOpen`, bảng `BARE`), chết vì mất hai đĩa, acid, lộn ngược, lơ lửng, đất kẹp, phím bị khoá, máy đi nhặt đĩa (`discInput`), hình (`drawVictim`).
| Chiêu | TUNE | Mã |
|---|---|---|
| Disc Punch, Inversion Punch (thường) | `basic`, `invert` | cú đấm chung, hiệu ứng ở `basicHit` (`onDisc`, `onInvert`); đấm đất `punchSoil`, đất lật trong `stepPucci`, hình `slabs`, `soilHole` (src/discs.js) |
| Uoshaa Rush, Ushaa Rush | `rush`, `usha` | src/flurry.js |
| Disc Steal, Heart Pierce | `steal`, `pierce` | `startReach`, `stepReach` (vươn tới, giữ, giật, chặt hay rút), `rip`, `chop`, `pullOut`; chỗ Stand `pucciBase`, tay `pucciFist`; xuyên người `piercing` (vẽ Stand sau đối thủ) |
| Disc Throw | `steal` | `startThrow`, `throwDiscs` |
| Melting Illusion, Zero Gravity | `lure`, `zero` | `startWait`, phản đòn `pucciGuard` (GameScene.applyHit), `melt` (đang lái mà trúng Stand thì tan hình Stand, `puc.out = null`), `floatUp`; Zero Gravity: `warding` (checkStandHits), nắm đấm dừng ở `atk.ward` (Fighter.standPunch), lớp chắn `drawWard`, gạch đá `drawRubble` |
| Fourteen Words | `words` | `startWords`, `stepWords`, `stopWords`, `evolve` |
| Pistol, Rock Launch | `pistol`, `rocks` | `stepGun`, `slamRocks` (vật bay kind `rock`, `wait`: còn bật lên bao lâu) |
| Self Inversion | `self` | `invertSelf` (gọi từ `pucciInput`, trước mọi thứ khoá phím); C-MOON đứng sau: `posing`; aura nửa dưới: `pucciAura` |
| Bare Fist của mọi người | `bare` | Fighter.useBasic |
| Lái Stand từ xa | `remote` | `pucciSwitch` (nút đổi chiêu), `stepOut` (`walkOut` đi nhảy, `flyOut` bay, `roundOut` qua góc, `faceNear` bám mặt nào), `stickOn` (đổi hướng joystick), đi bộ `walkPose`; Fighter.standBase lấy chỗ từ `f.puc.out`; hướng Stand ở `puc.out.face`: lúc đang lái, gán `f.face` là quay Stand (setter trong Fighter), muốn quay Pucci thì gán `f._face` |
Ushaa Rush: trúng cú nào `pucciHurt` ghi vào `f.puc.pox`, `stepPox` (discs.js) chờ rồi trừ máu. Điểm lõm lộn ngược: `sinkUnder`, `sinkOver` kéo chính hình người đang vẽ vào điểm (`pinch` ở src/gfxmesh.js); vết trên thân chèn ngay trước cánh tay trước nhờ `p.onArm` (src/sticknodes.js) nên không che tay; `drawSink` vẽ nếp gấp và thịt trôi vào lỗ (màu khuất của áo ở `FOLDS`, nhân vật mới thì thêm một dòng). Heart Pierce: lỗ thủng `drawHoles`, ngã từ từ `slump`. Rock Launch giáng xuống đất: `slamBase`.
Tư thế: bảng góc `S` (Stand), `userPose` (Pucci), `standKeys`, `posePucci`. Trọng lực lúc có C-MOON: src/gravity.js.

### Ringo — src/moves/ringo.js
Trạng thái chính là `f.gunMode` (quick, fan, duel, whiff, answer, eye), `f.ammo`, `f.reloadAt`.
| Chiêu | TUNE | Mã |
|---|---|---|
| Quick Draw (thường, `kind: 'shot'`) | `basic` | `quickDraw`, `tickDraw` |
| Fan the Hammer | `fan` | `startFan`, `tickFan` (hướng ghì `fanBase`, độ nảy `fanClimb`), đẩy lùi `recoil` (chung với Quick Draw) |
| True Man's World | `duel` | `startDuel`; `Fighter.takeHit` hỏi `standsFirm` rồi gọi `answerHit`; `applyHit` bỏ qua `onHit` khi `res.firm` |
| Deadeye | `deadeye` | `startEye`, thả joystick trong `ringoTick`, xoay nòng `steerEye`, `fireEye` |
| Six Second Rewind | `rewind` | run trong khai báo → `Fighter.windWatch`, `GameScene.startRewind`, `playRewind`, cảnh `drawRewind` |
| Ổ đạn | `gun` | `canShoot`, `dryFire`, `tickReload`, `gunWalk`, ổ đạn trên màn hình `drawCylinder`; chiêu cần đạn ghi `can` trong khai báo |
| Dáng | – | `ringoPose` (`poseShot`, `poseDuel`, `poseReload`), `cockTilt`; Fighter `gunDir`, `gunHand`, `shoot`, `cancelDraw`, `drawGun` |
| Hiệu ứng | – | `muzzle`, `heavyHit`, `dropCasing` |
| Chung | – | `newGun`, `draw`, `drawTimes`, `ringoTick` (Fighter gọi mỗi khung), `RINGO_STATE`/`RINGO_TIMERS` (thêm trạng thái mới vào đây để tua lại được) |
| Máy | – | khối `ai`: `ringoMove`, `ringoPlan` (chọn chiêu), `worthRewind` (lúc nào nên tua), `ringoSteer` (lái súng), `deadeyeSoon` |

## Map
| Map | Cảnh | Cơ chế |
|---|---|---|
| danh sách, bộ chạy | src/stages/index.js (`STAGES`, `StageRunner`) | src/terrain.js (sàn, bục, vực) |
| CLASSIC | stages/classic.js | – |
| CAPE CANAVERAL | stages/canaveral.js | stages/cmoon.js (Pucci của map bật tắt C-MOON: `moonAt`), luật rơi: src/gravity.js |
| SUPER FLY | stages/superfly.js | stages/towerman.js (Toyohiro, hoá thép: src/steel.js), stages/towerecho.js (cột dội đòn: `catchShots`, `catchBlows`, `tipOf`, bảng `ARM`) |
| COLOSSEUM | stages/colosseum.js | stages/requiem.js (Chariot Requiem; ai sang xác ai: `shuffle`, `homeward`, rồi `GameScene.soulSwap`), stages/timeerase.js (cảnh xoá thời gian, src/timeskip.js) |
| BOHEMIAN RHAPSODY | stages/bohemian.js | stages/fables.js (`strikes`, `struck`, `aimHit`, sói), stages/fabledraw.js (dáng), stages/parade.js (người đi nền) |
| CAIRO BRIDGE | stages/cairo.js | stages/kniferain.js: `update` (đồng hồ), `rain` (thả dao), `advise` (máy chạy khỏi dao), `rainOwner`; map dừng thời gian ở `beginMap` (timestop.js) |
| PHILADELPHIA SEASIDE | stages/philadelphia.js, nước ở stages/seawater.js, phần dưới lúc camera lùi xa là `below` | stages/lovetrain.js: `ride` (Gyro, Johnny chạy), `drawFar` (Johnny, vẽ vào `r.under` ở sau cảnh gần), `phases` (dừng, dựng, tắt vách), `hold` (chặn người), `catchBlows`, `catchShots`, `ward` (bắt đòn), `still` (bắt đòn lúc dừng thời gian), `shift` (bốc người chịu thay), `LIVING` (sinh vật chịu thay được), `justRiding` (tắt GIMMICKS) |
| DIO'S CASTLE | stages/castle.js; mái và tháp là `above`, vách đá là `below`, hai đầu map là `endWall` | stages/castleout.js: `blown` (đòn nào thì văng), `throwOut`, `tryEscape` (Blink, tua cứu; chiêu khai `escapes`), `back` (vẽ người nhỏ dần, `mods.out`), `advise` |
| AIR SUPPLENA ISLAND | stages/supplena.js (`PIT` = `def.pit`: hố chông); chân đảo và biển lúc camera lùi xa là `below` | stages/spikes.js (mất máu dần, máy tránh hố); giọt máu: `spurt` trong blood.js |

## Hình vẽ
- src/figures/stick/<tên>.js: phong cách mới (người, Stand, đồ vật); stick/index.js: `GAME`, `ITEMS`, `STICK`. stick/common.js: đồ nghề chung.
- src/figures/core.js: bộ vẽ chung, chia tam giác (`begin`, `drawBody`, `rigOf`); src/gfxmesh.js đẩy vào card đồ hoạ.
- src/figures/props.js: `px` (khung để vẽ đồ vật); figures/index.js: `LOOKS` (chính là `STICK`).
- src/render.js: vẽ người + Stand (trận và màn chọn); src/sticknodes.js: cửa vào; src/draw.js: súng, hiệu ứng; src/art.js: vẽ nền map.

## Trang chỉnh số
Ba file: design/chinh-so.html (khung trang và toàn bộ CSS), design/chinh-so.js (mọi thứ chạy trên trang), tools/tune-server.js (đọc và ghi file, chỉ có khi `npm run dev`, nối vào ở vite.config.js).

Luồng số: `CHARACTERS[].tune` là chính object `TUNE` mà trận đang đọc → gõ số thì `setAt` ghi thẳng vào đó, trận dùng ngay → `unsaved` so với `saved` (số trong file) → `saveAll` gửi `/__tune/save` ghi vào file. `id` nhân vật phải trùng tên file trong src/moves; `'rules'` là src/rules.js, `'map-<tên>'` là src/stages/<tên>.js (lấy từ `gimmick.tunes` của map).

| Muốn sửa | Ở đâu (chinh-so.js, trừ khi ghi khác) |
|---|---|
| Bố cục, màu, cỡ chữ | chinh-so.html: `#app` (lưới 3 cột), `.side` (bảng hai bên), `.move` / `.moveBody` (ô chiêu và phần mở ra), `.group` (mô tả nhóm), `.row` (một số), `#bar` (thanh nút), `.dialog` (bảng xác nhận) |
| Cả một bên (chỉ số nhân vật), ô chọn nhân vật | `renderSide` |
| Hai bảng nổi Luật chung, Thông số map | `POPS` (tên, ghi chú, lấy khối số nào), `renderPop`, `togglePop`, `dragPop`; CSS `.pop` trong chinh-so.html |
| Có những ô nào, thứ tự, tên, nhãn (Thường, 1 2 3, Khác) | `movesOf`: chiêu đặc biệt khớp với nhóm số nhờ `sp.tune` do `tuned()` (src/specials.js) gắn; nhóm không thuộc chiêu nào là "Khác", tên lấy từ phần đầu chú thích nhóm |
| Bấm mở, đóng ô; ô nào đang mở | `boxes`, `state.open[0, 1, rules, map]` (mỗi bên, mỗi bảng mở một ô) |
| Số lượng chưa lưu màu cam trên ô | `markBoxes` (`refreshStatus` gọi) |
| Dòng số: ô nhập, nút ↺, tô vàng, hai bên cùng nhân vật | `tuneRows` (hai bảng nổi cũng dùng), `syncOther` bên trong |
| Chú thích của số | viết trong khối TUNE; không ghi thì lấy `COMMON`; đọc từ file bằng `loadInfo` ← `scanTune` (tune-server.js) |
| Thêm nút, ô chọn chế độ, map | `bar` (`btn(khoá, chữ, mô tả, hàm)`), nút bật tắt thì thêm dòng trong `refreshButtons` |
| No cooldown, Đầy máu, Khoá máu | `bar`; No cooldown và khoá máu chạy trong `beforeStep` |
| Tắt knockback, Freeze projectile | `beforeStep` đặt `scene.noKnock` (đọc ở flight.blowAway, Fighter.takeHit) và `scene.freezeShots` (đọc ở GameScene.updateProjectiles); game thật không bật |
| Dừng, +1 khung, tốc độ | `togglePause`, `setSpeed`, `hookLoop` (thay `game.loop.callback`, tính số khung cần chạy), `tick` (chạy một khung theo đồng hồ riêng `clock`), `beforeStep` (mỗi khung trước khi game chạy) |
| Đo tỉ lệ thắng | `winRate` (gọi từ Console hay script, chạy được cả khi khung trình duyệt ẩn) |
| Hộp va chạm, Tầm đánh | `drawHitbox`, `drawReach`, `REACH_COLOR`; hình đo do `showReach` (src/reach.js) trong mã chiêu gửi ra |
| Trận mới, đổi nhân vật hay map | `newMatch` (mở lại GameScene theo `state`) |
| Lưu, bảng xác nhận, về số trong file | `saveAll`, `confirmSave`, `revertAll`; ghi file: `/__tune/save` trong tune-server.js (chỉ thay con số, `handleHotUpdate` chặn tải lại trang sau khi lưu) |
| Phím: đang gõ số thì không điều khiển nhân vật, Space dừng | `release` và các bộ nghe phím ngay sau `hookLoop` |

Trang chỉ hiện số viết thẳng kiểu `khoá: số` trong TUNE (nhóm lồng nhau được); chữ, true/false, mảng, phép tính thì không hiện hoặc không lưu được.
Nhân vật và chiêu mới tự hiện, không phải sửa trang.

## Trello
tools/trello.mjs: `wanted` đọc các file theo dõi thành danh sách thẻ, `movesOnWeb` lấy bộ chiêu của bản đang trên web (git origin/main), `changes` tìm chỗ người dùng sửa trên Trello, `push` gửi một thẻ. Nhớ thẻ đã tạo ở .trello/trang-thai.json (không lên GitHub, mất là tạo bảng mới).
tools/quay-chieu.mjs: `CLIPS` là kịch bản từng chiêu, `record` chạy trận từng khung rồi ghép GIF bằng ffmpeg, `covers` chụp hình bìa.

## Thêm hay sửa một chiêu thì phải sửa theo
1. `TUNE` trong moves/<tên>.js (chiêu đặc biệt phải có `cooldown` và bọc bằng `tuned`; mỗi số một khoá, chú thích tiếng Việt có đơn vị), mã đọc TUNE lúc chạy.
2. `showReach` ở chỗ đo trúng.
3. Trạng thái mới trên Fighter: thêm vào `RINGO_STATE`/`RINGO_TIMERS`, `saveSale`/`loadSale`, hoặc `TIMERS` / `snapshot` trong Fighter.js, để tua thời gian không làm hỏng. Mốc giờ mới không nằm trong TIMERS thì phải cộng thêm trong `Fighter.delay` (dừng thời gian). Mất tay chân: `LIMB_STATE`, `LIMB_TIMERS` (src/limbs.js); chiêu mới thì khai cần tay hay chân ở `NEED`.
4. Máy: khối `ai` ở cuối file nhân vật, KHÔNG sửa ComAI.js. Chiêu mới nguy hiểm với người khác thì khai thêm ở `danger`, `attack`, `casting`... trong chính khối đó (nghĩa từng mục: đầu src/aisense.js). Máy phải tự đưa `out.aim` (game không tự nhắm).
5. Super Fly: stages/towerecho.js (`catchShots` chép trường trong `COPY`; đòn tay mới thêm vào `ARM` và `tipOf`).
6. Bohemian Rhapsody: `strikes()` trong stages/fables.js (đòn tay kiểu mới), `aimHit` (tầm của máy).
7. Vật nằm trên map hay nhớ toạ độ: làm theo mục Trọng lực C-MOON trong design/chi-tiet/map.md (`turnMan` trong src/gravity.js).
8. Tài liệu: design/bo-chieu.md, design/chi-tiet/<tên>.md, design/huong-dan.md (cách chơi, bảng nhân vật).
9. Tiếng: thêm vào `BANK` (src/audio/bank.js); chưa có đoạn riêng thì khai `use: '<tiếng khác>'` (thêm `rate` để đổi cao độ) để dùng lại, không bao giờ trỏ vào tiếng có giọng; việc xảy ra đúng một chỗ (nổ, vỡ, trúng) thì gọi `sfx` ngay tại đó, việc suy ra được từ trạng thái (lấy đà, vung đòn, kéo dài) thì thêm vào src/audio/watch.js. Lúc trúng đòn `applyHit` và `hazard` đã tự kêu. Nhân vật có tiếng hô: đặt `voice` trong `strike`, thêm tiếng <voice> và <voice>_big. Có tiếng thật theo đòn thì thêm `<voice>_punch`, `<voice>_rush` (giọng hô, có `lead`) và bản `_hit` (tiếng va chạm khi trúng), đều `fileOnly`; `cry` và `hear` trong watch.js phát. Tiếng riêng của một nhân vật: `<tên tiếng>_<id>`.
10. GIF trên thẻ Trello: thêm một dòng vào `CLIPS` (tools/quay-chieu.mjs), quay sau khi đã lên web.
11. Thử trên design/chinh-so.html: tự cầm nhân vật tung chiêu, No cooldown, Tầm đánh, Dừng, +1 khung.

## Mẹo thử bằng script (khung trình duyệt ẩn thì trận không tự chạy)
- Lấy trận: `game.scene.getScene('GameScene')`; tắt máy: `gs.ais = [null, null]`.
- Chạy từng khung: `game.loop.callback(T += 1000 / 60, 1000 / 60)`.
- Nếu PauseScene đang mở: `game.scene.stop('PauseScene'); gs.scene.resume()`.
- Cân bằng: trên trang chỉnh số `await winRate('sale', 'ringo', { matches: 20, stage: 'classic' })` trả về số trận thắng mỗi bên, không cần tự viết vòng lặp.
- Trang chỉnh số có "Khoá máu": đếm trúng bằng cách bọc `gs.applyHit`, đừng đọc `hp`.
- Cắt tiếng: tools/soi-tieng.mjs (vẽ phổ, tìm đoạn), tools/chia-tieng.mjs (chia cả file thành khúc, viết chu-thich.json), tools/cat-tieng.mjs (cắt và ghép lớp theo chu-thich.json vào design/kho-tieng/ và src/audio/files/), tools/am-thanh.mjs (đồ nghề chung: đọc, ghi, trừ nền, bỏ nốt ngân, lọc). Các bước: design/kho-tieng/README.md.
