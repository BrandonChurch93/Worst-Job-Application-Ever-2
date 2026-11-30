// The nine floor slabs as bodies, for the film only: each slab's top and seam walls drawn on their own, carried by the
// slab's pose (slabMatrix), with a broken side under them that shows when a slab lifts or tilts and takes the lava's
// light from below. Built from the floor's own geometry (the same vertices, picked by an index), so the floor at rest is
// the floor of the live site. Outside the film nothing of this exists.
import * as THREE from 'three'
import { ARENA, SLABS, type Pt } from '../layout'
import { roomDimNow } from '../roomlight'
import { SLAB, slabMatrix } from './slabs'
import { lavaUnder } from './under'

// What the floor hands over: its two meshes, where each slab's vertices lie in them, the foot of each slab's seam wall,
// and what is set into a slab and must ride it.
export interface SlabParts {
  top: THREE.Mesh
  walls: THREE.Mesh
  tops: readonly (readonly [number, number])[]
  sides: readonly (readonly [number, number])[]
  apron: readonly [number, number]
  feet: readonly Pt[][]
  riders: readonly { slab: number; object: THREE.Object3D }[]
}

export interface Bodies {
  object: THREE.Group
  // The nine groups, in the order of SLABS: add what must ride a slab, or read their matrices.
  slabs: readonly THREE.Group[]
  // `frame`: the film frame, null outside the film. `upright`: 0 to 1, how far what stands is stood upright for a low
  // lens (then nothing leans).
  pose(frame: number | null, upright: number): void
  dispose(): void
}

const wx = (x: number): number => x - 960
const wy = (y: number): number => 540 - y

const picked = (from: THREE.BufferGeometry, range: readonly [number, number]): THREE.BufferGeometry => {
  const g = new THREE.BufferGeometry()
  for (const name of Object.keys(from.attributes)) g.setAttribute(name, from.getAttribute(name))
  const index = new Uint32Array(range[1] - range[0])
  for (let i = 0; i < index.length; i++) index[i] = range[0] + i
  g.setIndex(new THREE.BufferAttribute(index, 1))
  return g
}

const SIDE_NOISE = /* glsl */ `
float sideHash( vec2 p ) { p = fract( p * vec2( 123.34, 456.21 ) ); p += dot( p, p + 45.32 ); return fract( p.x * p.y ); }
float sideNoise( vec2 p ) {
  vec2 i = floor( p ), f = fract( p );
  f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( sideHash( i ), sideHash( i + vec2( 1.0, 0.0 ) ), f.x ), mix( sideHash( i + vec2( 0.0, 1.0 ) ), sideHash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );
}`

// The broken side of a slab: dark fired clay in layers, glowing toward its lower edge where the lava stands.
function sideStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    // The glow is the lava's own light from below, read as it stands when the picture is drawn.
    uniforms: { uGlow: lavaUnder, uDim: { value: 1 } },
    vertexShader: /* glsl */ `
      attribute vec2 aSide;
      varying vec2 vSide;
      void main() {
        vSide = aSide;
        gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
      }`,
    fragmentShader: /* glsl */ `
      uniform float uGlow, uDim;
      varying vec2 vSide;
      ${SIDE_NOISE}
      void main() {
        float deep = vSide.x;
        // Layers that run along the slab, and breaks that run down it.
        float layer = sideNoise( vec2( vSide.y * 0.012, deep * 7.0 ) );
        float split = smoothstep( 0.62, 0.7, sideNoise( vec2( vSide.y * 0.09, deep * 1.3 ) ) );
        vec3 clay = mix( vec3( 0.2, 0.185, 0.17 ), vec3( 0.075, 0.066, 0.06 ), smoothstep( 0.0, 0.3, deep ) ) * ( 0.62 + 0.6 * layer ) * ( 1.0 - 0.55 * split );
        clay *= 0.22 + 0.78 * uDim;
        // The lava's light climbs the side from below; in the breaks it is hottest.
        float up = 0.6 * pow( deep, 3.2 );
        vec3 hot = vec3( 1.5, 0.42, 0.05 ) * uGlow * ( up * ( 0.55 + 0.5 * layer ) + 0.9 * split * up * up + 1.4 * smoothstep( 0.9, 1.0, deep ) );
        gl_FragColor = vec4( clay + hot, 1.0 );
      }`,
    toneMapped: false,
    fog: false,
    side: THREE.DoubleSide
  })
}

export function makeBodies(parts: SlabParts): Bodies {
  const root = new THREE.Group()
  root.name = 'arena-slab-bodies'
  const topGeo = parts.top.geometry, wallGeo = parts.walls.geometry
  const own: THREE.BufferGeometry[] = []
  const stuff = sideStuff()
  const deep = -ARENA.seamDepth, keel = -SLAB.thick
  const lean = (p: Pt, z: number): [number, number, number] => [wx(p.x) + ARENA.leanX * z, wy(p.y) + ARENA.lean * z, z]

  const slabs = SLABS.map((slab, i) => {
    const group = new THREE.Group()
    group.name = `arena-slab-${slab.id}`
    group.matrixAutoUpdate = false
    const top = new THREE.Mesh(picked(topGeo, parts.tops[i]!), parts.top.material)
    top.receiveShadow = true
    const walls = new THREE.Mesh(picked(wallGeo, parts.sides[i]!), parts.walls.material)
    // The side under the seam wall, down to the slab's lower edge.
    const foot = parts.feet[i]!
    const pos: number[] = [], side: number[] = []
    let along = 0
    for (let k = 0; k < foot.length; k++) {
      const a = foot[k]!, b = foot[(k + 1) % foot.length]!
      const l = Math.hypot(b.x - a.x, b.y - a.y)
      if (slab.open[k]) {
        const a0 = lean(a, deep), b0 = lean(b, deep), a1 = lean(a, keel), b1 = lean(b, keel)
        pos.push(...a0, ...b0, ...b1, ...a0, ...b1, ...a1)
        side.push(0, along, 0, along + l, 1, along + l, 0, along, 1, along + l, 1, along)
      }
      along += l
    }
    const sideGeo = new THREE.BufferGeometry()
    sideGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    sideGeo.setAttribute('aSide', new THREE.Float32BufferAttribute(side, 2))
    const sides = new THREE.Mesh(sideGeo, stuff)
    for (const m of [top, walls, sides]) {
      m.frustumCulled = false
      group.add(m)
    }
    own.push(top.geometry, walls.geometry, sideGeo)
    root.add(group)
    return group
  })
  // The apron round the page lies still.
  const apron = new THREE.Mesh(picked(topGeo, parts.apron), parts.top.material)
  apron.receiveShadow = true
  apron.frustumCulled = false
  own.push(apron.geometry)
  root.add(apron)

  // The floor is drawn as the picture leans: what lies at a height is shifted on the page. A slab is carried in the
  // upright world and leant after, so a lifted edge shifts as a pillar's top does.
  const shear = new THREE.Matrix4(), unshear = new THREE.Matrix4()
  const carried = new THREE.Matrix4()
  const rest = parts.riders.map((r) => { r.object.updateMatrix(); return r.object.matrix.clone() })
  const wasAuto = parts.riders.map((r) => r.object.matrixAutoUpdate)
  let film = false

  return {
    object: root,
    slabs,
    pose(frame, upright): void {
      const on = frame !== null
      root.visible = on
      parts.top.visible = !on
      parts.walls.visible = !on
      if (!on) {
        if (film) parts.riders.forEach((r, k) => { r.object.matrix.copy(rest[k]!); r.object.matrixAutoUpdate = wasAuto[k]!; r.object.matrixWorldNeedsUpdate = true })
        film = false
        return
      }
      film = true
      stuff.uniforms.uDim!.value = roomDimNow()
      const k = 1 - Math.min(1, Math.max(0, upright))
      shear.set(1, 0, ARENA.leanX * k, 0, 0, 1, ARENA.lean * k, 0, 0, 0, 1, 0, 0, 0, 0, 1)
      unshear.set(1, 0, -ARENA.leanX * k, 0, 0, 1, -ARENA.lean * k, 0, 0, 0, 1, 0, 0, 0, 0, 1)
      slabs.forEach((g, i) => {
        slabMatrix(i, frame, carried)
        g.matrix.copy(shear).multiply(carried).multiply(unshear)
        g.matrixWorldNeedsUpdate = true
      })
      parts.riders.forEach((r, k) => {
        r.object.matrixAutoUpdate = false
        r.object.matrix.copy(slabs[r.slab]!.matrix).multiply(rest[k]!)
        r.object.matrixWorldNeedsUpdate = true
      })
    },
    dispose(): void {
      for (const g of own) g.dispose()
      stuff.dispose()
      parts.top.visible = true
      parts.walls.visible = true
    }
  }
}
