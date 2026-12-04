// node pipeline/change002/fly-test.mjs --name N [--f0 6590] [--taus 0,0.5,...] [--count 45] [--step 2] [--shot side|plane|both] [--tier review] [--ride 1] [--dark 1] [--hero 1]: STAND-IN, scratch only. Pictures of the flight test: the old film frame f0 stands still and the ball flies the stand-in arc.
import fs from 'node:fs'
import path from 'node:path'
import { args, at } from '../../tools/lib/paths.mjs'
import { openSession, readCanvas } from '../../tools/lib/capture.mjs'
const a = args()
const f0 = Number(a.f0 ?? 6590)
const step = Number(a.step ?? 2)
const count = Number(a.count ?? 45)
const taus = a.taus !== undefined ? String(a.taus).split(',').map(Number) : Array.from({ length: count }, (_, i) => (i * step) / 60)
const dir = at('out', 'work', 'fly', String(a.name ?? 'fly'))
fs.mkdirSync(dir, { recursive: true })
const session = await openSession({ format: String(a.format ?? 'preview'), assets: 'full' })
const t0 = Date.now()
for (const tau of taus) {
  const shot = a.shot && a.shot !== 'both' ? String(a.shot) : tau < 0.75 ? 'side' : 'plane'
  const t1 = Date.now()
  await session.page.evaluate(async ([f, t, s, tier, ride, dark, hero, cheap, off, side, body]) => {
    globalThis.__fly = { f0: f, tau0: t, shot: s, ride, dark, hero, cheap: cheap ?? undefined, off, side, body: body ?? undefined }
    await window.showcase.renderFilmFrame(f, tier)
  }, [f0, tau, shot, String(a.tier ?? 'review'), Number(a.ride ?? 0), Number(a.dark ?? 1), Number(a.hero ?? 1), a.cheap !== undefined ? String(a.cheap).split(',').map(Number) : null, Number(a.off ?? 0), Number(a.side ?? 0), a.body !== undefined ? String(a.body).split(',').map(Number) : null])
  const png = await readCanvas(session.page)
  const n = String(Math.round(tau * 60)).padStart(3, '0')
  fs.writeFileSync(path.join(dir, `a${n}-${shot}.png`), png)
  console.log(`tau ${tau.toFixed(3)} ${shot} ${((Date.now() - t1) / 1000).toFixed(1)} s`)
}
console.log(`DONE ${taus.length} pictures in ${((Date.now() - t0) / 1000).toFixed(0)} s`)
await session.close()
