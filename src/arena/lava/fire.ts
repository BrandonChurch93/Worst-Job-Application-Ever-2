// What burns and floats over the film's floor besides the lava in the seams: the ring of fire of the second stage, the lake that
// stands under the slabs once the lava is at the brim, the embers that drift up through the second round, and the smoke and ash
// that rise from the lake. Film only: made by the lava, which is made the first time a frame of the real film is drawn.
import { clearOfBar } from './bar'
import * as THREE from 'three'
import { CUE, SCENE } from '../../boss/film/cues'
import { ARENA, EYE, PAGE, SEAMS } from '../layout'
import { roomDimNow, roomLightNow } from '../roomlight'
import { SLAB, slabAt, slabCarry } from './slabs'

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
    // How near a seam a tongue must stand to be one that burns on, px.
    edge: 34,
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
        heat *= 1.0 - 0.55 * uCool;
        vec3 c = lavaRamp( clamp( heat, 0.0, 1.0 ) ) * ( 0.62 + 0.38 * uRoom );
        c += vec3( 0.0, 0.2, 0.55 ) * smoothstep( 0.88, 1.0, heat );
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
        // A tongue: wide at the foot, licking to a point that wanders, torn by what rises through it, and breaking:
        // gaps open across it toward the tip, so its head comes away.
        float sway = ( lavaNoise( vec2( seed, uTime * 3.1 + y * 2.4 ) ) - 0.5 ) * 0.9 * y;
        float rise = lavaFbm( vec2( x * 5.0 + seed, y * 3.4 - uTime * 4.6 + seed ) );
        float width = 0.4 * ( 0.5 + 0.5 * sin( min( 1.0, y * 3.4 ) * 1.5708 ) ) * pow( 1.0 - y, 0.7 + 0.9 * vOwn.g ) * ( 0.5 + 0.9 * rise );
        float body = smoothstep( width, width * 0.12, abs( x - sway ) ) * smoothstep( 1.0, 0.8, y ) * smoothstep( 0.0, 0.05, y );
        float torn = lavaNoise( vec2( seed * 3.0, y * 5.5 - uTime * 6.5 ) );
        body *= 1.0 - smoothstep( 0.3, 0.85, y ) * smoothstep( 0.46, 0.6, torn );
        float a = body * vOwn.r;
        if ( a < 0.01 ) discard;
        // Yellow at the root, orange in the body, red at the tip and at the edge. No white, and not so bright that the lens clips it flat.
        float heat = clamp( body * ( 1.08 - 1.05 * y ) * ( 0.6 + 0.55 * rise ), 0.0, 1.0 );
        vec3 c = mix( vec3( 0.5, 0.03, 0.004 ), vec3( 1.5, 0.36, 0.028 ), smoothstep( 0.08, 0.5, heat ) );
        c = mix( c, vec3( 1.85, 0.9, 0.13 ), smoothstep( 0.55, 0.95, heat ) );
        // By day a dark edge holds it against the light floor; in the dark it is added light.
        float add = mix( 0.7, 0.5, uRoom );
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
  const tongues: { x: number; y: number; r: number; id: number; stays: boolean }[] = []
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
    tongues.push({ x, y, r: rr, id: tongues.length, stays: edge < R.edge && hash(seed, i, 51) < R.stays })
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
      uRoom: { value: 0 }, uTime: { value: 0 }, uPage: { value: new THREE.Vector2(PAGE.w / 2, PAGE.h / 2) },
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
      uniform float uFront, uTo, uDark, uGlow, uRoom, uTime;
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
        gl_FragColor = vec4( vec3( 1.6, 0.4, 0.03 ) * hot * ( 0.4 + 0.6 * uRoom ), soot * uDark );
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
  const emberStuff = clearOfBar(new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, fog: false, transparent: true, depthWrite: false }))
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
      scorch.visible = t2 > 0
      scorchStuff.uniforms.uFront!.value = frontAt(frame)
      scorchStuff.uniforms.uRoom!.value = room
      scorchStuff.uniforms.uTime!.value = t2
      if (t2 > 0) {
        flameStuff.uniforms.uTime!.value = t2
        flameStuff.uniforms.uRoom!.value = room
        for (const g of tongues) {
          const burn = ringAt(frame, g.r, g.stays) * (1 - 0.5 * s.cool)
          if (burn < f.out) {
            m4.makeScale(0, 0, 0)
            flames.setMatrixAt(g.id, m4)
            continue
          }
          const c = slabCarry(g.x, g.y, frame)
          const near = clamp01((g.y - f.barLine) / f.barSoft)
          // Each its own: most are small, a few stand tall.
          const own = hash(seed, g.id, 41), big = own * own
          const high = (f.high[0] + (f.high[1] - f.high[0]) * big) * (0.12 + 0.88 * burn) * (0.35 + 0.65 * near)
          const wide = (f.wide[0] + (f.wide[1] - f.wide[0]) * hash(seed, g.id, 42)) * (0.55 + 0.45 * burn)
          const z = Math.max(c.z, 0)
          // It leans the way the front runs, and with a wind of its own.
          const out = f.lean * (0.3 + 0.7 * burn) * (g.stays && burn < 0.5 ? 0.2 : 1)
          const ox = ((g.x - f.x) / g.r) * out + 0.12 * (hash(seed, g.id, 44) - 0.5), oy = (-(g.y - f.y) / g.r) * out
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
      scorchGeo.dispose()
      scorchStuff.dispose()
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
