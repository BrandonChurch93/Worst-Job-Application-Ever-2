import * as THREE from 'three'
import { WARM } from '../../../boss/tune'
import { once, slept, slice, stepsOf, whole, type SlicedMaker, type Steps } from '../../../boss/slices'
import type { PartMaker, RealContext } from '../../../real/types'
import type { Shape } from '../../../stage/types'

// A stand-in: the same material on a thing of the same kind with the same attributes and nothing to draw, so the renderer makes for it the program it will need for the thing itself.
function standIns(o: THREE.Object3D, seen: Set<string>, out: THREE.Object3D[]): void {
  const src = o as THREE.Mesh
  if (!src.geometry || !src.material || (o as THREE.SkinnedMesh).isSkinnedMesh || (o as unknown as THREE.Sprite).isSprite) return
  if (Object.keys(src.geometry.morphAttributes).length > 0) return
  const many = (o as THREE.InstancedMesh).isInstancedMesh === true
  const tint = many && (o as THREE.InstancedMesh).instanceColor !== null
  const kind = many ? 'many' : (o as unknown as THREE.Points).isPoints ? 'points' : (o as unknown as THREE.Line).isLine ? 'line' : 'mesh'
  const names = Object.keys(src.geometry.attributes).sort().join(',')
  for (const material of Array.isArray(src.material) ? src.material : [src.material]) {
    const key = [material.uuid, kind, tint, names, src.castShadow, src.receiveShadow, src.layers.mask, src.customDepthMaterial?.uuid ?? ''].join('|')
    if (seen.has(key)) continue
    seen.add(key)
    const g = new THREE.BufferGeometry()
    for (const [name, a] of Object.entries(src.geometry.attributes)) {
      const size = a.itemSize
      g.setAttribute(name, (a as THREE.InstancedBufferAttribute).isInstancedBufferAttribute ? new THREE.InstancedBufferAttribute(new Float32Array(size), size) : new THREE.BufferAttribute(new Float32Array(3 * size), size))
    }
    g.setDrawRange(0, 0)
    let t: THREE.Mesh | THREE.Points | THREE.LineSegments
    if (many) {
      const m = new THREE.InstancedMesh(g, material, 1)
      if (tint) m.setColorAt(0, new THREE.Color(0, 0, 0))
      t = m
    } else if (kind === 'points') t = new THREE.Points(g, material)
    else if (kind === 'line') t = new THREE.LineSegments(g, material)
    else t = new THREE.Mesh(g, material)
    t.frustumCulled = false
    t.castShadow = src.castShadow
    t.receiveShadow = src.receiveShadow
    t.layers.mask = src.layers.mask
    t.renderOrder = src.renderOrder
    if (src.customDepthMaterial) t.customDepthMaterial = src.customDepthMaterial
    out.push(t)
  }
}

export interface Once { make(): THREE.Object3D[]; steps?(): Steps<THREE.Object3D[]>; drop(o: THREE.Object3D): void }

// The arrow's sweat and steam, as the arrow's own maker marks them.
const EFFECTS = 'cursor-effects'

interface Card { renderer: THREE.WebGLRenderer; scene: THREE.Object3D; camera: THREE.Camera }
interface Slot { inner: SlicedMaker; like: Shape; more?: Once; ahead: THREE.Object3D | null; run: Steps<THREE.Object3D> | null; lives: number }

export interface WarmState { ahead: boolean[]; making: boolean; queued: number; asked: number; waiting: number; shown: number; frames: number; done: boolean }
export interface WarmUp {
  seat(inner: PartMaker): PartMaker
  part(inner: PartMaker, like: Shape, more?: Once): PartMaker
  state(): WarmState
}

function free(t: THREE.Object3D): void {
  ;(t as THREE.Mesh).geometry.dispose()
  if ((t as THREE.InstancedMesh).isInstancedMesh) (t as THREE.InstancedMesh).dispose()
}

// The warm-up. `seat` wraps a part that is on the page from its first frame: once the page has seated and its landing is over, the parts given to `part` are made out of sight.
// `clock` gives the wall clock in seconds, or null: with a clock a frame makes parts of them for WARM.slice seconds and at least one part; without one, each is made whole, one a frame.
// With a clock the parts are made after the frame's own work, once the page has placed and drawn it. A frame that has by then cost WARM.slice seconds since the page's first question about the seated part is a busy one:
// no part known to be long is begun in it, and from WARM.full seconds nothing is made in it. Never two frames in a row go without a part: the frame after one that made nothing makes one part whatever it has cost.
// A part the page asks for while it is being made is finished there and then. The arrow's own effects, which the fight shows first, are warmed with the rest.
// Every material of theirs then has its program made by the renderer's own compileAsync, which builds beside the main thread, at most WARM.most less WARM.spare programs a frame; when all are ready each is drawn WARM.frames times on a stand-in, WARM.show more a frame.
// The part made ahead is handed over when the page first asks for it. The renderer is reached through the first stand-in, which stands for a thing already on show and so makes nothing.
export function warmUp(clock: () => number | null = () => null): WarmUp {
  const slots: Slot[] = []
  const hall = new THREE.Group()
  hall.name = 'warm-up'
  const seen = new Set<string>()
  let queue: THREE.Object3D[] = []
  let asked: THREE.Object3D[] = []
  let shown: { t: THREE.Object3D; from: number }[] = []
  let eye: THREE.Object3D | null = null
  let card: Card | null = null
  let last: RealContext | null = null
  let drawn = false
  let frames = 0
  let seated = -1
  let waiting = 0
  let run = 0
  let live = 0
  let done = false
  let checking = false
  let effects = false
  let began: { ctx: RealContext; at: number } | null = null
  let idle = false

  const more = (x: Once): Steps<THREE.Object3D[]> => (x.steps ? x.steps() : once(() => x.make()))
  function* build(slot: Slot, s: Shape, ctx: RealContext, parts: boolean): Steps<THREE.Object3D> {
    const group = parts ? yield* stepsOf(slot.inner, s, ctx) : slot.inner.make(s, ctx)
    if (parts) yield
    const extra = !slot.more ? [] : parts ? yield* more(slot.more) : slot.more.make()
    group.userData.once = extra
    if (parts) yield
    if (live > 0 && !done) {
      group.traverse((c) => standIns(c, seen, queue))
      for (const x of extra) x.traverse((c) => standIns(c, seen, queue))
    }
    return group
  }

  const letGo = (slot: Slot, group: THREE.Object3D): void => {
    for (const x of (group.userData.once ?? []) as THREE.Object3D[]) slot.more?.drop(x)
    group.userData.once = []
    slot.inner.drop?.(group)
  }

  const reset = (): void => {
    for (const x of slots) {
      if (x.ahead) letGo(x, x.ahead)
      x.ahead = null
      x.run?.return(undefined as never)
      x.run = null
    }
    effects = false
    began = null
    idle = false
    for (const t of [...queue, ...asked, ...shown.map((x) => x.t)]) free(t)
    if (eye) free(eye)
    hall.clear()
    hall.removeFromParent()
    queue = []
    asked = []
    shown = []
    eye = null
    card = null
    last = null
    seen.clear()
    drawn = false
    frames = 0
    seated = -1
    waiting = 0
    run++
    done = false
  }

  const step = (o: THREE.Object3D, ctx: RealContext): void => {
    if (done || ctx === last) return
    last = ctx
    if (hall.parent !== o) o.add(hall)
    if (drawn) {
      drawn = false
      frames++
    }
    if (!eye) {
      const first: THREE.Object3D[] = []
      o.traverse((c) => { if (first.length === 0 && c.visible) standIns(c, new Set(), first) })
      if (first.length === 0) return
      eye = first[0]!
      eye.onBeforeRender = (renderer, scene, camera): void => {
        if ((scene as THREE.Scene).overrideMaterial) return
        card = { renderer, scene, camera }
        drawn = true
      }
      hall.add(eye)
    }
    if (ctx.turning) {
      seated = -1
      return
    }
    if (seated < 0) seated = ctx.time
    if (ctx.time - seated < WARM.after) return
    const next = slots.find((x) => x.ahead === null && x.lives === 0)
    if (next) {
      if (clock() === null) {
        next.ahead = whole(next.run ?? build(next, next.like, ctx, false))
        next.run = null
        return
      }
      const mine = run
      queueMicrotask(() => {
        const from = clock()
        if (mine !== run || from === null || next.ahead !== null || next.lives > 0) return
        const cost = began?.ctx === ctx ? from - began.at : 0
        const busy = cost < WARM.slice ? false : idle ? 'one' : cost < WARM.full ? 'light' : 'none'
        next.run ??= build(next, next.like, ctx, true)
        const r = slice(next.run, () => (clock() ?? from) - from >= WARM.slice, busy)
        idle = slept()
        if (r.done) {
          next.ahead = r.value
          next.run = null
        }
      })
      return
    }
    if (!effects && card) {
      effects = true
      card.scene.traverse((c) => { if (c.userData.part === EFFECTS) standIns(c, seen, queue) })
    }
    if (queue.length > 0) {
      if (!card) return
      const to = card
      const held = (): number => to.renderer.info.programs?.length ?? 0
      const from = held()
      const mine = run
      const ready = (): void => { if (mine === run) waiting-- }
      while (queue.length > 0 && held() - from + 2 <= WARM.most - WARM.spare) {
        const t = queue.shift()!
        asked.push(t)
        waiting++
        to.renderer.compileAsync(t, to.camera, to.scene as THREE.Scene).then(ready, ready)
      }
      return
    }
    if (waiting > 0) return
    for (let n = 0; n < WARM.show && asked.length > 0; n++) {
      const t = asked.shift()!
      hall.add(t)
      shown.push({ t, from: frames })
    }
    while (shown.length > 0 && frames - shown[0]!.from >= WARM.frames) {
      const t = shown.shift()!.t
      hall.remove(t)
      free(t)
    }
    if (asked.length > 0 || shown.length > 0) return
    free(eye)
    hall.clear()
    hall.removeFromParent()
    eye = null
    began = null
    done = true
  }

  return {
    seat(inner: PartMaker): PartMaker {
      return {
        key(s: Shape, ctx: RealContext): string | null {
          if (!done && began?.ctx !== ctx) {
            const at = clock()
            began = at === null ? null : { ctx, at }
          }
          return inner.key(s, ctx)
        },
        make(s: Shape, ctx: RealContext): THREE.Object3D {
          live++
          return inner.make(s, ctx)
        },
        pose(o: THREE.Object3D, s: Shape, ctx: RealContext): void {
          inner.pose?.(o, s, ctx)
          step(o, ctx)
        },
        drop(o: THREE.Object3D): void {
          if (hall.parent === o) o.remove(hall)
          inner.drop?.(o)
          live--
          if (live > 0 || checking) return
          checking = true
          queueMicrotask(() => {
            checking = false
            if (live === 0) reset()
          })
        }
      }
    },
    part(inner: PartMaker, like: Shape, more?: Once): PartMaker {
      const slot: Slot = { inner, like, more, ahead: null, run: null, lives: 0 }
      slots.push(slot)
      return {
        key: (s: Shape, ctx: RealContext): string | null => inner.key(s, ctx),
        make(s: Shape, ctx: RealContext): THREE.Object3D {
          const group = slot.ahead ?? whole(slot.run ?? build(slot, s, ctx, false))
          slot.ahead = null
          slot.run = null
          slot.lives++
          return group
        },
        pose(group: THREE.Object3D, s: Shape, ctx: RealContext): void {
          inner.pose?.(group, s, ctx)
        },
        drop(group: THREE.Object3D): void {
          slot.lives--
          letGo(slot, group)
        }
      }
    },
    state: (): WarmState => ({ ahead: slots.map((x) => x.ahead !== null), making: slots.some((x) => x.run !== null), queued: queue.length, asked: asked.length, waiting, shown: shown.length, frames, done })
  }
}
