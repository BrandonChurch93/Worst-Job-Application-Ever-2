// What burns and floats over the film's floor besides the lava in the seams: the ring of fire of the second stage, the lake that
// stands under the slabs once the lava is at the brim, the embers that drift up through the second round, and the smoke and ash
// that rise from the lake. Film only: made by the lava, which is made the first time a frame of the real film is drawn.
import * as THREE from 'three'
import { CUE, SCENE } from '../../boss/film/cues'
import { ARENA, EYE, PAGE, SEAMS } from '../layout'
import { roomDimNow, roomLightNow } from '../roomlight'
import { SLAB, slabCarry } from './slabs'

// Every number of it. Places in page px, times in seconds.
export const FIRE = {
  // The ring of fire: two rings of flame about the boss, lit by the dome of heat as it runs out at the second stage.
  ring: {
    x: SLAB.dome.x, y: SLAB.dome.y,
    radii: [236, 372] as readonly number[],
    // How fast the front that lights them runs out, px a second.
    speed: 2300,
    // One tongue of flame every so many px of the ring, its width and height.
    every: 9, wide: 30, high: 74,
    // It flares up as it catches and settles; then it burns lower and lower, and stays low to the end.
    flare: 1.5, settle: 4.5, low: 0.42, lowAt: 7,
    // Nothing burns above this line of the page (the health bar), and lower near it.
    barLine: 150, barSoft: 110
  },
  // The lake: how far under the floor its face stands when the lava is at the brim.
  lake: { under: 3, plate: 86, past: 30, slot: 14 },
  // Embers: how many, how fast they rise (px a second), how long each lives.
  embers: { count: 260, rise: [50, 130] as readonly [number, number], life: [2.2, 4.6] as readonly [number, number], size: [1.1, 2.6] as readonly [number, number] },
  // Smoke and ash from the lake: how many puffs, how long each lives, how big it gets.
  ash: { count: 46, life: 5.2, size: [44, 120] as readonly [number, number], rise: 62 }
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
  pose(frame: number, s: FireState): void
  dispose(): void
}

// How high the ring burns at a film frame at `r` px from its middle: 0 before the front has reached it.
export function ringAt(frame: number, r: number): number {
  const f = FIRE.ring
  const t = (frame - CUE.STAGE2) / SCENE.fps - r / f.speed
  if (t <= 0) return 0
  const up = smooth(t / 0.12)
  return up * (f.low + (1 - f.low) * (1 - smooth(t / f.lowAt)) + f.flare * Math.exp(-t * f.settle))
}

export function makeFire(seed: number, NOISE: string, smokeStuff: () => THREE.ShaderMaterial): Fire {
  const lying = new THREE.Group()
  lying.name = 'arena-fire-lying'
  const standing = new THREE.Group()
  standing.name = 'arena-fire-standing'

  // The lake.
  const lakeStuff = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 }, uRoom: { value: 0 }, uCool: { value: 0 }, uPlate: { value: FIRE.lake.plate },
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
      uniform vec4 uSlot;
      varying vec2 vAt;
      ${NOISE}
      void main() {
        if ( abs( vAt.x - uSlot.x ) < uSlot.z && abs( vAt.y - uSlot.y ) < uSlot.w ) discard;
        vec2 drift = vec2( uTime * 9.0, uTime * 4.0 );
        vec2 warp = vec2( lavaFbm( vAt / 190.0 + 3.1 ), lavaFbm( vAt / 190.0 + 9.7 ) ) - 0.5;
        float id;
        float d = lavaPlates( ( vAt + drift + warp * 120.0 ) / uPlate, id );
        float open = lavaFbm( vAt / 260.0 - drift / 400.0 + 5.0 );
        // Dark plates of crust that drift, bright cracks between them, and stretches where the crust has not closed.
        float crack = smoothstep( 0.1 + 0.16 * open, 0.0, d );
        float bare = smoothstep( 0.6, 0.8, open ) * ( 0.35 + 0.65 * lavaFbm( ( vAt + drift * 3.0 ) / vec2( 90.0, 26.0 ) ) );
        float heat = max( crack * ( 0.62 + 0.3 * open ), bare * ( 0.5 + 0.3 * lavaFbm( vAt / 40.0 + drift / 30.0 ) ) ) + 0.16 * id * ( 1.0 - crack );
        heat *= 1.0 - 0.55 * uCool;
        vec3 c = lavaRamp( clamp( heat, 0.0, 0.93 ) ) * ( 0.62 + 0.38 * uRoom );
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
  const flameStuff = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uRoom: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vOwn;
      void main() {
        vUv = uv;
        vOwn = instanceColor.rgb;
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4( position, 1.0 );
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uRoom;
      varying vec2 vUv;
      varying vec3 vOwn;
      ${NOISE}
      void main() {
        float x = vUv.x - 0.5, y = vUv.y;
        float seed = vOwn.g * 37.0;
        // A tongue: wide at the foot, licking to a point, torn by what rises through it.
        float sway = ( lavaNoise( vec2( seed, uTime * 3.1 + y * 2.4 ) ) - 0.5 ) * 0.34 * y;
        float rise = lavaFbm( vec2( x * 5.0 + seed, y * 3.4 - uTime * 4.6 + seed ) );
        float width = 0.46 * pow( 1.0 - y, 0.75 ) * ( 0.6 + 0.8 * rise );
        float body = smoothstep( width, width * 0.35, abs( x - sway ) ) * smoothstep( 1.0, 0.72, y + 0.4 * ( 1.0 - rise ) );
        float a = body * vOwn.r;
        if ( a < 0.01 ) discard;
        // Yellow at the root, orange, red at the tip. No white.
        float heat = clamp( body * ( 1.1 - 0.95 * y ) * ( 0.7 + 0.5 * rise ), 0.0, 1.0 );
        vec3 c = mix( vec3( 0.75, 0.06, 0.008 ), vec3( 2.3, 0.62, 0.05 ), smoothstep( 0.1, 0.55, heat ) );
        c = mix( c, vec3( 2.7, 1.45, 0.24 ), smoothstep( 0.55, 0.95, heat ) );
        // By day a dark edge holds it against the light floor; in the dark it is added light.
        float add = mix( 0.55, 0.12, uRoom );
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
  })
  const tongues: { x: number; y: number; r: number; id: number }[] = []
  FIRE.ring.radii.forEach((r, ring) => {
    const n = Math.round((2 * Math.PI * r) / FIRE.ring.every)
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5 * hash(seed, i, 40 + ring)) / n) * Math.PI * 2
      const rr = r + (hash(seed, i, 50 + ring) - 0.5) * 12
      const x = FIRE.ring.x + Math.cos(a) * rr, y = FIRE.ring.y + Math.sin(a) * rr
      if (y < FIRE.ring.barLine || y > PAGE.h - 20 || x < 20 || x > PAGE.w - 20) continue
      tongues.push({ x, y, r: rr, id: tongues.length })
    }
  })
  const flames = new THREE.InstancedMesh(card, flameStuff, tongues.length)
  flames.frustumCulled = false
  flames.renderOrder = 9.5
  flames.userData.order = 9.5
  flames.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  const tint = new THREE.Color()
  tongues.forEach((_, i) => flames.setColorAt(i, tint.setRGB(0, 0, 0)))
  standing.add(flames)

  // Embers.
  const E = FIRE.embers
  const emberStuff = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, fog: false, transparent: true, depthWrite: false })
  const embers = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), emberStuff, E.count)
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

  return {
    object: lying,
    standing,
    pose(frame, s): void {
      const room = roomLightNow()
      const t2 = (frame - CUE.STAGE2) / SCENE.fps
      // The lake stands under the floor once the lava is up, and rises with it.
      lake.visible = s.fill > 0.55
      lake.position.z = -ARENA.seamDepth + (ARENA.seamDepth - FIRE.lake.under) * smooth((s.fill - 0.55) / 0.45)
      lakeStuff.uniforms.uTime!.value = t2
      lakeStuff.uniforms.uRoom!.value = room
      lakeStuff.uniforms.uCool!.value = s.cool

      // The ring.
      const f = FIRE.ring
      flames.visible = t2 > 0
      if (t2 > 0) {
        flameStuff.uniforms.uTime!.value = t2
        flameStuff.uniforms.uRoom!.value = room
        for (const g of tongues) {
          const burn = ringAt(frame, g.r) * (1 - 0.5 * s.cool)
          const c = slabCarry(g.x, g.y, frame)
          const near = clamp01((g.y - f.barLine) / f.barSoft)
          const own = 0.6 + 0.8 * hash(seed, g.id, 41)
          const high = f.high * burn * own * (0.35 + 0.65 * near)
          const wide = f.wide * (0.8 + 0.5 * hash(seed, g.id, 42)) * Math.min(1.3, 0.5 + 0.6 * burn)
          const z = Math.max(c.z, 0)
          const sx = ARENA.leanX - c.x / EYE, sy = ARENA.lean - c.y / EYE
          m4.set(wide, 0, sx * high, c.x + sx * z, 0, wide, sy * high, c.y + sy * z, 0, 0, high, z, 0, 0, 0, 1)
          flames.setMatrixAt(g.id, m4)
          flames.setColorAt(g.id, tint.setRGB(Math.min(1, burn * 1.4), hash(seed, g.id, 43), 0))
        }
        flames.instanceMatrix.needsUpdate = true
        if (flames.instanceColor) flames.instanceColor.needsUpdate = true
      }

      // Embers drift up through the whole second round, more of them the more lava there is.
      const tr = (frame - CUE.ROUND2) / SCENE.fps
      embers.visible = tr > 0
      if (tr > 0) {
        const many = clamp01(0.25 + 0.75 * s.fill) * (1 - 0.5 * s.cool)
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
          const thick = smooth(age / 0.6) * Math.pow(1 - age / life, 1.1) * clamp01(s.spill * 2.2) * 0.85
          ash.setColorAt(i, tint.setRGB(thick, Math.exp(-z / 260) * (1 - 0.6 * s.cool), h2))
        }
        ash.instanceMatrix.needsUpdate = true
        if (ash.instanceColor) ash.instanceColor.needsUpdate = true
      }
    },
    dispose(): void {
      lakeGeo.dispose()
      lakeStuff.dispose()
      card.dispose()
      flameStuff.dispose()
      embers.geometry.dispose()
      emberStuff.dispose()
      ash.geometry.dispose()
      ashStuff.dispose()
    }
  }
}
