// The ground of the arena: the ceramic page as nine slabs with chamfered edges, the seams that glow from below, the socket the button left, and the cracks that race over the page before it splits.
import * as THREE from 'three'
import { materials } from '../shell/materials'
import { merge, outlineOf, profile, sweep, translate, type ProfilePoint } from '../shell/solids'
import { crackHalf, crackTime, rnd, seamLight, seamOpen } from './change'
import type { SlabParts } from './lava/bodies'
import { LAVA_NEAR_GLSL, LAVA_WALL, lavaNear, lavaShock, lavaShockBand, lavaWall } from './lava/under'
import { ARENA, CRACK_DISTANCE, PAGE, SEAMS, SLABS, inset, type Pt, type Slab } from './layout'
import { SCORCH } from './scorch'
import { PART, whole, type Steps } from '../boss/slices'
import { filmFrameNow } from '../boss/film/cues'

const wx = (x: number): number => x - PAGE.w / 2
const wy = (y: number): number => PAGE.h / 2 - y

// Noise for the surfaces, the same in every one of the arena's shaders: a number per cell, the same smoothed, and the slow unevenness of the seams' light along the ground (0 to 1, by the place in px from the middle of the page).
const NOISE = 'float arenaHash( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }\nfloat arenaVal( vec2 p ) { vec2 i = floor( p ); vec2 f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( arenaHash( i ), arenaHash( i + vec2( 1.0, 0.0 ) ), f.x ), mix( arenaHash( i + vec2( 0.0, 1.0 ) ), arenaHash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y ); }\nfloat arenaUneven( vec2 w ) { return 0.7 * arenaVal( w / 190.0 + 3.7 ) + 0.3 * arenaVal( w / 61.0 + 11.3 ); }\n'

// The cracks of a channel's wall in the film: how near the edge between two broken pieces of clay a point lies (0 on the edge), whichever way the wall faces.
const WALL_CRACK = 'vec3 arenaHash3( vec3 c ) { return vec3( arenaHash( c.xy + c.z * 17.3 ), arenaHash( c.yz + c.x * 31.7 + 5.0 ), arenaHash( c.zx + c.y * 13.1 + 9.0 ) ); }\nfloat arenaCrack( vec3 p ) { vec3 i = floor( p ); vec3 f = fract( p ); float d1 = 8.0; float d2 = 8.0; for ( int x = -1; x <= 1; x ++ ) for ( int y = -1; y <= 1; y ++ ) for ( int z = -1; z <= 1; z ++ ) { vec3 g = vec3( float( x ), float( y ), float( z ) ); vec3 r = g + arenaHash3( i + g ) - f; float d = dot( r, r ); if ( d < d1 ) { d2 = d1; d1 = d; } else if ( d < d2 ) { d2 = d; } } return sqrt( d2 ) - sqrt( d1 ); }\n'

// The picture the ground reads its wounds from: red soot, green depth of a cut, blue embers, alpha the light from below where a slab is broken through. Three texels to four page px.
export const DAMAGE = { w: 1440, h: 810 }
const SPILL = { w: 960, h: 540 }

// The second picture, as large as the page: what the finishing blast scorches (src/arena/scorch.ts). It is seen at twice the size, so it has a texel to the page px.
export const SCORCHED = { w: 1920, h: 1080 }

// burn: x how far the finishing blast is burnt in (0 to 1), y how hot its embers are. beam: the line of a cold beam over the ground, page px. cold: how strongly the ground answers it, 0 to 1.
export interface Wounds { texture: THREE.DataTexture; data: Uint8Array; time: { value: number }; ember: { value: number }; spill: THREE.DataTexture; seam: { value: number }; scorch: THREE.DataTexture; scorchData: Uint8Array; burn: { value: THREE.Vector2 }; beam: { value: THREE.Vector4 }; cold: { value: number } }

function picture(w: number, h: number): { data: Uint8Array; texture: THREE.DataTexture } {
  const data = new Uint8Array(w * h * 4)
  const texture = new THREE.DataTexture(data, w, h, THREE.RGBAFormat, THREE.UnsignedByteType)
  texture.magFilter = THREE.LinearFilter
  texture.minFilter = THREE.LinearFilter
  texture.wrapS = THREE.ClampToEdgeWrapping
  texture.wrapT = THREE.ClampToEdgeWrapping
  texture.colorSpace = THREE.NoColorSpace
  texture.needsUpdate = true
  return { data, texture }
}

export function* woundsSteps(): Steps<Wounds> {
  const w = picture(DAMAGE.w, DAMAGE.h)
  const sc = picture(SCORCHED.w, SCORCHED.h)
  const spill = yield* spillSteps()
  return { texture: w.texture, data: w.data, time: { value: 0 }, ember: { value: 1 }, spill, seam: { value: 0 }, scorch: sc.texture, scorchData: sc.data, burn: { value: new THREE.Vector2(0, 1) }, beam: { value: new THREE.Vector4(0, 0, 1, 0) }, cold: { value: 0 } }
}

export const makeWounds = (): Wounds => whole(woundsSteps())

// How much of the seams' light falls on the ceramic beside them: 1 at a seam's edge, gone some 40 px away. Made once.
function* spillSteps(): Steps<THREE.DataTexture> {
  const W = SPILL.w, H = SPILL.h
  const data = new Uint8Array(W * H)
  const reach = 30
  // The light comes from below and the picture looks from below: the spill lies a little down the screen.
  const drop = ARENA.lean * ARENA.seamDepth * 0.5, side = -ARENA.leanX * ARENA.seamDepth * 0.5
  let cells = 0
  for (const seam of SEAMS) {
    const p = seam.points
    for (let i = 0; i < p.length - 1; i++) {
      const ax = p[i]!.x + side, ay = p[i]!.y + drop, bx = p[i + 1]!.x + side, by = p[i + 1]!.y + drop
      const i0 = Math.max(0, Math.floor((Math.min(ax, bx) - reach) / 2)), i1 = Math.min(W - 1, Math.ceil((Math.max(ax, bx) + reach) / 2))
      const j0 = Math.max(0, Math.floor((Math.min(ay, by) - reach) / 2)), j1 = Math.min(H - 1, Math.ceil((Math.max(ay, by) + reach) / 2))
      const ex = bx - ax, ey = by - ay, l2 = ex * ex + ey * ey || 1
      for (let j = j0; j <= j1; j++) {
        const y = j * 2 + 1
        for (let k = i0; k <= i1; k++) {
          const x = k * 2 + 1
          const u = Math.max(0, Math.min(1, ((x - ax) * ex + (y - ay) * ey) / l2))
          const d = Math.hypot(x - ax - ex * u, y - ay - ey * u) - ARENA.seamHalf * 0.6
          const v = d <= 0 ? 255 : Math.round(255 * Math.exp(-d / 8))
          const at = (H - 1 - j) * W + k
          if (v > data[at]!) data[at] = v
        }
        cells += i1 - i0 + 1
        if (cells >= PART.cells) {
          cells = 0
          yield
        }
      }
    }
  }
  const t = new THREE.DataTexture(data, W, H, THREE.RedFormat, THREE.UnsignedByteType)
  t.magFilter = THREE.LinearFilter
  t.minFilter = THREE.LinearFilter
  t.colorSpace = THREE.NoColorSpace
  t.needsUpdate = true
  return t
}

// While the beam burns: `fall` is the share of its light that the ground and every body in the room loses, `seam` the share the seams' own light loses, `corridor` the px from the beam's line within which the beam's own blue wash lights the ground instead (it falls off as a bell), `wash` its strength, `burn` how strongly the ground right beside the beam burns blue within `beside` px, `gap` the px from the line within which the ground under the tube stays dark and by which its pool of light is full (the tube is round: its lower rim stands against a dark gap, the pool lies beside it), `lamp` the reach of the beam's lamps over the arena, px.
export const ROOM = { fall: 0.95, corridor: 100, wash: 0.4, burn: 0.3, beside: 70, lamp: 340, seam: 0.9, gap: [80, 190] } as const

// The page's own ceramic, with the wounds read in: the soot darkens it, the cut bends its normal so the light of the site shades the trench, the embers and the light from below shine.
export function woundedCeramic(w: Wounds): THREE.MeshPhysicalMaterial {
  const base = materials().ceramic
  const m = new THREE.MeshPhysicalMaterial()
  m.copy(base)
  const before = base.onBeforeCompile
  m.onBeforeCompile = (shader, renderer) => {
    before.call(base, shader, renderer)
    shader.uniforms.arenaWounds = { value: w.texture }
    shader.uniforms.arenaTime = w.time
    shader.uniforms.arenaEmber = w.ember
    shader.uniforms.arenaSpill = { value: w.spill }
    shader.uniforms.arenaSeam = w.seam
    shader.uniforms.arenaScorch = { value: w.scorch }
    shader.uniforms.arenaBurn = w.burn
    shader.uniforms.arenaBeam = w.beam
    shader.uniforms.arenaCold = w.cold
    shader.vertexShader = 'varying vec2 vArenaUv;\n' + shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n\tvArenaUv = vec2( position.x / ${PAGE.w.toFixed(1)} + 0.5, position.y / ${PAGE.h.toFixed(1)} + 0.5 );`)
    const head = `varying vec2 vArenaUv;\nuniform sampler2D arenaWounds;\nuniform float arenaTime;\nuniform float arenaEmber;\nuniform sampler2D arenaSpill;\nuniform float arenaSeam;\nuniform sampler2D arenaScorch;\nuniform vec2 arenaBurn;\nuniform vec4 arenaBeam;\nuniform float arenaCold;\nfloat arenaDark = 1.0;\nvec3 arenaGlow = vec3( 0.0 );\n${NOISE}`
    const texel = `vec2( ${(1.5 / DAMAGE.w).toFixed(6)}, ${(1.5 / DAMAGE.h).toFixed(6)} )`
    const colour = '#include <color_fragment>'
    const emissive = '#include <emissivemap_fragment>'
    if (!shader.fragmentShader.includes(colour) || !shader.fragmentShader.includes(emissive)) throw new Error('The surface code of this three.js release is not the one the arena was written for')
    const out = '#include <opaque_fragment>'
    if (!shader.fragmentShader.includes(out)) throw new Error('The surface code of this three.js release is not the one the arena was written for')
    shader.fragmentShader = head + shader.fragmentShader.replace(out, `outgoingLight = outgoingLight * arenaDark + arenaGlow;\n${out}`)
      .replace(colour, `${colour}\n\tvec4 arenaW = texture2D( arenaWounds, vArenaUv );\n\tvec4 arenaS4 = texture2D( arenaScorch, vArenaUv );\n\tfloat arenaRev = ( arenaBurn.x <= 0.0 || arenaS4.a <= 0.0 ) ? 0.0 : smoothstep( arenaS4.a - ${SCORCH.cut.toFixed(3)}, arenaS4.a + ${SCORCH.cut.toFixed(3)}, arenaBurn.x * 1.12 );\n\tfloat arenaSoot = arenaS4.r * arenaRev * ( 0.9 + 0.2 * arenaHash( floor( vArenaUv * vec2( ${(PAGE.w * 1.6).toFixed(1)}, ${(PAGE.h * 1.6).toFixed(1)} ) ) ) );\n\tarenaW.r = max( arenaW.r, min( 1.0, arenaSoot ) );\n\tvec2 arenaWp = ( vArenaUv - 0.5 ) * vec2( ${PAGE.w.toFixed(1)}, ${PAGE.h.toFixed(1)} );\n\tdiffuseColor.rgb *= 1.0 + min( 1.0, arenaSeam ) * ( ( arenaHash( floor( arenaWp * 0.9 ) ) - 0.5 ) * 0.03 + ( arenaVal( arenaWp / 9.0 ) - 0.5 ) * 0.018 );\n\tdiffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.2, 0.15, 0.115 ), smoothstep( 0.0, 0.5, arenaW.r ) * 0.85 );\n\tdiffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( 0.03, 0.027, 0.025 ), vec3( 0.21, 0.155, 0.13 ), arenaS4.r * arenaRev * 0.32 * pow( 0.6 * arenaVal( arenaWp / 22.0 ) + 0.4 * arenaVal( arenaWp / 4.0 ), 2.2 ) ), smoothstep( 0.3, 1.0, arenaW.r ) );\n\tfloat arenaHole = smoothstep( 0.56, 0.64, arenaW.a );\n\tdiffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.1, 0.088, 0.082 ), 0.9 * smoothstep( 0.03, 0.36, arenaW.a ) );\n\tdiffuseColor.rgb *= mix( 1.0, 0.45, smoothstep( 0.3, 0.56, arenaW.a ) ) * ( 1.0 - 0.97 * arenaHole );`)
      .replace(emissive, `${emissive}
\t{
\t\tvec2 arenaT = ${texel};
\t\tfloat arenaDx = texture2D( arenaWounds, vArenaUv + vec2( arenaT.x, 0.0 ) ).g - texture2D( arenaWounds, vArenaUv - vec2( arenaT.x, 0.0 ) ).g;
\t\tfloat arenaDy = texture2D( arenaWounds, vArenaUv + vec2( 0.0, arenaT.y ) ).g - texture2D( arenaWounds, vArenaUv - vec2( 0.0, arenaT.y ) ).g;
\t\tvec2 arenaBent = vec2( 0.0 );
\t\tif ( arenaBurn.x > 0.0 ) {
\t\t\t// How the scorched ground slopes: read a texel to either side, so that a lip has a smooth flank at any size.
\t\t\tvec2 arenaV = vec2( ${(1 / SCORCHED.w).toFixed(6)}, ${(1 / SCORCHED.h).toFixed(6)} );
\t\t\tarenaBent = vec2( ( texture2D( arenaScorch, vArenaUv + vec2( arenaV.x, 0.0 ) ).g - texture2D( arenaScorch, vArenaUv - vec2( arenaV.x, 0.0 ) ).g ) * sign( dFdx( vArenaUv.x ) ), ( texture2D( arenaScorch, vArenaUv + vec2( 0.0, arenaV.y ) ).g - texture2D( arenaScorch, vArenaUv - vec2( 0.0, arenaV.y ) ).g ) * sign( dFdy( vArenaUv.y ) ) ) * arenaRev * ${(2 * PAGE.w / SCORCHED.w).toFixed(2)};
\t\t}
\t\tnormal = normalize( normal + vec3( arenaDx + arenaBent.x * ${SCORCH.furrow.relief.toFixed(2)}, arenaDy + arenaBent.y * ${SCORCH.furrow.relief.toFixed(2)}, 0.0 ) * 2.6 );
\t\troughnessFactor = mix( roughnessFactor, 0.95, arenaW.r );
\t\tfloat arenaFlick = 0.76 + 0.24 * sin( arenaTime * 5.0 + vArenaUv.x * 173.0 + sin( vArenaUv.y * 131.0 + arenaTime * 3.1 ) * 2.0 );
\t\tfloat arenaB = arenaW.b * arenaW.b;
\t\ttotalEmissiveRadiance += arenaEmber * mix( vec3( 1.9, 0.36, 0.03 ), vec3( 3.6, 1.7, 0.34 ), arenaB ) * arenaB * arenaFlick;
\t\t// What the finishing blast scorched: its embers, and the glowing edge of the black while it still spreads.
\t\tfloat arenaSb = arenaS4.b * arenaRev * ( 1.0 - arenaHole );
\t\tarenaSb *= arenaSb;
\t\ttotalEmissiveRadiance += arenaBurn.y * mix( vec3( 1.9, 0.36, 0.03 ), vec3( 3.6, 1.7, 0.34 ), arenaSb ) * arenaSb * arenaFlick;
\t\ttotalEmissiveRadiance += vec3( 2.4, 0.8, 0.16 ) * arenaRev * ( 1.0 - arenaRev ) * 4.0 * arenaS4.r * step( arenaBurn.x, 0.999 ) * ( 1.0 - arenaHole );
\t\tif ( arenaCold > 0.0 ) {
\t\t\t// A cold beam over the ground: its light falls off with the distance from its line and takes the colour of the ceramic it falls on.
\t\t\tvec2 arenaP = vec2( vArenaUv.x * ${PAGE.w.toFixed(1)}, ( 1.0 - vArenaUv.y ) * ${PAGE.h.toFixed(1)} );
\t\t\tvec2 arenaE = arenaBeam.zw - arenaBeam.xy;
\t\t\tfloat arenaU = clamp( dot( arenaP - arenaBeam.xy, arenaE ) / max( 1.0, dot( arenaE, arenaE ) ), 0.0, 1.0 );
\t\t\tfloat arenaD = distance( arenaP, arenaBeam.xy + arenaE * arenaU );
\t\t\tfloat arenaNear = exp( - arenaD * arenaD / ${(2 * ROOM.corridor * ROOM.corridor).toFixed(1)} );\n\t\t\tarenaGlow = diffuseColor.rgb * vec3( 0.3, 0.52, 1.25 ) * arenaCold * ${ROOM.wash.toFixed(2)} * arenaNear + vec3( 0.5, 0.72, 1.3 ) * arenaCold * ${ROOM.burn.toFixed(2)} * exp( - arenaD / ${ROOM.beside.toFixed(1)} );\n\t\t\tarenaGlow *= smoothstep( ${ROOM.gap[0].toFixed(1)}, ${ROOM.gap[1].toFixed(1)}, arenaD );\n\t\t\tarenaDark = 1.0 - ${ROOM.fall.toFixed(2)} * min( 1.0, arenaCold );
\t\t}
\t\tif ( arenaW.a > 0.5 ) {
\t\t\t// Where a slab is broken through, the picture looks under its upper left edge: the broken side of the slab shows there as a wall, copper at its top and lit at its foot, and past the wall lies the light itself.
\t\t\tvec2 arenaUp = vec2( ${(-13 / PAGE.w).toFixed(6)}, ${(36 / PAGE.h).toFixed(6)} );
\t\t\tfloat arenaDepth = 1.0;
\t\t\tfloat arenaPrev = arenaW.a;
\t\t\tbool arenaFound = false;
\t\t\tfor ( int i = 1; i <= 8; i ++ ) {
\t\t\t\tfloat arenaA = texture2D( arenaWounds, vArenaUv + arenaUp * ( float( i ) / 8.0 ) ).a;
\t\t\t\tif ( ! arenaFound && arenaA < 0.6 ) {
\t\t\t\t\tarenaDepth = ( float( i - 1 ) + clamp( ( arenaPrev - 0.6 ) / max( 0.001, arenaPrev - arenaA ), 0.0, 1.0 ) ) / 8.0;
\t\t\t\t\tarenaFound = true;
\t\t\t\t}
\t\t\t\tarenaPrev = arenaA;
\t\t\t}
\t\t\tvec2 arenaCell = floor( vArenaUv * vec2( ${(PAGE.w / 1.7).toFixed(1)}, ${(PAGE.h / 1.7).toFixed(1)} ) );
\t\t\tfloat arenaGrain = 0.72 + 0.56 * arenaHash( arenaCell ) * ( 0.6 + 0.4 * arenaHash( vec2( arenaCell.x * 0.25, 7.0 ) ) );
\t\t\tvec3 arenaSide = mix( vec3( 0.13, 0.043, 0.017 ), vec3( 0.62, 0.16, 0.022 ), arenaDepth * arenaDepth ) * arenaGrain;
\t\t\t// The light below is strongest away from the rim of the hole: deep orange under the broken edge, brighter toward the middle.
\t\t\tfloat arenaIn = clamp( ( arenaW.a - 0.62 ) / 0.38, 0.0, 1.0 );
\t\t\tvec3 arenaBelow = mix( vec3( 0.8, 0.15, 0.01 ), vec3( 1.5, 0.52, 0.045 ), smoothstep( 0.08, 1.0, arenaIn ) ) * ( 0.9 + 0.2 * arenaVal( arenaWp / 46.0 ) ) * ( 0.94 + 0.06 * arenaFlick );
\t\t\ttotalEmissiveRadiance += arenaHole * ( arenaFound ? arenaSide : arenaBelow );
\t\t}
\t\tfloat arenaS = texture2D( arenaSpill, vArenaUv ).r;
\t\ttotalEmissiveRadiance += vec3( 0.62, 0.155, 0.023 ) * arenaS * arenaS * arenaSeam * ( 1.0 - arenaW.r ) * mix( 0.5, 1.12, arenaUneven( arenaWp ) );
\t}`)
  }
  m.customProgramCacheKey = () => `${base.customProgramCacheKey()}-arena-wounds`
  return m
}

export interface Build { pos: number[]; nor: number[]; uv: number[]; col: number[] }
export const fresh = (): Build => ({ pos: [], nor: [], uv: [], col: [] })

export function geometryOf(b: Build, colour = false): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(b.nor, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2))
  if (colour) g.setAttribute('color', new THREE.Float32BufferAttribute(b.col, 3))
  return g
}

export type V3 = [number, number, number]
// One triangle, turned so that it faces the way `facing` points.
export function tri(b: Build, a: V3, c: V3, d: V3, facing: V3 | null, colours?: [V3, V3, V3]): void {
  const ux = c[0] - a[0], uy = c[1] - a[1], uz = c[2] - a[2]
  const vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2]
  let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx
  const l = Math.hypot(nx, ny, nz) || 1
  nx /= l
  ny /= l
  nz /= l
  let order: V3[] = [a, c, d]
  let cols = colours
  if (facing && nx * facing[0] + ny * facing[1] + nz * facing[2] < 0) {
    order = [a, d, c]
    if (colours) cols = [colours[0], colours[2], colours[1]]
    nx = -nx
    ny = -ny
    nz = -nz
  }
  order.forEach((p, i) => {
    b.pos.push(p[0], p[1], p[2])
    b.nor.push(nx, ny, nz)
    b.uv.push(p[0] + p[2] * 0.7, p[1] + p[2] * 0.7)
    if (cols) b.col.push(cols[i]![0], cols[i]![1], cols[i]![2])
  })
}

const SLOT_RIM = 9

function slotOutline(insetBy: number): THREE.Vector2[] {
  const o = outlineOf({ kind: 'capsule', w: ARENA.slot.w + SLOT_RIM * 2, h: ARENA.slot.h + SLOT_RIM * 2 }, insetBy, 16)
  const out: THREE.Vector2[] = []
  for (let i = 0; i < o.count; i++) out.push(new THREE.Vector2(wx(ARENA.slot.x) + o.x[i]!, wy(ARENA.slot.y) + o.y[i]!))
  return out
}

// The walls of a seam are dull copper, lit from the bed below: dark at the lip, copper down the wall, glowing at its foot. The bed is the light itself.
const WALL_TOP: V3 = [0.15, 0.052, 0.024]
const WALL_MID: V3 = [0.36, 0.118, 0.045]
const WALL_FOOT: V3 = [0.64, 0.172, 0.028]
const BED: V3 = [1.22, 0.33, 0.034]
const BED_INSET = 2.5
const WALL_SPLIT = 0.7

// The tops of the nine slabs with their bevels, and the walls of the seams below them.
// How far the ceramic runs on past the edge of the page, px: more than the hardest knock of the shake and its roll.
const APRON = 72

// `ranges`: where each slab's vertices lie in the tops and in the walls, and the apron's in the tops; `feet`: the foot of
// each slab's seam wall. The film reads them to draw every slab as a body of its own.
interface SlabRanges { tops: [number, number][]; sides: [number, number][]; apron: [number, number]; feet: Pt[][] }

function* slabsSteps(): Steps<{ tops: THREE.BufferGeometry; walls: THREE.BufferGeometry; bed: THREE.BufferGeometry; ranges: SlabRanges }> {
  const tops = fresh()
  const walls = fresh()
  const bed = fresh()
  const half = ARENA.seamHalf
  // The picture looks a little from below and from the right: what lies deep is seen further down the screen and to the right, so the wall under the upper left lip shows and the bed glows along the lower right lip.
  const deep = -ARENA.seamDepth, sunk = ARENA.lean * deep, sunkX = ARENA.leanX * deep
  const ranges: SlabRanges = { tops: [], sides: [], apron: [0, 0], feet: [] }
  for (const slab of SLABS) {
    const topFrom = tops.pos.length / 3, sideFrom = walls.pos.length / 3
    const top = inset(slab, half + ARENA.chamfer)
    yield
    const lip = inset(slab, half + 0.6)
    yield
    const foot = inset(slab, BED_INSET)
    ranges.feet.push(foot)
    yield
    const mid = slab.outline
    const contour = top.map((p) => new THREE.Vector2(wx(p.x), wy(p.y)))
    const holes = slab.id === 'bottom' ? [slotOutline(0)] : []
    const all = [...contour, ...holes.flat()]
    for (const f of THREE.ShapeUtils.triangulateShape(contour, holes)) {
      const p = f.map((i) => all[i]!)
      tri(tops, [p[0]!.x, p[0]!.y, 0], [p[1]!.x, p[1]!.y, 0], [p[2]!.x, p[2]!.y, 0], [0, 0, 1])
    }
    const n = top.length
    for (let i = 0; i < n; i++) {
      if (!slab.open[i]) continue
      const j = (i + 1) % n
      const lz = -ARENA.chamfer * 0.7
      const t0: V3 = [wx(top[i]!.x), wy(top[i]!.y), 0], t1: V3 = [wx(top[j]!.x), wy(top[j]!.y), 0]
      const l0: V3 = [wx(lip[i]!.x), wy(lip[i]!.y), lz], l1: V3 = [wx(lip[j]!.x), wy(lip[j]!.y), lz]
      const f0: V3 = [wx(foot[i]!.x) + sunkX, wy(foot[i]!.y) + sunk, deep], f1: V3 = [wx(foot[j]!.x) + sunkX, wy(foot[j]!.y) + sunk, deep]
      const m0: V3 = [wx(mid[i]!.x) + sunkX, wy(mid[i]!.y) + sunk, deep], m1: V3 = [wx(mid[j]!.x) + sunkX, wy(mid[j]!.y) + sunk, deep]
      const w0: V3 = [l0[0] + (f0[0] - l0[0]) * WALL_SPLIT, l0[1] + (f0[1] - l0[1]) * WALL_SPLIT, lz + (deep - lz) * WALL_SPLIT]
      const w1: V3 = [l1[0] + (f1[0] - l1[0]) * WALL_SPLIT, l1[1] + (f1[1] - l1[1]) * WALL_SPLIT, lz + (deep - lz) * WALL_SPLIT]
      // The bevel faces up and out into the seam: the light of the site from the upper left catches the one that faces it and leaves the other in shade.
      const out: V3 = [l0[0] - t0[0], l0[1] - t0[1], 3]
      tri(tops, t0, t1, l1, out)
      tri(tops, t0, l1, l0, out)
      tri(walls, l0, l1, w1, out, [WALL_TOP, WALL_TOP, WALL_MID])
      tri(walls, l0, w1, w0, out, [WALL_TOP, WALL_MID, WALL_MID])
      tri(walls, w0, w1, f1, out, [WALL_MID, WALL_MID, WALL_FOOT])
      tri(walls, w0, f1, f0, out, [WALL_MID, WALL_FOOT, WALL_FOOT])
      tri(bed, f0, f1, m1, [0, 0, 1], [WALL_FOOT, WALL_FOOT, BED])
      tri(bed, f0, m1, m0, [0, 0, 1], [WALL_FOOT, BED, BED])
    }
    ranges.tops.push([topFrom, tops.pos.length / 3])
    ranges.sides.push([sideFrom, walls.pos.length / 3])
    yield
  }
  const apronFrom = tops.pos.length / 3
  // An apron of the same ceramic round the page, off screen at rest: when the fight shakes the arena, the edge of the page never comes into the picture.
  {
    const w = PAGE.w / 2, h = PAGE.h / 2, o = APRON
    const ring: [number, number, number, number][] = [[-w - o, h, w + o, h + o], [-w - o, -h - o, w + o, -h], [-w - o, -h, -w, h], [w, -h, w + o, h]]
    for (const [x0, y0, x1, y1] of ring) {
      tri(tops, [x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [0, 0, 1])
      tri(tops, [x0, y0, 0], [x1, y1, 0], [x0, y1, 0], [0, 0, 1])
    }
  }
  ranges.apron = [apronFrom, tops.pos.length / 3]
  // Under every joint of three seams, where no slab's bed reaches: a patch of the same light.
  const z = deep - 0.5, r = 30
  const seen = new Set<string>()
  for (const s of SEAMS) {
    for (const p of [s.points[0]!, s.points[s.points.length - 1]!]) {
      const key = `${Math.round(p.x)},${Math.round(p.y)}`
      if (seen.has(key)) continue
      seen.add(key)
      const x = wx(p.x) + sunkX, y = wy(p.y) + ARENA.lean * z
      const a: V3 = [x - r, y - r, z], b: V3 = [x + r, y - r, z], c: V3 = [x + r, y + r, z], d: V3 = [x - r, y + r, z]
      tri(bed, a, b, c, [0, 0, 1], [BED, BED, BED])
      tri(bed, a, c, d, [0, 0, 1], [BED, BED, BED])
    }
  }
  return { tops: geometryOf(tops), walls: geometryOf(walls, true), bed: geometryOf(bed, true), ranges }
}

// The socket the Submit button broke out of: a ribbed collar, dark walls, a black floor.
function slot(): { collar: THREE.BufferGeometry; pit: THREE.BufferGeometry } {
  const plan = { kind: 'capsule', w: ARENA.slot.w + SLOT_RIM * 2, h: ARENA.slot.h + SLOT_RIM * 2 }
  const rim: ProfilePoint[] = [[0, -1, true], [0, 1.2], [1.6, 2.6], [3.4, 2.6], [4.6, 1.4], [5.4, 2.6], [7, 2.6], [SLOT_RIM, 0.6], [SLOT_RIM, -6, true]]
  const collar = translate(sweep(outlineOf(plan, 0, 16), profile(rim), false), wx(ARENA.slot.x), wy(ARENA.slot.y))
  const wall: ProfilePoint[] = [[SLOT_RIM, -6, true], [SLOT_RIM + 1.5, -ARENA.wellDepth + 6, true]]
  const pit = merge([
    translate(sweep(outlineOf(plan, 0, 16), profile(wall), false), wx(ARENA.slot.x), wy(ARENA.slot.y)),
    translate(sweep(outlineOf(plan, SLOT_RIM + 1.5, 16), [{ inset: 0, z: -ARENA.wellDepth + 6, out: 0, up: 1 }]), wx(ARENA.slot.x), wy(ARENA.slot.y))
  ])
  return { collar, pit }
}

// The hairline cracks round the socket, as the picture has them: jagged lines that run out from its rim, some with a branch.
function slotCracks(seed: number): { geometry: THREE.BufferGeometry; grow: Float32Array } {
  const b = fresh()
  const grow: number[] = []
  const ribbon = (line: Pt[], w0: number, order: number): void => {
    let run = 0
    const total = line.reduce((a, p, i) => (i ? a + Math.hypot(p.x - line[i - 1]!.x, p.y - line[i - 1]!.y) : 0), 0) || 1
    for (let i = 0; i < line.length - 1; i++) {
      const p = line[i]!, q = line[i + 1]!
      const l = Math.hypot(q.x - p.x, q.y - p.y) || 1
      const nx = -(q.y - p.y) / l, ny = (q.x - p.x) / l
      const wa = w0 * (1 - run / total) + 0.25
      run += l
      const wb = w0 * (1 - run / total) + 0.25
      const a0: V3 = [wx(p.x + nx * wa), wy(p.y + ny * wa), 0], a1: V3 = [wx(p.x - nx * wa), wy(p.y - ny * wa), 0]
      const b0: V3 = [wx(q.x + nx * wb), wy(q.y + ny * wb), 0], b1: V3 = [wx(q.x - nx * wb), wy(q.y - ny * wb), 0]
      tri(b, a0, a1, b1, [0, 0, 1])
      tri(b, a0, b1, b0, [0, 0, 1])
      for (let k = 0; k < 6; k++) grow.push(order)
    }
  }
  const count = 11
  for (let c = 0; c < count; c++) {
    const a = (c / count) * Math.PI * 2 + (rnd(seed, 300 + c) - 0.5) * 0.5
    const ex = (ARENA.slot.w / 2 + SLOT_RIM - 30) * Math.cos(a) * 1.0
    const reach = 22 + 30 * rnd(seed, 320 + c)
    const dir = { x: Math.cos(a), y: Math.sin(a) }
    // Start on the collar's outline.
    const sx = Math.max(-(ARENA.slot.w - ARENA.slot.h) / 2, Math.min((ARENA.slot.w - ARENA.slot.h) / 2, ex))
    const r = ARENA.slot.h / 2 + SLOT_RIM + 1
    const start = { x: ARENA.slot.x + sx + dir.x * r, y: ARENA.slot.y + dir.y * r }
    const line: Pt[] = [start]
    let heading = a
    const steps = 5
    for (let k = 1; k <= steps; k++) {
      heading += (rnd(seed, 340 + c, k) - 0.5) * 1.1
      const last = line[line.length - 1]!
      line.push({ x: last.x + Math.cos(heading) * (reach / steps), y: last.y + Math.sin(heading) * (reach / steps) })
    }
    ribbon(line, 3.2, c / count)
    if (rnd(seed, 360 + c) > 0.45) {
      const from = line[2]!
      const turn = heading + (rnd(seed, 380 + c) > 0.5 ? 0.9 : -0.9)
      ribbon([from, { x: from.x + Math.cos(turn) * reach * 0.3, y: from.y + Math.sin(turn) * reach * 0.3 }, { x: from.x + Math.cos(turn + 0.4) * reach * 0.5, y: from.y + Math.sin(turn + 0.4) * reach * 0.5 }], 1.6, c / count)
    }
  }
  return { geometry: geometryOf(b), grow: new Float32Array(grow) }
}

// Film only. The cracks that race over the page end on its edge. In the film's lens of the scene change the sky helper carries the page's
// ground on past the page's lower edge (BEYOND.sill), and there the two cracks that end on that edge stopped in air on plain ground
// (the Builder and the sheet critic, Dec 1, 10:10 PM MT: "the two plate lines of your floor stop in air ... They are yours to run on
// to the foot in that lens"; the critic: "they run on to the frame's edge or taper out"). So each of them runs on past the edge,
// swaying as the seams do, and thins to nothing over its last stretch: it never ends blunt.
// The critic on the first draft (Dec 1, 10:39 PM MT): "the left tail keeps its darkness and width to the frame's edge on 7668 to 7674
// (today its last 100 px turn pale and wide)". That was the young crack behind its front: a crack is a hairline where it has just
// passed and fattens over a quarter of a second, and close under the lens a hairline reads pale. So past the edge the front runs
// `haste` times as fast as the crack's own law has it (it is out of the frame within a few frames), and behind the front the tail is
// as wide as the crack is where it meets the page's edge, all the way, but for a pointed tip of `tip` seconds right behind the front.
// `long`: how far it runs on past the edge, px along itself. `step`: px from point to point. `sway`: how far its heading swings to
// either side, radians. `wave`: px along it from one swing to the next. `thin`: the last share of its length over which it thins to
// nothing. `edge`: which edge of the page it serves: only the lower one, the one the lens of the scene change looks past. `lift`: px
// over the page. `sill`: how far down past the edge the sky helper's carried ground runs (its word; BEYOND.sill): the tail ends on it.
// `swell`: [share, px]: past the edge the tail grows wider by this share over this many px along itself and keeps it. The lens of the
// scene change swings fastest over the ground nearest it, and a line as thin as the young crack breaks into dots in that blur (seen at
// 7668, Dec 1); the share gives it back the darkness it has at the edge (the critic: "keeps its darkness and width to the frame's edge").
export const CRACK_TAIL = { long: 700, step: 14, sway: 0.2, wave: 170, thin: 0.15, edge: PAGE.h, lift: 0.45, haste: 3, tip: 0.03, sill: 700, swell: [0.4, 120] } as const
export interface CrackTail { seam: string; points: Pt[]; reached: number[]; wide: number[]; swell: number[] }
// The tails: their points in page px, when the crack reaches each (view seconds), and how much of the crack's width each keeps (1 to 0).
export function crackTails(seed: number): CrackTail[] {
  const T = CRACK_TAIL
  const out: CrackTail[] = []
  SEAMS.forEach((seam, n) => {
    const p = seam.points
    const end = p[p.length - 1]!, before = p[p.length - 2]!
    if (!seam.to.startsWith('.') || end.y !== T.edge) return
    const d0 = CRACK_DISTANCE.get(seam.id)![p.length - 1]!
    const t0 = crackTime(seam.id, p.length - 1)
    // The time the crack takes to a place is the seams' own law (change.ts), carried on past the farthest point of the page.
    const when = (d: number): number => (d0 > 0 ? t0 * Math.pow(d / d0, 0.8) : t0)
    const heading = Math.atan2(end.y - before.y, end.x - before.x)
    const phase = rnd(seed, 700 + n) * Math.PI * 2
    const points: Pt[] = [{ x: end.x, y: end.y }], reached = [t0], wide = [1], swell = [1]
    let x = end.x, y = end.y
    const count = Math.round(T.long / T.step)
    for (let i = 1; i <= count; i++) {
      const along = i * T.step
      // The swing starts at nothing, so the tail leaves the edge in the seam's own heading.
      const turn = T.sway * (Math.sin(along / T.wave * Math.PI + phase) - Math.sin(phase)) * Math.min(1, along / T.wave)
      x += Math.cos(heading + turn) * T.step
      y += Math.sin(heading + turn) * T.step
      points.push({ x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100 })
      reached.push(t0 + (when(d0 + along) - t0) / T.haste)
      wide.push(Math.max(0, Math.min(1, (1 - along / T.long) / T.thin)))
      const g = Math.min(1, along / T.swell[1])
      swell.push(1 + T.swell[0] * g * g * (3 - 2 * g))
    }
    out.push({ seam: seam.id, points, reached, wide, swell })
  })
  return out
}
// Half the width of a tail at one of its points, px: nothing ahead of the front, a point right behind it, and from there back to the
// page's edge as wide as the crack is at the edge at that moment, and wider by the swell's share farther out.
export function crackTailHalf(t: CrackTail, i: number, time: number): number {
  const since = time - t.reached[i]!
  if (since < 0) return 0
  // At the edge itself it is the crack's own end, to the digit: the point starts one step out.
  const u = i === 0 ? 1 : Math.min(1, since / CRACK_TAIL.tip)
  return crackHalf(time, t.reached[0]!) * u * u * (3 - 2 * u) * t.wide[i]! * t.swell[i]!
}
// The unit step to one side of a tail at one of its points: square to the line through its two neighbours (at the ends, to the one
// piece there, so at the page's edge it is square to the crack's own last piece's heading as the tail leaves it).
export function crackTailSide(p: Pt[], i: number): Pt {
  const a = p[Math.max(0, i - 1)]!, b = p[Math.min(p.length - 1, i + 1)]!
  const l = Math.hypot(b.x - a.x, b.y - a.y) || 1
  return { x: -(b.y - a.y) / l, y: (b.x - a.x) / l }
}
// The tails are drawn in the film alone, and only while the cracks themselves are: the live page ends at its edge.
export const crackTailsOn = (filmFrame: number | null, cracksShown: boolean): boolean => filmFrame !== null && cracksShown

export interface Ground { object: THREE.Group; wounds: Wounds; slabs: SlabParts; pose(time: number): void; dispose(): void }

export function* groundSteps(seed: number): Steps<Ground> {
  const m = materials()
  const root = new THREE.Group()
  root.name = 'arena-ground'
  root.userData.endsAtSlab = true
  const wounds = yield* woundsSteps()
  yield
  const s = yield* slabsSteps()
  yield
  const topStuff = woundedCeramic(wounds)
  const top = new THREE.Mesh(s.tops, topStuff)
  top.receiveShadow = true
  top.castShadow = false
  top.frustumCulled = false
  const wallStuff = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })
  // The copper of the walls is rough: a grain that lies on the ground, not on the screen.
  wallStuff.onBeforeCompile = (shader) => {
    // The film: where lava stands in the channel the wall above it takes its light, brightest at the line where the two meet. `arenaLavaWall.y` is 0
    // outside the film, and nothing is added then.
    shader.uniforms.arenaLavaWall = lavaWall
    shader.uniforms.arenaLavaNear = lavaNear
    // The roar's flare (the lava's own `uShock`): where its ring has just passed the melt burns bright, and the wall over it takes more of
    // its light and higher up (LAVA_WALL.flare).
    shader.uniforms.arenaLavaShock = lavaShock
    shader.uniforms.arenaLavaShockBand = lavaShockBand
    shader.vertexShader = 'varying vec2 vArenaAt;\nvarying float vArenaZ;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvArenaAt = position.xy + position.z * vec2( 0.37, 0.61 );\n\tvArenaZ = position.z;')
    shader.fragmentShader = 'varying vec2 vArenaAt;\nvarying float vArenaZ;\nuniform vec2 arenaLavaWall;\nuniform vec4 arenaLavaNear;\nuniform vec4 arenaLavaShock;\nuniform vec2 arenaLavaShockBand;\n' + LAVA_NEAR_GLSL + NOISE + WALL_CRACK + shader.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n\t{\n\t\tvec2 arenaC = floor( vArenaAt * 1.6 );\n\t\tfloat arenaG = arenaHash( arenaC );\n\t\tfloat arenaLit = clamp( ( diffuseColor.r - 0.5 ) * 2.0, 0.0, 1.0 );\n\t\tdiffuseColor.rgb *= ( 1.0 + ( arenaG - 0.5 ) * 0.5 * ( 1.0 - arenaLit ) ) * mix( 0.5, 1.12, arenaUneven( vArenaAt ) );\n\t\tif ( arenaLavaWall.y > 0.0 ) {\n\t\t\tfloat arenaFillAt = lavaFillNear( arenaLavaNear, vArenaAt - vArenaZ * vec2( 0.37, 0.61 ), ( arenaLavaWall.x + ' + (ARENA.seamDepth - 3).toFixed(1) + ' ) / ' + (1.1 + ARENA.seamDepth - 3).toFixed(1) + ' );\n\t\t\tfloat arenaUp = vArenaZ - ( ' + (3 - ARENA.seamDepth).toFixed(1) + ' + ' + (1.1 + ARENA.seamDepth - 3).toFixed(1) + ' * arenaFillAt );\n\t\t\tfloat arenaCourse = arenaVal( vec2( dot( vArenaAt, vec2( 0.6, 0.8 ) ) * 0.09, vArenaZ * 0.5 + 3.0 ) );\n\t\t\tvec3 arenaClay = mix( vec3( 0.05, 0.036, 0.03 ), vec3( 0.21, 0.105, 0.06 ), arenaCourse );\n\t\t\tdiffuseColor.rgb = mix( diffuseColor.rgb, arenaClay, ' + LAVA_WALL.clay.toFixed(2) + ' * min( arenaLavaWall.y, 1.0 ) );\n\t\t\tfloat arenaRough = 1.0 + ' + LAVA_WALL.rough.toFixed(2) + ' * ( 0.6 * arenaVal( vArenaAt * 0.17 + 3.0 ) + 0.4 * arenaVal( vArenaAt * 0.5 + 7.0 ) - 0.5 );\n\t\t\tfloat arenaGone = arenaLavaShock.z - length( vArenaAt - vArenaZ * vec2( 0.37, 0.61 ) - arenaLavaShock.xy );\n\t\t\tfloat arenaFl = arenaGone >= 0.0 ? arenaLavaShock.w * ( 0.5 * exp( - arenaGone / arenaLavaShockBand.x ) + 0.5 * exp( - arenaGone / arenaLavaShockBand.y ) ) : 0.0;\n\t\t\tfloat arenaReach = ' + LAVA_WALL.reach.toFixed(1) + ' * ( 1.0 + ' + LAVA_WALL.flare[0].toFixed(2) + ' * arenaFl );\n\t\t\tfloat arenaLineW = arenaVal( vArenaAt * ' + LAVA_WALL.uneven[0].toFixed(3) + ' + 21.0 );\n\t\t\tfloat arenaLineK = ' + LAVA_WALL.uneven[1].toFixed(2) + ' + ' + (2 * (1 - LAVA_WALL.uneven[1])).toFixed(2) + ' * smoothstep( 0.25, 0.8, arenaVal( vArenaAt * ' + (LAVA_WALL.uneven[0] * 2.3).toFixed(3) + ' + 5.0 ) );\n\t\t\tfloat arenaLineUp = arenaUp + ' + LAVA_WALL.uneven[2].toFixed(1) + ' * ( arenaVal( vArenaAt * ' + (LAVA_WALL.uneven[0] * 1.7).toFixed(3) + ' + 13.0 ) - 0.5 );\n\t\t\tfloat arenaLip = 1.0 - ' + LAVA_WALL.soot.toFixed(2) + ' * smoothstep( - ' + LAVA_WALL.lip.toFixed(1) + ', 0.0, vArenaZ ) * min( arenaLavaWall.y, 1.0 );\n\t\t\tdiffuseColor.rgb = diffuseColor.rgb * mix( 1.0, arenaLip, 0.6 ) + arenaLip * arenaRough * arenaLavaWall.y * ( vec3( 1.5, 0.43, 0.05 ) * ( 1.0 + ' + LAVA_WALL.flare[1].toFixed(2) + ' * arenaFl ) * exp( - max( arenaUp, 0.0 ) / arenaReach ) * ( 0.5 + 0.5 * arenaCourse ) + vec3( 0.9, 0.55, 0.16 ) * ' + LAVA_WALL.line.toFixed(2) + ' * arenaLineK * exp( - arenaLineUp * arenaLineUp / ( 0.6 + 4.0 * arenaLineW ) ) );\n\t\t\tvec2 arenaXY = vArenaAt - vArenaZ * vec2( 0.37, 0.61 );\n\t\t\tfloat arenaFine = smoothstep( 0.3, 0.7, arenaVal( mat2( 0.6, -0.8, 0.8, 0.6 ) * vArenaAt * 0.035 + 11.0 ) + 0.35 * exp( - max( arenaUp, 0.0 ) / ' + LAVA_WALL.reach.toFixed(1) + ' ) );\n\t\t\tfloat arenaGap = min( arenaCrack( vec3( arenaXY, vArenaZ * 1.3 ) / ' + LAVA_WALL.plate[1].toFixed(1) + ' ) * ' + (LAVA_WALL.plate[1] / LAVA_WALL.plate[0]).toFixed(3) + ', mix( 1.0, arenaCrack( vec3( arenaXY, vArenaZ * 1.3 ) / ' + LAVA_WALL.plate[0].toFixed(1) + ' + 5.3 ), arenaFine ) );\n\t\t\tfloat arenaWide = 0.025 + 0.1 * arenaVal( vArenaAt * 0.21 + 4.0 );\n\t\t\tfloat arenaVein = 1.0 - smoothstep( 0.35 * arenaWide, arenaWide, arenaGap );\n\t\t\tdiffuseColor.rgb *= 1.0 - ' + LAVA_WALL.crack.toFixed(2) + ' * arenaVein * min( arenaLavaWall.y, 1.0 );\n\t\t\tfloat arenaHot = arenaVein * smoothstep( 0.35, 0.6, arenaVal( mat2( 0.8, 0.6, -0.6, 0.8 ) * vArenaAt * 0.05 + 2.0 ) ) * smoothstep( 0.3, 0.7, arenaVal( vArenaAt * 0.6 + 9.0 ) );\n\t\t\tdiffuseColor.rgb += arenaLavaWall.y * vec3( 1.7, 0.62, 0.1 ) * ' + LAVA_WALL.vein.toFixed(2) + ' * arenaHot * exp( - max( arenaUp, 0.0 ) / ' + (LAVA_WALL.reach * LAVA_WALL.veinUp).toFixed(1) + ' );\n\t\t}\n\t}')
  }
  wallStuff.customProgramCacheKey = () => 'arena-seam-walls-8'
  const walls = new THREE.Mesh(s.walls, wallStuff)
  const bed = new THREE.Mesh(s.bed, wallStuff)
  walls.frustumCulled = false
  bed.frustumCulled = false
  yield
  const sl = slot()
  const collarStuff = m.rubber.clone()
  collarStuff.onBeforeCompile = m.rubber.onBeforeCompile
  collarStuff.customProgramCacheKey = m.rubber.customProgramCacheKey
  collarStuff.color.setRGB(0.3, 0.3, 0.31)
  collarStuff.roughness = 0.7
  const collar = new THREE.Mesh(sl.collar, collarStuff)
  collar.castShadow = true
  collar.receiveShadow = true
  const pitStuff = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.004, 0.004, 0.005), toneMapped: false })
  const pit = new THREE.Mesh(sl.pit, pitStuff)
  const whole = new THREE.Group()
  whole.add(top, walls, bed, collar, pit)
  root.add(whole)

  // The lids of the seams: ceramic that still covers a seam, drawn back as the seam opens.
  const lidSlabs: { slab: Slab; top: Pt[]; from: number }[] = []
  let sides = 0
  for (const slab of SLABS) {
    lidSlabs.push({ slab, top: inset(slab, ARENA.seamHalf + ARENA.chamfer), from: sides })
    sides += slab.open.filter(Boolean).length
    yield
  }
  const lidPos = new Float32Array(sides * 18)
  const lidGeo = new THREE.BufferGeometry()
  const lidAt = new THREE.BufferAttribute(lidPos, 3)
  lidAt.setUsage(THREE.DynamicDrawUsage)
  lidGeo.setAttribute('position', lidAt)
  const lidNor = new Float32Array(sides * 18)
  for (let i = 2; i < lidNor.length; i += 3) lidNor[i] = 1
  lidGeo.setAttribute('normal', new THREE.BufferAttribute(lidNor, 3))
  const lidUv = new THREE.BufferAttribute(new Float32Array(sides * 12), 2)
  lidUv.setUsage(THREE.DynamicDrawUsage)
  lidGeo.setAttribute('uv', lidUv)
  const lids = new THREE.Mesh(lidGeo, m.ceramic)
  lids.receiveShadow = true
  lids.frustumCulled = false
  whole.add(lids)

  const crackStuff = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.016, 0.014, 0.013), toneMapped: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })
  // The cracks over the whole page, while its own ground still lies there.
  let points = 0
  for (const seam of SEAMS) points += seam.points.length - 1
  const crackPos = new Float32Array(points * 18)
  const crackGeo = new THREE.BufferGeometry()
  const crackAt = new THREE.BufferAttribute(crackPos, 3)
  crackAt.setUsage(THREE.DynamicDrawUsage)
  crackGeo.setAttribute('position', crackAt)
  const cracks = new THREE.Mesh(crackGeo, crackStuff)
  cracks.frustumCulled = false
  cracks.position.z = 0.2
  root.add(cracks)
  // Film only: the tails of the cracks that end on the page's lower edge (CRACK_TAIL), in a mesh of their own, so the live page's cracks are not touched.
  const tails = crackTails(seed)
  let tailPoints = 0
  for (const t of tails) tailPoints += t.points.length - 1
  const tailPos = new Float32Array(tailPoints * 18)
  const tailGeo = new THREE.BufferGeometry()
  const tailAt = new THREE.BufferAttribute(tailPos, 3)
  tailAt.setUsage(THREE.DynamicDrawUsage)
  tailGeo.setAttribute('position', tailAt)
  const tailMesh = new THREE.Mesh(tailGeo, crackStuff)
  tailMesh.name = 'arena-crack-tails'
  tailMesh.frustumCulled = false
  // Clear of the sky helper's carried ground, which lies 0.2 over the page (BEYOND.sill.lift; its word, Dec 1: "take a height clear of mine, 0.4 or more").
  tailMesh.position.z = CRACK_TAIL.lift
  tailMesh.visible = false
  root.add(tailMesh)

  const sc = slotCracks(seed)
  const scRest = Float32Array.from(sc.geometry.getAttribute('position').array as ArrayLike<number>)
  const hair = new THREE.Mesh(sc.geometry, crackStuff)
  hair.frustumCulled = false
  hair.position.z = 0.25
  root.add(hair)

  const reached = new Map<string, number[]>()
  for (const seam of SEAMS) reached.set(seam.id, seam.points.map((_, i) => crackTime(seam.id, i)))
  const lidShut = 1.7 / (ARENA.seamHalf + ARENA.chamfer)
  let lidsDone = false

  const pose = (time: number): void => {
    const on = time >= 0
    const split = time >= ARENA.clearAt
    whole.visible = split
    cracks.visible = on && !split
    tailMesh.visible = crackTailsOn(filmFrameNow(), cracks.visible)
    hair.visible = on
    if (!on) return
    wounds.time.value = time
    const level = seamLight(time)
    wallStuff.color.setScalar(level * (1 - ROOM.seam * Math.min(1, wounds.cold.value)))
    wounds.seam.value = level * Math.max(0, Math.min(1, (time - ARENA.splitAt) / (ARENA.splitTo - ARENA.splitAt)))
    if (cracks.visible) {
      let k = 0
      for (const seam of SEAMS) {
        const at = reached.get(seam.id)!
        const p = seam.points
        for (let i = 0; i < p.length - 1; i++) {
          const a = p[i]!, b = p[i + 1]!
          const l = Math.hypot(b.x - a.x, b.y - a.y) || 1
          const nx = -(b.y - a.y) / l, ny = (b.x - a.x) / l
          const ha = crackHalf(time, at[i]!), hb = crackHalf(time, at[i + 1]!)
          const q = [a.x + nx * ha, a.y + ny * ha, a.x - nx * ha, a.y - ny * ha, b.x - nx * hb, b.y - ny * hb, a.x + nx * ha, a.y + ny * ha, b.x - nx * hb, b.y - ny * hb, b.x + nx * hb, b.y + ny * hb]
          for (let v = 0; v < 6; v++) {
            crackPos[k++] = wx(q[v * 2]!)
            crackPos[k++] = wy(q[v * 2 + 1]!)
            crackPos[k++] = 0
          }
        }
      }
      crackAt.needsUpdate = true
    }
    if (tailMesh.visible) {
      let k = 0
      for (const t of tails) {
        const p = t.points
        for (let i = 0; i < p.length - 1; i++) {
          const a = p[i]!, b = p[i + 1]!
          // Each point's own side step, shared by the two pieces that meet there: no notch where the tail bends.
          const na = crackTailSide(p, i), nb = crackTailSide(p, i + 1)
          const ha = crackTailHalf(t, i, time), hb = crackTailHalf(t, i + 1, time)
          const q = [a.x + na.x * ha, a.y + na.y * ha, a.x - na.x * ha, a.y - na.y * ha, b.x - nb.x * hb, b.y - nb.y * hb, a.x + na.x * ha, a.y + na.y * ha, b.x - nb.x * hb, b.y - nb.y * hb, b.x + nb.x * hb, b.y + nb.y * hb]
          for (let v = 0; v < 6; v++) {
            tailPos[k++] = wx(q[v * 2]!)
            tailPos[k++] = wy(q[v * 2 + 1]!)
            tailPos[k++] = 0
          }
        }
      }
      tailAt.needsUpdate = true
    }
    // The socket's own cracks shoot out in the first tenth of a second.
    const hairAt = hair.geometry.getAttribute('position') as THREE.BufferAttribute
    if (time < 0.3 || !hair.userData.full) {
      const full = time >= 0.3
      const arr = hairAt.array as Float32Array
      const cx = wx(ARENA.slot.x), cy = wy(ARENA.slot.y)
      for (let i = 0; i < hairAt.count; i++) {
        const g = full ? 1 : Math.max(0, Math.min(1, (time - sc.grow[i]! * 0.06) / 0.12))
        arr[i * 3] = cx + (scRest[i * 3]! - cx) * (0.6 + 0.4 * g)
        arr[i * 3 + 1] = cy + (scRest[i * 3 + 1]! - cy) * (0.6 + 0.4 * g)
        arr[i * 3 + 2] = g > 0 ? 0 : -5
      }
      hairAt.needsUpdate = true
      hair.userData.full = full
    }
    if (!split) return
    const open = time < ARENA.splitTo + 0.4
    lids.visible = open
    if (!open) {
      lidsDone = true
      return
    }
    lidsDone = false
    let k = 0
    let u = 0
    const uvs = lidUv.array as Float32Array
    for (const entry of lidSlabs) {
      const o = entry.slab.outline
      const n = o.length
      const inner = (i: number): [number, number] => {
        const ref = entry.slab.at[i]
        const r = ref ? reached.get(ref.seam)![ref.index]! : 0
        const f = Math.max(lidShut, seamOpen(time, r))
        const c = o[i]!, t = entry.top[i]!
        return [c.x + (t.x - c.x) * Math.min(1, f), c.y + (t.y - c.y) * Math.min(1, f)]
      }
      for (let i = 0; i < n; i++) {
        if (!entry.slab.open[i]) continue
        const j = (i + 1) % n
        const a = inner(i), b = inner(j)
        const ta = entry.top[i]!, tb = entry.top[j]!
        const q = [a[0], a[1], tb.x, tb.y, b[0], b[1], a[0], a[1], ta.x, ta.y, tb.x, tb.y]
        for (let v = 0; v < 6; v++) {
          const X = wx(q[v * 2]!), Y = wy(q[v * 2 + 1]!)
          lidPos[k++] = X
          lidPos[k++] = Y
          lidPos[k++] = 0
          uvs[u++] = X
          uvs[u++] = Y
        }
      }
    }
    lidAt.needsUpdate = true
    lidUv.needsUpdate = true
  }
  void lidsDone

  // For the film: the slabs as bodies. The socket and its hair cracks are set into the bottom slab and ride it.
  const bottom = SLABS.findIndex((x) => x.id === 'bottom')
  const slabs: SlabParts = { top, walls, tops: s.ranges.tops, sides: s.ranges.sides, apron: s.ranges.apron, feet: s.ranges.feet, riders: [collar, pit, hair].map((object) => ({ slab: bottom, object })) }

  return {
    object: root, wounds, slabs, pose,
    dispose(): void {
      for (const g of [s.tops, s.walls, s.bed, sl.collar, sl.pit, lidGeo, crackGeo, tailGeo, sc.geometry]) g.dispose()
      for (const x of [topStuff, wallStuff, collarStuff, pitStuff, crackStuff]) x.dispose()
      wounds.texture.dispose()
      wounds.scorch.dispose()
      wounds.spill.dispose()
    }
  }
}

export const makeGround = (seed: number): Ground => whole(groundSteps(seed))
