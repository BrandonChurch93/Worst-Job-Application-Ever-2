import { houseDoor, KIT_SWITCH } from '../kit/table-parts'
const K = KIT_SWITCH as { leafKeepsFace: boolean }
for (let n = 384; n <= 419; n++) {
  K.leafKeepsFace = true
  const a = houseDoor(n) as unknown as Record<string, number>
  K.leafKeepsFace = false
  const b = houseDoor(n) as unknown as Record<string, number>
  const d = Object.keys(a).filter((k) => a[k] !== b[k]).map((k) => `${k} ${(+a[k]!).toFixed(3)}|${(+b[k]!).toFixed(3)}`)
  if (d.length) console.log(n, d.join('  '))
}
