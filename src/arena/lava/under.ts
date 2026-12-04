import * as THREE from 'three'

// The light the lava throws from below on what stands in the room. Metal takes no light from a sky or a ground, only from
// lamps and from what it mirrors, and the lamps are six for the whole scene; so what should glow from underneath says so
// itself: `underlit(material)` adds the lava's orange to every face that looks toward the middle of the floor or down, strongest at the floor
// and fading with the height. It is for the studio's materials (it reads the studio's own view of the world).
//
// `lavaUnder.value` is set by the lava at every film frame: 0 outside the film and before the seams glow, about 1 when
// the lava stands to the brim in a dark room. At 0 nothing is added, so a picture outside the film is the same to the
// pixel.
export const lavaUnder = { value: 0 }
// How far a body that asks for it is dulled: 0 by day and outside the film, 1 once the room is dark and the lava glows.
export const lavaDull = { value: 0 }
// The film's fill on a body of bright metal: 0 outside the film; in it, the room's own light on the sides of the
// pillars (a low lens sees their sides, which mirror only the studio's dim surroundings and go black).
export const lavaFill = { value: 0 }
// The lava's light on the walls of its channel, for the film: x, how high the lava stands in the channel (px, 0 the floor, below 0 in the
// trench); y, how bright it lights the wall above it (0 outside the film and before there is lava, so nothing is added there).
export const lavaWall = { value: new THREE.Vector2(0, 0) }
// `reach`: over how many px up the wall the lava's light falls to about a third; `line`: how bright the line is where the lava meets the wall;
// `clay`: how far the wall's fine grain gives way to dark clay in rough courses while lava stands in the channel;
// `vein`: how bright the cracks in that clay glow, in stretches, higher up the wall than the lava's own light reaches;
// `plate`: how large the broken pieces of clay between the cracks are (px): the small ones, where a large one is broken once more (in
// stretches, and near the lava), and the large ones.
// `lip`, `soot`: the wall is burnt dark over this many px under its top edge, by this share, so that the cut reads as deep and the glow as coming from below;
// `rough`: how far the clay's relief breaks the light on it; `crack`: how dark a crack in the clay is; `veinUp`: a crack glows only this many
// times `reach` up from the lava (the rest of it is a dark crack, not a bright net).
// `uneven`: that line is not ruled (the sheet critic, sheet 60: "the seam a ruled yellow line"): how fast its width and brightness change
// along the wall (a share of a px), the least of its brightness (the most is as much over 1), and by how many px it rises and falls.
// `flare`: where the roar's ring has just passed the lava's light climbs the wall this many times `reach` farther and is this much
// brighter (the sheet critic, sheet 60: "the fire lights the slab's wall from below").
export const LAVA_WALL = { lit: 1, reach: 6, line: 0.8, uneven: [0.05, 0.3, 3] as readonly [number, number, number], flare: [0.7, 1.1] as readonly [number, number], clay: 0.75, vein: 0.75, plate: [6, 12] as readonly [number, number], lip: 6, soot: 0.85, rough: 0.9, crack: 0.65, veinUp: 1.2 } as const
// Where the fire's front has passed: the middle it ran from (x, y in the room's own measure) and how far out it has come, 0 before it.
export const lavaSoot = { value: new THREE.Vector3(0, 0, 0) }
// The flare of the lava as the roar's shock runs over it: the middle it runs from (x, y in the room's own measure), how far its
// ring has run (px; it runs on past the floor, so what it has passed dies down in its own time) and how strong it is, 0 outside the flare.
export const lavaShock = { value: new THREE.Vector4(0, 0, 0, 0) }
// How wide the bright front of the flare is, and how far behind the front its glow has died to about a third (px).
export const lavaShockBand = { value: new THREE.Vector2(1, 1) }
// How fast that front runs now (px a frame; 0 outside the flare): for what must know how many frames ago it passed a place.
export const lavaShockSpeed = { value: 0 }
// The surge of the lava round the arrow at the power-up: where he stands (x, y), how far it reaches (px) and how strong it is now.
export const lavaSurge = { value: new THREE.Vector4(0, 0, 1, 0) }
// The finishing blast over the lava: its line on the floor (from x, y to x, y), how far to each side the lava flares (px) and how strong it is now.
export const lavaBeamLine = { value: new THREE.Vector4(0, 0, 1, 0) }
export const lavaBeamK = { value: new THREE.Vector2(1, 0) }
// The band beside the finishing cut that is kept free of lava and of its glow once the beam is gone (the Builder, 3:08 PM MT: at the end
// the approved picture rules, a pale floor and one dark scorched band): the cut's line on the floor (from x, y to x, y), inside how many px
// of it nothing of the lava is left, by how many px it is whole again, and how far the band has come (0 not at all, 1 wholly).
export const lavaCutLine = { value: new THREE.Vector4(0, 0, 1, 0) }
export const lavaCutK = { value: new THREE.Vector3(1, 2, 0) }
// How much of the lava is left at a place of the floor (the room's own measure) by that band: 1 outside it, 0 inside it once it has come.
export function lavaCutAt(x: number, y: number): number {
  const l = lavaCutLine.value, k = lavaCutK.value
  if (k.z <= 0) return 1
  const ex = l.z - l.x, ey = l.w - l.y
  const u = Math.min(1, Math.max(0, ((x - l.x) * ex + (y - l.y) * ey) / Math.max(1, ex * ex + ey * ey)))
  const t = Math.min(1, Math.max(0, (Math.hypot(x - l.x - ex * u, y - l.y - ey * u) - k.x) / Math.max(1, k.y - k.x)))
  return 1 - k.z * (1 - t * t * (3 - 2 * t))
}
// The day comes back once the beam is gone (the sky's own value, 0 in the dark room to 1 when the room has cleared; the Builder, about
// 4:05 PM MT: the lava's light and fire die down as the day comes back, and the far ground is pale). Set by the lava at every film frame,
// 0 outside the film.
export const lavaDay = { value: 0 }
// What the day leaves of each: of the soot the fire's front left on the floor, and how wide the one seam that still glows down the middle
// of a channel is (as a share of the channel's half width) and how bright; how dark the stain is that drawn-back lava leaves on the floor;
// and by which share of the day the lake under the floor has sunk out of sight; and how much of a drop's blot the full day takes away; and how far the
// cold lava in a channel takes the floor's seam orange back. A pool in its hole stays (the Builder, 5:41 PM MT: the breaks stay to the end,
// only the glow cools; pools by day are rough grey crust, broken at the edge, with a thin ember rim): `pool` is how far its crust goes to
// daylight grey, `grey` that grey, `piece` the size in px of the pieces its edge breaks into, `broken` how deep they bite into it as a share
// of its half width, `shore` the share of its half width over which the crust lies broken, `ember` how bright the rim of embers is.
// `bed`: the colour of a channel's bed by day; `deep`: how far it falls into shade toward the lip between it and the lens; `lip`: where the bright line on the
// lip begins and is full, as shares of the channel's half width; `rim`: the noise levels between which the rim of embers under a pool's lip comes on (in stretches only); `pits`: how dark the small hollows in a pool's crust are (soft ones: dark blots read as a pattern, not as pits).
// `joint`: by how many px a joint of seams may be wider than half a seam by day.
// `lipSoot`: how much of the soot lip beside a channel the day takes; `edgeGlow`, `edgeReach`: how strongly and over how many px the glowing lip lights the slab's edge beside it; `stainReach`: over how many px from the lip the stain of drawn-back lava fades to about a third; `lit`: the way (in the arena's own x and y, y away from the lens) a lip's wall must face out of its channel to glow: the far lip, a little to the right, as on the approved picture.
export const LAVA_DAY = { soot: 0.15, seam: 0.34, bright: 0.92, stain: 0.12, lake: 0.6, pool: 0.92, marks: 0.94, band: 0.9, bed: [0.17, 0.047, 0.013] as readonly number[], deep: 0.75, lip: [0.6, 0.86] as readonly [number, number], rim: [0.5, 0.74] as readonly [number, number], grey: [0.36, 0.35, 0.34], piece: 34, broken: 0.3, shore: 0.38, ember: 1.25, pits: 0.36, joint: 9, stainReach: 45, lipSoot: 0.85, edgeGlow: 0.3, edgeReach: 5, lit: [0.3, 0.954] as readonly [number, number] } as const
// The lava beside the arrow (the Builder, 12:19 AM MT Dec 1: it may come up earlier there than the cue table gives, so that its surface is
// seen from the film's low lens): where he is (the room's own measure), within how many px, and how full the channels stand there. The
// level is the table's wherever that is higher, and everywhere else. Set by the lava at every film frame; w is 0 outside the film.
export const lavaNear = { value: new THREE.Vector4(0, 0, 1, 0) }
// The share of the reach within which the higher level is whole; from there it eases to the table's level at the reach (the Builder,
// 1:02 AM MT Dec 1: the full stretch must not end in a step; the level and the brightness ease over at least two slab lengths).
export const LAVA_NEAR_WHOLE = 0.12
// The same rule for a place, as the stuffs have it in LAVA_NEAR_GLSL.
export function fillNear(x: number, y: number, fill: number): number {
  const n = lavaNear.value
  if (n.w <= fill) return fill
  const k = Math.min(1, Math.max(0, (n.z - Math.hypot(x - n.x, y - n.y)) / ((1 - LAVA_NEAR_WHOLE) * n.z)))
  return fill + (n.w - fill) * k * k * (3 - 2 * k)
}
export const LAVA_NEAR_GLSL = /* glsl */ `
float lavaFillNear( vec4 nearBy, vec2 at, float fill ) {
  if ( nearBy.w <= fill ) return fill;
  return mix( fill, nearBy.w, 1.0 - smoothstep( ${LAVA_NEAR_WHOLE.toFixed(2)} * nearBy.z, nearBy.z, length( at - nearBy.xy ) ) );
}
`
// The channel beside the arrow lights what stands beside it (the Builder, 12:19 AM MT Dec 1: a warm bounce on the near side of the
// arrow, on the rocks and on the foot of the pillar, strongest low down, falling off quickly). `lavaBounceLine`: the stretch of the
// channel's middle line that throws it, from (x, y) to (z, w), the room's own measure; `lavaBounceK`: how strong (0 outside the film, and
// nothing is added then) and how far under the floor's face the lava stands there. Set by the lava at every film frame.
export const lavaBounceLine = { value: new THREE.Vector4(0, 0, 1, 0) }
export const lavaBounceK = { value: new THREE.Vector2(0, 0) }
// `reach`: by how many px from the lava the light falls to about a third; `wrap`: how much of it a face turned sideways to the lava
// still takes; `colour`: the light; `tint`: what it leaves of a bright body's own colour where it falls at full strength (a white body
// cannot be lit brighter, so it is warmed); `stretch`: how long the stretch of channel is, px; `over`, `wrapOver`: for such a bright body
// the light is taken from so many px over the lava and wraps this far, so that the top of a body lying flat takes it on its near side.
// `cut`: from the first of these px off the stretch the light thins, and at the second it is none at all: a body that far from the lava is
// drawn as it was, to the pixel. `high`: for the plate at a pillar's foot (src/arena/props.ts) the light is taken from so many px over
// the lava: the hot air over the channel glows, and the top of the low plate beside it takes that on the side toward the channel,
// falling off across it (the Builder, 1:27 AM MT Dec 1: it must land on the foot of the pillar). What is underlit takes it from the
// lava's own level, as before: only a face that looks at the channel, so that a stone keeps its grey.
export const LAVA_BOUNCE = { reach: 70, wrap: 0.15, high: 28, over: 30, wrapOver: 0.3, colour: [1, 0.36, 0.06] as readonly number[], tint: [1, 0.56, 0.25] as readonly number[], stretch: 360, cut: [140, 245] as readonly [number, number] } as const
// The river's own light (the Builder, 1:27 AM MT Dec 1: "light that belongs to the river: a band along the near bank that is strongest
// beside the bright thread and dimmer beside the rafts, and that moves with them; and it must land on the things that stand there").
// What the river itself is drawn from, kept in one place so that its light is read off the same numbers: `speed`, px a second its rafts
// drift; `thread`, how far from the middle its fastest thread wanders (share of the half width); `wander`, `crowd`, `swell`: how quickly
// along the channel the thread wanders, the rafts crowd and thin, and the melt swells (per px; the swell also per second); `row`: the
// thread's own row of the noise. `light`: the least of the light beside a crowd of rafts, how much more the open melt gives, the least
// at the bank the thread is farthest from, how much more at the bank it runs along; `even`: what the light comes to on the average, so
// that a body takes as much of it as before, more here and less there.
export const LAVA_RIVER = { speed: 64, thread: 0.42, wander: 0.007, crowd: 0.0065, swell: [0.009, 0.27] as readonly [number, number], row: 29.9, light: [0.22, 0.78, 0.7, 0.6] as readonly number[], even: 0.6 } as const
// Where along its channel the stretch that lights a body begins and ends (px along the seam) and the lava's own time, s. Set by the lava.
export const lavaRiverWay = { value: new THREE.Vector3(0, 1, 0) }
// The same noise the lava is drawn with, under its own names (a material of the studio has none).
export const LAVA_RIVER_GLSL = /* glsl */ `
float lavaRvHash( vec2 p ) { p = fract( p * vec2( 123.34, 456.21 ) ); p += dot( p, p + 45.32 ); return fract( p.x * p.y ); }
float lavaRvNoise( vec2 p ) {
  vec2 i = floor( p ), f = fract( p );
  f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( lavaRvHash( i ), lavaRvHash( i + vec2( 1.0, 0.0 ) ), f.x ), mix( lavaRvHash( i + vec2( 0.0, 1.0 ) ), lavaRvHash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );
}
// Where the fastest thread runs so far along the channel: -1 at one bank, 1 at the other.
float lavaRiverThread( float way ) { return 2.0 * lavaRvNoise( vec2( way * ${LAVA_RIVER.wander.toFixed(4)}, ${LAVA_RIVER.row.toFixed(1)} ) ) - 1.0; }
// How crowded the rafts are at a place that drifts with them (go: px along the channel less what they have drifted): 0 few, 1 many.
float lavaRiverCrowd( float go ) { return lavaRvNoise( vec2( go * ${LAVA_RIVER.crowd.toFixed(4)}, 4.0 ) ); }
float lavaRiverSwell( float way, float time ) { return lavaRvNoise( vec2( way * ${LAVA_RIVER.swell[0].toFixed(4)} - time * ${LAVA_RIVER.swell[1].toFixed(2)}, 7.0 ) ); }
// How much light the river gives off toward the bank on \`side\` (1 or -1) so far along it: most beside open melt with the thread at
// that bank, least beside a crowd of rafts with the thread at the other. It drifts down the channel with the rafts.
float lavaRiverLight( float way, float side, float time ) {
  float melt = 1.0 - smoothstep( 0.3, 0.7, lavaRiverCrowd( way - ${LAVA_RIVER.speed.toFixed(1)} * time ) );
  float beside = 0.5 + 0.5 * side * lavaRiverThread( way );
  return ( ${LAVA_RIVER.light[0].toFixed(2)} + ${LAVA_RIVER.light[1].toFixed(2)} * melt ) * ( ${LAVA_RIVER.light[2].toFixed(2)} + ${LAVA_RIVER.light[3].toFixed(2)} * beside ) * ( 0.85 + 0.3 * lavaRiverSwell( way, time ) );
}
`
// How much of it falls on a point `at` of a face that looks along `nrm` (both in the room's own measure): 0 to about 1.
// `up`: how far over the lava the light is taken to come from (the hot air over a channel glows too: a body that lies flat beside it
// takes that on its top); `wrap`: how much of it a face turned sideways to it still takes.
export const LAVA_BOUNCE_GLSL = LAVA_RIVER_GLSL + /* glsl */ `
uniform vec4 lavaBounceLine;
uniform vec2 lavaBounceK;
uniform vec3 lavaRiverWay;
float lavaBounce( vec3 at, vec3 nrm, float up, float wrap ) {
  if ( lavaBounceK.x <= 0.0 ) return 0.0;
  vec2 e = lavaBounceLine.zw - lavaBounceLine.xy;
  float u = clamp( dot( at.xy - lavaBounceLine.xy, e ) / max( dot( e, e ), 1.0 ), 0.0, 1.0 );
  vec3 to = vec3( lavaBounceLine.xy + e * u, lavaBounceK.y + up ) - at;
  float away = length( to );
  // Toward its two ends the stretch gives less, so that it has no end that shows.
  float ends = 1.0 - ( 2.0 * u - 1.0 ) * ( 2.0 * u - 1.0 );
  // It is the river's light: more of it beside the open melt and the thread, less beside the rafts, and it drifts with them.
  float side = e.x * ( at.y - lavaBounceLine.y ) - e.y * ( at.x - lavaBounceLine.x ) < 0.0 ? -1.0 : 1.0;
  float river = lavaRiverLight( mix( lavaRiverWay.x, lavaRiverWay.y, u ), side, lavaRiverWay.z ) / ${LAVA_RIVER.even.toFixed(2)};
  return lavaBounceK.x * river * ends * max( 0.0, wrap + ( 1.0 - wrap ) * dot( nrm, to / max( away, 1e-3 ) ) ) * exp( - max( away - 12.0, 0.0 ) / ${LAVA_BOUNCE.reach.toFixed(1)} ) * ( 1.0 - smoothstep( ${LAVA_BOUNCE.cut[0].toFixed(1)}, ${LAVA_BOUNCE.cut[1].toFixed(1)}, away ) );
}
`
// For a bright body that is not underlit (the arrow's white enamel): it is warmed where the channel's light falls on it, and takes a
// little of the light itself. With no film frame `lavaBounceK.x` is 0 and the body is drawn as it was, to the pixel.
export function bounced<T extends THREE.MeshStandardMaterial>(material: T, strength = 1.35, over: number = LAVA_BOUNCE.over, wrap: number = LAVA_BOUNCE.wrapOver): T {
  const before = material.onBeforeCompile
  const key = material.customProgramCacheKey
  const t = LAVA_BOUNCE.tint.map((v) => v.toFixed(3)).join(', '), c = LAVA_BOUNCE.colour.map((v) => (v * 0.35).toFixed(3)).join(', ')
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer)
    shader.uniforms.lavaBounceLine = lavaBounceLine
    shader.uniforms.lavaBounceK = lavaBounceK
    shader.uniforms.lavaRiverWay = lavaRiverWay
    shader.fragmentShader = LAVA_BOUNCE_GLSL + shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `\tif ( lavaBounceK.x > 0.0 ) {
\t\tfloat lavaB = min( 1.0, ${strength.toFixed(3)} * lavaBounce( ( wjaViewInverse * vec4( - vViewPosition, 1.0 ) ).xyz, normalize( mat3( wjaViewInverse ) * normal ), ${over.toFixed(1)}, ${wrap.toFixed(2)} ) );
\t\toutgoingLight = outgoingLight * mix( vec3( 1.0 ), vec3( ${t} ), lavaB ) + vec3( ${c} ) * lavaB;
\t}
#include <opaque_fragment>`
    )
  }
  material.customProgramCacheKey = () => `${key.call(material)}-lava-bounced-${strength}-${over}-${wrap}`
  return material
}

// What a stuff of lava needs to flare by all three, to leave the band beside the cut, and to be seen by the day that comes back.
export const flareUniforms = (): Record<string, THREE.IUniform> => ({ uNear: lavaNear, uShock: lavaShock, uShockBand: lavaShockBand, uSurge: lavaSurge, uBeamLine: lavaBeamLine, uBeamK: lavaBeamK, uCutLine: lavaCutLine, uCutK: lavaCutK, uDay: lavaDay })
// The rings of dust that run out from the arrow's feet now (the room's own measure): what they pass bends away from him.
let waveList: { x: number; y: number; r: number; k: number }[] = []
let waveBand = 1
export const setWaves = (list: { x: number; y: number; r: number; k: number }[], band: number): void => { waveList = list; waveBand = Math.max(1, band) }
// How far the lava flares at a place of the floor now (the room's own measure), as the stuffs see it: for what is posed by hand.
export function flareAtPlace(x: number, y: number): { ring: number; surge: number; beam: number; wave: number; awayX: number; awayY: number } {
  const s = lavaShock.value, band = lavaShockBand.value, g = lavaSurge.value, l = lavaBeamLine.value, k = lavaBeamK.value
  const gone = s.z - Math.hypot(x - s.x, y - s.y)
  const ring = s.w > 0 && gone >= 0 ? s.w * (0.5 * Math.exp(-gone / band.x) + 0.5 * Math.exp(-gone / band.y)) : 0
  let surge = 0, beam = 0, awayX = 0, awayY = 0
  if (g.w > 0) {
    const d = Math.hypot(x - g.x, y - g.y), u = Math.min(1, Math.max(0, (d - 0.3 * g.z) / (0.7 * g.z)))
    surge = g.w * (1 - u * u * (3 - 2 * u))
    if (d > 1) { awayX = (x - g.x) / d; awayY = (y - g.y) / d }
  }
  if (k.y > 0) {
    const ex = l.z - l.x, ey = l.w - l.y
    const u = Math.min(1, Math.max(0, ((x - l.x) * ex + (y - l.y) * ey) / Math.max(1, ex * ex + ey * ey)))
    const dx = x - l.x - ex * u, dy = y - l.y - ey * u, d = Math.hypot(dx, dy)
    beam = k.y * Math.exp(-d / k.x)
    if (beam > surge && d > 1) { awayX = dx / d; awayY = dy / d }
  }
  // A ring of dust that passes: for the frames its front is here it blows what stands here away from him, over all else.
  let wave = 0
  for (const w of waveList) {
    const dx = x - w.x, dy = y - w.y, d = Math.hypot(dx, dy)
    const gone = w.r - d
    const here = gone < 0 ? Math.max(0, 1 + gone / (0.35 * waveBand)) : Math.exp(-gone / waveBand)
    if (w.k * here > wave && d > 1) { wave = w.k * here; if (wave > Math.max(surge, beam)) { awayX = dx / d; awayY = dy / d } }
  }
  return { ring, surge, beam, wave, awayX, awayY }
}
// For a stuff of lava: how far it flares at a place of the floor, 0 to 1. Nothing where the ring has not come yet.
export const FLARE_GLSL = /* glsl */ `
uniform vec4 uNear;
${LAVA_NEAR_GLSL}
uniform vec4 uShock;
uniform vec2 uShockBand;
uniform vec4 uSurge;
uniform vec4 uBeamLine;
uniform vec2 uBeamK;
uniform vec4 uCutLine;
uniform vec3 uCutK;
uniform float uDay;
// How much of the lava is left here by the band beside the finishing cut: 1 outside it, 0 inside it once it has come.
float lavaCut( vec2 at ) {
  if ( uCutK.z <= 0.0 ) return 1.0;
  vec2 e = uCutLine.zw - uCutLine.xy;
  float u = clamp( dot( at - uCutLine.xy, e ) / max( dot( e, e ), 1.0 ), 0.0, 1.0 );
  return 1.0 - uCutK.z * ( 1.0 - smoothstep( uCutK.x, uCutK.y, length( at - uCutLine.xy - e * u ) ) );
}
float lavaFlare( vec2 at ) {
  float f = 0.0;
  float gone = uShock.z - length( at - uShock.xy );
  if ( gone >= 0.0 ) f = uShock.w * ( 0.5 * exp( - gone / uShockBand.x ) + 0.5 * exp( - gone / uShockBand.y ) );
  if ( uSurge.w > 0.0 ) f = max( f, uSurge.w * ( 1.0 - smoothstep( 0.3 * uSurge.z, uSurge.z, length( at - uSurge.xy ) ) ) );
  if ( uBeamK.y > 0.0 ) {
    vec2 e = uBeamLine.zw - uBeamLine.xy;
    float u = clamp( dot( at - uBeamLine.xy, e ) / max( dot( e, e ), 1.0 ), 0.0, 1.0 );
    f = max( f, uBeamK.y * exp( - length( at - uBeamLine.xy - e * u ) / uBeamK.x ) );
  }
  return f;
}
`

// The film's wound lights (the wreck helper's `woundLights(frame)`: the hot cores of holes, the trench, the slam's cracks), for a body
// that asks for them: where each stands (x, y in the room's own measure, z above the floor, and its reach) and its light. `n` is 0
// outside the film, and then nothing is added.
export const WOUND_LAMPS = 6
export const woundLamps = {
  n: { value: 0 },
  at: { value: Array.from({ length: WOUND_LAMPS }, () => new THREE.Vector4(0, 0, 0, 1)) },
  rgb: { value: Array.from({ length: WOUND_LAMPS }, () => new THREE.Vector3(0, 0, 0)) }
}

// What goes of the lava's heat, its fires and its light when it has died down after the finishing beam (0 nothing, 1 all of it).
export const LAVA_DULL = 0.9

export const UNDER = {
  colour: [1, 0.34, 0.05] as const,
  // Up to what height above the floor the glow falls to about a third, in page pixels.
  reach: 80,
  strength: 0.85,
  // How dull the pillars' metal goes once the lava is up (1 would leave it as bright as by day).
  pillarDark: 0.8,
  // How far the brushing of a dulled body is calmed.
  smooth: 0.3,
  // How far what lights a dulled body is pulled to grey (it is metal: the fire may not turn it brown).
  grey: 0.86,
  // Soot at the foot where the fire has passed: how dark, and up to what height, px.
  soot: 0.72, sootHigh: 52,
  // The colour of the room's light on the sides of a body of bright metal by day; and the share of it left at dusk.
  fill: [0.5, 0.52, 0.55] as readonly number[], fillAtDusk: 0.1,
  // What is left of the room's light on a dulled body once the room is dark: on its top, and on its sides. The lava and the boss's core stay brighter than any pillar.
  topAtDusk: 0.3, sideAtDusk: 0.62,
  // How much of the film's wound lights the standing pillars take.
  wounds: 0.9,
  // A faceted stone (a body with one normal to a face): warm light lies on each of its faces as one flat colour, the lava's own and that
  // of the lamps beside it alike (the Builder, 1:27 AM MT Dec 1: "Let the warmth fall off across each face and leave grey in it"). What
  // of a face's light is warmer than grey is whole low on the stone and falls to `top` of itself toward its top, between the two heights
  // of `span` (from the stone's middle, in its own size: a stone's corners stand up to 0.64 of that over and under its middle); what goes
  // stays as grey light, `grey` of its brightness. From above the lens sees the upper half of a stone, so the fall lies mostly there.
  facet: { span: [-0.2, 0.62] as readonly [number, number], top: 0.12, grey: 0.6 }
} as const

// `dark` below 1 also dulls the body as the lava rises (1 leaves it alone): bright brushed metal beside fire takes the
// fire's yellow over its whole face and reads as wood; a darker body keeps the glow to the side that faces the lava.
// `wounds` above 0: the body also takes the film's wound lights, times that much.
export function underlit<T extends THREE.MeshStandardMaterial>(material: T, reach: number = UNDER.reach, strength: number = UNDER.strength, dark: number = 1, wounds: number = 0): T {
  const before = material.onBeforeCompile
  const key = material.customProgramCacheKey
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer)
    shader.uniforms.lavaUnder = lavaUnder
    shader.uniforms.lavaDull = lavaDull
    shader.uniforms.lavaSoot = lavaSoot
    shader.uniforms.lavaFill = lavaFill
    shader.uniforms.lavaBounceLine = lavaBounceLine
    shader.uniforms.lavaBounceK = lavaBounceK
    shader.uniforms.lavaRiverWay = lavaRiverWay
    const c = UNDER.colour.map((v) => (v * strength).toFixed(4)).join(', ')
    if (wounds > 0) { shader.uniforms.woundN = woundLamps.n; shader.uniforms.woundAt = woundLamps.at; shader.uniforms.woundRgb = woundLamps.rgb }
    const woundTerm = wounds > 0 ? `
	if ( woundN > 0 ) {
		vec3 woundNrm = normalize( mat3( wjaViewInverse ) * normal );
		vec3 woundP = ( wjaViewInverse * vec4( - vViewPosition, 1.0 ) ).xyz;
		vec3 woundSum = vec3( 0.0 );
		for ( int i = 0; i < ${WOUND_LAMPS}; i ++ ) {
			if ( i >= woundN ) break;
			vec3 woundTo = woundAt[ i ].xyz - woundP;
			float woundFar = length( woundTo );
			float woundFall = max( 0.0, 1.0 - woundFar / woundAt[ i ].w );
			// A face takes it by how squarely it looks at the wound; a little wraps round, as light off a bright floor does.
			float woundFace = max( 0.0, 0.25 + 0.75 * dot( woundNrm, woundTo / max( woundFar, 1e-3 ) ) );
			woundSum += woundRgb[ i ] * woundFall * woundFall * woundFace;
		}
		lavaGlowV += woundSum * ${wounds.toFixed(3)};
		totalEmissiveRadiance += woundSum * ${wounds.toFixed(3)};
	}` : ''
    let frag = shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>${woundTerm}
	if ( lavaUnder > 0.0 ) {
		vec3 lavaN = normalize( mat3( wjaViewInverse ) * normal );
		vec3 lavaP = ( wjaViewInverse * vec4( - vViewPosition, 1.0 ) ).xyz;
		float lavaZ = max( 0.0, lavaP.z );
		// Only the side that faces the lava takes its light: the side that looks toward the middle of the floor, where the seams, the lake and the fire are; and whatever looks down.
		float lavaSide = max( 0.0, dot( normalize( lavaN.xy + vec2( 1e-4 ) ), normalize( - lavaP.xy + vec2( 1e-4 ) ) ) ) * ( 1.0 - abs( lavaN.z ) );
		float lavaDown = max( - lavaN.z, 0.0 );
		vec3 lavaOwn = vec3( ${c} ) * lavaUnder * ( 0.06 * ( 1.0 - max( lavaN.z, 0.0 ) ) + 0.94 * max( lavaSide * lavaSide, lavaDown ) ) * exp( - lavaZ / ${reach.toFixed(1)} );
		lavaGlowV += lavaOwn;
		totalEmissiveRadiance += lavaOwn;
		// Soot at the foot where the fire's front has passed.
		if ( lavaSoot.z > 0.0 && distance( lavaP.xy, lavaSoot.xy ) < lavaSoot.z ) lavaSootV = ${UNDER.soot.toFixed(3)} * ( 1.0 - smoothstep( 0.0, ${UNDER.sootHigh.toFixed(1)}, lavaZ ) ) * ( 1.0 - abs( lavaN.z ) );
	}` + `
	if ( lavaBounceK.x > 0.0 ) {
		// The channel beside the arrow: its light on the side of this body that faces it.
		vec3 lavaBounced = vec3( ${LAVA_BOUNCE.colour.map((v) => (v * strength).toFixed(4)).join(', ')} ) * lavaBounce( ( wjaViewInverse * vec4( - vViewPosition, 1.0 ) ).xyz, normalize( mat3( wjaViewInverse ) * normal ), 0.0, ${LAVA_BOUNCE.wrap.toFixed(2)} );
		lavaGlowV += lavaBounced;
		totalEmissiveRadiance += lavaBounced;
	}`
    )
    if (dark < 1) {
      // A body of bright metal: darker as the room darkens, its brushing a little calmer, and it stays metal: what lights
      // it (the fire, the jets' lamps) may not turn it brown, so everything but the lava's own glow is pulled to grey.
      frag = frag
        .replace('#include <color_fragment>', `#include <color_fragment>\n\tif ( lavaDull > 0.0 ) diffuseColor.rgb *= mix( 1.0, ${dark.toFixed(3)}, lavaDull );`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n\tif ( lavaDull > 0.0 ) normal = normalize( mix( normal, nonPerturbedNormal, ${UNDER.smooth.toFixed(3)} * lavaDull ) );`)
        .replace(
          '#include <opaque_fragment>',
          `	if ( lavaUnder > 0.0 || lavaFill > 0.0 ${wounds > 0 ? '|| woundN > 0 ' : ''}) {
		vec3 lavaLit = max( outgoingLight - lavaGlowV, vec3( 0.0 ) );
		if ( lavaUnder > 0.0 ) lavaLit = mix( lavaLit, vec3( dot( lavaLit, vec3( 0.2126, 0.7152, 0.0722 ) ) ), ${UNDER.grey.toFixed(3)} );
		if ( lavaDull > 0.0 ) lavaLit *= mix( 1.0, mix( ${UNDER.sideAtDusk.toFixed(3)}, ${UNDER.topAtDusk.toFixed(3)}, max( normalize( mat3( wjaViewInverse ) * normal ).z, 0.0 ) ), lavaDull );
		// The room's light on its sides: brushed metal, brightest toward the key at the upper left, with one narrow highlight.
		vec3 fillN = normalize( mat3( wjaViewInverse ) * normal );
		float fillKey = 0.5 + 0.5 * dot( fillN, vec3( -0.552, 0.451, 0.702 ) );
		vec3 fillV = vec3( ${UNDER.fill.map((v) => v.toFixed(3)).join(', ')} ) * lavaFill * ( 1.0 - abs( fillN.z ) ) * ( 0.3 + 0.7 * fillKey * fillKey + 0.55 * pow( fillKey, 14.0 ) );
		outgoingLight = ( lavaLit + fillV ) * ( 1.0 - lavaSootV ) + lavaGlowV;
	}
#include <opaque_fragment>`
        )
    }
    // A faceted body: the warmth falls off up each face and leaves grey. Only while the lava lights it: at any other time it is drawn as it
    // was. How high on the body a place is, is measured on the body itself (from its middle, in its own size), so that a small stone has
    // the same fall across its faces as a large one.
    if (shader.vertexShader.includes('#include <project_vertex>')) {
      shader.vertexShader = 'varying float vFacetUp;\n' + shader.vertexShader.replace(
        '#include <project_vertex>',
        `#include <project_vertex>
#ifdef FLAT_SHADED
\tmat4 facetM = modelMatrix;
#ifdef USE_INSTANCING
\tfacetM = modelMatrix * instanceMatrix;
#endif
\tvFacetUp = ( ( facetM * vec4( transformed, 1.0 ) ).z - facetM[ 3 ].z ) / max( length( facetM[ 0 ].xyz ), 1e-3 );
#endif`
      )
      frag = 'varying float vFacetUp;\n' + frag.replace(
        '#include <opaque_fragment>',
        `#ifdef FLAT_SHADED
\tif ( lavaUnder > 0.0 || lavaBounceK.x > 0.0 ) {
\t\tfloat facetCool = min( outgoingLight.r, min( outgoingLight.g, outgoingLight.b ) );
\t\tvec3 facetWarm = outgoingLight - vec3( facetCool );
\t\tfloat facetKeep = mix( 1.0, ${UNDER.facet.top.toFixed(2)}, smoothstep( ${UNDER.facet.span[0].toFixed(2)}, ${UNDER.facet.span[1].toFixed(2)}, vFacetUp ) );
\t\toutgoingLight = vec3( facetCool ) + facetWarm * facetKeep + vec3( ${UNDER.facet.grey.toFixed(2)} * dot( facetWarm, vec3( 0.2126, 0.7152, 0.0722 ) ) ) * ( 1.0 - facetKeep );
	}
#endif
#include <opaque_fragment>`
      )
    }
    if (wounds > 0) frag = `uniform int woundN;\nuniform vec4 woundAt[ ${WOUND_LAMPS} ];\nuniform vec3 woundRgb[ ${WOUND_LAMPS} ];\n` + frag
    shader.fragmentShader = 'uniform float lavaUnder;\nuniform float lavaDull;\nuniform vec3 lavaSoot;\nuniform float lavaFill;\nvec3 lavaGlowV = vec3( 0.0 );\nfloat lavaSootV = 0.0;\n' + LAVA_BOUNCE_GLSL + frag
  }
  material.customProgramCacheKey = () => `${key.call(material)}-lava-under-5-${reach}-${strength}-${dark}-${wounds}`
  return material
}
