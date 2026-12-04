// PINBALL SCENE, THE COMET: the bridge from this sequence's frames (the one clock's, ../clock.ts) to the frames the table's kits read (pin_s05's file).
// The light kit reads the path's own frames by name (./path.ts, the take as the pinball builder wrote it). While the one clock lays this sequence at
// his speed over that take, the two are not the same frames; this hands a kit the path's frame that means the same moment: both ends of every stretch
// are read by NAME, on both sides, and no frame is typed. When the path's names lie on the clock's frames this is the frame itself.
import * as path from './path'
import { EV } from './s05-shape'
import { spanTake } from './s05-standin-take'

const has = (name: string): boolean => { try { return path.frameOf(name) >= 0 } catch { return false } }
/** The path's frame of the moment this sequence shows on its frame n. */
export function pathFrame(n: number): number {
  const pairs = Object.values(EV).filter(has).map((name) => [spanTake.frameOf(name), path.frameOf(name)] as const).sort((a, b) => a[0] - b[0] || a[1] - b[1])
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
