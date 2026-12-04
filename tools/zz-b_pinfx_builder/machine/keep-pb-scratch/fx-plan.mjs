import fs from 'node:fs'
import { at, readJson, config } from '../../tools/lib/paths.mjs'
import { filmPlan } from '../../tools/lib/film-plan.mjs'
const file = at('src', 'film-order.json')
const was = fs.readFileSync(file, 'utf8')
const p0 = filmPlan(config())
console.log('committed', p0.units.map((u) => `${u.id}:${u.first}`).join(' '))
const settings = readJson(at('tools', 'scenes', 'thursday.json'))
const scenes = { ...(JSON.parse(was).scenes ?? {}), ...(settings.scenes ?? {}) }
process.on('exit', () => fs.writeFileSync(file, was))
fs.writeFileSync(file, JSON.stringify({ ...settings, scenes }, null, 2) + '\n')
const p = filmPlan(config())
console.log('thursday', p.units.map((u) => `${u.id}:${u.first}`).join(' '))
