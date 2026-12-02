import { fileURLToPath } from 'node:url'
import path from 'node:path'
import fs from 'node:fs'

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
export const at = (...p) => path.join(root, ...p)
export const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'))
export const writeJson = (p, v) => {
  fs.mkdirSync(path.dirname(p), { recursive: true })
  fs.writeFileSync(p, JSON.stringify(v, null, 2) + '\n')
}
// The fight at the length of its score, as src/film/fight.ts has it; null where the switch is off. `fight`: the fight's own frame for a frame of the film as the
// file has it; `file`: the other way; `extra`: the frames it adds.
export const fightMap = () => {
  const file = at('src', 'film-order.json')
  const long = fs.existsSync(file) ? readJson(file).fightLong : null
  if (!long || !long.on) return null
  const m = /^export const SCORE = (\{.*\}) as const$/m.exec(fs.readFileSync(at('src', 'boss', 'fight', 'score.ts'), 'utf8'))
  if (!m) throw new Error('src/boss/fight/score.ts has no SCORE')
  const score = JSON.parse(m[1].replace(/(\w+):/g, '"$1":'))
  const sixteenth = { '': 0, e: 0.25, '+': 0.5, a: 0.75 }
  const silent = Math.max(0, Number(long.breath) || 0)
  const beatAt = (s) => {
    const k = /^(\d+)\.([1-4])([e+a]?)$/.exec(s)
    if (!k) throw new Error(`no such beat: ${s}`)
    return Math.round(((Number(k[1]) - score.firstBar) * 4 + Number(k[2]) - 1 + sixteenth[k[3]] + (Number(k[1]) >= 70 ? silent : 0)) * score.beatSeconds * score.fps)
  }
  const framesOf = (beats) => Math.round(beats * score.beatSeconds * score.fps)
  const frames = framesOf((score.lastBar - score.firstBar + 1) * 4 + silent)
  const knots = [...long.pairs.map(([old, bar, plus]) => [old, score.base + (bar === 'breath' ? framesOf((70 - score.firstBar) * 4) : beatAt(bar)) + plus]), [long.until, score.base + frames]]
  const extra = frames - (long.until - long.from)
  const through = (v, from) => {
    const to = 1 - from
    for (let i = 1; i < knots.length; i++) {
      const a = knots[i - 1], b = knots[i]
      if (v <= b[from]) return a[to] + ((v - a[from]) * (b[to] - a[to])) / (b[from] - a[from])
    }
    return v
  }
  return {
    unit: long.unit, extra,
    fight: (film) => (film <= long.from ? film : film >= long.until ? film + extra : through(film, 0)),
    file: (fight) => (fight <= long.from ? fight : fight >= long.until + extra ? fight - extra : through(fight, 1))
  }
}
// The frames the film leaves out of the vacuum, as src/config.ts has them; null where the switch is off. `page`: the frame of the page for a frame of its
// unit as the film plays it; `played`: the other way, the cut's own frames on the first frame after it.
export const vacuumMap = () => {
  const file = at('src', 'film-order.json')
  const cut = fs.existsSync(file) ? readJson(file).vacuumCut : null
  if (!cut || !cut.on) return null
  const frames = cut.last - cut.first + 1
  return { unit: cut.unit, first: cut.first, frames, page: (played) => (played >= cut.first ? played + frames : played), played: (page) => (page > cut.first ? Math.max(cut.first, page - frames) : page) }
}
export const config = () => {
  const c = readJson(at('config', 'showcase.json'))
  const file = at('src', 'film-order.json')
  const order = fs.existsSync(file) ? readJson(file) : {}
  const way = order.opening && order.opening !== 'scroll' ? order.openings[order.opening] : null
  const rest = (order.pinballRest && order.pinballRest.view !== 'straight' ? order.pinballRest.seconds[order.pinballRest.view] : 0) + (order.pinballSlow && order.pinballSlow.on ? order.pinballSlow.seconds : 0)
  const long = fightMap()
  const vacuum = vacuumMap()
  // The Decision page's longer wait, as src/config.ts has it: the unit that much longer, its first beat ending that much later, every later beat of it that much later.
  const wait = order.decisionWait && order.decisionWait.on ? order.decisionWait : null
  const waitFirst = wait ? c.film.beats.find((b) => b.unit === wait.unit).id : null
  const later = (s) => Number((s + wait.frames / c.film.fps).toFixed(9))
  const waited = (film) => (wait ? { ...film, units: film.units.map((u) => (u.id === wait.unit ? { ...u, seconds: later(u.seconds) } : u)), beats: film.beats.map((b) => (b.unit === wait.unit ? { ...b, from: b.id === waitFirst ? b.from : later(b.from), to: later(b.to) } : b)) } : film)
  if (!order.cutStep2 && !way && !rest && !long && !vacuum) return wait ? { ...c, film: waited(c.film) } : c
  const out = order.cutStep2 ? ['step2'] : []
  const first = c.film.units[0]
  const firstBeats = c.film.beats.filter((b) => b.unit === first.id)
  const cuts = way ? [0, firstBeats[0].to, way.second, way.seconds - (first.seconds - firstBeats[firstBeats.length - 1].from), way.seconds] : []
  const beats = c.film.beats.filter((b) => !out.includes(b.unit)).map((b) => {
    const k = way ? firstBeats.indexOf(b) : -1
    return k < 0 ? b : { ...b, from: cuts[k], to: cuts[k + 1], event: k === 1 ? null : b.event }
  })
  const rests = beats.filter((b) => b.unit === 'pinball')
  if (rest) beats[beats.indexOf(rests[rests.length - 1])] = { ...rests[rests.length - 1], to: rests[rests.length - 1].to + rest }
  const fps = c.film.fps
  let fightFirst = 0
  for (const u of c.film.units) {
    if (long && u.id === long.unit) break
    fightFirst += u.seconds
  }
  fightFirst = Math.round(fightFirst * fps)
  const fought = (seconds) => (Math.round(long.fight(fightFirst + seconds * fps)) - fightFirst) / fps
  const cutAt = (s) => (s > vacuum.first / fps ? Math.max(vacuum.first / fps, Number((s - vacuum.frames / fps).toFixed(9))) : s)
  const units = c.film.units.filter((u) => !out.includes(u.id)).map((u) => (way && u.id === first.id ? { ...u, seconds: way.seconds } : rest && u.id === 'pinball' ? { ...u, seconds: u.seconds + rest } : long && u.id === long.unit ? { ...u, seconds: u.seconds + long.extra / fps } : u))
    .map((u) => (vacuum && u.id === vacuum.unit ? { ...u, seconds: cutAt(u.seconds) } : u))
  const played = long ? beats.map((b) => (b.unit === long.unit ? { ...b, from: fought(b.from), to: fought(b.to) } : b)) : beats
  return { ...c, film: waited({ ...c.film, units, beats: vacuum ? played.map((b) => (b.unit === vacuum.unit ? { ...b, from: cutAt(b.from), to: cutAt(b.to) } : b)) : played }) }
}
export const args = (argv = process.argv.slice(2)) => {
  const out = { _: [] }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a.startsWith('--')) {
      const k = a.slice(2)
      const n = argv[i + 1]
      if (n === undefined || n.startsWith('--')) out[k] = true
      else {
        out[k] = n
        i++
      }
    } else out._.push(a)
  }
  return out
}
export const bootId = () => {
  try {
    return fs.readFileSync('/proc/sys/kernel/random/boot_id', 'utf8').trim()
  } catch {
    return 'boot-' + Math.round(Date.now() / 1000 - process.uptime())
  }
}
