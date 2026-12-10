"use client";

import { useEffect, useRef } from "react";

import { PAINT, runPaint } from "@/lib/watercolor";

// Faint watercolour washes at the edges of the page — the same paint as the
// hero waveform, laid on as big wet blooms. Each one slowly breathes (the
// wash bleeding outward and drawing back), its edge creeps as the paper
// noise drifts, its pigment shifts toward a neighbouring colour, and the
// side washes slide a little as you scroll.
//
// The canvas is fixed behind the page and rendered at half resolution, then
// scaled up: the washes are soft, so nobody can see the difference, and it
// costs a quarter of the pixels.

const FRAG = `
precision highp float;

uniform vec2  uRes;
uniform float uTime;
uniform float uScroll;   // how far the page has scrolled, in viewport heights

${PAINT}

// One bloom: a large wet dab centred at c, radius r, in pigment pig.
vec3 wash(vec2 uv, vec2 c, float r, float pig, float k, float t,
          float n1, float n2, float grain) {
  // The wash bleeds outward and draws back, very slowly.
  float rr = r * (1.0 + 0.07 * sin(t * 0.19 + k * 6.283));
  // And wanders a little on the paper.
  vec2 drift = vec2(sin(t * 0.047 + k * 10.0), cos(t * 0.041 + k * 7.0)) * 0.035;
  vec2 d = (uv - c - drift) / rr;
  // The pigment drifts toward its neighbour and back.
  float p = mod(pig + 0.3 + 0.3 * sin(t * 0.033 + k * 5.0) + 4.0, 4.0);
  return absorb(p) * dabRough(d, k, n1, n2, grain, 0.5);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes.y;
  float aspect = uRes.x / uRes.y;
  float t = uTime;
  float s = uScroll;

  // Large, slow noise for the wandering wet edge; fine noise for grain.
  float n1 = fbm(uv * 3.0 + vec2(t * 0.012, -t * 0.009));
  float n2 = fbm(uv * 7.0 + vec2(-t * 0.010, t * 0.013) + 7.1);
  float grain = noise(gl_FragCoord.xy * 0.9);

  float R = 0.29;
  vec3 A = vec3(0.0);
  // Corners: each bloom is two overlapping washes, so the colours mix
  // subtractively where they meet, the way wet paint does.
  A += wash(uv, vec2(-0.06, 1.04), R * 1.10, 3.0, 0.11, t, n1, n2, grain); // top-left: sky
  A += wash(uv, vec2( 0.10, 0.96), R * 0.70, 0.0, 0.57, t, n1, n2, grain); //           sage
  A += wash(uv, vec2(aspect + 0.04, 1.06), R * 1.00, 1.0, 0.33, t, n1, n2, grain); // top-right: pink
  A += wash(uv, vec2(aspect - 0.12, 1.00), R * 0.60, 2.0, 0.81, t, n1, n2, grain); //            butter
  A += wash(uv, vec2(-0.04, -0.06), R * 0.95, 2.0, 0.45, t, n1, n2, grain); // bottom-left: butter
  A += wash(uv, vec2(aspect + 0.06, -0.04), R * 1.15, 0.0, 0.69, t, n1, n2, grain); // bottom-right: sage
  A += wash(uv, vec2(aspect - 0.10, 0.04), R * 0.55, 3.0, 0.23, t, n1, n2, grain); //               sky

  // Side washes that slide gently as you scroll.
  A += wash(uv, vec2(-0.10, 0.52 + 0.12 * sin(s * 0.9 + 0.4)), R * 0.80, 1.0, 0.92, t, n1, n2, grain);
  A += wash(uv, vec2(aspect + 0.10, 0.48 + 0.12 * sin(s * 0.9 + 2.2)), R * 0.75, 3.0, 0.05, t, n1, n2, grain);

  // Faint: atmosphere, not a picture. Fainter still on narrow screens,
  // where the washes sit closer to the text.
  A *= aspect < 1.0 ? 0.2 : 0.3;

  gl_FragColor = paper(A);
}
`;

export default function EdgeWashes() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    return runPaint(canvas, FRAG, (gl, u) => {
      const uScroll = u("uScroll");
      let scroll = 0;
      return {
        // Eases toward the real scroll position so the washes glide.
        step: (dt) => {
          const target = window.scrollY / Math.max(1, window.innerHeight);
          scroll += (target - scroll) * (1 - Math.exp(-dt * 3));
        },
        upload: (g) => g.uniform1f(uScroll, scroll),
      };
    });
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <canvas ref={canvasRef} className="absolute left-0 top-0 h-[50vh] w-[50vw] origin-top-left scale-[2]" />
    </div>
  );
}
