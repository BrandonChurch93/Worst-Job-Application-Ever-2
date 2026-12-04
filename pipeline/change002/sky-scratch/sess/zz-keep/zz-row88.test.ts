import { createHash } from 'node:crypto'
import { writeFileSync } from 'node:fs'
import { it } from 'vitest'
import { config, stepHz } from '../src/config'
import { pages } from '../src/pages'
import { BotDriver } from '../src/stage/bots'
import { Stage, type Shape } from '../src/stage/stage'

it('writes a sum of every drawn shape of the live Decision page, step by step', () => {
  const flow = [{ page: 'step5' }, { page: 'marketing', variant: 'rejected' }]
  const lines: string[] = []
  let steps = 0
  for (const bot of config.live.bots as ('keen' | 'clumsy' | 'random' | 'skipper')[]) {
    for (let i = 0; i < config.live.botSeeds; i++) {
      const seed = config.seed + i
      const s = new Stage({ mode: 'live', flow, pages, driver: new BotDriver(bot, seed), seed })
      const h = createHash('sha256')
      let n = 0
      while (s.page.id === 'step5' && n < 90 * stepHz) {
        s.advance(1)
        n++
        const list: Shape[] = []
        s.page.draw(list)
        h.update(JSON.stringify({ list, page: s.page.save(), cursor: s.cursor.save(), events: s.events.length }))
      }
      steps += n
      lines.push(`${bot} seed ${seed}: ${n} steps, events ${s.events.map((e) => `${e.name}@${e.step}`).join(' ')}, sum ${h.digest('hex')}`)
    }
  }
  lines.push(`steps in all ${steps}`)
  writeFileSync(process.env.ROW88_OUT!, lines.join('\n') + '\n')
})
