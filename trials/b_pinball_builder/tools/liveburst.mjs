const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { config } = await import(root + '/tools/lib/paths.mjs')
const c = config()
const { load, close } = await logic()
const { Stage } = await load('/src/stage/stage.ts')
const { BotDriver } = await load('/src/stage/bots.ts')
const { pages } = await load('/src/pages/index.ts')
const { BURST } = await load('/src/table/burst.ts')
const every = Math.round(c.sim.stepHz / c.film.fps)
for (const bot of ['keen', 'clumsy', 'random', 'skipper']) {
  const stage = new Stage({ mode: 'live', flow: [{ page: 'step3' }, { page: 'step4' }], pages, driver: new BotDriver(bot, c.seed), seed: c.seed })
  const seen = new Map(); const kinds = new Map(); let end = 0
  while (!stage.finished && stage.page.id === 'step3' && stage.time < 75) {
    stage.advance(every)
    const fr = stage.frameAt(stage.time)
    for (const s of fr.list) if (/^fx/.test(s.id)) {
      const k = s.id.replace(/[0-9]+/g, 'N'); kinds.set(k, (kinds.get(k) ?? 0) + 1)
      if (s.v && s.v.length > 2 && Math.round(s.v[2]) === BURST.loot && !seen.has(s.id)) seen.set(s.id, +stage.time.toFixed(3))
    }
    end = stage.time
  }
  console.log(bot, 'ended', end.toFixed(2), 'bursts', JSON.stringify([...seen]), JSON.stringify([...kinds]))
}
console.log('BURST.loot', BURST.loot)
await close()
