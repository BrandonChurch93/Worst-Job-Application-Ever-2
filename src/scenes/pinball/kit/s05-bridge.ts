// PINBALL SCENE, THE COMET: the bridge from this sequence's stand-in frames to the clock's (pin_s05's file).
// The kits of the table read the take's own frames by name. Until the take carries this sequence at his speed, the stand-in's frames are others;
// this hands a kit the take's frame that means the same moment: both ends of every stretch are read by NAME, on both sides, and no frame is typed.
// When the take's names lie on the stand-in's frames this is the frame itself.
import { at, has } from '../clock'
import { EV } from './s05-shape'
import { spanTake } from './s05-standin-take'

/** The take's frame of the moment the stand-in shows on its frame n. */
export function clockFrame(n: number): number {
  const pairs = Object.values(EV).filter(has).map((name) => [spanTake.frameOf(name), at(name)] as const).sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const first = pairs[0], last = pairs[pairs.length - 1]
  if (!first || !last) return n
  if (n <= first[0]) return first[1] + (n - first[0])
  if (n >= last[0]) return last[1] + (n - last[0])
  // The last name at or before n, the first after it.
  let a = first, b = last
  for (const p of pairs) {
    if (p[0] <= n) a = p
    else { b = p; break }
  }
  return b[0] > a[0] ? Math.round(a[1] + ((n - a[0]) / (b[0] - a[0])) * (b[1] - a[1])) : a[1]
}
