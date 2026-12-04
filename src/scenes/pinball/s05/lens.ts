// PINBALL SCENE, the lens layer of this sequence (pin_pose_1, by the director's second brief of 2:30 AM MT Dec 4). The views of sequences 4 and 5 are
// ../kit/lens/late.ts (views 11 to 20, the shots by the take's names); this cell hands the frame to it, on the take the sequence's own cells draw with:
// pin_s05's span take (his stand-in path until the pinball builder's span 5 is in the take, then that path by itself). His ball's z is his middle; the
// lens kit's is the floor under him. No frame is typed here.
import type { Lens } from '../contract'
import { lateLensOf } from '../kit/lens/late'
import { has } from '../clock'
import { EV } from '../kit/s05-shape'
import { spanTake } from '../kit/s05-standin-take'

// The lens kit still asks for the cut shot5.2, which the take no longer writes (the win is one view from the border, ruling T76 d): it is the border.
const GONE: Record<string, string> = { 'shot5.2': EV.in }
const onTake = lateLensOf({ frameOf: (name) => spanTake.frameOf(GONE[name] && !has(name) ? GONE[name]! : name), ballAt: (n) => { const b = spanTake.ballAt(n); return { ...b, z: b.z - 0.5 } } })
export const lens: Lens = (at) => onTake(at.n)
