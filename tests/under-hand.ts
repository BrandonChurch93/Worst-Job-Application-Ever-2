import type { Frame } from '../src/stage/stage'
import { SHIVER, shiverAt, shiverBase, shiverDelay } from '../src/stage/turn'

// What the hand's place lies on, on one frame: the highest loose thing of the frame's list under that place. `top` is how high its top stands over the page,
// `lift` how far the hop of the seat has it off the page on this frame. Both are worked out here as src/shell/view.ts draws them (shiverBase, shiverDelay and shiverAt of src/stage/turn.ts
// on the frame's own `settle`), and not asked of the stage, so that a test which counts the arrow's place from them measures the stage against the view.
// Where nothing loose lies under the hand both are 0.
export function underHand(f: Frame, x: number, y: number): { top: number; lift: number } {
  let top: Frame['list'][number] | null = null
  for (const u of f.list) {
    if (u.kind === 'text' || u.kind === 'well' || u.kind === 'anchor' || u.pocket === true || u.z1 <= SHIVER.loose) continue
    if (x < u.x || x > u.x + u.w || y < u.y || y > u.y + u.h) continue
    if (top === null || u.z1 > top.z1) top = u
  }
  if (top === null) return { top: 0, lift: 0 }
  if (f.settle === undefined) return { top: top.z1, lift: 0 }
  const b = shiverBase(f.list, top)
  return { top: top.z1, lift: shiverAt(f.settle - shiverDelay((b.y + b.h / 2 - f.scroll) / 1080)) }
}
