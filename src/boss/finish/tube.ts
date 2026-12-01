// The beam as a body of light: one round tube that opens out of the hands, a fat round head while it travels and, where it meets the boss, a splash that folds back round it.
// Frame: the ground's own, as in fx.ts. The tube is drawn three times: its far wall, which carries the light and against which what stands inside is a dark shape, its near wall, a thin skin of streaks, ribbons and licks, and a halo round it. The splash is the tube's own outline thrown wide.
import * as THREE from 'three'
import { CAP_GLSL, capUniforms } from '../film/cap'
import { filmFrameNow } from '../film/cues'
import { HEAD } from '../look1/pose'

// `radius`: half the tube's width in the figure's own px. `root`: over how many radii the tube opens out of the hands, how much wider it flares as the beam leaves and for how many seconds, and its width at the hands as a share of its own. `head`: the head's width in radii. `lead`: how far past the head that is seen the wall closes, in radii, so that the light ends as a soft round front where the head is.
// `splash`: how much wider than the tube the splash stands, how deep it folds back along the beam, both in radii, the seconds it takes to open, how far before the button it stands and how far its lip curls back toward the hands, in radii. `glow`: how far out the halo's shell lies, in radii. `back`: how far behind itself, in radii, the near wall and the halo are taken to lie when they are hidden by what stands in the tube, so that a body in the light is a dark shape and not a pale one. `tongues`: how many tongues of energy leave the body at once, how many of them at the low level, and over how many px from the hands they start.
// `lift`: how high the beam's line lies over the ground at least, in radii, past its first radii (at the hands it lies at their height): above 1 the tube clears the ground and its lower rim is seen whole. `veil`: how strongly the light in front of what stands inside the tube is laid over it on the beam's line. `under`: how strongly the near wall's blue rim is laid over what stands inside along the tube's lower edge, so that the tube keeps a lower edge where the boss stands in it.
// `travel`: the head's way to the boss: the share of its time and the share of the way of its start out of the hands, and how it gathers speed after that; the seconds at which it strikes are `LAND`. `speed`: px a second past the boss. `reach`: px to strike at when there is no button.
export const TUBE = { long: 2600, speed: 4200, travel: [0.123, 0.4, 1.7], reach: 400, glow: 1.22, back: 1.7, radius: 62, root: [1.3, 0.06, 0.05, 0.36], head: 1.04, lead: 1, splash: [0.045, 0.6, 0.22, 0.75, 0.05], floor: 1.2, rings: 220, round: 64, tongues: [6, 4, 460], lift: 1.14, veil: 0.4, under: 0.6 } as const

// The seconds after the fire mark at which the head that is seen strikes.
export const LAND = HEAD[HEAD.pace]
export const SUNK = { share: 1 / 3, root: 2.6, deep: -1e4 } as const

const NOISE = /* glsl */ `
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
`

const VERTEX = /* glsl */ `
uniform float uTime; uniform float uR; uniform float uHead; uniform float uSwell; uniform float uWall; uniform float uFat; uniform float uFlare; uniform float uBack; uniform float uRise; uniform float uFloor;
attribute vec2 aT;
varying vec3 vN; varying vec3 vAx; varying vec3 vOr; varying float vRad; varying vec3 vV; varying vec2 vS; varying float vFold; varying float vSide; varying float vLick; varying vec3 vW;
const float TAU = 6.2831853;
// A lick: a tongue of the outline that grows downstream and tears off, each at its own place round the tube.
float lick(float run, float th) {
  float cell = floor(run);
  float s = run - cell;
  float h = fract(sin(cell * 12.9898) * 43758.5453);
  return pow(s, 2.2) * (1.0 - smoothstep(0.72, 1.0, s)) * pow(max(0.0, cos(th - h * TAU)), 3.0);
}
float licks(float d, float th) {
  return 0.4 * lick(d * 0.0052 - uTime * 8.0, th) + 0.28 * lick(d * 0.0083 - uTime * 12.0 + 3.7, th + 2.1) + 0.2 * lick(d * 0.0127 - uTime * 17.0 + 1.3, th + 4.0);
}
// The splash front: how much of it stands at a place along the beam.
float folded(float d) {
  float up = (uWall - d) / (uR * ${TUBE.splash[1].toFixed(2)});
  return uSwell * (up > 0.0 ? exp(-pow(up, 1.5) * 1.3) : exp(-up * up * 6.0));
}
float radius(float d, float th) {
  float grown = smoothstep(uR * 0.6, uR * 2.2, d);
  float w = 0.03 * sin(d * 0.013 - uTime * 26.0 + 1.7 * sin(th * 2.0 + d * 0.004)) + 0.03 * sin(d * 0.031 - uTime * 47.0 + th * 3.0);
  float body = uR * (1.0 + w * grown * (uFat > 1.01 ? 0.25 : 1.0));
  // The splash: where the beam meets the boss the light is thrown outward and folds back, torn at its lip.
  float fold = folded(d);
  float torn = 1.0 + 0.16 * sin(th * 3.0 + uTime * 23.0) + 0.12 * sin(th * 5.0 - uTime * 37.0 + 1.5 * sin(th * 2.0 + uTime * 11.0));
  body += uR * ${TUBE.splash[0].toFixed(2)} * fold * torn * (uFat > 1.01 ? 0.5 : 1.0);
  float cap = uR * ${TUBE.root[0].toFixed(2)};
  float root = mix(${TUBE.root[3].toFixed(2)}, 1.0, smoothstep(0.0, 1.0, d / cap));
  body *= root * (0.92 + 0.08 * smoothstep(0.0, uR * 2.0, d)) * (1.0 + uFlare * exp(-d / (uR * 0.8)));
  float rh = uR * ${TUBE.head.toFixed(2)};
  float hc = uHead - rh;
  float going = 1.0 - smoothstep(${(TUBE.long * 0.9).toFixed(1)}, ${(TUBE.long * 1.05).toFixed(1)}, uHead);
  float fat = d > hc ? sqrt(max(0.0, rh * rh - (d - hc) * (d - hc))) * min(1.0, uHead / rh) : body + (rh - uR) * exp(-(hc - d) / (rh * 1.3)) * root;
  return d > uHead || d < 0.0 ? 0.0 : mix(body, min(fat, max(body, rh)), going);
}
// The lip of the splash curls back toward the hands.
// The beam leaves the hands at their own height and climbs clear of the ground within the first radii.
float rise(float d) { return uRise * smoothstep(0.0, uR * 2.6, d); }
vec3 place(float d, float th) { float r = radius(d, th) * uFat; float f = folded(d); return vec3(d - uR * ${TUBE.splash[4].toFixed(2)} * f * f, r * cos(th), r * sin(th) + rise(d)); }
void main() {
  // The rings: most of them along the body, set closer toward the hands, and the last of them round the head, so that the head is round and not a few flat bands.
  float rh = uR * ${TUBE.head.toFixed(2)};
  float hc = clamp(uHead - rh, 0.0, ${TUBE.long.toFixed(1)});
  float along = aT.x / 0.88;
  float d = min(uHead, aT.x < 0.88 ? along * along * hc : hc + min(uHead, rh) * sin((aT.x - 0.88) / 0.12 * 1.5708));
  float th = aT.y * TAU;
  vec3 p = place(d, th);
  float slope = clamp((radius(d + 2.0, th) - radius(d - 2.0, th)) / 4.0, -30.0, 30.0);
  vS = vec2(d, th);
  vFold = folded(d);
  vSide = 1.0 / sqrt(1.0 + slope * slope);
  vLick = 0.12 * licks(d, th) * smoothstep(uR * 0.6, uR * 2.2, d);
  vec4 w = modelMatrix * vec4(p, 1.0);
  w.z = max(w.z, uFloor);
  vW = w.xyz;
  vec4 mv = viewMatrix * w;
  vN = normalize((viewMatrix * modelMatrix * vec4(-slope, cos(th), sin(th), 0.0)).xyz);
  vAx = normalize((viewMatrix * modelMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xyz);
  vOr = (viewMatrix * modelMatrix * vec4(0.0, 0.0, rise(d), 1.0)).xyz;
  vRad = length((viewMatrix * modelMatrix * vec4(0.0, radius(d, th) * uFat, 0.0, 0.0)).xyz);
  vV = -mv.xyz;
  gl_Position = projectionMatrix * mv;
  if (uBack > 0.0) {
    vec4 back = projectionMatrix * viewMatrix * vec4(w.xyz + normalize(w.xyz - cameraPosition) * uBack, 1.0);
    gl_Position.z = back.z / back.w * gl_Position.w;
  }
}`

const FRAGMENT = /* glsl */ `
uniform float uTime; uniform float uOpen; uniform float uNear; uniform float uRich; uniform float uR; uniform float uHead;
varying vec3 vN; varying vec3 vAx; varying vec3 vOr; varying float vRad; varying vec3 vV; varying vec2 vS; varying float vFold; varying float vSide; varying float vLick;
${CAP_GLSL.pars}
${NOISE}
void main() {
  // How deep in the light the lens looks: how near the line of sight passes to the beam's axis, in the tube's own width there. The body is lit by that alone, so no bulge, nozzle or head carries a rim of its own.
  vec3 across = cross(normalize(vV), normalize(vAx));
  float off = min(1.0, abs(dot(vOr, across)) / max(length(across), 0.0001) / max(vRad, 1.0));
  float ndv = sqrt(1.0 - off * off);
  // Where the wall itself turns away from the lens the light thins out, so the head and the opening at the hands end softly from every side.
  float thin = smoothstep(0.0, mix(0.5, 0.4, smoothstep(uR * 2.5, uR * 5.0, vS.x)), min(ndv, abs(dot(normalize(vN), normalize(vV)))));
  float d = vS.x;
  float th = vS.y;
  float a1 = cos(th), a2 = sin(th);
  vec3 deep = vec3(0.04, 0.2, 0.95);
  vec3 pale = vec3(0.5, 0.74, 1.5);
  vec3 white = vec3(2.8, 2.85, 2.9);
  vec3 col;
  float alpha;
  // Streaks and ribbons run along the beam and go downstream.
  float streak = pow(vn(vec2(a1 * 3.0 + a2 * 4.0, d * 0.003 - uTime * 16.0)), 3.0) * 1.3 * uRich;
  float dark = smoothstep(0.5, 0.75, vn(vec2(a1 * 4.0 - a2 * 6.0 + 7.0, d * 0.005 - uTime * 21.0))) * uRich;
  float turn = th / 6.2831853;
  float r1 = smoothstep(0.08, 0.0, abs(fract(turn + d * 0.0005 - uTime * 0.9) - 0.5));
  float r2 = smoothstep(0.06, 0.0, abs(fract(-turn + d * 0.0007 - uTime * 1.3 + 0.3) - 0.5));
  float lit = smoothstep(0.3, 0.7, vn(vec2(d * 0.012 - uTime * 29.0, 4.0)));
  float ribbon = max(r1 * r1, r2 * r2 * 0.8) * lit * vSide * uRich;
  float edge = smoothstep(0.66, 0.54, ndv) * vSide;
  if (uNear > 2.5) {
    // The light in front of what stands inside: strongest on the beam's line, nothing at the outline.
    col = mix(vec3(0.3, 0.55, 1.4), vec3(1.5, 1.7, 2.1), smoothstep(0.75, 0.98, ndv));
    alpha = pow(ndv, 3.0) * ${TUBE.veil.toFixed(2)} * smoothstep(uR * 1.0, uR * 2.6, d);
  } else if (uNear > 1.5) {
    float g = smoothstep(0.0, 0.67, ndv) * thin;
    col = vec3(0.22, 0.48, 1.5);
    alpha = g * g * (1.0 - smoothstep(0.67, 0.84, ndv)) * 0.5 * smoothstep(uR * 1.0, uR * 3.2, d) * (1.0 - smoothstep(uHead - uR * 2.4, uHead - uR * 1.2, d));
  } else if (uNear > 0.5) {
    col = mix(deep * 1.15, pale, clamp(streak, 0.0, 1.0));
    col = mix(col, vec3(1.5, 1.8, 2.5), ribbon);
    alpha = clamp(edge * mix(0.1, ${TUBE.under.toFixed(2)}, smoothstep(-0.15, -0.6, a2)) + vLick * 1.2 * (0.4 + 0.6 * edge) + dark * 0.18 * (1.0 - edge) + streak * 0.22 + ribbon * 0.6 + vFold * 0.2, 0.0, 1.0) * thin;
    col = mix(col, pale * 1.25, vFold * 0.7);
  } else {
    // A cylinder of light: white along the axis over the inner 57 percent of the width, a band of blue clearly darker than the white, a saturated blue rim on the outer 13 percent.
    float core = smoothstep(0.76, 0.84, ndv);
    col = mix(mix(vec3(0.12, 0.34, 1.2), vec3(0.32, 0.58, 1.35), smoothstep(0.45, 0.76, ndv)), white, core);
    col = mix(col, deep * 1.2, edge * 0.9);
    col += vec3(0.5, 0.7, 1.1) * streak * (1.0 - core);
    col = mix(col, vec3(1.4, 1.7, 2.4), ribbon * 0.5);
    col = mix(col, pale * 1.25, vFold * 0.35 * (1.0 - core));
    alpha = thin;
  }
  // The head is a round front of light and not a shell: the light ends softly before the wall closes, sooner at the sides than on the axis.
  alpha *= 1.0 - smoothstep(-0.9 * uR, 0.0, d - (uHead - uR * (2.0 - ndv)));
  // Round the hands the near wall and the halo thin out: the fingers stand dark against the white of the far wall.
  if (uNear > 0.5 && uNear < 1.5) alpha *= 0.12 + 0.88 * smoothstep(uR * 0.35, uR * 1.3, d);
  alpha *= uOpen;${CAP_GLSL.cut}
  if (alpha < 0.003) discard;
  gl_FragColor = vec4(col, alpha);
}`

// The tongues: bodies of light that leave the tube. Each stands on the tube's outline as the lens sees it: it grows out of the wall, hooks back along the travel, is whipped flat and lets go, all within `TONGUE.life` seconds; white at its root, blue from a third of its length, its tip torn into strands.
// The same bodies serve three more things: the wisps that stream back from the head, the light that breaks round the boss where the beam meets him, and the head itself, a round front of light turned to the lens.
// `life`: the shortest and the longest life of a tongue, seconds. `long`: its length in radii, least and most. `lift`: how far it stands off the wall, radii, least and most. `wide`: its width at the root in radii, least and most. `head`: the round front's radius in radii. `fore`: how many radii nearer the lens the front is drawn than it stands. `over`: the place of the tube in the order of drawing, its walls first and the tongues and the front last, after the boss's own smoke, so that no smoke lies dark over the light. `wisps`, `breaks`: how many of each.
export const TONGUE = { life: [0.15, 0.35], long: [1, 3], lift: [0.35, 0.95], wide: [0.3, 0.5], head: 1.07, fore: 4, over: 46, wisps: 3, breaks: 2 } as const
// In the film, by the fallen button: a tongue that stands within `near` radii of the place where the beam meets him (least, most), and each of the lights that break round him, is `thin` times as wide, white only over `white` of its length and `dim` times as strong. Only where the lens looks down on them: `down` is how steeply (least, most, as the share of its line of sight that points down). There too only `few` of the tongues of the wall stay, each is `long` times its length and `strong` times its strength (least, most), fades out from `end` of its length on, and is carried `travel` radii along the beam within its life.
export const TONGUE_FILM = { near: [1.5, 4], thin: 0.5, white: [0.02, 0.1], dim: 0.7, down: [0.3, 0.6], few: 1, long: [0.4, 1.25], strong: [0.45, 1], end: [0.5, 1], travel: 1.5 } as const

const TONGUE_VERTEX = /* glsl */ `
uniform float uTime; uniform float uR; uniform float uHead; uniform float uReach; uniform float uWall; uniform float uSwell; uniform float uRise; uniform float uFloor; uniform float uCalm;
attribute vec2 aT; attribute float aSeed;
varying vec2 vT; varying float vLife; varying float vSeed; varying float vKind; varying vec3 vW; varying float vNear;
float h1(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
float gLen; float gLift; float gWhip; float gBend; float gBack;
// The middle line of a tongue: how far along the travel and how far off the wall, at a share of its length.
vec2 line(float t) {
  t = clamp(t, 0.0, 1.0);
  float along = gLen * (0.12 * t + 0.88 * t * t + 0.6 * gWhip * t);
  float rise = pow(sin(1.5708 * min(1.0, t * 1.3)), 0.8);
  float hook = smoothstep(0.5, 1.0, t);
  float off = gLift * (rise - (gBend > 0.0 ? 0.55 * hook * hook : -0.3 * sin(6.2832 * t) * t));
  return vec2(along * gBack - (gBend > 0.0 ? gLen * 0.22 * hook * hook * gBack * (1.0 - gWhip) : 0.0), off * (1.0 - 0.7 * gWhip) - uR * 0.2 * (1.0 - t));
}
void main() {
  float kind = floor(aSeed / 100.0 + 0.001);
  float id = aSeed - kind * 100.0;
  float u = aT.x;
  float v = aT.y * 2.0 - 1.0;
  vec3 axis = normalize((modelMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xyz);
  float going = 1.0 - smoothstep(${(TUBE.long * 0.9).toFixed(1)}, ${(TUBE.long * 1.05).toFixed(1)}, uHead);
  vT = vec2(u, v);
  vKind = kind;
  vNear = 0.0;
  if (kind > 2.5) {
    // The head: a round front, as wide as the tube, its far edge where the head is.
    float rh = uR * ${TONGUE.head.toFixed(2)} * smoothstep(0.0, uR * 1.5, uHead);
    vec3 mid = (modelMatrix * vec4(uHead - rh, 0.0, uRise * smoothstep(0.0, uR * 2.6, uHead - rh), 1.0)).xyz;
    vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
    vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
    vSeed = 0.0;
    vLife = going;
    vec3 at = mid + (right * (u * 2.0 - 1.0) + up * v) * rh;
    gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.0);
    // The head is solid: it is drawn as if it stood nearer the lens, by up to a few radii once it has left the hands, so nothing that stands in the tube cuts a hole in it.
    vec4 fore = projectionMatrix * viewMatrix * vec4(at + normalize(cameraPosition - at) * clamp(uHead - uR * 2.0, 0.0, uR * ${TONGUE.fore.toFixed(1)}), 1.0);
    gl_Position.z = fore.z / fore.w * gl_Position.w;
    return;
  }
  float run = uTime / mix(${TONGUE.life[0].toFixed(2)}, ${TONGUE.life[1].toFixed(2)}, h1(id + 0.3 + kind * 9.1)) + h1(id + kind * 3.3) * 7.0;
  float cell = floor(run);
  float s = run - cell;
  float k = aSeed * 17.0 + cell;
  float grow = smoothstep(0.0, 0.45, s);
  gWhip = smoothstep(0.45, 1.0, s);
  gBend = h1(k + 9.7) < 0.5 ? 1.0 : -0.4;
  gBack = 1.0;
  gLen = uR * mix(${TONGUE.long[0].toFixed(1)}, ${TONGUE.long[1].toFixed(1)}, h1(k + 4.1));
  gLift = uR * mix(${TONGUE.lift[0].toFixed(2)}, ${TONGUE.lift[1].toFixed(2)}, h1(k + 5.3));
  float far = min(uHead - uR * 1.3, uReach);
  float d0 = uR * 1.2 + pow(h1(k + 2.9), 1.3) * max(0.0, far - uR * 2.1) + s * uR;
  float live = step(uR * 1.6, far) * step(d0 + gLen * 0.5, uHead - uR);
  float foot = uR * 1.02;
  float low = uCalm * smoothstep(${TONGUE_FILM.down[0].toFixed(2)}, ${TONGUE_FILM.down[1].toFixed(2)}, viewMatrix[2][2]);
  if (kind > 1.5) {
    // Where the beam meets the boss its light breaks round him: thrown wide, then carried on.
    d0 = uWall - uR * 0.3 + s * uR * 0.6;
    gLift = uR * mix(0.9, 1.7, h1(k + 5.3));
    gLen = uR * mix(1.2, 2.6, h1(k + 4.1));
    live = clamp(uSwell, 0.0, 1.0);
  } else if (kind > 0.5) {
    // The wisps of the head: short, torn, left behind as it goes.
    gBack = -1.0;
    gLen = uR * mix(0.8, 1.6, h1(k + 4.1));
    gLift = uR * mix(0.15, 0.4, h1(k + 5.3));
    d0 = uHead - uR * 1.1;
    foot = uR * 0.8;
    live = going * step(uR * 2.2, uHead);
  }
  vNear = uCalm * smoothstep(${TONGUE_FILM.down[0].toFixed(2)}, ${TONGUE_FILM.down[1].toFixed(2)}, viewMatrix[2][2]) * (kind > 1.5 ? 1.0 : kind > 0.5 || uWall <= 0.0 ? 0.0 : 1.0 - smoothstep(uR * ${TONGUE_FILM.near[0].toFixed(1)}, uR * ${TONGUE_FILM.near[1].toFixed(1)}, abs(d0 - uWall)));
  if (kind < 0.5 || kind > 1.5) {
    float carried = low * s * uR * ${TONGUE_FILM.travel.toFixed(2)};
    d0 += carried;
    vNear = kind > 1.5 ? vNear : low * (uWall <= 0.0 ? 0.0 : 1.0 - smoothstep(uR * ${TONGUE_FILM.near[0].toFixed(1)}, uR * ${TONGUE_FILM.near[1].toFixed(1)}, abs(d0 - uWall)));
    gLen *= mix(1.0, mix(${TONGUE_FILM.long[0].toFixed(2)}, ${TONGUE_FILM.long[1].toFixed(2)}, h1(k + 12.9)), vNear);
    live *= mix(1.0, mix(${TONGUE_FILM.strong[0].toFixed(2)}, ${TONGUE_FILM.strong[1].toFixed(2)}, h1(k + 13.7)) * (kind > 1.5 || id < ${TONGUE_FILM.few.toFixed(1)} + 0.5 ? 1.0 : 0.0), vNear);
  }
  float t = u * grow;
  vec2 at = line(t);
  vec2 dir = normalize(line(t + 0.02) - line(t - 0.02) + vec2(0.0001, 0.0));
  float thick = 0.5 * uR * mix(${TONGUE.wide[0].toFixed(2)}, ${TONGUE.wide[1].toFixed(2)}, h1(k + 7.7)) * mix(1.0, 0.2, pow(t, 0.8)) * sqrt(grow) * mix(1.0, ${TONGUE_FILM.thin.toFixed(2)}, vNear);
  vec3 on = (modelMatrix * vec4(d0, 0.0, uRise * smoothstep(0.0, uR * 2.6, d0), 1.0)).xyz;
  vec3 e = normalize(cross(axis, cameraPosition - on));
  float side = h1(k + 6.7) < 0.5 ? -1.0 : 1.0;
  if (e.z * side < -0.35) side = -side;
  vec3 out3 = e * side;
  vec3 w = on + axis * (at.x - dir.y * v * thick) + out3 * (foot + at.y + dir.x * v * thick);
  w.z = max(w.z, uFloor);
  vW = w;
  vSeed = k;
  vLife = live * smoothstep(0.0, 0.12, s) * (1.0 - smoothstep(0.72, 1.0, s));
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`

const TONGUE_FRAGMENT = /* glsl */ `
uniform float uOpen; uniform float uTime;
varying vec2 vT; varying float vLife; varying float vSeed; varying float vKind; varying float vNear;
${CAP_GLSL.pars}
${NOISE}
void main() {
  float a = abs(vT.y);
  float u = vT.x;
  vec3 white = vec3(2.3, 2.45, 2.7);
  vec3 blue = vec3(0.16, 0.42, 1.5);
  if (vKind > 2.5) {
    float r = length(vec2(u * 2.0 - 1.0, vT.y));
    float lit = 1.0 - smoothstep(0.85, 1.0, r);
    float gone = lit * vLife * uOpen;
    if (gone < 0.003) discard;
    gl_FragColor = vec4(mix(white, vec3(1.1, 1.4, 2.2), smoothstep(0.55, 0.95, r)), gone);
    return;
  }
  float soft = 1.0 - smoothstep(0.45, 1.0, a);
  float lobes = 2.0 + floor(fract(vSeed * 0.37) * 2.0);
  float strands = mix(1.0, smoothstep(0.3, 0.7, abs(sin(vT.y * lobes * 1.5708 + vSeed))), smoothstep(0.5, 0.8, u));
  float torn = mix(1.0, smoothstep(0.35, 0.6, vn(vec2(u * 6.0 - uTime * 4.0 + vSeed * 3.7, vT.y * 1.5 + vSeed))), smoothstep(0.55, 0.95, u));
  float flick = 0.8 + 0.2 * sin(uTime * 43.0 + vSeed * 5.0);
  vec3 col = mix(white, blue, max(smoothstep(0.25, 0.42, u), vNear * smoothstep(${TONGUE_FILM.white[0].toFixed(2)}, ${TONGUE_FILM.white[1].toFixed(2)}, u)));
  float alpha = vLife * soft * strands * torn * (1.0 - smoothstep(0.82, 1.0, u)) * smoothstep(0.0, 0.06, u) * mix(1.0, 0.75, smoothstep(0.3, 1.0, u)) * flick * uOpen * mix(1.0, ${TONGUE_FILM.dim.toFixed(2)}, vNear) * mix(1.0, 1.0 - smoothstep(${TONGUE_FILM.end[0].toFixed(2)}, ${TONGUE_FILM.end[1].toFixed(2)}, u), vNear);${CAP_GLSL.cut}
  if (alpha < 0.003) discard;
  gl_FragColor = vec4(col, alpha);
}`

function tongueStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, fog: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uR: { value: TUBE.radius }, uHead: { value: 0 }, uOpen: { value: 0 }, uReach: { value: TUBE.tongues[2] }, uWall: { value: 0 }, uSwell: { value: 0 }, uRise: { value: 0 }, uFloor: { value: TUBE.floor }, uCalm: { value: 0 }, ...capUniforms() },
    vertexShader: TONGUE_VERTEX,
    fragmentShader: TONGUE_FRAGMENT
  })
}

function stuff(wall: 0 | 1 | 2 | 3): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, fog: false, side: wall > 0 ? THREE.FrontSide : THREE.BackSide, blending: wall >= 2 ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: { uTime: { value: 0 }, uR: { value: TUBE.radius }, uHead: { value: 0 }, uSwell: { value: 0 }, uWall: { value: 0 }, uOpen: { value: 0 }, uNear: { value: wall }, uFat: { value: wall === 2 ? TUBE.glow : 1 }, uFlare: { value: 0 }, uRich: { value: 1 }, uBack: { value: 0 }, uRise: { value: 0 }, uFloor: { value: TUBE.floor }, ...capUniforms() },
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT
  })
}

function grid(nu: number, nv: number): THREE.BufferGeometry {
  const at = new Float32Array((nu + 1) * (nv + 1) * 2)
  const pos = new Float32Array((nu + 1) * (nv + 1) * 3)
  const index: number[] = []
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const k = i * (nv + 1) + j
    at[k * 2] = i / nu
    at[k * 2 + 1] = j / nv
    if (i < nu && j < nv) index.push(k, k + 1, k + nv + 1, k + 1, k + nv + 2, k + nv + 1)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  g.setAttribute('aT', new THREE.BufferAttribute(at, 2))
  g.setIndex(index)
  return g
}

type Beam = { x: number; y: number; z: number; aim: number; open: number; power: number; age: number; keep?: { x: number; y: number } | null }

// How far along the beam the button the boss holds lies, px; null with no button.
export const beamHit = (b: Beam): number | null => (b.keep ? (b.keep.x - b.x) * Math.cos(b.aim) + (b.keep.y - b.y) * Math.sin(b.aim) : null)

// Where the head's front is, px from the hands: out of the hands at once, then gathering speed to the strike, then on past the boss.
export function headAt(age: number, hit: number | null): number {
  const far = hit ?? TUBE.reach
  const [first, share, gather] = TUBE.travel
  const land = LAND
  const out = land * first
  if (age <= 0) return 0
  if (age < out) return far * share * (1 - (1 - age / out) ** 2)
  if (age < land) return far * (share + (1 - share) * ((age - out) / (land - out)) ** gather)
  return far + (age - land) * TUBE.speed
}

export const headOf = (b: Beam): number => headAt(b.age, beamHit(b))

export interface Tube {
  meshes: THREE.Mesh[]
  // The beam as the acting gives it, the figure's size, and how far along it the boss stands (null: nothing to meet).
  pose(beam: Beam | null, time: number, big: number, hit: number | null): void
  setRich(rich: number): void
  dispose(): void
}

export function makeTube(): Tube {
  const long = grid(TUBE.rings, TUBE.round)
  const far = stuff(0)
  const near = stuff(1)
  const glow = stuff(2)
  const tubeFar = new THREE.Mesh(long, far)
  const tubeNear = new THREE.Mesh(long, near)
  const tubeGlow = new THREE.Mesh(long, glow)
  const veil = stuff(3)
  const tubeVeil = new THREE.Mesh(long, veil)
  const band = grid(20, 4)
  const blades = new THREE.InstancedBufferGeometry()
  blades.setAttribute('position', band.getAttribute('position'))
  blades.setAttribute('aT', band.getAttribute('aT'))
  blades.setIndex(band.getIndex())
  const fixed = [300, ...Array.from({ length: TONGUE.wisps }, (_, i) => 100 + i), ...Array.from({ length: TONGUE.breaks }, (_, i) => 200 + i)]
  blades.setAttribute('aSeed', new THREE.InstancedBufferAttribute(Float32Array.from([...fixed, ...Array.from({ length: TUBE.tongues[0] }, (_, i) => i + 1)]), 1))
  blades.instanceCount = fixed.length + TUBE.tongues[0]
  const lick = tongueStuff()
  const tongues = new THREE.Mesh(blades, lick)
  const meshes = [tubeFar, tubeNear, tubeGlow, tubeVeil, tongues]
  for (const m of meshes) m.matrixAutoUpdate = false
  const X = new THREE.Vector3()
  const Y = new THREE.Vector3()
  const Z = new THREE.Vector3(0, 0, 1)
  const m4 = new THREE.Matrix4()
  let rich = 1
  return {
    meshes,
    pose(beam, time, big, hit): void {
      const on = beam !== null
      tubeFar.visible = on
      tubeNear.visible = on
      tubeGlow.visible = on && rich > 0
      tubeVeil.visible = on && rich > 0
      tongues.visible = on
      if (!beam) return
      const c = Math.cos(beam.aim)
      const s = Math.sin(beam.aim)
      const r = TUBE.radius * big * (0.35 + 0.65 * beam.power) * (0.25 + 0.75 * beam.open)
      const z = beam.z
      const sunk = filmFrameNow() !== null
      const rise = sunk ? r * (1 - 2 * SUNK.share) - beam.z : Math.max(0, r * TUBE.lift - beam.z)
      X.set(c, -s, 0)
      Y.set(s, c, 0)
      m4.makeBasis(X, Y, Z).setPosition(beam.x - 960, 540 - beam.y, z)
      const open = Math.min(1, beam.open * 3)
      const since = hit === null ? -1 : beam.age - (LAND - 0.03)
      const swell = since <= 0 ? 0 : (1 - (1 - Math.min(1, since / TUBE.splash[2])) ** 3) * (1 + 0.06 * Math.sin(time * 37))
      for (const m of [tubeFar, tubeNear, tubeGlow, tubeVeil]) {
        m.matrix.copy(m4)
        const u = (m.material as THREE.ShaderMaterial).uniforms
        u.uTime!.value = time
        u.uR!.value = r
        u.uHead!.value = headAt(beam.age, hit) + r * TUBE.lead
        u.uFlare!.value = TUBE.root[1] * Math.exp(-Math.max(0, beam.age) / TUBE.root[2])
        u.uSwell!.value = swell
        u.uWall!.value = hit === null ? 0 : Math.max(r, hit - r * TUBE.splash[3])
        u.uOpen!.value = open
        u.uRich!.value = rich
        u.uBack!.value = m === tubeGlow ? r * TUBE.back : 0
        u.uRise!.value = rise
        u.uFloor!.value = sunk ? SUNK.deep : TUBE.floor
      }
      tongues.matrix.copy(m4)
      blades.instanceCount = fixed.length + (rich > 0 ? TUBE.tongues[0] : TUBE.tongues[1])
      const t = lick.uniforms
      t.uTime!.value = time
      t.uR!.value = r
      t.uHead!.value = headAt(beam.age, hit)
      t.uOpen!.value = open
      t.uWall!.value = hit === null ? 0 : Math.max(r, hit - r * TUBE.splash[3])
      t.uSwell!.value = swell
      t.uRise!.value = rise
      t.uFloor!.value = sunk ? SUNK.deep : TUBE.floor
      t.uCalm!.value = sunk ? 1 : 0
    },
    setRich(k: number): void { rich = k },
    dispose(): void {
      long.dispose()
      band.dispose()
      blades.dispose()
      for (const m of [far, near, glow, veil, lick]) m.dispose()
    }
  }
}
