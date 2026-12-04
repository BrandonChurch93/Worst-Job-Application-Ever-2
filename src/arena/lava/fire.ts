// What burns and floats over the film's floor besides the lava in the seams: the ring of fire of the second stage, the lake that
// stands under the slabs once the lava is at the brim, the embers that drift up through the second round, and the smoke and ash
// that rise from the lake. Film only: made by the lava, which is made the first time a frame of the real film is drawn.
import { clearOfBar } from './bar'
import * as THREE from 'three'
import { CUE, SCENE } from '../../boss/film/cues'
import { SCREEN } from '../../boss/film/screen'
import { ARENA, EYE, PAGE, SEAMS } from '../layout'
import { KEEP, nearStand } from '../clear'
import { farStrikeNow, roomDimNow, roomLightNow } from '../roomlight'
import { SLAB, slabAt, slabCarry } from './slabs'
import { FLARE_GLSL, LAVA_DAY, LAVA_DULL, flareAtPlace, lavaCutAt, flareUniforms, lavaBeamK, lavaBeamLine, lavaDay, lavaSurge } from './under'

// Every number of it. Places in page px, times in seconds.
export const FIRE = {
  // The ring of fire: a front of flame that runs out from under the boss at the second stage, over the floor, and is
  // gone past the slabs' edge; behind it the floor is scorched and a few fires burn on low to the end.
  ring: {
    x: SLAB.dome.x, y: SLAB.dome.y,
    // Where the front starts and where it dies, px from the middle; how fast it runs, px a second.
    from: 90, to: 640, speed: 560,
    // How many tongues stand ready over the floor; the least and most of each one's width and height, px.
    tongues: 1100, wide: [34, 96] as readonly [number, number], high: [44, 190] as readonly [number, number],
    // A tongue catches in `catches` seconds as the front reaches it and burns down in `burns`; of those beside a seam one in `stays` burns on, this low.
    catches: 0.06, burns: 0.17, stays: 0.3, low: 0.3,
    // The roar's shock: as the boss's ring runs over a seam, every tongue beside it leaps up, this much higher than it burns in the front, and dies down with the lava's flare.
    roar: 0.9,
    // The room answers the arrow: at a pulse of the power-up the tongues beside the seams round him leap this much higher, and at the
    // finishing blast every tongue near its line this much; both lean away from him or from the line by this share of their height.
    pulse: 0.45, blast: 0.7, blown: 0.45,
    // What leaps also swells: a fuller flame, not a needle. The share of its leap that widens it.
    swells: 0.9,
    // No needles: a tongue is never taller than this many times its width; a tall one is made wider.
    slim: 1.6,
    // edgeOn: a card of a tongue is gone when the lens looks along it closer than the first of these (the sine of the angle between
    // the card and the line of sight) and whole from the second.
    edgeOn: [0.08, 0.32] as readonly [number, number],
    // How near a seam a tongue must stand to be one that burns on, px.
    edge: 34,
    // From the cue the boss is down at, no tongue burns on the ground the arena keeps clear (the arrow's last stand, its line to the
    // button, the button and its word) nor within this many px more of it.
    keepOff: 60,
    // A tongue burnt down below this share is out; behind the front the floor is dark but for the few that stay.
    out: 0.08,
    // How far a tongue leans the way the front runs, as a share of its height.
    lean: 0.2,
    // Nothing burns above this line of the page (the health bar), and lower near it.
    barLine: 150, barSoft: 110,
    // The scorch behind the front: how dark, and the glow of what still smoulders just behind it, px.
    scorch: 0.62, smoulder: 70
  },
  // The lake: how far under the floor its face stands when the lava is at the brim; how fast its crust drifts, px a second.
  lake: { under: 3, plate: 86, past: 30, slot: 14, drift: [30, 13] as readonly [number, number] },
  // Embers: how many, how fast they rise (px a second), how long each lives.
  embers: { count: 260, rise: [50, 130] as readonly [number, number], life: [2.2, 4.6] as readonly [number, number], size: [1.1, 2.6] as readonly [number, number], near: 0.012 },
  // Smoke and ash from the lake: how many puffs, how long each lives, how big it gets.
  ash: { count: 46, life: 5.2, size: [30, 74] as readonly [number, number], rise: 62 }
,
  // The smoke of the biggest fires: a few thin dark columns that stand to the end. Where each stands (page px, movable
  // here: places on the outer seams round the middle, so that from any side some stand behind and beside the boss), how tall it stands and how wide it is at its
  // foot and at its top (px) and how soon it widens (`widens`: under 1, most of it low down), how far the wind has carried its top (page px, the same way for all) and how it bends
  // (1: a straight lean; more: upright at the foot; `straight`: the share of it that is a straight lean), how fast it rolls upward and how fast it first rises (px a second), how dark it is at its foot
  // and at its top, the share of its height over which it thins out at the top, how far it sways (px), the room it
  // leaves round the boss (px round a point `bossHigh` over the floor where the boss stands; only where the smoke stands before the boss, and from `bossBehind` px behind it on none) and the largest it may stand in the picture (as the jets'
  // smoke: thins from the first share of half the picture's height, gone at the second).
  columns: {
    at: [{ x: 716, y: 142 }, { x: 1214, y: 150 }, { x: 1700, y: 376 }, { x: 1700, y: 718 }, { x: 900, y: 1050 }, { x: 642, y: 942 }, { x: 236, y: 710 }, { x: 240, y: 371 }] as readonly { x: number; y: number }[],
    tall: 2300, wide: [210, 455] as readonly [number, number], widens: 0.5, wind: [1000, -260] as readonly [number, number], bend: 2.3, straight: 0.14,
    roll: 150, rise: 700, dark: [1, 0.9] as readonly [number, number], top: 0.3, sway: 22,
    // Its top is not cut off level: a billow stands this share of the column's height higher than the crease beside it, so the top breaks up into lumps.
    ragged: 0.3,
    // Its billows: the smallest and the largest a lump may be along the column (px). The share of its height its foot is lit over.
    lump: [60, 240] as readonly [number, number], lit: 0.14,
    // Its smoke: how grey its core and its edge are, and how much of that it keeps in the dark room.
    body: [0.05, 0.3] as readonly [number, number], night: 0.6,
    // soft: the share of its half width over which its body fades out at its outline.
    soft: 0.13,
    // How short a column may stand in the picture (leaning toward the lens) and its billows still be drawn round.
    squash: [0.22, 3] as readonly [number, number],
    // The far side: how far behind the boss (px of depth from the lens) a column's foot must stand to be drawn at all, and whole.
    farSide: [-320, -120] as readonly [number, number],
    // The room it leaves round the health bar and its word (px of the 1920 by 1080 picture: none within the first, whole from the
    // second) and round the arrow (page px; only where the smoke stands before the arrow, and from `arrowBehind` px behind it on none).
    bar: [40, 130] as readonly [number, number], arrow: 120, arrowBehind: 80,
    // The finishing blast blows them out to both sides of its line: how far the top of one beside the line is carried (px) and the distance from the line at which that has fallen to about a third.
    blownBy: 1100, blownReach: 900,
    boss: 300, bossHigh: 230, bossBehind: 220,
    // The far lightning (the sky's farStrikeNow): the ONE column that stands nearest the stroke in the picture takes its cold light on the flank
    // toward it, and only there. The light is brightest on the outermost px of that outline and falls inward to nothing: `cold` its colour,
    // `power` how strong it is on the outline at strength 1 (it goes in step with the stroke's strength), `across` how far across the column it
    // reaches (a share of its whole width; the rest stays as it is), `swell` how much brighter a billow's side toward the stroke is and how much
    // darker the fold behind it, and by how much a billow that faces the stroke carries the light further in, `large` the size of the large
    // billows against the column's own and their share beside the small ones (so that the lit flank is one large and some small, not a stack of
    // one size), `step` the bend of the stroke's strength (over 1 because the screen shows a weak light on dark smoke larger than its share: with it the SEEN lift at half and at a quarter strength is half and a quarter of the full one), `above` over how far above the height where the stroke ends the light falls off toward that height (the same share: no cut edge at the stroke's foot), `below` how far under the height where the stroke ends the light is gone (a share of the picture's half height: next to
    // nothing; under it the fire owns the flank), `near` how far from the stroke in the picture (the same measure) a column may stand and still
    // be the one.
    strike: { cold: [0.5, 0.68, 1.0] as readonly [number, number, number], power: 0.243, across: 0.4, swell: [0.7, 0.5] as readonly [number, number], large: [0.4, 0.6] as readonly [number, number], below: 0.02, above: 0.13, near: 0.6, step: 1.28 },
    // A column near the lens is not thinned to a ghost: it stays a body, and is drawn no wider in the picture than `fit` (half its
    // width as a share of half the picture's height, so the strip it is drawn on about 0.22 of 1080 px wide; its billowed outline fills `outline[0]` of
    // that strip plus `outline[1]` of it where a lobe swells, on average under three quarters, so under a tenth of the frame even at full height).
    // Only one that would stand `near` times that share wide, the lens all but inside it, goes.
    fit: 0.22, outline: [0.44, 0.5] as readonly [number, number], near: [0.45, 1.0] as readonly [number, number]
  }
} as const

const wx = (x: number): number => x - PAGE.w / 2
const wy = (y: number): number => PAGE.h / 2 - y
const clamp01 = (v: number): number => Math.min(1, Math.max(0, v))
const smooth = (v: number): number => { const k = clamp01(v); return k * k * (3 - 2 * k) }
const hash = (a: number, b = 0, c = 0): number => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s) }

export interface FireState { fill: number; spill: number; cool: number }
export interface Fire {
  // Lies on the floor.
  object: THREE.Group
  // Stands: goes into the group that is stood upright for a low lens.
  standing: THREE.Group
  // `boss`: where the boss stands on the page, for the room the smoke leaves round it.
  // `arrow`: where the arrow stands on the page, for the room the smoke leaves round it.
  pose(frame: number, s: FireState, boss?: { x: number; y: number }, arrow?: { x: number; y: number } | null): void
  dispose(): void
}

// How far out the front of the fire is at a film frame, px from its middle: below `from` before the second stage.
export function frontAt(frame: number): number {
  const f = FIRE.ring
  return f.from + (f.speed * (frame - CUE.STAGE2)) / SCENE.fps
}
// How high a tongue burns at a film frame at `r` px from the middle: 0 before the front has reached it, 1 as it
// catches, then down; `stays` says whether it is one of the few that burn on low.
export function ringAt(frame: number, r: number, stays = false): number {
  const f = FIRE.ring
  if (r > f.to) return 0
  const t = (frame - CUE.STAGE2) / SCENE.fps - (r - f.from) / f.speed
  if (t <= 0) return 0
  // The front weakens as it runs out.
  const far = 1 - 0.55 * clamp01((r - f.from) / (f.to - f.from))
  const flare = smooth(t / f.catches) * Math.exp(-Math.max(0, t - f.catches) / f.burns) * far
  return stays ? Math.max(flare, f.low * smooth(t / f.catches)) : flare
}

export function makeFire(seed: number, NOISE: string, smokeStuff: () => THREE.ShaderMaterial, slabNow: THREE.Matrix4[]): Fire {
  const lying = new THREE.Group()
  lying.name = 'arena-fire-lying'
  const standing = new THREE.Group()
  standing.name = 'arena-fire-standing'

  // The lake.
  const lakeStuff = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 }, uRoom: { value: 0 }, uCool: { value: 0 }, uPlate: { value: FIRE.lake.plate }, uDrift: { value: new THREE.Vector2(...FIRE.lake.drift) },
      ...flareUniforms(),
      // The pit of the Submit button stays as it is: no lake shows through it.
      uSlot: { value: new THREE.Vector4(wx(ARENA.slot.x), wy(ARENA.slot.y), ARENA.slot.w / 2 + FIRE.lake.slot, ARENA.slot.h / 2 + FIRE.lake.slot) }
    },
    vertexShader: /* glsl */ `
      varying vec2 vAt;
      void main() {
        vAt = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uRoom, uCool, uPlate;
      uniform vec2 uDrift;
      uniform vec4 uSlot;
      varying vec2 vAt;
      ${NOISE}
      ${FLARE_GLSL}
      void main() {
        if ( abs( vAt.x - uSlot.x ) < uSlot.z && abs( vAt.y - uSlot.y ) < uSlot.w ) discard;
        vec2 drift = vec2( uTime * uDrift.x, uTime * uDrift.y );
        vec2 warp = vec2( lavaFbm( vAt / 190.0 + 3.1 ), lavaFbm( vAt / 190.0 + 9.7 ) ) - 0.5;
        vec2 q = vAt + drift + warp * 120.0;
        // Vents: the few stretches where the crust has not closed. Everywhere else the lake is dark plates.
        float open = lavaFbm( vAt / 300.0 - drift / 400.0 + 5.0 + vec2( uTime * 0.11, - uTime * 0.07 ) );
        // Under the boss, in the middle of the floor, the crust is thinner and the lava hotter.
        float mid = 1.0 - smoothstep( 150.0, 470.0, length( vAt ) );
        float vent = smoothstep( 0.56 - 0.1 * mid, 0.82 - 0.06 * mid, open );
        // Plates of crust: large, of uneven size, broken once more only at a vent. Bright seams only where a vent is near;
        // far from one the seam is a dull red hairline and the plates are near black.
        float idL, idM;
        float gL = lavaPlates( q / ( uPlate * 2.1 ), idL ) * uPlate * 2.1;
        float gM = lavaPlates( ( q + 70.0 ) / uPlate, idM ) * uPlate;
        float d = gL;
        float id = idL;
        if ( vent + ( idL - 0.5 ) * 0.45 > 0.55 ) { d = min( d, gM ); id = fract( idL + idM ); }
        float wide = ( 0.9 + 13.0 * vent * vent ) * ( 0.55 + 0.9 * lavaNoise( q / 90.0 + 2.0 ) );
        float crack = 1.0 - smoothstep( wide * 0.4, wide, d );
        float edgeGlow = exp( - max( d - wide, 0.0 ) / ( 5.0 + 12.0 * vent ) );
        float bare = smoothstep( 0.8, 0.97, vent + 0.2 * ( id - 0.5 ) ) * ( 0.4 + 0.6 * lavaFbm( ( vAt + drift * 3.0 ) / vec2( 90.0, 26.0 ) ) );
        float plate = 0.015 + 0.05 * id + ( 0.08 + 0.3 * vent ) * edgeGlow * ( 0.25 + 0.75 * vent );
        float heat = max( max( crack * ( 0.18 + 0.8 * vent ), bare * ( 0.6 + 0.3 * lavaFbm( vAt / 40.0 + drift / 30.0 ) ) ), plate );
        heat = max( heat, lavaBubbles( q, uTime ) * ( 0.25 + 0.75 * vent ) );
        heat *= ( 1.0 - 0.86 * uCool ) * mix( 0.06, 1.0, lavaCut( vAt ) );
        // The roar's shock: the lake under the slabs flares with the seams as the ring passes over it.
        float flare = lavaFlare( vAt );
        float calm = heat;
        heat = mix( heat, max( heat, 0.42 + 0.3 * vent + 0.2 * crack ), 0.85 * flare );
        vec3 c = lavaRamp( clamp( heat, 0.0, 1.0 ) ) * ( 0.62 + 0.38 * uRoom );
        c += vec3( 0.0, 0.2, 0.55 ) * smoothstep( 0.88, 1.0, calm ) * ( 1.0 - uCool ) * lavaCut( vAt );
        c += vec3( 1.0, 0.28, 0.02 ) * flare * ( 0.45 + 0.55 * uRoom ) * lavaCut( vAt );
        gl_FragColor = vec4( c, 1.0 );
      }`,
    toneMapped: false,
    fog: false
  })
  const lakeGeo = new THREE.PlaneGeometry(PAGE.w + 2 * FIRE.lake.past, PAGE.h + 2 * FIRE.lake.past)
  const lake = new THREE.Mesh(lakeGeo, lakeStuff)
  lake.frustumCulled = false
  lake.renderOrder = 5.5
  lake.userData.order = 5.5
  lying.add(lake)

  // The ring of fire: every tongue is two cards crossed, standing on the slab under it.
  const card = new THREE.BufferGeometry()
  card.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 0, 1, -0.5, 0, 1, 0, -0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1], 3))
  card.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1], 2))
  card.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7])
  const flameStuff = clearOfBar(new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uRoom: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vOwn;
      varying float vFace;
      void main() {
        vUv = uv;
        vOwn = instanceColor.rgb;
        // A tongue is two cards crossed. A card the lens looks along would stand in the picture as a sliver, a spike of fire: it
        // goes out as it turns edge on to the lens, and the card across it carries the flame.
        mat4 own = modelViewMatrix * instanceMatrix;
        vec3 along = ( own * vec4( abs( position.x ) > 0.25 ? vec3( 1.0, 0.0, 0.0 ) : vec3( 0.0, 1.0, 0.0 ), 0.0 ) ).xyz;
        vec3 rise = ( own * vec4( 0.0, 0.0, 1.0, 0.0 ) ).xyz;
        vec3 across = cross( along, rise );
        vec4 mid = own * vec4( 0.0, 0.0, 0.5, 1.0 );
        vec3 sight = projectionMatrix[ 3 ][ 3 ] == 0.0 ? normalize( mid.xyz ) : vec3( 0.0, 0.0, 1.0 );
        vFace = smoothstep( ${FIRE.ring.edgeOn[0].toFixed(2)}, ${FIRE.ring.edgeOn[1].toFixed(2)}, abs( dot( across / max( length( across ), 1e-6 ), sight ) ) );
        gl_Position = projectionMatrix * own * vec4( position, 1.0 );
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uRoom;
      varying vec2 vUv;
      varying vec3 vOwn;
      varying float vFace;
      ${NOISE}
      void main() {
        float x = vUv.x - 0.5, y = vUv.y;
        float seed = vOwn.g * 37.0;
        // A tongue of gas, not a cut shape: it sways more toward its tip, what rises through it (two sizes of it, both climbing)
        // eats its edge and thins its head to wisps, and it is densest and hottest low in its middle.
        float sway = ( lavaNoise( vec2( seed, uTime * 2.6 + y * 2.0 ) ) - 0.5 ) * 0.7 * y * y;
        vec2 q = vec2( ( x - sway ) * 4.2 + seed, y * 2.6 - uTime * 3.6 + seed );
        float big = lavaFbm( q );
        float fine = lavaFbm( q * 2.7 + vec2( 5.2, - uTime * 2.4 ) );
        // Its body holds its width over its lower half and closes above; what rises through it pulls its head into two or three licks.
        // (It never closes to a point: its head stays a third as wide as its body and goes out by thinning, so no tip is a spike.)
        float shape = ( 0.5 + 0.5 * sin( min( 1.0, y * 3.0 ) * 1.5708 ) ) * ( 0.34 + 0.66 * pow( max( 1.0 - y, 0.0 ), 0.5 + 0.45 * vOwn.g ) );
        float mid = abs( x - sway + ( big - 0.5 ) * 0.42 * y );
        float dens = clamp( 1.0 - mid / max( 0.44 * shape, 1e-3 ), 0.0, 1.0 );
        dens = dens * dens * ( 3.0 - 2.0 * dens );
        // Toward the tip the thin places go first: the head frays, nothing comes away as a piece.
        dens *= 1.0 - 0.97 * smoothstep( 0.1, 0.85, y ) * ( 1.0 - smoothstep( 0.24, 0.76, big ) );
        dens *= 0.62 + 0.76 * fine;
        // Licks: streams that climb faster than the body and part it, so its middle is strands of fire with darker gaps between them,
        // never one plate. Not in its head: a strand carried to the top would stand there as a spike.
        float lick = lavaFbm( vec2( ( x - sway ) * 7.0 + seed * 1.7, y * 1.5 - uTime * 5.2 ) );
        dens *= mix( 1.0, 0.42 + 1.05 * smoothstep( 0.22, 0.78, lick ), smoothstep( 0.06, 0.4, y ) * ( 1.0 - smoothstep( 0.42, 0.78, y ) ) );
        dens = min( dens, 1.0 );
        dens *= smoothstep( 0.0, 0.04, y );
        // Its head is not a point drawn out: it ends at an uneven line across its width, two or three round licks that each go out over a
        // fifth of its height, and that line climbs and falls. A flame that leaps is stretched; a taper would stand in it as a needle.
        float top = 0.5 + 0.48 * lavaFbm( vec2( ( x - sway ) * 9.0 + seed * 2.3, uTime * 2.2 + seed ) );
        dens *= 1.0 - smoothstep( top - 0.22, top, y );
        // No edge anywhere: from nothing at its rim to full only in its middle.
        float a = dens * dens * ( 3.0 - 2.0 * dens ) * vOwn.r * vFace;
        if ( a < 0.01 ) discard;
        // Deep red where it is thin (its edge, its wisps), orange in the body, yellow low in the middle. No white, and never a flat
        // plate of one colour: the heat follows what rises through it.
        float heat = clamp( dens * ( 1.12 - 0.95 * y ) * ( 0.5 + 0.9 * fine ), 0.0, 1.0 );
        vec3 c = mix( vec3( 0.36, 0.02, 0.003 ), vec3( 1.0, 0.27, 0.03 ), smoothstep( 0.04, 0.42, heat ) );
        c = mix( c, vec3( 1.25, 0.6, 0.085 ), smoothstep( 0.38, 0.72, heat ) );
        c = mix( c, vec3( 1.4, 0.92, 0.26 ), smoothstep( 0.72, 1.0, heat ) );
        // Light, not paint: mostly added, so the floor and what stands behind show through its thin places.
        float add = mix( 0.62, 0.45, uRoom ) * smoothstep( 0.05, 0.7, dens );
        gl_FragColor = vec4( c * a, a * add );
      }`,
    transparent: true,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
    fog: false
  }))
  const tongues: { x: number; y: number; r: number; id: number; stays: boolean; seam: boolean; kept: boolean }[] = []
  const R = FIRE.ring
  for (let i = 0; i < R.tongues; i++) {
    // Even over the floor between the two radii.
    const rr = Math.sqrt(R.from * R.from + hash(seed, i, 40) * (R.to * R.to - R.from * R.from))
    const a = hash(seed, i, 50) * Math.PI * 2
    const x = R.x + Math.cos(a) * rr, y = R.y + Math.sin(a) * rr
    if (y < R.barLine || y > PAGE.h - 20 || x < 20 || x > PAGE.w - 20) continue
    if (Math.abs(x - ARENA.slot.x) < ARENA.slot.w / 2 + 30 && Math.abs(y - ARENA.slot.y) < ARENA.slot.h / 2 + 30) continue
    // The few that burn on stand at a slab's edge, beside a seam.
    let edge = Infinity
    for (const q of SEAMS) for (const p of q.points) edge = Math.min(edge, Math.hypot(p.x - x, p.y - y))
    tongues.push({ x, y, r: rr, id: tongues.length, stays: edge < R.edge && hash(seed, i, 51) < R.stays, seam: edge < R.edge, kept: nearStand(x, y) < KEEP.clear + R.keepOff })
  }
  const flames = new THREE.InstancedMesh(card, flameStuff, tongues.length)
  flames.frustumCulled = false
  flames.renderOrder = 9.5
  flames.userData.order = 9.5
  flames.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  const tint = new THREE.Color()
  tongues.forEach((_, i) => flames.setColorAt(i, tint.setRGB(0, 0, 0)))
  standing.add(flames)

  // The scorch the front leaves on the floor: it lies on the slabs and goes where each goes.
  const cell = 26
  const sp: number[] = [], ss: number[] = [], si: number[] = []
  const nx = Math.ceil((2 * R.to) / cell), ny = nx
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    const x = R.x - R.to + i * cell, y = R.y - R.to + j * cell
    sp.push(wx(x), wy(y), 0)
    ss.push(slabAt(Math.min(PAGE.w - 1, Math.max(1, x)), Math.min(PAGE.h - 1, Math.max(1, y))))
  }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1
    si.push(a, c, b, b, c, d)
  }
  const scorchGeo = new THREE.BufferGeometry()
  scorchGeo.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3))
  scorchGeo.setAttribute('aSlab', new THREE.Float32BufferAttribute(ss, 1))
  scorchGeo.setIndex(si)
  const scorchStuff = new THREE.ShaderMaterial({
    uniforms: {
      uSlab: { value: slabNow }, uFront: { value: 0 }, uMid: { value: new THREE.Vector2(wx(R.x), wy(R.y)) }, uTo: { value: R.to }, uDark: { value: R.scorch }, uGlow: { value: R.smoulder },
      uRoom: { value: 0 }, uTime: { value: 0 }, uPage: { value: new THREE.Vector2(PAGE.w / 2, PAGE.h / 2) }, uDay: lavaDay,
      uSlot: { value: new THREE.Vector4(wx(ARENA.slot.x), wy(ARENA.slot.y), ARENA.slot.w / 2 + 6, ARENA.slot.h / 2 + 6) }
    },
    vertexShader: /* glsl */ `
      attribute float aSlab;
      uniform mat4 uSlab[9];
      varying vec2 vAt;
      varying float vSlab;
      void main() {
        vAt = position.xy;
        vSlab = aSlab;
        vec3 on = ( uSlab[ int( aSlab + 0.5 ) ] * vec4( position.xy, 0.0, 1.0 ) ).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4( on.xy, on.z + 0.9, 1.0 );
      }`,
    fragmentShader: /* glsl */ `
      uniform float uFront, uTo, uDark, uGlow, uRoom, uTime, uDay;
      uniform vec2 uMid, uPage;
      uniform vec4 uSlot;
      varying vec2 vAt;
      varying float vSlab;
      ${NOISE}
      void main() {
        // A piece that spans two slabs is no slab's: the seam between them is the lava's.
        if ( abs( vSlab - floor( vSlab + 0.5 ) ) > 0.002 ) discard;
        if ( abs( vAt.x ) > uPage.x || abs( vAt.y ) > uPage.y ) discard;
        if ( abs( vAt.x - uSlot.x ) < uSlot.z && abs( vAt.y - uSlot.y ) < uSlot.w ) discard;
        float r = length( vAt - uMid );
        float ragged = ( lavaFbm( vAt / 46.0 + 2.0 ) - 0.5 ) * 70.0;
        float behind = uFront - r + ragged;
        if ( behind < 0.0 ) discard;
        // Soot in licks that point outward, lighter toward where the front died.
        float a = atan( vAt.y - uMid.y, vAt.x - uMid.x );
        float licks = lavaFbm( vec2( a * 9.0, r / 150.0 ) + 4.0 );
        float patch_ = lavaFbm( vAt / 70.0 + 8.0 );
        float soot = smoothstep( 0.0, 40.0, behind ) * ( 0.35 + 0.65 * smoothstep( 0.25, 0.7, 0.5 * licks + 0.5 * patch_ ) ) * ( 1.0 - 0.75 * smoothstep( uTo * 0.55, uTo, r ) );
        // What still smoulders just behind the front: small embers in the soot.
        float hot = exp( -behind / uGlow ) * smoothstep( 0.62, 0.8, lavaNoise( vAt / 5.0 + uTime * 0.7 ) ) * smoothstep( 0.4, 0.7, patch_ );
        // The day back: the floor is pale again; of the soot only a breath is left, and nothing of it smoulders.
        gl_FragColor = vec4( vec3( 1.6, 0.4, 0.03 ) * hot * ( 0.4 + 0.6 * uRoom ) * ( 1.0 - uDay ), soot * uDark * mix( 1.0, ${LAVA_DAY.soot.toFixed(2)}, uDay ) );
      }`,
    transparent: true,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    toneMapped: false,
    fog: false
  })
  const scorch = new THREE.Mesh(scorchGeo, scorchStuff)
  scorch.frustumCulled = false
  scorch.renderOrder = 5.8
  scorch.userData.order = 5.8
  scorch.visible = false
  lying.add(scorch)

  // Embers.
  const E = FIRE.embers
  // A mote of fire, not a flat chip: bright in its middle, going out toward its outline (faced along the lens's own line of sight to it),
  // and never larger in the picture than `near` (its longest half axis as a share of half the picture's height), however near the lens.
  const emberMade = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, fog: false, transparent: true, depthWrite: false })
  emberMade.onBeforeCompile = (shader) => {
    shader.vertexShader = 'varying float vEmberFace;\n' + shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
\t{
\t\tmat4 emberOwn = modelViewMatrix * instanceMatrix;
\t\tvec4 emberMid = emberOwn * vec4( 0.0, 0.0, 0.0, 1.0 );
\t\tfloat emberLong = max( length( emberOwn[ 0 ].xyz ), max( length( emberOwn[ 1 ].xyz ), length( emberOwn[ 2 ].xyz ) ) );
\t\tfloat emberShare = projectionMatrix[ 3 ][ 3 ] == 0.0 ? emberLong * projectionMatrix[ 1 ][ 1 ] / max( - emberMid.z / emberMid.w, 1e-3 ) : 0.0;
\t\ttransformed *= min( 1.0, ${E.near.toFixed(4)} / max( emberShare, 1e-5 ) );
\t\tvec3 emberN = normalize( normalMatrix * mat3( instanceMatrix ) * normalize( position ) );
\t\tvEmberFace = projectionMatrix[ 3 ][ 3 ] == 0.0 ? abs( dot( emberN, normalize( ( emberOwn * vec4( transformed, 1.0 ) ).xyz ) ) ) : abs( emberN.z );
\t}
`)
    shader.fragmentShader = 'varying float vEmberFace;\n' + shader.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n\tdiffuseColor.a *= smoothstep( 0.0, 0.7, vEmberFace );\n\tif ( diffuseColor.a < 0.004 ) discard;\n\tdiffuseColor.rgb *= 0.7 + 1.1 * vEmberFace * vEmberFace;')
  }
  emberMade.customProgramCacheKey = () => 'lava-ember-2'
  const emberStuff = clearOfBar(emberMade)
  const embers = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), emberStuff, E.count)
  embers.frustumCulled = false
  embers.renderOrder = 10.5
  embers.userData.order = 10.5
  embers.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  for (let i = 0; i < E.count; i++) embers.setColorAt(i, tint.setRGB(0, 0, 0))
  standing.add(embers)
  // They come off the lava: a place on a seam for each.
  const total = SEAMS.reduce((n, s) => n + s.length, 0)
  const onSeam = (k: number): { x: number; y: number } => {
    let d = k * total
    for (const s of SEAMS) {
      if (d > s.length) { d -= s.length; continue }
      let i = 0
      while (i < s.along.length - 2 && s.along[i + 1]! < d) i++
      const a = s.points[i]!, b = s.points[i + 1]!
      const q = clamp01((d - s.along[i]!) / Math.max(1e-6, s.along[i + 1]! - s.along[i]!))
      return { x: a.x + (b.x - a.x) * q, y: a.y + (b.y - a.y) * q }
    }
    return SEAMS[0]!.points[0]!
  }
  const emberAt = Array.from({ length: E.count }, (_, i) => onSeam(hash(seed, i, 60)))

  // Smoke and ash from the lake.
  const A = FIRE.ash
  const ashStuff = smokeStuff()
  const ash = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), ashStuff, A.count)
  ash.frustumCulled = false
  ash.renderOrder = 11.5
  ash.userData.order = 11.5
  ash.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  for (let i = 0; i < A.count; i++) ash.setColorAt(i, tint.setRGB(0, 0, 0))
  standing.add(ash)
  const ashAt = Array.from({ length: A.count }, (_, i) => onSeam(hash(seed, i, 70)))

  const m4 = new THREE.Matrix4(), at = new THREE.Vector3(), size = new THREE.Vector3(), turn = new THREE.Quaternion(), zAxis = new THREE.Vector3(0, 0, 1)
  // What stands leans as the pillars do; a point `z` over the arena's (x, y).
  const where = (x: number, y: number, z: number, v: THREE.Vector3): THREE.Vector3 => v.set(x + (ARENA.leanX - x / EYE) * z, y + (ARENA.lean - y / EYE) * z, z)

  // The columns of smoke: one ribbon each, turned to the lens about its own line, so that it is thin from every side.
  const C = FIRE.columns
  const RUNGS = 48
  const colStuff = clearOfBar(new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 }, uOn: { value: 0 }, uDim: { value: 1 }, uGlow: { value: 0 }, uDay: lavaDay,
      uWide: { value: new THREE.Vector2(C.wide[0], C.wide[1]) }, uNear: { value: new THREE.Vector2(C.near[0], C.near[1]) },
      uBoss: { value: new THREE.Vector3() }, uBossR: { value: C.boss }, uSway: { value: C.sway },
      uArrow: { value: new THREE.Vector3() }, uArrowR: { value: 0 },
      // The finishing blast blows the smoke out to both sides of its line: the line, and how far a column's top is carried (px).
      uBlow: lavaBeamLine, uBlowK: { value: 0 },
      // The far stroke's foot where it stands in the columns' own room, and its strength; the column that takes its light (by its own number).
      uStrike: { value: new THREE.Vector4() }, uStrikeCol: { value: -1 }
    },
    vertexShader: /* glsl */ `
      attribute vec3 aNext;
      attribute vec3 aRib;
      attribute vec3 aFoot;
      uniform float uTime, uBossR, uArrowR, uSway;
      uniform vec2 uWide, uNear;
      uniform vec3 uBoss, uArrow;
      uniform vec4 uBlow;
      uniform float uBlowK;
      uniform vec4 uStrike;
      uniform float uStrikeCol;
      varying float vStrike;
      varying float vUnder;
      varying vec3 vRib;
      varying float vNear;
      varying vec3 vBoss;
      varying vec3 vArrow;
      varying vec4 vAt;
      varying float vWide;
      varying float vBefore;
      varying float vReach;
      varying float vFar;
      varying float vSquash;
      varying float vArrowBefore;
      #define COL_STEP ${(C.tall * 0.5 / RUNGS).toFixed(3)}
      vec3 blown( vec3 p, float up ) {
        vec2 e = uBlow.zw - uBlow.xy;
        float u = clamp( dot( aFoot.xy - uBlow.xy, e ) / max( dot( e, e ), 1.0 ), 0.0, 1.0 );
        vec2 off = aFoot.xy - uBlow.xy - e * u;
        float gap = length( off );
        return p + vec3( off / max( gap, 1.0 ) * uBlowK * ( 0.55 * smoothstep( 0.03, 0.3, up ) + 0.45 * up ) * exp( - gap / ${C.blownReach.toFixed(1)} ), 0.0 );
      }
      void main() {
        // What stands is stood upright by a matrix that is not affine: divide.
        vec4 c4 = modelViewMatrix * vec4( blown( position, aRib.y ), 1.0 );
        vec3 c = c4.xyz / c4.w;
        vec4 d4 = modelViewMatrix * vec4( blown( aNext, aRib.y + ${(1 / 48).toFixed(4)} ), 1.0 );
        vec3 d = d4.xyz / d4.w;
        bool deep = projectionMatrix[ 3 ][ 3 ] == 0.0;
        vec3 eye = deep ? normalize( c ) : vec3( 0.0, 0.0, - 1.0 );
        vec3 side = cross( normalize( d - c ), eye );
        float l = length( side );
        side = l > 1e-4 ? side / l : vec3( 1.0, 0.0, 0.0 );
        float up = aRib.y;
        float reachOut = 0.5 * mix( uWide.x, uWide.y, pow( up, ${C.widens.toFixed(2)} ) );
        float sway = uSway * up * sin( uTime * 0.5 + up * 5.0 + aRib.z * 6.3 );
        float share = deep ? reachOut * projectionMatrix[ 1 ][ 1 ] / max( - c.z, 1e-3 ) : 0.0;
        vNear = 1.0 - smoothstep( uNear.x, uNear.y, share );
        // Near the lens it keeps its body and is held to a width in the picture instead of being thinned to a ghost.
        reachOut *= min( 1.0, ${C.fit.toFixed(3)} / max( share, 1e-4 ) );
        // The far stroke: on which of its two flanks it stands in the picture (the sign), and how strong its light is here.
        vStrike = 0.0;
        vUnder = 0.0;
        if ( uStrike.w > 0.0 && abs( aRib.z - uStrikeCol ) < 1e-5 ) {
          vec4 s4 = modelViewMatrix * vec4( uStrike.xyz, 1.0 );
          vec3 sv = s4.xyz / s4.w;
          vec2 sp = deep ? sv.xy / max( - sv.z, 1e-3 ) : sv.xy;
          vec2 cp = deep ? c.xy / max( - c.z, 1e-3 ) : c.xy;
          vStrike = ( dot( side.xy, sp - cp ) >= 0.0 ? 1.0 : - 1.0 ) * uStrike.w;
          // How far under the stroke's end this height of the column stands in the picture (shares of its half height).
          vUnder = ( sp.y - cp.y ) * ( deep ? projectionMatrix[ 1 ][ 1 ] : 1.0 );
        }
        c += side * ( aRib.x * reachOut + sway );
        vRib = aRib;
        vReach = reachOut;
        vWide = projectionMatrix[ 1 ][ 1 ] / projectionMatrix[ 0 ][ 0 ];
        // A column that leans toward the lens stands short in the picture: its billows are measured as the picture
        // shows them, so that they stay round and do not flatten to bars.
        vec4 pc = projectionMatrix * vec4( c - side * ( aRib.x * reachOut + sway ), 1.0 );
        vec4 pd = projectionMatrix * vec4( d, 1.0 );
        float alongNow = length( ( pd.xy / max( pd.w, 1e-3 ) - pc.xy / max( pc.w, 1e-3 ) ) * vec2( vWide, 1.0 ) );
        float acrossNow = deep ? projectionMatrix[ 1 ][ 1 ] / max( - c.z, 1e-3 ) : projectionMatrix[ 1 ][ 1 ];
        vSquash = clamp( alongNow / ( acrossNow * COL_STEP ), ${C.squash[0].toFixed(2)}, ${C.squash[1].toFixed(2)} );
        gl_Position = projectionMatrix * vec4( c, 1.0 );
        vAt = gl_Position;
        // The boss in the picture, and how large the room round it stands there.
        vec4 b4 = modelViewMatrix * vec4( uBoss, 1.0 );
        vec3 b = b4.xyz / b4.w;
        vec4 bc = projectionMatrix * vec4( b, 1.0 );
        vBoss = vec3( bc.xy / max( bc.w, 1e-3 ), bc.w > 0.0 ? uBossR * projectionMatrix[ 1 ][ 1 ] / ( deep ? max( - b.z, 1.0 ) : 1.0 ) : 0.0 );
        // Smoke that stands behind the boss is hidden by the boss itself: the room is kept only before it.
        vBefore = 1.0 - smoothstep( 0.0, ${C.bossBehind.toFixed(1)}, ( - c.z ) - ( - b.z ) );
        // A column stands on the far side of the boss: one whose foot is nearer the lens than the boss is not drawn.
        vec4 f4 = modelViewMatrix * vec4( aFoot, 1.0 );
        vFar = uBossR > 0.0 ? smoothstep( ${C.farSide[0].toFixed(1)}, ${C.farSide[1].toFixed(1)}, ( - f4.z / f4.w ) - ( - b.z ) ) : 1.0;
        // The arrow in the picture: nothing of the smoke over it.
        vec4 a4 = modelViewMatrix * vec4( uArrow, 1.0 );
        vec3 ar = a4.xyz / a4.w;
        vec4 ac = projectionMatrix * vec4( ar, 1.0 );
        vArrow = vec3( ac.xy / max( ac.w, 1e-3 ), ac.w > 0.0 ? uArrowR * projectionMatrix[ 1 ][ 1 ] / ( deep ? max( - ar.z, 1.0 ) : 1.0 ) : 0.0 );
        // Only smoke that stands between the lens and the arrow is in its way; what stands behind it is hidden by it.
        vArrowBefore = 1.0 - smoothstep( 0.0, ${C.arrowBehind.toFixed(1)}, ( - c.z ) - ( - ar.z ) );
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uOn, uDim, uGlow, uDay;
      uniform vec4 uLook;
      varying float vStrike;
      varying float vUnder;
      varying vec3 vRib;
      varying float vNear;
      varying vec3 vBoss;
      varying vec3 vArrow;
      varying vec4 vAt;
      varying float vWide;
      varying float vBefore;
      varying float vReach;
      varying float vFar;
      varying float vSquash;
      varying float vArrowBefore;
      ${NOISE}
      float colLobes( vec2 p ) { return 0.66 * abs( 2.0 * lavaNoise( p ) - 1.0 ) + 0.34 * abs( 2.0 * lavaNoise( mat2( 0.6, 0.8, - 0.8, 0.6 ) * p * 2.3 + 7.3 ) - 1.0 ); }
      float colHash( float k, float n ) { return fract( sin( k * 127.1 + n * 311.7 + vRib.z * 74.7 ) * 43758.5453 ); }
      void main() {
        float up = vRib.y;
        // The column is a soft body of smoke whose billows roll upward: two sizes of rolling cloud, the larger as large as
        // the column is wide there. Its outline wanders with the larger and fades out softly: no ruled edge, no teeth.
        float X = vRib.x * vReach;
        // (The roll is added after the measure, not multiplied by it: a measure that changes up the column would otherwise crowd
        // the billows into flat plates, the more so the longer the film has run.)
        float Y = up * uLook.x * vSquash - uTime * uLook.y;
        float cell = clamp( vReach * 0.9, ${C.lump[0].toFixed(1)}, ${C.lump[1].toFixed(1)} );
        vec2 q = vec2( X, Y ) / ( cell * 1.5 ) + vec2( vRib.z * 9.0, 0.0 );
        // Billows, not a twisted rope: round lobes with creases between them (the noise folded at its middle), in two sizes, the
        // second turned so that no grid shows. The outline bulges with each lobe and is notched at each crease.
        float big = colLobes( q );
        float fine = colLobes( mat2( 0.8, - 0.6, 0.6, 0.8 ) * vec2( X, Y ) / ( cell * 0.62 ) + vec2( 3.1 + vRib.z * 5.0, 1.7 ) );
        // Where a billow is lit: its upper side lighter, its under side darker (and lit by the lava at the foot).
        float under = clamp( 0.5 - ( big - colLobes( q + vec2( 0.0, 0.24 ) ) ) * 2.6, 0.0, 1.0 );
        float edge = clamp( ${C.outline[0].toFixed(2)} + ${C.outline[1].toFixed(2)} * big + 0.16 * ( fine - 0.4 ), 0.24, 0.97 );
        float across = abs( vRib.x );
        float rim = across / edge;
        float body = ( 1.0 - smoothstep( edge - ${C.soft.toFixed(2)}, edge, across ) ) * ( 0.84 + 0.16 * fine );
        float thick = mix( uLook.z, uLook.w, smoothstep( 0.0, 0.75, up ) );
        // It has risen as far as the fire has burnt, and thins out at its top.
        float a = clamp( body * thick, 0.0, 1.0 ) * smoothstep( 0.0, 0.012, up ) * ( 1.0 - smoothstep( 1.0 - ${C.top.toFixed(3)}, 1.0, up / max( uOn, 1e-3 ) + ${C.ragged.toFixed(3)} * ( 0.55 - big ) ) ) * step( up, uOn ) * vNear * vFar;
        // Nothing of it across the boss (its helm, its core) nor over the arrow.
        vec2 at = vAt.xy / vAt.w;
        a *= vBoss.z > 0.0 ? mix( 1.0, smoothstep( vBoss.z, vBoss.z * 1.4, length( ( at - vBoss.xy ) * vec2( vWide, 1.0 ) ) ), vBefore ) : 1.0;
        a *= vArrow.z > 0.0 ? mix( 1.0, smoothstep( vArrow.z, vArrow.z * 1.6, length( ( at - vArrow.xy ) * vec2( vWide, 1.0 ) ) ), vArrowBefore ) : 1.0;
        // Nor gap the health bar and its word: ${C.bar[0]} px of the picture clear on every side, gone softly.
        vec2 barOut = max( vec2( ${((ARENA.bar.x0 / PAGE.w) * 2 - 1).toFixed(5)}, ${(1 - (ARENA.bar.y1 / PAGE.h) * 2).toFixed(5)} ) - at, at - vec2( ${((ARENA.bar.x1 / PAGE.w) * 2 - 1).toFixed(5)}, 1.0 ) ) * vec2( ${(PAGE.w / 2).toFixed(1)}, ${(PAGE.h / 2).toFixed(1)} );
        // (Only where a health bar is drawn: the film's boss scene has none while the camera's switch SCREEN.bar is off, and a column that is
        // cut off level under a bar that is not there reads as a stump.)
        a *= ${SCREEN.bar ? `smoothstep( ${C.bar[0].toFixed(1)}, ${C.bar[1].toFixed(1)}, max( barOut.x, barOut.y ) )` : '1.0'};
        if ( a < 0.004 ) discard;
        // A dark core and a lighter edge; each billow a little lighter on its upper side by day. In the room lit by its fires the light
        // comes from below: the under side of every billow is the lighter one, all the way up, in the smoke's own grey.
        // The crease between two billows is in shade, which is what gives the column its lumps.
        float crease = 0.5 + 0.5 * smoothstep( 0.0, 0.32, fine ) * smoothstep( 0.0, 0.2, big );
        vec3 c = mix( vec3( ${C.body[0].toFixed(3)} ), vec3( ${C.body[1].toFixed(3)} ), smoothstep( 0.42, 1.0, rim ) ) * vec3( 1.0, 0.97, 0.98 ) * crease * mix( 1.0 - 0.5 * under, 0.7 + 0.55 * under, uGlow );
        // In the dark room it is still a body of smoke that stands against the sky, not a hole in it: it keeps most of its grey, and
        // the fires of the room warm it a little all the way up.
        c *= ${C.night.toFixed(2)} + ${(1 - C.night).toFixed(2)} * uDim;
        c *= mix( vec3( 1.0 ), vec3( 1.12, 0.99, 0.9 ), uGlow );
        // The lava lights its foot from below over the first fifth of its height: the underside of every billow.
        float foot = 1.0 - smoothstep( 0.0, ${C.lit.toFixed(3)}, up );
        // Only its foot: higher up no orange is left in it, so the column is smoke and not a strip of lit cloth.
        c += vec3( 1.5, 0.42, 0.05 ) * uGlow * foot * foot * ( 0.16 + 0.9 * under * smoothstep( 0.2, 1.0, rim ) );
        // The far stroke lights the flank that faces it, cold: full on the outermost px of the outline toward the stroke and falling inward to
        // nothing by a third of the column's width. The fall is bent by the billows: a swell's side toward the stroke is brighter and carries
        // the light further in, the fold behind it is darker; one large billow and the small ones. It is light on the smoke, not smoke: it is
        // added over the column's own colour, so that it does not fade with the thin outline. Nothing of it under the height where the stroke ends.
        vec3 cold = vec3( 0.0 );
        if ( vStrike != 0.0 ) {
          float sgn = sign( vStrike );
          float faceS = big - colLobes( q + vec2( sgn * 0.22, 0.0 ) );
          vec2 qL = q * ${C.strike.large[0].toFixed(3)} + vec2( 5.3, 2.9 );
          float faceL = colLobes( qL ) - colLobes( qL + vec2( sgn * 0.22, 0.0 ) );
          float face = clamp( 0.5 + 2.6 * mix( faceS, faceL, ${C.strike.large[1].toFixed(3)} ), 0.0, 1.0 );
          float inward = ( edge - vRib.x * sgn ) / ( 2.0 * edge );
          float reach = ${C.strike.across.toFixed(3)} * ( 1.0 + ${C.strike.swell[1].toFixed(3)} * ( face - 0.5 ) * 2.0 );
          float fall = clamp( 1.0 - inward / max( reach, 1e-3 ), 0.0, 1.0 );
          float lit = ${C.strike.power.toFixed(3)} * fall * ( 1.0 + ${C.strike.swell[0].toFixed(3)} * ( face - 0.5 ) * 2.0 * ( 1.0 - fall * fall ) );
          cold = vec3( ${C.strike.cold[0].toFixed(3)}, ${C.strike.cold[1].toFixed(3)}, ${C.strike.cold[2].toFixed(3)} ) * lit * pow( abs( vStrike ), ${C.strike.step.toFixed(3)} ) * ( 1.0 - smoothstep( - ${C.strike.above.toFixed(3)}, ${C.strike.below.toFixed(3)}, vUnder ) ) * smoothstep( 0.0, 0.2, a );
        }
        // The day back: the columns thin out and are gone when the room has cleared.
        a *= 1.0 - uDay;
        gl_FragColor = vec4( c * a + cold * ( 1.0 - uDay ), a );
      }`,
    transparent: true,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    depthWrite: false,
    toneMapped: false,
    fog: false,
    side: THREE.DoubleSide
  }), SCREEN.bar)
  colStuff.uniforms.uLook = { value: new THREE.Vector4(C.tall, C.roll, C.dark[0], C.dark[1]) }
  const colGeo = new THREE.BufferGeometry()
  // Each column's own line at a few heights and its own number (aRib.z), for choosing the one the far stroke lights.
  const colAxis: THREE.Vector3[][] = [], colNumber: number[] = []
  {
    const rungs = RUNGS
    const pos: number[] = [], next: number[] = [], rib: number[] = [], foot: number[] = [], index: number[] = []
    const a = new THREE.Vector3(), b = new THREE.Vector3()
    // A height in the upright room, as the height that the arena's leaning picture stands upright to it.
    const low = (h: number): number => h / (1 + h / EYE)
    const line = (p: { x: number; y: number }, up: number, v: THREE.Vector3): THREE.Vector3 => {
      const k = C.straight * up + (1 - C.straight) * Math.pow(up, C.bend)
      return where(wx(p.x + C.wind[0] * k), wy(p.y + C.wind[1] * k), low(4 + C.tall * up), v)
    }
    C.at.forEach((p, c) => {
      colAxis.push([0.02, 0.05, 0.09, 0.14, 0.2, 0.28, 0.38, 0.5].map((up) => line(p, up, new THREE.Vector3()).clone()))
      colNumber.push(hash(seed, c, 76))
      const from = pos.length / 3
      for (let r = 0; r <= rungs; r++) {
        const up = r / rungs
        line(p, up, a)
        line(p, up + 0.5 / rungs, b)
        for (const sgn of [-1, 1]) {
          pos.push(a.x, a.y, a.z)
          next.push(b.x, b.y, b.z)
          rib.push(sgn, up, hash(seed, c, 76))
          foot.push(wx(p.x), wy(p.y), 0)
        }
        if (r < rungs) index.push(from + r * 2, from + r * 2 + 1, from + r * 2 + 3, from + r * 2, from + r * 2 + 3, from + r * 2 + 2)
      }
    })
    colGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    colGeo.setAttribute('aNext', new THREE.Float32BufferAttribute(next, 3))
    colGeo.setAttribute('aRib', new THREE.Float32BufferAttribute(rib, 3))
    colGeo.setAttribute('aFoot', new THREE.Float32BufferAttribute(foot, 3))
    colGeo.setIndex(index)
  }
  const columns = new THREE.Mesh(colGeo, colStuff)
  columns.name = 'arena-fire-smoke-columns'
  // The far stroke: which column stands nearest it in this very picture. One column only, and none when the stroke stands far from them all.
  // The sky places the stroke's foot in its own room (the object named 'beyond'), unleant, in the low lens: its place is taken from there into the
  // picture, and from there into the columns' own room for their shader.
  const toClip = new THREE.Matrix4(), toOwn = new THREE.Matrix4(), strikeAt = new THREE.Vector3(), pt = new THREE.Vector3()
  let sky: THREE.Object3D | null | undefined
  columns.onBeforeRender = (_r, scene, camera): void => {
    const u = colStuff.uniforms.uStrike!.value as THREE.Vector4, f = farStrikeNow()
    colStuff.uniforms.uStrikeCol!.value = -1
    u.w = 0
    if (!f || f.k <= 0) { colStuff.uniformsNeedUpdate = true; return }
    if (sky === undefined) sky = scene.getObjectByName('beyond') ?? null
    strikeAt.set(wx(f.x), wy(f.y), f.z)
    if (sky) strikeAt.applyMatrix4(sky.matrixWorld)
    toClip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    const wide = camera.projectionMatrix.elements[5]! / camera.projectionMatrix.elements[0]!
    pt.copy(strikeAt).applyMatrix4(toClip)
    const sx = pt.x * wide, sy = pt.y
    strikeAt.applyMatrix4(toOwn.copy(columns.matrixWorld).invert())
    toClip.multiply(columns.matrixWorld)
    let best = -1, least: number = C.strike.near
    colAxis.forEach((line, c) => {
      for (const q of line) {
        pt.copy(q).applyMatrix4(toClip)
        if (pt.z < -1 || pt.z > 1) continue
        const far = Math.hypot(pt.x * wide - sx, pt.y - sy)
        if (far < least) { least = far; best = c }
      }
    })
    if (best >= 0) {
      u.set(strikeAt.x, strikeAt.y, strikeAt.z, f.k)
      colStuff.uniforms.uStrikeCol!.value = colNumber[best]!
    }
    colStuff.uniformsNeedUpdate = true
  }
  columns.frustumCulled = false
  columns.renderOrder = 11.4
  columns.userData.order = 11.4
  columns.visible = false
  standing.add(columns)

  return {
    object: lying,
    standing,
    pose(frame, s, boss, arrow): void {
      const room = roomLightNow()
      const t2 = (frame - CUE.STAGE2) / SCENE.fps
      // The lake stands under the floor once the lava is up, and rises with it.
      // The day back: the lake sinks under the floor again and is gone by a share of the day; the floor's own bed shows in every gap.
      const sinks = smooth(lavaDay.value / LAVA_DAY.lake)
      lake.visible = s.fill > 0.55 && sinks < 1
      lake.position.z = -ARENA.seamDepth + (ARENA.seamDepth - FIRE.lake.under) * smooth((s.fill - 0.55) / 0.45) * (1 - sinks)
      lakeStuff.uniforms.uTime!.value = t2
      lakeStuff.uniforms.uRoom!.value = room
      lakeStuff.uniforms.uCool!.value = s.cool

      // The ring.
      const f = FIRE.ring
      const answers = lavaSurge.value.w > 0 || lavaBeamK.value.y > 0
      flames.visible = t2 > 0 || answers
      scorch.visible = t2 > 0
      scorchStuff.uniforms.uFront!.value = frontAt(frame)
      scorchStuff.uniforms.uRoom!.value = room
      scorchStuff.uniforms.uTime!.value = t2
      if (t2 > 0 || answers) {
        flameStuff.uniforms.uTime!.value = t2 > 0 ? t2 : (frame - CUE.SLAM) / SCENE.fps
        flameStuff.uniforms.uRoom!.value = room
        // The lava's flares (set by the lava before this): where the roar's ring has passed, where the arrow's power-up surges and
        // along the finishing blast, the tongues leap; the last two blow them away from him and from the line.
        for (const g of tongues) {
          const fl = flareAtPlace(wx(g.x), wy(g.y))
          const blownBy = Math.max(g.seam ? fl.surge : 0, fl.beam, fl.wave)
          // The ring of dust bends what burns; it lights nothing.
          const kick = Math.max(g.seam ? fl.ring : 0, g.seam ? fl.surge : 0, fl.beam)
          const more = Math.max(g.seam ? f.roar * fl.ring : 0, g.seam ? f.pulse * fl.surge : 0, f.blast * fl.beam)
          const burn = Math.max(t2 > 0 ? ringAt(frame, g.r, g.stays) : 0, kick) * (1 - LAVA_DULL * s.cool) * (1 - lavaDay.value) * lavaCutAt(wx(g.x), wy(g.y))
          if (burn < f.out || (g.kept && frame >= CUE.DOWN)) {
            m4.makeScale(0, 0, 0)
            flames.setMatrixAt(g.id, m4)
            continue
          }
          const c = slabCarry(g.x, g.y, frame)
          const near = clamp01((g.y - f.barLine) / f.barSoft)
          // Each its own: most are small, a few stand tall.
          const own = hash(seed, g.id, 41), big = own * own
          const high = (f.high[0] + (f.high[1] - f.high[0]) * big) * (0.12 + 0.88 * burn) * (0.35 + 0.65 * near) * (1 + more)
          const wide = Math.max((f.wide[0] + (f.wide[1] - f.wide[0]) * hash(seed, g.id, 42)) * (0.55 + 0.45 * burn) * (1 + f.swells * more), high / f.slim)
          const z = Math.max(c.z, 0)
          // It leans the way the front runs, and with a wind of its own.
          const out = f.lean * (0.3 + 0.7 * burn) * (g.stays && burn < 0.5 ? 0.2 : 1)
          const ox = ((g.x - f.x) / g.r) * out * (1 - blownBy) + fl.awayX * f.blown * blownBy + 0.12 * (hash(seed, g.id, 44) - 0.5), oy = (-(g.y - f.y) / g.r) * out * (1 - blownBy) + fl.awayY * f.blown * blownBy
          const sx = ARENA.leanX - c.x / EYE + ox, sy = ARENA.lean - c.y / EYE + oy
          m4.set(wide, 0, sx * high, c.x + (sx - ox) * z, 0, wide, sy * high, c.y + (sy - oy) * z, 0, 0, high, z, 0, 0, 0, 1)
          flames.setMatrixAt(g.id, m4)
          flames.setColorAt(g.id, tint.setRGB(Math.min(1, 0.35 + burn), hash(seed, g.id, 43), 0))
        }
        flames.instanceMatrix.needsUpdate = true
        if (flames.instanceColor) flames.instanceColor.needsUpdate = true
      }

      // Embers drift up through the whole second round, more of them the more lava there is.
      const tr = (frame - CUE.ROUND2) / SCENE.fps
      embers.visible = tr > 0
      if (tr > 0) {
        const many = clamp01(0.25 + 0.75 * s.fill) * (1 - LAVA_DULL * s.cool) * (1 - lavaDay.value)
        for (let i = 0; i < E.count; i++) {
          const life = E.life[0] + (E.life[1] - E.life[0]) * hash(seed, i, 61)
          const phase = hash(seed, i, 62) * life
          const lap = Math.floor((tr - phase) / life)
          const age = tr - phase - lap * life
          if (tr <= phase || hash(seed, i, 63) > many) {
            m4.makeScale(0, 0, 0)
            embers.setMatrixAt(i, m4)
            continue
          }
          const h1 = hash(seed, i, 64 + lap), h2 = hash(seed, i, 65 + lap)
          const p = emberAt[(i + lap * 17) % E.count]!
          const z = 4 + (E.rise[0] + (E.rise[1] - E.rise[0]) * h1) * age
          const x = p.x + (h2 - 0.5) * 60 + 22 * Math.sin(age * 2.3 + h1 * 6) + 16 * age
          const y = p.y + (h1 - 0.5) * 60 + 18 * Math.cos(age * 1.7 + h2 * 6)
          where(wx(x), wy(y), z, at)
          const r = (E.size[0] + (E.size[1] - E.size[0]) * h2) * (1 - 0.5 * (age / life))
          size.set(r, r, r * 2.2)
          m4.compose(at, turn.identity(), size)
          embers.setMatrixAt(i, m4)
          const glow = smooth(age / 0.2) * Math.pow(1 - age / life, 0.8) * (0.7 + 0.3 * Math.sin(age * 19 + h1 * 9))
          embers.setColorAt(i, tint.setRGB(2.6 * glow, (0.5 + 0.7 * h1) * glow, 0.06 * glow))
        }
        embers.instanceMatrix.needsUpdate = true
        if (embers.instanceColor) embers.instanceColor.needsUpdate = true
      }

      // Smoke and ash roll up from the lake once it spills.
      ash.visible = s.spill > 0.02
      if (ash.visible) {
        ashStuff.uniforms.uDim!.value = roomDimNow()
        ashStuff.uniforms.uTime!.value = t2
        for (let i = 0; i < A.count; i++) {
          const life = A.life * (0.7 + 0.6 * hash(seed, i, 71))
          const phase = hash(seed, i, 72) * life
          const lap = Math.floor((t2 - phase) / life)
          const age = t2 - phase - lap * life
          if (t2 <= phase) {
            m4.makeScale(0, 0, 0)
            ash.setMatrixAt(i, m4)
            continue
          }
          const h1 = hash(seed, i, 73 + lap), h2 = hash(seed, i, 74 + lap)
          const p = ashAt[(i + lap * 11) % A.count]!
          const z = 20 + A.rise * age * (0.7 + 0.6 * h1)
          const x = p.x + (h1 - 0.5) * 120 + 30 * age + 20 * Math.sin(age * 0.9 + h2 * 6)
          const y = p.y + (h2 - 0.5) * 120 + 8 * age
          where(wx(x), wy(y), z, at)
          const r = A.size[0] + (A.size[1] - A.size[0]) * smooth(age / life) * (0.7 + 0.5 * h2)
          size.set(r, r, r * 0.85)
          turn.setFromAxisAngle(zAxis, h1 * 6 + age * 0.25)
          m4.compose(at, turn, size)
          ash.setMatrixAt(i, m4)
          const thick = smooth(age / 0.6) * Math.pow(1 - age / life, 1.1) * clamp01(s.spill * 2.2) * 0.85 * (1 - lavaDay.value)
          ash.setColorAt(i, tint.setRGB(thick, Math.exp(-z / 260) * (1 - LAVA_DULL * s.cool), h2))
        }
        ash.instanceMatrix.needsUpdate = true
        if (ash.instanceColor) ash.instanceColor.needsUpdate = true
      }

      // The columns of smoke stand from the first of the fire and rise with it; once up they stay to the end.
      const risen = clamp01((t2 * C.rise) / C.tall) * clamp01(s.spill * 2.2 + t2 * 0.5)
      columns.visible = t2 > 0 && risen > 0.01
      if (columns.visible) {
        colStuff.uniforms.uTime!.value = t2
        colStuff.uniforms.uBlowK!.value = C.blownBy * lavaBeamK.value.y
        colStuff.uniforms.uOn!.value = risen
        colStuff.uniforms.uDim!.value = roomDimNow()
        colStuff.uniforms.uGlow!.value = (1 - LAVA_DULL * s.cool) * (0.4 + 0.6 * room) * (1 - lavaDay.value)
        if (boss) where(wx(boss.x), wy(boss.y), C.bossHigh, colStuff.uniforms.uBoss!.value as THREE.Vector3)
        colStuff.uniforms.uBossR!.value = boss ? C.boss : 0
        if (arrow) where(wx(arrow.x), wy(arrow.y), 20, colStuff.uniforms.uArrow!.value as THREE.Vector3)
        colStuff.uniforms.uArrowR!.value = arrow ? C.arrow : 0
      }
    },
    dispose(): void {
      lakeGeo.dispose()
      scorchGeo.dispose()
      scorchStuff.dispose()
      lakeStuff.dispose()
      card.dispose()
      flameStuff.dispose()
      embers.geometry.dispose()
      emberStuff.dispose()
      ash.geometry.dispose()
      colGeo.dispose()
      colStuff.dispose()
      ashStuff.dispose()
    }
  }
}
