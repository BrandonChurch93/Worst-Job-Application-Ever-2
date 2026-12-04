// The effects of the pinball scene, drawn: the burning ball. In the film alone: nothing here is built until the page hands over a shape `pinfx.*`, and the live site never does.
// One mesh of flat pieces that face the camera draws all of a fire: smoke first (it darkens what lies behind it), then the tongues from the oldest to the youngest (each a ragged flame with a hot heart and a dark edge, laid over what lies behind it and not added to it, so it holds on a bright table), then the embers.
import * as THREE from 'three'
import type { RealContext } from '../../../real/types'
import type { Shape } from '../../../stage/types'
import { zoneAt } from '../../draw'
import { BALL } from '../../layout'
import { BLACKOUT, CALM, chance, CHAR, COMET, CUP, FIRE, RAIL, RIDE, TOWN, FLAME_CLEAR, FLAME_STEEL, LIGHT_CLEAR, LIGHT_STEEL, ROOT_CLEAR, SCORCH, STEAM, STORM, TRACK, TRAIL, WORKS } from '../../pinfx'
import { local, zones, type Zone } from '../zone'
import { CUP as CUP_SIZE } from '../play/bumpers'
import { FIREHOUSE_DECK } from '../models/street/firehouse'

const BALLS = 8
const EACH = FIRE.flames + FIRE.smoke + FIRE.embers + 7 + CALM.rim + CALM.wisps + 2 * RAIL.frames + RIDE.pieces + RIDE.hug + 1 + RIDE.embers + RIDE.smoke + 1 + 2 * RIDE.shine.length * 30
const MOST = BALLS * EACH

const NOISE = /* glsl */ `
vec2 hash2(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy) * 2.0 - 1.0; }
float noise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = dot(hash2(i), f); float b = dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
  float c = dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)); float d = dot(hash2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));
  return clamp(0.5 + 0.7 * mix(mix(a, b, u.x), mix(c, d, u.x), u.y), 0.0, 1.0);
}
// One octave with the spread of fbm: for values that change with time only (a flame's height, its bow), where the fine octaves buy nothing.
float fb1(vec2 p) { return 0.5 + 0.6 * (noise(p) - 0.5); }
const mat2 TURN = mat2(0.8, -0.6, 0.6, 0.8);
// Two steps of noise only: broad and soft, no fine grain.
float soft(vec2 p) { return 0.72 * noise(p) + 0.28 * noise(TURN * p * 2.07 + 11.3); }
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
uniform vec3 uBack;
uniform vec4 uPast[${RIDE.slowBody.past + RIDE.slowBody.shed[2]! + 1}];
uniform vec2 uMorph[${RIDE.slowBody.past + RIDE.slowBody.shed[2]! + 1}];
uniform float uStand;
uniform float uEmber;
uniform float uRide;
uniform float uSlow;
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
varying float vLong;
varying vec3 vBack;
void main() {
  // How much the camera looks down on the table: 1 from straight above.
  vDown = abs(normalize((modelViewMatrix * vec4(0.0, 0.0, 1.0, 0.0)).xyz).z);
  vec4 c = modelViewMatrix * vec4(aAt, 1.0);
  vec3 toEye = normalize(-c.xyz);
  // A glowing stretch of wire is drawn on the camera's side of the wire, so the wire does not hide it.
  c.xyz += toEye * aQ.w * step(8.5, aP.w);
  // The flames on the ball are drawn a little nearer the camera than they stand, so a part of the table right under the ball does not cut them.
  c.xyz += toEye * uOver * max(step(0.5, aP.w) * step(aP.w, 1.5) * max(1.0 - smoothstep(0.0, 0.3, aQ.z), step(aQ.w, -0.5)), step(15.5, aP.w));
  // The one body of the slow run (kind 18) is a round piece, and an ember shed from its point (kind 2 with a seed of 10 or more) is put by the picture: what rides in their axes is told below.
  float body = step(17.5, aP.w);
  float shed = step(1.5, aP.w) * step(aP.w, 2.5) * step(9.5, aP.z);
  float shedOut = 1.0;
  vec3 ax = (modelViewMatrix * vec4(aAxis * (1.0 - max(body, shed)), 0.0)).xyz;
  // The way the one fire of the slow run points in the picture (x to the right, y up), and its length past its root in ball radii. At full pace it is the streak's way, back along the way he came and as long as the streak is seen; on the slow run it leans to the side he came from and stands up where he comes at the lens.
  vec3 wayB = vec3(0.0, 1.0, ${RIDE.slowBody.long.toFixed(2)});
  if (body + shed > 0.5) {
    vec3 hv = (modelViewMatrix * vec4(uHero, 1.0)).xyz;
    vec3 eh = normalize(-hv);
    vec3 upV = (modelViewMatrix * vec4(0.0, 0.0, 1.0, 0.0)).xyz;
    // An ember is put by the fire as it stood when the ember was shed (aQ.w: that many places of the way behind this one).
    float k0 = shed > 0.5 ? floor(aQ.w + 0.5) : 0.0;
    // The fire's way is the mean of its ways on the last film frames, each found anew from the way the ball came then (uPast) and seen as the lens stands now: nothing is kept from frame to frame, and the fire lags the ball's turns instead of swinging round with them.
    // On each of those frames: how far the change from the streak to the body had gone (uMorph x: by the count of film frames into the slow stretch, RIDE.slowBody.turn of them for the whole turn), the streak's way (back along the way he came, a little up), the body's way (to the side he came from, upright where he comes at the lens), and the one turned toward the other by that share.
    upV /= max(length(upV), 0.00001);
    vec2 meanV = vec2(0.0);
    float lenS = 0.0;
    float sense = 1.0;
    for (int m = 0; m < ${RIDE.slowBody.mean}; m++) {
      float km = k0 + float(m);
      vec4 pj = uPast[int(km + 0.5)];
      vec2 mj = uMorph[int(km + 0.5)];
      float mo = mj.x;
      vec3 w = (modelViewMatrix * vec4(pj.xyz, 0.0)).xyz;
      w /= max(length(w), 0.00001);
      vec3 s3 = w + upV * (${RIDE.rise.toFixed(2)} + ${(RIDE.slowRise * 0.5).toFixed(3)} * pj.w);
      s3 -= eh * dot(s3, eh);
      vec3 b3 = w - eh * dot(w, eh);
      // The body never hangs under the ball: what of the way he came points down the picture counts for little (RIDE.slowBody.low), and the fire's own lift is added, so the flame stays in the upper half and leans back from the way he goes.
      vec2 d2 = (length(b3.xy) > 0.0001 ? normalize(b3.xy) : vec2(0.0, 1.0)) * smoothstep(0.1, 0.5, length(b3));
      vec2 q2 = normalize(vec2(d2.x, max(d2.y, -${RIDE.slowBody.low.toFixed(2)}) + ${RIDE.slowBody.rise.toFixed(2)}));
      vec2 sS = length(s3.xy) > 0.0001 ? normalize(s3.xy) : vec2(0.0, 1.0);
      float angS = atan(sS.y, sS.x + 0.00001);
      float dA = atan(q2.y, q2.x + 0.00001) - angS;
      dA -= floor(dA / 6.2832 + 0.5) * 6.2832;
      // Every frame of the mean turns the same way round as the newest one, so the mean never cuts across.
      if (m == 0) sense = dA < 0.0 ? -1.0 : 1.0;
      else if (dA * sense < 0.0 && abs(dA) > 1.5708) dA += sense * 6.2832;
      float am = angS + dA * mo;
      meanV += vec2(cos(am), sin(am));
      // The streak's length while it shortens into the body (uMorph y: its share, a third less on each film frame), as long as the streak is seen.
      // It is the length the eye sees past the rim that shortens by that share (the eye sees the body to RIDE.slowBody.room[3] of its length), and the streak counts as seen to RIDE.slowBody.shrink[2] at least, so a turn of the wire toward the lens does not shorten it at one blow.
      if (m == 0) lenS = ((${(RIDE.slowBody.room[3]! * RIDE.slowBody.streak).toFixed(3)} * clamp(length(s3), ${RIDE.slowBody.shrink[2]!.toFixed(2)}, 1.0) - ${(1 - RIDE.slowBody.root).toFixed(2)}) * mj.y + ${(1 - RIDE.slowBody.root).toFixed(2)}) / ${RIDE.slowBody.room[3]!.toFixed(2)};
    }
    float ang = atan(meanV.y, meanV.x + 0.00001);
    wayB = vec3(cos(ang), sin(ang), ${RIDE.slowBody.long.toFixed(2)});
    // The body's length is cut so that its point stays inside the frame with room to spare; never under a floor, so a ball right at the frame's edge still burns. While the streak shortens into the body it is as long as the streak, and may leave the frame as the streak does.
    {
      vec4 hc = projectionMatrix * vec4(hv, 1.0);
      vec2 hn = hc.xy / max(hc.w, 0.0001);
      vec2 rN = 0.5 * uBall * vec2(projectionMatrix[0][0], projectionMatrix[1][1]) / max(-hv.z, 1.0);
      float rootB = ${RIDE.slowBody.root.toFixed(2)};
      float room = ${RIDE.slowBody.room[1]!.toFixed(2)} / rN.y + 1.0 - rootB;
      // How far the point goes up and to the side for each radius of length: along its way, and by its curl upward and its sway across it.
      float goY = wayB.y + ${RIDE.slowBody.curl.toFixed(2)} * wayB.x * wayB.x + ${(RIDE.slowBody.sway * 0.5 + RIDE.slowBody.wave[2]! * 0.5).toFixed(2)} * abs(wayB.x);
      float goX = abs(wayB.x) + ${RIDE.slowBody.curl.toFixed(2)} * abs(wayB.x * wayB.y) + ${(RIDE.slowBody.sway * 0.5 + RIDE.slowBody.wave[2]! * 0.5).toFixed(2)} * abs(wayB.y);
      if (goY > 0.05) room = min(room, (1.0 - ${RIDE.slowBody.room[0]!.toFixed(3)} - hn.y) / (rN.y * goY) - rootB);
      if (wayB.y < -0.05) room = min(room, (1.0 - ${RIDE.slowBody.room[0]!.toFixed(3)} + hn.y) / (rN.y * -wayB.y) - rootB);
      if (goX > 0.05) room = min(room, (1.0 - ${RIDE.slowBody.room[0]!.toFixed(3)} - hn.x * sign(wayB.x)) / (rN.x * goX) - rootB);
      // The eye sees the body to RIDE.slowBody.room[3] of its length only: its thin point is gone before that.
      wayB.z = max(max(min(wayB.z, room / ${(RIDE.slowBody.room[3]! * (1 + RIDE.slowBody.flick[0]! * (1 + RIDE.slowBody.flick[2]!))).toFixed(3)}), min(wayB.z, ${(RIDE.slowBody.room[2]! * RIDE.slowBody.long).toFixed(2)})), lenS);
    }
    if (shed > 0.5) {
      // An ember shed from the fire's outer half: it is put by the ball, on the fire as it stood when the ember was shed (axis x: the share of the fire's length, y: to one side, in radii). Since then (axis z: film frames) it has flown on along that way (aQ.z: radii a frame), drifted a little to one side (by its seed) and fallen (RIDE.slowBody.shedGo[3]: radii a frame, each frame). It is not drawn while it is young and still over the flame (RIDE.slowBody.shedSeen: from what age to what age, in film frames, it comes to its size), and nothing of it is drawn inside the outline of the ball (RIDE.slowBody.shedClear: from where to where, in radii from the ball's middle).
      vec2 side2 = vec2(-wayB.y, wayB.x);
      float drift = (fract(aP.z * 37.7) - 0.5) * ${(2 * RIDE.slowBody.shedGo[0]!).toFixed(3)};
      vec2 vel = wayB.xy * aQ.z + side2 * drift - vec2(0.0, ${(2 * RIDE.slowBody.shedGo[3]!).toFixed(4)} * aAxis.z);
      vec2 off2 = wayB.xy * (${RIDE.slowBody.root.toFixed(2)} + wayB.z * aAxis.x + aQ.z * aAxis.z) + side2 * (aAxis.y + drift * aAxis.z) - vec2(0.0, ${RIDE.slowBody.shedGo[3]!.toFixed(4)} * aAxis.z * aAxis.z);
      c.xyz = hv + vec3(off2, 0.0) * 0.5 * uBall;
      toEye = normalize(-c.xyz);
      ax = vec3(normalize(vel + vec2(0.0, 0.00001)), 0.0) * 0.02 * uBall;
      shedOut = smoothstep(${RIDE.slowBody.shedClear[0]!.toFixed(2)}, ${RIDE.slowBody.shedClear[1]!.toFixed(2)}, length(off2)) * smoothstep(${RIDE.slowBody.shedSeen[0]!.toFixed(2)}, ${RIDE.slowBody.shedSeen[1]!.toFixed(2)}, aAxis.z);
    }
  }
  // The corona is a round piece whose axis is the way the ball goes, as the camera sees it.
  float round = max(max(max(step(dot(aAxis, aAxis), 0.000001), step(10.5, aP.w) * step(aP.w, 12.5)), step(14.5, aP.w) * step(aP.w, 15.5)), body) * (1.0 - shed);
  float full = length(ax);
  vGo = full > 0.0001 ? ax.xy / full : vec2(0.0);
  // A flame that stands on a roof is seen end-on from above: there it is leaned toward the top of the picture by uLean of its length, so the camera still sees a flame and not a dot.
  // A tongue of the fire on the wire that points at the camera is fanned out from the ball, so it is seen as a flame that stands off the glass and not as a band.
  vec3 heroV = (modelViewMatrix * vec4(uHero, 1.0)).xyz;
  // On a run the film shows slowly, such tongues do not stand round the ball like a crown: they are rooted on the one side of the rim where the way he came lies in the picture, and all lean that way, a little apart.
  vec3 eyeH = normalize(-heroV);
  vec3 backS = (modelViewMatrix * vec4(uBack, 1.0)).xyz - heroV;
  float backAll = length(backS);
  backS -= eyeH * dot(backS, eyeH);
  // For the one body of the slow run: the way he came as the picture shows it, and how much of it the picture sees (0 when he comes straight at the lens).
  vBack = vec3(length(backS.xy) > 0.0001 ? normalize(backS.xy) : vec2(0.0, 1.0), length(backS) / max(backAll, 0.0001));
  // The body's length on this film frame (axis z: its share of the length found above).
  if (body > 0.5) vBack = vec3(wayB.xy, wayB.z * aAxis.z);
  ax = mix(ax, backS * full / max(length(backS), 0.0001), ${RIDE.slowLean.toFixed(2)} * uSlow * step(15.5, aP.w) * step(0.0001, length(backS)));
  float seen = full > 0.0001 ? length(ax - toEye * dot(ax, toEye)) / full : 1.0;
  ax += vec3(0.0, 1.0, 0.0) * full * uLean * (1.0 - seen) * (1.0 - round);
  float oneWay = uSlow * step(15.5, aP.w) * step(0.0001, length(backS)) * (1.0 - smoothstep(${RIDE.slowOne[2]!.toFixed(2)}, ${RIDE.slowOne[3]!.toFixed(2)}, seen));
  backS = normalize(backS + vec3(0.0, 0.00001, 0.0));
  c.xyz += backS * uBall * ${RIDE.slowOne[0]!.toFixed(2)} * oneWay;
  vec3 fromHero = c.xyz - heroV;
  vec3 fanS = normalize(mix(normalize(vec3(fromHero.xy, 0.0) + vec3(0.0, 0.00001, 0.0)), backS, ${RIDE.slowOne[1]!.toFixed(2)} * oneWay));
  ax += fanS * full * ${RIDE.hugFan.toFixed(2)} * max(1.0 - seen, oneWay * ${RIDE.slowOne[4]!.toFixed(2)}) * step(15.5, aP.w);
  ax -= toEye * dot(ax, toEye);
  float len = length(ax);
  // How much of the piece's length the camera sees: 1 from the side, 0 when it points at the camera.
  vFore = mix(full > 0.0001 ? min(1.0, len / full) : 1.0, 1.0, round);
  vec3 dir = len > 0.0001 ? ax / len : vec3(0.0, 1.0, 0.0);
  // At the stand the lens is close: there no ember is wider in the picture than uEmber (a share of half the frame's height) or longer than five times that, so an ember right before the lens is a spark and no disc.
  float ember = step(1.5, aP.w) * step(aP.w, 2.5) * max(uStand, uRide * (1.0 - aQ.y));
  float wideE = mix(aP.x, min(aP.x, uEmber * mix(1.0, ${RIDE.emberBig.toFixed(2)}, uRide * (1.0 - uStand)) * max(-c.z, 1.0) / projectionMatrix[1][1]), ember);
  // On the slow run the embers are no two a size, and smaller as they die.
  float slowE = ember * uSlow * (1.0 - uStand);
  wideE *= mix(1.0, (${RIDE.slowEmber[0]!.toFixed(2)} + ${RIDE.slowEmber[1]!.toFixed(2)} * fract(aP.z * 37.7)) * (1.0 - ${RIDE.slowEmber[2]!.toFixed(2)} * aP.y), slowE * (1.0 - shed));
  // An ember shed from the body's point is larger, so it is seen at the film's size.
  wideE *= mix(1.0, ${RIDE.slowBody.shedBig.toFixed(2)} * (1.0 - ${RIDE.slowBody.shedDie[0]!.toFixed(2)} * aP.y) * shedOut, shed);
  len = max(len, wideE * mix(mix(1.7, 2.6, slowE), ${CALM.spark.least.toFixed(1)}, uStand * ember));
  len = mix(len, min(len, wideE * mix(mix(5.0, 4.0, slowE), ${CALM.spark.most.toFixed(1)}, uStand)), ember);
  // Seen from close, no tongue of a ball's fire is taller in the picture than uTall of its height: the fire does not fill the frame and hide the scene. The comet's tail is left as it is.
  float tongue = max(step(0.5, aP.w) * step(aP.w, 1.5) * (1.0 - clamp(aQ.w, 0.0, 1.0)), step(15.5, aP.w));
  float capped = min(len, 2.0 * uTall * max(-c.z, 1.0) / projectionMatrix[1][1]);
  // A tongue cut short is made slimmer with it, so it stays a tongue and is no patch.
  float slim = mix(1.0, sqrt(capped / max(len, 0.0001)), tongue);
  len = mix(len, capped, tongue);
  vec3 side = normalize(cross(dir, toEye)) * wideE * slim;
  // How long the piece is for its half width, as drawn.
  vLong = len / max(wideE * slim, 0.0001);
  // A flash or a burst that carries a cap (kinds 8 and 14, aP.y: a share of half the frame's height) is never wider in the picture than that, however close to the lens it stands: a burst right before the lens does not white the frame out.
  float capWide = ((aP.w > 7.5 && aP.w < 8.5) || (aP.w > 13.5 && aP.w < 14.5)) && aP.y > 0.0 ? min(aP.x, aP.y * max(-c.z, 1.0) / projectionMatrix[1][1]) : aP.x;
  vec3 p = mix(c.xyz + dir * len * position.y + side * position.x, c.xyz + vec3(position.x, position.y * 2.0 - 1.0, 0.0) * capWide, round);
  vUv = position.xy;
  vP = aP;
  vQ = aQ;
  vView = p;
  vHero = (modelViewMatrix * vec4(uHero, 1.0)).xyz;
  vWay = (modelViewMatrix * vec4(uWay, 0.0)).xyz;
  // How large a ball stands in the picture at this piece's depth, as a share of half the frame's height.
  vBig = uBall * projectionMatrix[1][1] / max(-c.z, 1.0);
  gl_Position = projectionMatrix * vec4(p, 1.0);
  // A piece of the fire on the wire that points at the lens is tested for depth nearer the lens than it stands, so the parts of the ramp right round the ball do not cut it into blocks. Its place and its size in the picture stay.
  float wireFire = max(step(15.5, aP.w), step(0.5, aP.w) * step(aP.w, 1.5) * step(aQ.w, -0.5));
  float pull = min(uBall * max(${RIDE.clearOf.toFixed(2)} * (1.0 - seen), ${RIDE.slowPull.toFixed(2)} * uSlow) * wireFire, 0.6 * max(-p.z - 1.0, 0.0));
  // The one body of the slow run stands at the ball: it is tested a little nearer the lens only, so a rail that stands before the ball stays before the fire.
  pull = mix(pull, min(uBall * ${RIDE.slowBody.pull.toFixed(2)}, 0.6 * max(-p.z - 1.0, 0.0)), step(17.5, aP.w));
  vec4 nearer = projectionMatrix * vec4(p + normalize(-p) * pull, 1.0);
  gl_Position.z = nearer.z / nearer.w * gl_Position.w;
}`

const FRAG = /* glsl */ `
precision highp float;
uniform float uTime;
uniform vec2 uBerth;
uniform float uGuard;
uniform float uBehind;
uniform vec3 uClear[4];
uniform vec3 uSteel[4];
uniform vec3 uRoot;
uniform vec3 uSmokeLit;
uniform vec3 uSmokeGrey;
uniform vec3 uPaper;
uniform vec3 uBolt;
uniform float uDark;
uniform float uComet;
uniform float uBall;
uniform vec3 uColumn;
uniform vec3 uFoam;
uniform float uRim;
uniform float uEdge;
uniform vec3 uRail;
uniform float uSteelDim;
uniform float uCrowd;
uniform float uStand;
uniform float uThrough;
uniform vec2 uClose;
uniform float uCool;
uniform vec3 uBurst;
uniform float uRide;
uniform float uSlow;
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
varying float vLong;
varying vec3 vBack;
${NOISE}
vec3 ramp(vec3 c[4], float h) {
  h = clamp(h, 0.0, 1.0) * 3.0;
  return h < 1.0 ? mix(c[0], c[1], h) : h < 2.0 ? mix(c[1], c[2], h - 1.0) : mix(c[2], c[3], h - 2.0);
}
// One flame of the crown on the standing ball, in the picture's plane, measured in ball radii from the ball's middle. Its seat on the rim is fixed; it tapers to a point, bends, and sways the more the higher. Gives how far inside its edge the place lies, how far along it, and how far its tip has swayed.
vec4 crownFlame(vec2 p, float phi, float lean, float tall, float wide, float bend, float licks, float id) {
  vec2 s = vec2(sin(phi), cos(phi)) * 0.96;
  vec2 d = vec2(sin(lean), cos(lean));
  vec2 n = vec2(d.y, -d.x);
  vec2 g = p - s;
  float lt = tall * (${CALM.crownBreath[0]!.toFixed(2)} + ${CALM.crownBreath[1]!.toFixed(2)} * clamp((fb1(vec2(uTime * ${CALM.crownQuick[0]!.toFixed(1)} + id * 17.0, id * 5.3)) - 0.5) * 2.6 + 0.5, 0.0, 1.0));
  float al = dot(g, d) / lt;
  float ac = clamp(al, 0.0, 1.0);
  float sway = (fb1(vec2(ac * 2.2 - uTime * ${CALM.crownQuick[1]!.toFixed(1)} + id * 31.0, id * 9.1)) - 0.5) * 1.2 * ac * lt;
  float bow = bend + (fb1(vec2(uTime * ${(CALM.crownQuick[0]! * 0.8).toFixed(1)} + id * 3.0, id * 13.7)) - 0.5) * 0.5;
  float b = dot(g, n) - bow * ac * ac * lt - sway;
  // Its sides wander as they climb, so no edge is a smooth line.
  b -= (fbm(vec2(ac * 6.5 - uTime * ${(CALM.crownQuick[1]! * 1.7).toFixed(1)} + id * 7.7, id * 4.3)) - 0.5) * ${CALM.crownWob[0]!.toFixed(2)} * wide * smoothstep(0.05, 0.3, ac);
  float wa = wide * pow(1.0 - ac, ${CALM.crownWob[1]!.toFixed(2)}) * (1.0 + ${CALM.crownFoot.toFixed(2)} * (1.0 - smoothstep(0.0, 0.3, ac)));
  // A round foot and a pointed tip: no corner anywhere.
  float sd = wa - length(vec2(b, min(al, 0.0) * lt)) - max(al - 1.0, 0.0) * lt;
  // A lick broken off above the tip: it rises and shrinks to nothing, and the next one follows.
  float up = fract(uTime * 5.0 + id * 0.37);
  float at = 1.12 + 0.45 * up;
  if (licks < 0.01) return vec4(sd, al, b / max(wa, 0.02), 0.0);
  float lb = dot(g, n) - bow * at * at * lt - (fb1(vec2(at * 2.2 - uTime * ${CALM.crownQuick[1]!.toFixed(1)} + id * 31.0, id * 9.1)) - 0.5) * 1.2 * lt;
  float big = wide * 0.6 * (1.0 - up) * licks;
  float lick = big - length(vec2(lb, (al - at) * lt * 0.45));
  return sd > lick ? vec4(sd, al, b / max(wa, 0.02), 0.0) : vec4(lick, 0.9, lb / max(big, 0.02), 1.0);
}
void main() {
  vec3 ray = normalize(vView);
  float off = length(cross(ray, vHero));
  float kind = vP.w;
  // A tongue whose last number is 2 or more is a twin of soot (see below); what is over 2 is its share of the comet.
  float twin = kind > 0.5 && kind < 1.5 && vQ.w > 1.5 ? 1.0 : 0.0;
  // A tongue whose last number is under 0 belongs to the fire on the wire that starts at the glass (see RIDE).
  float rd = (kind > 0.5 && kind < 1.5 && vQ.w < -0.5) || (kind > 15.5 && kind < 18.5) ? 1.0 : 0.0;
  float cw = max(vQ.w, 0.0) - 2.0 * twin;
  float age = vP.y;
  float seed = vP.z;
  float level = vQ.x;
  float steel = vQ.y;
  vec3 rgb = vec3(0.0);
  float a = 0.0;
  if (kind < 0.5) {
    // Smoke: a thin dark wisp drawn out along the way the ball came, a wandering thread torn by noise, never a round puff. A piece of a column of smoke (vQ.w) is broad, and lit orange from below while it is young.
    vec2 q = vec2(vUv.x, vUv.y * 2.0 - 1.0);
    float fat = clamp(vQ.w, 0.0, 1.0);
    // The smoke the fire leaves on the wire (vQ.w under 0) is a thinner thread and darker: it stands on a pale ground.
    float lean = step(vQ.w, -0.5);
    // The comet's fringe (vQ.w 2) is soot: dark from the start, so the fire has an edge on a pale ground.
    float soot = step(1.5, vQ.w);
    float n = fbm(vec2(q.x * 1.4 + seed * 37.0, q.y * 2.2 - uTime * 0.6));
    float thread = 1.0 - abs(q.x + (fbm(vec2(vUv.y * mix(2.6, 4.2, lean) + seed * 11.0, uTime * 0.5 + seed * 5.0)) - 0.5) * mix(mix(1.3, 2.2, lean), 0.5, fat)) * mix(mix(1.9, 1.05, fat), 0.8, soot) * mix(1.0, 1.5, lean);
    float d = thread * smoothstep(0.0, 0.25, vUv.y) * (1.0 - smoothstep(0.55, 1.0, vUv.y)) - n * mix(0.6, 0.4, lean);
    a = smoothstep(0.0, 0.5, d) * vQ.z * smoothstep(0.0, 0.15, age) * (1.0 - smoothstep(mix(0.35, 0.6, fat * (1.0 - soot)), 1.0, age));
    // A column the lens stands close to is thinned, so it stays thin smoke in the air and is no grey wall across the picture.
    a *= mix(1.0, mix(1.0, uColumn.z, smoothstep(uColumn.x, uColumn.y, vBig)), fat * (1.0 - soot));
    a = min(a, mix(1.0, 0.9, lean));
    // At the stand the smoke of the steel balls is thinned: close to the lens it is a dark band over the floor.
    a *= mix(1.0, ${CALM.steelSmoke.toFixed(2)}, uStand * step(0.5, steel) * step(-0.05, vQ.w));
    // The wire's smoke ends inside its piece on every side: no straight edge.
    a *= mix(1.0, (1.0 - smoothstep(0.55, 0.95, abs(q.x))) * smoothstep(0.0, 0.2, vUv.y) * (1.0 - smoothstep(0.7, 1.0, vUv.y)), lean);
    // A thread of the wire's smoke that points at the lens is a dark bar across the picture: it thins away.
    a *= mix(1.0, smoothstep(0.25, 0.7, vFore), lean);
    // A column stands against a black sky: its body is a lighter grey than a wisp's, and only its foot, the first half ball over the roof, is lit orange by the fire under it.
    rgb = mix(mix(mix(uSmokeLit, vec3(0.5, 0.17, 0.035), fat), mix(uSmokeGrey, vec3(0.115, 0.1, 0.1), fat), smoothstep(mix(0.0, 0.04, fat), mix(0.3, 0.26, fat), age + 0.12 * fat * vUv.y)), vec3(0.035, 0.025, 0.022), soot) * mix(0.6 + 0.8 * n, (0.3 + 1.4 * n) * (0.6 + 0.8 * vUv.x), fat * (1.0 - soot)) * mix(1.0, 2.2, lean) * a;
    // At the stand the smoke is lit by its fire: dark and warm.
    rgb = mix(rgb, mix(vec3(${CALM.wispLit.map((v) => v.toFixed(3)).join(', ')}), vec3(${CALM.wispGrey.map((v) => v.toFixed(3)).join(', ')}), smoothstep(0.15, 0.65, vUv.y)) * (0.6 + 0.8 * n) * a, uStand * step(-0.4, vQ.w) * step(vQ.w, -0.1));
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
    float fork = step(0.33, shape) * (1.0 - step(0.66, shape)) * (1.0 - rd);
    x += step(0.66, shape) * 0.2 * sin(y * 5.5 + seed * 40.0) * y * (1.0 - rd);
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
    float far = smoothstep(0.08, 0.5, vQ.z) * (1.0 - 0.65 * rd);
    float dens = body * (1.1 - 0.4 * age) * (1.0 + 0.3 * rd) - n * (0.4 + 0.5 * age + 0.55 * y + 0.3 * far) - smoothstep(mix(0.35, 0.15, far), 0.95, y) * scraps * 0.85 * (1.0 - 0.6 * rd);
    // On half of the tongues the tip breaks off: a gap that climbs cuts it loose, and what is above it is a small lick on its own.
    float cut = 0.45 + 0.4 * fract(seed * 3.7 + uTime * 0.9);
    dens -= step(0.5, fract(seed * 9.1)) * (1.0 - smoothstep(0.0, 0.08, abs(y - cut))) * 0.9 * (1.0 - rd);
    float lick = fbm(vec2(x * 4.4 + seed * 29.0, y * 2.6 - t * 2.4));
    // At the stand the upper half of every tongue of the ball with the arrow is eaten by a finer noise, so its tip breaks into scraps and it is no leaf.
    dens -= max(uStand, uRide * 0.4) * (1.0 - steel) * (1.0 - clamp(cw, 0.0, 1.0)) * smoothstep(0.3, 0.85, y) * (0.1 + 0.85 * fbm(vec2(x * 3.3 + seed * 17.0, y * 5.5 - t * 3.1 + seed * 5.0)));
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
    // At the stand the lens is close and the ball's own fire is large in the picture: there every tongue is taken down to uCool of its heat, so its heart is orange-yellow, its body orange and its tip dark red, and the fire is flames against the dark and no pale field. White is left only in the thin torn rim that hugs the ball.
    float calm = max(uStand, uRide) * (1.0 - steel) * (1.0 - cm);
    float wire = uRide * (1.0 - steel) * (1.0 - cm) * (1.0 - uStand);
    // In place of one flat heat each tongue there has its own fall: a yellow heart in the middle of its root (uCool at the most), orange in its body, dark red where it thins and toward its tip.
    float own = smoothstep(0.08, 0.85, dens / (1.0 + 0.3 * rd)) * (1.0 - 0.8 * smoothstep(0.1, 0.85, y)) * (0.55 + 0.75 * lick) * (1.0 - 0.5 * age) * (1.0 - 0.7 * smoothstep(0.05, 0.5, tail));
    // On the wire the white-yellow is a thin core in the middle of each tongue, no wider than a share of it; round it the body is orange, broken by darker orange, and the tips are red-brown.
    float coreX = 1.0 - smoothstep(0.0, ${RIDE.core.toFixed(3)}, xs / max(wide, 0.0001));
    // And it lies only in the heart of the fire: straight behind the ball, no wider than half the ball, and gone a ball and a half back. Out of the heart a tongue is orange with a yellow middle at its root.
    float heartW = (1.0 - smoothstep(${RIDE.heart[0]!.toFixed(3)}, ${RIDE.heart[1]!.toFixed(3)}, aside)) * (1.0 - smoothstep(${RIDE.heart[2]!.toFixed(3)}, ${RIDE.heart[3]!.toFixed(3)}, backBy)) * smoothstep(0.15, 0.6, dens) * (0.35 + 1.1 * lick);
    heat = mix(heat, clamp(max(own * mix(1.0, 0.5 + 0.45 * coreX * (1.0 - smoothstep(0.25, 0.7, y)), wire), wire * heartW * (0.85 + 0.5 * coreX)), 0.0, 1.0) * mix(uCool, ${RIDE.cool.toFixed(3)}, wire), calm);
    // The edge is soft, and softer on a tongue that comes at the camera, which is large in the picture.
    // The comet's tongues end in a harder edge, so their dark red tips are solid and stand on a pale ground.
    a = smoothstep(0.0, mix(mix(mix(0.5, 0.36, smoothstep(0.2, 0.8, vFore)) + 0.45 * far, 0.2, cm * uEdge), ${CALM.edge.toFixed(2)}, uStand * (1.0 - steel) * (1.0 - cm)), dens);
    // At the stand a tongue's root fades in and is no hard point, or a row of roots where the ball has just been reads as a comb.
    a *= mix(1.0, smoothstep(0.0, 0.24, y), calm);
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
    heart *= 1.0 - calm;
    head *= mix(1.0, 1.0 - smoothstep(uBerth.x, uBerth.x * 1.3, off), calm);
    // At the stand the rim that hugs the ball is yellow-hot, not white: a white rim smeared by the film's blur is a pale band.
    rgb = mix(rgb, mix(vec3(1.5, 1.5, 1.4), vec3(1.5, 1.02, 0.34), calm), max(max(heart, head * 0.9) * (1.0 - steel) * mix(1.0, zone * (1.0 - smoothstep(0.6, 1.1, backBy)), cm), hung));
    rgb *= mix(1.0, uSteelDim, steel);
    // Only the first third of the tail is solid; the rest thins to nothing.
    a *= mix(0.85, 1.0, smoothstep(0.1, 0.5, heat)) * level * (1.0 - mix(0.55 * tail * tail, 0.95 * smoothstep(0.33, 1.0, tail), uCrowd));
    // A comet tongue's twin of soot: the same flame a little larger, drawn dark before all the flames, so each tongue has a thin sooty edge where it stands on a pale ground.
    rgb = mix(rgb, vec3(0.05, 0.032, 0.026), twin);
    rgb *= a;
  } else if (kind < 2.5) {
    // An ember: a bright streak with a solid heart, dying red.
    // At the stand it is a dash: as wide near its ends as in its middle.
    float ey = vUv.y * 2.0 - 1.0;
    // On the slow run it is a drop: slim at its tail, full and brighter at its head.
    float drop = uSlow * (1.0 - steel) * (1.0 - uStand);
    float d = 1.0 - length(vec2(vUv.x / mix(1.0, 0.4 + 0.6 * vUv.y, drop), mix(ey, ey * ey * ey, uStand)));
    float core = smoothstep(0.0, 0.6, d) * mix(1.0, 0.5 + 0.9 * smoothstep(0.15, 0.85, vUv.y), drop);
    vec3 hot = steel > 0.5 ? mix(uSteel[3], uSteel[1], age) : mix(uClear[3], uClear[1], age);
    // At the stand an ember is orange and dies red: no pale disc before the lens.
    hot = mix(hot, mix(mix(vec3(1.5, 0.62, 0.1), vec3(${CALM.spark.colour.map((v) => v.toFixed(2)).join(', ')}), uStand), vec3(0.8, 0.1, 0.02), smoothstep(0.0, 0.7, age)), max(uStand, uRide * (1.0 - steel)));
    // And a spark there has a white-hot point in its middle while it is young.
    hot = mix(hot, vec3(1.7, 1.5, 1.0), uStand * smoothstep(${CALM.spark.heart[0]!.toFixed(2)}, ${CALM.spark.heart[1]!.toFixed(2)}, 1.0 - length(vec2(vUv.x, ey * ${CALM.spark.point.toFixed(1)}))) * (1.0 - smoothstep(${CALM.spark.heart[2]!.toFixed(2)}, ${CALM.spark.heart[3]!.toFixed(2)}, age)));
    // An ember shed from the point of the slow run's body (seed of 10 or more) stays fire orange for the first half of its life and dies red after, so it is seen against a pale floor.
    hot = mix(hot, vec3(1.8, 0.7, 0.1), step(9.5, seed) * uRide * (1.0 - uStand) * (1.0 - smoothstep(${RIDE.slowBody.shedDie[1]!.toFixed(2)}, 1.0, age)));
    // An ember shed from the point of the slow run's body (seed of 10 or more) has a pale hot heart while it is young.
    hot = mix(hot, vec3(1.7, 1.45, 0.85), step(9.5, seed) * uRide * (1.0 - uStand) * smoothstep(${RIDE.slowBody.shedHeart[0]!.toFixed(2)}, ${RIDE.slowBody.shedHeart[1]!.toFixed(2)}, d) * (1.0 - smoothstep(${RIDE.slowBody.shedHeart[2]!.toFixed(2)}, ${RIDE.slowBody.shedHeart[3]!.toFixed(2)}, age)));
    // An ember shed from the slow run's body keeps its light until late and is gone at one blow, small.
    float fade = (1.0 - smoothstep(mix(0.55, ${RIDE.slowBody.shedDie[2]!.toFixed(2)}, step(9.5, seed) * uRide * (1.0 - uStand)), 1.0, age)) * level;
    rgb = hot * core * fade;
    // An ember shed from the slow run's body is solid further out than it is bright (RIDE.slowBody.shedEdge), so it has a dark red edge and is found on a pale ground.
    float shedK = step(9.5, seed) * uRide * (1.0 - uStand);
    a = smoothstep(mix(0.35, ${RIDE.slowBody.shedEdge[0]!.toFixed(2)}, shedK), mix(0.8, ${RIDE.slowBody.shedEdge[1]!.toFixed(2)}, shedK), d) * fade;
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
  } else if (kind > 18.5) {
    // The fire's light on the clear ball (kind 19; RIDE.slowBody.lit: its strength at the rim by the root, how far across the ball the crescent reaches, the warm light's strength on the arrow's near side, how far across that reaches, the strength of the light that only adds, and 1 or 0: on or off). It is drawn after the glass, inside the outline of the ball only, and is light and no shape: one piece tints what is there (the rim's white highlights turn orange, the arrow's near side turns warm, a dark place stays dark), the other (vQ.z 1) adds a soft orange crescent inside the rear edge. Strongest at the root, gone by a third of the way across; on the arrow it falls off from the side that faces the fire, and the far side stays white.
    vec3 f3 = ray * dot(ray, vHero) - vHero;
    vec2 p = f3.xy / (0.5 * uBall);
    vec2 bk = normalize(vBack.xy + vec2(0.0, 0.00001));
    float rr = length(p);
    float n = soft(vec2(p.x * 1.6 + seed * 3.0, p.y * 1.6 - uTime * 2.4));
    // How far across the ball a place lies from the fire's root: 0 at the rear edge, 1 at the far edge.
    float deep = 0.5 * (1.0 - dot(p, bk)) + 0.05 * (n - 0.5);
    float inB = (1.0 - smoothstep(0.985, 1.01, rr)) * min(1.0, level) * ${RIDE.slowBody.lit[5]!.toFixed(2)};
    float cres = (1.0 - smoothstep(0.02, ${RIDE.slowBody.lit[1]!.toFixed(2)}, deep)) * mix(0.5, 1.0, smoothstep(0.45, 0.95, rr)) * (0.85 + 0.3 * n);
    float warm = 1.0 - smoothstep(${RIDE.slowBody.lit[6]!.toFixed(2)}, ${RIDE.slowBody.lit[3]!.toFixed(2)}, deep);
    if (vQ.z > 0.5) {
      rgb = vec3(1.0, 0.4, 0.07) * inB * cres * ${RIDE.slowBody.lit[4]!.toFixed(2)};
      a = 0.0;
    } else {
      a = min(0.92, inB * max(${RIDE.slowBody.lit[0]!.toFixed(2)} * cres, ${RIDE.slowBody.lit[2]!.toFixed(2)} * warm));
      rgb = vec3(1.6, 0.62, 0.16) * a;
    }
  } else if (kind > 17.5) {
    // The fire of a run the film shows slowly: ONE body of flame in the picture's plane, measured in ball radii from the ball's middle. It is rooted along a third of the rim on the side he came from, hottest at the glass, and thins to one point; its far end curls upward, as a flame does, and sways. Broad soft licks climb it; no fine grain, no line inside it.
    vec3 f3 = ray * dot(ray, vHero) - vHero;
    vec2 p = f3.xy / (0.5 * uBall);
    // Where the picture sees little of the way he came (he comes at the lens) the flame stands up instead.
    vec2 bk = normalize(vBack.xy + vec2(0.0, 0.00001));
    vec2 sd = vec2(bk.y, -bk.x);
    float far = max(vBack.z, 0.2);
    float u = dot(p, bk);
    float t = clamp((u - ${RIDE.slowBody.root.toFixed(2)}) / far, 0.0, 1.0);
    // Its middle line curls upward toward the point, sways, and a slow wave runs along it.
    float curl = (${RIDE.slowBody.curl.toFixed(2)} * sd.y + (soft(vec2(uTime * ${RIDE.slowBody.swayHz.toFixed(2)} + seed * 9.0, 3.1)) - 0.5) * ${RIDE.slowBody.sway.toFixed(2)}) * t * t * min(far, ${RIDE.slowBody.swayFar.toFixed(2)}) + (soft(vec2(u * ${RIDE.slowBody.wave[0]!.toFixed(2)} - uTime * ${RIDE.slowBody.wave[1]!.toFixed(2)}, seed * 13.0)) - 0.5) * ${RIDE.slowBody.wave[2]!.toFixed(2)} * t;
    float v = dot(p, sd) - curl;
    float w = ${RIDE.slowBody.wide.toFixed(2)} * pow(1.0 - t, ${RIDE.slowBody.taper.toFixed(2)}) * (1.0 + ${RIDE.slowBody.breath.toFixed(2)} * (soft(vec2(uTime * ${RIDE.slowBody.swayHz.toFixed(2)} * 1.7 + seed * 5.0, 7.7)) - 0.5));
    float vw = v / max(w, 0.001);
    // Broad licks eat into its sides and run to the point; each side has its own.
    // Each side has its own train of round swells (RIDE.slowBody.train: their spacing in radii, their speed in radii a second, the least a swell is of the largest). A swell is born at the root and travels to the point at that speed, the same swell with the same size all its way: so the outline of one film frame is the outline of the frame before, moved on.
    float ph = (u - ${RIDE.slowBody.root.toFixed(2)}) / ${RIDE.slowBody.train[0]!.toFixed(3)} - uTime * ${(RIDE.slowBody.train[1]! / RIDE.slowBody.train[0]!).toFixed(3)} + seed * 7.0;
    // A swell is steep on the side of the point and long on the side of the root, as a lick is (RIDE.slowBody.train[3]).
    float sA = sin(3.14159 * pow(fract(ph), ${RIDE.slowBody.train[3]!.toFixed(2)}));
    float sB = sin(3.14159 * pow(fract(ph + 0.5), ${RIDE.slowBody.train[3]!.toFixed(2)}));
    float n1 = mix((${RIDE.slowBody.train[2]!.toFixed(2)} + ${(1 - RIDE.slowBody.train[2]!).toFixed(2)} * (0.5 + 0.5 * hash2(vec2(floor(ph), 3.0)).x)) * sA * sA, (${RIDE.slowBody.train[2]!.toFixed(2)} + ${(1 - RIDE.slowBody.train[2]!).toFixed(2)} * (0.5 + 0.5 * hash2(vec2(floor(ph + 0.5), 11.0)).x)) * sB * sB, smoothstep(-0.35, 0.35, vw));
    float n2 = soft(vec2(v * ${RIDE.slowBody.lick[2]!.toFixed(2)} + seed * 3.0 + 5.0, u * ${RIDE.slowBody.lick[3]!.toFixed(2)} - uTime * ${RIDE.slowBody.flow[1]!.toFixed(2)}));
    // How deep a place lies inside the body, in radii: its lumps are of a set size from foot to point (RIDE.slowBody.lump: the broad ones, the finer ones, the depth at which the body is at its full heat), and are gone only at the very point, so a side is never a ruled line and the thin point is cooler and thinner than the foot.
    float lumpy = (1.0 - smoothstep(0.6, 0.95, t)) * smoothstep(0.0, 0.25, t) * (1.0 - smoothstep(${RIDE.slowBody.lumpLong[0]!.toFixed(2)}, ${RIDE.slowBody.lumpLong[1]!.toFixed(2)}, far));
    // A lump may swell the side freely, but a hollow never eats more than about half the body's width there: the body is never cut through and never forks.
    float deep = w - abs(v) + max(-0.55 * w, (w / ${RIDE.slowBody.wide.toFixed(2)}) * ((n1 - 0.45) * ${(RIDE.slowBody.lump[0]! * 2).toFixed(2)} + (smoothstep(0.3, 0.7, n2) - 0.5) * ${(RIDE.slowBody.lump[1]! * 2).toFixed(2)}) * lumpy);
    float dens = deep / ${RIDE.slowBody.lump[2]!.toFixed(2)};
    dens = min(dens, (u - ${RIDE.slowBody.root.toFixed(2)}) * 6.0 + 0.2);
    float beyond = length(p) - 1.0;
    // Broad soft bands of heat run along it, three to five across its width.
    float band = soft(vec2(vw * ${RIDE.slowBody.band[0]!.toFixed(2)} + seed * 17.0, u * ${RIDE.slowBody.band[1]!.toFixed(2)} - uTime * ${RIDE.slowBody.band[2]!.toFixed(2)}));
    // Pale yellow-white at the glass, orange in the body, dark red at the edge and toward the point.
    float pale = (1.0 - smoothstep(${RIDE.slowBody.pale[0]!.toFixed(3)}, ${RIDE.slowBody.pale[1]!.toFixed(3)} * far * (0.5 + 1.0 * band), beyond)) * smoothstep(0.35, 0.8, dens);
    float h = 0.05 + ${RIDE.slowBody.heat.toFixed(2)} * smoothstep(0.0, 0.8, dens) * (1.0 - ${RIDE.slowBody.tipRed.toFixed(2)} * smoothstep(0.2, 1.0, t)) * (1.0 + ${RIDE.slowBody.band[3]!.toFixed(2)} * (band - 0.5)) + (1.0 - ${RIDE.slowBody.heat.toFixed(2)}) * pale;
    a = smoothstep(0.0, ${RIDE.slowBody.edge.toFixed(2)}, dens) * (1.0 - smoothstep(0.85, 1.0, t)) * min(1.0, level);
    rgb = ramp(uClear, h) * a;
    // Heat on the glass by the root: a soft warm light inside the ball's outline on the fire's side, uneven and moving with the licks, nothing at the ball's middle. Light only: it adds and hides nothing.
    float inB = 1.0 - smoothstep(0.9, 1.0, length(p));
    float warmG = inB * (1.0 - a) * smoothstep(${RIDE.slowBody.glass[1]!.toFixed(2)}, ${RIDE.slowBody.glass[2]!.toFixed(2)}, u) * smoothstep(0.55, 0.95, length(p)) * (0.55 + 0.9 * n2) * ${RIDE.slowBody.glass[0]!.toFixed(2)} * min(1.0, level);
    rgb += ramp(uClear, 0.45) * warmG;
    // The fire wraps the rear of the ball (RIDE.slowBody.collar): to both sides of the body low licks stand on the rim, as far round as the first angle in full and thinning to nothing at the second; no two a height, each leaning toward the body, each travelling along the rim into the body, so the ball sits in the fire's foot and no ring is drawn.
    float rr = length(p);
    float th = atan(dot(p, sd), dot(p, bk));
    float hgt = rr - 1.0;
    float thF = abs(th) + ${RIDE.slowBody.collar[6]!.toFixed(2)} * max(hgt, 0.0);
    float phc = thF / ${RIDE.slowBody.collar[4]!.toFixed(2)} + uTime * ${RIDE.slowBody.collar[5]!.toFixed(2)} + seed * 5.0 + step(0.0, th) * 0.37;
    float fc = fract(phc);
    float ampc = 0.5 + 0.5 * hash2(vec2(floor(phc), 5.0 + 4.0 * step(0.0, th))).x;
    float tooth = 1.0 - abs(2.0 * fc - 1.0);
    float arcK = 1.0 - smoothstep(${RIDE.slowBody.collar[0]!.toFixed(2)}, ${RIDE.slowBody.collar[1]!.toFixed(2)}, thF);
    float tallC = ${RIDE.slowBody.collar[2]!.toFixed(2)} * arcK * (${RIDE.slowBody.collar[7]!.toFixed(2)} + ${(1 - RIDE.slowBody.collar[7]!).toFixed(2)} * (${RIDE.slowBody.collar[3]!.toFixed(2)} + ${(1 - RIDE.slowBody.collar[3]!).toFixed(2)} * ampc) * tooth * sqrt(tooth));
    float densC = clamp((tallC - max(hgt, 0.0)) / max(tallC, 0.03), 0.0, 1.0) * step(0.02, tallC);
    // Over the glass the same fire is seen at RIDE.slowBody.over[0] of its strength at most, and only on a rim's width of it (from over[1] to over[2] of the radius, unevenly): never as far in as the arrow.
    float overK = mix(${RIDE.slowBody.over[0]!.toFixed(2)} * smoothstep(${RIDE.slowBody.over[1]!.toFixed(2)}, ${RIDE.slowBody.over[2]!.toFixed(2)}, rr - 0.08 * (tooth - 0.5)), 1.0, smoothstep(0.97, 1.0, rr));
    float aC = smoothstep(0.0, 0.45, densC) * overK * min(1.0, level);
    vec3 rgbC = ramp(uClear, 0.2 + 0.6 * densC * (1.0 - smoothstep(0.0, 0.3, hgt))) * aC;
    // Inside the outline the body itself is no stronger than that either, beyond a hair's breadth at the rim.
    float inK = mix(${RIDE.slowBody.over[0]!.toFixed(2)} * smoothstep(${RIDE.slowBody.over[1]!.toFixed(2)}, ${RIDE.slowBody.over[2]!.toFixed(2)}, rr), 1.0, smoothstep(0.97, 1.0, rr));
    rgb *= inK;
    a *= inK;
    rgb += rgbC * (1.0 - a);
    a += aC * (1.0 - a);
  } else if (kind > 16.5) {
    // The crown of the standing ball: single flames on the upper rim of the glass, in the picture's plane.
    vec3 f3 = ray * dot(ray, vHero) - vHero;
    vec2 p = f3.xy / (0.5 * uBall);
    float lean = vQ.z;
    vec4 best = vec4(-9.0, 0.0, 0.0, 0.0);
    vec4 one;
    float inTo = 1.0;
    float hot = 2.0;
    // Beyond three radii there is only smoke, and that only above the ball.
    if (length(p) > 4.8 || (length(p) > 3.0 && p.y < 0.4) || (vQ.y > 0.5 && length(p) > 1.03)) discard;
${CALM.crown.map((c, k) => `    one = crownFlame(p, ${c[0]!.toFixed(3)}, lean * ${CALM.crownShare[0]!.toFixed(2)} + ${(c[1]! + CALM.crownOut * c[0]!).toFixed(3)}, ${c[2]!.toFixed(3)}, ${c[3]!.toFixed(3)}, lean * ${CALM.crownShare[1]!.toFixed(2)} + ${c[4]!.toFixed(3)}, ${c[5]!.toFixed(1)}, ${(k + 1).toFixed(1)} + seed);\n    if (one.x > best.x) best = one;\n    hot = min(hot, mix(2.0, max(one.y, 0.0), smoothstep(0.0, 0.1, one.x) * (1.0 - one.w)));${c[6]! < 1 ? `\n    inTo = min(inTo, 1.0 - ${(1 - c[6]!).toFixed(3)} * (0.6 + 0.8 * fb1(vec2(uTime * 9.0, ${(k * 3.7 + 0.5).toFixed(1)} + seed))) * max(0.0, 1.0 - pow(one.z + (fb1(vec2(uTime * 7.0, ${(k * 5.1 + 2.5).toFixed(1)} + seed)) - 0.5) * 0.4, 2.0) / 0.1) * step(one.y, 0.2) * (1.0 - one.w));` : ''}`).join('\n')}
    // Low fire runs along the rim between the flames and thins away at the crown's ends.
    float phiP = atan(p.x, p.y);
    float rad = length(p) - 0.96;
    float ends = 1.0 - smoothstep(${CALM.crownRim[2]!.toFixed(2)}, ${CALM.crownRim[3]!.toFixed(2)}, abs(phiP));
    float hb = (${CALM.crownRim[0]!.toFixed(3)} + ${CALM.crownRim[1]!.toFixed(3)} * fbm(vec2(phiP * 3.0 + seed * 5.0, uTime * ${CALM.crownQuick[0]!.toFixed(1)}))) * ends * mix(1.0, 0.35, smoothstep(0.7, 1.3, abs(phiP)));
    if (hb - rad > best.x) { best = vec4(hb - rad, clamp(rad / 1.2, 0.0, 1.0), 0.5, 0.0); }
    // The crown itself ends there too: a flame's side that reaches further round the ball thins away.
    best.x -= (1.0 - ends) * 0.5 * (1.0 - smoothstep(0.0, 0.6, rad));
    float sd = best.x;
    float al = clamp(min(best.y, hot), 0.0, 1.4);
    vec2 flow = vec2(sin(lean * ${CALM.crownShare[1]!.toFixed(2)}), cos(lean * ${CALM.crownShare[1]!.toFixed(2)}));
    vec2 across = vec2(flow.y, -flow.x);
    float n1 = fbm(p * 2.4 - flow * uTime * ${CALM.crownFlow[0]!.toFixed(2)} + seed * 13.0);
    float n2 = fbm(p * 8.0 - flow * uTime * ${CALM.crownFlow[1]!.toFixed(2)} + seed * 29.0);
    // Streaks drawn out along the flames: fine across them, long along them.
    float st = fbm(vec2(dot(p, across) * 11.0 + seed * 3.0, dot(p, flow) * 1.6 - uTime * ${CALM.crownFlow[1]!.toFixed(2)}));
    float dens = sd / 0.2 - (n1 - 0.42) * ${CALM.crownTorn[0]!.toFixed(2)} * (0.15 + al) - (n2 - 0.45) * ${CALM.crownTorn[1]!.toFixed(2)} * 0.45 * (1.0 - smoothstep(0.35, 0.8, al)) - (st - 0.5) * ${CALM.crownTorn[2]!.toFixed(2)} * (0.2 + al) * (1.0 - ${CALM.crownTorn[3]!.toFixed(2)} * smoothstep(0.45, 0.85, al));
    // Dark gaps down to the glass.
    float notch = 0.0;
${CALM.crownGaps.map((g, k) => `    notch = max(notch, 1.0 - smoothstep(0.02, 0.075, abs(phiP - ${g.toFixed(3)} - (fbm(vec2(uTime * 6.0, ${(k * 7.3 + 1.1).toFixed(1)} + seed)) - 0.5) * 0.12)));`).join('\n')}
    dens -= notch * 4.0 * (1.0 - smoothstep(0.08, 0.38, rad));
    dens -= 0.5 * smoothstep(0.75, 1.1, al) * (1.0 - best.w);
    // While the ball still moves the film's blur thins its fire: its flames are fuller then.
    dens += 0.45 * age;
    // A tongue's tip breaks into two or three loose licks.
    float lick = fbm(vec2(best.z * ${CALM.crownLick[3]!.toFixed(2)} + seed * 17.0 + floor(phiP * 3.0) * 5.0, al * ${CALM.crownLick[4]!.toFixed(2)} - uTime * ${(CALM.crownFlow[1]! * 0.6).toFixed(2)}));
    dens -= ${(CALM.crownLick[0]! * 3).toFixed(2)} * smoothstep(${CALM.crownLick[1]!.toFixed(2)}, ${CALM.crownLick[2]!.toFixed(2)}, al) * smoothstep(0.42, 0.62, lick);
    // The outline is broken, so no tongue is a leaf with one clean edge. A tear at the scale of a tenth of the ball all along it;
    float n4 = fbm(p * ${CALM.crownTear[2]!.toFixed(1)} - flow * uTime * ${CALM.crownTear[5]!.toFixed(1)} + seed * 53.0);
    dens -= (n4 - 0.5) * ${CALM.crownTear[3]!.toFixed(2)} * (0.25 + al);
    // on some tongues a gap below the tip, so a piece of flame hangs loose above it;
    float tid = floor(phiP * 3.0 + 0.5);
    float gapn = fbm(vec2(tid * 7.0 + seed * 3.0, uTime * ${(CALM.crownFlow[1]! * 0.3).toFixed(1)} + best.z * 0.8));
    dens -= ${CALM.crownLoose[0]!.toFixed(2)} * smoothstep(${CALM.crownLoose[1]!.toFixed(2)}, ${CALM.crownLoose[2]!.toFixed(2)}, al) * (1.0 - smoothstep(${CALM.crownLoose[3]!.toFixed(2)}, ${CALM.crownLoose[4]!.toFixed(2)}, al)) * smoothstep(0.45, 0.58, gapn);
    // some tongues forked: split along their middle in the upper part;
    float forkn = fbm(vec2(tid * 11.0 + seed * 9.0, uTime * ${(CALM.crownFlow[1]! * 0.2).toFixed(1)}));
    dens -= ${CALM.crownFork[0]!.toFixed(2)} * smoothstep(${CALM.crownFork[1]!.toFixed(2)}, ${(CALM.crownFork[1]! + 0.3).toFixed(2)}, al) * (1.0 - smoothstep(0.0, ${CALM.crownFork[2]!.toFixed(2)}, abs(best.z - (forkn - 0.5) * 0.8))) * smoothstep(0.42, 0.55, forkn);
    // and a fine tear of a few film pixels that bites only the outer part.
    float n3 = fbm(p * ${CALM.crownTear[0]!.toFixed(1)} - flow * uTime * ${CALM.crownTear[4]!.toFixed(1)} + seed * 41.0);
    dens -= (n3 - 0.5) * ${CALM.crownTear[1]!.toFixed(2)} * (1.0 - smoothstep(0.4, 1.6, dens));
    // A tip ends in a point with some body: what is left thin near the tip is taken off, so no thread stands above a tongue.
    dens -= ${CALM.crownTip[0]!.toFixed(2)} * smoothstep(${CALM.crownTip[1]!.toFixed(2)}, ${CALM.crownTip[2]!.toFixed(2)}, al);
    // Drawn by depth: the outermost part see-through, and the colour climbs from red at the edge to the body's inside; how deep the red reaches changes along the edge, so it is no rim line of even width.
    float fa = pow(smoothstep(0.0, ${CALM.crownEdge[0]!.toFixed(2)}, dens), ${CALM.crownSoft.toFixed(2)});
    float n5 = fbm(p * ${CALM.crownRed[6]!.toFixed(2)} + vec2(seed * 71.0, seed * 71.0 - uTime * ${CALM.crownRed[7]!.toFixed(2)}));
    float redW = mix(${CALM.crownRed[0]!.toFixed(2)}, ${CALM.crownRed[1]!.toFixed(2)}, smoothstep(${CALM.crownRed[2]!.toFixed(2)}, ${CALM.crownRed[3]!.toFixed(2)}, n5)) * (${CALM.crownRed[4]!.toFixed(2)} + ${CALM.crownRed[5]!.toFixed(2)} * al) + ${CALM.crownMove[1]!.toFixed(2)} * age;
    float depth = smoothstep(0.02 + ${CALM.crownMove[0]!.toFixed(2)} * age, redW, dens);
    float rr = length(p);
    fa *= smoothstep(inTo - 0.05 + (n2 - 0.5) * 0.05, inTo + (n2 - 0.5) * 0.05, rr);
    // Drawn a second time after the ball (steel 1): only what lies inside the outline of the glass, where every foot fades out over a twentieth of the ball and two or three tongues lick a little further over the rim.
    // A flame is thinnest at its tip: there it lets through what is behind it.
    fa *= 1.0 - ${CALM.crownThin[0]!.toFixed(2)} * smoothstep(${CALM.crownThin[1]!.toFixed(2)}, 1.0, al);
    float lateK = step(0.5, steel);
    fa *= mix(1.0, (1.0 - smoothstep(0.99, 1.01, rr)), lateK);
    fa *= mix(1.0, mix(${CALM.crownIn.toFixed(2)}, 1.0, smoothstep(0.95, 0.99, rr)), lateK);
    // Three tones in every tongue that can be told apart: a yellow core in its lower half (palest by the glass), orange round it, deep red at the tip and the edge. The brightness falls from root to tip.
    float heart = (1.0 - smoothstep(0.05, ${CALM.crownHeart[0]!.toFixed(2)}, abs(best.z))) * (1.0 - smoothstep(0.05, ${CALM.crownHeart[1]!.toFixed(2)}, al)) * smoothstep(0.4, 1.2, dens) * (1.0 - ${CALM.crownMove[2]!.toFixed(2)} * age);
    float heat = ${CALM.crownTone[0]!.toFixed(2)} + ${CALM.crownVary[2]!.toFixed(2)} * (n4 - 0.3) + depth * (${CALM.crownTone[1]!.toFixed(2)} - ${CALM.crownTone[2]!.toFixed(2)} * smoothstep(${CALM.crownFall[0]!.toFixed(2)}, ${CALM.crownFall[1]!.toFixed(2)}, al)) * (0.8 + 0.4 * st) + ${CALM.crownTone[3]!.toFixed(2)} * heart * (0.7 + 0.6 * st);
    // Darker veins rise through the body, bent by the large licks.
    float vn = fbm(vec2(dot(p, across) * ${CALM.crownVein[0]!.toFixed(2)} + (n1 - 0.5) * ${CALM.crownVein[2]!.toFixed(2)} + seed * 7.0, dot(p, flow) * ${CALM.crownVein[1]!.toFixed(2)} - uTime * ${CALM.crownVein[3]!.toFixed(2)}));
    heat -= ${CALM.crownVein[6]!.toFixed(2)} * smoothstep(${CALM.crownVein[4]!.toFixed(2)}, ${CALM.crownVein[5]!.toFixed(2)}, vn) * smoothstep(0.3, 0.9, dens);
    heat = clamp(heat, 0.0, 1.0);
    vec3 fc = heat < 0.3 ? mix(vec3(${CALM.crownHeat[0]!.map((v) => v.toFixed(3)).join(', ')}), vec3(${CALM.crownHeat[1]!.map((v) => v.toFixed(3)).join(', ')}), heat / 0.3) : heat < 0.6 ? mix(vec3(${CALM.crownHeat[1]!.map((v) => v.toFixed(3)).join(', ')}), vec3(${CALM.crownHeat[2]!.map((v) => v.toFixed(3)).join(', ')}), (heat - 0.3) / 0.3) : mix(vec3(${CALM.crownHeat[2]!.map((v) => v.toFixed(3)).join(', ')}), vec3(${CALM.crownHeat[3]!.map((v) => v.toFixed(3)).join(', ')}), (heat - 0.6) / 0.4);
    // White only in the lowest fifth, by the glass.
    fc = mix(fc, vec3(${CALM.crownHeat[4]!.map((v) => v.toFixed(3)).join(', ')}), ${CALM.crownTone[4]!.toFixed(2)} * (1.0 - smoothstep(0.1, 0.22, al)) * heart * smoothstep(0.5, 0.72, st));
    // The warm glow round the fire: added light, falling off from the flames' edge.
    float glow = ${CALM.crownGlow[0]!.toFixed(2)} * exp(-max(-sd, 0.0) / ${CALM.crownGlow[1]!.toFixed(2)}) * (0.8 + 0.4 * n1) * smoothstep(0.94, 1.0, rr) * (1.0 - lateK);
    // Smoke: soft grey wisps that leave the tips of some flames, widen as they climb and thin away. Never a line.
    float sm = 0.0;
${CALM.crownSmokeOf.map(([k, drift]) => [CALM.crown[k!]!, k!, drift!] as const).map(([c, k, drift]) => `    {
      float id = ${(k + 1).toFixed(1)} + seed;
      float lt = ${c[2]!.toFixed(3)} * (${CALM.crownBreath[0]!.toFixed(2)} + ${CALM.crownBreath[1]!.toFixed(2)} * clamp((fb1(vec2(uTime * ${CALM.crownQuick[0]!.toFixed(1)} + id * 17.0, id * 5.3)) - 0.5) * 2.6 + 0.5, 0.0, 1.0));
      float ln = lean * ${CALM.crownShare[0]!.toFixed(2)} + ${(c[1]! + CALM.crownOut * c[0]!).toFixed(3)};
      vec2 d = vec2(sin(ln), cos(ln));
      float bow = lean * ${CALM.crownShare[1]!.toFixed(2)} + ${c[4]!.toFixed(3)} + (fb1(vec2(uTime * ${(CALM.crownQuick[0]! * 0.8).toFixed(1)} + id * 3.0, id * 13.7)) - 0.5) * 0.5;
      vec2 tip = vec2(sin(${c[0]!.toFixed(3)}), cos(${c[0]!.toFixed(3)})) * 0.96 + d * lt * 0.72 + vec2(d.y, -d.x) * (bow * 0.52 * lt + (fb1(vec2(1.58 - uTime * ${CALM.crownQuick[1]!.toFixed(1)} + id * 31.0, id * 9.1)) - 0.5) * 1.2 * lt);
      vec2 su = normalize(d * 0.3 + vec2(${drift.toFixed(2)}, 0.7));
      vec2 g = p - tip;
      float h = dot(g, su);
      float x = dot(g, vec2(su.y, -su.x)) - (fbm(vec2(h * ${CALM.crownWisp[0]!.toFixed(2)} - uTime * 1.3 + id * 7.0, id * 3.0)) - 0.5) * ${CALM.crownWisp[1]!.toFixed(2)} * smoothstep(0.0, ${CALM.crownWisp[3]!.toFixed(2)}, h) - ${(k % 2 ? 1 : -1) * 1}.0 * ${CALM.crownWisp[2]!.toFixed(2)} * max(h, 0.0) * max(h, 0.0);
      float hw = ${CALM.crownSmoke[0]!.toFixed(3)} * (1.0 + ${CALM.crownSmoke[4]!.toFixed(2)} * max(h, 0.0));
      float torn = fbm(vec2(x * 2.5 + id * 5.0, h * 1.2 - uTime * 1.6));
      sm = max(sm, (1.0 - smoothstep(hw * 0.15, hw, abs(x))) * smoothstep(0.0, 0.35, h) * (1.0 - smoothstep(${(CALM.crownSmoke[1]! * 0.35).toFixed(2)}, ${CALM.crownSmoke[1]!.toFixed(2)}, h)) * smoothstep(0.25, 0.6, torn + 0.15));
    }`).join('\n')}
    sm *= ${CALM.crownSmoke[2]!.toFixed(2)} * smoothstep(1.0, 1.1, rr) * (1.0 - lateK);
    vec3 sc = vec3(${CALM.crownSmoke[3]!.toFixed(3)}, ${(CALM.crownSmoke[3]! * 0.96).toFixed(3)}, ${(CALM.crownSmoke[3]! * 0.94).toFixed(3)});
    // The thread lies over the tip it comes out of.
    rgb = ((fc * fa + vec3(1.0, 0.36, 0.06) * glow * (1.0 - fa)) * (1.0 - sm) + sc * (0.75 + 0.5 * n1) * sm) * level;
    a = (fa + sm * (1.0 - fa)) * level;
  } else if (kind > 15.5) {
    // A tongue of the fire on the wire, rooted at the glass: wide at its root, widest a third of the way along, torn at its tip into scraps, the more the older it is. Its heat is its own: yellow at its root and along its middle, orange in its body, dark red at its edge and toward its tip, drawn out in streaks that climb it fast, so it is another flame on the next frame. The white-yellow heart of the whole fire is a thin broken line just outside the rim of the glass.
    float y = vUv.y;
    // A tongue on the standing ball (vQ.z 1) moves slower in itself, so the film's blur does not smear it.
    float t = uTime * mix(1.0, 0.3, step(0.5, vQ.z));
    float bend = (fract(seed * 7.31) - 0.5) * 0.7 * y * y + (fbm(vec2(seed * 53.0 + y * 2.3 - t * 9.0, seed * 19.0)) - 0.5) * 0.7 * y;
    // On the standing ball a tongue sways as it climbs and is torn from lower down: a flame, no blade.
    bend += step(0.5, vQ.z) * (sin(y * 5.5 + seed * 23.0 + t * 20.0) * 0.16 * y + (fbm(vec2(seed * 31.0 + y * 4.1 - t * 12.0, seed * 7.0)) - 0.5) * 0.5 * y);
    // A tongue at the side of the standing ball is bowed toward the glass (vQ.z off 1: which way and how much), on a piece wider than itself.
    bend += (vQ.z - 1.0) * 2.5 * step(0.5, vQ.z) * ${CALM.rimBow.toFixed(2)} * 4.0 * y * (1.0 - y);
    float x = vUv.x * mix(1.0, ${CALM.rimQuad.toFixed(2)}, step(0.5, vQ.z)) + bend;
    float w = 0.8 * (y < 0.34 ? mix(0.6, 1.0, smoothstep(0.0, 0.34, y)) : pow(max(0.0, 1.0 - (y - 0.34) / 0.66), 0.8));
    float body = 1.0 - abs(x) / max(w, 0.0001);
    float n = fbm(vec2(x * 2.6 + seed * 71.0, y * 3.4 - t * 14.0 + seed * 13.0));
    float streak = fbm(vec2(x * 6.5 + seed * 43.0, y * 1.5 - t * 16.0 + seed * 3.0));
    float tear = fbm(vec2(x * 5.0 + seed * 29.0, y * 7.0 - t * 18.0 + seed * 61.0));
    float dens = body * 1.15 - n * (0.3 + 0.95 * y) - (streak - 0.5) * 0.7 * (0.4 + y) - (tear - 0.35) * 1.8 * smoothstep(mix(0.4, 0.25, step(0.5, vQ.z)), 1.0, y) * (0.5 + 0.9 * age);
    float gaps = 0.0;
    if (vQ.z > 0.5) {
      // On the standing ball: the same measure along the tongue as across it.
      float Y = y * vLong * ${CALM.rimQuad.toFixed(2)};
      float lick = fbm(vec2(x * 0.9 + seed * 71.0, Y * 0.9 - uTime * ${CALM.torn[2]!.toFixed(1)} + seed * 13.0));
      float rip = fbm(vec2(x * 2.4 + seed * 29.0, Y * 2.4 - uTime * ${CALM.torn[3]!.toFixed(1)} + seed * 61.0));
      dens = body * 1.1 - (lick - 0.42) * ${CALM.torn[0]!.toFixed(2)} * (0.3 + 0.9 * y) - (rip - 0.4) * ${CALM.torn[1]!.toFixed(2)} * smoothstep(0.12, 0.9, y) * (0.6 + 0.8 * age);
      streak = fbm(vec2(x * 3.4 + seed * 43.0, Y * 0.8 - uTime * ${CALM.torn[3]!.toFixed(1)} + seed * 3.0));
      gaps = smoothstep(0.5, 0.72, rip) * smoothstep(0.1, 0.35, y);
    }
    dens *= 1.0 - smoothstep(0.75, 1.0, abs(vUv.x));
    a = smoothstep(0.0, mix(0.34, ${CALM.rimEdge.toFixed(2)}, step(0.5, vQ.z)), dens) * (mix(0.72, 1.0, step(0.5, vQ.z)) + mix(0.28, 0.0, step(0.5, vQ.z)) * smoothstep(0.2, 0.7, dens)) * smoothstep(0.0, 0.1, y) * (1.0 - smoothstep(0.92, 1.0, y)) * (1.0 - smoothstep(0.7, 1.0, age)) * mix(level, min(1.0, level * 1.6), step(0.5, vQ.z));
    vec3 fo = ray * dot(ray, vHero) - vHero;
    float out16 = off / uBall - 0.5;
    float line = (1.0 - smoothstep(${RIDE.hugHeart[0]!.toFixed(3)}, ${RIDE.hugHeart[1]!.toFixed(3)}, out16)) * smoothstep(0.36, 0.56, fbm(vec2(atan(fo.y, fo.x) * 2.6, t * 7.0))) * smoothstep(0.1, 0.5, dens);
    // A tongue on the rim of the standing ball (vQ.z 1) may be hotter at its root: yellow there, orange in its body, dark red at its tip.
    float own = min(smoothstep(0.2, 1.05, dens) * (1.0 - 0.8 * smoothstep(0.05, 0.75, y)) * (0.25 + 1.5 * streak), mix(${RIDE.hugHot.toFixed(2)}, ${CALM.rimHot.toFixed(2)}, step(0.5, vQ.z)));
    // On the standing ball: pale yellow only in the root, orange in the body, dark red in the torn tip and at the sides.
    own *= mix(1.0, (1.0 - 0.62 * smoothstep(0.1, 0.42, y)) * (1.0 - 0.45 * smoothstep(0.35, 0.95, abs(x) / max(w, 0.0001))) * (1.0 - 0.5 * smoothstep(0.6, 1.0, y)), step(0.5, vQ.z));
    // Darker red gaps stand inside the standing tongue, between its hot streaks.
    own *= 1.0 - 0.7 * gaps;
    float slow16 = uSlow * (1.0 - step(0.5, vQ.z));
    float heat = clamp(max(own, line * 0.95), 0.0, 1.0);
    // On the slow run the fire's root at the glass is pale yellow-white: for a little way out from the rim, further along the streaks, only where a tongue stands.
    float rootK = min(1.0, slow16 * 2.5) * (1.0 - smoothstep(${RIDE.slowRoot[0]!.toFixed(3)}, ${RIDE.slowRoot[1]!.toFixed(3)} * (0.4 + 1.2 * streak), out16)) * smoothstep(0.3, 0.75, dens);
    heat = max(heat, rootK);
    rgb = ramp(uClear, mix(0.1, 0.04, step(0.5, vQ.z)) + 0.9 * heat) * a;
    // And there a tongue's dark edge covers little: where it lies over another tongue's bright middle it leaves no dark shape inside the fire.
    a *= mix(1.0, ${RIDE.slowEdge[0]!.toFixed(2)} + ${(1).toFixed(2)} * smoothstep(0.05, ${RIDE.slowEdge[1]!.toFixed(2)}, heat), slow16);
    a = min(a, 1.0);
  } else if (kind > 14.5) {
    // The fire's light on the glass of the ball with the arrow: no shape of its own, only light. On the rim of the glass on the fire's side a warm uneven light, broken by noise and gone on the side away from the fire, so it is no ring; and a warm light that falls off across the ball from that side, the same on the glass and on the arrow.
    vec3 f = ray * dot(ray, vHero) - vHero;
    float r = length(f) / (0.5 * uBall);
    vec3 ws = vWay - ray * dot(vWay, ray);
    float sn = length(ws);
    // The side of the fire: where the ball came from; under the ball when it comes at the lens or stands.
    // At the stand the fire stands on the upper rim: the light comes from above.
    vec3 fd = normalize(mix(vec3(0.0, uStand > 0.5 ? 1.0 : -1.0, 0.0), -ws / max(sn, 0.0001), smoothstep(0.15, 0.4, sn) * (uStand > 0.5 ? 0.0 : 1.0)));
    float s = dot(f, fd) / (0.5 * uBall);
    float turn = s / max(r, 0.2);
    float ang = atan(f.y, f.x);
    float n = fbm(vec2(cos(ang), sin(ang)) * 2.1 + vec2(seed * 7.0, uTime * 2.3));
    float fl = fbm(vec2(cos(ang), sin(ang)) * 4.6 + vec2(r * 3.0 - uTime * 3.4, seed * 3.0));
    float inside = 1.0 - smoothstep(0.965, 1.0, r);
    float band = smoothstep(0.5 + 0.3 * n, 0.95, r) * inside;
    float rim = band * smoothstep(-0.1, 0.8, turn) * smoothstep(0.28, 0.6, n + 0.3 * smoothstep(0.3, 1.0, turn)) * (0.45 + 0.9 * fl);
    float before = step(0.8, seed);
    float wash = smoothstep(mix(mix(-0.55, ${CALM.washFall[0]!.toFixed(2)}, uStand), ${CALM.washFront[1]!.toFixed(2)}, before), mix(mix(1.0, ${CALM.washFall[1]!.toFixed(2)}, uStand), ${CALM.washFront[2]!.toFixed(2)}, before), s) * inside * mix(0.8 + 0.4 * fl, 1.0, before);
    float ar = clamp(vQ.z * rim * rim, 0.0, 0.92) * level;
    float aw = clamp(vP.y * wash, 0.0, 0.5) * level;
    // The light on the rim is a reflection: it is added to the glass and hides little of it. The light across the ball tints what is there.
    a = ar * 0.35 + aw * (1.0 - ar * 0.35);
    rgb = mix(vec3(1.2, 0.34, 0.04), vec3(1.5, 0.85, 0.25), smoothstep(0.2, 0.9, rim)) * ar + vec3(1.3, 0.45, 0.08) * aw;
  } else if (kind > 13.5) {
    // The burst of a burning steel ball: solid pieces, since light that is only added does not show before flames. Light, not lines, and no ring. Two film frames, unlike each other (vQ.z: 0 the first, 1 the second). First: a small hard white core with a dark red edge and short torn spokes of unlike length, wide at the core and drawn to nothing. Second: the core orange and ragged, and a few torn scraps of hot steel thrown out, dark at their ends.
    vec2 q = vec2(vUv.x, vUv.y * 2.0 - 1.0);
    float r = length(q) * ${WORKS.big.toFixed(2)};
    vec2 way = q / max(r, 0.001) * ${WORKS.big.toFixed(2)};
    float second = step(0.5, vQ.z);
    float cells = mix(7.0, 6.0, second);
    float u = atan(q.y, q.x) / 6.2832 * cells + seed * 3.7;
    float cell = floor(u);
    float h1 = fract(sin(cell * 12.9898 + seed * 78.233) * 43758.5453);
    float h2 = fract(sin(cell * 39.346 + seed * 11.135) * 24634.6345);
    float h3 = fract(sin(cell * 73.156 + seed * 52.235) * 13758.5453);
    float across = abs(fract(u) - 0.5 - (h2 - 0.5) * 0.5) * 6.2832 * r / cells;
    float torn = fbm(vec2(r * 14.0 + seed * 9.0, cell * 3.1 + across * 30.0));
    float len = 0.17 + 0.3 * h1 * h1;
    float spoke = (1.0 - smoothstep(0.0, 0.03 * (1.0 - r / len) + 0.004, across)) * smoothstep(0.09, 0.12, r) * (1.0 - smoothstep(len * 0.5, len, r + (torn - 0.5) * 0.12)) * smoothstep(0.3, 0.5, torn + 0.25 * (1.0 - r / len)) * step(0.25, h3);
    float where = 0.2 + 0.3 * h1;
    float along = (r - where) / (0.03 + 0.05 * h3);
    float piece = (1.0 - smoothstep(0.004, 0.02 * (1.0 - 0.6 * abs(along)), across)) * (1.0 - smoothstep(0.6, 1.0, abs(along) + (torn - 0.5) * 0.6)) * step(0.3, h2);
    float lines = mix(0.0, piece, second);
    float cr = r * (1.0 + (fbm(way * 2.3 + seed * 7.0) - 0.5) * mix(0.12, 0.9, second));
    float core = 1.0 - smoothstep(mix(${WORKS.core[0]!.toFixed(3)}, 0.07, second), mix(${WORKS.core[1]!.toFixed(3)}, 0.14, second), cr);
    float edge = (1.0 - smoothstep(mix(${WORKS.core[1]!.toFixed(3)}, 0.14, second), mix(${WORKS.core[2]!.toFixed(3)}, 0.24, second), cr)) * 0.7;
    vec3 lineC = mix(mix(uBurst, vec3(1.5, 0.7, 0.1), smoothstep(0.08, len, r)), mix(vec3(0.25, 0.04, 0.01), vec3(1.5, 0.75, 0.15), 1.0 - smoothstep(0.2, 0.8, abs(along))), second);
    vec4 o = vec4(mix(vec3(1.3, 0.42, 0.05), vec3(1.1, 0.3, 0.03), second) * edge, edge);
    o = vec4(lineC * lines, lines) + o * (1.0 - lines);
    // The first frame's core falls off softly: white, then yellow, then orange. The second is hot at its heart.
    vec3 coreC = mix(mix(vec3(1.4, 0.5, 0.06), uBurst, smoothstep(0.45, 0.9, core)), mix(vec3(1.5, 0.6, 0.07), vec3(1.6, 1.3, 0.7), 1.0 - smoothstep(0.02, 0.09, cr)), second);
    o = vec4(coreC * core, core) + o * (1.0 - core);
    float shown = smoothstep(0.0, 0.3, level) * (1.0 - smoothstep(0.8, 1.0, length(q)));
    rgb = o.rgb * shown;
    a = o.a * shown;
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
    // Where the lens stands close the bloom would be one even pale field over the picture: there it is gone.
    a = clamp(body, 0.0, 1.0) * smoothstep(0.92, 1.0, r) * level * 0.9 * (1.0 - smoothstep(uClose.x, uClose.y, vBig));
    rgb = mix(vec3(1.5, 0.95, 0.35), vec3(1.6, 1.4, 0.9), fall * fall) * a;
  } else if (kind > 10.5) {
    // The corona of the ball with the arrow: its own fire hugging it, white-gold, torn by the noise of the flames, taller above the ball than under it, never an even ring. Solid where it is thick, so it shows on a bright table, and it is the brightest thing round any ball.
    vec2 q = vec2(vUv.x, vUv.y * 2.0 - 1.0) * vQ.w;
    float r = length(q);
    vec2 way = q / max(r, 0.001);
    // Broken arcs of flame of unequal length, never a closed round: the side the ball travels toward (the top of it when it stands) is the brightest, and the third of the round opposite it carries nothing at all.
    vec2 fav = normalize(mix(vec2(0.0, 1.0), vGo, vQ.z) + vec2(0.0, 0.0001));
    float front = dot(way, fav);
    // Each arc is a flame that bends as it leaves the ball, not a ray: the further out, the more the noise is read from a turned direction.
    float bend = (r - 1.0) * 1.1 * sin(atan(way.y, way.x) * 3.0 + uTime * 2.3 + seed * 9.0);
    vec2 wv = vec2(way.x * cos(bend) - way.y * sin(bend), way.x * sin(bend) + way.y * cos(bend));
    float arcs = fbm(wv * 1.9 + vec2(seed * 13.0 + uTime * 0.35, -uTime * 0.5));
    float fine = fbm(wv * 3.4 + vec2(seed * 3.0, -uTime * 1.9));
    float lobe = fbm(vec2(wv.x * 2.4 + seed * 13.0, wv.y * 1.1 - uTime * 1.4));
    float gate = smoothstep(0.5, 0.62, arcs + 0.11 * front + 0.2 * (fine - 0.5)) * smoothstep(-0.5, -0.2, front);
    float bright = 0.5 + 0.6 * smoothstep(-0.2, 0.9, front);
    float reach = 1.0 + (vQ.w - 1.0) * gate * (0.2 + 1.5 * lobe * lobe + 0.6 * (fine - 0.5)) * (0.5 + 0.5 * bright);
    float there = smoothstep(1.02, 1.25, reach);
    float d = clamp((reach - r) / max(reach - 1.0, 0.001), 0.0, 1.0);
    float n2 = fbm(vec2(q.x * 4.6 + seed * 7.0, q.y * 2.6 - uTime * 3.4));
    float dens = d - n2 * (0.25 + 0.75 * (1.0 - d));
    float inner = smoothstep(0.9, 1.0, r);
    // A soft bloom: thick only at its heart, thinning to nothing outward with no edge to it.
    a = smoothstep(0.0, 0.85, dens) * inner * there * level * 0.8 * min(1.0, bright + 0.2);
    rgb = mix(vec3(1.4, 0.6, 0.12), vec3(1.65, 1.45, 0.95), smoothstep(0.25, 0.85, dens) * min(1.0, bright)) * a + vec3(1.2, 0.75, 0.25) * exp(-max(0.0, r - 1.0) * 2.6) * inner * level * 0.45 * there * (0.3 + lobe) * bright;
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
    // The fire's reflection in the chrome (a piece whose second number is 1): a thin warm line on the wire, thinner than the wire, broken along its length and flickering, strongest beside the fire. It is light on the metal, so the wire shows through it.
    float shine = step(0.5, age);
    float brk = 0.4 + 0.6 * smoothstep(0.3, 0.58, fbm(vec2(vUv.y * 1.3 + seed * 31.0 - uTime * 5.0, seed * 7.0)));
    float refl = (1.0 - smoothstep(0.3, 1.0, x)) * smoothstep(0.0, 0.3, vUv.y) * (1.0 - smoothstep(0.7, 1.0, vUv.y)) * brk * vQ.z * level;
    // Fresh behind the ball it is yellow-hot for a moment and shows through the flames; then orange, then dull red, then gone.
    float cool = vQ.z;
    vec3 warm = steel > 0.5 ? uSteel[2] : uClear[2];
    vec3 hot = mix(mix(uRail, warm * vec3(1.0, 0.55, 0.3), pow(cool, 3.0)), warm, pow(cool, 14.0));
    float show = smoothstep(0.0, 0.04, 1.0 - cool) * smoothstep(0.0, 0.35, cool);
    a = mix(clamp(core * 1.5, 0.0, 1.0) * show * level * 0.75, clamp(refl, 0.0, 1.0) * 0.85, shine);
    rgb = mix(hot * core * 1.5 * show * level * (0.85 + 0.15 * sin(uTime * 23.0 + seed * 40.0)), mix(vec3(1.25, 0.32, 0.03), vec3(1.5, 0.85, 0.25), clamp(refl, 0.0, 1.0)) * refl, shine);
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
    rgb = (steel > 0.5 ? uSteel[2] : uClear[2]) * d * d * vQ.z * level;
    // Over a roof that burns black the bed's light is taken down where the lens looks down onto the deck (vP.y, how much, is 0 on every other piece of heat), or it would wash the black out; a low lens sees no deck and keeps the whole glow.
    rgb *= 1.0 - vP.y * vQ.w * smoothstep(${CHAR.down[0]!.toFixed(3)}, ${CHAR.down[1]!.toFixed(3)}, vDown);
    a = 0.0;
    // The bed of a roof fire, seen from above: a solid ragged patch, yellow in its heart and dark red at its edge, since light that is only added does not show on a bright roof.
    float solid = vQ.w * smoothstep(0.45, 0.8, vDown);
    float laid = smoothstep(0.28, 0.6, d - 0.25 * fbm(q * 3.1 + seed * 23.0 + vec2(0.0, -uTime * 2.2))) * level * solid * 0.9;
    rgb = rgb * (1.0 - laid) + ramp(uSteel, 0.15 + 0.85 * smoothstep(0.3, 0.9, d)) * laid;
    a = laid;
  }
  // The ball with the arrow stays clear of it all.
  float front = smoothstep(uBerth.x, uBerth.y, off);
  float behind = smoothstep(0.0, uBerth.x, vHero.z - vView.z) * uBehind;
  float keep = (kind > 10.5 && kind < 12.5) || kind > 14.5 ? 1.0 : mix(1.0, max(front, behind), uGuard);
  // At the stand the glass is kept clear: inside the ball's outline only what lies wholly behind the ball is drawn, at uThrough of its strength at most. The arrow hides what is behind it, so nothing lies over its face.
  // The fire's light on the glass is the one thing drawn there: it stands behind the arrow.
  float glass = uStand * (1.0 - smoothstep(uBall * 0.47, uBall * 0.5, off)) * ((kind > 14.5 && kind < 15.5) || kind > 16.5 ? 0.0 : 1.0);
  keep = min(keep, mix(1.0, uThrough * smoothstep(uBall * 0.5, uBall * 0.7, vHero.z - vView.z), glass));
  // And no other fire stands as a wall behind the glass: a tongue of a ball's own fire thins away toward the standing ball. The tongues rooted on its rim are not such.
  keep = min(keep, mix(1.0, steel > 0.5 ? smoothstep(uBall * 0.5, uBall * ${CALM.wall.toFixed(2)}, off) : 0.0, uStand * (kind > 0.5 && kind < 1.5 ? 1.0 : 0.0)));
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
  // On the wire the fire starts at the glass: on the side the ball came from its tongues are drawn right up to the rim and lap a little over it, unevenly; never further in, so the face of the ball stays clear.
  float lapN = fbm(vec2(fore.x, fore.y) / uBall * 5.2 + vec2(uTime * 1.3, -uTime * 2.9));
  float edgeIn = uBall * (0.5 - ${(RIDE.lap * 2).toFixed(3)} * lapN);
  float hugK = smoothstep(edgeIn, edgeIn + uBall * 0.03, off) * (1.0 - smoothstep(-0.3, -0.12, lead)) * smoothstep(0.15, 0.4, seen);
  keep = max(keep, rd * uGuard * (1.0 - uStand) * hugK);
  // And on the wire nothing of the fire is drawn inside the outline of the ball, behind the glass or before it: the glass stays clear.
  keep = mix(keep, min(keep, smoothstep(uBall * 0.5, uBall * 0.52, off)), rd * uRide * (1.0 - uStand));
  // A tongue's twin of soot ends at the ball's middle: no dark arc lies round the leading side of the ball.
  keep *= 1.0 - twin * smoothstep(-0.05, 0.3, lead) * uGuard * smoothstep(0.15, 0.4, seen);
  // Where the comet's fire lies under the ball's rim, a thin dark line just inside the rim keeps the rim readable: only as strong as the fire there, so it is no ring.
  float cut = 1.0 - smoothstep(0.4, 0.5, lead) * smoothstep(0.15, 0.4, seen);
  float line = smoothstep(uBall * 0.41, uBall * 0.445, off) * (1.0 - smoothstep(uBall * 0.485, uBall * 0.52, off)) * cmk * (1.0 - twin) * uGuard * smoothstep(0.08, 0.45, a) * uRim * cut;
  gl_FragColor = vec4(rgb * keep * (1.0 - line) + vec3(0.07, 0.04, 0.025) * line, a * keep + line * (1.0 - a * keep));
}`

interface Built { mesh: THREE.Mesh; geo: THREE.InstancedBufferGeometry; at: Float32Array; axis: Float32Array; p: Float32Array; q: Float32Array; mat: THREE.ShaderMaterial }
const made = new WeakMap<THREE.Object3D, Built>()
// The fire on the wire: the same pieces in a mesh drawn late (see RIDE.order).
const wired = new WeakMap<THREE.Object3D, Built>()
const MOST_WIRE = RIDE.pieces + RIDE.hug + 1 + RIDE.embers + RIDE.smoke + 2 * RIDE.shine.length * 30
// What is drawn after the ball with the arrow: the feet of the tongues that lick over its rim at the stand, and the fire's light on the arrow's upper edge. The ball is drawn over all else of the fire.
const fronted = new WeakMap<THREE.Object3D, Built>()
const MOST_FRONT = 3
// The fire's light on the glass (kind 19): one piece in a mesh of its own, which multiplies what is drawn there by its colour instead of lying over it.
const litted = new WeakMap<THREE.Object3D, Built>()
const ORDER_FRONT = 900010

// The cost of a picture, and nothing of its look: the fragment shader above holds a branch for every kind of piece, and the software renderer the film is drawn with pays for all of them on every pixel of every piece. So each mesh is drawn with a copy of the shader that holds only the branches of the kinds the mesh holds at that moment; the branches kept are word for word the same, in the same order, so every pixel is worked out as before. The copies share the mesh's uniforms and are made once for each set of kinds.
interface Branch { head: number; test: ((k: number) => boolean) | null }
// Found at the first piece drawn, so nothing of it runs on the live site.
let CHAIN: { lines: string[]; branches: Branch[]; end: number } | null | undefined
function findChain(): { lines: string[]; branches: Branch[]; end: number } | null {
  const lines = FRAG.split('\n')
  const main = lines.findIndex((l) => l.startsWith('void main()'))
  const branches: Branch[] = []
  let end = -1
  for (let i = main; i >= 0 && i < lines.length; i++) {
    const l = lines[i]!
    const first = branches.length === 0 ? /^  if \((.*)\) \{$/.exec(l) : null
    const next = branches.length > 0 ? /^  \} else if \((.*)\) \{$/.exec(l) : null
    const word = first ?? next
    if (word) {
      const parts = word[1]!.split(' && ').map((c) => /^kind ([<>]) (\d+(?:\.\d+)?)$/.exec(c))
      if (parts.some((c) => !c)) return null
      branches.push({ head: i, test: (k) => parts.every((c) => (c![1] === '<' ? k < Number(c![2]) : k > Number(c![2]))) })
    } else if (branches.length > 0 && l === '  } else {') branches.push({ head: i, test: null })
    else if (branches.length > 0 && l === '  }') {
      end = i
      break
    }
  }
  return branches.length > 0 && end > 0 ? { lines, branches, end } : null
}

// The shader for a set of kinds (bit k set: the mesh holds a piece of kind k).
function fragOf(mask: number): string {
  if (!CHAIN) return FRAG
  const { lines, branches, end } = CHAIN
  const kept = new Set<number>()
  for (let k = 0; k < 31; k++) {
    if (!(mask & (1 << k))) continue
    const j = branches.findIndex((b) => !b.test || b.test(k))
    if (j >= 0) kept.add(j)
  }
  const out = lines.slice(0, branches[0]!.head)
  let open = false
  branches.forEach((b, j) => {
    if (!kept.has(j)) return
    const to = j + 1 < branches.length ? branches[j + 1]!.head : end
    const head = lines[b.head]!
    // The first branch kept opens the chain; a branch that takes whatever is left stays the last.
    out.push(open ? head : b.test ? head.replace('  } else if (', '  if (') : '  {')
    for (let i = b.head + 1; i < to; i++) out.push(lines[i]!)
    open = true
  })
  if (open) out.push('  }')
  return [...out, ...lines.slice(end + 1)].join('\n')
}

// Puts on a mesh the shader for the kinds it holds now.
const meshes = new WeakMap<THREE.Object3D, Built[]>()
const cuts = new WeakMap<Built, Map<number, THREE.ShaderMaterial>>()
function tailor(b: Built): void {
  if (CHAIN === undefined) CHAIN = findChain()
  let mask = 0
  for (let i = 0; i < b.geo.instanceCount; i++) {
    const k = b.p[i * 4 + 3]!
    if (k !== Math.round(k) || k < 0 || k > 30) {
      mask = -1
      break
    }
    mask |= 1 << k
  }
  if (mask < 0 || !CHAIN) {
    b.mesh.material = b.mat
    return
  }
  let cut = cuts.get(b)
  if (!cut) cuts.set(b, (cut = new Map()))
  let m = cut.get(mask)
  if (!m) {
    m = b.mat.clone()
    m.uniforms = b.mat.uniforms
    m.fragmentShader = fragOf(mask)
    cut.set(mask, m)
  }
  b.mesh.material = m
}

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
    uniforms: { uSlow: { value: 0 }, uTime: { value: 0 }, uHero: { value: new THREE.Vector3() }, uBerth: { value: new THREE.Vector2(FIRE.hero[0]! * BALL / 2, FIRE.hero[1]! * BALL / 2) }, uGuard: { value: 0 }, uBehind: { value: FIRE.heroBehind }, uClear: { value: FLAME_CLEAR.map(vec) }, uSteel: { value: FLAME_STEEL.map(vec) }, uRoot: { value: vec(ROOT_CLEAR) }, uSmokeLit: { value: vec(FIRE.smokeLit as [number, number, number]) }, uSmokeGrey: { value: vec(FIRE.smokeGrey as [number, number, number]) }, uPaper: { value: vec(STORM.paper as [number, number, number]) }, uBolt: { value: vec(STORM.colour as [number, number, number]) }, uDark: { value: 0 }, uComet: { value: COMET.hot }, uRail: { value: vec(RAIL.colour as [number, number, number]) }, uSteelDim: { value: FIRE.steelDim }, uCrowd: { value: 0 }, uStand: { value: 0 }, uRide: { value: 0 }, uThrough: { value: CALM.through }, uCool: { value: CALM.cool[0]! }, uEmber: { value: CALM.ember }, uBurst: { value: vec(WORKS.heartColour as [number, number, number]) }, uClose: { value: new THREE.Vector2(CALM.close[0]!, CALM.close[1]!) }, uLean: { value: 0 }, uOver: { value: FIRE.over * BALL }, uBall: { value: BALL }, uFoam: { value: vec(CUP.foam as [number, number, number]) }, uRim: { value: COMET.rimLine }, uTall: { value: FIRE.screen }, uColumn: { value: new THREE.Vector3(TOWN.columnClose[0]!, TOWN.columnClose[1]!, TOWN.columnThin) }, uEdge: { value: COMET.edgeHard }, uWay: { value: new THREE.Vector3() }, uBack: { value: new THREE.Vector3() }, uPast: { value: Array.from({ length: RIDE.slowBody.past + RIDE.slowBody.shed[2]! + 1 }, () => new THREE.Vector4(0, 0, 1, 0)) }, uMorph: { value: Array.from({ length: RIDE.slowBody.past + RIDE.slowBody.shed[2]! + 1 }, () => new THREE.Vector2(1, 0)) } },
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
  meshes.set(group, [...(meshes.get(group) ?? []), b])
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

// How much the glass of the ball with the arrow is kept clear in this zone (the stand: the second number of the shape `pinfx.calm`), with the ball's middle put into `hero`. Nothing where the ball is not in this zone.
function standOf(z: Zone, ctx: RealContext, hero: THREE.Vector3): number {
  const glass = ctx.byId.get('pinfx.calm')?.v?.[1] ?? 0
  const ball = ctx.byId.get('ball.clear')
  if (glass <= 0 || !ball || home(ball.y + ball.h / 2) !== z.id) return 0
  hero.set(...local(z, ball.x + ball.w / 2, ball.y + ball.h / 2, ball.z0 + BALL / 2))
  return glass
}
const P: [number, number, number] = [0, 0, 0]
const WAS: [number, number, number] = [0, 0, 0]
const HEAD: [number, number, number] = [0, 0, 0]
const HEAD2: [number, number, number] = [0, 0, 0]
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
const mid: [number, number, number] = [0, 0, 0]

// The fires of the balls that are in this zone. The answer is where each stands and how strongly it shines, for the light it throws on the floor.
function fire(group: THREE.Object3D, z: Zone, ctx: RealContext): number[][] {
  let b = made.get(group)
  const fires: Shape[] = []
  for (let ball = 0; ball < BALLS; ball++) {
    const s = ctx.byId.get(`pinfx.fire.${ball}`)
    if (s && s.v && s.v.length >= 5 + TRACK.points * 3 && (s.v[0]! > 0 || s.v[4]! > 0) && home(s.y) === z.id) fires.push(s)
  }
  let w = wired.get(group)
  let f = fronted.get(group)
  let g = litted.get(group)
  if (fires.length === 0) {
    if (b) b.mesh.visible = false
    if (w) w.mesh.visible = false
    if (f) f.mesh.visible = false
    if (g) g.mesh.visible = false
    return []
  }
  if (!b) b = build(group)
  // The layers from the fifth on are the fire on the wire, drawn late in a mesh of their own: its smoke, its tongues, its embers and the light on the wires.
  const layers: number[][] = [[], [], [], [], [], [], [], [], []]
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
  const dark = ctx.byId.get('pinfx.dark')?.v?.[0] ?? 0
  const crowd = Math.min(1, fires.reduce((sum, s) => sum + (Math.round(s.v![1]!) === 0 ? 0 : s.v![0]!), 0))
  const keep = 1 - (1 - FIRE.riotKeep) * crowd
  let time = 0
  let guard = false
  let rideNow = 0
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
    }
    const burst = Math.max(0, 1 - since / FIRE.burst)
    // When the ball catches fire all its tongues are there at once, at the place it caught it: the burst.
    const reach = since + FIRE.life * 2
    const smoulder = level > 0 ? 0 : v[4]!
    const comet = level > 0 ? v[4]! : 0
    // How fast the ball goes now, in balls a second: a slow ball's fire is short and upright, a fast ball's a long tail.
    along(path, 0, P)
    along(path, 3 / TRACK.hz, B)
    // Where the film shows the scene slower than it runs, the clear ball's fire is that of a ball going that much slower.
    const rate = ball === 0 ? (ctx.byId.get('pinfx.ride')?.v?.[3] ?? 1) : 1
    const went = Math.hypot(B[0] - P[0], B[1] - P[1], B[2] - P[2]) * TRACK.hz / 3 / BALL * rate
    // The clear ball's fire is taken down before it comes to a stand (the shape `pinfx.calm`), and when it leaves a stand its fire grows back over `CALM.ease` film frames: no jump.
    let quiet = 1
    if (ball === 0) {
      let stood = TRACK.points
      for (let j = 0; j < CALM.ease + 1; j++) {
        if (Math.hypot(path[j * 3]! - path[j * 3 + 3]!, path[j * 3 + 1]! - path[j * 3 + 4]!, path[j * 3 + 2]! - path[j * 3 + 5]!) * TRACK.hz / BALL < CALM.still) { stood = j; break }
      }
      const eased = Math.min(1, stood / (CALM.ease + 1))
      quiet = (1 - (ctx.byId.get('pinfx.calm')?.v?.[0] ?? 0)) * eased * eased
    }
    const held = ball === 0 ? (ctx.byId.get('pinfx.calm')?.v?.[1] ?? 0) : 0
    const fast = Math.min(1, went / FIRE.fast) * quiet
    const lives = FIRE.slowLife + (1 - FIRE.slowLife) * fast
    // A ball at rest burns low: its fire stands about 1.2 balls high, behind and round it.
    const low = FIRE.restTall + (1 - FIRE.restTall) * fast
    // How much the clear ball rides the wire (0 off it).
    let ride = ball === 0 && level > 0 && comet === 0 ? (ctx.byId.get('pinfx.ride')?.v?.[0] ?? 0) : 0
    if (ride > 0) {
      // Only while the ball is off the floor: on the wire and down the spiral.
      let up = 0
      for (let j = 0; j < RIDE.aloft; j++) if (path[j * 3 + 2]! - BALL / 2 >= RAIL.over * BALL) up++
      ride *= Math.min(1, up / (RIDE.aloft - 1))
    }
    if (ball === 0) rideNow = ride
    const ramp = ride > 0 ? (ctx.byId.get('pinfx.ride')?.v?.[1] ?? 1) : 0
    // The tongues.
    for (let i = 0; i < FIRE.flames && level > 0; i++) {
      // A share of the tongues is the crown: it stays on the ball and stands up, so the ball is seen to burn from every side. The rest is the tail: left where the ball was, thinning and cooling to its end.
      if (steel && chance(i, ball * 97 + 41) > FIRE.steelShare) continue
      const crown = chance(i, ball * 97 + 12) < FIRE.crown
      // On the standing ball only a few of the tongues that stay on it are drawn, so each stands free.
      if (crown && held > 0 && chance(i, ball * 97 + 23) < held * (1 - CALM.few)) continue
      // On a run the film shows slowly the fire is one body, the tail: the tongues that stand on the ball are left out, so no second fire stands over it.
      const crownK = crown && ride > 0 ? 1 - ride * Math.min(1, RIDE.slowCrown * (1 - rate)) : 1
      if (crownK <= 0) continue
      const life = FIRE.life * (crown ? FIRE.crownLife : 1 + (COMET.life - 1) * comet) * (1 + FIRE.lifeVary * (chance(i, ball * 97 + 1) - 0.5))
      const u = time / life + chance(i, ball * 97 + 2)
      const cyc = Math.floor(u)
      const age = (u - cyc) * life
      const key = i + cyc * 131
      // A lick: a tongue of the tail that breaks free, is left behind when the rest has gone and dies a little later.
      const lick = !crown && chance(key, 18) < FIRE.licks
      const a01 = age / (life * (crown ? 1 : lives) * (lick ? FIRE.lickLife : 1))
      if (age > reach || a01 >= 1) continue
      // On the wire the tail left where the ball was is not drawn: stretched by the ball's speed it is a curtain of stripes. The fire there goes with the ball (see below).
      if (!crown && ride > 0 && chance(i, ball * 97 + 19) < ride * RIDE.alone) continue
      if (!crown && !lick) {
        if (chance(key, 13) < FIRE.torn * a01 * a01) continue
        // The tail is uneven: the fire comes off the ball in gusts, so there are thick stretches and thin ones.
        const gust = chance(Math.floor((time - age) * FIRE.gustHz) + ball * 977, 16)
        if (chance(key, 17) < FIRE.gusts * gust) continue
      }
      // A tongue is never born before the ball was lit: the fire starts where the ball caught it.
      const back = Math.min(Math.max(0, since), crown ? age * FIRE.crownDrag * (1 - RIDE.slowDrag * (1 - rate)) : age)
      const behind = Math.max(far[Math.min(TRACK.points - 1, Math.round(back * TRACK.hz))]! / (span(FIRE.reach, crowd) * (steel ? FIRE.steelReach : 1) * BALL * (1 + 0.6 * comet)), a01 / keep)
      if (!crown && behind >= 1) continue
      // A steel ball's tail starts behind the ball, so the ball itself is seen.
      if (steel && !crown && far[Math.min(TRACK.points - 1, Math.round(back * TRACK.hz))]! < FIRE.steelClear * BALL) continue
      along(path, back, P)
      along(path, back + 2 / TRACK.hz, B)
      const bx = (B[0] - P[0]) * TRACK.hz / 2 * quiet * rate
      const by = (B[1] - P[1]) * TRACK.hz / 2 * quiet * rate
      const bz = (B[2] - P[2]) * TRACK.hz / 2 * quiet * rate
      const speed = Math.hypot(bx, by, bz) / BALL
      const turn = chance(key, 3) * Math.PI * 2
      // On a fast ball no tongue is born on the side it goes toward: nothing sticks out ahead of the ball.
      if ((crown || a01 < 0.3) && fast > 0.3 && (Math.cos(turn) * bx + Math.sin(turn) * by) < -0.1 * Math.hypot(bx, by)) continue
      const up = crown ? 0.3 + 0.7 * chance(key, 4) : chance(key, 4) * 1.1 - 0.1
      const flat = Math.sqrt(Math.max(0, 1 - Math.min(1, up) * Math.min(1, up)))
      const shell = FIRE.shell * BALL * (0.5 + 0.6 * chance(key, 5)) * (crown ? 1 : 1 + 1.2 * a01)
      // On a run the film shows slowly the crown stands lower, so it burns at the ball and not up on the hoops over it.
      const slowed = crown ? 1 - RIDE.slowTall * (1 - rate) : 1
      const rise = FIRE.climb * BALL * age * (0.5 + chance(key, 6)) * (crown ? 1.5 : 1) * low * slowed
      const sway = Math.sin(time * FIRE.swayHz * 2 * Math.PI * (0.6 + 0.8 * chance(i, 7)) + chance(i, 8) * 6.3) * FIRE.sway * BALL * a01
      // On the wire the crown is drawn in to the ball's sides: a tongue born beside the ball stands close to it and splays less, so no lump of fire stands left and right of the ball.
      const bl = Math.hypot(bx, by)
      const across = crown && ride > 0 && bl > 0.0001 ? (Math.sin(turn) * bx - Math.cos(turn) * by) / bl : 0
      const tuck = RIDE.tuck * ride * across
      const tx = Math.cos(turn) + (by / (bl || 1)) * tuck
      const ty = Math.sin(turn) - (bx / (bl || 1)) * tuck
      const x = P[0] + tx * flat * shell + sway * (1 - RIDE.tuck * ride * (crown ? 1 : 0))
      const y = P[1] + ty * flat * shell
      const zz = P[2] + up * shell + rise
      // No two tongues are a size: many small, a few large.
      const big = chance(key, 9)
      const sized = span(FIRE.sizes, big * big)
      const grow = (0.45 + 0.55 * Math.sin(Math.PI * Math.min(1, 0.15 + a01 * 1.1))) * sized * (1 + FIRE.burstTall * burst) * (lick ? 0.7 : 1)
      const small = steel ? FIRE.steelSize : 1
      const long = FIRE.tall * BALL * grow * small * low * (1 + Math.min(FIRE.stretch, speed * FIRE.stretchBy) * (1 - (1 - FIRE.riotStretch) * crowd)) * (crown ? (1 + FIRE.crownFast * fast) * (1 + CALM.tall * held) * slowed : 1)
      const lean = FIRE.lean * (crown ? FIRE.crownLean : 1)
      // The crown splays out from the ball, so the fire is seen round it from straight above too; more so in the burst of catching fire.
      const splay = (crown ? FIRE.splay : FIRE.splay * 0.3) * (1 + FIRE.splayBurst * burst) * FIRE.climb * BALL
      let ax = bx * lean + (chance(key, 14) - 0.5) * FIRE.climb * BALL + tx * splay
      let ay = by * lean + (chance(key, 15) - 0.5) * FIRE.climb * BALL + ty * splay
      let az = bz * lean + FIRE.climb * BALL
      const al = Math.hypot(ax, ay, az) || 1
      ax = (ax / al) * long
      ay = (ay / al) * long
      az = (az / al) * long
      const swell = 0.55 + 0.45 * Math.min(1, a01 * 5)
      const wide = span(FIRE.wide, a01) * swell * BALL * (0.6 + 0.4 * chance(key, 10)) * (0.55 + 0.45 * sized) * small * (1 + 0.2 * burst) * (1 + (COMET.wide - 1) * comet)
      // A tongue stretched by speed grows wider with it: a flame, not a spike.
      const fat = Math.max(wide, long / (FIRE.slim * (crown ? 1 + CALM.tall * held : 1))) * (crown ? 1 - (1 - CALM.slim) * held : 1)
      put(1, x - ax * 0.18, y - ay * 0.18, zz - az * 0.18, ax, ay, az, fat, a01, chance(key, 11), 1, level * crownK, steel, crown ? 0 : Math.max(crowd * behind, lick ? Math.min(1, a01 * FIRE.lickLife) : a01), comet)
      // Each of the comet's tongues has a twin of soot, the same flame a little wider and longer: drawn before all the flames, it shows only where no flame covers it, so the fire has a thin dark ragged edge on a pale ground.
      if (comet > 0 && !steel && i % COMET.edgeEvery === 0) put(0, x - ax * 0.18 - ax * COMET.edgeOut, y - ay * 0.18 - ay * COMET.edgeOut, zz - az * 0.18 - az * COMET.edgeOut, ax * COMET.edgeLong, ay * COMET.edgeLong, az * COMET.edgeLong, fat * COMET.edgeWide, a01, chance(key, 11), 1, level * COMET.edgeDark, 0, crown ? 0 : Math.max(crowd * behind, lick ? Math.min(1, a01 * FIRE.lickLife) : a01), comet + 2)
    }
    // At the stand the fire starts at the glass: a few single tongues rooted on the upper rim of the ball as the lens sees it, rising, no two a size. Each lives a few film frames, is born at a new place and tears off at its tip. Over them thin smoke.
    const seenFrom = ball === 0 && held > 0 && level > 0 ? ctx.byId.get('fx.hero') : undefined
    if (seenFrom && seenFrom.v) {
      const e = local(z, seenFrom.v[0]!, seenFrom.v[1]!, seenFrom.v[2]!)
      let dx = e[0] - path[0]!
      let dy = e[1] - path[1]!
      let dz = e[2] - path[2]!
      const dl = Math.hypot(dx, dy, dz) || 1
      dx /= dl; dy /= dl; dz /= dl
      // Up in the picture, and to its right.
      let ux = -dx * dz
      let uy = -dy * dz
      let uz = 1 - dz * dz
      const ul = Math.hypot(ux, uy, uz) || 1
      ux /= ul; uy /= ul; uz /= ul
      const rx = uy * dz - uz * dy
      const ry = uz * dx - ux * dz
      const rz = ux * dy - uy * dx
      // A ball that moves draws its tongues back along the way it came.
      along(path, 0, P)
      along(path, 3 / TRACK.hz, B)
      const bl = Math.hypot(B[0] - P[0], B[1] - P[1], B[2] - P[2]) || 1
      const drawn = Math.min(1, went / CALM.rimSpeed) * CALM.rimBack
      const bx = (B[0] - P[0]) / bl * drawn
      const by = (B[1] - P[1]) / bl * drawn
      const bz = (B[2] - P[2]) / bl * drawn
      for (let k = 0; k < CALM.rim; k++) {
        const life = CALM.rimLife * (0.7 + 0.6 * chance(k, 251))
        const u = time / life + chance(k, 252)
        const cyc = Math.floor(u)
        const a01 = u - cyc
        const key = k + cyc * 131
        // Its seat on the rim, kept from frame to frame.
        const phi = ((k + 0.5) / CALM.rim * 2 - 1 + (chance(k, 253) - 0.5) * 2 * CALM.rimApart / CALM.rim) * CALM.rimArc
        const ox = Math.cos(phi) * ux + Math.sin(phi) * rx
        const oy = Math.cos(phi) * uy + Math.sin(phi) * ry
        const oz = Math.cos(phi) * uz + Math.sin(phi) * rz
        // Its height is its seat's own; only a little of it changes from one life to the next.
        const rank = CALM.rimTall[k % CALM.rimTall.length]!
        const long = span(CALM.rimLong, rank) * (0.9 + 0.2 * chance(key, 254)) * BALL * (0.6 + 0.4 * Math.min(1, a01 / 0.3))
        // Along the rim toward the top of the ball first, then up: the tongue hugs the glass.
        const to = phi > 0 ? -1 : 1
        const tx = to * (-Math.sin(phi) * ux + Math.cos(phi) * rx)
        const ty = to * (-Math.sin(phi) * uy + Math.cos(phi) * ry)
        const tz = to * (-Math.sin(phi) * uz + Math.cos(phi) * rz)
        const aside = Math.min(1, Math.abs(phi) / CALM.rimTurn)
        const hugs = CALM.rimAlong * aside * aside
        let ax = tx * hugs + ux + ox * CALM.rimOut + bx
        let ay = ty * hugs + uy + oy * CALM.rimOut + by
        let az = tz * hugs + uz + oz * CALM.rimOut + bz
        const al = Math.hypot(ax, ay, az) || 1
        ax = (ax / al) * long
        ay = (ay / al) * long
        az = (az / al) * long
        const fx = path[0]! + ox * CALM.rimAt * BALL - ax * 0.06
        const fy = path[1]! + oy * CALM.rimAt * BALL - ay * 0.06
        const fz = path[2]! + oz * CALM.rimAt * BALL - az * 0.06
        put(1, fx, fy, fz, ax, ay, az, span(CALM.rimWide, rank) * BALL * CALM.rimQuad, a01, chance(key, 256), 16, level * held, 0, 1 - 0.4 * to * aside, -1)
        // Its smoke: one thread, joined to it below its tip, lit at its foot and grey above.
        if (k < CALM.wisps && rank >= CALM.wispOf) {
          const wl = span(CALM.wispLong, chance(key, 262)) * BALL
          put(3, fx + ax * CALM.wispFrom, fy + ay * CALM.wispFrom, fz + az * CALM.wispFrom, (ax / long * 0.6 + ux * 0.4 + rx * CALM.wispLean) * wl, (ay / long * 0.6 + uy * 0.4 + ry * CALM.wispLean) * wl, (az / long * 0.6 + uz * 0.4 + rz * CALM.wispLean) * wl, span(CALM.wispWide, a01) * BALL, 0.16 + 0.5 * a01, chance(key, 263), 0, level, 0, CALM.wispDark * held, -0.25)
        }
      }
      // The crown of flames on the upper rim: one piece that faces the lens, leaned against the way of the ball.
      if (CALM.crown.length > 0) {
        const lean = Math.max(-CALM.crownLean, Math.min(CALM.crownLean, Math.atan2(bx * rx + by * ry + bz * rz, 1 + bx * ux + by * uy + bz * uz)))
        put(1, path[0]!, path[1]!, path[2]!, 0, 0, 0, 2.5 * BALL, Math.min(1, went / CALM.rimSpeed), 0.31, 17, level * held, 0, lean, 0)
        put(7, path[0]!, path[1]!, path[2]!, 0, 0, 0, 2.5 * BALL, Math.min(1, went / CALM.rimSpeed), 0.31, 17, level * held, 1, lean, 0)
      }
      // The fire's light on the glass, from above: behind the arrow, so nothing of it lies on the arrow's face.
      if (CALM.wash > 0) put(3, path[0]!, path[1]!, path[2]!, 0, 0, 1, 0.66 * BALL, CALM.wash, 0.47, 15, level * held, 0, 0, -CALM.washBack * BALL)
      // And a little of it before the glass and the arrow, on the fire's side: light on the arrow's upper edge.
      if (CALM.washFront[0]! > 0) put(7, path[0]!, path[1]!, path[2]!, 0, 0, 1, 0.66 * BALL, CALM.washFront[0]!, 0.9, 15, level * held, 0, 0, 0.6 * BALL)
      // The fire lights its ball from behind and above.
      const wl = held * level
      if (wl > 0 && seenFrom.v.length >= 3) {
        const hx = seenFrom.v[0]! - seenFrom.x
        const hy = seenFrom.v[1]! - seenFrom.y
        const hz = seenFrom.v[2]! - seenFrom.z0
        const hl = Math.hypot(hx, hy, hz) || 1
        // Up in the picture, in the page's own measure.
        let px = -hx * hz / hl / hl
        let py = -hy * hz / hl / hl
        let pz = 1 - hz * hz / hl / hl
        const pl = Math.hypot(px, py, pz) || 1
        px /= pl; py /= pl; pz /= pl
        ctx.light({ x: seenFrom.x + (px * CALM.warm[1]! - hx / hl * CALM.warm[2]!) * BALL, y: seenFrom.y + (py * CALM.warm[1]! - hy / hl * CALM.warm[2]!) * BALL, z: seenFrom.z0 + (pz * CALM.warm[1]! - hz / hl * CALM.warm[2]!) * BALL, colour: CALM.warmColour as [number, number, number], power: CALM.warm[0]! * wl, reach: CALM.warm[3]! * BALL })
      }
    }
    // On the wire the clear ball's fire is one body of flame: broad tongues that overlap, laid along the way it came and sliding back from the ball to the tail, hottest at the ball and thinning to the tail's end.
    if (ride > 0) {
      const flow = time * RIDE.flow
      const first = Math.floor(flow)
      for (let k = 0; k < RIDE.pieces * RIDE.sheaf; k++) {
        const u = (k + flow - first) / RIDE.pieces
        const key = first - k
        const want = (RIDE.clear + Math.pow(u, RIDE.near) * RIDE.long) * BALL
        let j = 1
        while (j < TRACK.points - 1 && far[j]! < want) j++
        if (far[j]! < want) continue
        const back = (j - (far[j]! - want) / Math.max(far[j]! - far[j - 1]!, 0.000001)) / TRACK.hz
        if (back > since) continue
        // The tail is torn toward its end: more and more of its pieces are missing, so it ends in scraps and not in a cut.
        if (chance(key, 206) < RIDE.torn * u * u) continue
        along(path, back, P)
        along(path, back + 2 / TRACK.hz, B)
        const dx = B[0] - P[0]
        const dy = B[1] - P[1]
        const dz = B[2] - P[2]
        const dl = Math.hypot(dx, dy, dz) || 1
        const fl = Math.hypot(dx, dy) || 1
        // It thins toward its end: narrower and shorter pieces, the narrowing strongest in its last part.
        const thin = Math.pow(u, RIDE.taper)
        const long = RIDE.tall * BALL * span(RIDE.tallVary, chance(key, 201)) * (1 - RIDE.shorter * thin)
        const side = (chance(key, 202) - 0.5) * 2 * RIDE.spread * BALL * (0.35 + 0.65 * u)
        const wide = span(RIDE.wide, thin) * BALL * (0.85 + 0.3 * chance(key, 203))
        const fan = (chance(key, 207) - 0.5) * 2 * RIDE.fan
        const fx = (dx * Math.cos(fan) - dy * Math.sin(fan)) / dl
        const fy = (dx * Math.sin(fan) + dy * Math.cos(fan)) / dl
        put(5, P[0] - (dy / fl) * side, P[1] + (dx / fl) * side, P[2] + (chance(key, 204) - 0.4) * 0.3 * BALL, fx * long, fy * long, (dz / dl) * long + RIDE.rise * long, wide, 0.1 + 0.6 * u, chance(key, 205), 1, level * ride * (1 - RIDE.fade * thin), 0, u * 0.6, -1)
      }
      // The fire starts at the glass: tongues rooted just inside the ball's outline on the side it came from, swept back along the wire. They go with the ball.
      along(path, 0, P)
      // Where he was a little while ago: the side of the picture the fire leans to when he comes at the lens.
      along(path, RIDE.slowBack, B)
      b.mat.uniforms.uBack!.value.set(B[0], B[1], B[2])
      const slowRun = Math.min(1, 2 * (1 - rate))
      // While the film eases back to speed the tail keeps the size it had on the slow run, and grows only over the last of the ease.
      const easeUp = Math.min(1, Math.max(0, (rate - RIDE.slowHold[0]) / (RIDE.slowHold[1] - RIDE.slowHold[0])))
      const paced = Math.min(rate, 0.5) + (rate - Math.min(rate, 0.5)) * easeUp * easeUp * (3 - 2 * easeUp)
      // On the slow run the tongues lie along the way he came round the bend, not straight behind him.
      along(path, 2 / TRACK.hz + (RIDE.slowBack - 2 / TRACK.hz) * slowRun, B)
      const hl = Math.hypot(B[0] - P[0], B[1] - P[1]) || 1
      const hbx = (B[0] - P[0]) / hl
      const hby = (B[1] - P[1]) / hl
      const hbz = (B[2] - P[2]) / hl
      // The middle of the fire: the embers of the slow run are measured from it.
      mid[0] = P[0] + hbx * RIDE.slowGone[2] * BALL
      mid[1] = P[1] + hby * RIDE.slowGone[2] * BALL
      mid[2] = P[2] + (hbz + RIDE.rise) * RIDE.slowGone[2] * BALL
      // On the slow run the tongues give way to one body of flame, centred on the ball and drawn in the picture's plane (kind 18): its length past its root in ball radii rides in the age's place.
      // ONE fire through the change: as the film slows, the streak's light halves on each film frame (RIDE.slowBody.half frames of ease) and the body comes with what the streak loses, in the streak's place, as long as the streak is seen and pointing the way it points.
      // How many film frames this frame (0) and each frame behind it lies inside its slow stretch, from the nearer end of the stretch: the change goes by this count.
      const rates = ctx.byId.get('pinfx.ride')?.v
      const kept = RIDE.slowBody.past + RIDE.slowBody.shed[2]!
      const nearOf = (j: number): number => rates?.[5 + kept + j] ?? (slowRun > 0 ? RIDE.slowBody.near : 0)
      const tonguesK = nearOf(0) <= 0 ? 1 : (RIDE.slowBody.fade[nearOf(0) - 1] ?? 0)
      const bodyK = 1 - tonguesK
      if (bodyK > 0 && level * ride > 0) {
        // The way the ball came on each of the last film frames, and how slow the film was then: the shader turns the fire's way from these (see wayB there).
        // How far this sample lies into its film frame, in points of the track: the ways are found from the frame's beginning, so the fire points one way through all the samples of a film frame and the film's blur does not draw it twice.
        const lead = rates?.[6 + 2 * kept] ?? 0
        const into = lead * rate
        const morphs = b.mat.uniforms.uMorph!.value as THREE.Vector2[]
        const ways = b.mat.uniforms.uPast!.value as THREE.Vector4[]
        for (let j = 0; j < ways.length; j++) {
          const rj = j === 0 ? rate : (rates?.[4 + j] ?? rate)
          const sj = Math.min(1, 2 * (1 - rj))
          along(path, (j + into) / TRACK.hz, WAS)
          // Where he was RIDE.slowBody.back balls of his way before that (two film frames before it at least): a length, not a time, so the side he came from does not swing round as the film slows.
          let i = j + 2
          const farJ = far[j]! + (far[Math.min(TRACK.points - 1, j + 1)]! - far[j]!) * into
          while (i < TRACK.points - 2 && far[i]! - farJ < RIDE.slowBody.back * BALL) i++
          const step = far[i]! - far[i - 1]!
          const fi = i > j + 2 && step > 0 ? i - Math.min(1, Math.max(0, (far[i]! - farJ - RIDE.slowBody.back * BALL) / step)) : i
          along(path, fi / TRACK.hz, B)
          const wx = B[0] - WAS[0]
          const wy = B[1] - WAS[1]
          const wz = B[2] - WAS[2]
          const wl = Math.hypot(wx, wy, wz) || 1
          ways[j]!.set(wx / wl, wy / wl, wz / wl, sj)
          // The share of the turn from the streak's way to the body's, and the streak's length as a share of its full length: whole for the first RIDE.slowBody.shrink[0] frames, then that much of the frame before.
          const nj = nearOf(j)
          morphs[j]!.set(Math.min(1, nj / RIDE.slowBody.turn), Math.pow(RIDE.slowBody.shrink[1]!, Math.max(0, nj - RIDE.slowBody.shrink[0]!)))
        }
        // Life: on each film frame the point stands at another length (up, back, down, back: a fifth of it each step), the same through all the samples of a frame.
        const frameNo = rates?.[4] ?? Math.floor(time * 60)
        const flick = (n: number): number => { const m = ((n % 4) + 4) % 4; return 1 + (m === 1 ? RIDE.slowBody.flick[0]! : m === 3 ? -RIDE.slowBody.flick[1]! : 0) * (1 - RIDE.slowBody.flick[2]! + 2 * RIDE.slowBody.flick[2]! * chance(n, 252)) }
        const size = nearOf(0) < RIDE.slowBody.shrink[0]! + 6 ? Math.max(RIDE.slowBody.size, (RIDE.slowBody.root + RIDE.slowBody.streak * 1.3 + 0.4) / 2) : RIDE.slowBody.size
        put(5, P[0], P[1], P[2], 0, 0, nearOf(0) < RIDE.slowBody.shrink[0]! + 5 ? 1 : flick(frameNo), size * BALL, RIDE.slowBody.long, 0.37, 18, level * ride * bodyK, 0, 0, 0)
        // The fire's light on the glass and on the arrow (kind 19): the piece that tints, and the piece that adds.
        if (RIDE.slowBody.lit[5]! > 0) {
          put(8, P[0], P[1], P[2], 0, 0, 1, 0.56 * BALL, RIDE.slowBody.long, 0.37, 19, level * ride * bodyK, 0, 0, 0)
          put(7, P[0], P[1], P[2], 0, 0, 1, 0.56 * BALL, RIDE.slowBody.long, 0.37, 19, level * ride * bodyK, 0, 1, 0)
        }
        // Embers shed from the fire's outer half: RIDE.slowBody.shed[0] on every shed[1]-th film frame, each gone in shed[2] frames, and only on the first film frames of a slow stretch (RIDE.slowBody.shedBorn: from which to which, counted from the stretch's beginning), so none is left when the lens cuts. An ember leaves the fire between RIDE.slowBody.shedAt[0] and shedAt[1] of its length, up to shedAt[2] radii to one side, flies on along the fire's way (RIDE.slowBody.shedGo[1] to shedGo[2] radii a frame), drifts a little to one side (shedGo[0]), falls (shedGo[3]), cools and dies.
        for (let k = 0; k < RIDE.slowBody.shed[2]!; k++) {
          const born = frameNo - k
          if (((born % RIDE.slowBody.shed[1]!) + RIDE.slowBody.shed[1]!) % RIDE.slowBody.shed[1]! !== 0) continue
          // At the stretch's beginning the count grows from frame to frame; at its end it falls.
          const count = nearOf(k)
          if (count < RIDE.slowBody.shedBorn[0]! || count > RIDE.slowBody.shedBorn[1]! || nearOf(k + 1) !== count - 1) continue
          const a01 = Math.min(1, (k + lead) / RIDE.slowBody.shed[2]!)
          for (let i = 0; i < RIDE.slowBody.shed[0]!; i++) {
            const key = born * 7 + i
            put(6, P[0], P[1], P[2], RIDE.slowBody.shedAt[0]! + (RIDE.slowBody.shedAt[1]! - RIDE.slowBody.shedAt[0]!) * chance(key, 256), (chance(key, 255) - 0.5) * 2 * RIDE.slowBody.shedAt[2]!, k + lead, FIRE.emberWide * BALL * (0.6 + 0.8 * chance(key, 257)), a01, 10 + chance(key, 258), 2, level * ride * bodyK * (1 - 0.3 * a01), 0, RIDE.slowBody.shedGo[1]! + (RIDE.slowBody.shedGo[2]! - RIDE.slowBody.shedGo[1]!) * chance(key, 254), Math.round(k * rate))
          }
        }
      }
      for (let k = 0; k < RIDE.hug; k++) {
        if (tonguesK <= 0) break
        // Each lives a few film frames: born at a new place round the rim, it grows to its length, then tears off at its tip and dies, so the fire has another shape on every frame. The ones straight behind the ball are the longest and the widest: one tail.
        const life = RIDE.hugLife * (0.7 + 0.6 * chance(k, 211))
        const u = time / life + chance(k, 212)
        const cyc = Math.floor(u)
        const a01 = u - cyc
        const key = k + cyc * 131
        const place = Math.max(-1, Math.min(1, (k + 0.5) / RIDE.hug * 2 - 1 + (chance(key, 213) - 0.5) * 3 / RIDE.hug))
        // On a run the film shows slowly the tongues are a brush on the back of the ball: fewer and slimmer, rooted at unlike heights and fanned out from it, so they stand parted from whichever side the lens looks.
        if (chance(k, 219) < slowRun * RIDE.slowDrop) continue
        const phi = place * RIDE.hugArc * (1 - RIDE.slowArc * slowRun)
        const psi = slowRun * span(RIDE.slowLift, chance(key, 218))
        const fanned = RIDE.splay + RIDE.slowSplay * slowRun
        const aside = RIDE.splay + RIDE.slowSplay * slowRun * RIDE.slowFlat
        const grow = 0.45 + 0.55 * Math.min(1, a01 / RIDE.hugGrow)
        const rx = (Math.cos(phi) * hbx - Math.sin(phi) * hby) * Math.cos(psi)
        const ry = (Math.cos(phi) * hby + Math.sin(phi) * hbx) * Math.cos(psi)
        const rz = Math.sin(psi)
        const long = Math.min(span(RIDE.hugLong, chance(key, 214)) * (1 - RIDE.hugSide * Math.pow(Math.abs(place), 1.3)), RIDE.hugLong[1]! + (RIDE.closeUp - RIDE.hugLong[1]!) * (1 - ramp)) * BALL * grow * Math.pow(paced, RIDE.slowLong)
        let ax = rx * aside + hbx + (chance(key, 217) - 0.5) * 0.25 * -hby
        let ay = ry * aside + hby + (chance(key, 217) - 0.5) * 0.25 * hbx
        let az = hbz + RIDE.rise + RIDE.slowRise * (1 - rate) + rz * fanned
        const al = Math.hypot(ax, ay, az) || 1
        ax = (ax / al) * long
        ay = (ay / al) * long
        az = (az / al) * long
        put(5, P[0] + rx * RIDE.hugAt * BALL, P[1] + ry * RIDE.hugAt * BALL, P[2] + rz * RIDE.hugAt * BALL, ax, ay, az, span(RIDE.hugWide, chance(key, 215)) * BALL * (1 - 0.4 * Math.abs(place)) * (0.7 + 0.3 * grow) * Math.pow(paced, RIDE.slowWide), a01, chance(key, 216), 16, level * ride * tonguesK, 0, 0, -1)
      }
      // The fire's reflection in the chrome of the ramp's wires beside it.
      for (let j = 0; j < TRACK.points - 1 && j / TRACK.hz < since && far[j]! < RIDE.shineLong * BALL; j++) {
        along(path, j / TRACK.hz, P)
        along(path, (j + 1) / TRACK.hz, B)
        const dx = B[0] - P[0]
        const dy = B[1] - P[1]
        const fl = Math.hypot(dx, dy)
        if (fl < 0.5) continue
        const t = far[j]! / (RIDE.shineLong * BALL)
        const near = (0.6 + 0.4 * Math.min(1, t * 4)) * Math.pow(1 - t, 0.7)
        for (let pair = 0; pair < RIDE.shine.length; pair++) {
          for (const side of [-1, 1]) {
            const ox = (-dy / fl) * side * (RIDE.shine[pair]![0]! - 2)
            const oy = (dx / fl) * side * (RIDE.shine[pair]![0]! - 2)
            put(6, P[0] + ox - dx * 0.45, P[1] + oy - dy * 0.45, P[2] - BALL / 2 + RIDE.shine[pair]![1]! - (B[2] - P[2]) * 0.45, dx * 1.9, dy * 1.9, (B[2] - P[2]) * 1.9, RIDE.shineWide, 1, chance(j * 4 + pair * 2 + (side + 1) / 2, 241), 9, level * ride * ramp * RIDE.shineLevel, 0, near, RIDE.shineLift)
          }
        }
      }
      // Small embers thrown back along the way it came, cooling to red.
      for (let i = 0; i < RIDE.embers; i++) {
        const life = RIDE.emberLife * (0.7 + 0.6 * chance(i, 221)) * (1 - RIDE.slowNear[0] * Math.min(1, 2 * (1 - rate)))
        const u = time / life + chance(i, 222)
        const cyc = Math.floor(u)
        const a01 = u - cyc
        const age = a01 * life
        if (age > since) continue
        const key = i + cyc * 131
        // An ember keeps most of the ball's speed and falls back slowly, so the film's blur leaves it a spark.
        // On the slow run they are few, each leaves a tongue's tip and climbs away from it.
        if (chance(i, 229) < slowRun * RIDE.slowFew) continue
        const lag = age * RIDE.emberBack * (0.4 + 0.6 * chance(key, 225)) * (1 - RIDE.slowNear[1] * slowRun) + 0.012
        along(path, lag, P)
        along(path, lag + 2 / TRACK.hz, B)
        const tip = slowRun * (RIDE.slowTip[0] + RIDE.slowTip[1] * chance(key, 230)) * BALL / (Math.hypot(hbx, hby, hbz + RIDE.rise + RIDE.slowRise * (1 - rate)) || 1)
        P[0] += hbx * tip
        P[1] += hby * tip
        P[2] += (hbz + RIDE.rise + RIDE.slowRise * (1 - rate)) * tip
        const turn = chance(key, 223) * Math.PI * 2
        const out = span(RIDE.emberOut, chance(key, 224)) * BALL * (1 - RIDE.slowNear[2] * slowRun)
        const vx = Math.cos(turn) * out
        const vy = Math.sin(turn) * out
        const vz = ((chance(key, 226) - 0.3) * 2 * (1 - slowRun) + span(RIDE.slowUp, chance(key, 226)) * slowRun) * BALL
        const nearBy = 1 - slowRun * Math.min(1, Math.max(0, (Math.hypot(P[0] + vx * age - mid[0], P[1] + vy * age - mid[1], P[2] + vz * age - mid[2]) / BALL - RIDE.slowGone[0]) / (RIDE.slowGone[1] - RIDE.slowGone[0])))
        if (nearBy <= 0) continue
        put(6, P[0] + vx * age, P[1] + vy * age, P[2] + vz * age, vx * FIRE.emberLong + (B[0] - P[0]) * 0.3, vy * FIRE.emberLong + (B[1] - P[1]) * 0.3, vz * FIRE.emberLong + (B[2] - P[2]) * 0.3, FIRE.emberWide * BALL * (0.6 + 0.8 * chance(key, 227)) * (0.4 + 0.6 * nearBy), a01, chance(key, 228), 2, level * ride * nearBy, 0, 0)
      }
      // A thin dark smoke left where the ball was, at the sides of the tail: threads that stay where they were made and thin out. Drawn before the flames, so it shows beside and behind the fire and never lies over a flame.
      for (let i = 0; i < RIDE.smoke; i++) {
        const life = RIDE.smokeLife * (0.8 + 0.4 * chance(i, 231))
        const u = time / life + chance(i, 232)
        const cyc = Math.floor(u)
        const a01 = u - cyc
        const age = a01 * life
        if (age > since) continue
        const key = i + cyc * 131
        const from = Math.min((TRACK.points - 3) / TRACK.hz, RIDE.smokeFrom + age * (1 - RIDE.smokeGoes))
        along(path, from, P)
        along(path, from + 2 / TRACK.hz, B)
        const sl = Math.hypot(B[0] - P[0], B[1] - P[1]) || 1
        const side = (chance(key, 233) < 0.5 ? -1 : 1) * (0.25 + 0.75 * chance(key, 234)) * RIDE.smokeSide * BALL * (1 + a01)
        const sx = (B[0] - P[0]) / sl
        const sy = (B[1] - P[1]) / sl
        // On the slow run a thread 3 balls long is a line across the picture: there the smoke is short thin wisps.
        const wispK = Math.min(1, Math.max(0, (Math.min(1, 2 * (1 - rate)) - RIDE.slowBody.from[0]!) / (RIDE.slowBody.from[1]! - RIDE.slowBody.from[0]!)))
        const smokeLong = RIDE.smokeLong * (1 - (1 - RIDE.slowBody.smoke[0]!) * wispK)
        put(4, P[0] - sy * side, P[1] + sx * side, P[2] + (RIDE.smokeLift[0] + RIDE.smokeLift[1] * a01) * BALL, sx * smokeLong * BALL - sy * side * 0.4, sy * smokeLong * BALL + sx * side * 0.4, (0.3 + 0.5 * a01) * BALL, span(RIDE.smokeWide, a01) * BALL * (0.8 + 0.4 * chance(key, 235)), a01, chance(key, 236), 0, 1, 0, RIDE.smokeDark * (1 - (1 - RIDE.slowBody.smoke[1]!) * wispK) * level * ride, -1)
      }
    }
    // Where the ball rode a wire ramp the two wires under it glow dull red and cool: a piece for each film frame of the way it came.
    const wires = level * (1 - (1 - RIDE.wires) * ride)
    for (let j = 0; j < RAIL.frames && j / TRACK.hz < since && wires > 0; j++) {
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
        put(2, P[0] + ox - dx * 0.45, P[1] + oy - dy * 0.45, P[2] - BALL / 2 + RAIL.up - (B[2] - P[2]) * 0.45, dx * 1.9, dy * 1.9, (B[2] - P[2]) * 1.9, RAIL.wide, 0, chance(j, side + 3), 9, wires, steel, cool, RAIL.lift)
      }
    }
    // The smoke: a dark thread behind and above the fire.
    // Not the clear ball's while it stands: its smoke there is the wisps off its flame tips, and a thread climbing from a ball so close to the lens is a grey band up to the frame's top.
    for (let i = 0; i < FIRE.smoke; i++) {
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
      put(0, x, y, zz, sx, sy, sz, span(FIRE.smokeWide, a01) * BALL * (0.8 + 0.4 * chance(key, 26)), a01, chance(key, 27), 0, 1, steel, FIRE.smokeDark * Math.max(level, smoulder) * (steel ? 1 : 1 - held))
    }
    // How long the ball has stood. At the stand a spark is born at the ball where it stands, never back on the way it came: there it is a dot far from the fire.
    let rest = 0
    for (let j = 0; j < TRACK.points - 1; j++) {
      if (Math.hypot(path[j * 3]! - path[j * 3 + 3]!, path[j * 3 + 1]! - path[j * 3 + 4]!, path[j * 3 + 2]! - path[j * 3 + 5]!) * TRACK.hz / BALL >= CALM.still) break
      rest = (j + 1) / TRACK.hz
    }
    // The embers: thrown out, falling, dying on the floor.
    for (let i = 0; i < FIRE.embers; i++) {
      const life = FIRE.emberLife * (0.5 + chance(i, ball * 97 + 31))
      const u = time / life + chance(i, ball * 97 + 32)
      const cyc = Math.floor(u)
      const a01 = u - cyc
      const age = a01 * life
      if (age > since) continue
      if (level <= 0 && chance(i, 38) > smoulder - 0.6) continue
      if (steel && i % 2) continue
      const key = i + cyc * 131
      // At the stand fewer embers, no two a size.
      if (held > 0 && chance(key, 39) < CALM.emberFewer * held) continue
      if (held > 0 && age > rest && chance(key, 40) < held) continue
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
      const wide = FIRE.emberWide * BALL * (held > 0 ? 0.3 + 1.5 * chance(key, 36) ** 2 : 0.6 + 0.8 * chance(key, 36))
      // On a run the film shows slowly an ember is gone before it is far from the fire.
      const slowAt = ball === 0 && rideNow > 0 ? Math.min(1, 2 * (1 - rate)) : 0
      const nearBy = slowAt > 0 ? 1 - slowAt * Math.min(1, Math.max(0, (Math.hypot(P[0] + vx * age - mid[0], P[1] + vy * age - mid[1], zz - mid[2]) / BALL - RIDE.slowGone[0]) / (RIDE.slowGone[1] - RIDE.slowGone[0]))) : 1
      if (nearBy <= 0) continue
      put(2, P[0] + vx * age, P[1] + vy * age, zz, vx * FIRE.emberLong, vy * FIRE.emberLong, vz * FIRE.emberLong, wide * (0.4 + 0.6 * nearBy), a01, chance(key, 37), 2, Math.max(level, smoulder) * nearBy, steel, 0)
    }
    // The sparks of the stand: handfuls thrown up from the top of the ball, each handful one way, falling and dying.
    if (held > 0 && level > 0) {
      const K = CALM.spark
      for (let c = 0; c < K.clusters; c++) {
        const life = K.life * (0.7 + 0.6 * chance(c, 271))
        const u = time / life + chance(c, 272)
        const cyc = Math.floor(u)
        const key = c + cyc * 131
        const turn = chance(key, 273) * Math.PI * 2
        const born = (u - cyc) * life
        along(path, Math.min((TRACK.points - 2) / TRACK.hz, born, rest), P)
        for (let j = 0; j < K.each; j++) {
          const age = born - j * K.apart
          if (age < 0 || age > since) continue
          const way = turn + (chance(key * 7 + j, 274) - 0.5) * 2 * K.fan
          const out = span(K.out, chance(key * 7 + j, 275)) * BALL
          const vx = Math.cos(way) * out
          const vy = Math.sin(way) * out
          const vz0 = span(K.up, chance(key * 7 + j, 276)) * BALL
          const zz = P[2] + span(K.from, chance(key, 279)) * BALL + vz0 * age - 0.5 * FIRE.emberFall * BALL * age * age
          if (zz < 2) continue
          const vz = vz0 - FIRE.emberFall * BALL * age
          put(2, P[0] + Math.cos(turn) * 0.3 * BALL + vx * age, P[1] + Math.sin(turn) * 0.3 * BALL + vy * age, zz, vx * K.long, vy * K.long, vz * K.long, K.wide * BALL * (0.5 + chance(key * 7 + j, 277)), age / life, chance(key * 7 + j, 278), 2, level * held, 0, 0)
        }
      }
    }
    // The heat round it, and the true light it throws on the table.
    const flick = 1 - FIRE.flicker * (0.5 + 0.5 * Math.sin(time * FIRE.flickerHz * 6.283 + Math.sin(time * 7.3) * 2.4))
    const glow = Math.max(level, smoulder * 0.8)
    // At the stand the heat round every fire is small and low (CALM.heat for a steel ball), or the six of them lay one brown wash over the whole table.
    const close = ctx.byId.get('pinfx.calm')?.v?.[1] ?? 0
    put(3, path[0]!, path[1]!, path[2]! + 0.3 * BALL, 0, 0, 0, (1.7 + (CALM.heat[1]! - 1.7) * close) * BALL * (1 + 0.4 * burst), 0, ball * 0.37, 3, glow, steel, FIRE.heat * flick * (1 + 0.5 * burst) * (1 - (1 - (ball === 0 ? CALM.cool[2]! : CALM.heat[0]!)) * close))
    if (!steel && level > 0) {
      // While it stands, a soft white-gold bloom behind it: gone by the frame it leaves.
      const stand = Math.max(0, 1 - went / CALM.bloomGone)
      if (stand > 0 && CALM.bloomLevel > 0) put(0, path[0]!, path[1]!, path[2]!, 0, 0, 0, CALM.bloom * BALL / 2, 0, 0.23, 12, level * stand * CALM.bloomLevel, 0, CALM.bloomUp, CALM.bloom)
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
      put(3, path[0]!, path[1]!, path[2]!, gl > 0.01 ? gx / gl : 0, gl > 0.01 ? gy / gl : 0, gl > 0.01 ? gz / gl : 0, FIRE.corona * BALL / 2, 0, 0.61, 11, level * (1 - (1 - RIDE.corona) * ride) * Math.max(0, 1 - comet * COMET.coronaOut) * (1 - (1 - CALM.cool[1]!) * (ctx.byId.get('pinfx.calm')?.v?.[1] ?? 0)), 0, moving, FIRE.corona)
      // The fire lights the glass of its ball: on the wire a warm light on the rim on the fire's side and across the ball from there.
      // On the slow run the fire's light lies on the glass on the fire's side: a warm light that falls off across the ball, no shape.
      const washOn = RIDE.wash + RIDE.slowBody.wash * Math.min(1, Math.max(0, (Math.min(1, 2 * (1 - rate)) - RIDE.slowBody.from[0]!) / (RIDE.slowBody.from[1]! - RIDE.slowBody.from[0]!)))
      if (ride > 0 && (washOn > 0 || RIDE.rim > 0)) put(3, path[0]!, path[1]!, path[2]!, gl > 0.01 ? gx / gl : 0, gl > 0.01 ? gy / gl : 0, gl > 0.01 ? gz / gl : 0, 0.58 * BALL, washOn, 0.47, 15, level * ride, 0, RIDE.rim, RIDE.before * BALL)
      // A white light on the arrow from the camera's side, so the arrow in the burning ball is never a dark mark.
      // Not while the ball stands: there the table's own lamp is on the arrow, and the two together burn its face out.
      const h = ctx.byId.get('fx.hero')
      if (h?.v && h.v.length >= 3) {
        const ex = h.v[0]! - h.x
        const ey = h.v[1]! - h.y
        const ez = h.v[2]! - h.z0
        const el = Math.hypot(ex, ey, ez) || 1
        // Down the garage's coils it stands inside the glass, white and of a short reach: on him, not on the decks.
        const coil = ctx.byId.get('pinfx.ride')?.v?.[2] ?? 0
        const lamp = FIRE.arrowLamp.map((a, k) => a + (FIRE.arrowCoil[k]! - a) * coil)
        const off = lamp[1]! * BALL / el
        // On the wire it takes the fire's colour and stands back over the fire. On the slow run it stands higher (RIDE.slowBody.lampUp, in balls), out of reach of the floor under the ball, which it burnt white.
        const lb = Math.hypot(v[14]! - v[5]!, v[15]! - v[6]!, v[16]! - v[7]!) || 1
        const lk = RIDE.lampBack * BALL * ride * (1 - coil) / lb
        ctx.light({ x: h.x + ex * off + (v[14]! - v[5]!) * lk, y: h.y + ey * off + (v[15]! - v[6]!) * lk, z: h.z0 + ez * off + (v[16]! - v[7]!) * lk + RIDE.slowBody.lampUp * BALL * Math.min(1, 2 * (1 - rate)), colour: [1 + (RIDE.lamp[0]! - 1) * ride * (1 - coil), 1 + (RIDE.lamp[1]! - 1) * ride * (1 - coil), 1 + (RIDE.lamp[2]! - 1) * ride * (1 - coil)], power: lamp[0]! * level * (1 - comet) * (1 - stand), reach: lamp[2]! * BALL })
      }
    }
    if (steel && dark > 0) put(3, path[0]!, path[1]!, path[2]!, 0, 0, 0, BALL / 2, 0, ball * 0.37, 10, dark * level * FIRE.steelRim, 1, 0, BALL * 0.55)
    // The comet of the last shot throws far more light, and farther: it races over the floor and the lamps as the ball passes.
    // At the stand the lens is close and the table fills the picture: there the true lamps of the fires are low and short (CALM.lamp), so the table keeps its own colour and the fire's light on it is the pool by the ball.
    const near = ctx.byId.get('pinfx.calm')?.v?.[1] ?? 0
    // On the slow run the lens is close over the floor under the ball: there the fire's true light is lower, and the pool it lays on the floor too, so the floor lamps under him stay the brightest things on the floor.
    const slowK = ball === 0 ? Math.min(1, Math.max(0, (Math.min(1, 2 * (1 - rate)) - RIDE.slowBody.from[0]!) / (RIDE.slowBody.from[1]! - RIDE.slowBody.from[0]!))) : 0
    const slowLit = 1 - (1 - RIDE.slowBody.light) * slowK
    const power = FIRE.lightPower * (steel ? FIRE.steelLight : 1) * Math.max(level, smoulder * 0.35) * flick * (1 + 0.3 * burst) * (1 + (COMET.light - 1) * comet) * (1 + (RIDE.light - 1) * ride) * (1 - (1 - CALM.lamp[0]!) * near) * slowLit
    ctx.light({ x: v[5]!, y: v[6]!, z: v[7]! + FIRE.lightHigh * BALL, colour: steel ? LIGHT_STEEL : ride > 0 ? [LIGHT_CLEAR[0] + (RIDE.lightColour[0]! - LIGHT_CLEAR[0]) * ride, LIGHT_CLEAR[1] + (RIDE.lightColour[1]! - LIGHT_CLEAR[1]) * ride, LIGHT_CLEAR[2] + (RIDE.lightColour[2]! - LIGHT_CLEAR[2]) * ride] : LIGHT_CLEAR, power, reach: (FIRE.lightReach + (CALM.lamp[1]! - FIRE.lightReach) * near) * BALL * (1 + (COMET.reach - 1) * comet) })
    let poolAt = 0
    if (ride > 0) while (poolAt < TRACK.points - 1 && far[poolAt]! < RIDE.poolBack * BALL) poolAt++
    pools.push([path[0]!, path[1]!, path[2]!, glow * flick * (1 + 0.2 * burst) * (1 + (COMET.pool - 1) * comet) * (1 + (RIDE.pool - 1) * ride) * (1 - (1 - RIDE.slowBody.pool) * slowK), steel, ball, ride, path[poolAt * 3]!, path[poolAt * 3 + 1]!])
  }
  // The order they are drawn in: smoke, then the tongues from the oldest, then the embers and the heat; and the same for the fire on the wire, which goes into its own mesh.
  const pick = (from: number, to: number): number[] => {
    const order: number[] = []
    for (let l = from; l < to; l++) {
      const list = layers[l]!
      const idx: number[] = []
      for (let i = 0; i < list.length; i += 2) idx.push(i)
      if (l === 1 || l === 5) idx.sort((p, q) => list[q + 1]! - list[p + 1]! || list[p]! - list[q]!)
      for (const i of idx) order.push(list[i]!)
    }
    return order
  }
  const order = pick(0, 4)
  const late = pick(4, 7).slice(0, MOST_WIRE)
  if (late.length > 0 && !w) w = build(group, MOST_WIRE, 'pinfx-fire-wire', RIDE.order, wired)
  const before = pick(7, 8).slice(0, MOST_FRONT)
  if (before.length > 0 && !f) f = build(group, MOST_FRONT, 'pinfx-fire-front', ORDER_FRONT, fronted)
  const lights = pick(8, 9).slice(0, 1)
  if (lights.length > 0 && !g) {
    g = build(group, 1, 'pinfx-fire-lit', ORDER_FRONT - 1, litted)
    g.mat.blendSrc = THREE.DstColorFactor
  }
  const was = { at: b.at.slice(0, n * 3), axis: b.axis.slice(0, n * 3), p: b.p.slice(0, n * 4), q: b.q.slice(0, n * 4) }
  const stand = standOf(z, ctx, b.mat.uniforms.uHero!.value)
  for (const [m, list] of [[b, order], [w, late], [f, before], [g, lights]] as [Built | undefined, number[]][]) {
    if (!m) continue
    for (let i = 0; i < list.length; i++) {
      const o = list[i]!
      for (let c = 0; c < 3; c++) {
        m.at[i * 3 + c] = was.at[o * 3 + c]!
        m.axis[i * 3 + c] = was.axis[o * 3 + c]!
      }
      for (let c = 0; c < 4; c++) {
        m.p[i * 4 + c] = was.p[o * 4 + c]!
        m.q[i * 4 + c] = was.q[o * 4 + c]!
      }
    }
    for (const name of ['aAt', 'aAxis', 'aP', 'aQ']) (m.geo.getAttribute(name) as THREE.InstancedBufferAttribute).needsUpdate = true
    m.geo.instanceCount = list.length
    m.mat.uniforms.uTime!.value = time
    m.mat.uniforms.uGuard!.value = guard ? 1 : 0
    m.mat.uniforms.uStand!.value = stand
    m.mat.uniforms.uCrowd!.value = crowd
    m.mat.uniforms.uRide!.value = rideNow
    m.mat.uniforms.uSlow!.value = rideNow > 0 ? Math.min(1, 2 * (1 - (ctx.byId.get('pinfx.ride')?.v?.[3] ?? 1))) : 0
    if (m !== b) {
      m.mat.uniforms.uHero!.value.copy(b.mat.uniforms.uHero!.value)
      m.mat.uniforms.uWay!.value.copy(b.mat.uniforms.uWay!.value)
      m.mat.uniforms.uBack!.value.copy(b.mat.uniforms.uBack!.value)
      for (let j = 0; j < (b.mat.uniforms.uPast!.value as THREE.Vector4[]).length; j++) (m.mat.uniforms.uPast!.value as THREE.Vector4[])[j]!.copy((b.mat.uniforms.uPast!.value as THREE.Vector4[])[j]!)
      for (let j = 0; j < (b.mat.uniforms.uMorph!.value as THREE.Vector2[]).length; j++) (m.mat.uniforms.uMorph!.value as THREE.Vector2[])[j]!.copy((b.mat.uniforms.uMorph!.value as THREE.Vector2[])[j]!)
    }
    m.mesh.visible = list.length > 0
  }
  return pools
}

// What flies in the air at the plan's beats: the steam of the firehouse, the sparks of a blackout, the paper blizzard and the lightning of the reply-all storm, the fireworks of the riot. One more mesh of the same pieces, built only when the page hands over one of their shapes.
const MOST_AIR = 2400
const aired = new WeakMap<THREE.Object3D, Built>()
const A: [number, number, number] = [0, 0, 0]

function air(group: THREE.Object3D, z: Zone, ctx: RealContext): void {
  let b = aired.get(group)
  const mine = ctx.list.filter((s) => s.id.startsWith('pinfx.') && !s.id.startsWith('pinfx.fire.') && !s.id.startsWith('pinfx.mark.') && s.id !== 'pinfx.trail' && s.id !== 'pinfx.dark' && !s.id.startsWith('pinfx.roof.') && s.v !== undefined && home(s.y) === z.id)
  const dark = ctx.byId.get('pinfx.dark')?.v?.[0] ?? 0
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
    if (!s.id.startsWith('pinfx.steam.')) continue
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
  const paper = mine.find((s) => s.id === 'pinfx.paper')
  if (paper) {
    const [age, left, long] = paper.v as [number, number, number]
    const at = local(z, paper.x, paper.y, paper.z0)
    for (let i = 0; i < STORM.sheets; i++) {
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
    if (s.id.startsWith('pinfx.sparks.')) {
      const age = v[0]!
      const id = Math.round(v[1]!)
      const at = local(z, s.x, s.y, s.z0)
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
        put(at[0] + Math.cos(turn) * out * age, at[1] + Math.sin(turn) * out * age, zz, Math.cos(turn) * out * 0.03, Math.sin(turn) * out * 0.03, vz * 0.03, 0.05 * BALL * (0.6 + 0.8 * chance(i, id * 31 + 95)), a01, chance(i, id * 31 + 96), 5, 1 - a01 * a01, BLACKOUT.sparkColour)
      }
      const k = Math.max(0, 1 - age / 0.25)
      if (k > 0) flashes.push([at[0], at[1], at[2] + 0.5 * BALL, 3 * BALL, k * 0.6, BLACKOUT.sparkColour])
    } else if (s.id.startsWith('pinfx.bolt.')) {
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
      ctx.light({ x: lightX, y: lightY, z: s.z0 + (STORM.high + 1) * BALL, colour: [STORM.colour[0]! / 1.7, STORM.colour[1]! / 1.7, 1], power: STORM.light * level, reach: 7 * BALL })
    } else if (s.id.startsWith('pinfx.cup.')) {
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
    } else if (s.id.startsWith('pinfx.works.')) {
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
        // Where a burning steel ball bursts (the burst itself is the pinball helper's): a flash at its place, full for two film frames and dead soon after, a white-hot heart in an orange glow; and embers that arc out, fall and die.
        const frames = age * 60
        const k = frames < WORKS.burst[0]! ? 1 : Math.max(0, 1 - (frames - WORKS.burst[0]! + 1) / (WORKS.burst[1]! + 1)) ** 2
        if (k > 0) {
          put(at[0], at[1], at[2] + 0.5 * BALL, 0, 0, 0, WORKS.glow * BALL, WORKS.most8[1]!, id * 0.13, 8, k * WORKS.level[1]! * (frames < 1 ? 1 : 0.6), WORKS.glowColour)
          // The solid heart is drawn before the ball that bursts, not in its middle, or the steel hides it.
          put(at[0], at[1], at[2] + 0.5 * BALL, 0, 0, 0, WORKS.heart * BALL, WORKS.most8[0]!, id * 0.29, 14, k, [0, frames < 1 ? 0 : 1, WORKS.before * BALL])
          ctx.light({ x: s.x, y: s.y, z: s.z0 + 0.5 * BALL, colour: [1, 0.8, 0.5], power: WORKS.burstLight * k * (1 - (1 - CALM.lamp[2]!) * (ctx.byId.get('pinfx.calm')?.v?.[1] ?? 0)), reach: WORKS.burstReach * BALL })
        }
        // After the two frames: dark smoke that rises from the place and thins away. Nothing of the burst is bright then.
        const smoked = (frames - WORKS.burst[0]!) / 60
        if (smoked >= 0 && smoked < WORKS.puffLife) {
          const u = smoked / WORKS.puffLife
          for (let i = 0; i < WORKS.puffs; i++) {
            const turn = chance(i, id * 31 + 141) * Math.PI * 2
            const out = (0.1 + 0.5 * chance(i, id * 31 + 142)) * BALL * (0.5 + u)
            const long = (0.9 + 0.9 * u) * BALL * (0.7 + 0.6 * chance(i, id * 31 + 144))
            put(at[0] + Math.cos(turn) * out, at[1] + Math.sin(turn) * out, at[2] + 0.3 * BALL + WORKS.puffUp * BALL * smoked * (0.6 + 0.8 * chance(i, id * 31 + 143)), Math.cos(turn) * 0.25 * long, Math.sin(turn) * 0.25 * long, long, span(WORKS.puffWide, u) * BALL, 0.16 + 0.6 * u, chance(i, id * 31 + 145), 0, 1, [0, WORKS.puffDark, 2])
          }
        }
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
        ctx.light({ x: s.x, y: s.y, z: s.z0 + high, colour: [Math.min(1, colour[0]!), Math.min(1, colour[1]!), Math.min(1, colour[2]!)], power: WORKS.light * k * (1 - (1 - CALM.lamp[3]!) * (ctx.byId.get('pinfx.calm')?.v?.[1] ?? 0)), reach: 9 * BALL })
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
  b.mat.uniforms.uStand!.value = standOf(z, ctx, b.mat.uniforms.uHero!.value)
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
uniform vec3 uHero;
varying vec2 vUv;
varying vec4 vP;
varying vec4 vQ;
varying vec3 vView;
varying vec3 vHero;
void main() {
  // A burnt roof (kind 4) lies square on its deck and keeps aQ.w for itself.
  float turn = aP.w > 3.5 ? 0.0 : aQ.w;
  float c = cos(turn); float s = sin(turn);
  // A burnt roof (kind 4) is a rectangle, aP.y its depth over its width; every other piece is square.
  vec2 q = vec2(position.x * c - position.y * s, position.x * s + position.y * c) * (aP.w > 3.5 ? vec2(aP.x, aP.x * aP.y) : vec2(aP.x));
  vUv = position.xy;
  vP = aP;
  vQ = aQ;
  vec4 seen = modelViewMatrix * vec4(aAt + vec3(q, 0.0), 1.0);
  vView = seen.xyz;
  vHero = (modelViewMatrix * vec4(uHero, 1.0)).xyz;
  gl_Position = projectionMatrix * seen;
}`

const FLOOR_FRAG = /* glsl */ `
precision highp float;
uniform float uTime;
uniform vec3 uClear[4];
uniform vec3 uSteel[4];
uniform float uBall;
uniform float uStand;
uniform float uThrough;
varying vec2 vUv;
varying vec4 vP;
varying vec4 vQ;
varying vec3 vView;
varying vec3 vHero;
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
    rgb = hot * crack * cool * soot * (0.6 + 0.4 * sin(uTime * 9.0 + seed * 40.0 + grain * 12.0)) * 1.4 * mix(1.0, ${CALM.lace.toFixed(2)}, uStand);
    a *= mix(1.0, ${CALM.burnt.toFixed(2)}, uStand);
  } else if (vP.w > 1.5 && vP.w < 2.5) {
    // A piece of the scorched trail: a solid ragged burn, black in the middle, with cinders that glow as points and cool to red, then to nothing.
    float grain = fbm(vUv * 3.2 + seed * 17.0);
    float soot = 1.0 - smoothstep(0.3, 0.86, r + (grain - 0.5) * 0.7);
    a = soot * vQ.x;
    float cool = vQ.z;
    float dots = smoothstep(0.6, 0.74, fbm(vUv * 6.0 + seed * 59.0)) * soot;
    vec3 hot = vQ.y > 0.5 ? mix(uSteel[0], uSteel[2], cool * cool) : mix(uClear[0], uClear[2], cool * cool);
    rgb = hot * dots * cool * (0.55 + 0.45 * sin(uTime * 8.0 + seed * 40.0 + grain * 14.0)) * 1.3 + hot * soot * cool * cool * 0.12;
    // At the stand the trail does not glow: close to the lens its cinders and its warmth are a brown speckled stain.
    rgb *= mix(1.0, ${CALM.lace.toFixed(2)}, uStand);
    a *= mix(1.0, ${CALM.soot.toFixed(2)}, uStand);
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
    a = smoothstep(0.0, 0.75, d) * (0.7 + 0.3 * d) * vQ.x * mix(0.4, 1.0, vP.y > 0.0 ? smoothstep(vP.y * 0.7, vP.y * 1.5, r + (n - 0.5) * 0.12) : 1.0);
    rgb = vQ.yzw * a;
    // The pool under a burst (vP.y under 0) is light that falls off from its middle: added, and laid only a little.
    if (vP.y < -0.5) {
      float g = d * d * vQ.x;
      a = g * 0.25;
      rgb = vQ.yzw * g;
    }
  } else {
    // The pool of light: soft and uneven, added to the floor.
    float n = fbm(vUv * 2.2 + seed * 7.0 + vec2(uTime * 0.9, -uTime * 0.6));
    float d = max(0.0, 1.0 - r * (0.9 + 0.35 * n));
    rgb = (vQ.y > 0.5 ? uSteel[2] : uClear[2]) * d * d * (0.6 + 0.4 * d) * vQ.x;
  }
  // At the stand the glass of the ball with the arrow is kept clear of the light laid on the floor too (the pools, kinds 1 and 3): inside the ball's outline it is drawn at uThrough of its strength at most. A scorch, the trail and a burnt roof are the floor itself and stay.
  float pool = (vP.w > 0.5 && vP.w < 1.5) || (vP.w > 2.5 && vP.w < 3.5) ? 1.0 : 0.0;
  float glass = uStand * pool * (1.0 - smoothstep(uBall * 0.47, uBall * 0.5, length(cross(normalize(vView), vHero))));
  // Round the standing ball the ground stays dark: the fire's pools are low, and the burnt trail fades out toward the ball.
  float low = vP.w > 0.5 && vP.w < 1.5 ? mix(1.0, vQ.y > 0.5 ? ${CALM.poolSteel.toFixed(2)} : ${CALM.pool.toFixed(2)}, uStand) : 1.0;
  float clearOf = vP.w > 1.5 && vP.w < 2.5 ? mix(1.0, smoothstep(uBall * ${CALM.trail[0]!.toFixed(2)}, uBall * ${CALM.trail[1]!.toFixed(2)}, length(vView - vHero)), uStand) : vP.w < 0.5 ? mix(1.0, smoothstep(uBall * ${CALM.scorch[0]!.toFixed(2)}, uBall * ${CALM.scorch[1]!.toFixed(2)}, length(vView - vHero)), uStand) : 1.0;
  gl_FragColor = vec4(rgb, a) * mix(1.0, uThrough * smoothstep(uBall * 0.5, uBall * 0.7, vHero.z - vView.z), glass) * low * clearOf;
}`

interface Floor { mesh: THREE.Mesh; geo: THREE.InstancedBufferGeometry; at: Float32Array; p: Float32Array; q: Float32Array; mat: THREE.ShaderMaterial }
const floors = new WeakMap<THREE.Object3D, Floor>()
// The sunken deck of each roof that burns black, as the roof's own file gives it (px of the model): the deck lies `under` below the building's top, the walls stand `wall` in from the site (the right wall `right`), the felt lies `felt` in from the walls.
const DECKS: Record<string, { under: number; wall: number; right: number; felt: number }> = { 'street.firehouse': FIREHOUSE_DECK }
const MOST_FLOOR = SCORCH.marks + TRAIL.points + BALLS + 1 + CUP.pools + STORM.pools + CHAR.on.length + 3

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
    uniforms: { uTime: { value: 0 }, uClear: { value: FLAME_CLEAR.map(vec) }, uSteel: { value: FLAME_STEEL.map(vec) }, uHero: { value: new THREE.Vector3() }, uBall: { value: BALL }, uStand: { value: 0 }, uThrough: { value: CALM.through } },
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

// The town on fire: the roofs that burn in this zone. One more mesh of the same pieces, drawn in a steel ball's orange so the clear ball stays the brightest thing; built only when the page hands over a shape `pinfx.roof.*`.
const MOST_ROOF = 12 * (TOWN.tongues + TOWN.smoke + TOWN.column + TOWN.embers + 1)
const roofed = new WeakMap<THREE.Object3D, Built>()
function roofs(group: THREE.Object3D, z: Zone, ctx: RealContext): void {
  let b = roofed.get(group)
  const mine = ctx.list.filter((s) => s.id.startsWith('pinfx.roof.') && s.v !== undefined && s.v.length >= 9 && s.v[0]! > 0 && home(s.y) === z.id)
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
          put(at[0] + px * 0.5, at[1] + py * 0.5, at[2] + tall * 0.6 + TOWN.smokeClimb * BALL * a01 * life, (chance(key, 14) - 0.5) * 0.8 * BALL, 0, (1.2 + 1.2 * a01) * BALL, (0.12 + 0.16 * a01) * BALL, a01, chance(key, 13), 0, 1, TOWN.smokeDark * Math.max(level, gust * 0.8))
        }
        // A column of dark smoke over the fire, lit orange from below.
        for (let i = 0; i < TOWN.column; i++) {
          const life = TOWN.columnLife * (0.85 + 0.3 * chance(i, m * 31 + 15))
          const u = time / life + chance(i, m * 31 + 16)
          const a01 = u - Math.floor(u)
          if (a01 * life > since) continue
          const key = i + Math.floor(u) * 131
          const [px, py] = place(key)
          const up = TOWN.columnClimb * BALL * a01 * life
          // The fire on the floor draws the air in: every column leans toward the middle of the table, so those of the buildings at the sides stand over the sky and not over one another.
          const draw = (at[0] < 0 ? 1 : -1) * (TOWN.columnDraw + (chance(key, 17) - 0.5) * 0.12)
          put(at[0] + px * 0.2 + draw * up, at[1] + py * 0.2, at[2] + tall * 0.4 + up, draw * (1.4 + 1.4 * a01) * BALL, 0, (1.4 + 1.4 * a01) * BALL, span(TOWN.columnWide, a01) * BALL, a01, chance(key, 19), 0, 1, TOWN.columnDark * Math.max(level, gust * 0.8), 1)
        }
        continue
      }
      // Embers rise from the fire and drift.
      for (let i = 0; i < TOWN.embers; i++) {
        const life = TOWN.emberLife * (0.6 + 0.8 * chance(i, m * 31 + 21))
        const u = time / life + chance(i, m * 31 + 22)
        const a01 = u - Math.floor(u)
        const age = a01 * life
        if (age > since) continue
        const key = i + Math.floor(u) * 131
        const [px, py] = place(key)
        const drift = (chance(key, 23) - 0.35) * TOWN.emberDrift * BALL
        const sway = Math.sin(age * (2 + 3 * chance(key, 24)) + chance(key, 25) * 6.3) * 0.25 * BALL
        put(at[0] + px + drift * age + sway, at[1] + py, at[2] + tall * 0.3 + span(TOWN.emberRise, chance(key, 26)) * BALL * age, 0, 0, 0, TOWN.emberWide * BALL * (0.5 + 1.3 * chance(key, 27) * chance(key, 28)), a01, chance(key, 29), 2, level * (0.3 + 0.7 * Math.pow(chance(key, 30), 3)), 0)
      }
      for (let i = 0; i < TOWN.tongues; i++) {
        const life = TOWN.life * (0.7 + 0.6 * chance(i, m * 31 + 3))
        const u = time / life + chance(i, m * 31 + 4)
        const a01 = u - Math.floor(u)
        if (a01 * life > since) continue
        const key = i + Math.floor(u) * 131
        const [px, py] = place(key)
        const size = 0.45 + 0.55 * chance(key, 5) * chance(key, 5)
        const long = tall * size * level * (0.5 + 0.5 * Math.sin(Math.PI * Math.min(1, 0.2 + a01)))
        // The gust that puts the town out lays the flames over as they die.
        put(at[0] + px, at[1] + py, at[2] - 2, (chance(key, 6) - 0.5) * long * 0.35 + laid * long, (chance(key, 7) - 0.5) * long * 0.35, long * (1 - 0.6 * laid), TOWN.wide * BALL * (0.6 + 0.5 * size), a01, chance(key, 8), 1, level, 0.25)
      }
      const flick = 0.75 + 0.25 * Math.sin(time * 19 + m * 2.1 + Math.sin(time * 7.7 + m) * 2)
      // The bed of the fire: a soft uneven glow on the roof, which is what the camera sees of it from above.
      put(at[0], at[1] + (round ? 0 : (TOWN.share / 2 - 0.5) * h), at[2] + 0.1 * BALL, 0, 0, 0, TOWN.bed * Math.max(w, h), (1 - CHAR.bed) * ((v[9] ?? 0) > 0 ? Math.min(1, since / CHAR.grow) : 0), m * 0.37, 3, level, TOWN.bedPower * flick, 1)
      ctx.light({ x: s.x, y: s.y, z: s.z0 + 0.6 * BALL, colour: LIGHT_STEEL, power: TOWN.light * level * flick * (1 - (1 - CALM.lamp[4]!) * (ctx.byId.get('pinfx.calm')?.v?.[1] ?? 0)), reach: TOWN.reach * BALL })
    }
  }
  for (const name of ['aAt', 'aAxis', 'aP', 'aQ']) (b.geo.getAttribute(name) as THREE.InstancedBufferAttribute).needsUpdate = true
  b.geo.instanceCount = n
  b.mat.uniforms.uTime!.value = time
  b.mat.uniforms.uLean!.value = TOWN.lean
  const hero = ctx.byId.get('pinfx.fire.0')
  const lit = hero !== undefined && hero.v !== undefined && hero.v[0]! > 0 && home(hero.y) === z.id
  if (lit) b.mat.uniforms.uHero!.value.set(...local(z, hero!.x, hero!.y, hero!.z0))
  b.mat.uniforms.uGuard!.value = lit ? 1 : 0
  b.mat.uniforms.uStand!.value = standOf(z, ctx, b.mat.uniforms.uHero!.value)
  b.mesh.visible = n > 0
}

export function posePinfx(group: THREE.Object3D, z: Zone, ctx: RealContext): void {
  if (z.tier < 0) return
  roofs(group, z, ctx)
  const pools = fire(group, z, ctx)
  air(group, z, ctx)
  for (const b of meshes.get(group) ?? []) if (b.mesh.visible) tailor(b)
  let f = floors.get(group)
  const marks: Shape[] = []
  for (const s of ctx.list) if (s.id.startsWith('pinfx.mark.') && s.v && s.v.length >= 4 && zoneAt(s.y) === z.id) marks.push(s)
  const trail = ctx.byId.get('pinfx.trail')
  // The lamps of the cups that were hit, on this tier.
  const lamps: Shape[] = []
  for (const s of ctx.list) if (s.id.startsWith('pinfx.cup.') && s.v && s.v.length >= 6 && s.v[0]! < CUP.pool && zoneAt(s.y) === z.id) lamps.push(s)
  // The bolts that stand on a cup of this tier: each throws a cold light on the floor round the cup's foot.
  const bolts: Shape[] = []
  for (const s of ctx.list) if (s.id.startsWith('pinfx.bolt.') && s.v && s.v.length >= 6 && zoneAt(s.y) === z.id) bolts.push(s)
  // The roofs that burn black in this zone.
  const chars: Shape[] = []
  for (const s of ctx.list) if (s.id.startsWith('pinfx.roof.') && s.v && s.v.length >= 10 && s.v[0]! > 0 && s.v[9]! > 0 && home(s.y) === z.id) chars.push(s)
  const worked = ctx.list.some((s) => s.id.startsWith('pinfx.works.') && !!s.v && s.v[3]! > 0.5 && s.v[0]! * 60 < WORKS.burst[0]! && zoneAt(s.y) === z.id)
  if (marks.length === 0 && pools.length === 0 && !trail && lamps.length === 0 && bolts.length === 0 && chars.length === 0 && !worked) {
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
  if (trail && trail.v) {
    const v = trail.v
    for (let j = 0; j < v[1]! && n < SCORCH.marks + TRAIL.points; j++) {
      const k = 2 + j * 6
      if (zoneAt(v[k + 2]!) !== z.id) continue
      const age = v[k]!
      const at = local(z, v[k + 1]!, v[k + 2]!, v[k + 3]!)
      const key = Math.round(v[k + 1]! * 7 + v[k + 2]! * 13)
      const left = v[0]! * v[k + 5]!
      const size = span(TRAIL.wide, chance(key, 5)) * BALL * 0.5 * (0.5 + 0.5 * Math.min(1, age / 0.12))
      f.at.set([at[0] + (chance(key, 8) - 0.5) * 0.25 * BALL, at[1] + (chance(key, 9) - 0.5) * 0.25 * BALL, at[2] + SCORCH.lift], n * 3)
      f.p.set([size / 0.7, age, chance(key, 3), 2], n * 4)
      f.q.set([TRAIL.dark * left, v[k + 4]! === 0 ? 0 : 1, Math.max(0, 1 - age / TRAIL.glow) * left, chance(key, 4) * 6.283], n * 4)
      n++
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
    // Under the fire on the wire: a warm pool laid on the table, back along the way the ball came.
    if (pool[6]! > 0) {
      f.at.set([pool[7]!, pool[8]!, SCORCH.lift + 1.2], n * 3)
      f.p.set([size * RIDE.poolWide, 0, 0.53, 3], n * 4)
      f.q.set([RIDE.poolLaid * pool[6]! * Math.min(1.15, pool[3]! / RIDE.pool), RIDE.poolColour[0]!, RIDE.poolColour[1]!, RIDE.poolColour[2]!], n * 4)
      n++
    }
  }
  // The burst of a burning steel ball lights the floor under it for its two film frames: a warm pool laid on the floor.
  for (let j = 0, used = 0; j < ctx.list.length && used < 3; j++) {
    const s = ctx.list[j]!
    if (!s.id.startsWith('pinfx.works.') || !s.v || s.v.length < 4 || s.v[3]! < 0.5 || zoneAt(s.y) !== z.id) continue
    const frames = s.v[0]! * 60
    if (frames < 0 || frames >= WORKS.burst[0]!) continue
    const at = local(z, s.x, s.y, s.z0)
    f.at.set([at[0], at[1], at[2] + SCORCH.lift + 1.4], n * 3)
    f.p.set([WORKS.laid[0]! * BALL, -1, chance(Math.round(s.v[1]!), 147), 3], n * 4)
    f.q.set([WORKS.laid[frames < 1 ? 1 : 2]!, WORKS.laidColour[0]!, WORKS.laidColour[1]!, WORKS.laidColour[2]!], n * 4)
    n++
    used++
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
    const k = (1 - v[0]! * v[0]!) * STORM.poolLevel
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
  f.mat.uniforms.uStand!.value = standOf(z, ctx, f.mat.uniforms.uHero!.value)
  f.mesh.visible = n > 0
}
