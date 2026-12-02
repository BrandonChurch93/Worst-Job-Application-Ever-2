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
export const config = () => {
  const c = readJson(at('config', 'showcase.json'))
  const file = at('src', 'film-order.json')
  const order = fs.existsSync(file) ? readJson(file) : {}
  const way = order.opening && order.opening !== 'scroll' ? order.openings[order.opening] : null
  const rest = order.pinballRest && order.pinballRest.on ? order.pinballRest.seconds : 0
  if (!order.cutStep2 && !way && !rest) return c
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
  const units = c.film.units.filter((u) => !out.includes(u.id)).map((u) => (way && u.id === first.id ? { ...u, seconds: way.seconds } : rest && u.id === 'pinball' ? { ...u, seconds: u.seconds + rest } : u))
  return { ...c, film: { ...c.film, units, beats } }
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
