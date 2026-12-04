// What is seen of the fight besides the figure: the hand blasts in the air and the flash and ring at every contact.
// Frame of `object`: the ground's own, as the finish's. x = page x - 960, y = 540 - page y, z = px above the page.
// Every piece is a flat card turned to the lens, so that it reads from any lens. Film only: hidden when no film frame is drawn or the frame is outside round two.
import * as THREE from 'three'
import { fightFxAt } from './choreo'

const FX = {
  balls: 4,
  hits: 8,
  // The sparks of a skid: how many at once at the most (two shoes, sixteen frames), and how bright the newest is.
  sparks: 32, spark: 1.6,
  // The streaks off a held contact: how many at once at the most, how bright. A wide flash's lower rays reach `low` of the upper ones (the Builder on strip 1h:
  // the lower rays lit the ground beside his legs) and its heart is `warm`: gold, not white, so that his white card keeps its edge against it; the hot white is the small core at the knuckles.
  streaks: 48, streak: 2.2, low: 0.5, warm: 0.3,
  // The sheet critic on strip 1i: the star's heart was pale cream and it laid a pale wash over his right edge. A wide flash's rays that point back along the
  // limb, toward him, end at `lee` of the others' reach; its gold is `deep` and its light `big` (at `power` the gold burnt out to cream).
  lee: 0.5, deep: [1.0, 0.6, 0.14] as [number, number, number], big: 2.0,
  // The hot core of a heavy blow (the same ruling: a round disc read as a lamp, a second small light of the machine): a splat squashed flat against the thing
  // struck, with a few uneven spikes, never round; white on the contact, yellow on the next frame, orange on the third. `splats`: how many at once;
  // `reach`: the card's half width in the core's radii (the longest spike); `tints`: the heart and the edge on each frame of its life.
  splats: 4, reach: 1.9, tints: [[[1.0, 0.98, 0.94], [1.0, 0.82, 0.36]], [[1.0, 0.86, 0.3], [1.0, 0.62, 0.12]], [[1.0, 0.55, 0.12], [0.9, 0.34, 0.05]]] as [number, number, number][][],
  // The dust of a skid: as many puffs, warm grey, drawn as paint and not as light (it must be dark on the white floor).
  dust: [0.3, 0.27, 0.24] as [number, number, number],
  dusts: 56,
  // A stomp's dust on scorched, glowing ground: pale and warm, still paint and not light.
  pale: [0.62, 0.5, 0.38] as [number, number, number],
  // A ball: three cards from head to tail; the head's size in ball radii, the tail's share of it; the burst when it lands.
  head: 3.2, tail: 0.55, burst: 2.4,
  // A blast's flash: how many radii wide on the contact frame and how fast it dies (per frame); the ring: how far it has gone at each age, in radii, and how thin it is.
  // The flash is small, a star behind the fist; the ring is no drawn hoop but a soft swell of light that widens and fades (`thin` is the half width of its soft band, in card radii).
  // `back`: the flash and the swell stand this many px behind the contact as the lens sees it, so that the limb that lands is drawn dark and whole against them.
  back: 22,
  // A hammer blow's flash stands only `near` px behind the contact (the helm's top is under it and would hide it), and over the frames its contact is held the flash is 1 / (1 + `fade` x its age) of itself: half on the second frame (the sheet critic on 1g-b: half on 9040), a third on the third
  // (the sheet critic on strip 1b: the glove outlined on every contact frame, 40 px or more across).
  near: 12, fade: 1,
  // A small star that stands before a plate, at the wrist, has only the thin arm before it: `near` px behind is enough.
  // A wide flash that stands before a plate (`out`, see choreo.ts) has nothing to hide it, and the arm that lands may be the far one: it stands `far` px behind.
  far: 40,
  // A wide flash is told `far` px behind its own middle, as the lens sees it (the sheet critic's ruling on sheet C39 and the Builder's on C36b: behind the
  // gloves, never over them; at `fore` px its rays crossed the arms and the card, which stand farther from the lens than the glove that lands): glove,
  // arm, leg and card hide what they cover. A small star at the knuckles (or the sole) is told `front` px NEARER the lens than it stands: before the glove, the lamp and the
  // plate (the sheet critic's ruling on sheet C28 and the Builder's word on it: at the wrist it marked the arm, not the blow, and told behind the contact it
  // was not seen at all on the uppercut; seen from the side the helm's own flank is nearer the lens than the fist that lands on its face).
  fore: 3, front: 90,
  flash: 1.25, die: 0.45, ring: [0.3, 0.55, 0.75, 0.9, 1.02, 1.12, 1.2, 1.26], thin: 0.42, swell: 0.3,
  gold: [1.0, 0.78, 0.3] as [number, number, number],
  // The two ends of a warm streak: its tail and its head.
  warmStreak: [[1.0, 0.42, 0.06], [1.0, 0.8, 0.3]] as [number, number, number][],
  // A hard landing's dust: mid grey, darker than the pale floor and lighter than the dark slabs.
  grey: [0.46, 0.43, 0.4] as [number, number, number],
  white: [1.0, 0.97, 0.9] as [number, number, number],
  power: 2.6
} as const

const VERT = /* glsl */ `
uniform float uSize;
uniform float uBack;
uniform vec3 uOff;
uniform vec3 uArm;
uniform float uLine;
varying vec2 vUv;
varying float vTurn;
void main() {
  vUv = position.xy * 2.0;
  // The rays are turned so that the limb that lands lies between two of them as this lens sees it (the sheet critic on strip 1e: the flash behind arm and glove, never along the arm).
  vec2 arm = (modelViewMatrix * vec4(uArm, 0.0)).xy;
  vTurn = dot(arm, arm) > 1e-6 ? atan(arm.y, arm.x) + 0.3927 : 0.0;
  vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  // A streak (uLine, its width in px): the card lies along uArm as this lens sees it, uSize long.
  if (uLine > 0.0) { vec2 way = dot(arm, arm) > 1e-6 ? normalize(arm) : vec2(1.0, 0.0); mv.xy += way * position.x * uSize + vec2(-way.y, way.x) * position.y * uLine; }
  else mv.xy += position.xy * uSize;
  gl_Position = projectionMatrix * mv;
  // Its depth is told as if it stood uBack px farther from the lens: the fist that lands is nearer than its flash and so hides it, from any lens.
  // uOff: where the thing that hides it stands, from the card's own middle (none: the card's middle).
  vec4 mid = modelViewMatrix * vec4(uOff, 1.0);
  vec4 deep = projectionMatrix * vec4(mv.xy, mid.z - uBack, 1.0);
  gl_Position.z = deep.z / deep.w * gl_Position.w;
}`
// uKind 0: a soft ball, white in the middle, gold at the edge. 1: a flash, a small white heart with eight thin rays. 2: a soft swell of light, no edge anywhere.
const FRAG = /* glsl */ `
uniform float uKind;
uniform float uGain;
uniform float uAt;
uniform float uThin;
uniform vec3 uGold;
uniform vec3 uWhite;
uniform float uLow;
uniform float uWarm;
uniform float uLee;
varying vec2 vUv;
varying float vTurn;
void main() {
  float r = length(vUv);
  if (uKind > 4.5) {
    // A splat: half a disc flat against the thing struck (p runs along the blow, 0 on the struck face; q along the face), and five uneven spikes thrown back
    // and along the face. uAt: the disc's radius in the card's own half width.
    float aim = vTurn - 0.3927;
    vec2 way = vec2(cos(aim), sin(aim));
    float p = dot(vUv, way), q = dot(vUv, vec2(-way.y, way.x));
    if (p > 0.06) discard;
    float body = smoothstep(uAt, uAt * 0.55, length(vec2(p * 2.0, q)));
    float th = atan(q, -p), spikes = 0.0;
    // No spike straight back: that one lay along his arm (my own draw of 8194712e).
    spikes = max(spikes, pow(max(0.0, cos(th - 1.48)), 90.0) * smoothstep(1.0, 0.2, r / 1.0));
    spikes = max(spikes, pow(max(0.0, cos(th - 1.0)), 90.0) * smoothstep(1.0, 0.2, r / 0.7));
    spikes = max(spikes, pow(max(0.0, cos(th + 0.95)), 90.0) * smoothstep(1.0, 0.2, r / 0.82));
    spikes = max(spikes, pow(max(0.0, cos(th + 1.5)), 90.0) * smoothstep(1.0, 0.2, r / 0.6));
    float al = max(body, spikes) * smoothstep(0.06, 0.0, p);
    gl_FragColor = vec4(mix(uGold, uWhite, max(body, spikes * 0.5)) * uGain, al * min(1.0, uGain));
    return;
  }
  if (uKind > 3.5) {
    // A streak: thin, brightest at its head (the end it flies toward), gone at its tail.
    float along = vUv.x * 0.5 + 0.5;
    gl_FragColor = vec4(mix(uGold, uWhite, along * along) * uGain, (1.0 - abs(vUv.y)) * smoothstep(0.0, 0.5, along) * smoothstep(1.0, 0.85, along) * min(1.0, uGain));
    return;
  }
  if (r > 1.0) discard;
  float a;
  vec3 c;
  if (uKind < 0.5) {
    float core = smoothstep(0.55, 0.0, r);
    a = smoothstep(1.0, 0.25, r);
    c = mix(uGold, uWhite, core);
  } else if (uKind < 1.5) {
    float ang = atan(vUv.y, vUv.x) - vTurn;
    float rays = pow(abs(cos(ang * 4.0)), 14.0);
    float heart = smoothstep(0.42, 0.0, r);
    // uLow: the rays that point down the screen end at this share of the others' reach. uWarm: how white the heart and the rays are (1: as a small star).
    // uLee: the rays that point back along the limb (toward him) end at this share too.
    float reach = mix(uLow, 1.0, smoothstep(-0.35, 0.25, vUv.y / max(r, 1e-3))) * mix(1.0, uLee, smoothstep(0.2, 0.7, -cos(ang + 0.3927)));
    a = max(heart * mix(0.75, 1.0, uWarm), rays * smoothstep(1.0, 0.15, r / reach));
    c = mix(uGold, uWhite, max(heart, rays * 0.6) * uWarm);
  } else if (uKind < 2.5) {
    float d = (r - uAt) / uThin;
    a = exp(-d * d) * smoothstep(1.0, 0.6, r);
    c = mix(uGold, uWhite, 0.5);
  } else {
    // Dust: a soft puff of one colour; uGain is how dense it is, never its brightness.
    gl_FragColor = vec4(uGold, smoothstep(1.0, 0.15, r) * min(1.0, uGain));
    return;
  }
  gl_FragColor = vec4(c * uGain, a * min(1.0, uGain));
}`

function card(kind: number): THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial> {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, depthTest: true, toneMapped: false, fog: false, blending: kind === 3 ? THREE.NormalBlending : THREE.AdditiveBlending,
      uniforms: { uSize: { value: 1 }, uBack: { value: kind === 0 ? 0 : FX.back }, uOff: { value: new THREE.Vector3() }, uArm: { value: new THREE.Vector3() }, uLine: { value: 0 }, uLow: { value: 1 }, uWarm: { value: 1 }, uLee: { value: 1 }, uKind: { value: kind }, uGain: { value: 1 }, uAt: { value: 0.5 }, uThin: { value: FX.thin }, uGold: { value: new THREE.Vector3(...FX.gold) }, uWhite: { value: new THREE.Vector3(...FX.white) } }
    })
  )
  m.frustumCulled = false
  m.visible = false
  // The balls are drawn over him (they are in the air between him and the lens or beside him). The flash and the swell of a blow are behind the limb that lands:
  // his limbs are solid and drawn first, so it is the depth (uBack) that keeps them dark; the order 5.5 keeps his rim lights (6 and up) over the flash.
  m.renderOrder = kind === 0 ? 30 : kind === 3 ? 29 : 5.5
  return m
}

export interface FightFx {
  object: THREE.Object3D
  // Draws the film frame; null, or a frame outside round two, hides everything.
  pose(frame: number | null): void
  // How many cards are up: for tests and for the count of draws.
  shown(): number
  dispose(): void
}

export function makeFightFx(): FightFx {
  const object = new THREE.Group()
  object.name = 'fight-fx'
  const balls = Array.from({ length: FX.balls * 3 }, () => card(0))
  const flashes = Array.from({ length: FX.hits }, () => card(1))
  const rings = Array.from({ length: FX.hits }, () => card(2))
  type Card = THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>
  // The sparks, the streaks, the cores and the dust are FILM ONLY and are many (140 cards, each with its own material): they are made at the first film frame
  // that draws one, all four pools at once and in this order, never when the page is made. The live page (whose frame is always null) so makes the 28 cards it
  // made before round two was written and its warm-up asks the renderer for nothing of theirs: tests/b-boss-warm went red on exactly that (the wiring helper,
  // 11:09Z: 140 more stand-ins, the warm-up 70 frames longer). The film draws frame by frame, so a program made on the frame that first needs it costs no picture.
  let sparks: Card[] = [], streaks: Card[] = [], splats: Card[] = [], dusts: Card[] = []
  const all: Card[] = [...balls, ...flashes, ...rings]
  object.add(...all)
  const late = (): void => {
    if (sparks.length > 0) return
    sparks = Array.from({ length: FX.sparks }, () => card(0))
    streaks = Array.from({ length: FX.streaks }, () => { const m = card(4); m.material.uniforms.uBack!.value = 0; m.renderOrder = 30; return m })
    splats = Array.from({ length: FX.splats }, () => { const m = card(5); m.material.uniforms.uBack!.value = 0; m.material.uniforms.uAt!.value = 1 / FX.reach; m.renderOrder = 31; return m })
    dusts = Array.from({ length: FX.dusts }, () => { const m = card(3); m.material.uniforms.uGold!.value = new THREE.Vector3(...FX.dust); m.material.uniforms.uBack!.value = 0; return m })
    const more = [...sparks, ...streaks, ...splats, ...dusts]
    all.push(...more)
    object.add(...more)
  }
  object.visible = false
  const set = (m: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>, x: number, y: number, z: number, size: number, gain: number): void => {
    m.visible = true
    m.position.set(x - 960, 540 - y, z)
    m.material.uniforms.uSize!.value = size
    m.material.uniforms.uGain!.value = gain
  }
  return {
    object,
    pose(frame: number | null): void {
      for (const m of all) m.visible = false
      if (frame === null) { object.visible = false; return }
      // `frame` is the film file's; outside round two the lists are empty.
      const fx = fightFxAt(frame)
      object.visible = fx.blasts.length + fx.hits.length + fx.sparks.length > 0
      if (fx.sparks.length > 0) late()
      fx.sparks.filter((k) => !k.dust && !k.line && !k.splat).slice(-FX.sparks).forEach((k, n) => set(sparks[n]!, k.x, k.y, k.z, k.r * 2, FX.spark * k.a))
      // The hot core of a heavy blow is told `near` px nearer the lens than it stands (at its own depth the glove hid ALL of it and the plate's near edge the
      // rest: my own draw of 8194712e, nothing lit on 9039). It keeps off the fist's face by its place and its shape (choreo.ts: its flat side `past` the
      // knuckles, half as deep as wide), not by its depth.
      fx.sparks.filter((k) => k.splat).slice(-FX.splats).forEach((k, n) => {
        const m = splats[n]!, tint = FX.tints[Math.min(FX.tints.length - 1, k.heat ?? 0)]!
        ;(m.material.uniforms.uArm!.value as THREE.Vector3).set(k.splat![0], -k.splat![1], k.splat![2])
        ;(m.material.uniforms.uWhite!.value as THREE.Vector3).set(...tint[0]!)
        ;(m.material.uniforms.uGold!.value as THREE.Vector3).set(...tint[1]!)
        m.material.uniforms.uBack!.value = -(k.near ?? 0)
        set(m, k.x, k.y, k.z, k.r * 2 * FX.reach, FX.spark * k.a)
      })
      fx.sparks.filter((k) => k.line).slice(-FX.streaks).forEach((k, n) => {
        const m = streaks[n]!, way = k.line!
        // A warm streak (`heat`): orange with a yellow head, to tell against his white card and the pale floor (the sheet critic on sheet 1q-a, fault 5).
        ;(m.material.uniforms.uGold!.value as THREE.Vector3).set(...(k.heat !== undefined ? FX.warmStreak[0] : FX.gold))
        ;(m.material.uniforms.uWhite!.value as THREE.Vector3).set(...(k.heat !== undefined ? FX.warmStreak[1] : FX.white))
        ;(m.material.uniforms.uArm!.value as THREE.Vector3).set(way[0], -way[1], way[2])
        m.material.uniforms.uLine!.value = k.r
        // A streak that comes out toward the lens from under the thing struck is told that much nearer the lens.
        m.material.uniforms.uBack!.value = -(k.near ?? 0)
        set(m, k.x, k.y, k.z, Math.hypot(way[0], way[1], way[2]), FX.streak * k.a)
      })
      fx.sparks.filter((k) => k.dust).slice(-FX.dusts).forEach((k, n) => { (dusts[n]!.material.uniforms.uGold!.value as THREE.Vector3).set(...(k.pale ? FX.pale : k.grey ? FX.grey : FX.dust)); set(dusts[n]!, k.x, k.y, k.z, k.r * 2, k.a) })
      fx.blasts.slice(-FX.balls).forEach((b, n) => {
        const size = b.r * FX.head * (b.hit ? FX.burst : 1)
        for (let k = 0; k < 3; k++) {
          const t = 1 - k / 2
          const part = b.hit ? (k === 0 ? 1 : 0) : 1 - (1 - FX.tail) * (k / 2)
          if (part <= 0) continue
          set(balls[n * 3 + k]!, b.from[0] + (b.to[0] - b.from[0]) * t, b.from[1] + (b.to[1] - b.from[1]) * t, b.from[2] + (b.to[2] - b.from[2]) * t, size * part, FX.power * (k === 0 ? 1 : 0.6))
        }
      })
      fx.hits.slice(-FX.hits).forEach((h, n) => {
        // A fist or a shoe: the star behind it on the contact frame, its own width, and nothing after.
        flashes[n]!.material.uniforms.uBack!.value = h.back !== undefined ? h.back : h.front ? -FX.front : h.at ? FX.far : h.out && h.big ? FX.far : h.big || h.out ? FX.near : FX.back
        const off = flashes[n]!.material.uniforms.uOff!.value as THREE.Vector3
        const arm = flashes[n]!.material.uniforms.uArm!.value as THREE.Vector3
        if (h.along) arm.set(h.along[0], -h.along[1], h.along[2]); else arm.set(0, 0, 0)
        if (h.at) off.set(h.at[0] - h.x - (h.out?.[0] ?? 0), -(h.at[1] - h.y - (h.out?.[1] ?? 0)), h.at[2] - h.z); else off.set(0, 0, 0)
        flashes[n]!.material.uniforms.uLow!.value = h.limb && h.big ? FX.low : 1
        flashes[n]!.material.uniforms.uWarm!.value = h.limb && h.big ? FX.warm : 1
        flashes[n]!.material.uniforms.uLee!.value = h.limb && h.big && h.along ? FX.lee : 1
        ;(flashes[n]!.material.uniforms.uGold!.value as THREE.Vector3).set(...(h.limb && h.big ? FX.deep : FX.gold))
        if (h.limb) { const k = h.big ? 1 / (1 + FX.fade * h.age) : 1; set(flashes[n]!, h.x + (h.out?.[0] ?? 0), h.y + (h.out?.[1] ?? 0), h.z, h.r * 2 * k, (h.big ? FX.big : FX.power) * k); return }
        const flash = Math.max(0, 1 - h.age * FX.die)
        if (flash > 0) set(flashes[n]!, h.x, h.y, h.z, h.r * FX.flash * (0.7 + 0.3 * flash), FX.power * flash)
        const ring = rings[n]!
        // The ring runs its whole way out in the hit's own life.
        const at = FX.ring[Math.min(FX.ring.length - 1, Math.max(0, Math.floor((h.age * FX.ring.length) / h.life)))]!
        set(ring, h.x, h.y, h.z, h.r * 2 * 2, FX.power * FX.swell * Math.max(0, 1 - h.age / h.life))
        ring.material.uniforms.uAt!.value = at / 2
      })
    },
    shown: (): number => (object.visible ? all.filter((m) => m.visible).length : 0),
    dispose(): void {
      for (const m of all) { m.geometry.dispose(); m.material.dispose() }
    }
  }
}
