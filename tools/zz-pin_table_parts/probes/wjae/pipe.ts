// Scratch probe (never wired): he in the drain pipe over the pipe's names (the take that lies as take.json): his place on each frame in page
// pixels beside the pipe's middle line (the old loader's own), how far he is from that line and how far along it.
import { at, has } from '../clock'
import { ballAt } from '../kit/path'
import { BALL } from '../../../table/layout'
import { TUBE, line } from '../../../table/real/frame/loader'
const way = line(true)
const run: number[] = [0]
for (let i = 1; i < way.length; i++) run.push(run[i - 1]! + Math.hypot(way[i]![0] - way[i - 1]![0], way[i]![1] - way[i - 1]![1], way[i]![2] - way[i - 1]![2]))
console.log('ball', BALL, 'tube outer', TUBE.outer, 'wall', TUBE.wall, 'collar step', TUBE.collarStep, 'line points', way.length, 'long', run[run.length - 1]!.toFixed(0))
console.log('line', way.filter((_, i) => i % 3 === 0 || i === way.length - 1).map((p) => p.map((v) => v.toFixed(0)).join(',')).join(' | '))
console.log('names', ['drainIn', 'pipeIn', 'pipeTurn1', 'pipeTurn2', 'out'].map((k) => `${k} ${has(k) ? at(k) : '-'}`).join(', '))
const near = (x: number, y: number): [number, number] => {
  let best = 1e9, s = 0
  for (let i = 1; i < way.length; i++) {
    const a = way[i - 1]!, b = way[i]!
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    const t = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / (l * l)))
    const d = Math.hypot(x - a[0] - (b[0] - a[0]) * t, y - a[1] - (b[1] - a[1]) * t)
    if (d < best) { best = d; s = run[i - 1]! + (run[i]! - run[i - 1]!) * t }
  }
  return [best, s]
}
for (let n = at('pipeIn') - 1; n <= at('out'); n++) {
  const q = ballAt(n), p = ballAt(n - 1)
  const [d, s] = near(q.x * BALL, q.y * BALL)
  console.log(n, 'he', (q.x * BALL).toFixed(0), (q.y * BALL).toFixed(0), 'high', ((q.z ?? 0) * BALL).toFixed(0), 'step', ((q.x - p.x) * BALL).toFixed(0), ((q.y - p.y) * BALL).toFixed(0), '| off the line', d.toFixed(0), 'along', s.toFixed(0))
}
