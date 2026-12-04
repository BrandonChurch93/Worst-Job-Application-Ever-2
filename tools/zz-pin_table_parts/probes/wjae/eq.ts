// Scratch probe (never pushed): houseDoor with leafKeepsFace on and off, by quarter frames.
import { houseDoor, KIT_SWITCH } from '../kit/table-parts'
const K = KIT_SWITCH as { leafKeepsFace: boolean }
const differ: number[] = []
for (let q = 0; q <= 693 * 4; q++) {
  const n = q / 4
  K.leafKeepsFace = true
  const a = JSON.stringify(houseDoor(n))
  K.leafKeepsFace = false
  const b = JSON.stringify(houseDoor(n))
  if (a !== b) differ.push(n)
}
K.leafKeepsFace = true
console.log('differ on', differ.length, 'quarter frames, first', differ[0], 'last', differ[differ.length - 1])
