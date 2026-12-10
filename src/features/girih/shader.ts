/**
 * Fragment program for the live girih field.
 *
 * Layers (back to front): faint blueprint grid → corner interlace stars →
 * main octagram lattice → lapis glaze inside stars near the "lamp" (cursor).
 * Every star is self-contained in its cell (axial tips sit on the edge
 * midpoints), so the inner radius can vary per cell without seams.
 */

export const GIRIH_VERTEX = /* glsl */ `#version 300 es
void main() {
  // Fullscreen triangle, no buffers needed.
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}
`;

export const GIRIH_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;

uniform vec2 uRes;
uniform float uTime;
uniform vec2 uLamp;
uniform float uLampOn;
uniform float uInner;
uniform float uCell;
uniform float uLineW;
uniform float uReveal;
uniform vec2 uOrigin;
uniform float uFadeAxis;
uniform float uExit;
uniform vec3 uInk;
uniform vec3 uLine;
uniform vec3 uLapis;

out vec4 outColor;

const float PI = 3.14159265359;
const float OUTER = 0.5;

float sdSegment(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}

// x: distance to the octagram outline, y: 1 inside / 0 outside.
vec2 octagram(vec2 q, float outer, float inner) {
  float a = mod(atan(q.y, q.x), PI * 0.25);
  if (a > PI * 0.125) a = PI * 0.25 - a;
  vec2 p = length(q) * vec2(cos(a), sin(a));
  vec2 A = vec2(outer, 0.0);
  vec2 B = inner * vec2(cos(PI * 0.125), sin(PI * 0.125));
  vec2 e = B - A;
  float side = e.x * (p.y - A.y) - e.y * (p.x - A.x);
  float originSide = e.x * (-A.y) - e.y * (-A.x);
  float inside = step(0.0, side * originSide);
  return vec2(sdSegment(p, A, B), inside);
}

float stroke(float d, float w, float px) {
  return 1.0 - smoothstep(w * 0.5, w * 0.5 + px, d);
}

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 p = (frag - uRes * 0.5) / uCell;
  float px = 1.0 / uCell;
  float w = uLineW * px;

  // Lamp light (cursor or autonomous path).
  float lampDist = length(frag - uLamp);
  float lampR = uCell * 2.4;
  float light = exp(-(lampDist * lampDist) / (2.0 * lampR * lampR)) * uLampOn;

  // Main lattice: per-cell inner radius ripples outward from the lamp.
  vec2 id = floor(p + 0.5);
  vec2 q = p - id;
  vec2 cellCentre = id * uCell + uRes * 0.5;
  float cellLampDist = length(cellCentre - uLamp) / uCell;
  float cellLight = exp(-(cellLampDist * cellLampDist) / 9.0) * uLampOn;
  float ripple = sin(cellLampDist * 1.1 - uTime * 1.4);
  float inner = clamp(uInner + ripple * 0.055 * cellLight, 0.19, 0.46);
  vec2 star = octagram(q, OUTER, inner);

  // Interlace stars sit on the cell corners.
  vec2 p2 = p - 0.5;
  vec2 q2 = p2 - floor(p2 + 0.5);
  vec2 star2 = octagram(q2, OUTER * 0.58, uInner * 0.58);

  // Blueprint grid on cell edges.
  vec2 gq = abs(q);
  float gridD = 0.5 - max(gq.x, gq.y);

  // Reveal wavefront from the origin.
  float diag = length(uRes);
  float wave = length(frag - uOrigin) / diag;
  float front = uReveal * 1.35 - 0.1;
  float visible = smoothstep(front, front - 0.14, wave);
  float edge = exp(-pow((wave - front) * 16.0, 2.0)) * step(0.001, uReveal) * (1.0 - step(1.0, uReveal));

  // Readability mask toward the copy (left on wide, bottom on tall).
  vec2 uv = frag / uRes;
  float maskX = mix(0.07, 1.0, smoothstep(0.18, 0.7, uv.x));
  float maskY = mix(0.07, 1.0, smoothstep(0.3, 0.85, uv.y));
  float mask = mix(maskX, maskY, uFadeAxis);
  float vignette = smoothstep(1.25, 0.35, length((uv - 0.5) * vec2(1.2, 1.0)));

  float mainLine = stroke(star.x, w, px);
  float interLine = stroke(star2.x, w * 0.8, px);
  float gridLine = stroke(gridD, w * 0.7, px);

  float baseAlpha = mainLine * 0.14 + interLine * 0.06 + gridLine * 0.03;
  float litAlpha = mainLine * 0.95 + interLine * 0.38;

  vec3 col = uInk;
  float presence = visible * mask * vignette * (1.0 - uExit * 0.65);

  // Glaze: lapis fill inside lit stars, with a soft radial sheen.
  float sheen = 1.0 - smoothstep(0.0, 0.5, length(q));
  col += uLapis * star.y * light * (0.10 + 0.12 * sheen) * visible;

  vec3 lineCol = mix(uLine, uLapis * 1.35, clamp(light * 1.4, 0.0, 1.0));
  float alpha = mix(baseAlpha, litAlpha, light) * presence;
  col = mix(col, lineCol, clamp(alpha, 0.0, 1.0));

  // Leading edge of the reveal.
  col += uLapis * edge * (mainLine * 0.9 + interLine * 0.4) * mask;

  // Film grain keeps the dark gradient free of banding.
  col += (hash(frag + fract(uTime)) - 0.5) * 0.018;

  outColor = vec4(col, 1.0);
}
`;

/** Uniforms declared by GIRIH_FRAGMENT; the single source of the name union. */
export const GIRIH_UNIFORMS = [
  "uRes",
  "uTime",
  "uLamp",
  "uLampOn",
  "uInner",
  "uCell",
  "uLineW",
  "uReveal",
  "uOrigin",
  "uFadeAxis",
  "uExit",
  "uInk",
  "uLine",
  "uLapis",
] as const;
