// TRIAL for order 674 (in no commit, in no film): what the machine's strike does to the ground and the air where it lands at the end of round two.
// Film only: its owner (index.ts) poses it only on a frame of the real film. Everything is a function of the fight's own frame.
// What it draws: the slab cracks round the body, plates of the floor heave up at the rim, stones are thrown out and come to rest, sparks where metal meets stone,
// and a low roll of dust along the ground that is gone in under a second. Nothing of it rests nearer the middle than the body's own reach (the cap lies there).
import { hitOwn, strikeOwn } from '../../boss/film/act'
import { BARREL } from '../../boss/film/breaks'
import { fightShotIn } from '../../boss/film/shots'
import * as THREE from 'three'
import { hash01 } from '../../core/random'
import { PAGE, SEAMS } from '../layout'
import { HOLES } from './plan'

export const FALL = {
  // The fight's own frame on which the body meets the ground: READ from the boss's own motion, not written here (the lead, 10:46 PM MT Dec 3). 12060 with the
  // boss's trial 16.
  strike: strikeOwn(),
  // Where, in page px (the fight's mark for the machine lying down), and the way it falls (page px, from where it stood to that mark).
  at: [960, 650] as const,
  way: [0.761, 0.649] as const,
  // Page px: nothing of this comes to rest nearer the middle than this.
  // (The boss helper, 4:53 PM MT: the standing feet reach 255 page px from the middle; the lying hull's reach is not measured yet.)
  // (The boss helper, 5:10 PM MT: keep 270 px clear until the lying figure is measured on a picture.)
  body: 270,
  // Page px kept clear of dust round the cap, measured in the picture from the cap's own edge.
  clear: 100,
  // The floor's own tone under this light (the pieces of it are not paler than the ground they come from).
  tone: [0.62, 0.5, 0.36] as const,
  stones: 150,
  // (The sheet critic on sheet 1: no pale plate. None is heaved.)
  plates: 0,
  sparks: 30,
  dust: 180,
  // How bright the dust is against the floor's ochre (2.2 until 8:35 PM MT Dec 3: pale through the low end lens).
  glow: 1.3,
  // Seconds the dust lives.
  // Frames after the strike by which every piece lies still and the dust is gone (the lead, 4:44 PM MT: nothing moves after own 12066).
  // (VARIANT B, ruled in by the lead at 5:30 PM MT: stones and every loose piece lie still by own 12078 = strike + 18; dust alone may thin to own 12090 at the latest.)
  rest: 18,
  // Frames after the strike by which the dust is gone (the same as `rest` until the lead rules otherwise).
  // (The sheet critic on 5a, 7:41 PM MT: off by played 11684 = own 12075.)
  dustRest: 15,
  // The foot dust: so many puffs, and how bright against the floor's ochre (a dusk brown; the ring's `glow` is 1.3).
  foot: 200,
  // (The check of 11:32 PM MT Dec 3: at 1 it stood 132 82 44 on 127 90 58, the ground's own tone, and read as ground. At 0.7: 116 70 36 on 150 102 55, a dusk brown.)
  footTone: 0.7,
  // The dust begins this many frames before the strike: the hull coming down drives the air out from under it.
  before: 0,
  // Page px: the belly's own reach, where the ring of dust comes out from under it, and how far the ring runs.
  belly: 205,
  ring: 280,
  // Thrown ground: bright grit kicked out low from under the belly on the strike frame, gone in six frames.
  kick: 0,
  // THE KICK'S HEIGHT, ONE NUMBER (the lead, 7:11 PM MT): 1 is the height as built; below 1 the lumps fly lower and further out (low and wide), above 1 higher and
  // nearer (tall). The reach goes by 1 / sqrt(high), so the lumps are in the air as long either way.
  high: 1,
  // (The sheet critic, 6:32 PM MT: no dashes; one burst of ochre lumps of unequal size, seen at once.) So many lumps of the ground, thrown up from under the rim on the
  // strike and down again inside `rest`; `lens`: the way from the hull to where the film's side lens stands (radians, the arena's axes), so that they rise to
  // either side of the hull as that lens sees it and none before the cap.
  // (Sheet 5a, 7:35 PM MT: 84 lumps of up to 60 px were blocks in one clump. More of them, a third the size, from both ends and the front.)
  // (The sheet critic on 5a, 7:41 PM MT: a third of that size, three times as many, darker than the ground they leave, nothing of the kick above the top of the
  // leg blocks, down by 11680.)
  clods: 360,
  // (The sheet critic on sheet 5, 8:49 PM MT: lumps along the whole front foot and a low dark ragged bank at the foot line, at least a quarter of the hull's
  // width at one third on played 11672, down by 11680; nothing pale.) The bank is thrown GROUND, so many small dark pieces from under the whole front and both
  // ends, low, each gone where it falls back into the broken floor. It is not dust: the dust may dull no seam (the lead and the critic, 6:32 and 6:42 PM MT).
  // (Sheet 6's first look, 9:56 PM MT Dec 3: 640 pieces of 3 to 10 px rising 3 to 13 px, spread 150 px deep, stood as a sprinkle of crumbs, no bank. Now two in
  // three leave from one narrow line at the foot the lens sees, larger, rising 9 to 38 px, so that they stand as one ragged dark heap along it.)
  bank: 900,
  rightFliers: 44,
  // Page px: the arena's one spray stands here on own 12060 to 12071 (the arena, 7:39 PM MT; the lead, 7:55 PM): nothing of the fall lands or lies in it.
  spray: [850, 1050, 120, 300] as const,
  // The torn cannon's rest (the boss helper, 9:19 PM MT Dec 3: page (1260, 400)). No lump lies on it (sheet 6's draw: the pile before the right block hid it).
  gun: [1190, 1330, 335, 465] as const,
  gunSeen: [745, 865] as const,
  // How dark the lumps are against their first tone (through the low end lens they stood mid brown, as light as the ground: MEASURED 8:30 PM MT Dec 3).
  dark: 0.55,
  lens: 3.28,
  // Page px the dust keeps from a seam's middle line, and from a hole's rim, so that it never lies over the melt (the sheet critic, 6:32 PM MT).
  seam: 0,
  // The torn barrel (the boss helper's trial 2): it lands on this own frame at `land` and skids to `lie` by `still` (page px).
  // The blast's hit on the machine (the fight, 4:21 PM MT: it lands on own 11997 at this page place, so many px up; he stands at `from`).
  hit: { at: hitOwn() /* READ from the boss's own motion (11997 with its trial 16) */, place: [620, 535] as const, up: 169, from: [224.5, 462] as const, chips: 22, /* (The critic on sheet 6: a short burst from the point of the hit, or none. The lead, 10:53 PM MT Dec 3: one more check with a thicker burst, then out. That check, 11:00 PM: 150 of them twice as thick stood as a sprinkle of white dashes left of the leg on played 11610 and as nothing on 11608. None.) */ sparks: 0, smoke: 0, hidden: 2 },
  // (The boss helper's trial 15, 7:15 PM MT Dec 3: the place is READ from its table, not copied; it lands on own 12030.)
  // (The boss helper, 7:32 PM MT: the cannon's table is Thursday's for good; so the two counts are Thursday's again too.)
  barrel: { at: 12029, still: 12052, land: [BARREL.land[0]!, BARREL.land[1]!] as const, lie: [BARREL.rest[0]!, BARREL.rest[1]!] as const, chips: 9, dust: 7 }
} as const

export interface Fall { object: THREE.Group; pose(own: number, shown: boolean, dim: number, seat?: (p: THREE.Vector3) => THREE.Vector3): void; dispose(): void }

// keep: film px (of a picture 960 by 540) round the cap's box in which nothing of the fall is drawn; piece: so many more for a whole piece, judged by its middle;
// fade: the dust thins in over so many px outside it.
// near: the keep-out when the cap stands near in the picture (a lens's blur and glow carry a spark further the nearer it is: 8 px of 1 or 2 levels under the word
// on played 11608 with 34, MEASURED 7:02 PM MT Dec 3; 0 with 76 on sheet 3). It grows with the cap's own width in the picture, from `keep` up to `near`.
// (Sheet 5a: a fade of 24 px cut the dust with a straight edge beside the cap, because the puffs stood 77 px tall. A fade of 70 took the whole bank from under
// the cap, MEASURED 7:50 PM MT Dec 3: no dust between picture x 500 and 830. The puffs are low now and the fade is 24 again.)
// (8:22 PM MT Dec 3: with `near` at 46 one pixel by 1 level stood in the word's box on played 11684 and two in the cap's box on 11608; 76 again, as on sheet 3.)
// below: from the strike on, the keep-out UNDER the cap alone (the sheet critic on sheet 5, 8:49 PM MT Dec 3: the kick stood at the hull's two ends only, nothing along its
// front. Through the low end lens the full keep-out reached 88 px under the cap, past the hull's foot, and cut every lump there. What rises at the foot is dark
// ground and carries no light; the sides and the top keep the full reach, and so does every frame before the strike, when the hit's sparks fly.)
export const CAP = { keep: 46, near: 76, piece: 12, fade: 24, below: 3 } as const
let capLow = false
// HIS BOX IN THE PICTURE (the sheet critic, 8:06 PM MT Dec 3: nothing of the fall within his box through whatever lens is named; the count there is 0).
// The lens is READ from the camera's own row on the strike's frame, not copied. `right`: the right edge of his figure in a picture 960 wide (MEASURED on
// played 11672 through row L: 201); `room`: so many picture px more are kept clear. No piece, lump, stone, streak or puff comes to stand left of that line.
// How many times as wide as it is high a puff of the foot dust is drawn.
// (The record sheet 8, 11:20 PM MT Dec 3: 2.2 wide and all of one height, 200 of them stood as one smooth band. Narrower, and of unequal height in humps.)
const FOOT_WIDE = 1.6
export const HIS = { right: 201, room: 50 } as const
// Where a place of the arena (its own axes) stands in the picture of the lens on the strike's frame: [picture x, picture px to one page px there], or null
// when no lens of the fight is on that frame.
export function seenBy(own: number): ((x: number, y: number) => [number, number]) | null {
  const s = fightShotIn(own, [FALL.at[0] - PAGE.w / 2, PAGE.h / 2 - FALL.at[1], 0])
  if (!s) return null
  const p = s.pose, eye = new THREE.Vector3(p.eye[0], p.eye[1], p.eye[2]), fwd = new THREE.Vector3(p.target[0], p.target[1], p.target[2]).sub(eye).normalize()
  const up0 = (p as { up?: readonly number[] }).up ?? [0, 0, 1], right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(up0[0], up0[1], up0[2])).normalize()
  const focal = 270 / Math.tan((p.fov * Math.PI) / 360), v = new THREE.Vector3()
  return (x, y) => { const d = Math.max(1, v.set(x, y, 0).sub(eye).dot(fwd)); return [480 + (focal * v.dot(right)) / d, focal / d] }
}
const DUST_VERTEX = /* glsl */ `
uniform float uOwn;
uniform float uDim;
uniform float uGlow;
uniform vec2 uWide;
uniform vec3 uTint;
varying vec4 vClip;
attribute vec4 aAt;
attribute vec3 aLife;
attribute vec2 aWay;
attribute float aEnd;
varying vec2 vUv;
varying vec4 vCol;
varying vec2 vSeed;
void main() {
  float age = uOwn - aLife.x;
  vec3 c = aAt.xyz;
  float size = aAt.w;
  float a = 0.0;
  if ( age >= 0.0 ) {
    float k = 1.0 - exp( -7.0 * age / max( 4.0, aEnd - aLife.x ) );
    c.xy += aWay * aLife.z * k;
    size *= 0.42 + 0.95 * k;
    // Low: its middle stands little more than half its own height off the ground, so only its thin skirt meets the floor.
    c.z += 1.0 + 0.62 * size;
    // Gone on the own frame aEnd: thinned out over the five frames before it.
    a = 0.85 * smoothstep( -1.0, 1.0, age ) * ( 1.0 - smoothstep( aEnd - min( 5.0, 0.6 * ( aEnd - aLife.x ) ), aEnd, uOwn ) );
  }
  vUv = position.xy;
  // Dust of the floor in the dusk: a warm middle tone, never pale.
  // Lit from below by the melt and the fires it hangs over: as bright as the lit floor beside it, in the floor's own ochre (never pale).
  vCol = vec4( uTint * max( uDim, 0.25 ) * uGlow, a );
  vSeed = vec2( aLife.y, age / 60.0 );
  vec4 mv = modelViewMatrix * vec4( c, 1.0 );
  // Wide along the ground: four times as wide as it is high.
  mv.xy += position.xy * uWide * size * mv.w;
  gl_Position = projectionMatrix * mv;
  vClip = gl_Position;
}
`
const DUST_FRAGMENT = /* glsl */ `
varying vec2 vUv;
varying vec4 vCol;
varying vec2 vSeed;
varying vec4 vClip;
uniform vec4 wreckCap;
uniform vec2 uRoom;
uniform float uMax;
float hh( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
float nn( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( hh( i ), hh( i + vec2( 1.0, 0.0 ) ), f.x ), mix( hh( i + vec2( 0.0, 1.0 ) ), hh( i + vec2( 1.0, 1.0 ) ), f.x ), f.y ); }
void main() {
  if ( vCol.a <= 0.003 ) discard;
  vec2 p = vUv * vec2( 5.2, 1.9 ) + vSeed.x * 37.0 + vec2( 0.0, -vSeed.y * 1.4 );
  float n = 0.6 * nn( p ) + 0.4 * nn( p * 2.3 + 5.1 );
  // A ragged top and ragged ends: the billows eat far into the round.
  // (8:35 PM MT Dec 3: a soft round read as a blurred pale band through the low lens. A harder, more broken edge.)
  float d = length( vUv ) + 0.9 * ( n - 0.5 ) + 0.3 * max( vUv.y, 0.0 );
  float soft = smoothstep( 0.92, 0.5, d );
  // Lumps of it: darker underneath and in its hollows, lighter where it billows up.
  vec3 col = vCol.rgb * ( 0.6 + 0.55 * n + 0.25 * vUv.y );
  float al = vCol.a * soft;
  // Nothing of the dust over the cap or its word, through any lens: none inside the kept reach, thinning in toward it.
  if ( wreckCap.z > wreckCap.x ) {
    vec2 nd = vClip.xy / vClip.w, o = max( wreckCap.xy - nd, nd - wreckCap.zw ) * vec2( 480.0, 270.0 );
    // (uRoom: picture px this dust keeps beyond the cap's kept reach, across and up-and-down; 0 for the ring.)
    o -= uRoom;
    float off = max( o.x, o.y );
    if ( off < 0.0 ) discard;
    al *= smoothstep( 0.0, ${CAP.fade.toFixed(1)}, off );
  }
  // No faint skirt: what is under two parts in a hundred is not drawn at all (nothing of it strays over the cap's word).
  if ( al < 0.02 ) discard;
  gl_FragColor = uMax > 0.5 ? vec4( col * al, al ) : vec4( col, al );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`
// The cap's box IN THE PICTURE, as the lens of this very draw sees it (the cap rides on the hull, so the page cannot say where it is): the corners of the
// boss's 'boss-button' through the camera, widened by CAP.keep film px of a picture 960 by 540. x, y: its lower left, z, w: its upper right, in the lens's own
// measure from -1 to 1. Empty (z < x) when there is no cap or it is behind the lens. No piece of the fall and no dust is drawn inside it.
const CAPBOX = { value: new THREE.Vector4(1, 1, -1, -1) }
const CAP_CUT = /* glsl */ `
  { vec4 wreckC = projectionMatrix * modelViewMatrix * instanceMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );
    if ( wreckCap.z > wreckCap.x && wreckC.w > 0.0 ) {
      vec2 wreckN = wreckC.xy / wreckC.w, wreckM = vec2( ${CAP.piece.toFixed(1)} / 480.0, ${CAP.piece.toFixed(1)} / 270.0 );
      if ( all( greaterThan( wreckN, wreckCap.xy - wreckM ) ) && all( lessThan( wreckN, wreckCap.zw + wreckM ) ) ) gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 );
    } }
`
// A material of the room's own kind, with the cut: a whole piece whose middle stands inside the cap's box in the picture (and CAP.piece px round it) is not drawn.
export function clearOfCap<T extends THREE.Material>(material: T): T {
  const before = material.onBeforeCompile
  const key = material.customProgramCacheKey
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer)
    shader.uniforms.wreckCap = CAPBOX
    shader.vertexShader = 'uniform vec4 wreckCap;\n' + shader.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>\n#ifdef USE_INSTANCING\n${CAP_CUT}\n#endif`)
  }
  material.customProgramCacheKey = () => `${key.call(material)}-wreck-cap`
  return material
}
const capCorner = new THREE.Vector3(), capBox = new THREE.Box3()
let capFound: THREE.Object3D | null | undefined
// Called before each of the fall's meshes is drawn: the box for this lens.
function capNow(_r: unknown, scene: THREE.Scene, camera: THREE.Camera): void {
  const u = CAPBOX.value
  if (capFound === undefined || (capFound && !capFound.parent)) capFound = scene.getObjectByName('boss-button') ?? null
  if (!capFound || (globalThis as any).__sw?.capOff /* DBG, trial only */) { u.set(1, 1, -1, -1); return }
  capBox.setFromObject(capFound)
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  for (let i = 0; i < 8; i++) {
    capCorner.set(i & 1 ? capBox.max.x : capBox.min.x, i & 2 ? capBox.max.y : capBox.min.y, i & 4 ? capBox.max.z : capBox.min.z).applyMatrix4(camera.matrixWorldInverse)
    if (capCorner.z > -1) { u.set(1, 1, -1, -1); return }
    capCorner.applyMatrix4(camera.projectionMatrix)
    x0 = Math.min(x0, capCorner.x); x1 = Math.max(x1, capCorner.x); y0 = Math.min(y0, capCorner.y); y1 = Math.max(y1, capCorner.y)
  }
  const keep = Math.min(CAP.near, Math.max(CAP.keep, 0.75 * (x1 - x0) * 480 - 12))
  u.set(x0 - keep / 480, y0 - (capLow ? Math.min(keep, CAP.below) : keep) / 270, x1 + keep / 480, y1 + keep / 270)
}
// The three torn plates: their own light, so that one face is lit and the others are not whatever the room does (the sheet critic, 5:53 PM MT).
const PLATE_VERTEX = /* glsl */ `
uniform vec4 wreckCap;
attribute float aFace;
varying vec3 vN;
varying vec3 vP;
void main() {
  vN = normalize( mat3( modelMatrix ) * mat3( instanceMatrix ) * normal );
  vP = vec3( position.xy, aFace );
  gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4( position, 1.0 );
${CAP_CUT}
}
`
const PLATE_FRAGMENT = /* glsl */ `
uniform float uDim;
uniform vec3 uTone;
varying vec3 vN;
varying vec3 vP;
void main() {
  vec3 n = normalize( vN );
  // The dusk's key on the face that looks at it, the lava's orange on what looks down, next to nothing on the rest.
  vec3 sun = normalize( vec3( -0.65, 0.6, 0.55 ) );
  float key = max( 0.0, dot( n, sun ) ), top = max( 0.0, n.z ), under = max( 0.0, -n.z );
  // Its outer face is the machine's dark steel with its orange stripe; its inner face and its torn edge are bare metal, pale.
  // (The sheet critic, 6:32 PM MT: the hull's light steel with a bright torn edge.) The edge is where the sheet was torn: bare, bright.
  vec3 tone = abs( vP.z ) < 0.5 ? uTone * 1.5 : ( vP.z > 0.0 ? uTone : uTone * 0.8 );
  // A flash off the sheet as it turns through the light.
  float flash = pow( max( 0.0, dot( n, normalize( sun + vec3( 0.0, 0.0, 1.0 ) ) ) ), 18.0 );
  vec3 col = tone * ( 0.12 + 0.95 * key + 0.25 * top ) + vec3( 0.75, 0.3, 0.06 ) * 0.5 * under + vec3( 1.0, 0.95, 0.85 ) * 0.2 * flash;
  gl_FragColor = vec4( col * max( uDim, 0.3 ), 1.0 );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`
const SPARK_VERTEX = /* glsl */ `
uniform vec4 wreckCap;
varying float vT;
void main() {
  vT = position.x + 0.5; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4( position, 1.0 );
${CAP_CUT}
}
`
const SPARK_FRAGMENT = /* glsl */ `
varying float vT;
void main() {
  // White hot where it leaves the metal, orange at the tip that leads.
  gl_FragColor = vec4( mix( vec3( 2.4, 2.0, 1.3 ), vec3( 1.7, 0.4, 0.04 ), smoothstep( 0.0, 0.5, vT ) ), 1.0 );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`
const CRACK_VERTEX = /* glsl */ `
attribute float aR;
varying float vR;
void main() { vR = aR; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }
`
const CRACK_FRAGMENT = /* glsl */ `
uniform float uReach;
uniform float uDim;
varying float vR;
void main() { if ( vR > uReach ) discard; gl_FragColor = vec4( vec3( 0.07, 0.058, 0.052 ) * max( uDim, 0.35 ), 1.0 ); }
`

export function makeFall(seed: number, stone: THREE.BufferGeometry, lit: THREE.Material): Fall {
  const h = (i: number, n: number): number => hash01(seed + 674, i, n)
  const group = new THREE.Group()
  group.name = 'wreck-fall'
  group.position.set(FALL.at[0] - PAGE.w / 2, PAGE.h / 2 - FALL.at[1], 0)
  // The way of the fall in the arena's own axes (y up the page).
  const wayA = Math.atan2(-FALL.way[1], FALL.way[0])
  const made: { dispose(): void }[] = []
  const col = new THREE.Color()
  const order = <M extends THREE.Object3D>(m: M, n: number): M => { m.renderOrder = n; m.userData.order = n; m.frustumCulled = false; return m }
  // Whether a thing of this group, at (x, y) in the group's own axes and so many page px across, would stand in his column of the picture (see HIS).
  const seen = seenBy(FALL.strike)
  // Whether a thing of this group at (x, y), so many page px across, would lie in the arena's spray box (FALL.spray), 12 px of room round it.
  const inSpray = (x: number, y: number, across: number): boolean => { const px = FALL.at[0] + x, py = FALL.at[1] - y, m = 12 + 0.5 * across; return (px > FALL.spray[0] - m && px < FALL.spray[1] + m && py > FALL.spray[2] - m && py < FALL.spray[3] + m) || (px > FALL.gun[0] - m && px < FALL.gun[1] + m && py > FALL.gun[2] - m && py < FALL.gun[3] + m) }
  // (The sheet critic on sheet 6: a pile of lumps covered the torn cannon's two wheels before the right block on played 11680. No lump comes to rest in its
  // columns of the picture through the end lens.)
  const onGun = (x: number, y: number, across: number): boolean => { if (!seen) return false; const [px, k] = seen(x + group.position.x, y + group.position.y); return px + 0.5 * across * k > FALL.gunSeen[0] && px - 0.5 * across * k < FALL.gunSeen[1] }
  const inHis = (x: number, y: number, across: number): boolean => { if (!seen) return false; const [px, k] = seen(x + group.position.x, y + group.position.y); return px - 0.5 * across * k < HIS.right + HIS.room }

  // --- The cracks: a ragged ring round the body and rays out of it, opening outward from the strike.
  const crackAt: number[] = [], crackR: number[] = [], crackIx: number[] = []
  const line = (pts: readonly { x: number; y: number; w: number }[]): void => {
    const base = crackAt.length / 3
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 1)]!, b = pts[Math.min(pts.length - 1, i + 1)]!
      const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1
      const nx = (-dy / len) * p.w * 0.5, ny = (dx / len) * p.w * 0.5
      crackAt.push(p.x + nx, p.y + ny, 0.55, p.x - nx, p.y - ny, 0.55)
      const r = Math.hypot(p.x, p.y)
      crackR.push(r, r)
      if (i > 0) { const k = base + i * 2; crackIx.push(k - 2, k - 1, k, k, k - 1, k + 1) }
    })
  }
  { const ring: { x: number; y: number; w: number }[] = []
    const steps = 46
    for (let i = 0; i <= steps; i++) { const j = i % steps, a = (j / steps) * Math.PI * 2, r = FALL.body * (0.96 + 0.13 * h(j, 11)) + 5 * Math.sin(a * 3 + 1.3); ring.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, w: 8 + 12 * h(j, 12) }) }
    line(ring) }
  const rays = 10
  for (let k = 0; k < rays; k++) {
    let a = (k / rays) * Math.PI * 2 + 0.5 * (h(k, 21) - 0.5)
    const long = 40 + 100 * h(k, 22), pts: { x: number; y: number; w: number }[] = []
    let r = FALL.body * 0.98, x = Math.cos(a) * r, y = Math.sin(a) * r
    const segs = 7
    for (let s = 0; s <= segs; s++) {
      pts.push({ x, y, w: 20 * (1 - s / segs) * (1 - s / segs) + 2.5 })
      a += 0.55 * (h(k * 31 + s, 23) - 0.5)
      r = long / segs
      x += Math.cos(a) * r; y += Math.sin(a) * r
    }
    line(pts)
  }
  const crackGeo = new THREE.BufferGeometry()
  crackGeo.setAttribute('position', new THREE.Float32BufferAttribute(crackAt, 3))
  crackGeo.setAttribute('aR', new THREE.Float32BufferAttribute(crackR, 1))
  crackGeo.setIndex(crackIx)
  const crackStuff = new THREE.ShaderMaterial({ uniforms: { uReach: { value: 0 }, uDim: { value: 1 } }, vertexShader: CRACK_VERTEX, fragmentShader: CRACK_FRAGMENT, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
  made.push(crackGeo, crackStuff)
  { const c = order(new THREE.Mesh(crackGeo, crackStuff), 45.7); c.userData.zzCrack = true; group.add(c) }

  // --- The plates of the floor the strike heaves up at the rim: each tips up on its outer edge, its inner edge driven down, a dark gap under it.
  interface Plate { a: number; r: number; long: number; wide: number; thick: number; tilt: number; turn: number; late: number }
  const plates: Plate[] = []
  for (let i = 0; i < FALL.plates; i++) plates.push({ a: (i / FALL.plates) * Math.PI * 2 + 0.4 * (h(i, 31) - 0.5), r: FALL.body * (1.04 + 0.16 * h(i, 32)), long: 44 + 46 * h(i, 33), wide: 30 + 34 * h(i, 34), thick: 6 + 4 * h(i, 35), tilt: 0.22 + 0.4 * h(i, 36), turn: 0.5 * (h(i, 37) - 0.5), late: Math.floor(2 * h(i, 38)) })
  const boxGeo = new THREE.BoxGeometry(1, 1, 1)
  made.push(boxGeo)
  const plateMesh = new THREE.InstancedMesh(boxGeo, lit, plates.length)
  plates.forEach((p, i) => { const k = 0.8 + 0.2 * h(i, 39); plateMesh.setColorAt(i, col.setRGB(FALL.tone[0] * k, FALL.tone[1] * k, FALL.tone[2] * k)) })
  plateMesh.castShadow = false /* nothing of the fall throws a shadow: a shadow is a way onto the cap that no keep-out stops (30 px darker by 1 to 4 levels under the word on played 11608, MEASURED 7:06 PM MT Dec 3) */; plateMesh.receiveShadow = true; plateMesh.frustumCulled = false
  group.add(plateMesh)
  // The dark under each plate.
  const underAt: number[] = [], underR: number[] = [], underIx: number[] = []
  plates.forEach((p) => {
    const c = Math.cos(p.a + p.turn), s = Math.sin(p.a + p.turn), mx = Math.cos(p.a) * p.r, my = Math.sin(p.a) * p.r, base = underAt.length / 3
    const hl = p.long * 0.56, hw = p.wide * 0.56
    for (const [u, v] of [[-hl, -hw], [hl, -hw], [-hl, hw], [hl, hw]] as const) { underAt.push(mx + c * u - s * v, my + s * u + c * v, 0.4); underR.push(p.r - p.long * 0.5) }
    underIx.push(base, base + 1, base + 2, base + 2, base + 1, base + 3)
  })
  const underGeo = new THREE.BufferGeometry()
  underGeo.setAttribute('position', new THREE.Float32BufferAttribute(underAt, 3))
  underGeo.setAttribute('aR', new THREE.Float32BufferAttribute(underR, 1))
  underGeo.setIndex(underIx)
  made.push(underGeo)
  { const c = order(new THREE.Mesh(underGeo, crackStuff), 45.7); c.userData.zzCrack = true; group.add(c) }

  // --- The stones thrown out from under the body: most of them the way it falls, each lands, hops once and lies.
  interface Stone { a: number; /* peak: page px, the height of a free arc that lasts `air` seconds */ r0: number; reach: number; air: number; peak: number; size: number; flat: number; spin: number; turn: number; late: number; pale: number }
  const stones: Stone[] = []
  for (let i = 0; i < FALL.stones; i++) {
    const big = h(i, 41)
    const reach = 24 + 110 * h(i, 42) * h(i, 43)
    stones.push({ a: wayA + (h(i, 44) - 0.5) * Math.PI * 1.7, r0: FALL.body * (0.95 + 0.25 * h(i, 45)), reach, air: ((FALL.rest - 1) * (0.55 + 0.45 * h(i, 46))) / 60, peak: 0, size: 8 + 8 * (1 - reach / 134) + 20 * big * big * /* (36 until 10:03 PM MT Dec 3: lumps of 30 to 40 px before the right block stood as flat faceted cards.) */ (1 - 0.7 * (reach - 24) / 110), flat: 0.45 + 0.4 * h(i, 49), spin: (h(i, 50) - 0.5) * 22, turn: h(i, 51) * 6.28, late: Math.floor(2 * h(i, 52)), pale: h(i, 53) })
  }
  // (The sheet critic, 5:23 PM MT: stones thrown up that fall back. The lead, 5:30 PM: all of them lie by strike + 18, so the arc is a quick one.)
  stones.forEach((st, i) => { st.peak = (26 + 96 * h(i, 47) * h(i, 48)) * Math.pow((st.air * 60) / (FALL.rest - 1), 2); if (inHis(Math.cos(st.a) * (st.r0 + st.reach), Math.sin(st.a) * (st.r0 + st.reach), st.size) || inSpray(Math.cos(st.a) * (st.r0 + st.reach), Math.sin(st.a) * (st.r0 + st.reach), st.size) || onGun(Math.cos(st.a) * (st.r0 + st.reach), Math.sin(st.a) * (st.r0 + st.reach), st.size)) st.size = 0 })
  // --- The kick of thrown ground: lumps of the floor, ochre, of unequal size, up from under the rim on the strike and down again; they lie where they land.
  interface Clod { a: number; r0: number; reach: number; air: number; peak: number; size: number; flat: number; spin: number; turn: number }
  const clods: Clod[] = []
  for (let i = 0; i < FALL.clods; i++) {
    // Three in five leave from the end that stands further from the side lens (they are smaller in the picture there and stand against fire and smoke).
    // One in six leaves from the front, toward the lens, low (the cap stands behind it in the picture and nothing of mine may cross it).
    // (The sheet critic, 7:04 PM MT: from under both ends and the front; rising on 11670, highest on 11672, down by 11680: the arc lasts 9 to 11.5 frames.)
    // Through the still end lens the hull lies across the picture: two in five leave from under each end, one in five from under the front, low.
    // (Sheet 5: nothing along the front. Two in five leave from under the front now, spread over the hull's whole width as the lens sees it.)
    const front = i % 5 >= 3, side = i % 2 === 0 ? -1 : 1, big = h(i, 171)
    const r0 = front ? 280 + 40 * h(i, 173) : FALL.body * (0.8 + 0.3 * h(i, 173))
    // Each lies where it lands, and never nearer the middle than the body's own reach.
    const reach = Math.max(FALL.body + 6 - r0, front ? 20 + 70 * h(i, 174) : 30 + 190 * h(i, 174))
    // (The arena, 7:39 PM MT Dec 3: its one spray stands north of the hull, page x 850 to 1050, y 120 to 300, own 12060 to 12071; no lump of mine in that box.
    // The north end's lumps leave to either side of it: two in three to the west of it, toward the end lens, one in three to the east.)
    const north = FALL.lens - 1.57 + (i % 6 < 4 ? 0.3 + 0.45 * h(i, 172) : -0.5 - 0.45 * h(i, 172))
    const east = FALL.lens - 1.57 - 0.5 - 0.45 * h(i, 172)
    let ca = front ? FALL.lens + Math.asin(2 * h(i, 172) - 1) * 0.93 : side < 0 ? north : FALL.lens + 1.57 + (h(i, 172) - 0.5) * 1.1
    // (The sheet critic, 8:06 PM MT: none in his box in the picture. A lump that would land in his column leaves to the east instead.)
    const cSize = front ? 6 + 16 * big * big : 8 + 26 * big * big
    if (inHis(Math.cos(ca) * (r0 + reach), Math.sin(ca) * (r0 + reach), 40 + 2 * cSize) || inHis(Math.cos(ca) * r0, Math.sin(ca) * r0, 40 + 2 * cSize)) ca = east
    const out = inHis(Math.cos(ca) * (r0 + reach), Math.sin(ca) * (r0 + reach), 40 + 2 * cSize) || inHis(Math.cos(ca) * r0, Math.sin(ca) * r0, 40 + 2 * cSize) || inSpray(Math.cos(ca) * (r0 + reach), Math.sin(ca) * (r0 + reach), 30) || onGun(Math.cos(ca) * (r0 + reach), Math.sin(ca) * (r0 + reach), 30)
    clods.push({ a: ca, r0, reach, air: (9 + 2.5 * h(i, 175)) / 60, peak: front ? 16 + 30 * h(i, 176) : 26 + 88 * h(i, 176) * (0.4 + 0.6 * h(i, 177)),
      size: out ? 0 : cSize, flat: 0.35 + 0.5 * h(i, 178), spin: (h(i, 179) - 0.5) * 26, turn: h(i, 180) * 6.28 })
  }
  // A broken lump: twenty flat faces on corners pushed in and out, so each face takes the light whole (lit on the side toward the melt, dark on the other) and
  // the outline is sharp. (The sheet critic, 7:04 PM MT: not smooth brown blobs.)
  /* (The sheet critic on sheet 6, 10:30 PM MT Dec 3: the lumps angular, not round. Eight faces on six corners pushed in and out unequally, in place of twenty.) */ const rock = new THREE.OctahedronGeometry(1, 0)
  { const at = rock.getAttribute('position') as THREE.BufferAttribute
    for (let n = 0; n < at.count; n++) { const x = at.getX(n), y = at.getY(n), z = at.getZ(n), k = 0.6 * (0.35 + 1.05 * h(Math.round(x * 97 + y * 389 + z * 1553), 191)); at.setXYZ(n, x * k, y * k, z * k) }
    rock.computeVertexNormals() }
  made.push(rock)
  const clodMesh = new THREE.InstancedMesh(rock, lit, clods.length)
  // Darker at the core of the burst, lighter at its rim (the sheet critic, 7:04 PM MT): the lumps that fly least far are the darkest.
  clods.forEach((c, i) => { const k = (0.48 + 0.24 * Math.min(1, c.reach / 180)) * (0.85 + 0.3 * h(i, 181)); const d = FALL.dark * 0.4 /* (the critic on sheet 6: near black) */; clodMesh.setColorAt(i, col.setRGB(0.8 * k * d, 0.56 * k * d, 0.28 * k * d)) })
  clodMesh.castShadow = false; clodMesh.receiveShadow = true; clodMesh.frustumCulled = false
  group.add(clodMesh)
  // (The sheet critic on sheet 5: pale grey chips with white lit edges, like cut card. They are broken lumps of the same dark ground as the kick now.)
  const stoneMesh = new THREE.InstancedMesh(rock, lit, stones.length)
  stones.forEach((s, i) => { const k = (0.42 + 0.3 * s.pale) * FALL.dark * 0.7; stoneMesh.setColorAt(i, col.setRGB(0.8 * k, 0.56 * k, 0.28 * k)) })
  // --- The bank: small dark pieces of the ground thrown up low from under the whole front foot and both ends, as the lens sees the hull.
  interface Crumb { step: boolean; x: number; y: number; wx: number; wy: number; reach: number; air: number; peak: number; size: number; flat: number; spin: number; turn: number; late: number }
  const crumbs: Crumb[] = []
  { const lx = Math.cos(FALL.lens), ly = Math.sin(FALL.lens)
    for (let i = 0; i < FALL.bank + FALL.rightFliers; i++) {
      // (The lead, 10:53 PM MT Dec 3: lumps in the air at the right end as well, none at rest in the cannon's columns.) The last `rightFliers` pieces leave from the
      // foot line right of the cannon as the end lens sees it; each is gone where it comes down, like every piece of the bank.
      const rightEnd = i >= FALL.bank
      // Across the hull's width, evenly; a place on the body's own round toward the lens (at the two ends: on the round itself).
      // (MEASURED by probe on the arena's landing v5 through the end lens: the slab the hull lies on ends about 320 page px before its middle toward the lens, and
      // the slabs before it stand 35 to 75 px higher, so the hull's own foot is hidden behind their edge for the middle half of its width. Every second piece
      // therefore leaves from that edge and the ground before it, which IS the foot line the lens sees; the others from the hull's own round, seen at its ends.)
      const step = rightEnd || i % 3 !== 0
      const across = rightEnd ? 150 + 110 * h(i, 201) : (2 * ((i + h(i, 201)) / FALL.bank) - 1) * FALL.body * 1.12, R = FALL.body * (0.94 + 0.16 * h(i, 202)), deep = rightEnd ? 300 + 130 * h(i, 202) : step ? 385 + 45 * h(i, 202) * h(i, 214) : Math.sqrt(Math.max(0, R * R - across * across))
      const x = lx * deep - ly * across, y = ly * deep + lx * across, r = Math.hypot(x, y) || 1
      // Up more than out; unequal: most low, one in five twice as high.
      const reach = step ? 6 + 22 * h(i, 203) : 14 + 50 * h(i, 203), tall = step ? 1.3 : i % 5 === 0 ? 2 : 1, size = step ? 5 + 15 * h(i, 204) * h(i, 205) : 3 + 7 * h(i, 204) * h(i, 205)
      // (The sheet critic on sheet 6: a brown fringe at the foot, nothing seen in the air. One in four of the foot line's pieces is a FLIER: larger, off on the
      // strike's own frame, highest three to four frames on (played 11672), 35 to 70 px up, down by played 11680.)
      const flier = rightEnd || (step && i % 4 === 1)
      // (The look draw of 10:38 PM MT: 46 px by 8 levels in his box on played 11676. The flier's own longer way and larger size are what the keep-outs are asked about, with room for its turning.)
      const fReach = flier ? 20 + 45 * h(i, 203) : reach, fSize = flier ? 11 + 17 * h(i, 204) : size, room = flier ? 2 * fSize + 90 : fSize + 60
      const gone = (rightEnd && onGun(x, y, fSize)) || onGun(x + (x / r) * fReach, y + (y / r) * fReach, fSize) || inHis(x + (x / r) * fReach, y + (y / r) * fReach, room) || inHis(x, y, room) || inSpray(x + (x / r) * fReach, y + (y / r) * fReach, fSize)
      crumbs.push({ step, x, y, wx: x / r, wy: y / r, reach: fReach, air: (flier ? 9.5 + 1.5 * h(i, 206) : 8 + 3.5 * h(i, 206)) / 60, peak: rightEnd ? /* (the check of 11:00 PM MT: 45 to 105 stood up to picture row 296, above the leg blocks' tops; 70 pieces were one heap) */ 28 + 34 * h(i, 207) : flier ? 35 + 35 * h(i, 207) : tall * (7 + 22 * h(i, 207) * (0.4 + 0.6 * h(i, 208))), size: gone ? 0 : fSize, flat: 0.4 + 0.5 * h(i, 209), spin: (h(i, 210) - 0.5) * 30, turn: h(i, 211) * 6.28, late: flier ? 0 : Math.floor(2 * h(i, 212)) })
    } }
  const crumbMesh = new THREE.InstancedMesh(rock, lit, Math.max(1, crumbs.length))
  crumbs.forEach((c, i) => { const k = (0.36 + 0.3 * h(i, 213)) * FALL.dark * 0.4 /* (10:03 PM MT Dec 3: the bank stood as lit brown, as light as the ground behind it. Darker. 0.6 on sheet 6: still brown; 0.4.) */; crumbMesh.setColorAt(i, col.setRGB(0.8 * k, 0.56 * k, 0.28 * k)) })
  crumbMesh.castShadow = false; crumbMesh.receiveShadow = true; crumbMesh.frustumCulled = false
  group.add(crumbMesh)
  stoneMesh.castShadow = false; stoneMesh.receiveShadow = true; stoneMesh.frustumCulled = false
  group.add(stoneMesh)

  // --- Sparks where metal meets stone: short hot streaks, gone in a quarter of a second.
  interface Spark { a: number; r0: number; out: number; up: number; life: number; late: number }
  const sparks: Spark[] = []
  for (let i = 0; i < FALL.sparks; i++) sparks.push({ a: wayA + (h(i, 61) - 0.5) * Math.PI * 1.5, r0: FALL.body * (0.55 + 0.4 * h(i, 62)), out: 260 + 420 * h(i, 63), up: 120 + 330 * h(i, 64), life: 3 + Math.floor(3 * h(i, 65)), late: Math.floor(2 * h(i, 66)) })
  const sparkStuff = new THREE.ShaderMaterial({ uniforms: { wreckCap: CAPBOX }, vertexShader: SPARK_VERTEX, fragmentShader: SPARK_FRAGMENT })
  const gritStuff = clearOfCap(new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 0.8, 0.14) }))
  made.push(sparkStuff, gritStuff)
  const sparkMesh = new THREE.InstancedMesh(boxGeo, sparkStuff, sparks.length)
  sparkMesh.frustumCulled = false
  group.add(order(sparkMesh, 46.1))

  // --- The dust: kicked out low along the ground from under the rim, rolling, gone in under a second.
  const dustGeo = new THREE.InstancedBufferGeometry()
  dustGeo.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3))
  dustGeo.setIndex([0, 1, 2, 0, 2, 3])
  const B = FALL.barrel
  const bLand = { x: B.land[0] - FALL.at[0], y: FALL.at[1] - B.land[1] }, bLie = { x: B.lie[0] - FALL.at[0], y: FALL.at[1] - B.lie[1] }
  const bLong = Math.hypot(bLie.x - bLand.x, bLie.y - bLand.y), bWay = { x: (bLie.x - bLand.x) / bLong, y: (bLie.y - bLand.y) / bLong }
  const H = FALL.hit
  const hAt = { x: H.place[0] - FALL.at[0], y: FALL.at[1] - H.place[1] }
  // Back along the blast (toward where he stands), in the arena's axes: what the hit throws goes back and to the sides, never on through the machine.
  const hBack = Math.atan2(-(H.from[1] - H.place[1]), H.from[0] - H.place[0])
  { const all = FALL.dust + B.dust + H.smoke
    const at = new Float32Array(all * 4), life = new Float32Array(all * 3), way = new Float32Array(all * 2), end = new Float32Array(all)
    // Whether a place of the ground (this group's own axes) is clear of the melt: off every seam's middle line and outside every hole's rim.
    const dry = (x: number, y: number): boolean => {
      const px = FALL.at[0] + x, py = FALL.at[1] - y, ax = px - PAGE.w / 2, ay = PAGE.h / 2 - py
      for (const q of SEAMS) for (const p of q.points) if (Math.hypot(p.x - px, p.y - py) < FALL.seam) return false
      for (const o of HOLES) if (Math.hypot(ax - o.x, ay - o.y) < o.r * 1.4 + FALL.seam * 0.5) return false
      return true
    }
    // The way from the hull's middle to where he stands (the arena's axes).
    const hisA = Math.atan2(FALL.at[1] - H.from[1], H.from[0] - FALL.at[0])
    for (let i = 0; i < FALL.dust; i++) {
      // A ring: evenly round the belly, every puff born on the strike frame or the one after, running outward low along the ground.
      // (The sheet critic on 5a: never over the hull's faces. Every puff is born at the body's own reach or beyond; those toward the end lens further out and smaller,
      // so that their tops stay under the hull's foot in the picture.)
      // (Through the low end lens, row L, the ground toward the lens rises 8 picture px in 100 page px: any puff before the hull stands over its faces, and the
      // bank before it was one blurred pale band, MEASURED on played 11676, 8:30 PM MT Dec 3. So the dust leaves from under the hull's two ENDS as that lens
      // sees it and nowhere else, every other puff of those, each low.)
      const a = ((i + 0.8 * h(i, 71)) / FALL.dust) * Math.PI * 2, near = Math.cos(a - FALL.lens) > 0.45, atEnd = Math.abs(Math.cos(a - FALL.lens)) <= 0.5 && i % 2 === 0, r = FALL.body * (0.96 + 0.14 * h(i, 72))
      // His side of the ring (he stands at `hit.from`): how far round from the way to the lens this puff lies toward him, 0 on the other side.
      const turn = Math.atan2(Math.sin(a - FALL.lens), Math.cos(a - FALL.lens)), his = Math.max(0, turn * Math.sign(Math.sin(hisA - FALL.lens)))
      // (The lead, 5:55 PM MT: a RING that runs outward along the ground, low, fast at first, not one lumpy cloud.) Three puffs in four are the front,
      // all reaching nearly the same distance; the fourth trails behind it, smaller.
      const front = i % 4 !== 3
      // It runs until it would meet the melt and stops short of it; a puff born on the melt is not drawn at all.
      // Toward the end lens it runs less than half as far: the bank stays at the hull's foot and does not come to stand beside him in the picture.
      // On his side it runs half as far again, so that the bank's end does not come to stand beside him in the picture.
      const far = (near ? 0.4 : his > 0 ? 0.5 : 1) * FALL.ring * (front ? 0.9 + 0.1 * h(i, 76) : 0.45 + 0.3 * h(i, 76))
      let run = -1
      // (Round this hull the melt lies on every side within a few px, so a stop at the melt leaves no ring at all: 10 puffs of 260, MEASURED. With `seam` at 0 the
      // ring runs whole and the melt burns through it instead: the dust is laid by the lighter-of-the-two rule and can darken no pixel under it.)
      if (FALL.seam <= 0) run = far
      else for (let d = 0; d <= far && dry(Math.cos(a) * (r + d), Math.sin(a) * (r + d)); d += 10) run = Math.min(far, d)
      const tall = 10 + 5 * h(i, 73)
      // None in his column of the picture: a puff runs less far until the whole of it (it grows to 1.37 of its size, four times as wide) stands clear, or is not drawn.
      while (run >= 30 && inHis(Math.cos(a) * (r + run), Math.sin(a) * (r + run), 11 * tall)) run -= 20
      at.set([Math.cos(a) * r, Math.sin(a) * r, 0, /* (Sheet 5a: puffs up to 77 px tall made one flat pale shape over the hull. A low bank: each puff under about 40 px tall, four times as wide.) */ /* (7:55 PM MT: the bank before the hull is the part that is seen at one third: born 30 to 60 beyond the body's reach, its top still under the hull's foot.) */ run < 30 || !atEnd || near ? 0 : tall], i * 4)
      life.set([FALL.strike + Math.floor(2 * h(i, 74)), h(i, 75), Math.max(0, run)], i * 3)
      way.set([Math.cos(a), Math.sin(a)], i * 2)
      end[i] = FALL.strike + FALL.dustRest - Math.floor(0.3 * FALL.dustRest * h(i, 77))
    }
    // The barrel's: one burst where it lands, the rest along its skid, each gone before it lies still.
    for (let j = 0; j < B.dust; j++) {
      const i = FALL.dust + j, along = j < 3 ? 0 : (j - 2) / (B.dust - 2), born = B.at + Math.round(along * along * (B.still - B.at - 12))
      const a = Math.atan2(bWay.y, bWay.x) + (h(j, 81) - 0.5) * 2.4
      at.set([bLand.x + bWay.x * bLong * along, bLand.y + bWay.y * bLong * along, 0, 12 + 12 * h(j, 82)], i * 4)
      life.set([born, h(j, 83), 16 + 30 * h(j, 84)], i * 3)
      way.set([Math.cos(a), Math.sin(a)], i * 2)
      end[i] = Math.min(B.still, born + 16)
    }
    // The hit's: a knot of smoke off the plating where the blast lands, driven back and up, gone in a third of a second.
    for (let j = 0; j < H.smoke; j++) {
      const i = FALL.dust + B.dust + j, born = H.at + Math.floor(3 * h(j, 111)), a = hBack + (h(j, 112) - 0.5) * 1.8
      at.set([hAt.x, hAt.y, H.up - 10 + 20 * h(j, 113), 20 + 22 * h(j, 114)], i * 4)
      life.set([born, h(j, 115), 24 + 50 * h(j, 116)], i * 3)
      way.set([Math.cos(a), Math.sin(a)], i * 2)
      end[i] = born + 20 + Math.floor(8 * h(j, 117))
    }
    dustGeo.setAttribute('aAt', new THREE.InstancedBufferAttribute(at, 4))
    dustGeo.setAttribute('aLife', new THREE.InstancedBufferAttribute(life, 3))
    dustGeo.setAttribute('aWay', new THREE.InstancedBufferAttribute(way, 2))
    dustGeo.setAttribute('aEnd', new THREE.InstancedBufferAttribute(end, 1))
    dustGeo.instanceCount = all }

  // --- The barrel's mark: a gouge that runs out along its skid as it goes, and chips thrown where it lands.
  const gougeAt: number[] = [], gougeR: number[] = [], gougeIx: number[] = []
  { const segs = 9
    for (let s2 = 0; s2 <= segs; s2++) {
      const u = s2 / segs, w = (5.5 * (1 - 0.6 * u) + 1.5 * h(s2, 91)) * 0.5, off = 2.2 * (h(s2, 92) - 0.5)
      const x = bLand.x + bWay.x * bLong * u - bWay.y * off, y = bLand.y + bWay.y * bLong * u + bWay.x * off
      gougeAt.push(x - bWay.y * w, y + bWay.x * w, 0.55, x + bWay.y * w, y - bWay.x * w, 0.55)
      gougeR.push(bLong * u, bLong * u)
      if (s2 > 0) { const k = s2 * 2; gougeIx.push(k - 2, k - 1, k, k, k - 1, k + 1) }
    } }
  const gougeGeo = new THREE.BufferGeometry()
  gougeGeo.setAttribute('position', new THREE.Float32BufferAttribute(gougeAt, 3))
  gougeGeo.setAttribute('aR', new THREE.Float32BufferAttribute(gougeR, 1))
  gougeGeo.setIndex(gougeIx)
  const gougeStuff = crackStuff.clone()
  made.push(gougeGeo, gougeStuff)
  const gougeMesh = order(new THREE.Mesh(gougeGeo, gougeStuff), 45.7)
  group.add(gougeMesh)
  interface Chip { a: number; reach: number; air: number; peak: number; size: number; spin: number; turn: number }
  const chips: Chip[] = []
  for (let i = 0; i < B.chips; i++) chips.push({ a: Math.atan2(bWay.y, bWay.x) + (h(i, 95) - 0.5) * 3.6, reach: 14 + 46 * h(i, 96), air: (6 + 8 * h(i, 97)) / 60, peak: 6 + 20 * h(i, 98), size: 3 + 6 * h(i, 99) * h(i, 100), spin: (h(i, 101) - 0.5) * 26, turn: h(i, 102) * 6.28 })
  const chipMesh = new THREE.InstancedMesh(rock, lit, chips.length)
  chips.forEach((c, i) => { const k = (0.4 + 0.3 * h(i, 103)) * FALL.dark; chipMesh.setColorAt(i, col.setRGB(0.8 * k, 0.56 * k, 0.28 * k)) })
  chipMesh.castShadow = false; chipMesh.receiveShadow = true; chipMesh.frustumCulled = false
  group.add(chipMesh)
  // --- The hit: bits of the machine's plating struck off on the frame the blast lands, thrown back and to the sides, falling to the ground and lying there; sparks from the same place.
  interface Bit { a: number; out: number; up: number; air: number; size: number; spin: number; turn: number; flat: number }
  const G = 2600
  const bits: Bit[] = []
  for (let i = 0; i < H.chips; i++) {
    // To the sides more than straight back: none goes far toward him.
    const side = i % 2 === 0 ? 1 : -1, a = hBack + side * (0.55 + 0.9 * h(i, 121)), up = 120 + 420 * h(i, 122), size = 9 + 19 * h(i, 123) * h(i, 124)
    const air = (up + Math.sqrt(up * up + 2 * G * H.up)) / G
    // (None in his column of the picture: such a bit goes to the other side, and nearer if it must.)
    let ba = a, bo = 70 + 170 * h(i, 125)
    const lands = (): boolean => inHis(hAt.x + Math.cos(ba) * bo, hAt.y + Math.sin(ba) * bo, size)
    if (lands()) ba = hBack - side * (0.55 + 0.9 * h(i, 121))
    for (let n = 0; n < 6 && lands(); n++) bo *= 0.7
    bits.push({ a: ba, out: bo, up, air, size: lands() ? 0 : size, spin: (h(i, 126) - 0.5) * 30, turn: h(i, 127) * 6.28, flat: 0.08 + 0.12 * h(i, 128) })
  }
  // Three large ones (the critic: 10 film px and more), struck off to either side of the push's line, driven fast and slowed by the air, none toward him and none on over the cap.
  for (let i = 0; i < 3; i++) {
    const side = i === 1 ? -1 : 1, a = hBack + side * (1.3 + 0.35 * h(i, 141)), up = 330 + 150 * h(i, 142), size = 46 + 16 * h(i, 143)
    const air = (up + Math.sqrt(up * up + 2 * G * H.up)) / G
    // (The sheet critic, 8:06 PM MT: the plate beside him is not allowed where it stands. A torn plate is up to 1.8 times its size across: it comes down
    // nearer the place struck until the whole of it stands clear of his column.)
    let po = 210 + 50 * h(i, 144)
    while (po > 90 && inHis(hAt.x + Math.cos(a) * po, hAt.y + Math.sin(a) * po, 1.82 * size)) po -= 10
    bits.push({ a, out: po, up, air, size: inHis(hAt.x + Math.cos(a) * po, hAt.y + Math.sin(a) * po, 1.82 * size) ? 0 : size, spin: (i === 1 ? -1 : 1) * (14 + 8 * h(i, 145)), turn: h(i, 146) * 6.28, flat: 0.1 + 0.05 * h(i, 147) })
  }
  const bitMesh = new THREE.InstancedMesh(boxGeo, lit, H.chips)
  // The three large plates are torn in outline (the sheet critic, 5:53 PM MT): a ragged nine-cornered sheet each, flat-faced so one face takes the light.
  // Thin sheet, not a block: a ragged thirteen-cornered outline, long teeth and short between them, and one crease across it so the two halves take the light apart.
  const torn = (k: number, flat: number): THREE.BufferGeometry => {
    const n = 13, pt: [number, number][] = [], at: number[] = [], face: number[] = []
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + 0.3 * (h(k * 17 + i, 151) - 0.5), /* (Sheet 6's draw, 10:16 PM MT Dec 3: long teeth and short between them stood as a pale four-pointed star, 115 px across before the end lens on played 11618 and as cut card before the right block on 11680. A broken sheet now: uneven corners, no teeth.) */ r = 0.3 + 0.3 * h(k * 17 + i, 152) * (i % 3 === 0 ? 0.4 : 1); pt.push([Math.cos(a) * r * 1.3, Math.sin(a) * r]) }
    // The mesh is drawn `flat` thick against its width: the sheet's own thickness and its crease are given in the width's measure.
    const zOf = (x: number, side: number): number => (side * 0.014 + 0.38 * Math.max(0, x - 0.05)) / flat
    for (let i = 0; i < n; i++) {
      const [ax, ay] = pt[i]!, [bx, by] = pt[(i + 1) % n]!
      at.push(0, 0, zOf(0, 1), ax, ay, zOf(ax, 1), bx, by, zOf(bx, 1), 0, 0, zOf(0, -1), bx, by, zOf(bx, -1), ax, ay, zOf(ax, -1))
      face.push(1, 1, 1, -1, -1, -1)
      at.push(ax, ay, zOf(ax, 1), ax, ay, zOf(ax, -1), bx, by, zOf(bx, -1), ax, ay, zOf(ax, 1), bx, by, zOf(bx, -1), bx, by, zOf(bx, 1))
      face.push(0, 0, 0, 0, 0, 0)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3))
    g.setAttribute('aFace', new THREE.Float32BufferAttribute(face, 1))
    g.computeVertexNormals()
    made.push(g)
    return g
  }
  const plateStuff = new THREE.ShaderMaterial({ uniforms: { wreckCap: CAPBOX, uDim: { value: 1 }, uTone: { value: new THREE.Color(0.2, 0.215, 0.26) } }, vertexShader: PLATE_VERTEX, fragmentShader: PLATE_FRAGMENT, side: THREE.DoubleSide })
  made.push(plateStuff)
  const tornMesh = [0, 1, 2].map((k) => { const m = new THREE.InstancedMesh(torn(k, bits[H.chips + k]!.flat), plateStuff, 1); m.castShadow = false; m.frustumCulled = false; group.add(m); return m })
  // The machine's plating: dark steel, a few with its pale enamel.
  bits.slice(0, H.chips).forEach((b, i) => { const k = 0.24 + 0.12 * h(i, 130); bitMesh.setColorAt(i, col.setRGB(k * 0.96, k, k * 1.1)) })
  bitMesh.castShadow = false; bitMesh.receiveShadow = true; bitMesh.frustumCulled = false
  group.add(bitMesh)
  interface Glint { a: number; out: number; up: number; life: number; late: number; ox: number; oy: number; oz: number }
  const glints: Glint[] = []
  for (let i = 0; i < H.sparks; i++) { /* (The sheet critic on sheet 5, 8:49 PM MT: a star of straight white lines, born whole. Short uneven streaks that fall: each leaves from its own place on the torn plating, on its own frame over eight, slower, and the pull bends it down.) */ const g: Glint = { a: hBack + (h(i, 131) - 0.5) * Math.PI * 0.92, out: 240 + 620 * h(i, 132), up: -120 + 620 * h(i, 133), life: 3 + Math.floor(3 * h(i, 134)), late: Math.floor(2 * h(i, 135)) /* (the critic on sheet 6: they did not read spread over eight frames. A short burst from the point of the hit, played 11606 to 11610.) */, ox: 44 * (h(i, 139) - 0.5), oy: 44 * (h(i, 140) - 0.5), oz: 36 * (h(i, 148) - 0.5) }
    // A streak that would run into his column of the picture is not thrown.
    const far = 6 + (g.out * g.life) / 60
    if (inHis(hAt.x + g.ox + Math.cos(g.a) * far, hAt.y + g.oy + Math.sin(g.a) * far, 40)) g.life = 0
    glints.push(g) }
  const glintMesh = new THREE.InstancedMesh(boxGeo, sparkStuff, Math.max(1, glints.length))
  glintMesh.setMatrixAt(0, new THREE.Matrix4().makeScale(0, 0, 0))
  // The kick of thrown ground at the strike: bright grit out from under the belly, all round, low.
  interface Grit { a: number; r0: number; out: number; up: number; life: number; size: number }
  const grit: Grit[] = []
  for (let i = 0; i < FALL.kick; i++) grit.push({ a: (i / FALL.kick) * Math.PI * 2 + h(i, 161), r0: FALL.body * (0.7 + 0.3 * h(i, 162)), out: 500 + 900 * h(i, 163), up: 180 + 520 * h(i, 164), life: 4 + Math.floor(3 * h(i, 165)), size: 1.1 + 1.9 * h(i, 166) * h(i, 167) })
  const gritMesh = new THREE.InstancedMesh(boxGeo, gritStuff, Math.max(1, grit.length))
  gritMesh.setMatrixAt(0, new THREE.Matrix4().makeScale(0, 0, 0))
  gritMesh.frustumCulled = false
  group.add(order(gritMesh, 46.1))
  glintMesh.frustumCulled = false
  group.add(order(glintMesh, 46.1))
  // The lighter of the two: where the ground, the melt or a flame under it is brighter than the dust, that shows; the dust never dulls a seam (the lead and the critic, 6:32 and 6:42 PM MT).
  const dustStuff = new THREE.ShaderMaterial({ uniforms: { uOwn: { value: 0 }, uDim: { value: 1 }, uMax: { value: 1 }, uGlow: { value: FALL.glow }, uWide: { value: new THREE.Vector2(4, 1) }, uTint: { value: new THREE.Color(0.92, 0.66, 0.42) }, uRoom: { value: new THREE.Vector2(0, 0) }, wreckCap: CAPBOX }, vertexShader: DUST_VERTEX, fragmentShader: DUST_FRAGMENT, transparent: true, depthWrite: false,
    blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor })
  made.push(dustGeo, dustStuff)
  const dustMesh = order(new THREE.Mesh(dustGeo, dustStuff), 46.2)
  group.add(dustMesh)
  // --- The foot dust (the sheet critic on sheet 6, 10:30 PM MT Dec 3: "a low wide dust behind them"; the check draw of 10:52 PM: the ring above changes 54 px by
  // 8 levels on played 11672, no dust to the eye, because the lighter-of-the-two rule shows it on dark ground only). A low brown bank laid plainly: darker than
  // the lit ground, lighter than the lumps, never pale. It stands beside the hull's two ends as the end lens sees them (never before its faces) and, lower still,
  // along the foot line; it leaves on the strike, and is gone with the ring (`dustRest`). None in his column, none in the torn cannon's columns.
  const footN = FALL.foot, footAt = new Float32Array(footN * 4), footXY = new Float32Array(footN * 2)
  const footGeo = new THREE.InstancedBufferGeometry()
  footGeo.setAttribute('position', dustGeo.getAttribute('position'))
  footGeo.setIndex([0, 1, 2, 0, 2, 3])
  { const lx = Math.cos(FALL.lens), ly = Math.sin(FALL.lens), life = new Float32Array(footN * 3), fway = new Float32Array(footN * 2), end = new Float32Array(footN)
    for (let i = 0; i < footN; i++) {
      const sgn = i % 2 === 0 ? -1 : 1
      // (The check of 11:05 PM MT: before the hull's ends it could not rise, and did not read. The ends' puffs stand level with the hull's middle, beyond its round:
      // what of one lies in the hull's own columns is behind the hull and hidden by it.)
      // (The bright check of 11:11 PM MT: those puffs were not seen at all, hidden or sunk; the foot line's own stood as strips 8 px high. Every puff leaves from the
      // foot line now, behind the pieces of the bank, from the picture's left of the hull to its right edge, and stands twice as high.)
// (The bright check of 11:16 PM MT: behind the foot line the lifted near slab hides it across the whole middle until played 11676. It lies on the near slab's own
      // face, just before the foot line, and runs toward the lens; its height is the ground's own, from `seat`.)
      const across = -275 + 515 * ((i + h(i, 301)) / footN), deep = (across < -150 ? 370 : 398) + 40 * h(i, 302)
      // A RAGGED top: the height goes in humps along the foot line (one about every 45 page px, each of its own height), never above the old top (18), down to 6
      // in the gaps between, so that the bank's upper edge is broken and no higher than it was.
      const cell = Math.floor((across + 300) / 45), fr = (across + 300) / 45 - cell, sm = fr * fr * (3 - 2 * fr), hump = h(cell, 311) * (1 - sm) + h(cell + 1, 311) * sm
      const tall = 6 + 12 * hump * hump * (0.75 + 0.25 * h(i, 303)), run = 12 + 30 * h(i, 304)
      const x = lx * deep - ly * across, y = ly * deep + lx * across, wx = lx - 0.5 * ly * sgn, wy = ly + 0.5 * lx * sgn
      // In the picture: the whole of it (it grows to 1.37 of its size, `FOOT_WIDE` times as wide) clear of his column by 20 px, of the cannon's columns, and, at the
      // ends, clear of the hull's own columns (the hull's box through the end lens: 425 to 900).
      let off = !seen
      if (seen) for (const u of [0, 1]) {
        const [px, k] = seen(x + wx * run * u + group.position.x, y + wy * run * u + group.position.y), half = FOOT_WIDE * 1.37 * tall * k
        if (px - half < HIS.right + HIS.room + 40 || (px + half > FALL.gunSeen[0] && px - half < FALL.gunSeen[1])) off = true
      }
      footXY.set([x, y], i * 2)
      footAt.set([x, y, 0, off ? 0 : tall], i * 4)
      life.set([FALL.strike + Math.floor(2 * h(i, 305)), h(i, 306), run], i * 3)
      fway.set([wx, wy], i * 2)
      end[i] = FALL.strike + FALL.dustRest - Math.floor(0.3 * FALL.dustRest * h(i, 307))
    }
    footGeo.setAttribute('aAt', new THREE.InstancedBufferAttribute(footAt, 4))
    footGeo.setAttribute('aLife', new THREE.InstancedBufferAttribute(life, 3))
    footGeo.setAttribute('aWay', new THREE.InstancedBufferAttribute(fway, 2))
    footGeo.setAttribute('aEnd', new THREE.InstancedBufferAttribute(end, 1))
    footGeo.instanceCount = footN }
  const footStuff = new THREE.ShaderMaterial({ uniforms: { uOwn: { value: 0 }, uDim: { value: 1 }, uMax: { value: 0 }, uGlow: { value: FALL.footTone }, uWide: { value: new THREE.Vector2(FOOT_WIDE, 1) }, /* (The checks of 11:00 and 11:05 PM MT: on the ochre it stood grey brown, 105 81 57 on 144 100 59: what is written here is turned to the screen's own scale afterwards, which greys it. An earth brown, far less green and blue.) */ uTint: { value: new THREE.Color(1.25, 0.43, 0.12) },
    /* (The check of 11:05 PM MT: 77 px by 8 levels in the two lowest rows of the cap's box on played 11670, where the ground under it still stands high. The foot dust keeps 30 px below the cap and 85 to either side.) */ uRoom: { value: new THREE.Vector2(85, 30) }, wreckCap: CAPBOX }, vertexShader: DUST_VERTEX, fragmentShader: DUST_FRAGMENT, transparent: true, depthWrite: false })
  made.push(footGeo, footStuff)
  const footMesh = order(new THREE.Mesh(footGeo, footStuff), 46.2)
  group.add(footMesh)
  // Before each mesh of the fall is drawn the cap's box is read for the lens of that draw.
  group.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.onBeforeRender = capNow as THREE.Object3D['onBeforeRender'] })

  const m4 = new THREE.Matrix4(), none = new THREE.Matrix4().makeScale(0, 0, 0), v = new THREE.Vector3(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3()
  const ALONG = new THREE.Vector3(1, 0, 0), UP = new THREE.Vector3(0, 0, 1), way = new THREE.Vector3()

  // `seat`: given by the owner, it moves a point of this frame that lies off the slab the hull lands on to where THAT ground has been carried (the arena's slabCarry).
  const pose = (own: number, shown: boolean, dim: number, seat?: (p: THREE.Vector3) => THREE.Vector3): void => {
    const high = ((globalThis as any).__sw?.high as number | undefined) /* DBG, trial only */ ?? FALL.high, wide = 1 / Math.sqrt(high)
    const on = shown && own >= Math.min(H.at, B.at, FALL.strike - FALL.before)
    group.visible = on
    if (!on) return
    const age = own - FALL.strike
    capLow = age >= 0
    // The barrel: it slows as it skids; its gouge runs out with it.
    { const p = Math.min(1, Math.max(0, (own - B.at) / (B.still - B.at)))
      gougeMesh.visible = own >= B.at
      gougeStuff.uniforms.uReach!.value = p >= 1 ? bLong + 1 : bLong * (1 - (1 - p) * (1 - p))
      gougeStuff.uniforms.uDim!.value = dim
      chips.forEach((c, i) => {
        const t = (own - B.at) / 60
        if (t < 0) { chipMesh.setMatrixAt(i, none); return }
        const u = Math.min(1, t / c.air), r = c.reach * u
        v.set(bLand.x + Math.cos(c.a) * r, bLand.y + Math.sin(c.a) * r, c.size * 0.3 + 4 * c.peak * u * (1 - u)); seat?.(v)
        m4.compose(v, q.setFromEuler(e.set(Math.min(t, c.air) * c.spin, Math.min(t, c.air) * c.spin * 0.6, c.turn)), sc.set(c.size, c.size * 0.8, c.size * 0.6))
        chipMesh.setMatrixAt(i, m4)
      })
      chipMesh.instanceMatrix.needsUpdate = true }
    // The hit: each bit flies its arc from the place struck and lies where it comes down.
    bits.forEach((b, i) => {
      const t = Math.min(b.air, (own - H.at) / 60)
      if (t < 0) { (i < H.chips ? bitMesh : tornMesh[i - H.chips]!).setMatrixAt(i < H.chips ? i : 0, none); return }
      const r = (b.out * (1 - Math.exp(-7 * t))) / (1 - Math.exp(-7 * b.air)), z = Math.max(b.size * b.flat * 0.5, H.up + b.up * t - 0.5 * G * t * t)
      m4.compose(v.set(hAt.x + Math.cos(b.a) * r, hAt.y + Math.sin(b.a) * r, z), q.setFromEuler(t >= b.air ? e.set(0, 0, b.turn) : e.set(t * b.spin, t * b.spin * 0.7, b.turn)), sc.set(b.size, b.size * 0.7, b.size * b.flat))
      ;(i < H.chips ? bitMesh : tornMesh[i - H.chips]!).setMatrixAt(i < H.chips ? i : 0, m4)
    })
    bitMesh.instanceMatrix.needsUpdate = true
    // The pieces fly from the frame of the hit, but are not drawn for its first `hidden` frames: the fight's flash stands white over the place then, and anything
    // drawn before that flash changes its glow by one level here and there as far as the cap's word (MEASURED on played 11606: 14 film px inside the word's box).
    bitMesh.visible = own >= H.at + H.hidden
    for (const m of tornMesh) { m.visible = bitMesh.visible; m.instanceMatrix.needsUpdate = true }
    glints.forEach((s, i) => {
      const fr = own - H.at - s.late
      if (fr < 0 || fr >= s.life) { glintMesh.setMatrixAt(i, none); return }
      const t = fr / 60, g = 3400
      const r = 6 + s.out * t, z = H.up + s.oz + s.up * t - 0.5 * g * t * t
      if (z < 0) { glintMesh.setMatrixAt(i, none); return }
      way.set(Math.cos(s.a) * s.out, Math.sin(s.a) * s.out, s.up - g * t)
      const speed = way.length(), thin = 3.0 * (1 - fr / s.life) + 1.4
      // Thin, and of unequal length (the sheet critic, 5:53 PM MT).
      m4.compose(v.set(hAt.x + s.ox + Math.cos(s.a) * r, hAt.y + s.oy + Math.sin(s.a) * r, z), q.setFromUnitVectors(ALONG, way.divideScalar(speed)), sc.set(speed * 0.02 * (0.35 + 1.65 * h(i, 137) * h(i, 138)), thin, thin))
      glintMesh.setMatrixAt(i, m4)
    })
    glintMesh.instanceMatrix.needsUpdate = true
    crackStuff.uniforms.uReach!.value = age < 0 ? -1 : FALL.body * 0.9 + age * 60
    crackStuff.uniforms.uDim!.value = dim
    dustStuff.uniforms.uOwn!.value = own
    { const al = (globalThis as any).__sw?.dust === 'al' /* DBG, trial only: the plain lay-over, for one comparison picture */
      { const g = (globalThis as any).__sw?.glow as number | undefined; dustStuff.uniforms.uGlow!.value = al ? 1 : g ?? FALL.glow }
      dustStuff.uniforms.uMax!.value = al ? 0 : 1; dustStuff.blending = al ? THREE.NormalBlending : THREE.CustomBlending }
    dustStuff.uniforms.uDim!.value = dim
    footStuff.uniforms.uOwn!.value = own
    footStuff.uniforms.uDim!.value = dim
    { const t = (globalThis as any).__sw?.footTone as number | undefined /* DBG, trial only */; footStuff.uniforms.uGlow!.value = t ?? FALL.footTone }
    // Each puff stands on the ground as the arena has carried it.
    if (seat && age >= 0) { for (let i = 0; i < footN; i++) footAt[i * 4 + 2] = seat(v.set(footXY[i * 2]!, footXY[i * 2 + 1]!, 0)).z; (footGeo.getAttribute('aAt') as THREE.InstancedBufferAttribute).needsUpdate = true }
    plateStuff.uniforms.uDim!.value = dim
    dustMesh.visible = age < FALL.dustRest
    plates.forEach((p, i) => {
      const u = Math.min(1, Math.max(0, (age + 1 - p.late) / 5)), tilt = p.tilt * (u <= 0 ? 0 : 1 - (1 - u) ** 3)
      if (u <= 0 || age < 0) { plateMesh.setMatrixAt(i, none); return }
      // It turns about its outer edge: the inner edge goes down a little into the dent, the middle rides up.
      const mid = p.r + p.long * 0.5 - Math.cos(tilt) * p.long * 0.5
      q.setFromAxisAngle(UP, p.a + p.turn).multiply(q2.setFromAxisAngle(new THREE.Vector3(0, 1, 0), tilt))
      m4.compose(v.set(Math.cos(p.a) * mid, Math.sin(p.a) * mid, Math.sin(tilt) * p.long * 0.5 + p.thick * 0.5 - 1.2), q, sc.set(p.long, p.wide, p.thick))
      plateMesh.setMatrixAt(i, m4)
    })
    plateMesh.instanceMatrix.needsUpdate = true
    clods.forEach((s, i) => {
      if (age < 0) { clodMesh.setMatrixAt(i, none); return }
      // Already off the ground on the strike's own frame, so that the kick stands on the first even frame after it.
      const t = (age + 1.5) / 60
      let r = s.r0, z = s.size * s.flat * 0.4
      const turned = Math.min(t, s.air)
      if (t < s.air) { const u = t / s.air; r += s.reach * wide * u; z += 4 * s.peak * high * u * (1 - u) } else r += s.reach * wide
      v.set(Math.cos(s.a) * r, Math.sin(s.a) * r, z); seat?.(v)
      m4.compose(v, q.setFromEuler(e.set(turned * s.spin * 0.7, turned * s.spin, s.turn)), sc.set(s.size, s.size * 0.62, s.size * s.flat))
      clodMesh.setMatrixAt(i, m4)
    })
    clodMesh.instanceMatrix.needsUpdate = true
    crumbs.forEach((s, i) => {
      // Off the ground on the strike's own frame like the lumps; gone where it comes down (down by strike + 11: played 11680).
      const t = (age + 1.5 - s.late) / 60
      if (age < 0 || t < 0 || t >= s.air || s.size <= 0) { crumbMesh.setMatrixAt(i, none); return }
      const u = t / s.air, r = s.reach * wide * u
      // Ground that has gone under the lava throws nothing: where the floor has carried the place it leaves 20 px or more below the hull's slab.
      if (s.step && seat && seat(v.set(s.x, s.y, 0)).z < -20) { crumbMesh.setMatrixAt(i, none); return }
      v.set(s.x + s.wx * r, s.y + s.wy * r, s.size * 0.3 + 4 * s.peak * high * u * (1 - u)); seat?.(v)
      // (It breaks up as it comes down: smaller over the last quarter of its way, so that none is taken whole.)
      const less = u < 0.75 ? 1 : 1 - 2.4 * (u - 0.75)
      m4.compose(v, q.setFromEuler(e.set(t * s.spin * 0.7, t * s.spin, s.turn)), sc.set(s.size * less, s.size * 0.7 * less, s.size * s.flat * less))
      crumbMesh.setMatrixAt(i, m4)
    })
    crumbMesh.instanceMatrix.needsUpdate = true
    if ((globalThis as any).__sw?.bankShow /* DBG, trial only: every piece of the bank drawn over everything, to find what hides it */ && crumbMesh.material === lit) { crumbMesh.material = new THREE.MeshBasicMaterial({ color: 0xff00ff, depthTest: false }); crumbMesh.renderOrder = 999 }
    stones.forEach((s, i) => {
      const t = (age - s.late) / 60
      if (t < 0 || age < 0) { stoneMesh.setMatrixAt(i, none); return }
      let r = s.r0, z = s.size * s.flat * 0.4
      const turned = Math.min(t, s.air)
      if (t < s.air) { const u = t / s.air; r += s.reach * u; z += 4 * s.peak * u * (1 - u) } else r += s.reach
      v.set(Math.cos(s.a) * r, Math.sin(s.a) * r, z); seat?.(v)
      m4.compose(v, q.setFromEuler(e.set(turned * s.spin * 0.7, turned * s.spin, s.turn)), sc.set(s.size, s.size * (0.7 + 0.3 * s.pale), s.size * s.flat))
      stoneMesh.setMatrixAt(i, m4)
    })
    stoneMesh.instanceMatrix.needsUpdate = true
    sparks.forEach((s, i) => {
      const fr = age - s.late
      if (fr < 0 || fr >= s.life || age < 0) { sparkMesh.setMatrixAt(i, none); return }
      const t = fr / 60, g = 900
      const r = s.r0 + s.out * t, z = 3 + s.up * t - 0.5 * g * t * t
      if (z < 0) { sparkMesh.setMatrixAt(i, none); return }
      way.set(Math.cos(s.a) * s.out, Math.sin(s.a) * s.out, s.up - g * t)
      const speed = way.length()
      const thin = 1.5 * (1 - fr / s.life) + 0.5
      m4.compose(v.set(Math.cos(s.a) * r, Math.sin(s.a) * r, z), q.setFromUnitVectors(ALONG, way.divideScalar(speed)), sc.set(speed * 0.028, thin, thin))
      sparkMesh.setMatrixAt(i, m4)
    })
    sparkMesh.instanceMatrix.needsUpdate = true
    grit.forEach((s, i) => {
      if (age < 0 || age >= s.life) { gritMesh.setMatrixAt(i, none); return }
      const t = (age + 1) / 60, g = 2600
      const r = s.r0 + s.out * t, z = 2 + s.up * t - 0.5 * g * t * t
      if (z < 0) { gritMesh.setMatrixAt(i, none); return }
      way.set(Math.cos(s.a) * s.out, Math.sin(s.a) * s.out, s.up - g * t)
      const speed = way.length()
      m4.compose(v.set(Math.cos(s.a) * r, Math.sin(s.a) * r, z), q.setFromUnitVectors(ALONG, way.divideScalar(speed)), sc.set(s.size + speed * 0.003, s.size, s.size))
      gritMesh.setMatrixAt(i, m4)
    })
    gritMesh.instanceMatrix.needsUpdate = true
    // DBG, trial only: parts switched off by name from the draw tool, to find which part touches a place.
    { const off = ((globalThis as any).__sw?.fallOff as string[] | undefined) ?? []
      const free: Record<string, THREE.Object3D> = { plates: plateMesh, clods: clodMesh, bank: crumbMesh, stones: stoneMesh, sparks: sparkMesh, chips: chipMesh, glints: glintMesh, grit: gritMesh }
      for (const n in free) free[n]!.visible = !off.includes(n)
      if (off.includes('dust')) dustMesh.visible = false
      footMesh.visible = !off.includes('foot')
      if (off.includes('gouge')) gougeMesh.visible = false
      if (off.includes('bits')) { bitMesh.visible = false; for (const m of tornMesh) m.visible = false }
      group.children.forEach((c) => { if (c.userData.zzCrack) c.visible = !off.includes('cracks') }) }
  }
  return { object: group, pose, dispose(): void { made.forEach((x) => x.dispose()) } }
}
