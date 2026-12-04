// SCRATCH, UNREAD (order 715): a probe, it replaces no file and is imported by nothing. See the lines below for what it prints and how it is run.
// A probe of two scratch switches of the light kit (laneLampsKnockedOut, goldFloodBySteps) on the take laid as the file src/scenes/pinball/take.json.
// Copy to tests/zz-lane.test.ts, run `npx vitest run tests/zz-lane.test.ts`, remove it before tsc. It prints: each knock of the lane with the lamp the
// kit puts out and the lamp the take names; that lamp's level round the knock and late in the scene; the flash's power; how many lights with no body
// stand on each frame of the lane; the frames the flood rises on and the gold's level round them; where the take has flipperWake, the right
// Corporate flipper's level, its top's and its light's from the wake to the death. Imported by nothing.
import { test } from 'vitest'
test('lane', async () => {
  const clock: any = await import('../src/scenes/pinball/clock')
  const take: any = (await import('../src/scenes/pinball/take.json')).default
  const lights: any = await import('../src/scenes/pinball/kit/table-lights')
  const parts: any = await import('../src/scenes/pinball/kit/table-parts')
  const at = clock.at
  const draw = (n: number): any[] => { const out: any[] = []; parts.drawTable(n, out); lights.all(out, n); return out }
  const named = new Map<string, string>((take.names ?? []).filter((x: any) => String(x.name).startsWith('laneKnock.')).map((x: any) => [x.name, x.id]))
  const knocks = lights.laneKnocked()
  console.log('LANE knocks', JSON.stringify(knocks), 'the take names', JSON.stringify([...named]))
  for (const [i, k] of knocks.entries()) {
    const id = 'lamp.' + k.lamp
    const lv = (n: number): string => { const s = draw(n).find((x) => x.id === id); return s ? Number(s.v[0]).toFixed(2) : 'none' }
    const fl = (n: number): string => { const s = draw(n).find((x) => x.id === `pinball-lights.knock.${i + 1}`); return s ? Number(s.v[0]).toFixed(2) : '0' }
    const late = ['streetLand', 'click1', 'hqStrike', 'windowsRoof'].filter((x) => clock.has(x)).map((x) => x + ' ' + lv(at(x)))
    console.log('LANE', i + 1, k.lamp, 'lamp before', lv(k.frame - 1), 'on', lv(k.frame), 'after', lv(k.frame + 1), lv(k.frame + 8), late.join(', '), '| flash from the knock', [0, 1, 2, 3, 4, 5, 6].map((d) => fl(k.frame + d)).join(' '))
  }
  if (knocks.length) {
    const a = knocks[0].frame - 4, b = knocks[knocks.length - 1].frame + 8, row: string[] = []
    for (let n = a; n <= b; n += 2) { const o = draw(n).filter((x) => x.part === 'pinball-lights' && x.tone === 'light' && x.w === 0 && x.v && x.v[0] > 0.003); row.push(n + ':' + o.length) }
    console.log('LANE lights with no body by frame', row.join(' '))
    const o = draw(knocks[0].frame).filter((x) => x.part === 'pinball-lights' && x.tone === 'light' && x.w === 0 && x.v && x.v[0] > 0.003)
    console.log('LANE on the first knock', o.map((x) => x.id + ' ' + Number(x.v[0]).toFixed(2)).join(', '))
  }
  if (clock.has('flipperWake') && lights.saveFlipperLevel) {
    const w = at('flipperWake'), d = clock.has('flipperDead') ? at('flipperDead') : at('out') - 1, row: string[] = [], pool: string[] = []
    for (let n = w - 2; n <= d + 6; n += 2) {
      let o: any[] = []; try { o = draw(n) } catch (e) { row.push(n + ':threw ' + String(e).slice(0, 80)); continue }
      const g = o.find((x) => x.id === 'pinball-lights.glow.flipper.save'), l = o.find((x) => x.id === 'pinball-lights.flipper.save')
      row.push(n + ':' + lights.saveFlipperLevel(n).toFixed(2) + '/' + (g ? Number(g.v[0]).toFixed(2) : '-') + '/' + (l ? Number(l.v[0]).toFixed(2) : '-'))
      pool.push(n + ':' + o.filter((x) => x.part === 'pinball-lights' && x.tone === 'light' && x.w === 0 && x.v && x.v[0] > 0.003).length)
    }
    console.log('SAVE wake', w, 'dead', d, 'level/top/light by frame', row.join(' '))
    console.log('SAVE lights with no body by frame', pool.join(' '))
  }
  const steps: number[] = lights.floodFrames()
  console.log('FLOOD steps', JSON.stringify(steps), 'hqStrike', at('hqStrike'), 'catches', JSON.stringify(clock.NAMES.filter((x: any) => x.name.startsWith('doorCatch')).map((x: any) => x.name + ' ' + x.frame)))
  const g = (n: number): string => lights.lightsAt(n).hqGold.toFixed(2)
  console.log('FLOOD gold', [at('hqStrike') - 1, at('hqStrike'), ...steps.flatMap((t) => [t - 1, t + 6, t + 12])].map((n) => n + ':' + g(n)).join(' '), 'last', g(at('out') - 30 > steps[steps.length - 1] ? steps[steps.length - 1] + 14 : at('out') - 1))
})
