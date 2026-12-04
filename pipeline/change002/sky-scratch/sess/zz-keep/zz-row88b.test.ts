import { it } from 'vitest'
import { writeFileSync } from 'node:fs'
import { config, sourceFrame, ownFrame, filmSeconds, DECISION_WAIT } from '../src/config'
it('prints the hold', () => {
  const out: string[] = [`DECISION_WAIT ${JSON.stringify(DECISION_WAIT)}`, `film seconds ${filmSeconds()} frames ${Math.round(filmSeconds() * config.film.fps)}`, `unit ${JSON.stringify(config.film.units.find((u) => u.id === 'decision'))}`]
  for (const b of config.film.beats.filter((x) => x.unit === 'decision')) out.push(`${b.id} ${b.from} to ${b.to}`)
  for (const f of [10436, 10437, 10555, 10556, 10557, 10558, 10623, 10624, 10625, 10626, 10700, 11330, 11331, 11397, 11398]) out.push(`played ${f}: source ${sourceFrame(f)} held ${sourceFrame(f, true)} own ${ownFrame(f)}`)
  writeFileSync(process.env.ROW88_OUT!, out.join('\n') + '\n')
})
