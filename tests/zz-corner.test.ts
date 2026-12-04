import { it } from 'vitest'
import { PAGE } from '../src/arena/layout'
import { filmLens } from '../src/boss/film/shots'
import { HOLES, slamPlates, slamTipped, slamFront, slamNear, slamRubble, wedgesOf, rubbleOf, trench, trenchRubble } from '../src/arena/wounds/plan'
import { heaveSlabs, heaveRocks } from '../src/arena/wounds/heave'
import { pillarCuts, stumpRubble } from '../src/arena/wounds/cuts'
import { furrowPlates, furrowLifts, furrowChunks, furrowBow, furrowWake, furrowSlag } from '../src/arena/wounds/furrow'
it('prints', () => {
  const F = Number(process.env.ZF ?? 10250), box = (process.env.ZB ?? '860,430,960,540').split(',').map(Number)
  const film = (x: number, y: number) => [Math.round((x + PAGE.w / 2 - 960) * 0.985 + 659), Math.round((PAGE.h / 2 - y - 650) * 0.985 + 378.5), 1] as const
  console.log('LENS', F, filmLens(F))
  const foot = HOLES.findIndex((o) => o.kind === 'slam')
  const show = (name: string, list: readonly any[]) => { list.forEach((w, i) => { const f = film(w.x, w.y); if (f[2] > 0 && f[0] > box[0]! - 40 && f[0] < box[2]! + 40 && f[1] > box[1]! - 40 && f[1] < box[3]! + 40) console.log(`NEAR ${name} #${i} film (${f[0]},${f[1]}) page (${Math.round(w.x + PAGE.w / 2)},${Math.round(PAGE.h / 2 - w.y)}) long ${w.long?.toFixed(0)} wide ${w.wide?.toFixed(0)} thick ${w.thick?.toFixed(1)} size ${w.size?.toFixed(0)} tip ${w.tip?.toFixed(2)} born ${w.born ?? w.from} gone ${w.gone} low ${w.low} heave ${w.heave} waist ${w.waist?.toFixed?.(0)} how ${w.how}`) }) }
  show('slamPlates', slamPlates(foot)); show('tipped', slamTipped(foot)); show('front', slamFront(foot)); show('near', slamNear(foot)); show('slamRubble', slamRubble(foot))
  show('heaveSlabs', heaveSlabs(foot)); show('heaveRocks', heaveRocks(foot))
  HOLES.forEach((o, n) => { show(`wedges of hole ${n} ${o.kind}`, wedgesOf(o, n)); show(`rubble of hole ${n} ${o.kind}`, rubbleOf(o, n)) })
  HOLES.forEach((o, n) => { const f = film(o.x, o.y); if (f[0] > box[0]! - 80 && f[0] < box[2]! + 80 && f[1] > box[1]! - 80 && f[1] < box[3]! + 80) console.log(`NEAR hole ${n} ${o.kind} film (${f[0]},${f[1]}) r ${o.r} born ${o.born}`) })
  show('trenchRubble', trenchRubble(trench()))
  const cuts = pillarCuts(); show('pillarCuts', cuts); cuts.forEach((c, i) => show(`stump ${i}`, stumpRubble(c)))
  show('furrowPlates', furrowPlates()); show('furrowLifts', furrowLifts()); show('furrowChunks', furrowChunks()); show('furrowBow', furrowBow()); show('furrowWake', furrowWake()); show('furrowSlag', furrowSlag())
})
