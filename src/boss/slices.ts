import type * as THREE from 'three'
import type { PartMaker, RealContext } from '../real/types'
import type { Shape } from '../stage/types'

// Making in parts. A maker written as steps yields between its parts; taken in one go it is the same making as before.
export type Steps<T> = Generator<void, T, void>

// A maker of the site that can also be made in parts. Without `steps` it is one part.
export interface SlicedMaker extends PartMaker {
  steps?(s: Shape, ctx: RealContext): Steps<THREE.Object3D>
}

// About how many cells of a picture are painted between two pauses; `dear`: of a picture each of whose cells is several readings of noise.
export const PART = { cells: 8192, dear: 2048 }

const WAIT = {}
let spent: (() => boolean) | null = null
let made = 0
let held = 0
let ended = false
let pause = false
let single = false
let light = false
let nothing = false
const longNext = new WeakSet<object>()

// All the steps in one go.
export function whole<T>(g: Steps<T>): T {
  const kept = spent
  spent = null
  try {
    let r = g.next()
    while (!r.done) r = g.next()
    return r.value
  } finally {
    spent = kept
  }
}

// One frame's share: steps are taken until they end or `over` says the time is up. At least one is taken.
// `busy` says what the frame has cost already. 'light': no part known to be long is begun in it, so a frame whose first part is a long one makes nothing; 'none': nothing is made; 'one': one step is taken and no more, a long one too.
export function slice<T>(g: Steps<T>, over: () => boolean, busy: false | 'light' | 'none' | 'one' = false): IteratorResult<void, T> {
  nothing = busy === 'none' || (busy === 'light' && longNext.has(g))
  if (nothing) return { done: false, value: undefined }
  longNext.delete(g)
  spent = over
  made = 0
  ended = false
  pause = false
  single = busy === 'one'
  light = busy === 'light'
  try {
    let r = g.next()
    made++
    while (!r.done && !ended && !single && !over()) {
      r = g.next()
      made++
    }
    if (!r.done && pause) longNext.add(g)
    return r
  } finally {
    spent = null
    single = false
    light = false
  }
}

// Whether the last share made nothing, the frame being a busy one.
export const slept = (): boolean => nothing

// A pause before a part known to be long: the frame's share ends here, so that the long part is the first of the next frame.
export function* alone(): Steps<void> {
  if (!spent) return
  ended = true
  pause = true
  yield
}

// Called before a thing is made that its maker keeps for good: when the frame's time is up and it has made something already, the making waits for the next frame. A thing said to be `long` waits whenever the frame has made something already, and in a busy frame even as its first.
// Only a making begun by `again` waits; anywhere else this does nothing.
export function mayWait(long = false): void {
  if (spent && held > 0 && (made > 0 ? long || single || spent() : long && light)) {
    if (made === 0) nothing = true
    ended = true
    throw WAIT
  }
  made++
}

// A making whose parts are kept as they are made (see mayWait), begun again each frame until it runs through.
export function* again<T>(make: () => T): Steps<T> {
  for (;;) {
    held++
    try {
      return make()
    } catch (e) {
      if (e !== WAIT) throw e
    } finally {
      held--
    }
    yield
  }
}

export function* once<T>(make: () => T): Steps<T> {
  return make()
}

export const stepsOf = (p: SlicedMaker, s: Shape, ctx: RealContext): Steps<THREE.Object3D> => (p.steps ? p.steps(s, ctx) : once(() => p.make(s, ctx)))
