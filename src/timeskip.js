import Phaser from 'phaser';

// Hiệu ứng xoá thời gian của King Crimson như trong anime: chính hình trên màn hình bị hỏng, xé thành từng dải lệch ngang,
// lệch màu đỏ xanh, quét xoẹt qua rồi nhảy cóc sang cảnh sau. Chỉ gắn vào máy quay trong lúc xoẹt, bình thường không tốn gì.
const NAME = 'TimeSkip';
const FRAG = `
precision mediump float;
uniform sampler2D uMainSampler;
uniform float uK;     // mạnh yếu 0..1
uniform float uStep;  // số nhịp giật, mỗi nhịp một kiểu xé khác
uniform float uFront; // vệt xoẹt đang ở đâu theo bề ngang
varying vec2 outTexCoord;
float h(float n) { return fract(sin(n * 12.9898 + 4.137) * 4375.8545); }
void main() {
  vec2 uv = outTexCoord;
  float wide = floor(uv.y * 13.0 + h(uStep) * 5.0);
  float thin = floor(uv.y * 64.0);
  float r = h(wide + uStep * 7.3);
  float d = (uv.x - uFront - (r - 0.5) * 0.35) / 0.26;
  float w = exp(-d * d);              // càng gần vệt xoẹt càng nát
  float amp = uK * (0.1 + w);
  float shift = step(0.25, r) * (r - 0.6) * 0.6 * amp;
  float q = h(thin + uStep * 3.1);
  shift += step(0.8, q) * (q - 0.9) * 0.9 * amp; // vài sợi mảnh văng xa hơn
  uv.x = fract(uv.x + shift);
  vec2 cell = floor(outTexCoord * vec2(18.0, 11.0));
  float c = h(cell.x * 3.7 + cell.y * 11.9 + uStep * 1.7);
  if (c > 1.0 - 0.07 * amp) uv = fract(uv + vec2(c * 5.0 - 4.7, 0.12)); // khối hình rơi nhầm chỗ
  float split = 0.002 * uK + 0.009 * amp;
  vec4 a = texture2D(uMainSampler, vec2(fract(uv.x + split), uv.y));
  vec4 b = texture2D(uMainSampler, uv);
  vec4 e = texture2D(uMainSampler, vec2(fract(uv.x - split), uv.y));
  gl_FragColor = vec4(vec3(a.r, b.g, e.b) * (1.0 + 0.35 * w * uK), max(a.a, max(b.a, e.a)));
}`;

const Base = Phaser.Renderer.WebGL && Phaser.Renderer.WebGL.Pipelines.PostFXPipeline;
class TimeSkip extends (Base || Object) {
  constructor(game) {
    super({ game, name: NAME, fragShader: FRAG });
  }

  onPreRender() {
    const { k, step, front } = this.game.timeSkip || { k: 0, step: 0, front: 0 };
    this.set1f('uK', k);
    this.set1f('uStep', step);
    this.set1f('uFront', front);
  }
}

// fx: { k, step, front } hoặc null. Gọi mỗi khung hình; mọi máy quay của cảnh cùng bị xé một kiểu nên hình vẫn khớp nhau
export function timeSkip(scene, fx) {
  const { pipelines } = scene.sys.renderer;
  if (!Base || !pipelines) return; // máy không có WebGL: bỏ qua
  scene.game.timeSkip = fx;
  if (!!fx === !!scene.skipOn) return;
  scene.skipOn = !!fx;
  if (fx && !pipelines.postPipelineClasses.has(NAME)) pipelines.addPostPipeline(NAME, TimeSkip);
  for (const c of scene.cameras.cameras) {
    if (fx) c.setPostPipeline(NAME);
    else c.removePostPipeline(NAME);
  }
}
