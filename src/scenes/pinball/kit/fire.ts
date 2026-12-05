// THE KIT'S OWN FIRE (order 686): the maker of the burning ball, its comet and jet, sparks, steam, paper, bolts, roofs and scorch, as the scene draws them.
// It began as a copy of src/table/real/lights/pinfx.ts with the scene's options in it (the one body of flame, the cheap fire of a rough pass, the way in
// the air, the thinning near the lens, the share of the paper, the quick sparks). It reads the kit's own shapes alone (ids `kitfx.*`, given by ./fx.ts) and
// is posed by the kit's own part `pinball-fx`; the old film's maker and its file are untouched and draw nothing of the scene's.
// The effects of the pinball scene, drawn: the burning ball. In the film alone: nothing here is built until the page hands over a shape `kitfx.*`, and the live site never does.
// One mesh of flat pieces that face the camera draws all of a fire: smoke first (it darkens what lies behind it), then the tongues from the oldest to the youngest (each a ragged flame with a hot heart and a dark edge, laid over what lies behind it and not added to it, so it holds on a bright table), then the embers.
import * as THREE from 'three'
import type { RealContext } from '../../../real/types'
import type { Shape } from '../../../stage/types'
import { zoneAt } from '../../../table/draw'
import { BALL } from '../../../table/layout'
import { BLACKOUT, CALM, chance, CHAR, COMET, CUP, FIRE, RAIL, RIDE, TOWN, FLAME_CLEAR, FLAME_STEEL, LIGHT_CLEAR, LIGHT_STEEL, ROOT_CLEAR, SCORCH, STEAM, STORM, TRACK, TRAIL, WORKS } from '../../../table/pinfx'
import { local, zones, type Zone } from '../../../table/real/zone'
import { CUP as CUP_SIZE } from '../../../table/real/play/bumpers'
import { FIREHOUSE_DECK } from '../../../table/real/models/street/firehouse'

const BALLS = 8
const EACH = FIRE.flames + FIRE.smoke + FIRE.embers + 4 + 2 * RAIL.frames + RIDE.pieces
// The most pieces the one body of flame in the air is laid from (the option `kitfx.body`).
const BODY_MOST = 64
const MOST = BALLS * EACH

const NOISE = /* glsl */ `
vec2 hash2(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy) * 2.0 - 1.0; }
float noise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = dot(hash2(i), f); float b = dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
  float c = dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)); float d = dot(hash2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));
  return clamp(0.5 + 0.7 * mix(mix(a, b, u.x), mix(c, d, u.x), u.y), 0.0, 1.0);
}
const mat2 TURN = mat2(0.8, -0.6, 0.6, 0.8);
float fbm(vec2 p) {
  float v = 0.5 * noise(p);
  p = TURN * p * 2.07 + 11.3; v += 0.27 * noise(p);
  p = TURN * p * 2.03 + 3.7; v += 0.15 * noise(p);
  p = TURN * p * 2.11 + 1.9; v += 0.08 * noise(p);
  return v;
}
`

const VERT = /* glsl */ `
attribute vec3 aAt;
attribute vec3 aAxis;
attribute vec4 aP;
attribute vec4 aQ;
uniform vec3 uHero;
uniform float uOver;
uniform float uLean;
uniform float uTall;
uniform float uBall;
uniform vec3 uWay;
uniform vec3 uNear;
uniform vec4 uBack;
uniform vec2 uFloor;
varying float vHigh;
varying vec2 vUv;
varying vec4 vP;
varying vec4 vQ;
varying vec3 vView;
varying vec3 vHero;
varying float vFore;
varying float vDown;
varying vec2 vGo;
varying vec3 vWay;
varying float vBig;
void main() {
  // How much the camera looks down on the table: 1 from straight above.
  vDown = abs(normalize((modelViewMatrix * vec4(0.0, 0.0, 1.0, 0.0)).xyz).z);
  vec4 c = modelViewMatrix * vec4(aAt, 1.0);
  vec3 toEye = normalize(-c.xyz);
  // A glowing stretch of wire is drawn on the camera's side of the wire, so the wire does not hide it.
  c.xyz += toEye * aQ.w * step(8.5, aP.w);
  // The flames on the ball are drawn a little nearer the camera than they stand, so a part of the table right under the ball does not cut them.
  c.xyz += toEye * uOver * step(0.5, aP.w) * step(aP.w, 1.5) * (1.0 - smoothstep(0.0, 0.3, aQ.z));
  vec3 ax = (modelViewMatrix * vec4(aAxis, 0.0)).xyz;
  // The corona is a round piece whose axis is the way the ball goes, as the camera sees it.
  float round = max(step(dot(aAxis, aAxis), 0.000001), step(10.5, aP.w) * step(aP.w, 12.5));
  float full = length(ax);
  vGo = full > 0.0001 ? ax.xy / full : vec2(0.0);
  // A flame that stands on a roof is seen end-on from above: there it is leaned toward the top of the picture by uLean of its length, so the camera still sees a flame and not a dot.
  float seen = full > 0.0001 ? length(ax - toEye * dot(ax, toEye)) / full : 1.0;
  ax += vec3(0.0, 1.0, 0.0) * full * uLean * (1.0 - seen) * (1.0 - round);
  ax -= toEye * dot(ax, toEye);
  float len = length(ax);
  // How much of the piece's length the camera sees: 1 from the side, 0 when it points at the camera.
  vFore = mix(full > 0.0001 ? min(1.0, len / full) : 1.0, 1.0, round);
  vec3 dir = len > 0.0001 ? ax / len : vec3(0.0, 1.0, 0.0);
  len = max(len, aP.x * 1.7);
  // Seen from close, no tongue of a ball's fire is taller in the picture than uTall of its height: the fire does not fill the frame and hide the scene. The comet's tail is left as it is.
  float tongue = step(0.5, aP.w) * step(aP.w, 1.5) * (1.0 - clamp(aQ.w, 0.0, 1.0));
  float capped = min(len, 2.0 * uTall * max(-c.z, 1.0) / projectionMatrix[1][1]);
  // A tongue cut short is made slimmer with it, so it stays a tongue and is no patch.
  float slim = mix(1.0, sqrt(capped / max(len, 0.0001)), tongue);
  len = mix(len, capped, tongue);
  vec3 side = normalize(cross(dir, toEye)) * aP.x * slim;
  vec3 p = mix(c.xyz + dir * len * position.y + side * position.x, c.xyz + vec3(position.x, position.y * 2.0 - 1.0, 0.0) * aP.x, round);
  vUv = position.xy;
  vP = aP;
  vQ = aQ;
  // The options pinfx.body and pinfx.near: what flies thins to nothing as it comes nearer the lens than the ball is (uNear: gone at this share of the ball's depth, whole at that share; 0 off, 1 the smoke, tongues and embers of the fire, 2 every piece in the air). Off, nothing changes.
  if (uNear.z > 0.5) vQ.x *= mix(1.0, smoothstep(uNear.x, uNear.y, c.z / min((modelViewMatrix * vec4(uHero, 1.0)).z, -0.0001)), step(aP.w, uNear.z > 1.5 ? 99.0 : 2.5));
  vHero = (modelViewMatrix * vec4(uHero, 1.0)).xyz;
  // The option kitfx.back: a tongue or a piece of his fire that stands nearer the lens than his middle is not drawn, so his fire is behind and beside him.
  if (uBack.x > 0.5) vQ.x *= 1.0 - step(0.5, aP.w) * step(aP.w, 1.5) * (1.0 - step(0.5, aQ.y)) * smoothstep(uBack.z, uBack.w, ((modelViewMatrix * vec4(aAt, 1.0)).z - vHero.z) / uBall);
  vView = p;
  // How high over the floor under him this point of the piece stands, in balls (uFloor: the floor's height in the tier's own frame, and 1 while he is on or over it).
  vec3 zv = (modelViewMatrix * vec4(0.0, 0.0, 1.0, 0.0)).xyz;
  vHigh = uFloor.y > 0.5 ? (aAt.z + dot(zv, p - (modelViewMatrix * vec4(aAt, 1.0)).xyz) / dot(zv, zv) - uFloor.x) / uBall : 99.0;
  vWay = (modelViewMatrix * vec4(uWay, 0.0)).xyz;
  // How large a ball stands in the picture at this piece's depth, as a share of half the frame's height.
  vBig = uBall * projectionMatrix[1][1] / max(-c.z, 1.0);
  gl_Position = projectionMatrix * vec4(p, 1.0);
}`

// The option kitfx.soft, the fire that hugs his rim: `down`, how much the lens looks down on the table (0 level with it, 1 from straight above)
// where the closer ending begins and where it is whole; `low`, `high`: from how far from his middle its light begins to fall and where it is
// nothing, in his own radii (his rim is 1, the piece's square ends at 2.6 and its own fade begins at 2.03), for a low lens and for one above him;
// `side`: looking down, from where round his rim its weak side begins to show and where it is whole (1 the favoured side, -1 opposite it);
// The option kitfx.pale: his fire and its glow end between these two distances from his middle, in balls, as the lens sees him (his rim is at
// 0.5); `lamp`: the share of the fire's own light that is left at pale 1 (it colours the floor that is seen through him).
// `light`: the colour of the fire's own light where a call gives kitfx.lamp beside pale (at pale 1; between, a mix with the fire's colour): pale and
// only a little warm, so that the floor round him and the floor seen through him are lit and nothing inside his rim turns orange.
const PALE = { rim: [0.5, 0.58] as [number, number], lamp: 0, light: [1, 0.95, 0.88] as [number, number, number] }
// `warm`: the colour its thick takes in place of white gold, by how much the lens looks down, or by the share the option kitfx.warm gives.
const SOFT = { down: [0.28, 0.5] as const, low: [1.6, 2.03] as const, high: [1.0, 1.6] as const, warm: [1.5, 0.8, 0.18] as const, side: [0.05, 0.4] as const }
// The option kitfx.skirt: with its share at 0 the faint outer light of the fire that hugs his rim ends between these two distances from his
// middle, in his radii; at 1 it is as it was.
const SKIRT = { ends: [1.05, 1.45] as const }
const FRAG = /* glsl */ `
precision highp float;
uniform float uTime;
uniform vec2 uBerth;
uniform float uGuard;
uniform float uBehind;
uniform vec4 uBack;
uniform vec2 uBackRim;
varying float vHigh;
uniform vec3 uClear[4];
uniform vec3 uSteel[4];
uniform vec3 uRoot;
uniform vec3 uSmokeLit;
uniform vec3 uSmokeGrey;
uniform vec3 uPaper;
uniform vec3 uBolt;
uniform float uDark;
uniform float uComet;
uniform float uLittle;
uniform float uBall;
uniform vec3 uColumn;
uniform vec3 uFoam;
uniform float uRim;
uniform float uEdge;
uniform vec3 uRail;
uniform float uSteelDim;
uniform float uCrowd;
uniform float uSoft;
uniform float uWarm;
uniform float uSkirt;
uniform float uPale;
varying vec2 vUv;
varying vec4 vP;
varying vec4 vQ;
varying vec3 vView;
varying vec3 vHero;
varying float vFore;
varying float vDown;
varying vec2 vGo;
varying vec3 vWay;
varying float vBig;
${NOISE}
vec3 ramp(vec3 c[4], float h) {
  h = clamp(h, 0.0, 1.0) * 3.0;
  return h < 1.0 ? mix(c[0], c[1], h) : h < 2.0 ? mix(c[1], c[2], h - 1.0) : mix(c[2], c[3], h - 2.0);
}
void main() {
  vec3 ray = normalize(vView);
  float off = length(cross(ray, vHero));
  float kind = vP.w;
  // A tongue whose last number is 2 or more is a twin of soot (see below); what is over 2 is its share of the comet.
  float twin = kind > 0.5 && kind < 1.5 && vQ.w > 1.5 ? 1.0 : 0.0;
  float cw = vQ.w - 2.0 * twin;
  float age = vP.y;
  float seed = vP.z;
  float level = vQ.x;
  float steel = vQ.y;
  vec3 rgb = vec3(0.0);
  float a = 0.0;
  if (kind < 0.5) {
    // Smoke: a thin dark wisp drawn out along the way the ball came, a wandering thread torn by noise, never a round puff. A piece of a column of smoke (vQ.w) is broad, and lit orange from below while it is young.
    vec2 q = vec2(vUv.x, vUv.y * 2.0 - 1.0);
    float fat = min(vQ.w, 1.0);
    // The comet's fringe (vQ.w 2) is soot: dark from the start, so the fire has an edge on a pale ground.
    float soot = step(1.5, vQ.w);
    float n = fbm(vec2(q.x * 1.4 + seed * 37.0, q.y * 2.2 - uTime * 0.6));
    float thread = 1.0 - abs(q.x + (fbm(vec2(vUv.y * 2.6 + seed * 11.0, uTime * 0.5 + seed * 5.0)) - 0.5) * mix(1.3, 0.5, fat)) * mix(mix(1.9, 1.05, fat), 0.8, soot);
    float d = thread * smoothstep(0.0, 0.25, vUv.y) * (1.0 - smoothstep(0.55, 1.0, vUv.y)) - n * 0.6;
    a = smoothstep(0.0, 0.5, d) * vQ.z * smoothstep(0.0, 0.15, age) * (1.0 - smoothstep(mix(0.35, 0.6, fat * (1.0 - soot)), 1.0, age));
    // A column the lens stands close to is thinned, so it stays thin smoke in the air and is no grey wall across the picture.
    a *= mix(1.0, mix(1.0, uColumn.z, smoothstep(uColumn.x, uColumn.y, vBig)), fat * (1.0 - soot));
    // A column stands against a black sky: its body is a lighter grey than a wisp's, and only its foot, the first half ball over the roof, is lit orange by the fire under it.
    rgb = mix(mix(mix(uSmokeLit, vec3(0.5, 0.17, 0.035), fat), mix(uSmokeGrey, vec3(0.115, 0.1, 0.1), fat), smoothstep(mix(0.0, 0.04, fat), mix(0.3, 0.26, fat), age + 0.12 * fat * vUv.y)), vec3(0.035, 0.025, 0.022), soot) * mix(0.6 + 0.8 * n, (0.3 + 1.4 * n) * (0.6 + 0.8 * vUv.x), fat * (1.0 - soot)) * a;
  } else if (kind < 1.5) {
    // A tongue of flame: wide at the root, drawn to a point, torn by noise that climbs it; more of it is torn away as it ages and toward its tip.
    float y = vUv.y;
    float t = uTime * 2.6;
    float wob = (fbm(vec2(seed * 53.0 + y * 2.6 - t, seed * 19.0)) - 0.5) * 0.6 * y;
    // No tongue is straight: each bends to its own side as it climbs, so the fire is not a fan of spikes.
    float curl = (fract(seed * 7.31) - 0.5) * 0.85 * y * y;
    float fray = (fbm(vec2(y * 6.5 + seed * 31.0 - t * 2.2, seed * 5.0 + vUv.x * 1.7)) - 0.5) * 0.3;
    float x = vUv.x + wob + curl + fray;
    // Three shapes of flame, by the tongue's own number: a slim tall one, a broad one whose tip is forked, and one that bends like an S.
    float shape = fract(seed * 17.3);
    float slim = 1.0 - step(0.33, shape);
    float fork = step(0.33, shape) * (1.0 - step(0.66, shape));
    x += step(0.66, shape) * 0.2 * sin(y * 5.5 + seed * 40.0) * y;
    float xs = mix(abs(x), abs(abs(x) - 0.17 * smoothstep(0.3, 0.9, y)), fork);
    float wide = smoothstep(0.0, 0.14, y) * pow(max(0.0, 1.0 - y), 0.75) * 0.74 * mix(1.0, 0.6, slim);
    float kite = (1.0 - xs / max(wide, 0.0001)) * (1.0 - smoothstep(0.7, 1.0, abs(vUv.x)));
    // A tongue that points at the camera is seen from its tip: a round ragged lick, not a flat pointed leaf.
    float blob = 1.0 - length(vec2(x, y * 2.0 - 1.0)) * 1.2;
    float body = mix(blob, kite, smoothstep(0.3, 0.8, vFore));
    vec2 at = vec2(x * 3.1 + seed * 71.0, y * 4.2 - t * 1.7 + seed * 13.0);
    float n = fbm(at);
    // The tip breaks into pieces: a finer noise eats the upper half, so the tongue ends in torn scraps and not in a point.
    float scraps = fbm(vec2(x * 7.3 + seed * 43.0, y * 9.0 - t * 3.3 + seed * 3.0));
    // Far down the tail the noise eats deeper, so a tongue there is a torn piece of the one body and no leaf with an outline.
    float far = smoothstep(0.08, 0.5, vQ.z);
    float dens = body * (1.1 - 0.4 * age) - n * (0.4 + 0.5 * age + 0.55 * y + 0.3 * far) - smoothstep(mix(0.35, 0.15, far), 0.95, y) * scraps * 0.85;
    // On half of the tongues the tip breaks off: a gap that climbs cuts it loose, and what is above it is a small lick on its own.
    float cut = 0.45 + 0.4 * fract(seed * 3.7 + uTime * 0.9);
    dens -= step(0.5, fract(seed * 9.1)) * (1.0 - smoothstep(0.0, 0.08, abs(y - cut))) * 0.9;
    float lick = fbm(vec2(x * 4.4 + seed * 29.0, y * 2.6 - t * 2.4));
    float tail = vQ.z;
    // Yellow at the ball, orange behind it, red and dark at the tips and at the far end of the tail.
    // The fire is hottest right at the ball, as the camera sees it: the ball keeps the roots of the tongues clear, so what shows round its edge must carry the yellow.
    float near = (1.0 - smoothstep(uBerth.x, uBerth.x * 2.4, off)) * (1.0 - smoothstep(0.0, 0.45, tail)) * uGuard * (1.0 - steel);
    float bare = clamp(dens * (0.55 + 1.1 * lick) * (1.0 - 0.75 * age) * (1.0 - 0.85 * y) * (1.0 - 0.8 * tail) * (1.0 + uComet * cw * (1.0 - smoothstep(0.04, 0.3, tail))), 0.0, 1.0);
    // Every flame has its own heart: white-yellow in the middle of its root, orange in its body, dark red where it thins and at its torn tip.
    float root = (1.0 - smoothstep(0.33, 0.8, y)) * smoothstep(0.08, 0.7, dens) * (1.0 - 0.55 * age) * (1.0 - 0.7 * smoothstep(0.1, 0.6, tail));
    float heat = clamp(max(bare, root * mix(1.0, 0.9, steel)) * (1.0 + 0.8 * near), 0.0, 1.0) * (1.0 - 0.5 * smoothstep(0.78, 1.0, y));
    // The comet of the last shot: white only in one tongue straight behind the ball, at most a ball long and half a ball high; behind that yellow, then orange, and dark red at the edges and tips.
    float cm = clamp(cw, 0.0, 1.0) * (1.0 - steel);
    // Measured where the flame truly is, not where it lies in the picture: a tail that comes at the camera is as long as one seen from the side.
    vec3 rel = vView - vHero;
    vec3 wy = normalize(vWay + vec3(0.0, 0.0, 0.00001));
    float backBy = -dot(rel, wy) / uBall;
    float aside = length(rel - wy * dot(rel, wy)) / uBall;
    float zone = smoothstep(0.0, 0.35, backBy) * (1.0 - smoothstep(1.1, 1.5, backBy)) * (1.0 - smoothstep(0.14, 0.3, aside));
    // Orange-yellow for a ball behind it, orange from two and a half balls on; and orange at once out at the sides. Pale yellow is left to the one tongue.
    float cap = mix(0.65, 0.47, smoothstep(0.8, 2.6, backBy)) * mix(1.0, 0.72, smoothstep(0.3, 0.9, aside));
    // The whole flame is taken down by it and keeps its own fall from root to tip, so the tips stay dark red.
    heat = mix(heat, heat * max(cap, zone), cm);
    // The edge is soft, and softer on a tongue that comes at the camera, which is large in the picture.
    // The comet's tongues end in a harder edge, so their dark red tips are solid and stand on a pale ground.
    a = smoothstep(0.0, mix(mix(0.5, 0.36, smoothstep(0.2, 0.8, vFore)) + 0.45 * far, 0.2, cm * uEdge), dens);
    // The coal-sized fire of a slow ball (the kit's uLittle, T67 c): orange at its root and solid, no white and no pale yellow in it, so that it
    // reads as fire on a pale ground too.
    heat = mix(heat, min(heat, 0.5) + 0.12 * root, uLittle * (1.0 - steel));
    a = mix(a, min(1.0, a * 1.8), uLittle * (1.0 - steel));
    rgb = steel > 0.5 ? ramp(uSteel, heat) : ramp(uClear, heat);
    // White only in the small heart at the ball.
    float heart = smoothstep(0.66, 0.98, bare) * (1.0 - smoothstep(0.05, 0.3, age)) * (1.0 - smoothstep(0.1, 0.45, y));
    // The head of the comet: the flames that hug the clear ball are white-hot, so its rim is the brightest thing on the table.
    // It is torn by the flames' own noise and reaches out unevenly, so it is no ring.
    float head = (1.0 - smoothstep(uBerth.x, uBerth.x * (1.15 + 0.75 * lick), off)) * (1.0 - smoothstep(0.0, 0.3, tail)) * smoothstep(0.1, 0.4, dens) * smoothstep(0.25, 0.7, lick) * uGuard * (1.0 - steel);
    // The comet of the last shot: all the fire near its head is white-hot.
    head = max(head, uComet * cw * smoothstep(0.25, 0.7, bare) * (1.0 - smoothstep(0.0, 0.14, tail)) * (1.0 - steel));
    // The comet's one white tongue hangs on the ball: whitest at the rim, gone a ball behind it, so no white patch stands loose in the tail.
    float hung = cm * zone * smoothstep(0.15, 0.55, dens) * (1.0 - smoothstep(0.45, 1.1, backBy)) * 0.85;
    rgb = mix(rgb, vec3(1.5, 1.5, 1.4), max(max(heart, head * 0.9) * (1.0 - steel) * mix(1.0, zone * (1.0 - smoothstep(0.6, 1.1, backBy)), cm), hung) * (1.0 - uLittle * (1.0 - steel)));
    rgb *= mix(1.0, uSteelDim, steel);
    // Only the first third of the tail is solid; the rest thins to nothing.
    a *= mix(0.85, 1.0, smoothstep(0.1, 0.5, heat)) * level * (1.0 - mix(0.55 * tail * tail, 0.95 * smoothstep(0.33, 1.0, tail), uCrowd));
    // A comet tongue's twin of soot: the same flame a little larger, drawn dark before all the flames, so each tongue has a thin sooty edge where it stands on a pale ground.
    rgb = mix(rgb, vec3(0.05, 0.032, 0.026), twin);
    rgb *= a;
  } else if (kind < 2.5) {
    // An ember: a bright streak with a solid heart, dying red.
    float d = 1.0 - length(vec2(vUv.x, (vUv.y * 2.0 - 1.0)));
    float core = smoothstep(0.0, 0.6, d);
    vec3 hot = steel > 0.5 ? mix(uSteel[3], uSteel[1], age) : mix(uClear[3], uClear[1], age);
    float fade = (1.0 - smoothstep(0.55, 1.0, age)) * level;
    rgb = hot * core * fade;
    a = smoothstep(0.35, 0.8, d) * fade;
  } else if (kind > 3.5 && kind < 4.5) {
    // Steam: a ragged white puff, thick when young, thinning as it spreads.
    vec2 q = vec2(vUv.x, vUv.y * 2.0 - 1.0);
    float n = fbm(q * 1.5 + seed * 37.0 + vec2(0.0, -uTime * 0.8));
    float d = 1.0 - length(q) - n * 0.6;
    a = smoothstep(0.0, 0.6, d) * level * smoothstep(0.0, 0.08, age) * (1.0 - smoothstep(0.2, 1.0, age));
    rgb = vec3(0.6, 0.62, 0.64) * (0.7 + 0.7 * n) * mix(1.0, 0.25, uDark) * a;
  } else if (kind > 4.5 && kind < 5.5) {
    // A spark or a star: a streak in its own colour (the last three numbers) with a solid white-hot heart, so it holds on a bright table too.
    float d = 1.0 - length(vec2(vUv.x, (vUv.y * 2.0 - 1.0)));
    float core = smoothstep(0.0, 0.6, d);
    float twinkle = 0.75 + 0.25 * sin(uTime * 43.0 + seed * 90.0);
    float fade = level * twinkle;
    rgb = mix(vQ.yzw, vec3(1.5, 1.45, 1.3), smoothstep(0.55, 0.9, d) * (1.0 - age)) * core * fade;
    a = smoothstep(0.3, 0.75, d) * fade;
  } else if (kind > 5.5 && kind < 6.5) {
    // A sheet of paper: a white leaf with a few lines of grey writing, seen more or less edge on as it tumbles.
    float x = vUv.x; float y = vUv.y;
    float inside = step(abs(x), 0.92) * step(0.04, y) * step(y, 0.96);
    float lines = step(0.5, fract(y * 9.0 + seed * 3.0)) * step(abs(x + 0.1), 0.62) * step(0.14, y) * step(y, 0.86);
    float shade = vQ.y * (0.82 + 0.18 * fbm(vec2(x, y) * 1.3 + seed * 11.0));
    a = inside * level;
    rgb = uPaper * shade * (1.0 - 0.3 * lines) * mix(1.0, 0.12, uDark) * a;
  } else if (kind > 6.5 && kind < 7.5) {
    // A piece of a bolt: a white-hot thread with a solid heart inside a ragged blue-white sheath.
    float x = abs(vUv.x);
    float n = fbm(vec2(vUv.y * 3.0 + seed * 17.0, uTime * 31.0));
    float core = 1.0 - smoothstep(0.1, 0.26 + 0.12 * n, x);
    float glow = pow(max(0.0, 1.0 - x), 2.5) * (0.6 + 0.8 * n);
    float ends = smoothstep(0.0, 0.05, vUv.y) * (1.0 - smoothstep(0.95, 1.0, vUv.y));
    a = core * level;
    rgb = (vec3(1.6, 1.6, 1.7) * core + uBolt * glow * (1.0 - core) * mix(0.75, 1.0, ends)) * level;
  } else if (kind > 12.5) {
    // A drop of coffee: a thin dark thread of liquid drawn out along its flight, pointed at both ends, solid at its heart and amber at its edge where the coffee is thin, so it reads on a bright floor and on a white lid. No glint: a bright dot on a brown bead reads as an eye.
    vec2 q = vec2(vUv.x, vUv.y * 2.0 - 1.0);
    float n = fbm(vec2(q.x * 1.3, q.y * 0.6) + seed * 23.0);
    float d = 1.0 - abs(q.x) / max(0.05, pow(1.0 - q.y * q.y, 0.7)) - 0.25 * n;
    a = smoothstep(0.0, 0.35, d) * level;
    float heart = smoothstep(0.1, 0.5, d);
    rgb = mix(vQ.yzw * vec3(2.4, 2.3, 1.8), vQ.yzw, heart) * a;
  } else if (kind > 11.5) {
    // The bloom behind the standing ball: white-gold, a soft uneven light that sits above and behind the ball (its middle vQ.z ball radii over the ball's), with no outline and no closed shape. It does not follow the ball's outline: there is none of it beside or under the ball, and nothing of it is drawn over the ball itself.
    vec2 q = vec2(vUv.x, vUv.y * 2.0 - 1.0) * vQ.w;
    float r = length(q);
    vec2 c = q - vec2(0.0, vQ.z);
    float n = fbm(q * 1.3 + vec2(seed * 9.0, -uTime * 0.7));
    float fall = 1.0 - smoothstep(0.0, (vQ.w - vQ.z - 0.05) * (0.55 + 0.45 * n), length(c * vec2(0.85, 1.0)));
    float body = fall * fall * (0.5 + n) * smoothstep(-0.2, 0.7, q.y);
    a = clamp(body, 0.0, 1.0) * smoothstep(0.92, 1.0, r) * level * 0.9;
    rgb = mix(vec3(1.5, 0.95, 0.35), vec3(1.6, 1.4, 0.9), fall * fall) * a;
  } else if (kind > 10.5) {
    // The corona of the ball with the arrow: its own fire hugging it, white-gold, torn by the noise of the flames, taller above the ball than under it, never an even ring. Solid where it is thick, so it shows on a bright table, and it is the brightest thing round any ball.
    vec2 q = vec2(vUv.x, vUv.y * 2.0 - 1.0) * vQ.w;
    float r = length(q);
    vec2 way = q / max(r, 0.001);
    // Broken arcs of flame of unequal length, never a closed round: the side the ball travels toward (the top of it when it stands) is the brightest, and the third of the round opposite it carries nothing at all.
    vec2 fav = normalize(mix(vec2(0.0, 1.0), vGo, vQ.z) + vec2(0.0, 0.0001));
    // HELD (the option held of burn; the slot is 0 on every other call): he does not travel, so nothing is favoured but one shoulder, and the
    // flame stands on that side and over his top alone: the other side of his rim is bare, it is never an even crown.
    if (steel > 0.5) fav = normalize(vec2(-0.62, 1.0));
    float front = dot(way, fav);
    // Each arc is a flame that bends as it leaves the ball, not a ray: the further out, the more the noise is read from a turned direction.
    float lookDown = smoothstep(${SOFT.down[0].toFixed(2)}, ${SOFT.down[1].toFixed(2)}, vDown);
    float bend = (r - 1.0) * 1.1 * sin(atan(way.y, way.x) * 3.0 + uTime * 2.3 + seed * 9.0);
    vec2 wv = vec2(way.x * cos(bend) - way.y * sin(bend), way.x * sin(bend) + way.y * cos(bend));
    float arcs = fbm(wv * 1.9 + vec2(seed * 13.0 + uTime * 0.35, -uTime * 0.5));
    float fine = fbm(wv * 3.4 + vec2(seed * 3.0, -uTime * 1.9));
    float lobe = fbm(vec2(wv.x * 2.4 + seed * 13.0, wv.y * 1.1 - uTime * 1.4));
    float gate = smoothstep(0.5, 0.62, arcs + 0.11 * front + 0.2 * (fine - 0.5)) * smoothstep(-0.5, -0.2, front) * mix(1.0, smoothstep(0.05, 0.6, front), step(0.5, steel));
    float bright = 0.5 + 0.6 * smoothstep(-0.2, 0.9, front);
    float reach = 1.0 + (vQ.w - 1.0) * gate * (0.2 + 1.5 * lobe * lobe + 0.6 * (fine - 0.5)) * (0.5 + 0.5 * bright);
    float there = smoothstep(1.02, 1.25, reach);
    float d = clamp((reach - r) / max(reach - 1.0, 0.001), 0.0, 1.0);
    float n2 = fbm(vec2(q.x * 4.6 + seed * 7.0, q.y * 2.6 - uTime * 3.4));
    float dens = d - n2 * (0.25 + 0.75 * (1.0 - d));
    float inner = smoothstep(0.9, 1.0, r);
    // A soft bloom: thick only at its heart, thinning to nothing outward with no edge to it.
    a = smoothstep(0.0, 0.85, dens) * inner * there * level * 0.8 * min(1.0, bright + 0.2);
    // With the option kitfx.soft, and only as far as the lens looks down on the table, the thick of it is the tail's orange gold and not
    // white gold (SOFT.warm): from above it lay on the floor as a cream patch beside an orange tail and read as a second thing. The option
    // kitfx.warm does the same from any lens, by its share (T127 bn: seen from behind him it stood over him as a cream fan paler than his fire).
    vec3 thick = mix(vec3(1.65, 1.45, 0.95), vec3(${SOFT.warm[0].toFixed(2)}, ${SOFT.warm[1].toFixed(2)}, ${SOFT.warm[2].toFixed(2)}), max(uSoft * lookDown, uWarm));
    // The option kitfx.skirt (T130 k 3; 1 on every call that leaves it out, and then nothing here changes): the faint light added round the
    // flames is gated by the same bent arcs as they are, and on a dark ground behind him its gate showed as dim ochre folds with dark creases,
    // a scalloped ring round his rim. By the share that is taken away it ends close to his rim (SKIRT.ends), so only the flames stand there.
    rgb = mix(vec3(1.4, 0.6, 0.12), thick, smoothstep(0.25, 0.85, dens) * min(1.0, bright)) * a + vec3(1.2, 0.75, 0.25) * exp(-max(0.0, r - 1.0) * 2.6) * inner * level * 0.45 * there * (0.3 + lobe) * bright * mix(1.0 - smoothstep(${SKIRT.ends[0].toFixed(2)}, ${SKIRT.ends[1].toFixed(2)}, r), 1.0, uSkirt);
    // The option kitfx.soft (T127 vv; 0 on every call that leaves it out, and then nothing here changes): seen from above, this piece lay on
    // the floor round him as a pale patch with an outline of its own, an arc where the plane's fade took it and two straight sides where its
    // arcs end. With the option its light falls to nothing by its distance from his middle, well inside its square: from a low lens only the
    // faint skirt beyond SOFT.low goes; the more the lens looks down on the table, the closer to his rim it ends (SOFT.high).
    float fallOut = 1.0 - smoothstep(mix(${SOFT.low[0].toFixed(2)}, ${SOFT.high[0].toFixed(2)}, lookDown), mix(${SOFT.low[1].toFixed(2)}, ${SOFT.high[1].toFixed(2)}, lookDown), r);
    // And as far as the lens looks down, its weak side goes (SOFT.side, by how far a place lies round from the favoured side): from above the
    // thin ends of the arcs there lay at his rim as pale combed rays with no orange in them, which read as a fault and not as fire.
    float softened = mix(1.0, fallOut, uSoft) * mix(1.0, smoothstep(${SOFT.side[0].toFixed(2)}, ${SOFT.side[1].toFixed(2)}, front), uSoft * lookDown);
    a *= softened;
    rgb *= softened;
  } else if (kind > 9.5) {
    // The light of its fire on a steel ball while the lamps are out: its edge shines on the side of the fire, unevenly, with one glint, so it reads as a ball of steel and not as a black disc.
    vec2 q = vec2(vUv.x, vUv.y * 2.0 - 1.0);
    float r = length(q);
    float nz = sqrt(max(0.0, 1.0 - r * r));
    vec2 lit = normalize(vec2(sin(seed * 6.283) * 0.7, 1.0));
    float side = 0.5 + 0.5 * dot(q / max(r, 0.001), lit);
    float n = fbm(q * 2.3 + seed * 17.0 + vec2(0.0, -uTime * 1.1));
    float edge = pow(1.0 - nz, 1.5) * (0.4 + 0.6 * side * side) * (0.6 + 0.8 * n);
    vec2 g = q - lit * 0.5;
    float glint = exp(-dot(g, g) * 34.0) * (0.75 + 0.25 * sin(uTime * 31.0 + seed * 50.0));
    float disc = 1.0 - smoothstep(0.94, 1.0, r);
    rgb = (uSteel[2] * edge * 2.3 + vec3(1.2, 0.95, 0.6) * glint) * level * disc;
    a = 0.0;
  } else if (kind > 8.5) {
    // A stretch of wire the fire has passed: hot metal, brightest along its middle and soft at its sides and ends, uneven along its length, so the pieces run into one glowing wire and no piece is a painted bar.
    float x = abs(vUv.x);
    float n = fbm(vec2(vUv.y * 2.3 + seed * 31.0, seed * 7.0 + uTime * 1.3));
    float core = pow(max(0.0, 1.0 - x), 1.6) * smoothstep(0.0, 0.3, vUv.y) * (1.0 - smoothstep(0.7, 1.0, vUv.y)) * (0.55 + 0.75 * n);
    // Fresh behind the ball it is yellow-hot for a moment and shows through the flames; then orange, then dull red, then gone.
    float cool = vQ.z;
    vec3 warm = steel > 0.5 ? uSteel[2] : uClear[2];
    vec3 hot = mix(mix(uRail, warm * vec3(1.0, 0.55, 0.3), pow(cool, 3.0)), warm, pow(cool, 14.0));
    float show = smoothstep(0.0, 0.04, 1.0 - cool) * smoothstep(0.0, 0.35, cool);
    a = clamp(core * 1.5, 0.0, 1.0) * show * level * 0.75;
    rgb = hot * core * 1.5 * show * level * (0.85 + 0.15 * sin(uTime * 23.0 + seed * 40.0));
  } else if (kind > 7.5) {
    // A flash: soft uneven light in its own colour, added to the picture.
    vec2 q = vec2(vUv.x, vUv.y * 2.0 - 1.0);
    float n = fbm(q * 1.3 + seed * 9.0 + vec2(0.0, -uTime * 1.4));
    float d = max(0.0, 1.0 - length(q) * (0.85 + 0.4 * n));
    rgb = vQ.yzw * d * d * level;
    a = 0.0;
  } else {
    // Heat: soft uneven light round the fire, added to the picture. It shows where the picture is dark.
    vec2 q = vec2(vUv.x, vUv.y * 2.0 - 1.0);
    float n = fbm(q * 1.3 + seed * 9.0 + vec2(0.0, -uTime * 1.4));
    float d = max(0.0, 1.0 - length(q) * (0.85 + 0.4 * n));
    // A roof's bed hands 1 in its last number, and 1 to 2 as its fire dies down to embers (eb 0 to 1): dark red then, no yellow heart.
    float eb = clamp(vQ.w - 1.0, 0.0, 1.0);
    float one = min(vQ.w, 1.0);
    rgb = mix(steel > 0.5 ? uSteel[2] : uClear[2], vec3(0.9, 0.13, 0.02), eb) * d * d * vQ.z * level;
    // Over a roof that burns black the bed's light is taken down where the lens looks down onto the deck (vP.y, how much, is 0 on every other piece of heat), or it would wash the black out; a low lens sees no deck and keeps the whole glow.
    rgb *= 1.0 - vP.y * one * smoothstep(${CHAR.down[0]!.toFixed(3)}, ${CHAR.down[1]!.toFixed(3)}, vDown);
    a = 0.0;
    // The bed of a roof fire, seen from above: a solid ragged patch, yellow in its heart and dark red at its edge, since light that is only added does not show on a bright roof.
    float solid = one * smoothstep(0.45, 0.8, vDown);
    float laid = smoothstep(0.28, 0.6, d - 0.25 * fbm(q * 3.1 + seed * 23.0 + vec2(0.0, -uTime * 2.2))) * level * solid * 0.9;
    rgb = rgb * (1.0 - laid) + ramp(uSteel, (0.15 + 0.85 * smoothstep(0.3, 0.9, d)) * (1.0 - 0.72 * eb)) * laid;
    a = laid;
  }
  // The ball with the arrow stays clear of it all.
  // With the option kitfx.back no flame is drawn inside his rim and none shows through his glass.
  float front = smoothstep(mix(uBerth.x, uBackRim.x, uBack.x), mix(uBerth.y, uBackRim.y, uBack.x), off);
  float behind = smoothstep(0.0, uBerth.x, vHero.z - vView.z) * uBehind * (1.0 - uBack.x);
  float keep = kind > 10.5 && kind < 12.5 ? 1.0 : mix(1.0, max(front, behind), uGuard);
  // In the comet the ball's rim is seen all the way round: its fire is thin where it crosses the rim.
  float cmk = kind > 0.5 && kind < 1.5 ? clamp(cw, 0.0, 1.0) : 0.0;
  // Less thin in the white tongue straight behind the ball, which must hang on the rim; the dark line below keeps the rim there.
  vec3 relH = vView - vHero;
  vec3 wyH = normalize(vWay + vec3(0.0, 0.0, 0.00001));
  float backH = -dot(relH, wyH) / uBall;
  float tongueH = smoothstep(0.0, 0.35, backH) * (1.0 - smoothstep(0.14, 0.3, length(relH - wyH * dot(relH, wyH)) / uBall));
  keep = min(keep, mix(1.0, mix(mix(0.22, 0.6, tongueH), 1.0, smoothstep(uBerth.x * 1.12, uBerth.x * 1.6, off)), cmk * uGuard));
  // And nothing of it stands ahead of the ball in the way it goes, save a thin hot rim: no fin on the leading side.
  vec3 fore = ray * dot(ray, vHero) - vHero;
  // The way it goes as the picture shows it: what of it points at the camera does not count.
  vec3 wayS = vWay - ray * dot(vWay, ray);
  float seen = length(wayS);
  float lead = dot(fore, wayS / max(seen, 0.0001)) / uBall;
  // From the first frames of the comet on, in full: the cut does not wait for the comet to grow.
  // The soot under the comet's tongues is cut the same way.
  float sootk = kind < 0.5 && vQ.w > 1.5 ? 1.0 : 0.0;
  keep = min(keep, mix(1.0, 1.0 - smoothstep(0.4, 0.5, lead), max(min(1.0, cmk * 8.0), sootk) * uGuard * smoothstep(0.15, 0.4, seen)));
  // A tongue's twin of soot ends at the ball's middle: no dark arc lies round the leading side of the ball.
  keep *= 1.0 - twin * smoothstep(-0.05, 0.3, lead) * uGuard * smoothstep(0.15, 0.4, seen);
  // Where the comet's fire lies under the ball's rim, a thin dark line just inside the rim keeps the rim readable: only as strong as the fire there, so it is no ring.
  float cut = 1.0 - smoothstep(0.4, 0.5, lead) * smoothstep(0.15, 0.4, seen);
  float line = smoothstep(uBall * 0.41, uBall * 0.445, off) * (1.0 - smoothstep(uBall * 0.485, uBall * 0.52, off)) * cmk * (1.0 - twin) * uGuard * smoothstep(0.08, 0.45, a) * uRim * cut;
  // NOTHING IS CUT BY ITS OWN PLANE (T113 e, g): every piece fades to nothing before the edge of the plane it is drawn on, on every side. A sheet
  // of paper and a piece of a bolt are left: the one has straight edges of its own, the other joins its neighbour end to end.
  float ex = abs(vUv.x), ey = abs(vUv.y * 2.0 - 1.0);
  float rounded = kind > 9.5 || (kind > 2.5 && kind < 4.5) || (kind > 7.5 && kind < 8.5) ? 1.0 : 0.0;
  float plane = mix((1.0 - smoothstep(0.78, 0.98, ex)) * (1.0 - smoothstep(0.9, 0.99, ey)), 1.0 - smoothstep(0.78, 0.98, length(vec2(ex, ey))), rounded);
  if ((kind > 5.5 && kind < 7.5) || (kind > 8.5 && kind < 9.5) || kind > 12.5) plane = 1.0;
  // And no piece is cut by the floor he rolls on: it fades to nothing in the last fifth of a ball over it.
  plane *= smoothstep(0.0, 0.2, vHigh);
  keep *= plane; line *= plane;
  // The option kitfx.pale (0 on every call that leaves it out, and then nothing here changes): by its share every piece of flame, smoke, ember,
  // spark, heat and glow ends at his rim as the lens sees it, so his glass keeps its own colour. Paper, bolts, wires, steam and coffee are left.
  if (uPale > 0.0) {
    float fiery = (kind > 3.5 && kind < 4.5) || (kind > 5.5 && kind < 7.5) || (kind > 8.5 && kind < 9.5) || kind > 12.5 ? 0.0 : 1.0;
    float outside = mix(1.0, smoothstep(uBall * ${PALE.rim[0]}, uBall * ${PALE.rim[1]}, off), uPale * fiery);
    keep *= outside; line *= outside;
  }
  gl_FragColor = vec4(rgb * keep * (1.0 - line) + vec3(0.07, 0.04, 0.025) * line, a * keep + line * (1.0 - a * keep));
}`

// The scorch trail in the scene (T101 a): how wide a piece of it is, least and most, in balls (the whole piece: a third of his glass at most); how far
// a piece strays from his way; how long its cinders glow, in seconds, and at what share of the old glow.
// `every`: the way between two points is filled with a piece every so many balls; `join`: two points farther apart than this are not joined.
const KIT_TRAIL = { wide: [0.26, 0.33] as [number, number], stray: 0.05, glow: 0.25, hot: 0.5, every: 0.16, join: 2 }
// The short trail (fx.scorch's field burn, T124 m): the share of its width that is left at its far end. Never above 1: T101 a holds its width.
const KIT_BURN = { thin: 0.35 }
// The soft trail (fx.scorch's field soft): how dark a smudge's middle is beside a hard piece's; with the short trail, the power its paling
// toward the far end is raised to at soft 1, so it dies sooner behind him.
const KIT_SOFT = { deep: '0.9', fade: 1.4 }
// The gathered crown (kitfx.back): its tongues are born from `up` of the way to the top of his glass, `out` times as far from his middle (at his
// rim, not inside his glass), and splay `close` less; a small fire's tongues there are at least `size` of their own and `fat` times as wide, so
// that what rises over his rim is one flame and not a row of tips.
const BACK_GATHER = { up: 0.93, close: 0.9, out: 1.5, size: 0.8, fat: 1.5 }
// Where the clear ball's own light stands: so many balls back along his way, so far over his middle there (FIRE.lightHigh over him while he stands).
const LIGHT_BACK = { back: 1.5, high: 0.25 }
interface Built { mesh: THREE.Mesh; geo: THREE.InstancedBufferGeometry; at: Float32Array; axis: Float32Array; p: Float32Array; q: Float32Array; mat: THREE.ShaderMaterial }
const made = new WeakMap<THREE.Object3D, Built>()

function build(group: THREE.Object3D, MOST = BALLS * EACH, name = 'pinfx-fire', order = 7, store = made): Built {
  const geo = new THREE.InstancedBufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3))
  geo.setIndex([0, 1, 2, 0, 2, 3])
  const at = new Float32Array(MOST * 3)
  const axis = new Float32Array(MOST * 3)
  const p = new Float32Array(MOST * 4)
  const q = new Float32Array(MOST * 4)
  geo.setAttribute('aAt', new THREE.InstancedBufferAttribute(at, 3))
  geo.setAttribute('aAxis', new THREE.InstancedBufferAttribute(axis, 3))
  geo.setAttribute('aP', new THREE.InstancedBufferAttribute(p, 4))
  geo.setAttribute('aQ', new THREE.InstancedBufferAttribute(q, 4))
  geo.instanceCount = 0
  const vec = (c: [number, number, number]): THREE.Vector3 => new THREE.Vector3(c[0], c[1], c[2])
  const mat = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms: { uNear: { value: new THREE.Vector3(0, 1, 0) }, uTime: { value: 0 }, uLittle: { value: 0 }, uHero: { value: new THREE.Vector3() }, uFloor: { value: new THREE.Vector2(0, 0) }, uBerth: { value: new THREE.Vector2(FIRE.hero[0]! * BALL / 2, FIRE.hero[1]! * BALL / 2) }, uGuard: { value: 0 }, uBehind: { value: FIRE.heroBehind }, uBack: { value: new THREE.Vector4(0, 0, 0.1, 0.45) }, uBackRim: { value: new THREE.Vector2(BALL / 2, BALL) }, uSoft: { value: 0 }, uWarm: { value: 0 }, uSkirt: { value: 1 }, uPale: { value: 0 }, uClear: { value: FLAME_CLEAR.map(vec) }, uSteel: { value: FLAME_STEEL.map(vec) }, uRoot: { value: vec(ROOT_CLEAR) }, uSmokeLit: { value: vec(FIRE.smokeLit as [number, number, number]) }, uSmokeGrey: { value: vec(FIRE.smokeGrey as [number, number, number]) }, uPaper: { value: vec(STORM.paper as [number, number, number]) }, uBolt: { value: vec(STORM.colour as [number, number, number]) }, uDark: { value: 0 }, uComet: { value: COMET.hot }, uRail: { value: vec(RAIL.colour as [number, number, number]) }, uSteelDim: { value: FIRE.steelDim }, uCrowd: { value: 0 }, uLean: { value: 0 }, uOver: { value: FIRE.over * BALL }, uBall: { value: BALL }, uFoam: { value: vec(CUP.foam as [number, number, number]) }, uRim: { value: COMET.rimLine }, uTall: { value: FIRE.screen }, uColumn: { value: new THREE.Vector3(TOWN.columnClose[0]!, TOWN.columnClose[1]!, TOWN.columnThin) }, uEdge: { value: COMET.edgeHard }, uWay: { value: new THREE.Vector3() } },
    transparent: true,
    depthWrite: false,
    depthTest: true,
    side: THREE.DoubleSide,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.OneFactor,
    blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    toneMapped: false
  })
  const mesh = new THREE.Mesh(geo, mat)
  mesh.name = name
  mesh.frustumCulled = false
  mesh.renderOrder = order
  mesh.userData.order = order
  mesh.visible = false
  group.add(mesh)
  const b: Built = { mesh, geo, at, axis, p, q, mat }
  store.set(group, b)
  return b
}

// The zone a place is drawn in: its own when that is a tier, otherwise the nearest tier.
const tiers = zones.filter((z) => z.tier >= 0)
function home(pageY: number): string {
  const id = zoneAt(pageY)
  if (tiers.some((z) => z.id === id)) return id
  return (pageY < tiers[0]!.top ? tiers[0]! : tiers[tiers.length - 1]!).id
}

const span = (r: number[], u: number): number => r[0]! + (r[1]! - r[0]!) * u
const P: [number, number, number] = [0, 0, 0]
const B: [number, number, number] = [0, 0, 0]

// Where the ball was `age` seconds ago in the zone's frame, read off the way it came (`v` from its fifth number on), into `to`.
function along(path: Float32Array, age: number, to: [number, number, number]): void {
  const f = Math.max(0, Math.min(TRACK.points - 1.001, age * TRACK.hz))
  const i = Math.floor(f)
  const k = f - i
  for (let c = 0; c < 3; c++) to[c] = path[i * 3 + c]! + (path[(i + 1) * 3 + c]! - path[i * 3 + c]!) * k
}
const path = new Float32Array(TRACK.points * 3)
const far = new Float32Array(TRACK.points)

// The fires of the balls that are in this zone. The answer is where each stands and how strongly it shines, for the light it throws on the floor.
function fire(group: THREE.Object3D, z: Zone, ctx: RealContext): number[][] {
  let b = made.get(group)
  const fires: Shape[] = []
  for (let ball = 0; ball < BALLS; ball++) {
    const s = ctx.byId.get(`kitfx.fire.${ball}`)
    if (s && s.v && s.v.length >= 5 + TRACK.points * 3 && (s.v[0]! > 0 || s.v[4]! > 0) && home(s.y) === z.id) fires.push(s)
  }
  if (fires.length === 0) {
    // No fire in this tier on this moment: its piece is not drawn and its clock is the frame's own, so the floor's cinders, which flicker by this
    // clock (poseFire), never read one left over from an earlier draw. A picture is then the same drawn alone and drawn after any other.
    if (b) {
      b.mesh.visible = false
      b.mat.uniforms.uTime!.value = ctx.time
    }
    return []
  }
  if (!b) b = build(group)
  const layers: number[][] = [[], [], [], []]
  let n = 0
  const put = (layer: number, x: number, y: number, zz: number, ax: number, ay: number, az: number, wide: number, age: number, seed: number, kind: number, level: number, steel: number, extra: number, more = 0): void => {
    if (n >= MOST) return
    b!.at.set([x, y, zz], n * 3)
    b!.axis.set([ax, ay, az], n * 3)
    b!.p.set([wide, age, seed, kind], n * 4)
    b!.q.set([level, steel, extra, more], n * 4)
    layers[layer]!.push(n, age - top)
    n++
  }
  // While steel balls burn too it is the riot: every tail is cut short.
  // The option `kitfx.cheap` (a scene's own; the old film never gives it): a cheap fire for a rough pass. [every which tongue is drawn, smoke, embers, the true light, the pools on the floor, how much wider a tongue is, how much of the gusts stands]
  const cheap = ctx.byId.get('kitfx.cheap')?.v ?? [1, 1, 1, 1, 1, 1, 1]
  const dark = ctx.byId.get('kitfx.dark')?.v?.[0] ?? 0
  const crowd = Math.min(1, fires.reduce((sum, s) => sum + (Math.round(s.v![1]!) === 0 ? 0 : s.v![0]!), 0))
  const keep = 1 - (1 - FIRE.riotKeep) * crowd
  let time = 0
  let guard = false
  // The clear ball's fire is drawn after the steel balls', so it lies over theirs.
  let top = 0
  const pools: number[][] = []
  for (const s of fires) {
    const v = s.v!
    const level = v[0]!
    const ball = Math.round(v[1]!)
    const steel = ball === 0 ? 0 : 1
    time = v[2]!
    const since = v[3]!
    for (let j = 0; j < TRACK.points; j++) path.set(local(z, v[5 + j * 3]!, v[6 + j * 3]!, v[7 + j * 3]!), j * 3)
    top = ball === 0 ? 10 : 0
    // How far back along its way the ball was, for each film frame: no tongue of the tail lies farther back than the comet is long.
    far[0] = 0
    for (let j = 1; j < TRACK.points; j++) far[j] = far[j - 1]! + Math.hypot(path[j * 3]! - path[j * 3 - 3]!, path[j * 3 + 1]! - path[j * 3 - 2]!, path[j * 3 + 2]! - path[j * 3 - 1]!)
    if (ball === 0) {
      guard = true
      b.mat.uniforms.uHero!.value.set(path[0]!, path[1]!, path[2]!)
      // The floor under him, in the tier's own frame (its floor is 0 there): told to the pieces while he is on it or over it, not under it (the pipe).
      ;(b.mat.uniforms.uFloor!.value as THREE.Vector2).set(0, path[2]! >= BALL * 0.35 ? 1 : 0)
    }
    const burst = Math.max(0, 1 - since / FIRE.burst)
    // When the ball catches fire all its tongues are there at once, at the place it caught it: the burst.
    const reach = since + FIRE.life * 2
    const smoulder = level > 0 ? 0 : v[4]!
    const comet = level > 0 ? v[4]! : 0
    // How fast the ball goes now, in balls a second: a slow ball's fire is short and upright, a fast ball's a long tail.
    along(path, 0, P)
    along(path, 3 / TRACK.hz, B)
    const went = Math.hypot(B[0] - P[0], B[1] - P[1], B[2] - P[2]) * TRACK.hz / 3 / BALL
    // The clear ball's fire is taken down before it comes to a stand (the shape `kitfx.calm`), and when it leaves a stand its fire grows back over `CALM.ease` film frames: no jump.
    let quiet = 1
    if (ball === 0) {
      let stood = TRACK.points
      for (let j = 0; j < CALM.ease + 1; j++) {
        if (Math.hypot(path[j * 3]! - path[j * 3 + 3]!, path[j * 3 + 1]! - path[j * 3 + 4]!, path[j * 3 + 2]! - path[j * 3 + 5]!) * TRACK.hz / BALL < CALM.still) { stood = j; break }
      }
      const eased = Math.min(1, stood / (CALM.ease + 1))
      quiet = (1 - (ctx.byId.get('kitfx.calm')?.v?.[0] ?? 0)) * eased * eased
    }
    const fast = Math.min(1, went / FIRE.fast) * quiet
    const lives = FIRE.slowLife + (1 - FIRE.slowLife) * fast
    // A ball at rest burns low: its fire stands about 1.2 balls high, behind and round it.
    // The option `kitfx.little` (the kit's: his fire follows his speed, T67 c): 0 the fire as it was; at 1 it is a coal no larger than he: no tail is left
    // behind him and the tongues that stand on his glass are this share of their size (the second number).
    const slow = ball === 0 && level > 0 ? ctx.byId.get('kitfx.little')?.v : undefined
    const little = slow ? Math.max(0, Math.min(1, slow[0]!)) : 0
    const tiny = 1 - (1 - (slow?.[1] ?? 0.4)) * little
    // The option `kitfx.back` (see below, where the maker's own cut is set): 1 while it is given for the clear ball.
    const backOn = ball === 0 && (ctx.byId.get('kitfx.back')?.v?.[0] ?? 0) > 0 ? 1 : 0
    if (ball === 0) b!.mat.uniforms.uLittle!.value = little
    const low = (FIRE.restTall + (1 - FIRE.restTall) * fast) * tiny
    // The option `kitfx.body` (a scene's own; the old film never gives it): in the air the clear ball's fire is ONE body streaming back along its way. [how much, how long in balls, half width at the ball and at the tail's end, how long a piece, how many pieces, how far aside, how much it climbs, how far the crown is laid back, the share of the ball's depth from the lens at which it is gone and at which it is whole, how old the piece at the ball is (0 white-hot), smoke kept, embers kept]
    const body = ball === 0 && level > 0 && comet === 0 ? ctx.byId.get('kitfx.body')?.v : undefined
    const bodied = body ? Math.max(0, Math.min(1, body[0]!)) : 0
    // The option `kitfx.tail` (the kit's, T112 k, T114 h: no flame of his tail stands alone on the floor more than two balls behind him): no
    // tongue of the clear ball's tail is drawn farther back along his way than so many balls; they thin out over the last third before it.
    // The option `kitfx.held` (burn with held: true): he is held, and his fire is no crown round his rim: one flame off one shoulder and over his top.
    const heldBall = ball === 0 && (ctx.byId.get('kitfx.held')?.v?.[0] ?? 0) > 0
    const bow = ball === 0 ? Math.max(0, Math.min(1, ctx.byId.get('kitfx.bow')?.v?.[0] ?? 1)) : 1
    const tailMost = ball === 0 && level > 0 && comet === 0 ? (ctx.byId.get('kitfx.tail')?.v?.[0] ?? 0) * BALL : 0
    // The tongues.
    for (let i = 0; i < FIRE.flames && level > 0; i++) {
      // (The coal-sized fire keeps all the tongues of its crown in a rough pass too: they are few, and a third of them is no fire.)
      if (cheap[0]! > 1 && i % cheap[0]! !== 0 && !(little > 0.5 && !steel && chance(i, ball * 97 + 12) < FIRE.crown)) continue
      // A share of the tongues is the crown: it stays on the ball and stands up, so the ball is seen to burn from every side. The rest is the tail: left where the ball was, thinning and cooling to its end.
      if (steel && chance(i, ball * 97 + 41) > FIRE.steelShare) continue
      const crown = chance(i, ball * 97 + 12) < FIRE.crown
      const life = FIRE.life * (crown ? FIRE.crownLife : 1 + (COMET.life - 1) * comet) * (1 + FIRE.lifeVary * (chance(i, ball * 97 + 1) - 0.5))
      const u = time / life + chance(i, ball * 97 + 2)
      const cyc = Math.floor(u)
      const age = (u - cyc) * life
      const key = i + cyc * 131
      // A lick: a tongue of the tail that breaks free, is left behind when the rest has gone and dies a little later.
      const lick = !crown && chance(key, 18) < FIRE.licks
      // In the one body no loose tongue is left behind the ball: the tail is the body alone.
      if (bodied > 0 && !crown && chance(i, 219) < bodied) continue
      if (little > 0 && !crown && chance(i, 331) < little) continue
      const a01 = age / (life * (crown ? 1 : lives) * (lick ? FIRE.lickLife : 1))
      if (age > reach || a01 >= 1) continue
      if (!crown && !lick) {
        if (chance(key, 13) < FIRE.torn * a01 * a01) continue
        // The tail is uneven: the fire comes off the ball in gusts, so there are thick stretches and thin ones.
        const gust = chance(Math.floor((time - age) * FIRE.gustHz) + ball * 977, 16)
        if (chance(key, 17) < FIRE.gusts * gust * (cheap[6] ?? 1)) continue
      }
      // A tongue is never born before the ball was lit: the fire starts where the ball caught it.
      const back = Math.min(Math.max(0, since), crown ? age * FIRE.crownDrag : age)
      const behind = Math.max(far[Math.min(TRACK.points - 1, Math.round(back * TRACK.hz))]! / (span(FIRE.reach, crowd) * (steel ? FIRE.steelReach : 1) * BALL * (1 + 0.6 * comet)), a01 / keep)
      if (!crown && behind >= 1) continue
      if (tailMost > 0 && !crown && far[Math.min(TRACK.points - 1, Math.round(back * TRACK.hz))]! > tailMost * (0.67 + 0.33 * chance(key, 77))) continue
      // A steel ball's tail starts behind the ball, so the ball itself is seen.
      if (steel && !crown && far[Math.min(TRACK.points - 1, Math.round(back * TRACK.hz))]! < FIRE.steelClear * BALL) continue
      along(path, back, P)
      along(path, back + 2 / TRACK.hz, B)
      const bx = (B[0] - P[0]) * TRACK.hz / 2 * quiet
      const by = (B[1] - P[1]) * TRACK.hz / 2 * quiet
      const bz = (B[2] - P[2]) * TRACK.hz / 2 * quiet
      const speed = Math.hypot(bx, by, bz) / BALL
      const turn = chance(key, 3) * Math.PI * 2
      // On a fast ball no tongue is born on the side it goes toward: nothing sticks out ahead of the ball.
      if ((crown || a01 < 0.3) && fast > 0.3 && (Math.cos(turn) * bx + Math.sin(turn) * by) < -0.1 * Math.hypot(bx, by)) continue
      // With the option kitfx.back the crown of a ball that stands or goes slowly is ONE flame: its tongues are born together at the top of his
      // glass and rise as one, they do not stand round his rim as a ring of small flames. A fast ball's crown is laid back as before.
      const gather = backOn * (1 - fast) * (crown ? 1 : 0)
      const up = crown ? 0.3 + 0.7 * chance(key, 4) + gather * (BACK_GATHER.up + (1 - BACK_GATHER.up) * chance(key, 4) - 0.3 - 0.7 * chance(key, 4)) : chance(key, 4) * 1.1 - 0.1
      const flat = Math.sqrt(Math.max(0, 1 - Math.min(1, up) * Math.min(1, up)))
      const shell = FIRE.shell * BALL * (0.5 + 0.6 * chance(key, 5)) * (crown ? 1 + (BACK_GATHER.out - 1) * gather : 1 + 1.2 * a01)
      const rise = FIRE.climb * BALL * age * (0.5 + chance(key, 6)) * (crown ? 1.5 : 1) * low * (crown && body ? 1 - 0.8 * Math.min(1, bodied * (body[8] ?? 0)) : 1)
      const sway = Math.sin(time * FIRE.swayHz * 2 * Math.PI * (0.6 + 0.8 * chance(i, 7)) + chance(i, 8) * 6.3) * FIRE.sway * BALL * a01
      const x = P[0] + Math.cos(turn) * flat * shell + sway
      const y = P[1] + Math.sin(turn) * flat * shell
      const zz = P[2] + up * shell + rise
      // No two tongues are a size: many small, a few large.
      const big = chance(key, 9)
      const sized = span(FIRE.sizes, big * big)
      const grow = (0.45 + 0.55 * Math.sin(Math.PI * Math.min(1, 0.15 + a01 * 1.1))) * sized * (1 + FIRE.burstTall * burst) * (lick ? 0.7 : 1)
      const small = steel ? FIRE.steelSize : 1
      const long = FIRE.tall * BALL * grow * small * low * (1 + Math.min(FIRE.stretch, speed * FIRE.stretchBy) * (1 - (1 - FIRE.riotStretch) * crowd)) * (crown ? 1 + FIRE.crownFast * fast : 1) * Math.max(1, (BACK_GATHER.size * gather) / tiny)
      // In the one body the crown is laid back along the way the ball came: no torch stands on the ball.
      const laid = crown && body ? bodied * (body[8] ?? 0) : 0
      const lean = FIRE.lean * (crown ? FIRE.crownLean + (1 - FIRE.crownLean) * Math.min(1, laid) + Math.max(0, laid - 1) : 1)
      // The crown splays out from the ball, so the fire is seen round it from straight above too; more so in the burst of catching fire.
      const splay = (crown ? FIRE.splay * (1 - BACK_GATHER.close * gather) : FIRE.splay * 0.3) * (1 + FIRE.splayBurst * burst) * FIRE.climb * BALL
      let ax = bx * lean + (chance(key, 14) - 0.5) * FIRE.climb * BALL + Math.cos(turn) * splay
      let ay = by * lean + (chance(key, 15) - 0.5) * FIRE.climb * BALL + Math.sin(turn) * splay
      let az = bz * lean + FIRE.climb * BALL * (1 - 0.8 * Math.min(1, laid))
      const al = Math.hypot(ax, ay, az) || 1
      ax = (ax / al) * long
      ay = (ay / al) * long
      az = (az / al) * long
      const swell = 0.55 + 0.45 * Math.min(1, a01 * 5)
      const wide = span(FIRE.wide, a01) * swell * BALL * (0.6 + 0.4 * chance(key, 10)) * (0.55 + 0.45 * sized) * small * (1 + 0.2 * burst) * (1 + (COMET.wide - 1) * comet)
      // A tongue stretched by speed grows wider with it: a flame, not a spike.
      const fat = Math.max(wide, long / FIRE.slim) * (cheap[5] || 1) * Math.max(tiny, BACK_GATHER.size * gather) * (1 + (BACK_GATHER.fat - 1) * gather)
      put(1, x - ax * 0.18, y - ay * 0.18, zz - az * 0.18, ax, ay, az, fat, a01, chance(key, 11), 1, level, steel, crown ? 0 : Math.max(crowd * behind, lick ? Math.min(1, a01 * FIRE.lickLife) : a01), comet)
      // Each of the comet's tongues has a twin of soot, the same flame a little wider and longer: drawn before all the flames, it shows only where no flame covers it, so the fire has a thin dark ragged edge on a pale ground.
      if (comet > 0 && !steel && i % COMET.edgeEvery === 0) put(0, x - ax * 0.18 - ax * COMET.edgeOut, y - ay * 0.18 - ay * COMET.edgeOut, zz - az * 0.18 - az * COMET.edgeOut, ax * COMET.edgeLong, ay * COMET.edgeLong, az * COMET.edgeLong, fat * COMET.edgeWide, a01, chance(key, 11), 1, level * COMET.edgeDark, 0, crown ? 0 : Math.max(crowd * behind, lick ? Math.min(1, a01 * FIRE.lickLife) : a01), comet + 2)
    }
    // On the wire the clear ball's fire is one body of flame: broad tongues that overlap, laid along the way it came and sliding back from the ball to the tail, hottest at the ball and thinning to the tail's end.
    const ride = ball === 0 && level > 0 && comet === 0 ? (ctx.byId.get('kitfx.ride')?.v?.[0] ?? 0) : 0
    const R = bodied > 0 ? { pieces: Math.max(1, Math.min(BODY_MOST, Math.round(body![5] ?? RIDE.pieces))), long: body![1] ?? RIDE.long, wide: [body![2] ?? RIDE.wide[0]!, body![3] ?? RIDE.wide[1]!], tall: body![4] ?? RIDE.tall, spread: body![6] ?? RIDE.spread, rise: body![7] ?? RIDE.rise } : RIDE
    const flows = bodied > 0 ? bodied : ride
    if (flows > 0) {
      const flow = time * RIDE.flow
      const first = Math.floor(flow)
      for (let k = 0; k < R.pieces; k++) {
        const u = (k + flow - first) / R.pieces
        const key = first - k
        const want = (RIDE.clear + u * R.long) * BALL
        let j = 1
        while (j < TRACK.points - 1 && far[j]! < want) j++
        if (far[j]! < want) continue
        const back = (j - (far[j]! - want) / Math.max(far[j]! - far[j - 1]!, 0.000001)) / TRACK.hz
        if (back > since) continue
        along(path, back, P)
        along(path, back + 2 / TRACK.hz, B)
        const dx = B[0] - P[0]
        const dy = B[1] - P[1]
        const dz = B[2] - P[2]
        const dl = Math.hypot(dx, dy, dz) || 1
        const fl = Math.hypot(dx, dy) || 1
        const long = R.tall * BALL * (0.8 + 0.4 * chance(key, 201))
        const side = (chance(key, 202) - 0.5) * 2 * R.spread * BALL * (0.35 + 0.65 * u)
        const wide = span(R.wide, u) * BALL * (0.85 + 0.3 * chance(key, 203))
        put(1, P[0] - (dy / fl) * side, P[1] + (dx / fl) * side, P[2] + (chance(key, 204) - 0.4) * 0.3 * BALL, (dx / dl) * long, (dy / dl) * long, (dz / dl) * long + R.rise * long, wide, (bodied > 0 ? body![11] ?? 0.1 : 0.1) + 0.6 * u, chance(key, 205), 1, level * flows, 0, u * 0.9, 0)
      }
    }
    // Where the ball rode a wire ramp the two wires under it glow dull red and cool: a piece for each film frame of the way it came.
    const inAir = ball === 0 ? (ctx.byId.get('kitfx.air')?.v?.[0] ?? 0) : 0 // The option `kitfx.air` (a scene's own; the old film never gives it): so many of the newest places of the way lie in the air, on no wire, and no wire glows under them.
    for (let j = 0; j < RAIL.frames && j / TRACK.hz < since && level > 0; j++) {
      if (j < inAir) continue
      along(path, j / TRACK.hz, P)
      along(path, (j + 1) / TRACK.hz, B)
      if (Math.min(P[2], B[2]) - BALL / 2 < RAIL.over * BALL) continue
      const dx = B[0] - P[0]
      const dy = B[1] - P[1]
      const flatLen = Math.hypot(dx, dy)
      if (flatLen < 0.5) continue
      const cool = 1 - j / RAIL.frames
      for (const side of [-1, 1]) {
        const ox = (-dy / flatLen) * side * RAIL.across
        const oy = (dx / flatLen) * side * RAIL.across
        put(2, P[0] + ox - dx * 0.45, P[1] + oy - dy * 0.45, P[2] - BALL / 2 + RAIL.up - (B[2] - P[2]) * 0.45, dx * 1.9, dy * 1.9, (B[2] - P[2]) * 1.9, RAIL.wide, 0, chance(j, side + 3), 9, level, steel, cool, RAIL.lift)
      }
    }
    // The smoke: a dark thread behind and above the fire.
    for (let i = 0; i < FIRE.smoke; i++) {
      if (!cheap[1] || (bodied > 0 && !body![12])) break
      const life = FIRE.smokeLife * (0.8 + 0.4 * chance(i, ball * 97 + 21))
      const u = time / life + chance(i, ball * 97 + 22)
      const cyc = Math.floor(u)
      const a01 = u - cyc
      const age = a01 * life
      if (age > since) continue
      if (smoulder > 0 && chance(i, 28) > 0.35 + 0.5 * smoulder) continue
      if (steel && chance(i, 29) > 0.33) continue
      const key = i + cyc * 131
      along(path, Math.min((TRACK.points - 2) / TRACK.hz, FIRE.smokeFrom + age), P)
      const x = P[0] + (chance(key, 23) - 0.5) * 0.5 * BALL
      const y = P[1] + (chance(key, 24) - 0.5) * 0.5 * BALL
      const zz = P[2] + (0.5 + FIRE.smokeClimb * age * (0.7 + 0.6 * chance(key, 25))) * BALL
      // Drawn out along the way the ball came, toward where it was, and a little upward.
      along(path, Math.min((TRACK.points - 2) / TRACK.hz, FIRE.smokeFrom + age + 0.1), B)
      const sx = (B[0] - P[0]) * 1.2
      const sy = (B[1] - P[1]) * 1.2
      const sz = (B[2] - P[2]) * 1.2 + (0.7 + 0.8 * a01) * BALL
      put(0, x, y, zz, sx, sy, sz, span(FIRE.smokeWide, a01) * BALL * (0.8 + 0.4 * chance(key, 26)), a01, chance(key, 27), 0, 1, steel, FIRE.smokeDark * Math.max(level, smoulder))
    }
    // The embers: thrown out, falling, dying on the floor.
    for (let i = 0; i < FIRE.embers; i++) {
      if (!cheap[2] || (bodied > 0 && !body![13])) break
      const life = FIRE.emberLife * (0.5 + chance(i, ball * 97 + 31))
      const u = time / life + chance(i, ball * 97 + 32)
      const cyc = Math.floor(u)
      const a01 = u - cyc
      const age = a01 * life
      if (age > since) continue
      if (level <= 0 && chance(i, 38) > smoulder - 0.6) continue
      if (steel && i % 2) continue
      const key = i + cyc * 131
      along(path, age, P)
      along(path, age + 2 / TRACK.hz, B)
      const turn = chance(key, 33) * Math.PI * 2
      const out = span(FIRE.emberOut, chance(key, 34)) * BALL
      const vx = Math.cos(turn) * out - (B[0] - P[0]) * TRACK.hz / 2 * 0.2
      const vy = Math.sin(turn) * out - (B[1] - P[1]) * TRACK.hz / 2 * 0.2
      const vz0 = span(FIRE.emberUp, chance(key, 35)) * BALL
      const zz = P[2] + vz0 * age - 0.5 * FIRE.emberFall * BALL * age * age
      if (zz < 2) continue
      const vz = vz0 - FIRE.emberFall * BALL * age
      const wide = FIRE.emberWide * BALL * (0.6 + 0.8 * chance(key, 36))
      put(2, P[0] + vx * age, P[1] + vy * age, zz, vx * FIRE.emberLong, vy * FIRE.emberLong, vz * FIRE.emberLong, wide, a01, chance(key, 37), 2, Math.max(level, smoulder), steel, 0)
    }
    // The heat round it, and the true light it throws on the table.
    const flick = 1 - FIRE.flicker * (0.5 + 0.5 * Math.sin(time * FIRE.flickerHz * 6.283 + Math.sin(time * 7.3) * 2.4))
    const glow = Math.max(level, smoulder * 0.8)
    put(3, path[0]!, path[1]!, path[2]! + 0.3 * BALL, 0, 0, 0, 1.7 * BALL * (1 + 0.4 * burst), 0, ball * 0.37, 3, glow, steel, FIRE.heat * flick * (1 + 0.5 * burst))
    if (!steel && level > 0) {
      // While it stands, a soft white-gold bloom behind it: gone by the frame it leaves.
      const stand = Math.max(0, 1 - went / CALM.bloomGone)
      if (stand > 0) put(0, path[0]!, path[1]!, path[2]!, 0, 0, 0, CALM.bloom * BALL / 2, 0, 0.23, 12, level * stand, 0, CALM.bloomUp, CALM.bloom)
      // Which way it goes, and how much it moves at all (0 standing, 1 from three balls a second).
      along(path, 0.05, B)
      const gx = path[0]! - B[0]
      const gy = path[1]! - B[1]
      const gz = path[2]! - B[2]
      const gl = Math.hypot(gx, gy, gz)
      const moving = Math.min(1, Math.max(0, (gl / 0.05 / BALL - 0.4) / 2.6))
      if (gl > 0.01) b.mat.uniforms.uWay!.value.set(gx / gl, gy / gl, gz / gl)
      // The comet carries a dark edge of smoke behind its fire, so it reads on a pale ground too: broad pieces along the way it came, drawn before the flames.
      for (let k = 0; k < COMET.fringe && comet > 0; k++) {
        const t = 0.05 + k * COMET.fringeEvery
        along(path, t, P)
        along(path, t + 0.05, B)
        const fl = Math.hypot(B[0] - P[0], B[1] - P[1], B[2] - P[2]) || 1
        const long = COMET.fringeLong * BALL / fl
        put(0, P[0], P[1], P[2] + 0.15 * BALL, (B[0] - P[0]) * long, (B[1] - P[1]) * long, (B[2] - P[2]) * long, span(COMET.fringeWide, k / COMET.fringe) * BALL, 0.15 + 0.55 * k / COMET.fringe, chance(k, 71), 0, 1, 0, COMET.fringeDark * comet, 2)
      }
      put(3, path[0]!, path[1]!, path[2]!, gl > 0.01 ? gx / gl : 0, gl > 0.01 ? gy / gl : 0, gl > 0.01 ? gz / gl : 0, FIRE.corona * BALL / 2, 0, 0.61, 11, level * bow * Math.max(0, 1 - comet * COMET.coronaOut), heldBall ? 1 : 0, moving, FIRE.corona)
      // A white light on the arrow from the camera's side, so the arrow in the burning ball is never a dark mark.
      // Not while the ball stands: there the table's own lamp is on the arrow, and the two together burn its face out.
      // The option kitfx.arrow, 0 to 1 (left out, the light is as it was): the least share of this light that is kept, standing or not, for a
      // room whose own lamps are out.
      const arrowKeep = Math.max(0, Math.min(1, ctx.byId.get('kitfx.arrow')?.v?.[0] ?? 0))
      const h = ctx.byId.get('fx.hero')
      if (h?.v && h.v.length >= 3) {
        const ex = h.v[0]! - h.x
        const ey = h.v[1]! - h.y
        const ez = h.v[2]! - h.z0
        const el = Math.hypot(ex, ey, ez) || 1
        const off = FIRE.arrowLamp[1]! * BALL / el
        ctx.light({ x: h.x + ex * off, y: h.y + ey * off, z: h.z0 + ez * off, colour: [1, 1, 1], power: arrowKeep > 0 ? FIRE.arrowLamp[0]! * (1 - comet) * Math.max(level * (1 - stand), arrowKeep) : FIRE.arrowLamp[0]! * level * (1 - comet) * (1 - stand), reach: FIRE.arrowLamp[2]! * BALL })
      }
    }
    if (steel && dark > 0) put(3, path[0]!, path[1]!, path[2]!, 0, 0, 0, BALL / 2, 0, ball * 0.37, 10, dark * level * FIRE.steelRim, 1, 0, BALL * 0.55)
    // The comet of the last shot throws far more light, and farther: it races over the floor and the lamps as the ball passes.
    const power = FIRE.lightPower * (steel ? FIRE.steelLight : 1) * Math.max(level, smoulder * 0.35) * flick * (1 + 0.3 * burst) * (1 + (COMET.light - 1) * comet)
    // HIS FIRE'S LIGHT LIES BEHIND HIM ALONG HIS WAY (T99 b, T95: his arrow is white on every frame): the clear ball's light stands where he was
    // `back` balls ago on his way and only `high` over his middle there, not over his head, so it falls on the floor behind him and not on his
    // arrow's face. While he stands (no way to lie on) it is over him as it was; between the two it moves evenly.
    let lx = v[5]!
    let ly = v[6]!
    let lz = v[7]!
    let gone = 0
    if (!steel) {
      for (let j = 1; j < TRACK.points && gone < LIGHT_BACK.back * BALL; j++) {
        const dx = v[5 + j * 3]! - v[2 + j * 3]!
        const dy = v[6 + j * 3]! - v[3 + j * 3]!
        const dz = v[7 + j * 3]! - v[4 + j * 3]!
        const d = Math.hypot(dx, dy, dz)
        const take = Math.min(d, LIGHT_BACK.back * BALL - gone)
        if (d > 0) {
          lx += (dx * take) / d
          ly += (dy * take) / d
          lz += (dz * take) / d
        }
        gone += take
      }
    }
    const behind = steel ? 0 : gone / (LIGHT_BACK.back * BALL)
    // The option kitfx.lamp (T127 bv 2; left out, the lamp is as it was): the share of this light a piece keeps, so the glint it lays on a wet
    // floor under him can be dimmed without touching the flame.
    const lampShare = ctx.byId.get('kitfx.lamp')?.v?.[0]
    // The option kitfx.pale: this light lies over him or behind him along his way, which from most lenses is the floor seen through his glass,
    // and it reaches five balls; so it goes by the option's share, standing or moving (SEEN on the old take's catchHeld+2, 5:01 PM MT).
    // A call that gives kitfx.lamp as well keeps the lamp at that share whatever pale is, and by pale's share its colour goes from the fire's
    // orange to PALE.light: he and the floor round him are lit, and what is seen through his glass is not tinted orange.
    const paleShare = Math.max(0, Math.min(1, ctx.byId.get('kitfx.pale')?.v?.[0] ?? 0))
    if (cheap[3]) ctx.light({ x: lx, y: ly, z: lz + (FIRE.lightHigh + (LIGHT_BACK.high - FIRE.lightHigh) * behind) * BALL, colour: steel ? LIGHT_STEEL : lampShare !== undefined && paleShare > 0 ? [LIGHT_CLEAR[0]! + (PALE.light[0] - LIGHT_CLEAR[0]!) * paleShare, LIGHT_CLEAR[1]! + (PALE.light[1] - LIGHT_CLEAR[1]!) * paleShare, LIGHT_CLEAR[2]! + (PALE.light[2] - LIGHT_CLEAR[2]!) * paleShare] : LIGHT_CLEAR, power: lampShare !== undefined ? power * Math.max(0, Math.min(1, lampShare)) : paleShare > 0 ? power * (1 - paleShare * (1 - PALE.lamp)) : power, reach: FIRE.lightReach * BALL * (1 + (COMET.reach - 1) * comet) })
    if (cheap[4]) pools.push([path[0]!, path[1]!, path[2]!, glow * flick * (1 + 0.2 * burst) * (1 + (COMET.pool - 1) * comet), steel, ball])
  }
  // The order they are drawn in: smoke, then the tongues from the oldest, then the embers and the heat. The pieces are moved into that order in place.
  const order: number[] = []
  for (let l = 0; l < layers.length; l++) {
    const list = layers[l]!
    const idx: number[] = []
    for (let i = 0; i < list.length; i += 2) idx.push(i)
    if (l === 1) idx.sort((p, q) => list[q + 1]! - list[p + 1]! || list[p]! - list[q]!)
    for (const i of idx) order.push(list[i]!)
  }
  const sort = (arr: Float32Array, size: number): void => {
    const was = arr.slice(0, n * size)
    for (let i = 0; i < n; i++) for (let c = 0; c < size; c++) arr[i * size + c] = was[order[i]! * size + c]!
  }
  sort(b.at, 3)
  sort(b.axis, 3)
  sort(b.p, 4)
  sort(b.q, 4)
  for (const name of ['aAt', 'aAxis', 'aP', 'aQ']) (b.geo.getAttribute(name) as THREE.InstancedBufferAttribute).needsUpdate = true
  b.geo.instanceCount = n
  b.mat.uniforms.uTime!.value = time
  b.mat.uniforms.uGuard!.value = guard ? 1 : 0
  // The option `kitfx.back` (a scene's own; the old film never gives it): his fire lies behind and beside him and none of it over his glass. [on, clear to so many balls from his middle, whole from there, a piece this many balls nearer the lens than his middle begins to go, and is gone at that]
  const backed = guard ? ctx.byId.get('kitfx.back')?.v : undefined
  ;(b.mat.uniforms.uBack!.value as THREE.Vector4).set(backed && backed[0]! > 0 ? 1 : 0, 0, backed?.[3] ?? 0.1, backed?.[4] ?? 0.45)
  ;(b.mat.uniforms.uBackRim!.value as THREE.Vector2).set((backed?.[1] ?? 0.5) * BALL, (backed?.[2] ?? 1) * BALL)
  b.mat.uniforms.uCrowd!.value = crowd
  // The option `kitfx.soft`: written on every pose this piece draws, 0 when the list does not carry it.
  b.mat.uniforms.uSoft!.value = (ctx.byId.get('kitfx.soft')?.v?.[0] ?? 0) > 0 ? 1 : 0
  // The option `kitfx.warm`, 0 to 1: 0 when the list does not carry it.
  b.mat.uniforms.uWarm!.value = Math.max(0, Math.min(1, ctx.byId.get('kitfx.warm')?.v?.[0] ?? 0))
  // The option `kitfx.skirt`, 0 to 1: 1 when the list does not carry it.
  b.mat.uniforms.uSkirt!.value = Math.max(0, Math.min(1, ctx.byId.get('kitfx.skirt')?.v?.[0] ?? 1))
  // The option `kitfx.pale`, 0 to 1: 0 when the list does not carry it.
  b.mat.uniforms.uPale!.value = Math.max(0, Math.min(1, ctx.byId.get('kitfx.pale')?.v?.[0] ?? 0))
  const near = ctx.byId.get('kitfx.body')?.v
  if (near && near[0]! > 0 && (near[10] ?? 0) > (near[9] ?? 0)) b.mat.uniforms.uNear!.value.set(near[9]!, near[10]!, 1)
  else b.mat.uniforms.uNear!.value.set(0, 1, 0)
  b.mesh.visible = n > 0
  return pools
}

// What flies in the air at the plan's beats: the steam of the firehouse, the sparks of a blackout, the paper blizzard and the lightning of the reply-all storm, the fireworks of the riot. One more mesh of the same pieces, built only when the page hands over one of their shapes.
const MOST_AIR = 2400
const aired = new WeakMap<THREE.Object3D, Built>()
const A: [number, number, number] = [0, 0, 0]

function air(group: THREE.Object3D, z: Zone, ctx: RealContext): void {
  let b = aired.get(group)
  const mine = ctx.list.filter((s) => s.id.startsWith('kitfx.') && !s.id.startsWith('kitfx.fire.') && !s.id.startsWith('kitfx.mark.') && s.id !== 'kitfx.trail' && s.id !== 'kitfx.dark' && !s.id.startsWith('kitfx.roof.') && s.v !== undefined && home(s.y) === z.id)
  const dark = ctx.byId.get('kitfx.dark')?.v?.[0] ?? 0
  if (mine.length === 0) {
    if (b) b.mesh.visible = false
    return
  }
  if (!b) b = build(group, MOST_AIR, 'pinfx-air', 6, aired)
  let n = 0
  const put = (x: number, y: number, zz: number, ax: number, ay: number, az: number, wide: number, age: number, seed: number, kind: number, level: number, c: number[]): void => {
    if (n >= MOST_AIR) return
    b!.at.set([x, y, zz], n * 3)
    b!.axis.set([ax, ay, az], n * 3)
    b!.p.set([wide, age, seed, kind], n * 4)
    b!.q.set([level, c[0] ?? 0, c[1] ?? 0, c[2] ?? 0], n * 4)
    n++
  }
  const time = ctx.time
  const flashes: [number, number, number, number, number, number[]][] = []
  // Steam first, then the paper, then what shines.
  for (const s of mine) {
    if (!s.id.startsWith('kitfx.steam.')) continue
    const age = s.v![0]!
    const id = Math.round(s.v![1]!)
    const at = local(z, s.x, s.y, s.z0)
    for (let i = 0; i < STEAM.puffs; i++) {
      const born = STEAM.born * chance(i, id * 31 + 61) * chance(i, id * 31 + 62)
      const t = age - born
      const life = (STEAM.seconds - STEAM.born) * (0.6 + 0.4 * chance(i, id * 31 + 63))
      if (t < 0 || t >= life) continue
      const turn = STEAM.turn[0]! + chance(i, id * 31 + 64) * (STEAM.turn[1]! - STEAM.turn[0]!)
      const far = (1 - Math.exp(-STEAM.drag * t)) / STEAM.drag
      const out = span(STEAM.out, chance(i, id * 31 + 65)) * BALL * far
      const up = span(STEAM.up, chance(i, id * 31 + 66)) * BALL * far + 0.5 * BALL * t
      put(at[0] + Math.cos(turn) * out, at[1] + Math.sin(turn) * out, at[2] + STEAM.high * BALL + up, 0, 0, 0, span(STEAM.wide, Math.sqrt(t / life)) * BALL * (0.7 + 0.6 * chance(i, id * 31 + 67)), t / life, chance(i, id * 31 + 68), 4, STEAM.level * (s.v![2] ?? 1), [])
    }
  }
  const paper = mine.find((s) => s.id === 'kitfx.paper')
  if (paper) {
    const [age, left, long] = paper.v as [number, number, number]
    // A fourth number (a scene's own; the old film never gives it): the share of the sheets that is drawn.
    const share = paper.v![3] ?? 1
    const at = local(z, paper.x, paper.y, paper.z0)
    for (let i = 0; i < STORM.sheets; i++) {
      if (share < 1 && chance(i, 279) >= share) continue
      const early = chance(i, 71) < STORM.burst
      const born = early ? STORM.burstSeconds * chance(i, 72) * chance(i, 73) : STORM.burstSeconds * 0.5 + (long - STORM.burstSeconds * 0.5) * chance(i, 72)
      const t = age - born
      if (t < 0) continue
      const turn = chance(i, 74) * Math.PI * 2
      const far = (1 - Math.exp(-STORM.drag * t)) / STORM.drag
      const out = span(STORM.out, chance(i, 75)) * BALL
      const up = span(STORM.up, chance(i, 76)) * BALL
      const high = 0.6 * BALL + up * far - STORM.fall * BALL * t * (0.7 + 0.6 * chance(i, 77))
      // When it has come down it lies where it landed. The second it lands is found by walking its fall.
      let lies = -1
      if (high <= 0) {
        let lo = 0
        let hi = t
        for (let k = 0; k < 14; k++) {
          const m = (lo + hi) / 2
          if (0.6 * BALL + up * (1 - Math.exp(-STORM.drag * m)) / STORM.drag - STORM.fall * BALL * m * (0.7 + 0.6 * chance(i, 77)) > 0) lo = m
          else hi = m
        }
        lies = hi
      }
      const tt = lies >= 0 ? lies : t
      const far2 = (1 - Math.exp(-STORM.drag * tt)) / STORM.drag
      const sway = Math.sin(tt * (2 + 3 * chance(i, 78)) + chance(i, 79) * 6.3) * STORM.sway * BALL * Math.min(1, tt)
      const x = at[0] + Math.cos(turn) * out * far2 + Math.cos(turn + 1.57) * sway
      const y = at[1] + Math.sin(turn) * out * far2 + Math.sin(turn + 1.57) * sway
      const zz = at[2] + (lies >= 0 ? 3 : high)
      const spin = tt * STORM.tumble * (0.6 + 0.8 * chance(i, 80)) * 6.283 + chance(i, 81) * 6.3
      const edge = lies >= 0 ? 1 : 0.18 + 0.82 * Math.abs(Math.cos(spin))
      const tilt = lies >= 0 ? 0 : Math.sin(spin * 0.37 + chance(i, 82) * 6.3)
      const long2 = STORM.size[1]! * BALL
      const dir = chance(i, 83) * 6.283 + (lies >= 0 ? 0 : tt * 1.3)
      const flat = Math.sqrt(Math.max(0, 1 - tilt * tilt))
      put(x, y, zz, Math.cos(dir) * flat * long2, Math.sin(dir) * flat * long2, tilt * long2, STORM.size[0]! * BALL * 0.5 * edge, 0, chance(i, 84), 6, left, [0.75 + 0.25 * edge])
    }
  }
  for (const s of mine) {
    const v = s.v!
    if (s.id.startsWith('kitfx.sparks.')) {
      const age = v[0]!
      const id = Math.round(v[1]!)
      const at = local(z, s.x, s.y, s.z0)
      // An option (a scene's own; the old film never gives a third number): the burst is at its fullest on its own frame and the next and thins from
      // there, in so many seconds; without it every number is as it was.
      const quick = v[2] ?? 0
      const fresh = quick > 0 ? Math.exp(-age / quick) : 0
      const thin = quick > 0 ? 0.3 + 0.7 * fresh : 1
      const lead = quick > 0 ? 0.03 : 0
      for (let i = 0; i < BLACKOUT.sparks; i++) {
        const life = BLACKOUT.sparkLife * (0.4 + 0.6 * chance(i, id * 31 + 91))
        if (age >= life) continue
        const turn = chance(i, id * 31 + 92) * Math.PI * 2
        const out = span(BLACKOUT.sparkOut, chance(i, id * 31 + 93)) * BALL
        const up = span(BLACKOUT.sparkUp, chance(i, id * 31 + 94)) * BALL
        const vz = up - BLACKOUT.sparkFall * BALL * age
        const zz = at[2] + 0.3 * BALL + up * age - 0.5 * BLACKOUT.sparkFall * BALL * age * age
        if (zz < at[2]) continue
        const a01 = age / life
        put(at[0] + Math.cos(turn) * out * (age + lead), at[1] + Math.sin(turn) * out * (age + lead), zz, Math.cos(turn) * out * 0.03, Math.sin(turn) * out * 0.03, vz * 0.03, 0.05 * BALL * (0.6 + 0.8 * chance(i, id * 31 + 95)) * (1 + 1.2 * fresh), a01, chance(i, id * 31 + 96), 5, (1 - a01 * a01) * thin, BLACKOUT.sparkColour)
      }
      const k = Math.max(0, 1 - age / (quick > 0 ? Math.min(0.25, quick * 2) : 0.25))
      if (k > 0) flashes.push([at[0], at[1], at[2] + 0.5 * BALL, 3 * BALL, k * 0.6, BLACKOUT.sparkColour])
    } else if (s.id.startsWith('kitfx.bolt.')) {
      // A bolt from one cup to another: bent pieces along an arch, drawn anew many times a second, with forks that die in the air.
      const a01 = v[0]!
      const id = Math.round(v[1]!)
      const shape = id * 37 + Math.floor(v[2]! * STORM.redraw)
      const from = local(z, s.x, s.y, s.z0)
      let to = local(z, v[3]!, v[4]!, v[5]!)
      let arch = STORM.arch
      let lightX = (s.x + v[3]!) / 2
      let lightY = (s.y + v[4]!) / 2
      // A bolt that leaves the cups: while the camera is down among them it arcs over the lens to a place beyond it.
      const lens = ctx.byId.get('fx.hero')
      let over = false
      const eye: [number, number, number] = [0, 0, 0]
      // Where the film's lens is, so a bolt can be drawn as fine as the lens sees it.
      let seen = false
      if (lens?.v && lens.v.length >= 3) {
        const e = local(z, lens.v[0]!, lens.v[1]!, lens.v[2]!)
        eye[0] = e[0]; eye[1] = e[1]; eye[2] = e[2]
        seen = true
      }
      if ((v[6] ?? 0) > 0.5 && seen && lens?.v) {
        const e = eye
        const flat = Math.hypot(e[0] - from[0], e[1] - from[1])
        if (flat > BALL && flat < STORM.overNear * BALL) {
          over = true
          to = [from[0] + (e[0] - from[0]) * STORM.overPast, from[1] + (e[1] - from[1]) * STORM.overPast, from[2]]
          arch = Math.max(STORM.arch, (e[2] + STORM.overClear * BALL - from[2] - STORM.high * BALL) / (Math.sin(Math.PI / STORM.overPast) * flat * STORM.overPast))
          lightX = s.x + (lens.v[0]! - s.x) * 0.5
          lightY = s.y + (lens.v[1]! - s.y) * 0.5
        }
      }
      // The option `via` of the bolt (T127 bi 2; slots 8 to 11, absent on every call that leaves it out): the place it passes through.
      const via = !over && (v[11] ?? 0) > 0.5 ? local(z, v[8]!, v[9]!, v[10]!) : undefined
      const len = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]) || 1
      const sx = -(to[1] - from[1]) / len
      const sy = (to[0] - from[0]) / len
      const level = (1 - a01 * a01) * (0.7 + 0.3 * chance(shape, 101))
      const at = (u: number, key: number, to3: [number, number, number]): void => {
        const bend = Math.sin(Math.PI * u)
        const side = (chance(key, 102) - 0.5) * 2 * (over ? STORM.overJag : STORM.jag) * len * Math.min(1, bend * 2.5)
        to3[0] = from[0] + (to[0] - from[0]) * u + sx * side
        to3[1] = from[1] + (to[1] - from[1]) * u + sy * side
        to3[2] = from[2] + (to[2] - from[2]) * u + STORM.high * BALL + bend * arch * len + (chance(key, 103) - 0.5) * (over ? STORM.overJag * 0.6 : STORM.jag) * len * bend
        if (via) {
          // Through him: the whole line is drawn aside toward his middle, most at its half, and its kinks die toward him so it meets him.
          const meet = Math.min(1, Math.abs(u - 0.5) * 4)
          to3[0] = from[0] + (to[0] - from[0]) * u + bend * (via[0] - (from[0] + to[0]) / 2) + sx * side * meet
          to3[1] = from[1] + (to[1] - from[1]) * u + bend * (via[1] - (from[1] + to[1]) / 2) + sy * side * meet
          to3[2] = from[2] + (to[2] - from[2]) * u + STORM.high * BALL * (1 - bend) + bend * (via[2] - (from[2] + to[2]) / 2) + (chance(key, 103) - 0.5) * STORM.jag * len * bend * meet
        }
      }
      // With `via`: is this place over his glass as the lens sees him (or inside his ball where no lens is known)?
      const onHim = (x: number, y: number, zz: number): boolean => {
        if (!via) return false
        const R = (BALL / 2) * 1.04
        if (!seen) return Math.hypot(x - via[0], y - via[1], zz - via[2]) < R
        const dx = x - eye[0], dy = y - eye[1], dz = zz - eye[2]
        const dl = Math.hypot(dx, dy, dz) || 1
        const hx = via[0] - eye[0], hy = via[1] - eye[1], hz = via[2] - eye[2]
        const cx = hy * dz - hz * dy, cy = hz * dx - hx * dz, cz2 = hx * dy - hy * dx
        return Math.hypot(cx, cy, cz2) / dl < R
      }
      // A bolt over the lens is cut into more pieces: near the lens one piece would cross the whole picture as a straight bar.
      const pieces = over ? STORM.overPieces : STORM.pieces
      for (let i = 0; i < pieces; i++) {
        at(i / pieces, shape * 53 + i, P)
        at((i + 1) / pieces, shape * 53 + i + 1, B)
        // Close to the lens a piece is as thin in the picture as one among the cups: no broad white bar across the frame.
        const nearLens = over ? Math.min(1, Math.max(STORM.overThin, Math.hypot(P[0] - eye[0], P[1] - eye[1], P[2] - eye[2]) / (STORM.overFar * BALL))) : 1
        // And a lens that is down among the cups sees every piece large: no piece is wider than `seenWide` of its distance from the lens, and one longer than `overPiece` of that distance is cut again into short kinked pieces, so the bolt is a fine jagged thread at any distance and never a straight bar.
        const far = seen ? Math.hypot((P[0] + B[0]) / 2 - eye[0], (P[1] + B[1]) / 2 - eye[1], (P[2] + B[2]) / 2 - eye[2]) : 0
        const thick = seen ? Math.min(STORM.wide * BALL * (over ? STORM.overWide : 1) * nearLens, far * STORM.seenWide) : STORM.wide * BALL
        const pl = Math.hypot(B[0] - P[0], B[1] - P[1], B[2] - P[2])
        const cuts = seen ? Math.min(STORM.overCuts, Math.max(1, Math.ceil(pl / (STORM.overPiece * far)))) : 1
        if (via && (onHim(P[0], P[1], P[2]) || onHim(B[0], B[1], B[2]) || onHim((P[0] + B[0]) / 2, (P[1] + B[1]) / 2, (P[2] + B[2]) / 2))) {
          // A piece that reaches his glass is cut short and straight, and only what lies outside his rim is drawn.
          const steps = 12
          for (let c = 0; c < steps; c++) {
            const u0 = c / steps, u1 = (c + 1) / steps
            const ax = P[0] + (B[0] - P[0]) * u0, ay = P[1] + (B[1] - P[1]) * u0, az = P[2] + (B[2] - P[2]) * u0
            const bx = P[0] + (B[0] - P[0]) * u1, by = P[1] + (B[1] - P[1]) * u1, bz = P[2] + (B[2] - P[2]) * u1
            if (onHim(ax, ay, az) || onHim(bx, by, bz)) continue
            put(ax, ay, az, bx - ax, by - ay, bz - az, thick, a01, chance(shape, 104 + i + c * 7), 7, level, [])
          }
          continue
        }
        if (cuts === 1) put(P[0], P[1], P[2], B[0] - P[0], B[1] - P[1], B[2] - P[2], thick, a01, chance(shape, 104 + i), 7, level, [])
        else {
          let qx = P[0], qy = P[1], qz = P[2]
          for (let c = 1; c <= cuts; c++) {
            const kink = c < cuts ? (pl / cuts) * STORM.overKink : 0
            const nx = P[0] + (B[0] - P[0]) * c / cuts + sx * (chance(shape * 53 + i, 130 + c) - 0.5) * 2 * kink
            const ny = P[1] + (B[1] - P[1]) * c / cuts + sy * (chance(shape * 53 + i, 130 + c) - 0.5) * 2 * kink
            const nz = P[2] + (B[2] - P[2]) * c / cuts + (chance(shape * 53 + i, 140 + c) - 0.5) * 2 * kink
            put(qx, qy, qz, nx - qx, ny - qy, nz - qz, thick, a01, chance(shape, 104 + i + c * 7), 7, level, [])
            qx = nx; qy = ny; qz = nz
          }
        }
        if (i > 1 && i < pieces - 1 && nearLens >= 1 && chance(shape * 53 + i, 105) < (over ? STORM.overForks : STORM.forks) / pieces) {
          // A fork: three shorter pieces off to one side.
          A[0] = P[0]; A[1] = P[1]; A[2] = P[2]
          const fx = (chance(shape * 53 + i, 106) - 0.5) * len * (over ? STORM.overFork : STORM.fork)
          const fy = (chance(shape * 53 + i, 107) - 0.5) * len * (over ? STORM.overFork : STORM.fork)
          const fz = (chance(shape * 53 + i, 108) - 0.3) * len * (over ? STORM.overFork : STORM.fork) * 0.6
          for (let k = 0; k < 3; k++) {
            const jx = fx / 3 + (chance(shape * 53 + i, 109 + k) - 0.5) * len * 0.08
            const jy = fy / 3 + (chance(shape * 53 + i, 113 + k) - 0.5) * len * 0.08
            put(A[0], A[1], A[2], jx, jy, fz / 3, Math.min(STORM.wide * BALL, thick) * 0.6, a01, chance(shape, 117 + k), 7, level * (0.8 - 0.2 * k), [])
            A[0] += jx; A[1] += jy; A[2] += fz / 3
          }
        }
      }
      // Where a bolt stands on a lid, small arcs crawl out over the lid from it: `crawl` of them, each three bent pieces, as fine as the bolt.
      const ends: number[][] = over ? [from] : [from, to]
      ends.forEach((c, e) => {
        const cz = c[2]! + STORM.high * BALL + 1
        const farC = seen ? Math.hypot(c[0]! - eye[0], c[1]! - eye[1], cz - eye[2]) : 0
        const thin = (seen ? Math.min(STORM.wide * BALL, farC * STORM.seenWide) : STORM.wide * BALL) * 0.6
        for (let k = 0; k < STORM.crawl; k++) {
          const turn = chance(shape * 7 + e, 150 + k) * Math.PI * 2
          let qx = c[0]!
          let qy = c[1]!
          for (let j = 0; j < 3; j++) {
            const t2 = turn + (chance(shape * 7 + e, 160 + k * 3 + j) - 0.5) * 1.5
            const step = ((STORM.crawlLong * BALL) / 3) * (0.6 + 0.8 * chance(shape * 7 + e, 175 + k * 3 + j))
            const nx = Math.cos(t2) * step
            const ny = Math.sin(t2) * step
            put(qx, qy, cz - j * 0.5, nx, ny, -0.5, thin, a01, chance(shape, 190 + k * 3 + j), 7, level * (0.95 - 0.2 * j), [])
            qx += nx
            qy += ny
          }
        }
      })
      flashes.push([from[0], from[1], from[2] + STORM.high * BALL, STORM.flash * BALL, level, STORM.colour])
      if (!over) flashes.push([to[0], to[1], to[2] + STORM.high * BALL, STORM.flash * BALL, level, STORM.colour])
      ctx.light({ x: lightX, y: lightY, z: s.z0 + (STORM.high + 1) * BALL, colour: [STORM.colour[0]! / 1.7, STORM.colour[1]! / 1.7, 1], power: STORM.light * level * (v[7] ?? 1), reach: 7 * BALL })
    } else if (s.id.startsWith('kitfx.cup.')) {
      // A cup answers a hit: the lamp in its steel ring flashes and lights the floor, and coffee goes over the rim on the side away from the ball.
      const age = v[0]!
      const id = Math.round(v[1]!)
      const dx = v[2]!
      const dy = -v[3]!
      const strong = 0.5 + 0.5 * Math.min(1, Math.max(0, (v[4]! - 1) / 2))
      const r = v[5]! * BALL
      const at = local(z, s.x, s.y, s.z0)
      const k = Math.max(0, 1 - age / CUP.lamp)
      if (k > 0) {
        ctx.light({ x: s.x - v[2]! * r * 0.5, y: s.y - v[3]! * r * 0.5, z: s.z0 + CUP.lampHigh * BALL, colour: CUP.lampColour as [number, number, number], power: CUP.light * k * k * strong, reach: CUP.reach * BALL })
        flashes.push([at[0] - dx * r, at[1] - dy * r, at[2] + 0.12 * BALL, CUP.lampWide * BALL, k * strong * 0.4, CUP.lampColour])
      }
      const drops = Math.round(span(CUP.drops, strong * 2 - 1))
      for (let i = 0; i < drops; i++) {
        const t = age - 0.03 * chance(i, id * 31 + 134)
        if (t < 0) continue
        const out = span(CUP.out, chance(i, id * 31 + 131)) * BALL * strong
        const side = (chance(i, id * 31 + 132) - 0.5) * 2 * CUP.side * BALL
        const up = span(CUP.up, chance(i, id * 31 + 133)) * BALL * strong
        const vx = dx * out - dy * side
        const vy = dy * out + dx * side
        // It leaves the rim where the rim is at that moment: the cup hops when it is hit (the pinball scene's hop, handed over with the shape).
        const late = age - t
        const hop = (v[6] ?? 0) * (1 - (1 - Math.min(1, late / Math.max(v[7] ?? 1, 0.001))) ** 2)
        const zz = at[2] + CUP_SIZE.rimZ + hop + up * t - 0.5 * CUP.fall * BALL * t * t
        if (zz < at[2] + 2) continue
        const vz = up - CUP.fall * BALL * t
        const big = chance(i, id * 31 + 135)
        put(at[0] + dx * CUP_SIZE.lidR * CUP.rim + vx * t, at[1] + dy * CUP_SIZE.lidR * CUP.rim + vy * t, zz, vx * CUP.long, vy * CUP.long, vz * CUP.long, span(CUP.wide, big * big * big) * BALL, t / CUP.life, chance(i, id * 31 + 136), 13, 1 - Math.pow(t / CUP.life, 3), CUP.coffee)
      }
    } else if (s.id.startsWith('kitfx.works.')) {
      const id = Math.round(v[1]!)
      const colour = WORKS.colours[Math.round(v[2]!) % WORKS.colours.length]!
      const ofBall = v[3]! > 0.5
      const at = local(z, s.x, s.y, s.z0)
      const high = ofBall ? 0.5 * BALL : span(WORKS.high, chance(id, 121)) * BALL
      const climb = ofBall ? 0 : WORKS.climb
      const age = v[0]! - climb
      if (age < 0) {
        // The rocket: a bright streak that climbs to where it bursts.
        const u = 1 + age / climb
        const zz = at[2] + high * (1 - (1 - u) * (1 - u))
        put(at[0], at[1], zz - 0.6 * BALL, 0, 0, 0.9 * BALL, 0.06 * BALL, 0.2, chance(id, 122), 5, 1, [1.5, 1.1, 0.5])
        continue
      }
      if (ofBall) {
        // Where a burning steel ball bursts (the burst itself is the pinball helper's): embers that arc out, fall and die.
        for (let i = 0; i < WORKS.embers; i++) {
          const life = WORKS.emberLife * (0.5 + 0.5 * chance(i, id * 31 + 123))
          if (age >= life) continue
          const turn = chance(i, id * 31 + 124) * Math.PI * 2
          const out = span(WORKS.emberOut, chance(i, id * 31 + 126)) * BALL
          const up = span(WORKS.emberUp, chance(i, id * 31 + 125)) * BALL
          const zz = at[2] + 0.5 * BALL + up * age - 0.5 * WORKS.emberFall * BALL * age * age
          if (zz < at[2] + 2) continue
          const vz = up - WORKS.emberFall * BALL * age
          put(at[0] + Math.cos(turn) * out * age, at[1] + Math.sin(turn) * out * age, zz, Math.cos(turn) * out * WORKS.emberLong, Math.sin(turn) * out * WORKS.emberLong, vz * WORKS.emberLong, WORKS.emberWide * BALL * (0.35 + 1.5 * chance(i, id * 31 + 128) * chance(i, id * 31 + 130)), age / life, chance(i, id * 31 + 129), 2, 0.3 + 0.7 * Math.pow(chance(i, id * 31 + 131), 4), [1, 0, 0])
        }
        continue
      }
      const cx = at[0]
      const cy = at[1]
      const cz = at[2] + high
      const stars = ofBall ? Math.round(WORKS.stars * 0.75) : WORKS.stars
      for (let i = 0; i < stars; i++) {
        const life = WORKS.seconds * (0.55 + 0.45 * chance(i, id * 31 + 123))
        if (age >= life) continue
        const turn = chance(i, id * 31 + 124) * Math.PI * 2
        const lift = chance(i, id * 31 + 125) * 2 - 1
        const up = ofBall ? Math.abs(lift) * 0.9 + 0.1 : lift
        const flat = Math.sqrt(Math.max(0, 1 - up * up))
        const speed = span(WORKS.out, 0.35 + 0.65 * chance(i, id * 31 + 126)) * BALL * (ofBall ? 0.8 : 1)
        const far = (1 - Math.exp(-WORKS.drag * age)) / WORKS.drag
        const now = Math.exp(-WORKS.drag * age)
        const x = cx + Math.cos(turn) * flat * speed * far
        const y = cy + Math.sin(turn) * flat * speed * far
        const zz = cz + up * speed * far - 0.5 * WORKS.fall * BALL * age * age
        if (zz < at[2]) continue
        const a01 = age / life
        const gold = chance(i, id * 31 + 127) < 0.3
        put(x, y, zz, Math.cos(turn) * flat * speed * now * WORKS.long, Math.sin(turn) * flat * speed * now * WORKS.long, (up * speed * now - WORKS.fall * BALL * age) * WORKS.long, WORKS.wide * BALL * (0.7 + 0.6 * chance(i, id * 31 + 128)), a01, chance(i, id * 31 + 129), 5, 1 - a01 * a01 * a01, gold ? [1.5, 1.15, 0.45] : colour)
      }
      const k = Math.max(0, 1 - age / 0.3)
      if (k > 0) {
        flashes.push([cx, cy, cz, 2 * BALL, k * 0.3, colour])
        ctx.light({ x: s.x, y: s.y, z: s.z0 + high, colour: [Math.min(1, colour[0]!), Math.min(1, colour[1]!), Math.min(1, colour[2]!)], power: WORKS.light * k, reach: 9 * BALL })
      }
    }
  }
  for (const f of flashes) put(f[0], f[1], f[2], 0, 0, 0, f[3], 0, f[0] * 0.01, 8, f[4] * (0.35 + 0.65 * dark), f[5])
  const hero = ctx.byId.get('ball.clear')
  if (hero && home(hero.y + hero.h / 2) === z.id) {
    const h = local(z, hero.x + hero.w / 2, hero.y + hero.h / 2, hero.z0 + BALL / 2)
    b.mat.uniforms.uHero!.value.set(h[0], h[1], h[2])
    b.mat.uniforms.uGuard!.value = 1
  } else b.mat.uniforms.uGuard!.value = 0
  // The option `kitfx.near` (a scene's own; the old film never gives it): paper, steam, sparks and all else in the air thin to nothing as they come nearer the lens than the clear ball is. [gone at this share of the ball's depth, whole at that share]
  const near = ctx.byId.get('kitfx.near')?.v
  if (near && b.mat.uniforms.uGuard!.value === 1 && near[1]! > near[0]!) b.mat.uniforms.uNear!.value.set(near[0]!, near[1]!, 2)
  else b.mat.uniforms.uNear!.value.set(0, 1, 0)
  for (const name of ['aAt', 'aAxis', 'aP', 'aQ']) (b.geo.getAttribute(name) as THREE.InstancedBufferAttribute).needsUpdate = true
  b.geo.instanceCount = n
  b.mat.uniforms.uTime!.value = time
  b.mat.uniforms.uDark!.value = dark
  b.mesh.visible = n > 0
}

// What lies on the floor: the scorch where a burning ball struck, with cinders that cool, and the pool of warm light a fire throws on the table. Flat pieces a little over the zone's floor.
const FLOOR_VERT = /* glsl */ `
attribute vec3 aAt;
attribute vec4 aP;
attribute vec4 aQ;
varying vec2 vUv;
varying vec4 vP;
uniform vec3 uHero;
varying vec4 vQ;
varying vec3 vSeen;
varying vec3 vHim;
void main() {
  // A burnt roof (kind 4) lies square on its deck and keeps aQ.w for itself.
  float turn = aP.w > 3.5 ? 0.0 : aQ.w;
  float c = cos(turn); float s = sin(turn);
  // A burnt roof (kind 4) is a rectangle, aP.y its depth over its width; every other piece is square.
  vec2 q = vec2(position.x * c - position.y * s, position.x * s + position.y * c) * (aP.w > 3.5 ? vec2(aP.x, aP.x * aP.y) : vec2(aP.x));
  vUv = position.xy;
  vP = aP;
  vQ = aQ;
  vSeen = (modelViewMatrix * vec4(aAt + vec3(q, 0.0), 1.0)).xyz;
  vHim = (modelViewMatrix * vec4(uHero, 1.0)).xyz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(aAt + vec3(q, 0.0), 1.0);
}`

const FLOOR_FRAG = /* glsl */ `
precision highp float;
uniform float uTime;
uniform vec3 uClear[4];
uniform vec3 uSteel[4];
uniform float uPale;
uniform float uTrailSoft;
varying vec2 vUv;
varying vec4 vP;
varying vec4 vQ;
varying vec3 vSeen;
varying vec3 vHim;
${NOISE}
void main() {
  float r = length(vUv);
  float seed = vP.z;
  vec3 rgb = vec3(0.0);
  float a = 0.0;
  if (vP.w < 0.5) {
    // Scorch: a ragged black burn, darkest in the middle, with spatters thrown out of it; cinders glow in its cracks and cool.
    float ang = atan(vUv.y, vUv.x);
    float edge = 0.34 + 0.5 * fbm(vec2(cos(ang), sin(ang)) * 1.7 + seed * 41.0);
    float grain = fbm(vUv * 5.0 + seed * 17.0);
    float soot = (1.0 - smoothstep(edge * 0.35, edge, r + (grain - 0.5) * 0.3)) * (0.55 + 0.45 * grain);
    float spat = smoothstep(0.62, 0.8, fbm(vUv * 9.0 + seed * 3.0)) * (1.0 - smoothstep(edge * 0.8, min(1.0, edge * 1.9), r));
    a = clamp(max(soot, spat * 0.8), 0.0, 1.0) * vQ.x * (1.0 - smoothstep(0.9, 1.0, r));
    float crack = pow(1.0 - abs(fbm(vUv * 6.5 + seed * 59.0) - 0.5) * 2.0, 9.0);
    float cool = vQ.z;
    vec3 hot = vQ.y > 0.5 ? mix(uSteel[1], uSteel[3], cool * cool) : mix(uClear[1], uClear[3], cool * cool);
    rgb = hot * crack * cool * soot * (0.6 + 0.4 * sin(uTime * 9.0 + seed * 40.0 + grain * 12.0)) * 1.4;
  } else if (vP.w > 1.5 && vP.w < 2.5) {
    // A piece of the scorched trail: a solid ragged burn, black in the middle, with cinders that glow as points and cool to red, then to nothing.
    float grain = fbm(vUv * 3.2 + seed * 17.0);
    float soot = 1.0 - smoothstep(0.3, 0.86, r + (grain - 0.5) * 0.7);
    // fx.scorch's field soft (0 when left out, and then nothing here changes): by its share a piece is a smudge with no edge, darkest in its
    // middle and gone before its square ends, so the row reads as soot rubbed into the floor and not as a line drawn on it.
    if (uTrailSoft > 0.0) { float smudge = 1.0 - smoothstep(0.0, 0.95, r + (grain - 0.5) * 0.3); soot = mix(soot, smudge * ${KIT_SOFT.deep}, uTrailSoft); }
    a = soot * vQ.x;
    float cool = vQ.z;
    float dots = smoothstep(0.6, 0.74, fbm(vUv * 6.0 + seed * 59.0)) * soot;
    vec3 hot = vQ.y > 0.5 ? mix(uSteel[0], uSteel[2], cool * cool) : mix(uClear[0], uClear[2], cool * cool);
    rgb = hot * dots * cool * (0.55 + 0.45 * sin(uTime * 8.0 + seed * 40.0 + grain * 14.0)) * 1.3 + hot * soot * cool * cool * 0.12;
  } else if (vP.w > 3.5) {
    // The burnt deck of a roof that burns: one rectangle, the deck's own. The burn spreads from under the flames with a ragged front, black and uneven behind it; the front and the cracks glow while the fire burns. vQ: its darkness, its glow, how far it has spread, where the fire's middle lies across the depth.
    vec2 p = vUv * vec2(1.0, vP.y);
    vec2 from = p - vec2(0.0, vQ.w * vP.y);
    float d = length(from * vec2(0.8, 1.25));
    float n1 = fbm(p * 2.6 + seed * 17.0);
    float n2 = fbm(p * 8.0 + seed * 5.0);
    float n3 = fbm(p * 19.0 + seed * 3.0);
    float reach = vQ.z * (0.6 + 0.9 * n1);
    float soot = (1.0 - smoothstep(reach * 0.7, reach, d + (n2 - 0.5) * 0.16)) * (0.88 + 0.12 * n3);
    // Never past the deck's edge: the last of it fades into the foot of the parapet.
    float rim = (1.0 - smoothstep(0.93, 1.0, abs(vUv.x))) * (1.0 - smoothstep(0.9, 1.0, abs(vUv.y)));
    a = soot * vQ.x * rim;
    float front = smoothstep(reach * 0.74, reach * 0.94, d + (n2 - 0.5) * 0.16) * soot * smoothstep(0.45, 0.65, n3);
    // Thin cracks, hot near the front and nearly cold behind it, where the roof has burnt out.
    float crack = pow(1.0 - abs(fbm(p * 7.5 + seed * 59.0) - 0.5) * 2.0, 30.0) * soot * (0.15 + 0.85 * smoothstep(reach * 0.4, reach * 0.9, d));
    float flick = 0.6 + 0.4 * sin(uTime * 9.0 + seed * 40.0 + n2 * 14.0);
    rgb = (mix(uSteel[1], uSteel[3], 0.35) * crack * 0.9 + uSteel[1] * front * 1.2) * vQ.y * flick * rim;
  } else if (vP.w > 2.5) {
    // The light of a cup's lamp on the floor: a warm amber pool laid on the floor, not added to it, so it shows on a pale floor too; soft and uneven, with no edge, strongest near the ring.
    float n = fbm(vUv * 2.6 + seed * 7.0);
    float d = max(0.0, 1.0 - r * (0.9 + 0.3 * n));
    // Thinner under the cup's own plate, softly, so the chrome keeps its lights and darks.
    a = smoothstep(0.0, 0.75, d) * (0.7 + 0.3 * d) * vQ.x * mix(0.4, 1.0, smoothstep(vP.y * 0.7, vP.y * 1.5, r + (n - 0.5) * 0.12));
    rgb = vQ.yzw * a;
  } else {
    // The pool of light: soft and uneven, added to the floor.
    float n = fbm(vUv * 2.2 + seed * 7.0 + vec2(uTime * 0.9, -uTime * 0.6));
    float d = max(0.0, 1.0 - r * (0.9 + 0.35 * n));
    rgb = (vQ.y > 0.5 ? uSteel[2] : uClear[2]) * d * d * (0.6 + 0.4 * d) * vQ.x;
    // The option kitfx.pale: the pool has a hole where his glass hides it from the lens, so the floor seen through him keeps its own colour.
    if (uPale > 0.0) rgb *= mix(1.0, smoothstep(${(BALL * 0.5).toFixed(4)}, ${(BALL * 0.58).toFixed(4)}, length(cross(normalize(vSeen), vHim))), uPale);
  }
  gl_FragColor = vec4(rgb, a);
}`

interface Floor { mesh: THREE.Mesh; geo: THREE.InstancedBufferGeometry; at: Float32Array; p: Float32Array; q: Float32Array; mat: THREE.ShaderMaterial }
const floors = new WeakMap<THREE.Object3D, Floor>()
// The sunken deck of each roof that burns black, as the roof's own file gives it (px of the model): the deck lies `under` below the building's top, the walls stand `wall` in from the site (the right wall `right`), the felt lies `felt` in from the walls.
const DECKS: Record<string, { under: number; wall: number; right: number; felt: number }> = { 'street.firehouse': FIREHOUSE_DECK }
const MOST_FLOOR = SCORCH.marks + TRAIL.points + BALLS + CUP.pools + STORM.pools + CHAR.on.length

function buildFloor(group: THREE.Object3D): Floor {
  const geo = new THREE.InstancedBufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3))
  geo.setIndex([0, 1, 2, 0, 2, 3])
  const at = new Float32Array(MOST_FLOOR * 3)
  const p = new Float32Array(MOST_FLOOR * 4)
  const q = new Float32Array(MOST_FLOOR * 4)
  geo.setAttribute('aAt', new THREE.InstancedBufferAttribute(at, 3))
  geo.setAttribute('aP', new THREE.InstancedBufferAttribute(p, 4))
  geo.setAttribute('aQ', new THREE.InstancedBufferAttribute(q, 4))
  geo.instanceCount = 0
  const vec = (c: [number, number, number]): THREE.Vector3 => new THREE.Vector3(c[0], c[1], c[2])
  const mat = new THREE.ShaderMaterial({
    vertexShader: FLOOR_VERT,
    fragmentShader: FLOOR_FRAG,
    uniforms: { uTime: { value: 0 }, uHero: { value: new THREE.Vector3() }, uPale: { value: 0 }, uTrailSoft: { value: 0 }, uClear: { value: FLAME_CLEAR.map(vec) }, uSteel: { value: FLAME_STEEL.map(vec) } },
    transparent: true,
    depthWrite: false,
    depthTest: true,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.OneFactor,
    blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    toneMapped: false
  })
  const mesh = new THREE.Mesh(geo, mat)
  mesh.name = 'pinfx-floor'
  mesh.frustumCulled = false
  mesh.renderOrder = 5
  mesh.userData.order = 5
  mesh.visible = false
  group.add(mesh)
  const f: Floor = { mesh, geo, at, p, q, mat }
  floors.set(group, f)
  return f
}

// A ROOF FIRE DIED DOWN TO EMBERS (the kit's `embers` 0 to 1 in roofFire, T88 M), all at embers 1: `short`: how much shorter the last flames are
// (they also thin out to none); `smoke`: how much of the wisps of smoke goes (the column goes whole); `fewer`: the share of the rising sparks left
// out; `low`: how much less they rise; `dim`: how much dimmer; `bed`: the bed's width against the fire's; `bedLevel`: its level; `light`: the
// share of the fire's light on the table that is left; `coals`: how many coals lie on the bed, `coalWide` their half width in balls, `coalAge`
// where on an ember's way from pale to red they stand (0.85: red, and faded, which `coalLevel` makes up for), `coalLevel` their level.
const EMBERS_LOOK = { short: 0.7, smoke: 0.75, fewer: 0.7, low: 0.8, dim: 0.6, bed: 0.55, bedLevel: 0.75, light: 0.12, coals: 16, coalWide: 0.06, coalAge: 0.85, coalLevel: 2.4 }
// The town on fire: the roofs that burn in this zone. One more mesh of the same pieces, drawn in a steel ball's orange so the clear ball stays the brightest thing; built only when the page hands over a shape `kitfx.roof.*`.
// The fire's end as a charred glowing edge (T111): a stretch of rim every so many balls, the share of stretches left dark, a stretch's half width in
// balls, its level, where it stands on hot metal's way from dull red (0) to yellow (1), how far it is drawn toward the lens (pixels of the table);
// the thread of smoke: its pieces, a piece's life in seconds, how high it climbs in balls, how dark it is; the glowing points (the sheet critic,
// 8:17 AM MT December 4: "embers as glowing points a viewer sees at half the draft's size"): a point's half width in balls, where it stands on an
// ember's way from pale to red, the share of the rim's stretches that carry one, its level beside a coal's (at 0.15 of a ball, 0.5 and a coal's
// whole level the rim was a row of pale lamps: SEEN on signHit+5 and +9, 8:22 AM MT December 4; at 0.085, 0.72 and 0.6 they were hardly seen at half the draft's size). The roof's own coals grow to the same size with `edge`.
const EDGE = { every: 0.45, gaps: 0.3, wide: 0.05, level: 1, cool: 0.55, pull: 4, threads: 3, threadLife: 1.8, threadClimb: 1.6, threadDark: 0.55, point: 0.125, pointAge: 0.7, points: 0.6, pointLevel: 0.85 }
const MOST_ROOF = 12 * (TOWN.tongues + TOWN.smoke + TOWN.column + TOWN.embers + 1) + 160
const roofed = new WeakMap<THREE.Object3D, Built>()
function roofs(group: THREE.Object3D, z: Zone, ctx: RealContext): void {
  let b = roofed.get(group)
  const mine = ctx.list.filter((s) => s.id.startsWith('kitfx.roof.') && s.v !== undefined && s.v.length >= 9 && s.v[0]! > 0 && home(s.y) === z.id)
  if (mine.length === 0) {
    if (b) b.mesh.visible = false
    return
  }
  // The roofs' mesh and the balls' share a draw order and a place, so the renderer draws them in the order they were made. In one run of the film the balls' is made first (the smoke of the frenzies comes long before a roof burns) and the roofs' fire lies over the balls'. A piece of the film that starts when the roofs burn already must come to the same picture: the balls' mesh is made first here too, still hidden.
  if (!b) {
    if (!made.has(group)) build(group)
    b = build(group, MOST_ROOF, 'pinfx-roof', 7, roofed)
  }
  let n = 0
  const put = (x: number, y: number, zz: number, ax: number, ay: number, az: number, wide: number, age: number, seed: number, kind: number, level: number, extra: number, more = 0): void => {
    if (n >= MOST_ROOF) return
    b!.at.set([x, y, zz], n * 3)
    b!.axis.set([ax, ay, az], n * 3)
    b!.p.set([wide, age, seed, kind], n * 4)
    b!.q.set([level, 1, extra, more], n * 4)
    n++
  }
  let time = 0
  for (const kind of [0, 1]) {
    for (const s of mine) {
      const v = s.v!
      const level = v[0]!
      const m = Math.round(v[1]!)
      time = v[2]!
      const since = v[3]!
      const w = v[4]!
      const h = v[5]!
      const tall = v[6]!
      const round = v[7]! > 0.5
      // The puff of smoke a roof gives when the gust puts it out: it swells and is gone with the fire.
      const gust = v[8]! > 0.5 ? Math.sin(Math.PI * (1 - level)) : 0
      const laid = v[8]! > 0.5 ? 1 - level : 0
      const at = local(z, s.x, s.y, s.z0)
      // The fire died down to embers (the kit's `embers`, T88 M): 0 the fire as it was, 1 embers alone.
      const e = Math.max(0, Math.min(1, v[10] ?? 0))
      // The fire's end as a charred glowing edge (the kit's `edge`, T111): 0 off; as it rises the bed and the sparks go out and the coals grow to glowing points.
      const edge = e * Math.max(0, Math.min(1, v[11] ?? 0))
      // A place on the roof: on a round building its rim, on a square one its back part, away from the sign on its front.
      const place = (key: number): [number, number] => {
        if (round) {
          const turn = chance(key, m * 31 + 1) * Math.PI * 2
          const r = (0.3 + 0.16 * chance(key, m * 31 + 2)) * w
          return [Math.cos(turn) * r, Math.sin(turn) * r]
        }
        return [(chance(key, m * 31 + 1) - 0.5) * w * 0.86, (-0.5 + chance(key, m * 31 + 2) * TOWN.share) * h + 0.06 * h]
      }
      if (kind === 0) {
        for (let i = 0; i < TOWN.smoke; i++) {
          const life = TOWN.smokeLife * (0.8 + 0.4 * chance(i, m * 31 + 11))
          const u = time / life + chance(i, m * 31 + 12)
          const a01 = u - Math.floor(u)
          if (a01 * life > since) continue
          const key = i + Math.floor(u) * 131
          const [px, py] = place(key)
          put(at[0] + px * 0.5, at[1] + py * 0.5, at[2] + tall * 0.6 + TOWN.smokeClimb * BALL * a01 * life, (chance(key, 14) - 0.5) * 0.8 * BALL, 0, (1.2 + 1.2 * a01) * BALL, (0.12 + 0.16 * a01) * BALL, a01, chance(key, 13), 0, 1, TOWN.smokeDark * Math.max(level, gust * 0.8) * (1 - EMBERS_LOOK.smoke * e))
        }
        // A column of dark smoke over the fire, lit orange from below.
        for (let i = 0; i < TOWN.column; i++) {
          const life = TOWN.columnLife * (0.85 + 0.3 * chance(i, m * 31 + 15))
          const u = time / life + chance(i, m * 31 + 16)
          const a01 = u - Math.floor(u)
          if (a01 * life > since || e >= 1) continue
          const key = i + Math.floor(u) * 131
          const [px, py] = place(key)
          const up = TOWN.columnClimb * BALL * a01 * life
          // The fire on the floor draws the air in: every column leans toward the middle of the table, so those of the buildings at the sides stand over the sky and not over one another.
          const draw = (at[0] < 0 ? 1 : -1) * (TOWN.columnDraw + (chance(key, 17) - 0.5) * 0.12)
          put(at[0] + px * 0.2 + draw * up, at[1] + py * 0.2, at[2] + tall * 0.4 + up, draw * (1.4 + 1.4 * a01) * BALL, 0, (1.4 + 1.4 * a01) * BALL, span(TOWN.columnWide, a01) * BALL, a01, chance(key, 19), 0, 1, TOWN.columnDark * Math.max(level, gust * 0.8) * (1 - e), 1)
        }
        // The one thin thread of smoke off the charred rim: three pieces of it, each rising and thinning in its turn.
        if (edge > 0) for (let i = 0; i < EDGE.threads; i++) {
          const u = time / EDGE.threadLife + i / EDGE.threads
          const a01 = u - Math.floor(u)
          const sway = Math.sin(time * 1.3 + i * 2.1) * 0.06 * BALL
          put(at[0] + (round ? 0.3 : 0.32) * w + sway * a01, at[1] - 0.45 * h, at[2] + EDGE.threadClimb * BALL * a01, 0.1 * BALL * a01, 0, (0.7 + 0.5 * a01) * BALL, (0.07 + 0.08 * a01) * BALL, 0.2 + 0.5 * a01, chance(i, m * 31 + 61), 0, 1, EDGE.threadDark * edge * level, 0)
        }
        continue
      }
      // THE CHARRED RIM (the kit's `edge`): stretches of the roof's rim glowing dull red, broken, each breathing on its own beat. They lie on the rim
      // and do not rise.
      if (edge > 0) {
        const round2 = round ? Math.max(8, Math.round(Math.PI * w / (EDGE.every * BALL))) : 0
        const sides: [number, number, number, number][] = round ? [] : [[-w / 2, -h / 2, w / 2, -h / 2], [w / 2, -h / 2, w / 2, h / 2], [w / 2, h / 2, -w / 2, h / 2], [-w / 2, h / 2, -w / 2, -h / 2]]
        for (let i = 0; i < round2; i++) { const t0 = (i / round2) * Math.PI * 2, t1 = ((i + 1) / round2) * Math.PI * 2; sides.push([Math.cos(t0) * w / 2, Math.sin(t0) * w / 2, Math.cos(t1) * w / 2, Math.sin(t1) * w / 2]) }
        let k = 0
        for (const [x0, y0, x1, y1] of sides) {
          const count = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / (EDGE.every * BALL)))
          for (let i = 0; i < count; i++, k++) {
            if (chance(k, m * 31 + 62) < EDGE.gaps) continue
            const beat = 0.5 + 0.5 * Math.sin(time * (1.1 + 1.6 * chance(k, m * 31 + 63)) + chance(k, m * 31 + 64) * 6.3)
            const f0 = (i - 0.15) / count, f1 = (i + 1.15) / count
            put(at[0] + x0 + (x1 - x0) * f0, at[1] + y0 + (y1 - y0) * f0, at[2] + 0.02 * BALL, (x1 - x0) * (f1 - f0), (y1 - y0) * (f1 - f0), 0, EDGE.wide * BALL, 0, chance(k, m * 31 + 65), 9, level * edge * EDGE.level * (0.45 + 0.55 * beat), EDGE.cool, EDGE.pull)
            // A glowing point on most stretches: an ember a viewer sees at the film's size.
            if (chance(k, m * 31 + 67) < EDGE.points) put(at[0] + x0 + (x1 - x0) * (i + 0.5) / count, at[1] + y0 + (y1 - y0) * (i + 0.5) / count, at[2] + 0.08 * BALL, 0, 0, 0, EDGE.point * BALL * (0.7 + 0.6 * chance(k, m * 31 + 68)), EDGE.pointAge, chance(k, m * 31 + 69), 2, level * edge * EMBERS_LOOK.coalLevel * EDGE.pointLevel * (0.5 + 0.5 * beat), 0)
          }
        }
      }
      // Embers rise from the fire and drift.
      for (let i = 0; i < TOWN.embers; i++) {
        const life = TOWN.emberLife * (0.6 + 0.8 * chance(i, m * 31 + 21))
        const u = time / life + chance(i, m * 31 + 22)
        const a01 = u - Math.floor(u)
        const age = a01 * life
        if (age > since || chance(i, m * 31 + 41) < EMBERS_LOOK.fewer * e || chance(i, m * 31 + 66) < edge) continue
        const key = i + Math.floor(u) * 131
        const [px, py] = place(key)
        const drift = (chance(key, 23) - 0.35) * TOWN.emberDrift * BALL
        const sway = Math.sin(age * (2 + 3 * chance(key, 24)) + chance(key, 25) * 6.3) * 0.25 * BALL
        put(at[0] + px + drift * age + sway, at[1] + py, at[2] + tall * 0.3 * (1 - e) + span(TOWN.emberRise, chance(key, 26)) * BALL * age * (1 - EMBERS_LOOK.low * e), 0, 0, 0, TOWN.emberWide * BALL * (0.5 + 1.3 * chance(key, 27) * chance(key, 28)), a01, chance(key, 29), 2, level * (0.3 + 0.7 * Math.pow(chance(key, 30), 3)) * (1 - EMBERS_LOOK.dim * e), 0)
      }
      // The coals that lie on the roof once the flames are down: dull red dots that breathe, each on its own beat. They do not rise. They lie
      // over the whole roof, out to its rim (not only under the flames, which stand behind the sign and the lamp), so that a low lens and a
      // lens from the front both see some of them.
      if (e > 0) for (let i = 0; i < EMBERS_LOOK.coals; i++) {
        const px = (chance(i, m * 31 + 55) - 0.5) * w * 0.9
        const py = (chance(i, m * 31 + 56) - 0.5) * h * 0.9
        const beat = 0.5 + 0.5 * Math.sin(time * (1.6 + 2.2 * chance(i, m * 31 + 51)) + chance(i, m * 31 + 52) * 6.3)
        put(at[0] + px, at[1] + py, at[2] + 0.06 * BALL, 0, 0, 0, (EMBERS_LOOK.coalWide + (EDGE.point - EMBERS_LOOK.coalWide) * edge) * BALL * (0.6 + 0.8 * chance(i, m * 31 + 53)), EMBERS_LOOK.coalAge + (EDGE.pointAge - EMBERS_LOOK.coalAge) * edge, chance(i, m * 31 + 54), 2, level * e * EMBERS_LOOK.coalLevel * (1 - (1 - EDGE.pointLevel) * edge) * (0.45 + 0.55 * beat), 0)
      }
      for (let i = 0; i < TOWN.tongues; i++) {
        const life = TOWN.life * (0.7 + 0.6 * chance(i, m * 31 + 3))
        const u = time / life + chance(i, m * 31 + 4)
        const a01 = u - Math.floor(u)
        // Dying to embers the flames thin out and shorten, each to nothing in its turn: at 1 none is left.
        if (a01 * life > since || chance(i, m * 31 + 43) < e) continue
        const key = i + Math.floor(u) * 131
        const [px, py] = place(key)
        const size = 0.45 + 0.55 * chance(key, 5) * chance(key, 5)
        const long = tall * size * level * (0.5 + 0.5 * Math.sin(Math.PI * Math.min(1, 0.2 + a01))) * (1 - EMBERS_LOOK.short * e)
        // The gust that puts the town out lays the flames over as they die.
        put(at[0] + px, at[1] + py, at[2] - 2, (chance(key, 6) - 0.5) * long * 0.35 + laid * long, (chance(key, 7) - 0.5) * long * 0.35, long * (1 - 0.6 * laid), TOWN.wide * BALL * (0.6 + 0.5 * size), a01, chance(key, 8), 1, level, 0.25)
      }
      // A fire flickers; embers breathe slowly.
      const quick = 0.75 + 0.25 * Math.sin(time * 19 + m * 2.1 + Math.sin(time * 7.7 + m) * 2)
      const flick = quick + (0.8 + 0.2 * Math.sin(time * 2.3 + m) - quick) * e
      // The bed of the fire: a soft uneven glow on the roof, which is what the camera sees of it from above. At embers it is smaller, dimmer and
      // dark red (its last number over 1 tells the shader how far).
      put(at[0], at[1] + (round ? 0 : (TOWN.share / 2 - 0.5) * h), at[2] + 0.1 * BALL, 0, 0, 0, TOWN.bed * Math.max(w, h) * (1 - (1 - EMBERS_LOOK.bed) * e), (1 - CHAR.bed) * ((v[9] ?? 0) > 0 ? Math.min(1, since / CHAR.grow) : 0), m * 0.37, 3, level * (1 - (1 - EMBERS_LOOK.bedLevel) * e) * (1 - edge), TOWN.bedPower * flick, 1 + e)
      ctx.light({ x: s.x, y: s.y, z: s.z0 + 0.6 * BALL, colour: LIGHT_STEEL, power: TOWN.light * level * flick * (1 - (1 - EMBERS_LOOK.light) * e), reach: TOWN.reach * BALL })
    }
  }
  for (const name of ['aAt', 'aAxis', 'aP', 'aQ']) (b.geo.getAttribute(name) as THREE.InstancedBufferAttribute).needsUpdate = true
  b.geo.instanceCount = n
  b.mat.uniforms.uTime!.value = time
  b.mat.uniforms.uLean!.value = TOWN.lean
  const hero = ctx.byId.get('kitfx.fire.0')
  const lit = hero !== undefined && hero.v !== undefined && hero.v[0]! > 0 && home(hero.y) === z.id
  if (lit) b.mat.uniforms.uHero!.value.set(...local(z, hero!.x, hero!.y, hero!.z0))
  b.mat.uniforms.uGuard!.value = lit ? 1 : 0
  b.mesh.visible = n > 0
}

export function poseFire(group: THREE.Object3D, z: Zone, ctx: RealContext): void {
  if (z.tier < 0) return
  roofs(group, z, ctx)
  const pools = fire(group, z, ctx)
  air(group, z, ctx)
  let f = floors.get(group)
  const marks: Shape[] = []
  for (const s of ctx.list) if (s.id.startsWith('kitfx.mark.') && s.v && s.v.length >= 4 && zoneAt(s.y) === z.id) marks.push(s)
  const trail = ctx.byId.get('kitfx.trail')
  // The lamps of the cups that were hit, on this tier.
  const lamps: Shape[] = []
  for (const s of ctx.list) if (s.id.startsWith('kitfx.cup.') && s.v && s.v.length >= 6 && s.v[0]! < CUP.pool && zoneAt(s.y) === z.id) lamps.push(s)
  // The bolts that stand on a cup of this tier: each throws a cold light on the floor round the cup's foot.
  const bolts: Shape[] = []
  for (const s of ctx.list) if (s.id.startsWith('kitfx.bolt.') && s.v && s.v.length >= 6 && zoneAt(s.y) === z.id) bolts.push(s)
  // The roofs that burn black in this zone.
  const chars: Shape[] = []
  for (const s of ctx.list) if (s.id.startsWith('kitfx.roof.') && s.v && s.v.length >= 10 && s.v[0]! > 0 && s.v[9]! > 0 && home(s.y) === z.id) chars.push(s)
  if (marks.length === 0 && pools.length === 0 && !trail && lamps.length === 0 && bolts.length === 0 && chars.length === 0) {
    if (f) f.mesh.visible = false
    return
  }
  if (!f) f = buildFloor(group)
  let n = 0
  let time = ctx.time
  for (const s of marks) {
    if (n >= SCORCH.marks) break
    const v = s.v!
    const age = v[0]!
    const at = local(z, s.x, s.y, s.z0)
    const size = span(SCORCH.scorch, v[3]!) * BALL * 0.5 * (0.6 + 0.4 * Math.min(1, age / 0.08))
    f.at.set([at[0], at[1], at[2] + SCORCH.lift], n * 3)
    f.p.set([size / 0.62, age, chance(Math.round(v[1]!), 3), 0], n * 4)
    f.q.set([SCORCH.dark * (v[4] ?? 1), v[2]! === 0 ? 0 : 1, Math.max(0, 1 - age / SCORCH.glow) * (v[4] ?? 1), v[3]! * 6.283], n * 4)
    n++
  }
  // The scorched trail: a row of small ragged burns that run into one another, the newest still glowing.
  // T101 a: no wider than a third of his glass (the whole piece, its ragged edge with it) and dark: a scorch, not a gold band. Its cinders glow
  // only right behind him, for `glow` seconds, at `hot` of what they were. So narrow a piece does not reach the next at his speed, so the way
  // between two points is filled with pieces `every` balls apart; the newest are laid first, so it is the oldest end that is left out if the
  // page's count runs out.
  let trailSoft = 0
  if (trail && trail.v) {
    const v = trail.v
    // The short trail: one number 1 stands after the last point, and then a point's share thins its piece as well as paling it.
    const short = v[2 + v[1]! * 6] === 1
    // A second number after the points: the soft share (fx.scorch's field soft); none, and the trail is as it was.
    const softTrail = Math.max(0, Math.min(1, v[3 + v[1]! * 6] ?? 0))
    trailSoft = softTrail
    for (let j = v[1]! - 1; j >= 0 && n < SCORCH.marks + TRAIL.points; j--) {
      const k = 2 + j * 6
      if (zoneAt(v[k + 2]!) !== z.id) continue
      const left = softTrail > 0 && short ? v[0]! * Math.pow(v[k + 5]!, 1 + (KIT_SOFT.fade - 1) * softTrail) : v[0]! * v[k + 5]!
      // The older neighbour, if the way between the two is one stretch of floor.
      const o = j > 0 ? k - 6 : -1
      const gap = o >= 0 ? Math.hypot(v[o + 1]! - v[k + 1]!, v[o + 2]! - v[k + 2]!) : 0
      const joined = o >= 0 && gap < KIT_TRAIL.join * BALL && v[o + 3]! === v[k + 3]! && zoneAt(v[o + 2]!) === z.id
      const pieces = joined ? Math.max(1, Math.ceil(gap / (KIT_TRAIL.every * BALL))) : 1
      for (let i = 0; i < pieces && n < SCORCH.marks + TRAIL.points; i++) {
        const u = i / pieces
        const px = joined ? v[k + 1]! + (v[o + 1]! - v[k + 1]!) * u : v[k + 1]!
        const py = joined ? v[k + 2]! + (v[o + 2]! - v[k + 2]!) * u : v[k + 2]!
        const age = joined ? v[k]! + (v[o]! - v[k]!) * u : v[k]!
        const at = local(z, px, py, v[k + 3]!)
        const key = Math.round(v[k + 1]! * 7 + v[k + 2]! * 13) + i * 131
        const share = short ? (joined ? v[k + 5]! + (v[o + 5]! - v[k + 5]!) * u : v[k + 5]!) : 1
        const size = span(KIT_TRAIL.wide, chance(key, 5)) * BALL * 0.5 * (0.5 + 0.5 * Math.min(1, age / 0.12)) * (short ? KIT_BURN.thin + (1 - KIT_BURN.thin) * share : 1)
        f.at.set([at[0] + (chance(key, 8) - 0.5) * KIT_TRAIL.stray * BALL, at[1] + (chance(key, 9) - 0.5) * KIT_TRAIL.stray * BALL, at[2] + SCORCH.lift], n * 3)
        f.p.set([size, age, chance(key, 3), 2], n * 4)
        f.q.set([TRAIL.dark * left, v[k + 4]! === 0 ? 0 : 1, Math.max(0, 1 - age / KIT_TRAIL.glow) * left * KIT_TRAIL.hot, chance(key, 4) * 6.283], n * 4)
        n++
      }
    }
  }
  for (const pool of pools) {
    const high = Math.max(0, pool[2]! - BALL / 2) / BALL
    const size = (FIRE.pool + high * 0.8) * BALL
    time = Math.max(time, 0)
    f.at.set([pool[0]!, pool[1]!, SCORCH.lift + 1], n * 3)
    f.p.set([size, 0, pool[5]! * 0.31, 1], n * 4)
    f.q.set([(FIRE.poolLevel * pool[3]!) / (1 + high * high * 0.5), pool[4]!, 0, 0], n * 4)
    n++
  }
  // The newest first, so a cup hit again and again keeps its light.
  for (let j = lamps.length - 1, used = 0; j >= 0 && used < CUP.pools; j--, used++) {
    const v = lamps[j]!.v!
    const k = 1 - v[0]! / CUP.pool
    const strong = 0.5 + 0.5 * Math.min(1, Math.max(0, (v[4]! - 1) / 2))
    const at = local(z, lamps[j]!.x - v[2]! * v[5]! * BALL * CUP.poolOff, lamps[j]!.y - v[3]! * v[5]! * BALL * CUP.poolOff, lamps[j]!.z0)
    f.at.set([at[0], at[1], at[2] + SCORCH.lift + 1], n * 3)
    f.p.set([CUP.poolWide * BALL, CUP_SIZE.ringOut / (CUP.poolWide * BALL), chance(Math.round(v[1]!), 141), 3], n * 4)
    f.q.set([CUP.poolLevel * Math.pow(k, 1.5) * strong, CUP.poolColour[0]!, CUP.poolColour[1]!, CUP.poolColour[2]!], n * 4)
    n++
  }
  // The cold light of a bolt on the floor, laid on it like the lamp's: under the cup it leaves and, when it goes to another cup, under that one too.
  for (let j = bolts.length - 1, used = 0; j >= 0 && used < STORM.pools; j--) {
    const v = bolts[j]!.v!
    const k = (1 - v[0]! * v[0]!) * STORM.poolLevel * (v[7] ?? 1)
    const feet: [number, number, number][] = [local(z, bolts[j]!.x, bolts[j]!.y, bolts[j]!.z0)]
    if ((v[6] ?? 0) < 0.5) feet.push(local(z, v[3]!, v[4]!, v[5]!))
    for (const at of feet) {
      if (used >= STORM.pools) break
      f.at.set([at[0], at[1], at[2] + SCORCH.lift + 1.5], n * 3)
      f.p.set([STORM.poolWide * BALL, CUP_SIZE.ringOut / (STORM.poolWide * BALL), chance(Math.round(v[1]!) + used, 143), 3], n * 4)
      f.q.set([k, STORM.poolColour[0]!, STORM.poolColour[1]!, STORM.poolColour[2]!], n * 4)
      n++
      used++
    }
  }
  // The burnt deck of a roof that burns: one rectangle laid on the sunken deck and no larger than it. The burn spreads from under the flames from the first flame on and goes out with the fire.
  for (const s of chars) {
    if (n >= MOST_FLOOR) break
    const v = s.v!
    const level = v[0]!
    const since = v[3]!
    const deck = DECKS[CHAR.on[Math.round(v[9]!) - 1] ?? '']
    if (!deck) continue
    // The felt's rectangle inside the building's outline: not the same distance in on the left and on the right.
    const left = deck.wall + deck.felt
    const right = deck.right + deck.felt
    const hw = (v[4]! - left - right) / 2
    const hh = v[5]! / 2 - deck.wall - deck.felt
    if (hw <= 0 || hh <= 0) continue
    const at = local(z, s.x, s.y, s.z0)
    const k = Math.min(1, since / CHAR.grow)
    // The flames stand on the part of the roof `place` in the roofs gives them: the burn starts under its middle.
    const middle = ((TOWN.share / 2 - 0.44) * v[5]!) / hh
    f.at.set([at[0] + (left - right) / 2, at[1], at[2] - deck.under + CHAR.lift], n * 3)
    f.p.set([hw, hh / hw, chance(Math.round(v[1]!), 44), 4], n * 4)
    f.q.set([CHAR.dark * Math.min(1, since / 0.4) * (v[8]! > 0.5 ? level : 1), CHAR.glow * level, CHAR.small + (CHAR.reach - CHAR.small) * k * (2 - k), middle], n * 4)
    n++
  }
  for (const name of ['aAt', 'aP', 'aQ']) (f.geo.getAttribute(name) as THREE.InstancedBufferAttribute).needsUpdate = true
  f.geo.instanceCount = n
  f.mat.uniforms.uTime!.value = made.get(group)?.mat.uniforms.uTime!.value ?? time
  f.mat.uniforms.uTrailSoft!.value = trailSoft
  const fireOf = made.get(group)?.mat.uniforms
  f.mat.uniforms.uPale!.value = fireOf?.uPale?.value ?? 0
  if (fireOf?.uHero) f.mat.uniforms.uHero!.value.copy(fireOf.uHero.value)
  f.mesh.visible = n > 0
}
