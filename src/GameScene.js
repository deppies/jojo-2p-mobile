import Phaser from 'phaser';
import { BASE_H, MAX_W, addFullscreenButton, onLayout, safePad } from './screen.js';
import { timeSkip } from './timeskip.js';
import Fighter, { segDist } from './Fighter.js';
import Controls from './Controls.js';
import { pickCharacter } from './characters.js';
import ComAI, { TEST_AIS } from './ComAI.js';
import { loadSettings } from './settings.js';
import { StageRunner, getStage, pickStage } from './stages/index.js';
import { tinted } from './draw.js';
import { begin } from './figures/core.js';
import { useMesh } from './gfxmesh.js';
import { px } from './figures/props.js';
import { ITEMS } from './figures/stick/index.js';
import { PIT, FALL_Y } from './terrain.js';
import { newSplit, placeCameras } from './splitview.js';
import { canHit, foes, isFoe, isMate, pickFoe, pickPrey, softHit, targets } from './sides.js';
import { carryPoint, drawIn, eachFrame, flipInput, inOwn, newGravity, noteGround, stepGravity } from './gravity.js';
import { drawCalled, drawLoose, endMeteor, hitGrab, hitKick, isCalled, isHurled, keepStreak, meteorBlow, meteorHit, stepMeteor } from './moves/westwood.js';
import { deflectShots, driftScraps, stepScraps } from './deflect.js';
import { bulletWound, drawBlood, stepBlood } from './blood.js';
import { TUNE as SALE, catchOnBody, claim, crumble, drawLaunched, placeTrap, punchPinned, stepBarrage, stepSale, unpin, saleGuard, stopShot, stopping } from './moves/sale.js';
import { drawCylinder } from './moves/ringo.js';
import { inhaleGuard, oraImpact, stepFinger, stepInhale, stepJudge } from './moves/jotaro.js';
import { drawKnifeTrail, stepBlink, stepHung, stepDonut, stepKnives, stickKnife } from './moves/dio.js';
import { bikeHit, boomLoose, drawJosukeBack, drawJosukeFront, drawJosukeShot, dropBike, jailBlow, rushSeal, rushWall, steerHeart, stepJosuke, stepJosukeMove, stepLoose, strikeWalls, syncWalls, wallCatch, mendMate, mends } from './moves/josuke.js';
import { drawFish, drawGiornoBack, drawGiornoFront, frogGuard, lifeCatch, stepFish, stepGiorno, strikeLife, swapBites } from './moves/giorno.js';
import { stepOku } from './moves/okuyasu.js';
import { drawVictim, dropDiscs, standless, stepDiscs } from './discs.js';
import { drawPucciBack, drawPucciFront, drawRock, pucciGuard, pucciHurt, punchSoil, stepPucci, stepPucciMove, warding, stickOn } from './moves/pucci.js';
import { loseLimb, weaken } from './limbs.js';
import { stepClash } from './clash.js';
import { punchImpact, stepActing, stepFlurry } from './flurry.js';
import { rainOwner } from './stages/kniferain.js';
import { clearStop, drawStop, haltedInput, newStopArt, stashHit, stepStop } from './timestop.js';
import { showReach, strike } from './reach.js';
import { addCrack, drawCracks, drawRibbons, facingEdge, stepCracks, stickTo } from './flight.js';
import { TUNE as RULES } from './rules.js';
import { idleMid } from './idlepose.js';
import { sfx } from './audio/sfx.js';
import { play } from './audio/engine.js';
import { TEAMS, TEAM_COLORS as P_COLORS, TEAM_CSS as P_CSS, pickScene, spawnSpots } from './teamsetup.js';
import { dying, rushHit, stepSounds } from './audio/watch.js';

const REWIND_MS = 6000; // Mandom quay lại bao xa
const REWIND_PLAY_MS = 1000; // cảnh tua ngược chiếu trong bao lâu
const SNAP_MS = 50; // cách bao lâu lưu trạng thái một lần
// Phong cách giống màn chọn nhân vật: chữ vàng viền mực, bóng hồng, khung nghiêng
const FONT = 'Impact, "Arial Black", "Arial Narrow Bold", sans-serif';
const GOLD = 0xffd84a;
const TEAL = 0x3fd6c0; // nửa ô của chiêu giữ nút
const INK = 0x14081f;
const PINK = 0xd0347f;
// Khung thông tin một người: thanh máu, tên, ô chiêu. small: máy trong TEAM BATTLE, chỉ có thanh máu và tên
const PANEL = {
  full: { w: 320, h: 20, name: 17, stand: 13, x: 34, high: 100 },
  small: { w: 220, h: 11, name: 14, x: 34, high: 48 },
};
const PANEL_Y = 14; // khung đầu tiên cách mép trên
const SLOT = { size: 26, gap: 6, y: 50 }; // ô chiêu; y tính từ mép trên của khung
const SLANT = 16 / 30; // độ nghiêng khung, theo chiều cao
// Camera đi theo hai người, xa nhau thì lùi ra
const ZOOM_MAX = 0.95;
const CAM_BOTTOM = 860;
const WIN_ZOOM = 1.1; // thắng trận, đang tạo dáng: camera lại gần cỡ này
const WIN_SIDE = 0.27; // người thắng lệch khỏi giữa màn hình bấy nhiêu phần bề ngang, để bảng nút không che
const WIN_DROP = 90; // và thấp hơn giữa màn hình bấy nhiêu, để dòng chữ WINS không che
const WIN_GLIDE = 320; // camera lướt sang nhanh cỡ nào (ms, lớn là chậm hơn)
const CAM_TOP = -1000;
// Cảm giác trúng đòn: cả trận khựng lại một nhịp
const HITSTOP_LIGHT = 45;
const HITSTOP_HEAVY = 85;
const BLADE = 20; // lưỡi dao dài bấy nhiêu, tính từ chỗ cán
const FIST_R = 14; // bán kính nắm đấm Stand khi xét trúng, bằng nắm đấm được vẽ
const HITSTOP_PERFECT = 130;
const EDGE = 24; // đạn và thiên thạch xuất hiện, khựng lại cách rìa map ít nhất bấy nhiêu (ngoài rìa thì camera không thấy)
const CAM_FOLLOW = 130; // camera bám theo hai người nhanh cỡ nào (ms, lớn là chậm hơn)
const CAM_SLOW = 1100; // vừa có người đập vào tường, mép màn hình: camera trôi chậm cỡ này...
const CAM_SLOW_MS = 1500; // ...rồi nhanh dần về như thường trong bấy lâu

// Màn đấu: 2 tới 4 người que trên cùng một màn hình, chia 2 tới 4 phe (src/sides.js)

export default class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  init(data) {
    this.charIds = (data && data.chars) || ['westwood', 'sale'];
    this.mode = (data && data.mode) || 'pvp';
    this.stageId = data && data.stage;
    this.skipping = false; // trang chỉnh số đang tính thẳng tới kết quả (design/xem-ket-qua.js)
    // Trận theo phe (teamsetup.js toMatch): { sides: [0, 1, 0, 1] phe của từng người, coms: [false, true...] ai do máy điều khiển, tags: chữ trên đầu, hp, dmg: hệ số máu, sát thương riêng của từng người }. Người thật đứng đầu danh sách. Không có thì là 1 đấu 1 như VERSUS
    this.team = (data && data.team) || null;
    this.comLevels = data && data.levels; // trang chỉnh số chọn mức khó riêng cho từng máy; trong game thì theo Settings
  }

  // Mọi vật thể tạo trong fn thuộc lớp 'world' (camera trận đấu), 'ui' (đứng yên trên màn hình) hoặc 'bg' (nền xa)
  asLayer(name, fn) {
    const old = this.layer;
    this.layer = name;
    fn();
    this.layer = old;
  }

  setupCameras() {
    const { width, height } = this.scale;
    const cams = this.cameras;
    cams.main.setBackgroundColor('rgba(0,0,0,0)');
    this.twin = cams.add(0, 0, width, height).setVisible(false); // nửa phải lúc chia đôi màn hình (splitview.js)
    const { shake } = cams.main;
    cams.main.shake = (...a) => {
      if (this.twin.visible) this.twin.shake(...a);
      return shake.apply(cams.main, a);
    };
    this.uiCam = cams.add(0, 0, width, height);
    this.bgCam = cams.add(0, 0, width, height);
    cams.cameras.splice(cams.cameras.indexOf(this.bgCam), 1);
    cams.cameras.unshift(this.bgCam); // vẽ trước tiên
    const ids = { world: cams.main.id | this.twin.id, ui: this.uiCam.id, bg: this.bgCam.id };
    const all = ids.world | ids.ui | ids.bg;
    this.layer = 'world';
    const assign = (obj) => (obj.cameraFilter = all & ~ids[this.layer]);
    this.events.on('addedtoscene', assign);
    this.events.once('shutdown', () => this.events.off('addedtoscene', assign));
  }

  create() {
    this.skipOn = false;
    this.setupCameras();
    this.pins = []; // chữ và nút bám mép màn hình, xem pin()
    this.now = 1000; // đồng hồ của trận: đứng lại khi tạm dừng, khựng vì trúng đòn hay thời gian ngưng đọng
    this.hold = 0; // còn khựng bao lâu (ms thật)
    this.stop = null; // thời gian đang bị dừng (src/timestop.js)
    this.heard = null; // trạng thái khung trước, để biết lúc nào phát tiếng (src/audio/watch.js)
    this.art = null;
    this.inputs = null;
    this.clashAt = 0;
    this.over = false;
    this.projectiles = [];
    this.warnings = [];
    this.scraps = []; // vật bay bị cú đấm đánh bật, chỉ để nhìn (src/deflect.js)
    this.blood = []; // máu tóe khi trúng đạn (src/blood.js)
    this.cracks = []; // vết nứt trên tường, mặt đất (src/flight.js)
    this.projectileNo = 0;
    this.history = [];
    this.rewind = null;

    // Cài đặt: hệ số máu, sát thương, bật tắt cơ chế của map
    this.settings = loadSettings();

    // Sàn đấu và tường hai bên; nền vẽ theo màn đấu
    const def = getStage(pickStage(this.stageId));
    this.worldW = def.w;
    this.matter.world.setBounds(0, -1600, def.w, 1600 + PIT + 300, 100);
    this.setGravity();
    this.stage = new StageRunner(this, def, this.settings.gimmicks);
    this.terrain = this.stage.terrain;

    const chars = this.charIds.map(pickCharacter);
    const sides = this.team?.sides || [0, 1];
    const spots = spawnSpots(def, sides);
    this.fighters = chars.map((ch, i) => {
      const side = sides[i];
      const x = this.team ? this.terrain.safeX(spots[i].x) : spots[i].x;
      const f = new Fighter(this, x, this.terrain.h(x), P_COLORS[side], -1 - i, spots[i].face, ch);
      f.side = side;
      return f;
    });
    [this.p1, this.p2] = this.fighters;
    this.loser = null; // người gục cuối cùng, làm phe họ thua
    newGravity(this);
    for (const f of this.fighters) {
      f.maxHp = Math.round(RULES.life.hp * this.settings.hpMul * (this.team?.hp?.[f.seat] ?? 1));
      f.hp = f.maxHp;
    }
    // Ai do máy điều khiển: PvP không ai, đấu máy thì người 2, COM VS COM thì cả hai
    this.ais = this.fighters.map((_, i) => {
      if (this.team ? !this.team.coms[i] : this.mode !== 'cvc' && (i === 0 || this.mode === 'pvp')) return null;
      const level = this.comLevels?.[i] || this.settings.level;
      return new (TEST_AIS[level] || ComAI)(level);
    });
    this.keepHistory = chars.some((c) => c.rewinds); // chỉ lưu khi có Mandom trong trận

    this.gfx = useMesh(this.add.graphics(), chars.length);
    this.fx = this.add.graphics().setDepth(4);
    newStopArt(this);
    this.layer = 'ui'; // từ đây tới hết create: nút bấm, thanh máu, chữ
    this.ui = this.add.graphics().setDepth(5);
    this.uiFx = this.add.graphics().setDepth(4);
    this.controls = new Controls(this, { touchPlayers: [0, 1].filter((i) => !this.ais[i]), colors: this.fighters.map((f) => f.color) });

    this.addPanels();
    this.fpsText = this.add.text(0, 24, '', { fontSize: '16px', color: '#9aa4b8' }).setOrigin(0.5, 0).setDepth(5);
    this.pin(this.fpsText, 0.5, 0);
    for (const o of addFullscreenButton(this, 0, 72)) this.pin(o, 0.5, 44);
    for (const o of this.addPauseButton(0, 72)) this.pin(o, 0.5, this.scale.fullscreen.available ? -44 : 0);
    onLayout(this, () => this.layoutUi());
    this.showStageName(def);
    this.split = newSplit(this);
    this.layer = 'world';
    this.addTags();
    this.cam = null;
    this.camSlow = 0; // 1: camera đang trôi chậm nhất, giảm dần về 0
    this.updateCamera(0);
    sfx(this, 'match_start');

    // Phát hiện cú đấm trúng
    // (cả lúc mới chạm và lúc đang chạm, để đấm liên tiếp vẫn tính từng cú)
    const onCollide = (event) => {
      for (const pair of event.pairs) {
        this.checkHit(pair.bodyA, pair.bodyB);
        this.checkHit(pair.bodyB, pair.bodyA);
        this.checkSlam(pair.bodyA, pair.bodyB, pair.collision.normal);
        this.checkSlam(pair.bodyB, pair.bodyA, pair.collision.normal);
      }
    };
    this.matter.world.on('collisionstart', onCollide);
    this.matter.world.on('collisionactive', onCollide);
  }

  // Khung thông tin của mỗi người, xếp từ trên xuống ở phía phe mình. VERSUS: cả hai đủ ô chiêu; TEAM BATTLE: chỉ người thật
  addPanels() {
    const below = [PANEL_Y, PANEL_Y];
    const right = this.rightTeams();
    const css = (c) => '#' + c.toString(16).padStart(6, '0');
    this.panels = this.fighters.map((f, i) => {
      const small = !!this.team && !!this.ais[i];
      const look = small ? PANEL.small : PANEL.full;
      const { char: ch } = f;
      const side = right.includes(f.side) ? 1 : 0; // khung nằm mép nào
      const y = below[side];
      below[side] += look.high;
      const p = { f, side, y, small, ...look, trail: 100, nums: [] };
      const write = (dx, ty, str, size, color, thick) => this.pin(this.add.text(0, ty, str, { fontFamily: FONT, fontSize: size + 'px', color, stroke: '#14081f', strokeThickness: thick }).setOrigin(side, 0.5).setDepth(6), side, dx);
      const line = y + look.h + (small ? 13 : 17);
      let dx = look.x + 8;
      if (this.team) {
        p.tag = write(dx, line, this.tagOf(i), look.name, P_CSS[f.side], 4);
        dx += p.tag.width + 7;
      }
      p.name = write(dx, line, ch.name.toUpperCase(), look.name, '#ffd84a', small ? 4 : 5).setShadow(2, 2, '#d0347f', 0, true, true);
      if (small) return p;
      p.stand = write(dx + p.name.width + 9, line + 1, ch.stand, look.stand, css(ch.standColor), 4);
      p.wolf = write(look.x + 4, y + SLOT.y + 16, '', 14, '#e8dcff', 4); // map Bohemian Rhapsody
      p.nums = ch.specials.map((_, k) => this.add.text(0, 0, String(k + 1), { fontFamily: FONT, fontSize: '16px', color: '#14081f' }).setOrigin(0.5).setDepth(6)); // drawSlots xếp chỗ mỗi khung
      return p;
    });
  }

  // Phe nào có khung ở mép phải: cắt dãy phe làm đôi (theo thứ tự đứng lúc xuất phát) sao cho số người hai mép chênh nhau ít nhất
  rightTeams() {
    const count = {};
    for (const f of this.fighters) count[f.side] = (count[f.side] || 0) + 1;
    const teams = Object.keys(count).map(Number);
    const people = (list) => list.reduce((n, t) => n + count[t], 0);
    const off = (k) => Math.abs(people(teams.slice(0, k)) - people(teams.slice(k)));
    let cut = 1;
    for (let k = 2; k < teams.length; k++) if (off(k) < off(cut)) cut = k;
    return teams.slice(cut);
  }

  tagOf(i) {
    return this.team.tags?.[i] ?? (this.ais[i] ? 'COM' : 'P' + (i + 1));
  }

  // TEAM BATTLE: chữ P1, P2, COM trên dấu tam giác ở đầu mỗi người
  addTags() {
    this.tags = this.team ? this.fighters.map((f, i) => this.add.text(0, 0, this.tagOf(i), { fontFamily: FONT, fontSize: '19px', color: P_CSS[f.side], stroke: '#14081f', strokeThickness: 5 }).setOrigin(0.5, 1).setDepth(6)) : [];
  }

  // Chữ to như nhau dù camera gần hay xa
  placeTags() {
    this.tags.forEach((t, i) => {
      const f = this.fighters[i];
      t.setVisible(!!f.markAt && f.hp > 0);
      if (!t.visible) return;
      const q = carryPoint(this, f.lay || 0, 0, f.markAt);
      t.setPosition(q.x, q.y - 1).setScale(0.8 / this.cameras.main.zoom);
    });
  }

  // Hệ số sát thương của người này: Settings nhân với hệ số riêng của phe. Không rõ ai (map gây ra) thì chỉ theo Settings
  powerOf(f) {
    return this.settings.dmgMul * ((f && this.team?.dmg?.[f.seat]) ?? 1);
  }

  // ---------- Xếp chỗ theo bề rộng màn hình ----------
  // side: 0 mép trái, 1 mép phải (d = cách mép), 0.5 giữa màn hình (d = lệch)
  pin(obj, side, d) {
    this.pins = this.pins.filter((p) => p.obj.active); // bỏ chữ đã tắt
    this.pins.push({ obj, side, d });
    if (this.uiL !== undefined) this.placePin(this.pins[this.pins.length - 1]);
    return obj;
  }

  placePin({ obj, side, d }) {
    obj.x = side === 0 ? this.uiL + d : side === 1 ? this.uiR - d : this.scale.width / 2 + d;
  }

  layoutUi() {
    const pad = safePad(this.scale);
    this.uiL = pad.left;
    this.uiR = this.scale.width - pad.right;
    for (const p of this.pins) this.placePin(p);
    this.controls.layout();
    // Đang tạm dừng thì update không chạy: tự vẽ lại một lần cho khớp cỡ mới
    if (this.scene.isPaused()) {
      this.updateCamera(0);
      this.drawAll(this.now);
    }
  }

  // ---------- Tạm dừng ----------
  addPauseButton(x, y) {
    const g = this.add.graphics({ x, y }).setDepth(30);
    g.fillStyle(INK, 1);
    g.fillRoundedRect(-17, -19, 14, 38, 4);
    g.fillRoundedRect(3, -19, 14, 38, 4);
    g.fillStyle(GOLD, 1);
    g.fillRoundedRect(-14, -16, 8, 32, 2);
    g.fillRoundedRect(6, -16, 8, 32, 2);
    const zone = this.add.zone(x, y, 72, 64).setDepth(30).setInteractive({ useHandCursor: true });
    zone.on('pointerdown', (ptr, lx, ly, ev) => {
      ev.stopPropagation();
      this.pauseGame();
    });
    this.input.keyboard.on('keydown-P', () => this.pauseGame());
    this.input.keyboard.on('keydown-ESC', () => this.pauseGame());
    // Chuyển sang app khác, tắt màn hình: tự tạm dừng
    const hidden = () => this.pauseGame();
    this.game.events.on('hidden', hidden);
    this.events.once('shutdown', () => this.game.events.off('hidden', hidden));
    // Phím nhả ra lúc đang dừng thì game không biết: xóa hết trạng thái phím khi chơi tiếp
    this.events.on('resume', this.onResume, this);
    this.events.once('shutdown', () => this.events.off('resume', this.onResume, this));
    return [g, zone];
  }

  onResume() {
    this.input.keyboard.resetKeys();
    this.controls.reset();
  }

  pauseGame() {
    if (this.over || this.scene.isPaused()) return;
    play('ui_pause');
    this.scene.pause();
    this.scene.launch('PauseScene', { chars: this.charIds, mode: this.mode, team: this.team, levels: this.comLevels, stage: this.stageId, stageName: this.stage.def.name, tip: this.stage.gimmick ? this.stage.def.tip : '' });
  }

  // Trọng lực theo Luật chung (rules.js move.gravity: tốc độ rơi tăng thêm mỗi khung hình). Gọi mỗi khung để trang chỉnh số đổi là có ngay
  setGravity() {
    this.matter.world.engine.gravity.y = RULES.move.gravity / (0.001 * (1000 / 60) ** 2);
  }

  // ---------- Khựng (dừng thời gian: src/timestop.js) ----------
  hitstop(ms) {
    this.hold = Math.max(this.hold, ms);
  }

  syncWorld() {
    const run = this.hold <= 0 && !this.rewind;
    if (run === this.matter.world.enabled) return;
    if (run) this.matter.world.resume();
    else this.matter.world.pause();
  }

  // ---------- Camera ----------
  updateCamera(dt) {
    const { width, height } = this.scale;
    const seen = this.fighters.filter((f) => f.hp > 0 || f === this.loser); // người đã gục từ trước thì thôi, khỏi lùi camera vì xác
    const spots = seen.map((f) => ({ x: f.x, y: Math.min(f.torso.position.y, 800) }));
    const far = (fn) => spots.reduce((p, q) => (fn(q, p) ? q : p));
    const box = () => [far((q, p) => q.x < p.x), far((q, p) => q.x >= p.x), far((q, p) => q.y < p.y), far((q, p) => q.y > p.y)]; // trái nhất, phải nhất, cao nhất, thấp nhất
    // Stand đang bị Pucci lái đi xa cũng phải nằm trong khung hình
    for (const f of seen) {
      const q = f.puc.out;
      if (!q || q.home) continue;
      const [l, r, up] = box();
      l.x = Math.min(l.x, q.x);
      r.x = Math.max(r.x, q.x);
      up.y = Math.min(up.y, q.y + 40);
    }
    const [l, r, up, low] = box();
    const dx = r.x - l.x + 560;
    const eye = this.stage.focusY; // map có chuyện cần thấy ở trên cao (Toyohiro bắn dây): lùi camera cho lọt vào khung
    const top = Math.min(up.y, eye ?? Infinity);
    const dy = low.y - top + 430;
    const { viewW = this.worldW, camTop = CAM_TOP } = this.stage;
    const min = Phaser.Math.Clamp(width / viewW, 0.25, ZOOM_MAX); // map hẹp hơn màn hình thì lộ phần ngoài sân (stages/index.js)
    const zoom = Phaser.Math.Clamp(Math.min(width / dx, height / dy), min, ZOOM_MAX);
    const want = this.stage.camera ?? { x: (l.x + r.x) / 2, y: (low.y + top) / 2 - 20, zoom };
    // Người thắng đang tạo dáng: lướt sang, để người và Stand nằm cạnh bảng nút, dưới dòng chữ WINS
    const star = this.fighters.find((f) => f.wonAt && f.poseAt);
    if (star && !this.stage.camera) {
      want.zoom = Math.max(min, WIN_ZOOM);
      const mid = star.x + idleMid(star);
      const off = (width * WIN_SIDE) / want.zoom;
      const half = width / 2 / want.zoom;
      const fits = (s) => mid + s * off >= half && mid + s * off <= this.worldW - half;
      const side = star.x < star.opponent.x ? 1 : -1; // người thua ở phía nào thì camera lệch phía đó
      want.x = mid + (fits(side) || !fits(-side) ? side : -side) * off;
      want.y = star.torso.position.y - WIN_DROP / want.zoom;
    }
    // Có người sắp đập vào mép màn hình: khung hình đứng yên theo chiều ngang cho tới lúc đập xong
    if (this.fighters.filter((f) => facingEdge(f, this.now)).length && this.cam) Object.assign(want, { x: this.cam.x, zoom: this.cam.zoom });
    if (!this.cam || want.cut) this.cam = { x: want.x, y: want.y, zoom: want.zoom };
    // Đập vào tường: đang dính thì camera đứng yên hẳn, bắt đầu rơi xuống mới trôi từ từ, không kéo vọt ra. Có người lọt khỏi khung hình thì theo nhanh như thường
    const stuck = this.fighters.some((f) => (f.stickFrom > 0 && f.stickSide) || this.slamFx?.some((q) => q.f === f && q.side));
    if (this.rewind || this.stage.camera) this.camSlow = 0;
    else this.camSlow = stuck ? 1 : Math.max(0, this.camSlow - dt / CAM_SLOW_MS);
    const lost = spots.some((p) => Math.abs(p.x - this.cam.x) > width / 2 / this.cam.zoom || Math.abs(p.y - this.cam.y) > height / 2 / this.cam.zoom - 60);
    const k = this.camSlow === 1 ? 0 : 1 - Math.exp(-dt / (star ? WIN_GLIDE : lost ? CAM_FOLLOW : Phaser.Math.Linear(CAM_FOLLOW, CAM_SLOW, this.camSlow)));
    for (const q of ['x', 'y', 'zoom']) this.cam[q] += (want[q] - this.cam[q]) * k;
    const c = this.cam;
    const hw = width / 2 / c.zoom;
    const hh = height / 2 / c.zoom;
    let x = hw * 2 >= this.worldW ? this.worldW / 2 : Phaser.Math.Clamp(c.x, hw, this.worldW - hw);
    let y = Phaser.Math.Clamp(c.y, camTop + hh, CAM_BOTTOM - hh);
    this.camView = { x, y };
    placeCameras(this, dt, { x, y, zoom: c.zoom }, { top: camTop, bottom: CAM_BOTTOM, zoom: ZOOM_MAX });
    if (this.stage.def.box) this.stage.placeBox(x, y);
    else this.stage.parallax(x / this.worldW, Phaser.Math.Clamp((y + 100) / 600, 0, 1));
  }

  // ---------- Chữ và hiệu ứng ----------
  showStageName(def) {
    const { width, height } = this.scale;
    const t1 = this.add.text(width / 2, height / 2 - 120, def.name, { fontFamily: FONT, fontSize: '52px', color: '#ffd84a', stroke: '#14081f', strokeThickness: 10 }).setOrigin(0.5).setRotation(-0.03).setDepth(14).setShadow(5, 5, '#d0347f', 0, true, true);
    const t2 = this.add.text(width / 2, height / 2 - 70, this.stage.gimmick ? def.tip : def.part, { fontFamily: FONT, fontSize: '21px', color: '#ffffff', stroke: '#14081f', strokeThickness: 5 }).setOrigin(0.5).setDepth(14);
    this.pin(t1, 0.5, 0);
    this.pin(t2, 0.5, 0);
    this.tweens.add({ targets: [t1, t2], alpha: 0, delay: 2600, duration: 500, onComplete: () => (t1.destroy(), t2.destroy()) });
  }

  // Dòng chữ lớn báo cơ chế của màn sắp xảy ra
  banner(text, color) {
    if (this._banner) this._banner.destroy();
    this.asLayer('ui', () => {
      const t = this.add.text(this.scale.width / 2, 168, text, { fontFamily: FONT, fontSize: '38px', color, stroke: '#14081f', strokeThickness: 9 }).setOrigin(0.5).setRotation(-0.03).setDepth(14).setScale(1.5);
      this._banner = t;
      this.pin(t, 0.5, 0);
      this.tweens.add({ targets: t, scale: 1, duration: 180, ease: 'Back.easeOut' });
      this.tweens.add({ targets: t, alpha: 0, delay: 1500, duration: 300, onComplete: () => {
        t.destroy();
        if (this._banner === t) this._banner = null;
      } });
    });
  }

  // Làn bụi nhỏ khi lao tới, trèo mép
  puff(x, y, n = 4) {
    for (let i = 0; i < n; i++) {
      const c = this.add.ellipse(x + (i - (n - 1) / 2) * 13, y, 18, 10, 0xffffff, 0.5).setDepth(2);
      this.tweens.add({ targets: c, scale: 2, alpha: 0, y: y + 8, duration: 260, onComplete: () => c.destroy() });
    }
  }

  // Sóng xung kích của đòn nặng (Boot Kick). fist: { x, y, from } chỗ chạm và hướng đánh. Hai vòng dẹt vuông góc hướng đấm toả ra, tia sáng bắn tới trước
  shock(fist, size, tint = 0x4dff7a) {
    const a = Math.atan2(fist.y - fist.from.y, fist.x - fist.from.x);
    const { x, y } = fist;
    for (const [i, color] of [0xffffff, tint].entries()) {
      const c = this.add.ellipse(x + Math.cos(a) * i * 16, y + Math.sin(a) * i * 16, 18, 52).setStrokeStyle(5 - i * 2, color, 0.9).setRotation(a).setScale(0.4 * size).setDepth(7);
      this.tweens.add({ targets: c, scaleX: 1.5 * size, scaleY: 2 * size, x: c.x + Math.cos(a) * 26 * size, y: c.y + Math.sin(a) * 26 * size, alpha: 0, duration: 230 + i * 70, ease: 'Quad.easeOut', onComplete: () => c.destroy() });
    }
    for (let i = 0; i < 7; i++) {
      const b = a + (i / 6 - 0.5) * 1.7;
      const c = this.add.rectangle(x + Math.cos(b) * 14, y + Math.sin(b) * 14, 24 * size, 4, i % 2 ? tint : 0xffffff, 0.95).setRotation(b).setDepth(7);
      const d = (46 + Math.random() * 34) * size;
      this.tweens.add({ targets: c, x: x + Math.cos(b) * d, y: y + Math.sin(b) * d, scaleX: 0.2, alpha: 0, duration: 190 + Math.random() * 90, ease: 'Quad.easeOut', onComplete: () => c.destroy() });
    }
  }

  // Vệt gió phía sau người đang bị đánh bay
  // power: đòn càng mạnh vệt càng dài, càng rõ
  streak(x, y, v, power = 1) {
    const a = Math.atan2(v.y, v.x);
    const off = (Math.random() - 0.5) * 90;
    const c = this.add.rectangle(x - Math.cos(a) * 40 - Math.sin(a) * off, y - Math.sin(a) * 40 + Math.cos(a) * off, 46 * power, 2 + power, 0xffffff, Math.min(0.85, 0.5 * power)).setRotation(a).setDepth(2);
    this.tweens.add({ targets: c, scaleX: 0.2, alpha: 0, x: c.x - Math.cos(a) * 26, y: c.y - Math.sin(a) * 26, duration: 220, onComplete: () => c.destroy() });
  }

  // ---------- Cơ chế của màn đấu tác động lên người ----------
  // o: { damage, vx, vy, text, color, dir, force, big, stun, sfx: tên tiếng riêng }. Trả về true nếu trúng.
  hazard(f, o) {
    if (this.over || f.hp <= 0) return false;
    const now = this.now;
    if (now < f.iframeUntil && !o.force) return false;
    let damage = inhaleGuard(f, this.now, Math.max(1, Math.round(o.damage * this.settings.dmgMul)));
    f.hurt(damage, o.vx, o.vy, now, o);
    pucciHurt(this, f, { knock: Math.hypot(o.vx || 0, o.vy || 0), dir: Math.sign(o.vx || 0) });
    if (o.erase) loseLimb(f, now); // cột Super Fly trả lại Erase
    sfx(this, o.sfx || (o.big ? 'hit_heavy' : 'hit_mid'), f.x);
    if (o.text) this.popText(f, o.text, o.color || '#ffffff');
    this.burst(f.x, f.torso.position.y, o.big ? 30 : 18, 0xffffff);
    this.cameras.main.shake(o.big ? 160 : 90, o.big ? 0.01 : 0.005);
    this.hitstop(o.big ? HITSTOP_HEAVY : HITSTOP_LIGHT);
    if (f.hp <= 0) this.fell(f);
    bikeHit(f, now); // đang lái xe máy: xe nổ
    return true;
  }

  // Mất máu từ từ (già đi), không đánh gục được ai
  drain(f, n) {
    if (!this.over) f.hp = Math.max(1, f.hp - n);
  }

  heal(f, n) {
    if (this.over) return;
    f.hp = Math.min(f.maxHp, f.hp + n);
    this.popText(f, '+' + n + ' HP', '#8aff9a');
    sfx(this, 'heal', f.x);
    this.burst(f.x, f.torso.position.y, 20, 0x8aff9a);
  }

  // Chariot Requiem: các linh hồn đổi xác (stages/requiem.js). Máu ở lại với cơ thể; Stand và bộ chiêu đi theo người chơi.
  // plan[i]: người i sang chỗ xác mà người nào đang mặc, null: không đi. was: chỉ có lúc trả về, was[i] là chủ của cái xác người i đang mặc
  soulSwap(plan, text, was) {
    if (this.over || this.rewind) return;
    const F = this.fighters;
    for (const f of F) if (!f.downAt) f.calm();
    const go = F.filter((f, i) => plan[i] !== null);
    if (go.length < 2 && !was) return;
    const looks = []; // xác của ai thì trông ra sao, đầy máu là bao nhiêu
    was?.forEach((b, i) => (looks[b] = { look: F[i].look, maxHp: F[i].maxHp }));
    const stay = was ? go.filter((f) => !go.some((q) => was[q.seat] === f.seat)).map((f) => [f, f.bodyState()]) : []; // xác mình đã chết: giữ máu, tay chân, vết thương đang có
    const at = F.map((_, i) => i); // cái xác lúc đầu của chỗ i giờ do ai giữ
    const has = F.map((_, i) => i);
    go.forEach((f) => {
      const [i, k] = [f.seat, at[plan[f.seat]]];
      if (i === k) return;
      f.swapBody(F[k]);
      swapBites(this, i, k);
      [this.panels[i].trail, this.panels[k].trail] = [this.panels[k].trail, this.panels[i].trail];
      [has[i], has[k]] = [has[k], has[i]];
      at[has[i]] = i;
      at[has[k]] = k;
    });
    for (const [f, s] of stay) f.wearState(s);
    looks.forEach((q, i) => Object.assign(F[i], q, { hp: Math.min(F[i].hp, q.maxHp) }));
    for (const f of go) {
      f.iframeUntil = Math.max(f.iframeUntil, this.now + 400);
      this.popText(f, text, '#c8a0ff');
      this.burst(f.x, f.torso.position.y, 30, 0xa86aff);
    }
    this.uiFlash(0xc8a0ff);
    sfx(this, 'soul_swap');
  }

  uiFlash(color) {
    this.asLayer('ui', () => {
      const r = this.add.rectangle(0, 0, MAX_W, BASE_H, color, 0.5).setOrigin(0).setDepth(3);
      this.tweens.add({ targets: r, alpha: 0, duration: 260, onComplete: () => r.destroy() });
    });
  }

  // Bị đánh bay đập vào tường, vách hay mặt đất
  checkSlam(part, wall, normal) {
    const f = part.fighter;
    if (!f || !wall.isStatic || wall.fighter) return;
    if (this.now < f.slamFrom || this.now > f.slamUntil) return;
    if (f.lay && !this.lay) {
      const { x, y } = normal;
      return void inOwn(f, () => this.checkSlam(part, wall, f.lay === 2 ? { x: -x, y: -y } : f.lay === 1 ? { x: -y, y: x } : { x: y, y: -x })); // đang đứng ngang: xét theo chiều của họ
    }
    const side = Math.abs(normal.x) > 0.7;
    const roof = !side && f.torso.velocity.y < 0; // trần (map hình hộp)
    // Tường, trần: phần nào chạm trước cũng tính, trừ hai tay (bay thẳng lên thì chân gập, chạm trần trước thân). Mặt đất: chỉ thân và đầu
    const arm = [f.uArmL, f.lArmL, f.uArmR, f.lArmR].includes(part);
    if (side || roof ? arm : part !== f.torso && part !== f.head) return;
    if (!side && (roof ? f.flyY >= -0.35 : f.flyY <= 0.35)) return; // rơi xuống đất bình thường, không phải bị nện xuống: không tính
    const v = f.torso.velocity;
    const hit = side ? Math.max(Math.abs(v.x), Math.abs(f.flyVx)) : Math.abs(v.y);
    const p = part.position;
    if (side) this.smash(f, Phaser.Math.Clamp(p.x + Math.sign(v.x) * 16, 0, this.worldW), f.torso.position.y, Math.sign(v.x), hit);
    else this.smash(f, p.x, roof ? (this.lay ? p.y - 16 : wall.bounds.max.y) : p.y + 16, 0, hit);
  }

  // Đập vào mặt phẳng ở (x, y) với tốc độ hit. side: tường bên trái (-1), bên phải (1), 0 là mặt đất hay trần.
  // Đủ mạnh thì nứt, dính lại một nhịp, mất thêm máu; không thì chỉ dừng lại rồi rơi. view: mép màn hình chứ không phải tường
  smash(f, x, y, side, hit, view) {
    if (hit < RULES.life.slamSpeed || this.now > f.slamUntil) return;
    f.slamUntil = 0;
    if (side) {
      // Dính tường cho đủ lâu, kể cả khi bay tới nơi thì đã hết choáng
      f.flyFrom ||= this.now;
      f.stunUntil = Math.max(f.stunUntil, this.now + RULES.hit.stickWall + 40);
    }
    const up = f.flyY < 0 ? 1 : -1; // mặt đất thì hướng ra là lên trên
    addCrack(this, x, y, -side, side ? 0 : up, hit, view);
    sfx(this, 'slam', x);
    this.slamFx = [...(this.slamFx || []), { f, side }]; // dính lại ở khung sau (đang giữa bước vật lý)
    this.burst(x, y, 24, 0xffe0a0);
    this.shards(x, y, -side, side ? 0 : up);
    this.cameras.main.shake(170, 0.013);
    this.hitstop(HITSTOP_HEAVY);
    if (this.over) return;
    if (!f.softSlam) f.hp = Math.max(0, f.hp - Math.round(RULES.life.slamDamage * this.settings.dmgMul)); // đồng đội đánh văng: đập tường không mất máu
    f.flashUntil = this.now + 120;
    this.popText(f, 'SLAM!', '#ffb04a');
    if (f.hp > 0) return;
    f.flyKo = f.flyFrom > 0;
    f.stunUntil = Infinity;
    this.fell(f);
  }

  // Mảnh vỡ văng ra khỏi tường
  shards(x, y, nx, ny) {
    for (let i = 0; i < 9; i++) {
      const a = Math.atan2(ny, nx) + (Math.random() - 0.5) * 2.4;
      const d = 50 + Math.random() * 80;
      const s = 5 + Math.random() * 9;
      const c = this.add.triangle(x, y, 0, 0, s, s * 0.4, s * 0.3, s, i % 3 ? 0x8a8078 : 0xd8cfc2).setDepth(3);
      this.tweens.add({ targets: c, x: x + Math.cos(a) * d, duration: 420, ease: 'Quad.easeOut' });
      this.tweens.add({ targets: c, y: y + Math.sin(a) * d + 60, angle: 400 * (Math.random() - 0.5), alpha: 0, duration: 420, ease: 'Back.easeIn', onComplete: () => c.destroy() });
    }
  }

  get fallDamage() {
    return Math.round(RULES.life.fallDamage * this.settings.dmgMul);
  }

  // Rớt xuống vực: mất máu, rơi lại từ trên trời xuống chỗ an toàn
  checkFalls() {
    for (const f of this.fighters) {
      if (f.torso.position.y < FALL_Y + 60) continue;
      f.releaseGrip();
      if (f.heldBy) f.heldBy.releaseGrip();
      if (f.frozenUntil) f.unfreeze(this.now);
      dropBike(f); // rơi vực thì mất xe
      const x = this.terrain.safeX(Phaser.Math.Clamp(f.x, 120, this.worldW - 120));
      f.shift(x - f.x, this.terrain.h(x) - 430 - f.torso.position.y, true);
      f.launch(0, 2);
      if (this.over || f.downAt) continue;
      f.hp = Math.max(0, f.hp - this.fallDamage);
      f.flashUntil = this.now + 200;
      f.stunUntil = this.now + 350;
      f.slamUntil = 0;
      this.popText(f, 'OUT!', '#ff7a5a');
      sfx(this, 'fall_out', f.x);
      this.cameras.main.shake(160, 0.01);
      if (f.hp <= 0) {
        f.stunUntil = Infinity;
        this.fell(f);
      }
    }
  }

  checkHit(a, b) {
    const attacker = a.fighter;
    if (attacker?.lay && !this.lay && attacker.attack) return void inOwn(attacker, () => this.checkHit(a, b));
    const target = b.fighter;
    if (!attacker || !target || !canHit(attacker, target) || attacker.halted || this.over) return;
    if (isMate(attacker, target) && target !== attacker.opponent) return; // đứng cạnh chứ không chắn đường đánh (src/sides.js)
    const now = this.now;
    const atk = attacker.attack;
    if (!atk || a !== atk.fist || now < atk.start || now >= atk.until) return;

    atk.until = 0; // mỗi cú đấm chỉ trúng một lần
    this.applyHit(attacker, target, atk, now);
  }

  // Trả về kết quả của takeHit
  applyHit(attacker, target, atk, now) {
    atk = weaken(attacker, atk); // người đánh đã mất một tay (src/limbs.js)
    if (frogGuard(this, attacker, target, atk, now)) return { damage: 0, redirected: true }; // ếch của Giorno đang bám ngực: dội lại người đánh
    if (!atk.noEcho && pucciGuard(this, attacker, target, atk, now)) return { damage: 0, redirected: true }; // Melting Illusion, Zero Gravity: phản đòn
    if (saleGuard(this, attacker, target, atk, now)) return { damage: 0, redirected: true }; // Dead Stop của Sale: chặn đòn, ghim tay họ
    if (this.stage.ward(attacker, target, atk, now)) return { damage: 0, redirected: true }; // khoang sáng Love Train: đòn chuyển sang người khác, kể cả lúc dừng thời gian (stages/lovetrain.js)
    if (target.halted) return stashHit(this, attacker, target, atk); // đang bị dừng thời gian: đòn dồn lại, hết giờ mới nổ
    // Hệ số sát thương (bản sao để không đổi số liệu gốc của chiêu)
    const mul = this.powerOf(attacker);
    if (mul !== 1) atk = { ...atk, damage: Math.max(1, Math.round(atk.damage * mul)) };
    const guarded = inhaleGuard(target, now, atk.damage); // đang Inhale: giảm sát thương
    if (guarded !== atk.damage) atk = { ...atk, damage: guarded };
    if (now >= target.iframeUntil) atk = jailBlow(attacker, target, atk); // đang bị nhốt trong tường của Josuke
    const soft = softHit(attacker, target, atk);
    const full = atk.damage;
    if (soft) atk = { ...atk, damage: 0, soft: true }; // đồng đội: đủ mọi tác dụng, chỉ không mất máu
    const res = target.takeHit(attacker, atk, now);
    if (attacker.attack && !atk.noEcho && !atk.gnaw) attacker.attack.landed = true; // cú này đã trúng một người (stages/towerecho.js)
    if (res.iframe) return res; // đang trong cảnh Chariot Requiem: miễn đòn
    if (atk.gnaw && target.hp > 0) return res; // cá, rắn của Giorno cắn: chỉ mất máu
    pucciHurt(this, target, atk, attacker); // Pucci trúng đòn: rơi đĩa đang cầm, Stand đang lái cũng văng; trúng Ushaa Rush: hẹn giờ lộn ngược lỗ chỗ
    if (atk.erase) loseLimb(target, now); // Erase của Okuyasu: mất một tay hay một chân
    if (atk.sound) sfx(this, atk.sound, target.x); // chiêu có tiếng trúng riêng
    else if (!atk.quiet && !(atk.flurry && rushHit(attacker))) sfx(this, atk.flurry ? 'flurry_hit' : atk.light ? 'hit_light' : atk.knock >= RULES.hit.strong ? 'hit_heavy' : 'hit_mid', target.x);
    {
      this.cameras.main.shake(atk.light ? 50 : atk.special ? 160 : 110, atk.light ? 0.003 : atk.special ? 0.01 : 0.007);
      if (!atk.flurry) this.hitstop(atk.light ? HITSTOP_LIGHT : HITSTOP_HEAVY); // đấm liên hoàn: khựng từng cú thì mất nhịp
      if (!atk.light) this.impactLines(target, atk);
      if (atk.onHit && !res.firm) atk.onHit(target, now); // Ringo đang chịu đòn (True Man's World): không bị túm, không bị khóa
    }
    if (atk.mend || (soft && mends(attacker, target, atk))) mendMate(attacker, target, atk.mend || full, !atk.flurry); // Crazy Diamond đấm đồng đội thì chữa
    if (target.hp <= 0) this.fell(target, attacker);
    bikeHit(target, now, soft); // Josuke đang lái xe máy: xe nổ
    return res;
  }

  // Vạch tỏa ra kiểu truyện tranh ở chỗ trúng đòn mạnh
  impactLines(target, atk) {
    const g = this.add.graphics().setDepth(7);
    const { x, y } = target.torso.position;
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2 + Math.random() * 0.4;
      const r0 = 26 + Math.random() * 14;
      const r1 = r0 + 34 + Math.random() * (atk.special ? 70 : 38);
      const px = -Math.sin(a) * 5;
      const py = Math.cos(a) * 5;
      g.fillStyle(i % 3 ? 0xffffff : GOLD, 0.95);
      g.fillTriangle(x + Math.cos(a) * r0 + px, y - 20 + Math.sin(a) * r0 + py, x + Math.cos(a) * r0 - px, y - 20 + Math.sin(a) * r0 - py, x + Math.cos(a) * r1, y - 20 + Math.sin(a) * r1);
    }
    this.tweens.add({ targets: g, alpha: 0, duration: 200, onComplete: () => g.destroy() });
  }

  // Đòn chạm vào Stand của target: Stand chớp sáng, người dùng mất máu (xem applyHit)
  hitStand(target, at, now) {
    target.standFlashUntil = now + 120;
    sfx(this, 'stand_hit', at.x);
    this.burst(at.x, at.y, 12, target.char.standColor);
  }

  // Cú đấm của Stand cận chiến: kiểm tra nắm đấm Stand chạm người hoặc Stand của đối thủ.
  // Người tự đấm: chạm người đã có checkHit lo, ở đây chỉ kiểm tra chạm Stand.
  checkStandHits(now) {
    // Hai cú đấm, hai loạt đấm chạm nhau: xét từng cặp khác phe
    this.fighters.forEach((a, i) => {
      for (const b of this.fighters.slice(i + 1)) if (!this.over && isFoe(a, b) && a.lay === b.lay) inOwn(a, () => stepClash(this, a, b, now));
    });
    for (const f of this.fighters) {
      if (this.over || f.halted) continue;
      f.opponent = f.prey = pickPrey(f, now); // đòn đang ra nhằm vào ai
      inOwn(f, () => this.standHits(f, now));
    }
  }

  // Đòn đang ra của một người, chạy trong khung của người đó (src/gravity.js)
  standHits(f, now) {
    const atk = f.attack;
    if (!atk || now >= atk.until) return;
    if (now < atk.start) return; // còn đang lấy đà
    if (atk.meet) return; // nắm đấm đang lao vào nắm đấm đối thủ: không trúng ai
    if (atk.jo) {
      stepJosukeMove(this, f, now); // tường, máu, sỏi, xe máy
      return;
    }
    if (atk.gio) return; // rễ, ếch, chữa lành (stepGiorno lo)
    if (atk.oku) {
      stepOku(this, f, now); // quẹt, giẫm: tường, ếch, rễ tự xét trong đó
      return;
    }
    if (atk.puc) {
      stepPucciMove(this, f, now);
      return;
    }
    if (atk.donut) {
      stepDonut(this, f, now);
      return;
    }
    if (atk.judge && atk.caught) {
      stepJudge(this, f, now); // đang tóm cổ: tường, ếch không xen vào được
      return;
    }
    if (strikeWalls(this, f, now)) return; // tường của Josuke chắn mất
    if (strikeLife(this, f, now)) return; // đánh trúng ếch, rễ của Giorno: bị dội đòn
    if (atk.kick) {
      hitKick(this, f, now);
      return;
    }
    if (atk.rush) {
      hitGrab(this, f, now); // Guard Toss, Deadlock
      return;
    }
    if (atk.flurry) {
      if (!f.kw) deflectShots(this, f); // đánh bật vật bay
      if (f.kw) stepBarrage(this, f, now); // Kinetic Barrage: ghim vật bay
      else if (f.jo) stepFlurry(this, f, now, rushWall(f), () => rushSeal(f, now));
      else stepFlurry(this, f, now);
      return;
    }
    if (atk.judge) {
      stepJudge(this, f, now);
      return;
    }
    if (atk.knives) {
      stepKnives(this, f, now);
      return;
    }
    if (atk.blink) {
      stepBlink(this, f, now);
      return;
    }
    if (atk.finger) {
      stepFinger(this, f, now);
      return;
    }
    if (atk.inhale) {
      stepInhale(this, f, now);
      return;
    }
    if (!atk.melee) {
      if (atk.fist) showReach(this, { body: atk.fist, k: 'hit' }); // tự đấm: cẳng tay chạm khối người đối thủ là trúng
      const { x, y } = f.pose()['hand' + atk.arm];
      const touched = f.opponent.standTouch(x, y, 8, now);
      if (!touched) return;
      atk.until = 0;
      this.hitStand(f.opponent, touched, now);
      this.applyHit(f, f.opponent, atk, now);
      return;
    }
    const fist = f.standFist(now);
    if (!fist || fist.ext < 0.5) return;
    if (atk.ora) deflectShots(this, f, fist); // ORA!, MUDA!, DORA!: đánh bật vật bay, cú đấm vẫn đi tiếp
    if (atk.spent) return; // Kinetic Punch: đã chặn vật bay hay đặt bẫy rồi, một cú một tác dụng
    const target = f.opponent;
    // Đường nắm đấm vừa đi qua: từ vai Stand lúc chưa lao tới đầu nắm đấm (đứng sát Stand vẫn trúng, đứng sau lưng Stand thì không)
    const arm = [fist.from, fist];
    if (atk.kinetic && this.punchShots(f, arm, atk, now)) {
      punchImpact(this, fist, 1.1);
      this.hitstop(70);
      return;
    }
    const { touched, body } = strike(this, target, ...arm, FIST_R, now);
    const hit = touched || body;
    if (hit && (warding(target, now) || stopping(target, f, now))) {
      atk.until = 0;
      this.applyHit(f, target, atk, now); // Zero Gravity của Pucci, Dead Stop của Sale: nắm đấm bị chặn, không có tia chớp trúng đòn
      return;
    }
    if (atk.ora && hit) atk.sent = true; // tiếng trúng riêng (src/audio/watch.js)
    if (atk.ora && !atk.boom && (hit || fist.ext >= 0.95)) {
      atk.boom = true;
      oraImpact(this, f, fist, hit);
      if (hit) this.hitstop(HITSTOP_PERFECT); // cú nặng: khựng lâu hơn đòn thường
    }
    if (atk.kinetic && !atk.boom && (hit || fist.ext >= 0.95)) {
      // Tia chớp ở nắm đấm: đấm trượt thì nhỏ, trúng người hay mặt phẳng thì to
      atk.boom = true;
      punchImpact(this, fist, hit ? 1.5 : atk.spot ? 1 : 0.55);
      if (hit) this.hitstop(HITSTOP_PERFECT); // đấm thẳng, gọn: sức nặng nằm ở cú khựng
      if (atk.spot && !hit) {
        sfx(this, 'punch_ground', fist.x);
        this.puff(fist.x, fist.y - 2);
        this.cameras.main.shake(70, 0.004);
      }
    }
    if (!hit) {
      if (atk.kinetic) placeTrap(f, fist, atk, now);
      punchSoil(this, f, fist); // C-MOON đấm xuống đất: chỗ đó sắp lật
      return;
    }
    atk.until = 0;
    if (touched) this.hitStand(target, touched, now);
    this.burst(fist.x, fist.y, 10, f.char.standColor);
    this.applyHit(f, target, atk, now);
  }

  // ---------- Kraft Work ghim đạn ----------

  // Vật đang bay của chính mình thì không đấm được; đang ghim hay đang rơi (hết động năng) thì được
  ownLoose(f, p) {
    return p.owner === f && !p.rain && !p.pinned && !p.falling;
  }

  // Kinetic Punch trúng vật đang bay thì ghim nó lại; trúng vật đang ghim thì tính một cú gõ và đổi hướng bay theo hướng đấm
  // arm: [đầu, cuối] đường nắm đấm vừa đi qua; xét cả đoạn vật vừa bay trong khung này. Trả về true nếu cú đấm trúng một vật
  punchShots(f, arm, atk, now) {
    let p = null;
    let best = Infinity;
    for (const q of this.projectiles) {
      if (q.dead || q.alive || q.kind === 'rubble' || (q.pinned && q.owner !== f) || this.ownLoose(f, q)) continue;
      const d = segDist(q.fromX ?? q.x, q.fromY ?? q.y, q.x, q.y, arm[0].x, arm[0].y, arm[1].x, arm[1].y) - q.r;
      if (d <= 22 && d < best) {
        best = d;
        p = q;
      }
    }
    if (!p) return false;
    atk.spent = true;
    if (!p.pinned) {
      this.pinProjectile(p, f, now, SALE.pin.hold);
      this.burst(p.x, p.y, Math.min(p.r, 60) + 8, 0x4dff7a);
      this.popText(f, 'LOCK!', '#4dff7a');
      return true;
    }
    punchPinned(p, f, atk.aim, now);
    return true;
  }

  // Kraft Work ghim một vật đang bay: hút hết động năng, đứng im giữa không trung bấy lâu (ms)
  pinProjectile(p, f, now, ms) {
    claim(p);
    p.owner = f;
    p.pinned = true;
    p.rain = false; // dao của map (kniferain.js) từ đây là của người ghim
    p.falling = false;
    p.call = false; // thiên thạch của Westwood từ đây là vật bay thường
    p.end = '';
    p.pinUntil = now + ms;
    if (p.kind === 'meteor') keepStreak(p);
    p.vx = p.vy = p.gravity = 0;
  }

  // Vật mất hết động năng: rơi thẳng xuống, rơi trúng người thì gây sát thương nhỏ (đá Rubble Lock thì đủ sát thương)
  dropProjectile(p) {
    p.pinned = false;
    p.falling = true;
    p.vx = 0;
    p.vy = 0;
    p.gravity = 0.45;
    if (p.kind === 'rubble') {
      p.harmless = false;
      p.vy = 3;
      p.gravity = SALE.rubble.fall;
    }
  }

  // ---------- Six Second Rewind: tua ngược cả trận ----------
  record(now) {
    const h = this.history;
    if (!this.keepHistory || this.over) return;
    if (h.length && now - h[h.length - 1].v < SNAP_MS) return;
    h.push({
      t: now,
      v: now, // thời điểm trên dòng thời gian của trận, bản ở mốc vừa tua về thì đặt lại (t giữ nguyên vì các mốc giờ trong bản lưu tính theo nó)
      fighters: this.fighters.map((f) => f.snapshot()),
      projectiles: this.projectiles.map((p) => ({ ...p })),
      warnings: this.warnings.map((w) => ({ ...w })),
      scraps: this.scraps.map((p) => ({ ...p })),
      blood: this.blood.map((b) => ({ ...b })),
      cracks: this.cracks.map((c) => ({ ...c })),
      stage: this.stage.save(),
    });
    while (h.length > 1 && h[1].v <= now - REWIND_MS) h.shift();
  }

  restore(snap, now) {
    const shift = now - snap.t;
    this.fighters.forEach((f, i) => f.restore(snap.fighters[i], shift));
    this.projectiles = snap.projectiles.map((p) => ({ ...p, pinUntil: (p.pinUntil || 0) + shift, ...(p.boomAt && { boomAt: p.boomAt + shift }), ...(p.castEnd && { castEnd: p.castEnd + shift }) }));
    this.warnings = snap.warnings.map((w) => ({ ...w, until: w.until + shift }));
    this.scraps = snap.scraps.map((p) => ({ ...p }));
    this.blood = snap.blood.map((b) => ({ ...b }));
    this.cracks = snap.cracks.map((c) => ({ ...c }));
    for (const f of this.fighters) {
      if (f.jo) f.jo.wallOff = null;
      if (f.gio) f.gio.off = [];
      f.round = null;
    }
    this.stage.load(snap.stage); // cơ chế của màn cũng quay lại 6 giây trước
    syncWalls(this);
  }

  // Bản lưu đúng 6 giây trước (chưa đủ 6 giây, hay vừa tua chưa đủ 6 giây, thì bản sớm nhất)
  rewindFrom(now) {
    let i = this.history.length - 1;
    while (i > 0 && this.history[i].v > now - REWIND_MS) i -= 1;
    return Math.max(0, i);
  }

  // Tua về đúng 6 giây trước
  startRewind(owner, now) {
    if (this.over || this.rewind || !this.history.length) return;
    const from = this.rewindFrom(now);
    this.rewind = { owner, start: now, special: owner.special, snaps: this.history.slice(from), tick: 0 };
    sfx(this, 'rewind');
    this.syncWorld();
  }

  playRewind(now) {
    const { owner, start, special } = this.rewind;
    const h = this.rewind.snaps;
    const t = Math.min(1, (now - start) / REWIND_PLAY_MS);
    this.restore(h[Math.round((h.length - 1) * (1 - t))], now);
    // Người dùng Mandom giữ chiêu tua lại đang chọn và phải hồi chiêu lại, nếu không sẽ tua lại mãi
    owner.special = special;
    owner.startCooldown(now);
    owner.standUntil = Math.max(owner.standUntil, now + 400);
    const tick = Math.floor(t * 6);
    if (tick !== this.rewind.tick && t < 1) {
      this.rewind.tick = tick;
      sfx(this, 'rewind_tick');
      this.cameras.main.shake(60, 0.004); // mỗi giây lùi lại, kim giật một nấc
    }
    if (t < 1) return;
    this.rewind = null;
    // Đồng hồ dừng cứng: khựng cả trận một nhịp
    this.uiFlash(0xd0202c);
    sfx(this, 'rewind_end');
    this.cameras.main.shake(200, 0.012);
    this.hitstop(HITSTOP_PERFECT);
    // Bỏ hết lịch sử trước chỗ vừa tua về: lần sau (của bất kỳ ai) không lùi quá mốc này được
    for (const foe of foes(owner)) {
      foe.dazeUntil = now + owner.char.tune.rewind.daze;
      foe.basicBuf = foe.specialBuf = foe.jumpBuf = 0;
    }
    h[0].v = now;
    this.history = [h[0]];
    this.syncWorld();
  }

  // Màn hình ngả đỏ, đồng hồ của Ringo hiện thật to: mỗi giây lùi lại kim giật ngược một nấc rồi khựng
  drawRewind(now) {
    const g = this.uiFx;
    const { width, height } = this.scale;
    const t = Math.min(1, (now - this.rewind.start) / REWIND_PLAY_MS);
    const n = Math.floor(t * 6);
    const k = Math.min(1, (t * 6 - n) / 0.4); // nấc này đi được bao nhiêu
    const jerk = t >= 1 ? 0 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2; // vọt quá một chút rồi về
    const hit = t >= 1 ? 1 : 1 - k; // vừa giật: cả màn đỏ gắt lên
    const show = Math.min(1, t / 0.08);
    g.fillStyle(0xb00a18, (0.5 + 0.2 * hit) * show);
    g.fillRect(0, 0, width, height);
    // Bốn mép tối lại, dồn mắt vào đồng hồ
    for (let i = 0; i < 5; i++) {
      const s = 34 * (5 - i);
      g.fillStyle(0x1a0206, 0.13 * show);
      g.fillRect(0, 0, width, s);
      g.fillRect(0, height - s, width, s);
      g.fillRect(0, 0, s * 1.4, height);
      g.fillRect(width - s * 1.4, 0, s * 1.4, height);
    }
    const x = width / 2;
    const y = height * 0.46;
    // Vạch nêm quanh đồng hồ, giật ngược theo kim
    const turn = (-(n + jerk) * Math.PI) / 6;
    for (let i = 0; i < 24; i++) {
      const a = turn + (i * Math.PI) / 12;
      const r0 = 190 + 12 * hit;
      const r1 = r0 + (i % 2 ? 40 : 110);
      const w = i % 2 ? 0.018 : 0.034;
      g.fillStyle(i % 2 ? 0xff6a5a : 0xffe0d4, 0.85 * show);
      g.fillTriangle(x + Math.cos(a - w) * r1, y + Math.sin(a - w) * r1, x + Math.cos(a + w) * r1, y + Math.sin(a + w) * r1, x + Math.cos(a) * r0, y + Math.sin(a) * r0);
    }
    g.fillStyle(0x1a0206, 0.7 * show);
    g.fillCircle(x + 8, y + 10, 178);
    const scale = (40 + 2.4 * hit) * (1.5 - 0.5 * show); // mặt đồng hồ bán kính 4
    begin(g, x, 1);
    ITEMS.ringo.wristWatch(px({ x, y }, 0, scale), turn, false);
  }

  // ---------- Đạn và thiên thạch ----------
  spawnProjectile(p) {
    const proj = { gravity: 0, ...p, id: ++this.projectileNo, dead: false };
    proj.x = this.insideX(proj.x);
    if (proj.stopAt && proj.stopAt.x !== this.insideX(proj.stopAt.x)) {
      // Chỗ khựng nằm ngoài rìa map: kéo vào trong, bay thẳng tới đó
      proj.stopAt = { ...proj.stopAt, x: this.insideX(proj.stopAt.x) };
      const dx = proj.stopAt.x - proj.x;
      const dy = proj.stopAt.y - proj.y;
      const k = Math.hypot(proj.vx, proj.vy) / (Math.hypot(dx, dy) || 1);
      proj.vx = dx * k;
      proj.vy = dy * k;
    }
    this.projectiles.push(proj);
    return proj;
  }

  insideX(x) {
    return Phaser.Math.Clamp(x, EDGE, this.worldW - EDGE);
  }

  // Thiên thạch đập xuống đất: vòng sóng dẹt trên mặt đất và đá vụn văng lên
  impact(x, r, floor = this.terrain.h(x)) {
    if (floor > FALL_Y) return;
    sfx(this, 'meteor_boom', x, { vol: Math.min(1, 0.4 + r / 60) });
    const ring = this.add.ellipse(x, floor, r * 2.2, r * 0.7).setStrokeStyle(4, 0xffb060, 0.9).setDepth(6);
    this.tweens.add({ targets: ring, scaleX: 2.6, scaleY: 1.6, alpha: 0, duration: 380, onComplete: () => ring.destroy() });
    const flash = this.add.circle(x, floor - r * 0.4, r * 1.1, 0xffe2a0, 0.8).setDepth(6);
    this.tweens.add({ targets: flash, scale: 1.7, alpha: 0, duration: 220, onComplete: () => flash.destroy() });
    const n = 4 + Math.round(r / 6);
    for (let i = 0; i < n; i++) {
      const a = -Math.PI * (0.15 + (0.7 * i) / (n - 1)) + (Math.random() - 0.5) * 0.3;
      const d = r * (1.6 + Math.random() * 1.8);
      const rock = this.add.circle(x, floor - 4, 2 + Math.random() * (r / 6), i % 2 ? 0x6b4a36 : 0xff8a3a, 1).setDepth(6);
      this.tweens.add({
        targets: rock,
        x: x + Math.cos(a) * d,
        y: floor - 4 + Math.sin(a) * d,
        alpha: 0,
        duration: 340 + Math.random() * 160,
        ease: 'Quad.easeOut',
        onComplete: () => rock.destroy(),
      });
    }
  }

  // Thiên thạch không còn bay theo đường gọi đâm vào đất, vật cản: viên Sale thả ra thì nổ lửa lớn, viên rơi hay bị cột dội thì chỉ có vòng sóng
  rockBoom(p, x, y) {
    if (!isHurled(p)) return this.impact(x, p.falling ? p.r * 0.6 : p.r, y);
    if (y <= FALL_Y && x > -50 && x < this.worldW + 50) endMeteor(this, Object.assign(p, { x, y, end: 'boom' }));
  }

  burst(x, y, r, color) {
    const c = this.add.circle(x, y, r, color, 0.6).setDepth(6);
    this.tweens.add({ targets: c, scale: 1.8, alpha: 0, duration: 300, onComplete: () => c.destroy() });
  }

  // Vật bị cú đấm đánh bật (src/deflect.js) chạm đất: hình và tiếng y như lúc bay bình thường, không trúng ai. Trả về true nếu đã chạm
  landScrap(p) {
    if (p.kind === 'knife' && !p.falling) return stickKnife(this, p);
    const floor = this.terrain.h(p.x);
    if (p.y <= floor - p.r * 0.5) return false;
    if (isCalled(p)) endMeteor(this, Object.assign(p, { end: 'boom' }));
    else if (p.kind === 'meteor') this.rockBoom(p, p.x, floor);
    else if (['rubble', 'stone', 'chunk', 'rock'].includes(p.kind)) crumble(this, p.x, floor, p.r);
    return true;
  }

  updateProjectiles(now, dt = 0) {
    stepScraps(this, dt, (p) => this.landScrap(p));
    if (this.freezeShots) {
      // Trang chỉnh số, nút Đứng vật bay: treo tại chỗ, không trúng ai, giờ của chúng cũng đứng lại
      for (const p of this.projectiles) for (const k of ['pinUntil', 'boomAt', 'castEnd']) if (p[k]) p[k] += dt;
      return;
    }
    for (const p of this.projectiles) {
      if (p.dead) continue;
      if (p.rain) p.owner = rainOwner(this, p); // dao của map: trúng ai cũng được
      // Chỗ vật đứng đầu khung này: lúc xét trúng sẽ xét cả đoạn đường từ đây tới chỗ mới
      p.fromX = p.x;
      p.fromY = p.y;

      if (p.stopAt && Phaser.Math.Distance.Between(p.x, p.y, p.stopAt.x, p.stopAt.y) <= Math.hypot(p.vx, p.vy)) {
        // Đá Rubble Lock: bay tới chỗ định sẵn thì khựng lại giữa trời
        p.x = p.stopAt.x;
        p.y = p.stopAt.y;
        p.stopAt = null;
        this.pinProjectile(p, p.owner, now, p.pinHold);
      }

      if (p.pinned) {
        // Đang bị Kraft Work ghim giữa không trung; hết giờ thì đã gõ là tự bắn đi, chưa gõ mới rơi xuống
        if (now >= p.pinUntil) unpin(this, p, p.owner);
        else continue;
      }

      if (stepLoose(this, p, now)) {
        // Xe máy không người lái; tông vào ếch, rễ của Giorno thì nổ, Josuke chịu cú tông
        if (lifeCatch(this, p, now)) p.dead = true;
        continue;
      }
      if (stepFish(this, p, now)) continue; // cá piranha của Giorno còn sống: đường bay và cú cắn riêng
      steerHeart(p);
      const called = isCalled(p); // thiên thạch Westwood vừa gọi: đường bay riêng (moves/westwood.js)
      if (called) {
        if (stepMeteor(this, p)) {
          p.dead = true;
          continue;
        }
      } else {
        p.vy += p.gravity;
        p.x += p.vx;
        p.y += p.vy;
      }

      if (p.kind === 'knife' && !p.falling && stickKnife(this, p)) {
        p.dead = true;
        continue;
      }
      if (!called && p.y < this.stage.skyY && p.vy <= 0 && !(p.gravity > 0)) {
        p.dead = true; // bắn thẳng lên trời, không rơi lại
        continue;
      }
      if (!called && (p.y > this.terrain.h(p.x) - p.r * 0.5 || p.x < -50 || p.x > this.worldW + 50)) {
        p.dead = true;
        if (p.kind === 'meteor') this.rockBoom(p, p.x, this.terrain.h(p.x));
        if (['rubble', 'stone', 'chunk', 'rock'].includes(p.kind)) crumble(this, p.x, this.terrain.h(p.x), p.r);
        continue;
      }
      if (wallCatch(this, p) || lifeCatch(this, p, now)) {
        // Tường của Josuke, ếch và rễ của Giorno chặn vật bay
        p.dead = true;
        if (called) {
          p.end = 'boom';
          endMeteor(this, p);
        } else if (p.kind === 'meteor') this.rockBoom(p, p.x, p.y);
        continue;
      }

      // Vật đặc chặn vật bay, bục mỏng thì xuyên qua. Đá Rubble Lock đang bật lên và thiên thạch vừa gọi có luật riêng
      const wall = !called && !p.harmless && !p.stopAt && this.terrain.solidHit(p.fromX, p.fromY, p.x, p.y);
      if (wall) {
        p.dead = true;
        if (p.kind === 'meteor') this.rockBoom(p, wall.x, wall.y);
        else if (['rubble', 'stone', 'chunk', 'rock'].includes(p.kind)) crumble(this, wall.x, wall.y, p.r);
        else this.burst(wall.x, wall.y, p.r, 0xd8ccb0);
        continue;
      }

      // Hết đường (tan sát Westwood, hay đâm xuống đất): chỉ khi trong khung này không trúng ai
      const finish = () => {
        if (!p.end) return;
        p.dead = true;
        endMeteor(this, p);
      };
      if (this.over || p.harmless) {
        finish();
        continue;
      } // đá Rubble Lock đang bật lên: chưa trúng ai
      const hitR = p.r + (p.echoed ? 14 : 0);
      // (echoed: đạn cột Super Fly dội về bay ngang nòng súng, lọt giữa đầu và thân, nên nới ra cho trúng)
      // Dao: p.x, p.y là chỗ chuôi, lưỡi dao còn thò ra trước
      const v0 = p.kind === 'knife' && !p.falling ? Math.hypot(p.vx, p.vy) : 0;
      const [tx, ty] = v0 ? [p.x + (p.vx / v0) * BLADE, p.y + (p.vy / v0) * BLADE] : [p.x, p.y];
      showReach(this, { seg: [p.fromX, p.fromY, tx, ty, hitR], k: 'hit' });
      // Trúng người gần chỗ vật bay vừa rời nhất
      let touched = null;
      const list = targets(p.owner);
      if (list.length > 1) list.sort((a, b) => Math.hypot(a.x - p.fromX, a.torso.position.y - p.fromY) - Math.hypot(b.x - p.fromX, b.torso.position.y - p.fromY));
      const target = list.find((q) => (touched = q.standTouch(tx, ty, hitR, now, p.fromX, p.fromY)) || q.bodyTouch(tx, ty, hitR, p.fromX, p.fromY));
      if (!target) {
        finish();
        continue;
      }
      // Thiên thạch chỉ tha cho chính người gọi (target luôn là đối thủ của chủ nó), nên hai Westwood vẫn đánh trúng nhau.
      if (stopShot(this, target, p, now)) continue; // Dead Stop của Sale
      p.dead = true;
      const from = { shot: true, map: !!(p.echoed || p.rain) }; // shot: vật bay chứ không phải nắm đấm; map: do map bắn ra, đồng đội của chủ nó cũng mất máu
      if (touched) this.hitStand(target, touched, now);
      const gun = (p.kind === 'shot' || p.kind === 'bullet' || p.kind === 'knife') && !p.falling; // trúng đạn thì tóe máu
      const v = Math.hypot(p.vx, p.vy);
      const force = p.falling || v < 1 ? {} : { aim: { x: p.vx / v, y: p.vy / v }, blood: gun || p.kind === 'meteor' }; // văng theo đường bay; đòn mạnh thì kéo dải máu
      if (target.kw && !p.falling && !standless(target)) {
        // Nội tại của Sale: vật bay trúng người thì bớt đau, và bị ghim ngay tại đó
        const blow = called ? { ...meteorBlow(p, target), blood: true } : { ...force, damage: p.damage, knock: p.knock, special: p.special ?? true, light: p.light, chain: p.chain, basic: p.basic, echoed: p.echoed, sound: p.sound, dir: p.dir || Math.sign(target.x - p.x) || p.owner.face, onHit: p.onHit };
        const res = this.applyHit(p.owner, target, { ...from, ...blow, damage: Math.max(1, Math.round(blow.damage * (1 - SALE.body.cut))) }, now);
        if (target.hp > 0 && !res.iframe && !this.over) {
          p.dead = false;
          if (gun) bulletWound(this, p, target, touched);
          catchOnBody(this, p, target, now);
        } else if (called || isHurled(p)) meteorHit(this, p);
        else if (gun && !res.iframe) bulletWound(this, p, target, touched);
        continue;
      }
      if (called) {
        this.applyHit(p.owner, target, { ...from, ...meteorBlow(p, target), blood: true }, now);
        meteorHit(this, p);
        continue;
      }
      if (isHurled(p)) meteorHit(this, p);
      else if (p.kind === 'rock' || p.kind === 'stone') crumble(this, p.x, p.y, p.r);
      else this.burst(p.x, p.y, p.r, p.kind === 'meteor' ? 0xffa24a : p.owner.char.standColor);
      const dir = p.dir || Math.sign(target.x - p.x) || p.owner.face;
      if (p.kind === 'rubble') {
        crumble(this, p.x, p.y, p.r);
        this.applyHit(p.owner, target, { ...from, damage: p.damage, knock: p.knock, special: true, dir: Math.sign(target.x - p.owner.x) || dir }, now);
        continue;
      }
      if (p.falling) {
        // Rơi trúng (hết động năng): sát thương nhỏ
        const damage = p.kind === 'meteor' ? (p.r >= 20 ? 8 : 5) : 3;
        this.applyHit(p.owner, target, { ...from, damage, knock: 3, special: false, dir: Math.sign(target.x - p.x) || dir, onHit: p.onHit }, now);
        continue;
      }
      const res = this.applyHit(p.owner, target, { ...from, ...force, damage: p.damage, knock: p.knock, special: p.special ?? true, light: p.light, chain: p.chain, basic: p.basic, echoed: p.echoed, sound: p.sound, dir, onHit: p.onHit }, now);
      if (gun && !res.iframe && !res.redirected) bulletWound(this, p, target, touched);
    }
    boomLoose(this, now);
    this.projectiles = this.projectiles.filter((p) => !p.dead);
    this.warnings = this.warnings.filter((w) => now < w.until);
  }

  // Mũi tên chỉ hướng đánh thường: hiện khi đang kéo joystick và đánh thường đã hồi (thả ra là đánh hướng đó)
  drawAim(g = this.fx) {
    if (!this.inputs || this.over || this.rewind) return; // chưa có inputs: đổi cỡ màn hình trước khung đầu tiên của trận
    this.fighters.forEach((f, i) => this.inputs[i] && drawIn(f, g, () => {
      const toss = f.gripTarget && f.gripToss; // Guard Toss đang giữ người: mũi tên chỉ hướng sắp ném
      const { aim, dragging } = toss ? { aim: toss, dragging: true } : { ...this.inputs[i], aim: stickOn(f, this.inputs[i].aim) };
      if (f.halted || !aim || !dragging || f.callAt || f.heldBy || (!toss && f.basicReady(this.now) < 1) || f.wolf) return;
      const x = f.x + aim.x * 85;
      const y = f.torso.position.y - 15 + aim.y * 85;
      g.fillStyle(f.color, 0.9);
      g.fillTriangle(x + aim.x * 18, y + aim.y * 18, x - aim.y * 10, y + aim.x * 10, x + aim.y * 10, y - aim.x * 10);
    }));
  }

  drawProjectiles(now) {
    const g = this.fx;
    g.clear();
    drawBlood(g, this);
    for (const w of this.warnings) {
      const a = 0.3 + 0.3 * Math.sin(now / 60);
      g.fillStyle(w.color, a);
      g.fillEllipse(w.x, Math.min(this.terrain.h(w.x), 900), 110, 18);
    }
    for (const p of this.scraps.length ? [...this.scraps, ...this.projectiles] : this.projectiles) {
      if (this.stop && (p.hung || p.live)) continue; // dao ném hay vật bị đánh bật lúc đang dừng thời gian: drawStop vẽ
      // Vật bị Kraft Work khóa: viền xanh ôm sát và cả vật chuyển màu xanh
      const color = p.pinned ? p.owner.char.standColor : 0;
      if (p.launched && !p.pinned) drawLaunched(g, p);
      if (color) tinted(g, color, () => this.drawProjectile(g, p, now, color));
      else this.drawProjectile(g, p, now, 0);
    }
  }

  drawProjectile(g, p, now, lock) {
    // shape vẽ vật quanh tâm p; bị khóa thì lót thêm bóng trắng phình ra rim px làm viền
    const body = (rim, shape) => {
      if (lock) {
        begin(g, p.x, 1, 1, 0xffffff, rim);
        shape();
      }
      begin(g, p.x, 1);
      shape();
    };
    // Hướng bay của viên đạn (đang bị ghim thì giữ hướng cũ)
    const aim = (k = p.r / 3.2) => {
      const s = Math.hypot(p.vx, p.vy);
      if (s > 0.5) p.ang = Math.atan2(-p.vy, p.vx);
      return px(p, p.ang ?? (p.owner.face > 0 ? 0 : Math.PI), k);
    };
    if (drawFish(g, p) || drawJosukeShot(g, p, now, body, aim) || drawRock(g, p, body)) return;
    if (isCalled(p) && !p.pinned) {
      drawCalled(g, this, p, now);
    } else if (p.kind === 'meteor') {
      drawLoose(g, p); // bị Kraft Work ghim, thả ra, rơi xuống, hay cột Super Fly dội lại: vẫn là vệt sáng đó
    } else if (p.kind === 'shot') {
      g.lineStyle(5, 0xffd84a, 0.5);
      g.lineBetween(p.x, p.y, p.x - p.vx * 2, p.y - p.vy * 2);
      const m = aim();
      body(3, () => ITEMS.ringo.bullet(m));
    } else if (p.kind === 'knife') {
      drawKnifeTrail(g, p);
      aim();
      const m = px(p, p.ang, p.r / 4);
      body(3, () => ITEMS.dio.knife(m));
    } else if (p.kind === 'rubble' || p.kind === 'stone') {
      const seed = p.seed || 0; // chọn mảnh nào, lật hay không, nghiêng bao nhiêu
      const m = px(p, ((seed * 7) % 1) - 0.5 + (p.kind === 'stone' ? p.x * 0.03 : 0), p.r / 16); // hình gốc bán kính 16
      body(4, () => ITEMS.sale.rubble(m, Math.floor(seed) % 8));
    } else {
      // Tap Shot: lúc gõ không có hiệu ứng gì, chỉ xanh như mọi vật bị ghim
      const m = aim();
      body(3, () => ITEMS.sale.bullet(m));
    }
  }

  // ---------- Kết thúc trận ----------
  // f vừa hết máu. Phe mình còn người, hay còn từ hai phe khác trở lên, thì f gục tại chỗ tới hết trận; chỉ còn một phe thì phe đó thắng. by: người vừa đánh gục
  fell(f, by) {
    if (this.over || this.rewind) return;
    const left = new Set(this.fighters.filter((q) => q !== f && q.hp > 0).map((q) => q.side));
    if (left.has(f.side) || left.size > 1) {
      if (f.downAt) return;
      f.downAt = this.now;
      f.drop();
      dropBike(f);
      dropDiscs(this, f); // đang cầm đĩa của ai thì rơi ra, nhặt lại được
      sfx(this, 'ko');
      dying(this, f);
      this.hitstop(HITSTOP_PERFECT);
      return;
    }
    this.loser = f;
    this.endMatch(by && by.hp > 0 && isFoe(by, f) ? by : foes(f).find((q) => q.hp > 0) || foes(f)[0]);
  }

  endMatch(winner) {
    if (this.over || this.rewind) return;
    this.over = true;
    this.loser ||= winner.opponent;
    winner.opponent = this.loser;
    for (const f of this.fighters) if (f.side === winner.side && (f === winner || f.hp > 0)) f.wonAt = this.now; // tạo dáng ăn mừng (src/idlepose.js)
    clearStop(this);
    sfx(this, 'ko');
    dying(this, this.loser);
    // Cú hạ gục: khựng một nhịp rồi quay chậm
    this.hold = 160;
    this.matter.world.engine.timing.timeScale = 0.35;
    this.time.delayedCall(1100, () => (this.matter.world.engine.timing.timeScale = 1));
    this.uiFlash(0xffffff);
    this.time.delayedCall(this.skipping ? 60 : 750, () => this.asLayer('ui', () => this.showResult(winner)));
  }

  showResult(winner) {
    play('win');
    const { width, height } = this.scale;
    const i = this.fighters.indexOf(winner);
    const members = this.fighters.filter((f) => f.side === winner.side); // cả phe thắng, kể cả người đã gục
    const title = this.add
      .text(width / 2, height / 2 - 100, `${this.team ? TEAMS[winner.side] : winner.char.name.toUpperCase()} WINS!`, { fontFamily: FONT, fontSize: '64px', color: '#ffd84a', stroke: '#14081f', strokeThickness: 12 })
      .setOrigin(0.5)
      .setRotation(-0.04)
      .setShadow(6, 6, '#d0347f', 0, true, true)
      .setDepth(20);
    const who = this.add
      .text(width / 2, height / 2 - 45, this.team ? members.map((f) => f.char.name.toUpperCase()).join(' & ') : this.mode === 'cvc' ? 'COM ' + (i + 1) : this.ais[i] ? 'COM' : 'PLAYER ' + (i + 1), { fontFamily: FONT, fontSize: '24px', color: P_CSS[winner.side], stroke: '#14081f', strokeThickness: 5 })
      .setOrigin(0.5)
      .setDepth(20);
    this.pin(title, 0.5, 0);
    this.pin(who, 0.5, 0);
    const button = (y, text, onClick) => {
      const btn = this.add
        .rectangle(width / 2, y, 300, 60, 0x14081f, 0.65)
        .setStrokeStyle(3, 0xffffff, 0.8)
        .setDepth(20)
        .setInteractive({ useHandCursor: true });
      const label = this.add.text(width / 2, y, text, { fontSize: '28px', color: '#ffffff' }).setOrigin(0.5).setDepth(21);
      this.pin(btn, 0.5, 0);
      this.pin(label, 0.5, 0);
      btn.on('pointerdown', () => {
        play('ui_ok');
        onClick();
      });
    };
    const again = () => this.scene.restart({ chars: this.charIds, mode: this.mode, stage: this.stageId, levels: this.comLevels, team: this.team });
    const map = () => this.scene.start('StageScene', { chars: this.charIds, mode: this.mode, team: this.team, levels: this.comLevels });
    const change = () => this.scene.start(pickScene(this.mode), { mode: this.mode });
    const menu = () => this.scene.start('MenuScene');
    button(height / 2 + 20, 'Play again', again);
    button(height / 2 + 90, 'Change stage', map);
    button(height / 2 + 160, 'Change characters', change);
    button(height / 2 + 230, 'Main menu', menu);
    const hint = this.add
      .text(width / 2, height / 2 + 276, '(Enter: play again · T: stage · Esc: characters · M: main menu)', { fontSize: '16px', color: '#ffffff', stroke: '#14081f', strokeThickness: 4 })
      .setOrigin(0.5)
      .setDepth(21);
    this.pin(hint, 0.5, 0);
    // Phím tắt trùng phím người chơi đã đặt thì bỏ, để đang bấm chiêu dở không nhảy sang màn khác
    const used = this.settings.keys.flatMap((m) => Object.values(m));
    const quick = (name, code, fn) => used.includes(code) || this.input.keyboard.once('keydown-' + name, () => (play('ui_ok'), fn()));
    quick('ENTER', 13, again);
    quick('T', 84, map);
    this.input.keyboard.once('keydown-ESC', () => (play('ui_back'), change()));
    quick('M', 77, menu);
  }

  update(_, delta) {
    const real = Math.min(50, delta);
    if (this.hold > 0) {
      this.hold -= real;
    }
    const held = this.hold > 0;
    const dt = held ? 0 : real;
    this.now += dt;
    const now = this.now;
    this.syncWorld();
    this.setGravity();

    const inputs = this.controls.read(now).map((q, i) => flipInput(this.fighters[i], q));
    for (const f of this.fighters) {
      if (f.hp > 0) f.downAt = 0; // vừa được tua về lúc còn sống
      f.opponent = f.foe = pickFoe(f, now); // máy chỉ nghĩ về đối thủ
    }
    this.ais.forEach((ai, i) => {
      const f = this.fighters[i];
      if (f.downAt) return;
      if (ai) inputs[i] = inOwn(f, () => ai.read(f, f.opponent, now, this));
    });
    for (const f of this.fighters) f.opponent = f.prey = pickPrey(f, now);
    this.fighters.forEach((f, i) => f.downAt && ((inputs[i] = null), (f.stunUntil = Infinity))); // đã gục: không điều khiển được nữa
    this.inputs = inputs;
    const active = !this.over;
    if (held) {
      // Đang khựng: chỉ nhớ nút vừa bấm, đổi chiêu thì đổi luôn
      if (active && !this.rewind) this.fighters.forEach((f, i) => inputs[i] && f.switchInput(inputs[i]));
      if (active) this.fighters.forEach((f, i) => inputs[i] && f.bufferInput(inputs[i], now));
    } else {
      if (this.slamFx) {
        for (const { f, side } of this.slamFx) inOwn(f, () => stickTo(f, side, now));
        this.slamFx = null;
      }
      let stopped = false; // thời gian đang bị dừng: map, vật bay, máu và người bị dừng đứng yên
      if (!this.rewind) {
        stopped = stepStop(this, now, dt);
        if (!stopped) this.stage.update(dt);
        else this.stage.still(dt);
        if (!stopped) stepGravity(this, now, dt); // C-MOON: ai rơi về đâu
        this.fighters.forEach((f, i) => {
          const input = active && !this.over ? inputs[i] : null;
          if (f.halted) haltedInput(f, input, now);
          else inOwn(f, () => f.update(input, f.opponent, now));
        });
      }
      if (this.rewind) this.playRewind(now);
      else {
        if (!stopped) {
          stepBlood(this, dt);
          stepCracks(this, dt);
          this.updateProjectiles(now, dt);
          eachFrame(this, (list) => stepJosuke(this, now, dt, list));
          eachFrame(this, (list) => stepGiorno(this, now, dt, list));
          eachFrame(this, (list) => stepDiscs(this, dt, list)); // đĩa, acid, lộn ngược, lơ lửng
          eachFrame(this, (list) => stepPucci(this, now, dt, list)); // đất sắp lật, Stand đang bị lái
        } else {
          driftScraps(this);
          if (!this.freezeShots) stepHung(this);
        }
        this.checkStandHits(now);
        eachFrame(this, (list) => stepSale(this, now, dt, list));
        for (const f of this.fighters) if (!f.halted) stepActing(f, now);
        this.checkFalls();
        noteGround(this);
        if (!stopped) this.record(now);
      }
      this.checkRage();
    }
    this.updateCamera(real);
    stepSounds(this, now);
    timeSkip(this, this.stage.skip);
    this.drawAll(now, real);
  }

  // Máu xuống dưới 25%: hiện chữ MENACING một lần
  checkRage() {
    for (const f of this.fighters) {
      if (f.raging && !f._raged) {
        this.popText(f, 'MENACING!', '#d08aff');
        sfx(this, 'menacing', f.x);
      }
      f._raged = f.raging;
    }
  }

  drawMarks(g) {
    drawCracks(g, this);
  }

  drawTrail(g, f, now) {
    drawRibbons(g, f, now);
  }

  drawAll(now, real = 0) {
    if (this.stop) drawStop(this, now, real);
    else {
      this.stage.draw(now);
      // Stand tầm xa vẽ sau lưng, Stand cận chiến vẽ phía trước người dùng
      this.gfx.clear();
      drawCracks(this.gfx, this);
      const { gfx } = this;
      const each = (fn) => { for (const f of this.fighters) drawIn(f, gfx, () => fn(f)); }; // người đứng ngang thì vẽ trong khung của họ
      each((f) => f.drawAura(gfx, now)); // aura vẽ dưới cùng, chỉ lộ viền quanh người
      each((f) => drawJosukeBack(gfx, f, now)); // tường, xe máy
      each((f) => drawGiornoBack(gfx, f, now)); // rễ
      each((f) => drawPucciBack(gfx, f, now)); // đất sắp lật, vũng ảo ảnh
      each((f) => f.drawIdleStand(gfx, now, false));
      each((f) => !f.standInFront && f.drawStand(gfx, now));
      each((f) => f.draw(gfx, now));
      each((f) => f.drawIdleStand(gfx, now, true));
      each((f) => drawJosukeFront(gfx, f));
      each((f) => drawGiornoFront(gfx, f, now)); // ếch, linh hồn
      each((f) => drawVictim(gfx, f, now)); // đĩa lòi khỏi đầu, acid
      each((f) => drawPucciFront(gfx, f, now)); // đĩa đang cầm, Green Baby
      each((f) => drawRibbons(gfx, f, now));
      each((f) => f.standInFront && f.drawStand(gfx, now));
      this.drawProjectiles(now);
      this.drawMenace(this.fx, now);
      this.drawAim();
    }
    this.uiFx.clear();
    if (this.rewind) this.drawRewind(now);

    this.drawHealth(now);
    this.placeTags();
    for (const p of this.panels) {
      const { f } = p;
      for (const t of [p.tag, p.name, p.stand]) t?.setAlpha(f.hp > 0 || this.over ? 1 : 0.45); // đã gục
      if (p.small) continue;
      if (p.stand.text !== f.char.stand) p.stand.setText(f.char.stand).setColor('#' + f.char.standColor.toString(16).padStart(6, '0')); // Whitesnake thành C-MOON
      const str = f.wolf ? 'WOLF\nMove and bite!' : ''; // map Bohemian Rhapsody
      if (p.wolf.text !== str) p.wolf.setText(str);
    }
    this.fighters.slice(0, 2).forEach((f, i) => {
      this.controls.showCycle(i, f.char.specials.length > 1 && !f.wolf);
      this.controls.drawState(i, this.rewind ? 1 : f.specialReady(now), this.rewind ? 1 : f.basicReady(now));
    });
    this.fpsText.setText(`${Math.round(this.game.loop.actualFps)} fps`);
  }

  // Dấu hiệu MENACING: các vạch tím bốc lên quanh người sắp hết máu
  drawMenace(g, now, list = this.fighters) {
    for (const f of list) {
      if (!f.raging) continue;
      const h = f.head.position;
      for (let i = 0; i < 4; i++) {
        const t = (now / 1300 + i / 4) % 1;
        const x = h.x + (i % 2 ? 1 : -1) * (36 + i * 7) + Math.sin(now / 90 + i) * 2;
        const y = h.y + 20 - t * 70;
        const s = 8 + i;
        // Hình chữ ゴ đơn giản: hai vạch và hai chấm
        for (const [w, c] of [[7, INK], [3.5, 0xc07aff]]) {
          g.lineStyle(w, c, Math.sin(t * Math.PI));
          g.lineBetween(x - s, y - s, x + s * 0.6, y - s);
          g.lineBetween(x + s * 0.6, y - s, x + s * 0.6, y + s);
          g.lineBetween(x - s, y + s, x + s * 0.9, y + s);
          g.lineBetween(x + s, y - s * 1.7, x + s * 1.2, y - s * 1.2);
          g.lineBetween(x + s * 1.5, y - s * 1.9, x + s * 1.7, y - s * 1.4);
        }
      }
    }
  }

  drawHealth(now) {
    const { uiL, uiR } = this;
    const g = this.ui;
    g.clear();
    // Thanh máu khung nghiêng: viền mực, nền tím, vệt hồng chạy chậm phía sau, máu vàng (dưới 30% thì đỏ cam nhấp nháy).
    // Máu cạn dần từ giữa màn hình ra mép, mép ngoài là gốc.
    const bar = (hp, p) => {
      const X = (lx) => (p.side ? uiR - p.x - lx : uiL + p.x + lx); // lx: khoảng cách từ mép ngoài vào trong
      const quad = (a, b, ya, yb, color, alpha = 1) => {
        if (b <= a) return;
        const k = (yb - ya) * SLANT; // giữ đúng độ nghiêng cho dải mỏng
        g.fillStyle(color, alpha);
        g.fillPoints(
          [{ x: X(a), y: yb }, { x: X(b), y: yb }, { x: X(b + k), y: ya }, { x: X(a + k), y: ya }],
          true,
        );
      };
      const y0 = p.y;
      const y1 = p.y + p.h;
      const m = p.small ? 3 : 4; // viền mực
      const e = p.small ? 1 : 2; // máu cách khung
      // Bóng hồng lệch xuống, rồi khung mực
      quad(1, p.w + m + 1, y0 + 1, y1 + m + 3, PINK);
      quad(-m, p.w + m, y0 - m, y1 + m, INK);
      quad(0, p.w, y0, y1, 0x2a1640);
      const inner = p.w - e * 2;
      const fill = (v, ya, yb, color, alpha) => quad(e, e + (inner * v) / 100, ya, yb, color, alpha);
      // Vệt hồng: đuổi theo máu thật chậm lại; tua thời gian làm máu tăng thì vệt nhảy theo luôn
      const t = (p.trail = hp >= p.trail ? hp : p.trail - Math.max((p.trail - hp) * 0.04, 0.15));
      fill(t, y0 + e, y1 - e, 0xff6fb0, 0.9);
      const low = hp < 30;
      const col = low ? (Math.floor(now / 160) % 2 ? 0xff4a2a : 0xff8a3a) : GOLD;
      fill(hp, y0 + e, y1 - e, col);
      fill(hp, y0 + e, y0 + p.h * 0.3, 0xffffff, 0.45); // vệt sáng trên
      fill(hp, y1 - p.h * 0.27, y1 - e, low ? 0xb02a10 : 0xd89a1a, 0.9); // bóng dưới
      // Vạch chia mỗi 25% máu
      for (let q = 1; q < 4; q++) quad(e + (inner * q) / 4 - 1, e + (inner * q) / 4 + 1, y0 + e, y1 - e, INK, 0.5);
      // Dấu tam giác màu phe ở mép ngoài (giống dấu trên đầu nhân vật)
      const w = p.small ? 7 : 10;
      g.fillStyle(INK, 1);
      g.fillTriangle(X(-w), y0 - 3, X(w), y0 - 3, X(0), y0 + w * 1.3);
      g.fillStyle(p.f.color, 1);
      g.fillTriangle(X(-w * 0.64), y0 - 1, X(w * 0.64), y0 - 1, X(0), y0 + w * 0.86);
    };
    // Thanh máu tính theo phần trăm máu tối đa (máu tối đa đổi theo Settings)
    for (const p of this.panels) bar((p.f.hp / p.f.maxHp) * 100, p);

    this.drawSlots(g, now);
  }

  // Ô chiêu dưới tên: 1 2 3 ... (viền trắng là chiêu đang chọn). Đang hồi thì ô tối, phần sáng dâng từ dưới lên theo tiến độ. Ô có hai chiêu hồi riêng thì cắt chéo (người dùng chọn 2026-12-29).
  drawSlots(g, now) {
    const { size: S, gap: GAP } = SLOT;
    for (const p of this.panels) {
      if (p.small) continue;
      const { f, side, nums: texts } = p;
      const Y = p.y + SLOT.y;
      const n = f.char.specials.length;
      texts.forEach((t, k) => t.setVisible(k < n && !f.wolf));
      if (!n || f.wolf) continue;
      const total = n * S + (n - 1) * GAP;
      const x0 = side ? this.uiR - p.x - 8 - total : this.uiL + p.x + 8;
      if (f.char.gun) drawCylinder(g, f, side ? x0 - 30 : x0 + total + 30, Y + S / 2 + 3, now, 0.75); // ổ đạn 6 lỗ
      for (let k = 0; k < n; k++) {
        const x = x0 + k * (S + GAP);
        const two = f.specialPair(now, k);
        if (two && this.rewind) two.fill(1);
        const r = this.rewind ? 1 : two ? two[0] : f.specialReady(now, k);
        const sel = k === f.slot;
        g.fillStyle(INK, 0.85);
        g.fillRect(x - 3, Y - 3, S + 6, S + 6);
        g.fillStyle(0x3a2a5a, 1);
        g.fillRect(x, Y, S, S);
        g.fillStyle(r >= 1 ? GOLD : 0x7f95b8, r >= 1 ? 1 : 0.85);
        if (two) {
          // Hai chiêu hồi riêng: cắt chéo, nửa trên trái là chiêu bấm, nửa dưới phải là chiêu giữ, nửa nào cũng dâng từ dưới lên
          const a = S * (1 - r);
          g.fillTriangle(x, Y + S, x, Y + a, x + S - a, Y + a);
          const h = two[1];
          const b = S * (1 - h);
          g.fillStyle(h >= 1 ? TEAL : 0x5f8f96, h >= 1 ? 1 : 0.85);
          g.fillTriangle(x, Y + S, x + S, Y + S, x + S, Y + b);
          g.fillTriangle(x, Y + S, x + S, Y + b, x + S - b, Y + b);
          g.lineStyle(2, INK, 1);
          g.lineBetween(x + S, Y, x, Y + S);
        } else g.fillRect(x, Y + S * (1 - r), S, S * r);
        if (sel) {
          g.lineStyle(3, 0xffffff, 1);
          g.strokeRect(x - 3, Y - 3, S + 6, S + 6);
        }
        const t = texts[k];
        t.setPosition(x + S / 2, Y + S / 2 + 1);
        // Ô cắt chéo: số nằm đè lên cả hai nửa, có viền ngược màu để nửa nào tối hay sáng cũng đọc được
        const lit = two ? Math.max(...two) >= 1 : r >= 1;
        t.setColor(lit ? '#14081f' : '#e8dcff');
        if (two && t.edge !== lit) t.setStroke(lit ? '#fff3c4' : '#14081f', 3);
        if (two) t.edge = lit;
        t.setAlpha(sel || lit ? 1 : 0.7);
      }
    }
  }

  popText(target, msg, color) {
    // Nhiều phát trúng cùng lúc thì chỉ hiện một chữ
    const now = this.now;
    if (target._pop === msg && now < target._popUntil) return;
    target._pop = msg;
    target._popUntil = now + 250;
    const p = target.head.position;
    const t = this.add.text(p.x, p.y - 40, msg, { fontFamily: FONT, fontSize: '27px', color, stroke: '#14081f', strokeThickness: 6 }).setOrigin(0.5).setDepth(15).setScale(0.9 / this.cameras.main.zoom);
    this.tweens.add({ targets: t, y: t.y - 40, alpha: 0, duration: 600, onComplete: () => t.destroy() });
  }
}
