// The film's broken panes: what glass still stands, jagged, and the shards on the floor.
// The film's broken pillars as bodies: the stump that stays, cut at the waist with a hot face, and the upper part that slides off it, falls and lies where it fell.
// Film only. The old stump, lying column and rubble of src/arena/wreck.ts do not draw for the list's breaks while these do (setOldStands).
import * as THREE from 'three'
import { studio } from '../../post/studio'
import { UNDER, lavaUnder, underlit } from '../lava/under'
import { hash01 } from '../../core/random'
import { ARENA, PAGE, PILLARS } from '../layout'
import type { Kit } from '../props'
import { blownOut } from './arrow'
import { CUT, GLASS, faceAt, halfAt, landed, paneCuts, pillarCuts, type PillarCut } from './cuts'
import { fps, lx, ly } from './plan'
import { faceStuff, now, type Puff } from './stuff'

// How far the camera has faded a pillar out of a low lens's way (0 to 1) from which its stump and fallen half are not drawn.
export const STUMP_FADE = 0.5

// How finely a column's section is cut: a torn top has two teeth to a side at 4, four at 8.
const N = 8

// The four walls of a square column between two heights that vary over its section, with the column's own two sets of places (the brushing runs up the wall; the left half of the second set says "a side").
// aBreak: how far a point is from the broken end, px (`broken` says which end that is).
// aFoot: how high a point is over the floor once the body is at rest, px (a standing body: its own height; a lying one: how far up its section).
type Foot = (u: number, v: number, z: number) => number
function walls(side: number, low: (u: number, v: number) => number, high: (u: number, v: number) => number, broken: 'low' | 'high', foot: Foot): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], uv1: number[] = [], idx: number[] = [], brk: number[] = [], ft: number[] = []
  const hs = side / 2
  const corners: [number, number][] = [[-hs, -hs], [hs, -hs], [hs, hs], [-hs, hs]]
  for (let e = 0; e < 4; e++) {
    const a = corners[e]!, b = corners[(e + 1) % 4]!
    const nx = (b[1] - a[1]) / side, ny = -(b[0] - a[0]) / side
    for (let i = 0; i <= N; i++) {
      const u = a[0] + ((b[0] - a[0]) * i) / N, v = a[1] + ((b[1] - a[1]) * i) / N
      const round = Math.abs(nx) > Math.abs(ny) ? v : u
      const z0 = low(u, v), z1 = high(u, v)
      for (const z of [z0, z1]) { pos.push(u, v, z); nor.push(nx, ny, 0); uv.push(z * 1.7, round * 6); uv1.push(0.25, 0.25); brk.push(broken === 'high' ? z1 - z : z - z0); ft.push(foot(u, v, z)) }
      if (i < N) { const k = (e * (N + 1) + i) * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3) }
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setAttribute('uv1', new THREE.Float32BufferAttribute(uv1, 2))
  g.setAttribute('aBreak', new THREE.Float32BufferAttribute(brk, 1))
  g.setAttribute('aFoot', new THREE.Float32BufferAttribute(ft, 1))
  g.setIndex(idx)
  return g
}

// A face over the column's section at height z(u, v), and a collar `drop` px down the walls from it (toward +z when drop is negative). aK is 1 on the face and falls to 0 down the collar.
function face(side: number, z: (u: number, v: number) => number, drop: number, top: boolean, foot: Foot = () => 999): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], k: number[] = [], uv: number[] = [], uv1: number[] = [], idx: number[] = []
  const hs = side / 2
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const u = -hs + (side * i) / N, v = -hs + (side * j) / N
    pos.push(u, v, z(u, v)); nor.push(0, 0, top ? 1 : -1); k.push(1); uv.push(u * 0.05, v * 0.05); uv1.push(0.75, 0.25)
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i; if (top) idx.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); else idx.push(a, a + N + 1, a + 1, a + 1, a + N + 1, a + N + 2) }
  if (drop !== 0) {
    const out = 0.7
    const corners: [number, number][] = [[-hs, -hs], [hs, -hs], [hs, hs], [-hs, hs]]
    for (let e = 0; e < 4; e++) {
      const a = corners[e]!, b = corners[(e + 1) % 4]!
      const nx = (b[1] - a[1]) / side, ny = -(b[0] - a[0]) / side
      for (let i = 0; i <= N; i++) {
        const u = a[0] + ((b[0] - a[0]) * i) / N, v = a[1] + ((b[1] - a[1]) * i) / N
        const first = pos.length / 3
        for (const [dz, heat] of [[0, 1], [drop * 0.35, 0.55], [drop, 0]] as const) { pos.push(u + nx * out, v + ny * out, z(u, v) - dz); nor.push(nx, ny, 0); k.push(heat); uv.push(0, 0); uv1.push(0.25, 0.25) }
        if (i < N) idx.push(first, first + 3, first + 1, first + 1, first + 3, first + 4, first + 1, first + 4, first + 2, first + 2, first + 4, first + 5)
      }
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  g.setAttribute('aK', new THREE.Float32BufferAttribute(k, 1))
  g.setAttribute('aBreak', new THREE.Float32BufferAttribute(k.map(() => 999), 1))
  g.setAttribute('aFoot', new THREE.Float32BufferAttribute(k.map((_, i) => foot(pos[i * 3]!, pos[i * 3 + 1]!, pos[i * 3 + 2]!)), 1))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setAttribute('uv1', new THREE.Float32BufferAttribute(uv1, 2))
  g.setIndex(idx)
  if (drop === 0) g.computeVertexNormals()
  return g
}

// A shard of broken glass, one unit long and one unit thick: a flat piece with three or five sharp corners and straight edges. Its face is frosted and pale; the edges that look toward the light are bright, the others in shade; one glint at a corner.
// (The Builder, 8:38 AM MT. Its first outline stands on a flat foot with a point up, for the shards left in the rail.)
// (The Builder, 9:14 AM MT: sea-green like the glass in his picture, not grey; a body: the shade side dark enough to read against a pale sky, a bright rim, a little of what is behind seen through.)
export const FROST = { face: [0.42, 0.78, 0.66], deep: 0.5, shade: [0.07, 0.25, 0.22], edge: [0.82, 1, 0.94], glint: [1, 1, 1], light: [-0.5, 0.86], rim: 0.085 } as const
// What stands in the rail is a splinter: a flat foot, its point well off to one side, one of the two with a second lower tooth.
const OUTLINE: Record<'three' | 'five' | 'blade' | 'fang' | 'pane', [number, number][]> = {
  // A piece of pane: broad, five straight edges, its longest the one that catches the light.
  pane: [[-0.5, -0.36], [0.34, -0.5], [0.5, 0.08], [0.12, 0.5], [-0.4, 0.3]],
  three: [[-0.42, -0.5], [0.5, -0.5], [0.12, 0.5]],
  five: [[-0.5, -0.5], [0.4, -0.5], [0.5, -0.02], [0.08, 0.5], [-0.3, 0.06]],
  blade: [[-0.5, -0.5], [0.5, -0.5], [0.42, 0.5], [0.1, -0.08]],
  fang: [[-0.5, -0.5], [0.5, -0.5], [0.3, 0.02], [0.02, -0.2], [-0.36, 0.5]],
}
// A whole piece of pane, for the glass that lies on the lips of the beam's furrow.
export const paneFlat = (): THREE.BufferGeometry => shardFlat('pane')
function shardFlat(outline: keyof typeof OUTLINE): THREE.BufferGeometry {
  const pts = OUTLINE[outline]
  const pos: number[] = [], col: number[] = []
  // Each corner carries how much of it shows: the frosted face lets the floor through, the broken edge and the glint do not.
  const tri = (a: number[], b: number[], c: number[], k: readonly number[], shows: number): void => { pos.push(...a, ...b, ...c); col.push(...k, shows, ...k, shows, ...k, shows) }
  // The face is deeper in tone and shows less through toward its foot, paler and clearer toward its point: a body, not a flat card.
  const face = (...abc: [number, number][]): void => { for (const p of abc) { const t = p[1] + 0.5, k = FROST.deep + (1 - FROST.deep) * t; pos.push(p[0], p[1], 1); col.push(FROST.face[0] * k, FROST.face[1] * k, FROST.face[2] * k, GLASS.frost + (0.92 - GLASS.frost) * (1 - t) * 0.7) } }
  // The face, as a fan from the corner every other corner can be seen from.
  const hub = outline === 'blade' ? 3 : outline === 'fang' ? 3 : 0
  for (let i = 1; i + 1 < pts.length; i++) face(pts[hub]!, pts[(hub + i) % pts.length]!, pts[(hub + i + 1) % pts.length]!)
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i]!, b = pts[(i + 1) % pts.length]!
    const m = Math.hypot(b[0] - a[0], b[1] - a[1])
    const lit = ((b[1] - a[1]) / m) * FROST.light[0] - ((b[0] - a[0]) / m) * FROST.light[1] > 0.2
    tri([...a, 0], [...b, 0], [...b, 1], lit ? FROST.edge : FROST.shade, 0.95)
    tri([...a, 0], [...b, 1], [...a, 1], lit ? FROST.edge : FROST.shade, 0.95)
  }
  // The glint: a sliver along one edge at the sharpest corner, a hair over the face.
  const g0 = pts[pts.length - 2]!, g1 = pts[pts.length - 1]!, g2 = pts[0]!
  tri([g0[0], g0[1], 1.02], [g0[0] + (g1[0] - g0[0]) * 0.7, g0[1] + (g1[1] - g0[1]) * 0.7, 1.02], [g0[0] + (g2[0] - g0[0]) * 0.3 + (g1[0] - g0[0]) * 0.25, g0[1] + (g2[1] - g0[1]) * 0.3 + (g1[1] - g0[1]) * 0.25, 1.02], FROST.glint, 1)
  if (outline === 'pane') {
    // One bright rim along its longest edge, on both faces: the edge of the glass catching the room's light.
    const a = pts[0]!, b = pts[1]!, n = [-(b[1] - a[1]), b[0] - a[0]], w = FROST.rim / Math.hypot(n[0]!, n[1]!)
    const a2 = [a[0] + n[0]! * w + (b[0] - a[0]) * 0.06, a[1] + n[1]! * w + (b[1] - a[1]) * 0.06], b2 = [b[0] + n[0]! * w - (b[0] - a[0]) * 0.1, b[1] + n[1]! * w - (b[1] - a[1]) * 0.1]
    for (const z of [1.03, -0.03]) { tri([...a, z], [...b, z], [...b2, z], FROST.edge, 1); tri([...a, z], [...b2, z], [...a2, z], FROST.edge, 1) }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4))
  return g
}

// The faces of a broken pillar (the Builder, 8:22 and 8:38 AM MT: no flat face; the column's grain running up it, panel seams, cracks running down from the break, soot rising from the foot, an orange rim low down toward the lava, a cool pale rim at the break toward the sky).
// All of it is laid in the body's own frame, so it rides with the body; the soot and the orange rim go by the height over the floor.
// lit: the share of the lava's glow a broken column's skin takes (the Builder, 9:14 AM MT: less orange). chip: how far in from a corner the skin is chipped pale, px.
// (The Builder, 9:56 AM MT: seams and cracks on its faces, the glow only on the cut edge. So: no orange rim at the foot, next to none of the lava's glow on the skin, soot only low down, and each seam a dark groove with a pale lip under it that reads on a face in shade.)
const SCAR = { lip: 0.2, dark: 0.9, crack: [20, 46], soot: 22, sooty: 0.85, rim: 4, rimPower: 0, up: 60, upPower: 0, burnt: 0.6, lit: 0.12, corner: 0.4, chip: 3.2, cool: [0.78, 0.85, 0.94], edge: 2.6 } as const
function scarred<T extends THREE.MeshStandardMaterial>(material: T): T {
  const before = material.onBeforeCompile
  const key = material.customProgramCacheKey
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer)
    shader.uniforms.lavaUnder = lavaUnder
    shader.uniforms.scarDim = now.dim
    shader.vertexShader = 'attribute float aBreak;\nattribute float aFoot;\nvarying vec3 vScarP;\nvarying float vScarB;\nvarying float vScarF;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvScarP = position;\n\tvScarB = aBreak;\n\tvScarF = aFoot;')
    const c = UNDER.colour.map((v) => v.toFixed(4)).join(', ')
    shader.fragmentShader = `varying vec3 vScarP;
varying float vScarB;
varying float vScarF;
float scarHash( vec3 p ) { return fract( sin( dot( p, vec3( 127.1, 311.7, 74.7 ) ) ) * 43758.5453 ); }
float scarNoise( vec3 p ) {
  vec3 i = floor( p ), f = fract( p );
  f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( mix( scarHash( i ), scarHash( i + vec3( 1.0, 0.0, 0.0 ) ), f.x ), mix( scarHash( i + vec3( 0.0, 1.0, 0.0 ) ), scarHash( i + vec3( 1.0, 1.0, 0.0 ) ), f.x ), f.y ),
    mix( mix( scarHash( i + vec3( 0.0, 0.0, 1.0 ) ), scarHash( i + vec3( 1.0, 0.0, 1.0 ) ), f.x ), mix( scarHash( i + vec3( 0.0, 1.0, 1.0 ) ), scarHash( i + vec3( 1.0, 1.0, 1.0 ) ), f.x ), f.y ), f.z );
}
// Broken ceramic: how far a place is from the nearest joint between two blocks, in blocks (0 on the joint). Straight joints that meet at angles.
float scarJoint( vec2 p ) {
  vec2 i = floor( p ), f = fract( p );
  float a = 8.0, b = 8.0;
  for ( int y = -1; y <= 1; y++ ) for ( int x = -1; x <= 1; x++ ) {
    vec2 g = vec2( float( x ), float( y ) );
    float dd = length( g + vec2( scarHash( vec3( i + g, 3.0 ) ), scarHash( vec3( i + g, 11.0 ) ) ) - f );
    if ( dd < a ) { b = a; a = dd; } else if ( dd < b ) b = dd;
  }
  return b - a;
}
// What the scars leave of the light a face sends out, and the lava's rim on top of it.
uniform float scarDim;
float scarShade = 1.0;
vec3 scarRim = vec3( 0.0 );
` + shader.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
	{
		float scarZ = max( 0.0, vScarF );
		// (The Builder, 10:30 AM MT: no level seams and no upright grain, they read as a crate.) The skin is mottled, the same every way.
		float scarGrain = scarNoise( vScarP * 0.42 );
		float scarSeam = 0.0;
		// Cracks run from the break down the column on a slant, each its own length, wandering a little.
		vec2 scarD = vScarP.xy + vec2( 0.8, -0.8 ) * vScarP.z;
		// (The sheet critic on sheet 61, December 1: the comb out. A LOCAL TRIAL.) Not the level lines of a noise, which lay as a combed wave: a few straight cracks that meet at angles,
		// in blocks of about 22 px, seen only in patches.
		float scarAcross = scarJoint( scarD * 0.045 + 0.3 * vec2( scarNoise( vec3( scarD * 0.08, 3.0 ) ), scarNoise( vec3( scarD * 0.08, 9.0 ) ) ) );
		float scarPatch = smoothstep( 0.3, 0.5, scarNoise( vec3( scarD * 0.035, 5.0 ) ) );
		float scarLong = mix( ${SCAR.crack[0].toFixed(1)}, ${SCAR.crack[1].toFixed(1)}, scarNoise( vec3( vScarP.xy * 0.09, 3.0 ) ) );
		float scarCrack = ( 1.0 - smoothstep( 0.02, 0.07, scarAcross ) ) * scarPatch * ( 1.0 - smoothstep( 0.55 * scarLong, scarLong, vScarB ) );
		// Soot rises from the foot, uneven.
		// It climbs in tongues: higher on some faces than on others, with a ragged top.
		float scarSoot = 1.0 - smoothstep( 0.35, 1.0, scarZ / ( ${SCAR.soot.toFixed(1)} * ( 0.35 + 1.1 * scarNoise( vec3( vScarP.xy * 0.07, scarZ * 0.02 ) ) ) ) ) + 0.3 * smoothstep( 0.55, 0.8, scarNoise( vScarP * 0.03 + 3.0 ) );
		// The seams, cracks and soot take the lava's glow on the face with them, not its colour alone: a lit face would hide them.
		scarShade = ( 1.0 - ${SCAR.dark.toFixed(2)} * max( scarSeam, scarCrack ) ) * ( 1.0 - ${SCAR.sooty.toFixed(2)} * min( 1.0, scarSoot ) ) * ( 0.7 + 0.6 * scarGrain );
		// The corners of the column are chipped: pale and cool in broken runs, and they catch the sky, so that a column in shade keeps an outline.
		float scarCorner = smoothstep( ${(ARENA.pillar.side / 2).toFixed(1)} - ${SCAR.chip.toFixed(1)} * ( 0.4 + 1.2 * scarNoise( vec3( vScarP.z * 0.11, 5.0, 2.0 ) ) ), ${(ARENA.pillar.side / 2).toFixed(1)} - 0.3, min( abs( vScarP.x ), abs( vScarP.y ) ) );
		scarShade = mix( scarShade, ${SCAR.corner.toFixed(2)}, scarCorner );
		// Beside each crack a pale lip catches the sky.
		float scarLip = 0.8 * ( smoothstep( 0.07, 0.09, scarAcross ) - smoothstep( 0.09, 0.17, scarAcross ) ) * scarPatch * ( 1.0 - smoothstep( 0.55 * scarLong, scarLong, vScarB ) );
		scarRim += vec3( ${SCAR.cool.map((v) => (v * SCAR.lip).toFixed(3)).join(', ')} ) * scarLip * ( 1.0 - min( 1.0, scarSoot ) ) * scarDim;
		diffuseColor.rgb = mix( diffuseColor.rgb, vec3( ${SCAR.cool.map((v) => v.toFixed(2)).join(', ')} ), 0.75 * scarCorner );
		scarRim += vec3( ${SCAR.cool.map((v) => (v * 0.26).toFixed(3)).join(', ')} ) * scarCorner * scarDim;
		// The chipped edge of the break: pale and cool, toward the sky.
		diffuseColor.rgb = mix( diffuseColor.rgb, vec3( ${SCAR.cool.map((v) => v.toFixed(2)).join(', ')} ), 0.6 * ( 1.0 - smoothstep( 0.6, ${SCAR.edge.toFixed(1)}, vScarB + 1.5 * scarNoise( vScarP * 0.4 ) ) ) );
	}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
	if ( lavaUnder > 0.0 ) {
		float scarH = max( 0.0, vScarF );
		scarRim += vec3( ${c} ) * min( 1.0, lavaUnder * 3.0 ) * ( ${SCAR.rimPower.toFixed(2)} * exp( - scarH / ${SCAR.rim.toFixed(1)} ) + ${SCAR.upPower.toFixed(2)} * exp( - scarH / ${SCAR.up.toFixed(1)} ) ) * ( 0.6 + 0.6 * scarNoise( vScarP * 0.07 + 2.0 ) );
	}`)
      .replace('#include <opaque_fragment>', `outgoingLight = outgoingLight * scarShade + scarRim;
	#include <opaque_fragment>`)
  }
  material.customProgramCacheKey = () => `${key.call(material)}-scarred`
  return material
}

export interface Stands { cuts: PillarCut[]; puffs: { slab: number; puff: Puff }[]; place(groups: readonly THREE.Group[]): void; pose(frame: number, faded?: Readonly<Record<string, number>> | null): void; dispose(): void }

export function makeStands(kit: Kit): Stands {
  const P = ARENA.pillar
  const made: (THREE.BufferGeometry | THREE.Material)[] = []
  const keep = <T extends THREE.BufferGeometry | THREE.Material>(x: T): T => { made.push(x); return x }
  const cuts = pillarCuts()
  // The fallen half: the old wreck's grey, and the lava's light on the sides that look toward it.
  const fallen = keep(scarred(underlit(studio(new THREE.MeshPhysicalMaterial({ color: kit.fallen ? kit.fallen.color.clone() : new THREE.Color(0.47, 0.47, 0.49), roughness: 0.74, metalness: 0.35, specularIntensity: 0.5 })), 120, UNDER.strength * SCAR.lit)))
  // The stump that stays: the standing pillar's own stuff, with the same scars. (A copy: the standing pillars' material is the arena's and is on the live site.)
  const stumpStuff = keep(scarred(underlit(studio(new THREE.MeshPhysicalMaterial().copy(kit.standing)), UNDER.reach, UNDER.strength * SCAR.lit, UNDER.pillarDark)))
  // Where a shot tore a column through: the break itself, lighter than the skin, rough and faceted.
  const torn = keep(studio(new THREE.MeshPhysicalMaterial({ color: new THREE.Color(0.66, 0.67, 0.7), emissive: new THREE.Color(0.6, 0.61, 0.66), emissiveIntensity: 0.3, roughness: 0.92, metalness: 0.1, specularIntensity: 0.3, flatShading: true })))
  const puffs: { slab: number; puff: Puff }[] = []
  const axis = new THREE.Vector3()
  // Panes.
  const glass = paneCuts()
  // Broken glass: frosted, a pale grey-green, the floor showing through it; its edges toward the light bright. No clear panes, no bright line, no saturated fill.
  const lyingStuff = keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1), vertexColors: true, transparent: true, side: THREE.DoubleSide }))
  const frosted = [lyingStuff], tones = frosted.map((m) => m.color.clone())
  const flats = [keep(shardFlat('five')), keep(shardFlat('three'))]
  const splinters = [keep(shardFlat('fang')), keep(shardFlat('blade'))]
  const wholePane = keep(shardFlat('pane'))
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), at3 = new THREE.Vector3(), sc = new THREE.Vector3()
  const none = new THREE.Matrix4().makeScale(0, 0, 0)
  // A piece set on its edge: its length along the pane, its width up, its thickness across the pane.
  const upright = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0)))
  const sheets = glass.map((g, n) => {
    // What stands of the pane in its rail: a few upright jagged shards, with gaps.
    const stages = g.rail.map((rail) => {
      const group = new THREE.Group()
      for (const k of [0, 1]) {
        const mine = rail.filter((l) => l.three === (k === 1))
        const mesh = new THREE.InstancedMesh(splinters[k]!, lyingStuff, Math.max(1, mine.length))
        mesh.count = mine.length
        mine.forEach((l, i) => {
          q.setFromEuler(e.set(0, l.lean, l.yaw, 'ZYX')).multiply(upright)
          at3.set(g.x + Math.sin(l.lean) * l.high * 0.5, g.y + l.s, 0.5 * l.high * Math.cos(l.lean))
          mesh.setMatrixAt(i, m4.compose(at3, q, sc.set(l.yaw > 0 ? l.w : -l.w, l.high, GLASS.thick * 1.8)))
        })
        mesh.instanceMatrix.needsUpdate = true
        mesh.renderOrder = 4
        group.add(mesh)
      }
      group.visible = false
      group.traverse((o) => { o.frustumCulled = false })
      return group
    })
    const lying = [false, true].map((three, k) => {
      const mine = g.shards.filter((s) => s.three === three)
      const mesh = new THREE.InstancedMesh(flats[k]!, lyingStuff, Math.max(1, mine.length))
      mesh.frustumCulled = false
      mesh.renderOrder = 4
      mesh.visible = false
      return { mesh, mine }
    })
    const flying = [0, 1, 2].map((k) => {
      const mine = g.burst.filter((s) => (k === 2 ? s.pane : !s.pane && s.three === (k === 1)))
      const mesh = new THREE.InstancedMesh(k === 2 ? wholePane : flats[k]!, lyingStuff, Math.max(1, mine.length))
      mesh.frustumCulled = false
      mesh.renderOrder = 4
      mesh.visible = false
      return { mesh, mine }
    })
    // The burst of glass dust where it breaks.
    for (const [born, along] of [[g.shot, g.cross], [g.blown, 0]] as const) {
      if (!Number.isFinite(born)) continue
      for (let j = 0; j < 4; j++) puffs.push({ slab: g.slab, puff: { x: g.x, y: g.y + along + (j - 1.5) * 34, z: ARENA.pane.high * (0.25 + 0.12 * j), size: 44 + 9 * j, born, smoke: false, seed: (n * 13 + j) / 47, far: 50 + 18 * j, wx: g.x > 0 ? 1 : -1, wy: (j - 1.5) * 0.4 } })
    }
    return { g, stages, lying, flying }
  })
  const bodies = cuts.map((c, n) => {
    const top = (u: number, v: number): number => faceAt(c, u, v)
    const hot = c.how === 'cut'
    const faceStuffOf = hot ? keep(faceStuff(c.born, CUT.cool, CUT.kept, P.side / 2)) : torn
    const stump = new THREE.Group()
    stump.position.set(c.x, c.y, 0)
    stump.add(new THREE.Mesh(keep(walls(P.side, () => 0, top, 'high', (_u, _v, z) => z)), stumpStuff), new THREE.Mesh(keep(face(P.side, top, hot ? 9 : 0, true)), faceStuffOf))
    // The upper part comes to rest on the side it fell toward.
    const lying: Foot = (u, v) => P.side / 2 - (u * Math.cos(c.dir) + v * Math.sin(c.dir))
    const half = new THREE.Group()
    half.add(
      new THREE.Mesh(keep(walls(P.side, (u, v) => top(u, v) - c.waist, () => c.long, 'low', lying)), fallen),
      new THREE.Mesh(keep(face(P.side, (u, v) => top(u, v) - c.waist, hot ? -9 : 0, false)), faceStuffOf),
      new THREE.Mesh(keep(face(P.side, () => c.long, 0, true, lying)), fallen)
    )
    for (const g of [stump, half]) { g.visible = false; g.traverse((o) => { o.frustumCulled = false }) }
    // The sparks and dust of the cut at the waist, the smoke off the hot face, the dust where the upper part lands.
    const dx = Math.cos(c.dir), dy = Math.sin(c.dir)
    for (let j = 0; j < 4; j++) puffs.push({ slab: c.slab, puff: { x: c.x, y: c.y, z: c.waist, size: 34 + 10 * j, born: c.born, smoke: false, seed: (n * 7 + j) / 61, far: 40 + 22 * j, wx: Math.cos(c.dir + j * 1.57), wy: Math.sin(c.dir + j * 1.57) } })
    if (hot) for (let j = 0; j < 2; j++) puffs.push({ slab: c.slab, puff: { x: c.x, y: c.y, z: c.waist, size: 26 + 8 * j, born: c.born + 8 + 14 * j, smoke: true, seed: (n * 5 + j) / 37, far: 90 + 40 * j, wx: dx * 20, wy: dy * 20 } })
    const down = c.born + Math.round((c.slide + CUT.fall) * fps)
    for (let j = 0; j < 5; j++) puffs.push({ slab: c.slab, puff: { x: c.x + dx * (c.off + (c.long * j) / 4), y: c.y + dy * (c.off + (c.long * j) / 4), z: 0, size: 40 + 9 * (j % 3), born: down, smoke: false, seed: (n * 11 + j) / 53, far: 46 + 14 * (j % 2), wx: -dy * (j % 2 ? 1 : -1), wy: dx * (j % 2 ? 1 : -1) } })
    return { c, stump, half }
  })
  return {
    cuts, puffs,
    place: (groups) => {
      for (const b of bodies) groups[b.c.slab]!.add(b.stump, b.half)
      for (const s of sheets) { groups[s.g.slab]!.add(...s.stages, ...s.lying.map((l) => l.mesh), ...s.flying.map((l) => l.mesh)) }
    },
    pose: (frame, faded) => {
      // Matte glass takes the room's light: it does not shine in the dark room.
      frosted.forEach((m, k) => m.color.copy(tones[k]!).multiplyScalar(0.3 + 0.7 * now.dim.value))
      // The torn break is pale stone: it keeps a share of its own tone in the dark room, so that it stays lighter than the skin.
      torn.emissiveIntensity = 0.08 + 0.22 * now.dim.value
      // The stump's skin is the standing pillars' metal as the room has it now, burnt darker.
      stumpStuff.color.copy(kit.standing.color).multiplyScalar(SCAR.burnt)
      stumpStuff.envMapIntensity = kit.standing.envMapIntensity * SCAR.burnt
      for (const s of sheets) {
        s.stages[0]!.visible = frame >= s.g.shot && frame < s.g.blown
        s.stages[1]!.visible = frame >= s.g.blown
        for (const l of s.lying) {
          l.mesh.visible = frame >= s.g.shot
          if (!l.mesh.visible) continue
          l.mine.forEach((p, i) => {
            const age = (frame - p.born) / fps
            if (age < 0) { l.mesh.setMatrixAt(i, none); return }
            const fly = Math.min(1, age / GLASS.fly), out = 1 - (1 - fly) * (1 - fly), spin = (1 - fly) * (1 - fly)
            // A leaning piece comes to rest tipped up on one edge.
            e.set(spin * GLASS.spin * Math.sin(p.turn * 3) + p.lean * fly, spin * GLASS.spin * 0.8 * Math.cos(p.turn * 5), p.turn + spin * GLASS.spin * 0.6)
            q.setFromEuler(e)
            // It leaves the pane at its own height and falls; it does not rise.
            // The power-up's burst blows it outward if it lies near the arrow.
            const blown = blownOut(p.x + PAGE.w / 2, PAGE.h / 2 - p.y, frame, p.turn / 6.283)
            const rx = lx(blown.x), ry = ly(blown.y)
            at3.set(s.g.x + (rx - s.g.x) * out, s.g.y + p.from + (ry - s.g.y - p.from) * out, 0.6 + blown.z + Math.sin(p.lean) * p.size * p.wide * 0.5 * fly + (1 - fly * fly) * p.high)
            l.mesh.setMatrixAt(i, m4.compose(at3, q, sc.set(p.size, p.size * p.wide, GLASS.thick)))
          })
          l.mesh.instanceMatrix.needsUpdate = true
        }
        // The burst: out from the two sides of the hole, spinning, falling; each breaks to dust where it lands.
        const fly = (frame - s.g.shot) / fps / GLASS.burst.fly
        for (const l of s.flying) {
          l.mesh.visible = fly >= 0 && fly < 1 && l.mine.length > 0
          if (!l.mesh.visible) continue
          const out = 1 - (1 - fly) * (1 - fly) * 0.8 - 0.2 * (1 - fly), small = Math.min(1, (1 - fly) / 0.12)
          l.mine.forEach((p, i) => {
            q.setFromEuler(e.set(GLASS.burst.spin * fly * Math.sin(p.turn * 3), GLASS.burst.spin * fly * Math.cos(p.turn * 5), p.turn + GLASS.burst.spin * 0.5 * fly))
            at3.set(s.g.x + p.dx * out, s.g.y + p.from + p.dy * out, 0.6 + (1 - fly * fly) * p.high)
            l.mesh.setMatrixAt(i, m4.compose(at3, q, sc.set(p.size * small, p.size * p.wide * small, GLASS.thick)))
          })
          l.mesh.instanceMatrix.needsUpdate = true
        }
      }
      for (const b of bodies) {
        // (The camera helper, 6:47 PM MT: a grey slab stood close behind him at 9842 to 9858.) A cut pillar's stump and its fallen half follow the lens: where the camera has faded that pillar
        // out of a low lens's way (the arena's `fade`, by the pillar's id) they are not drawn either, from STUMP_FADE of the fade on.
        const on = frame >= b.c.born && (faded?.[PILLARS[b.c.index]!.id] ?? 0) < STUMP_FADE
        b.stump.visible = on
        b.half.visible = on
        if (!on) continue
        const at = halfAt(b.c, Math.min((frame - b.c.born) / fps, landed(b.c)))
        b.half.position.set(at.x, at.y, at.z)
        b.half.quaternion.setFromAxisAngle(axis.set(-Math.sin(b.c.dir), Math.cos(b.c.dir), 0), at.tip)
      }
    },
    dispose: () => { for (const m of made) m.dispose() }
  }
}
