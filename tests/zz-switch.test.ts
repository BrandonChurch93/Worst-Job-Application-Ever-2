// SCRATCH, not for any patch: with SLAM_REWORK off, every list of plan.ts is the tip's, number for number.
import { expect, test } from 'vitest'
import * as NOW from '../src/arena/wounds/plan'
import * as TIP from '../src/arena/wounds/zz-plan-tip'
const J = (v: unknown): string => JSON.stringify(v)
const same = (name: string, a: unknown, b: unknown): string | null => {
  const x = J(a), y = J(b)
  if (x === y) return null
  const la = Array.isArray(a) ? a.length : -1, lb = Array.isArray(b) ? b.length : -1
  let n = 0
  if (Array.isArray(a) && Array.isArray(b)) for (let i = 0; i < Math.max(la, lb); i++) if (J(a[i]) !== J(b[i])) n++
  return `${name}: differs (now ${la}, tip ${lb}, unlike ${n})`
}
function all(): string[] {
  const bad: (string | null)[] = []
  bad.push(same('HOLES', NOW.HOLES, TIP.HOLES), same('SLAM_AT', NOW.SLAM_AT, TIP.SLAM_AT), same('SWEEP_REACH', NOW.SWEEP_REACH, TIP.SWEEP_REACH))
  const drop = (w: unknown): unknown => w
  bad.push(same('wedgesOf', NOW.HOLES.flatMap((o, n) => NOW.wedgesOf(o, n)).map(drop), TIP.HOLES.flatMap((o, n) => TIP.wedgesOf(o, n))))
  bad.push(same('rubbleOf', NOW.HOLES.flatMap((o, n) => NOW.rubbleOf(o, n)), TIP.HOLES.flatMap((o, n) => TIP.rubbleOf(o, n))))
  bad.push(same('cracksOf', NOW.HOLES.flatMap((o) => NOW.cracksOf(o)), TIP.HOLES.flatMap((o) => TIP.cracksOf(o))))
  bad.push(same('slamCracks', NOW.slamCracks(), TIP.slamCracks()))
  const foot = NOW.HOLES.findIndex((o) => o.kind === 'slam')
  bad.push(same('slamPlates', NOW.slamPlates(foot), TIP.slamPlates(foot)), same('slamFront', NOW.slamFront(foot), TIP.slamFront(foot)), same('slamNear', NOW.slamNear(foot), TIP.slamNear(foot)), same('slamRubble', NOW.slamRubble(foot), TIP.slamRubble(foot)))
  bad.push(same('gapUnder', NOW.slamFront(foot).map((w) => NOW.gapUnder(w)), TIP.slamFront(foot).map((w) => TIP.gapUnder(w))))
  bad.push(same('wallAt', [0, 100, 300, 600, 900].map((d) => NOW.wallAt(d)), [0, 100, 300, 600, 900].map((d) => TIP.wallAt(d))))
  bad.push(same('slamHalt', NOW.slamHalt(), TIP.slamHalt()))
  const lt = TIP.trench(), ln = NOW.trench()
  bad.push(same('trench', ln, lt), same('trenchRubble', NOW.trenchRubble(ln), TIP.trenchRubble(lt)), same('trenchGlass', NOW.trenchGlass(ln), TIP.trenchGlass(lt)), same('trenchMolten', NOW.trenchMolten(ln), TIP.trenchMolten(lt)))
  bad.push(same('new lists empty', [NOW.slamGrit(foot).length, NOW.slamChips(foot).length, NOW.slamTipped(foot).length], [0, 0, 0]))
  return bad.filter((v): v is string => v !== null)
}
test('switch off: the lists are the tip\'s', () => {
  expect(NOW.SLAM_REWORK).toBe(false)
  const bad = all()
  console.log('ZZ-SWITCH unlike:', bad.length, bad.join(' | '))
  expect(bad).toEqual([])
})
