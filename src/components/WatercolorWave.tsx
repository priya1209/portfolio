"use client";

import { useEffect, useRef } from "react";

import { mulberry32, PAINT, runPaint } from "@/lib/watercolor";

// A voice waveform painted in watercolour, talking to itself. Thirty-seven
// soft strokes in sage, dusty pink and butter yellow, tall in the middle and
// trailing off to dots at the ends; their heights speak in syllables and
// words, pause for breath between phrases, and the loud part of the wave
// drifts as it goes. The paint is alive even when the voice is quiet: the
// wet edges shimmer and the pigment shifts. The paint itself lives in
// watercolor.ts, shared with the thinking cloud.

const N = 37;
const PACKED = Math.ceil(N / 4); // strokes travel to the shader four to a vec4

// Uniforms are packed into vec4s and the loop unpacks them four calls at a
// time: a uniform per stroke would be 37 slots each for height and colour,
// and a phone's fragment shader is only promised sixteen.
const FRAG = `
precision highp float;

uniform vec2  uRes;
uniform float uTime;
uniform vec4  uH[${PACKED}];   // stroke heights, in canvas heights
uniform vec4  uC[${PACKED}];   // stroke pigments

const float N = ${N}.0;

${PAINT}

// One stroke's pigment at this pixel: a tall dab.
vec3 stroke(float i, float h, float c, vec2 uv, float aspect,
            float n1, float n2, float grain) {
  if (i > N - 1.0) return vec3(0.0);

  float s = i / (N - 1.0);
  float k = hash(vec2(i, 3.7));
  // Even spacing, nudged: neighbours drift into each other and overlap the
  // way strokes laid down by hand do.
  float spacing = 0.84 * aspect / (N - 1.0);
  float x0 = aspect * (0.08 + 0.84 * s) + (k - 0.5) * spacing * 0.5;
  // Wider in the middle, where the strokes are tall — wide enough that
  // neighbours run into each other, as wet strokes do.
  float e = exp(-pow((s - 0.5) / 0.28, 2.0));
  float w = 0.014 + 0.017 * e;

  vec2 d = vec2((uv.x - x0) / w, (uv.y - 0.5) / max(h, 0.012));
  return absorb(c) * dab(d, k, n1, n2, grain);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes.y;
  float aspect = uRes.x / uRes.y;
  float t = uTime;

  // Two noise fields shared by every stroke, drifting slowly so the wet
  // edges keep moving even when the heights hold still.
  float n1 = fbm(uv * 9.0 + vec2(t * 0.05, -t * 0.03));
  float n2 = fbm(uv * 21.0 + vec2(-t * 0.04, t * 0.05) + 7.1);
  float grain = noise(gl_FragCoord.xy * 0.45);

  vec3 A = vec3(0.0);
  for (int q = 0; q < ${PACKED}; q++) {
    vec4 h = uH[q];
    vec4 c = uC[q];
    float b = float(q) * 4.0;
    A += stroke(b + 0.0, h.x, c.x, uv, aspect, n1, n2, grain);
    A += stroke(b + 1.0, h.y, c.y, uv, aspect, n1, n2, grain);
    A += stroke(b + 2.0, h.z, c.z, uv, aspect, n1, n2, grain);
    A += stroke(b + 3.0, h.w, c.w, uv, aspect, n1, n2, grain);
  }

  gl_FragColor = paper(A);
}
`;

// The palette, laid out once: mostly sage, a good deal of pink, a little
// yellow — and the yellow kept out of the tall middle, where in the painting
// the strokes that carry the shape are green and pink.
function palette() {
  const rand = mulberry32(11);
  const colors = new Float32Array(PACKED * 4);
  for (let i = 0; i < N; i++) {
    const s = i / (N - 1);
    const middle = Math.abs(s - 0.5) < 0.18;
    const r = rand();
    colors[i] = r < 0.46 ? 0 : r < (middle ? 1 : 0.76) ? 1 : 2;
  }
  return colors;
}

// Each stroke's own share of the loudness, fixed, so the wave keeps a
// recognisable silhouette while it talks instead of every stroke rising and
// falling in lockstep.
const WEIGHT = (() => {
  const rand = mulberry32(5);
  return Array.from({ length: N }, () => 0.55 + 0.45 * rand());
})();

const TAU = Math.PI * 2;

// Speech without a voice. A phrase envelope that pauses for breath, words
// within it, syllables within those, all at rates with no common period, so
// it never audibly loops. The loud part of the wave drifts while it talks.
function targetHeight(i: number, t: number) {
  const s = i / (N - 1);
  // Two peaks with a dip between them, as in the painting, each drifting on
  // its own, so the silhouette reshapes itself as it talks.
  const a = 0.4 + 0.05 * Math.sin(t * 0.37);
  const b = 0.62 + 0.05 * Math.sin(t * 0.29 + 1.3);
  const envelope =
    0.1 +
    0.9 *
      Math.max(
        Math.exp(-(((s - a) / 0.11) ** 2)),
        0.85 * Math.exp(-(((s - b) / 0.09) ** 2)),
        0.5 * Math.exp(-(((s - 0.5) / 0.24) ** 2)),
      );

  const phrase = smooth(-0.35, 0.45, Math.sin(t * 0.83 + 0.6));
  const word = 0.5 + 0.5 * Math.sin(t * 2.3 + i * 0.37);
  const syllable =
    0.5 + 0.5 * Math.sin(t * 6.1 + i * 0.71 + 2 * Math.sin(t * 1.3 + i * 0.2));
  const breath = 0.22 + 0.04 * Math.sin(t * TAU * 0.25);

  const level = breath + (1 - breath) * phrase * (0.3 + 0.7 * word * syllable);
  return 0.012 + 0.4 * envelope * WEIGHT[i] * level;
}

function smooth(a: number, b: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

export function WatercolorWave({
  className = "block aspect-[26/15] w-[520px] max-w-full",
}: {
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    return runPaint(canvas, FRAG, (gl, u) => {
      const uH = u("uH");
      gl.uniform4fv(u("uC"), palette());

      // The heights the strokes actually have, easing toward what the voice
      // wants: up quickly, down a little slower, the way a meter on a voice
      // jumps to a syllable and falls away from it.
      const heights = new Float32Array(PACKED * 4);
      for (let i = 0; i < N; i++) heights[i] = targetHeight(i, 0);

      return {
        step: (dt, time) => {
          for (let i = 0; i < N; i++) {
            const target = targetHeight(i, time);
            const rate = target > heights[i] ? 12 : 7;
            heights[i] += (target - heights[i]) * (1 - Math.exp(-dt * rate));
          }
        },
        upload: (gl) => gl.uniform4fv(uH, heights),
      };
    });
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-label="A watercolour sound wave, talking to itself"
      role="img"
      className={className}
    />
  );
}
