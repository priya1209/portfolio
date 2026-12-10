// The watercolour both painted pieces are made of: the pigments, the way a
// single dab of paint dries on paper, the transparent paper itself, and the
// canvas loop that keeps the paint wet. A piece supplies only its own scene —
// where the dabs are and how they move — so the wave and the thinking cloud
// are unmistakably the same paint.
//
// Paint mixes the way paint does: subtractively. Every dab adds to an
// absorbance per colour channel, and the pixel is the light that gets through
// all of them, so pink over green muddies to plum instead of stacking as two
// opaque shapes.

export const PAINT = `
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 3; i++) { v += a * noise(p); p = p * 2.03 + 17.0; a *= 0.5; }
  return v;
}

// The colour each pigment leaves on white paper at full strength:
// 0 sage, 1 dusty pink, 2 butter yellow, 3 sky blue.
vec3 pigment(float i) {
  return i < 0.5 ? vec3(0.36, 0.58, 0.30)
       : i < 1.5 ? vec3(0.88, 0.58, 0.67)
       : i < 2.5 ? vec3(0.94, 0.88, 0.50)
       :           vec3(0.47, 0.72, 0.84);
}

// Absorbance — -ln of what the pigment lets through. A fractional colour is
// a blend between neighbours (1.3 is mostly pink with some yellow), so a dab
// can drift from one pigment to the next.
vec3 absorb(float c) {
  float a = floor(c);
  float b = mod(a + 1.0, 4.0);
  return mix(-log(pigment(a)), -log(pigment(b)), fract(c));
}

// How much pigment one dab leaves at this pixel. d is the pixel's offset from
// the dab's centre in units of its radius; k is the dab's own random number;
// n1, n2 and grain are the noise fields every dab shares; rough is how far the
// edge wanders — a tall stroke can take a lot, a small round dab looks
// faceted with the same amount.
float dabRough(vec2 d, float k, float n1, float n2, float grain, float rough) {
  float r = length(d);
  if (r > 2.2) return 0.0;

  // A ragged edge, not a clean shape: the radius is pushed about by the noise
  // fields, each dab mixing them in its own proportion so no two edges wander
  // alike.
  r += (mix(n1, n2, k) - 0.5) * rough;

  // A soft edge rather than a drawn one: the wash fades over the last third.
  float inside = 1.0 - smoothstep(0.66, 1.02, r);
  // Watercolour dries a little darker at its rim, where the pigment is
  // carried and left behind. A hint of it, not an outline.
  float rim = smoothstep(0.45, 0.92, r) * (1.0 - smoothstep(0.92, 1.02, r));
  float body = 0.62 + 0.38 * rim;
  // An uneven wash inside, and the fine granulation of pigment settling into
  // the paper's tooth.
  float wash = 0.7 + 0.6 * n2;
  float dens = inside * body * wash * (0.72 + 0.56 * grain);
  // Feathering: a faint bloom of pigment that wicked past the edge into the
  // damp paper.
  dens += (1.0 - smoothstep(0.95, 1.45, r)) * 0.12 * n1;
  return dens * mix(0.55, 1.05, k);
}

float dab(vec2 d, float k, float n1, float n2, float grain) {
  return dabRough(d, k, n1, n2, grain, 0.62);
}

// The light that survives every layer of pigment, written as paint over a
// transparent canvas rather than as white paper. Alpha is how much light the
// darkest channel lost; the colour, premultiplied, is what is left. Over white
// it comes out exactly exp(-A), and no paper is drawn, so the piece sits on
// any light ground — including inside a scaled preview, where a canvas that
// relied on a multiply blend would show its white.
vec4 paper(vec3 A) {
  vec3 T = exp(-A);
  float a = 1.0 - min(T.r, min(T.g, T.b));
  return vec4(T - (1.0 - a), a);
}
`;

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

export function mulberry32(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

type Uniform = (name: string) => WebGLUniformLocation | null;

export type Scene = {
  // Advances the scene's own state by dt seconds; time is the total so far.
  step?: (dt: number, time: number) => void;
  // Uploads the scene's uniforms before each draw.
  upload: (gl: WebGLRenderingContext, time: number) => void;
};

// Runs a fragment shader on a canvas: one triangle over the viewport, `uRes`
// and `uTime` provided, the scene's uniforms uploaded each frame. Only runs
// while on screen and the tab is visible; with reduced motion it paints one
// still frame. Returns the cleanup, or undefined without WebGL.
export function runPaint(
  canvas: HTMLCanvasElement,
  frag: string,
  makeScene: (gl: WebGLRenderingContext, u: Uniform) => Scene,
) {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
  });
  if (!gl) return;

  const compile = (type: number, src: string) => {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS))
      console.error(gl.getShaderInfoLog(sh));
    return sh;
  };
  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, frag);
  const program = gl.createProgram()!;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.bindAttribLocation(program, 0, "aPos");
  gl.linkProgram(program);
  const buffer = gl.createBuffer();

  const destroy = () => {
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
  };
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(program));
    destroy();
    return;
  }

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const u: Uniform = (name) => gl.getUniformLocation(program, name);
  const uRes = u("uRes");
  const uTime = u("uTime");
  const scene = makeScene(gl, u);

  let time = 0;
  let last = 0;
  let raf = 0;
  let visible = false;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
  };

  const draw = () => {
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, time);
    scene.upload(gl, time);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
    last = now;
    time += dt;
    scene.step?.(dt, time);
    draw();
  };

  const run = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    if (!visible) return;
    if (motion.matches || document.hidden) {
      draw();
      return;
    }
    last = 0;
    raf = requestAnimationFrame(frame);
  };

  const sizer = new ResizeObserver(() => {
    resize();
    draw();
  });
  sizer.observe(canvas);
  const seen = new IntersectionObserver(([r]) => {
    visible = r.isIntersecting;
    run();
  });
  seen.observe(canvas);
  document.addEventListener("visibilitychange", run);
  motion.addEventListener("change", run);

  resize();
  draw();

  return () => {
    cancelAnimationFrame(raf);
    sizer.disconnect();
    seen.disconnect();
    document.removeEventListener("visibilitychange", run);
    motion.removeEventListener("change", run);
    destroy();
  };
}
