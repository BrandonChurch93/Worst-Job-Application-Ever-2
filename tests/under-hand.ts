import type { Frame } from '../src/stage/stage'
import { rattleAt, SHIVER, shiverAt, shiverBase, shiverDelay } from '../src/stage/turn'

// What the hand's place lies on, on one frame: the highest loose thing of the frame's list under that place. `top` is how high its top stands over the page,
// `lift` how far the hop of the seat has it off the page on this frame, `slide` how far the seat has it slid up the page (px of the page, as the view adds it to the thing's place).
// All are worked out here as src/shell/view.ts draws them (shiverBase, shiverDelay, shiverAt and rattleAt of src/stage/turn.ts on the frame's own `settle`), and not asked of the stage,
// so that a test which counts the arrow's place from them measures the stage against the view. Where nothing loose lies under the hand all are 0. `id` names the thing.
export function underHand(f: Frame, x: number, y: number): { id: string | null; top: number; lift: number; slide: number } {
  let top: Frame['list'][number] | null = null
  for (const u of f.list) {
    if (u.kind === 'text' || u.kind === 'well' || u.kind === 'anchor' || u.pocket === true || u.z1 <= SHIVER.loose) continue
    if (x < u.x || x > u.x + u.w || y < u.y || y > u.y + u.h) continue
    if (top === null || u.z1 > top.z1) top = u
  }
  if (top === null) return { id: null, top: 0, lift: 0, slide: 0 }
  if (f.settle === undefined) return { id: top.id, top: top.z1, lift: 0, slide: 0 }
  const b = shiverBase(f.list, top)
  const t = f.settle - shiverDelay((b.y + b.h / 2 - f.scroll) / 1080)
  return { id: top.id, top: top.z1, lift: shiverAt(t), slide: rattleAt(t) }
}

// The drawn arrow is the hand's own arrow but for its height and for the slide of the thing under the hand: a thing that the seat slides up the page takes the arrow with it,
// so the drawn arrow's y is the hand's own less that slide (1e-9 px for the last bits of the sum). Where the thing has no slide on the frame, the y is the hand's own to the bit.
export function ownButRide(f: Frame, drawn: { y: number }, own: { x: number; y: number }, same: (drawn: object, own: object) => boolean): boolean {
  const slide = underHand(f, own.x, own.y).slide
  if (slide === 0) return same(drawn, own)
  return Math.abs(own.y - drawn.y - slide) < 1e-9 && same({ ...drawn, y: 0 }, { ...own, y: 0 })
}
