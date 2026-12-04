const root = process.cwd() + '/'
const { FIGHT, fightLiftAt, fightPoseAt } = await import(root + 'src/boss/fight/choreo.ts')
const { floorHigh, toPage } = await import(root + 'src/boss/finish/acting.ts')
const UP = Math.PI / 2 - 0.698
let run: number[] = []
const flush = () => { if (run.length) console.log(run[0], '..', run[run.length - 1]); run = [] }
for (let f = FIGHT.from; f < FIGHT.until; f++) {
  const p = fightPoseAt(f)!, lift = fightLiftAt(f)
  let bad = false
  for (const i of [0, 1]) { const c = toPage({ ...p, rise: 1, tip: UP }, p.feet[i][0], p.feet[i][1], 0); const fl = floorHigh(c.x, c.y, f); if (c.z < fl - 0.5) bad = true }
  if (bad) run.push(f); else flush()
}
flush()
