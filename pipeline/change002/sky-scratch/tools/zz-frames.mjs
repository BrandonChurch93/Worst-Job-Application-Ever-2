import fs from 'node:fs'
import { at, config, readJson } from '../../tools/lib/paths.mjs'
const c = config()
const { logic } = await import('../../tools/lib/logic.mjs')
const { load, close } = await logic()
const copy = await load('/src/copy.ts')
const cues = await load('/src/audio/cues.ts')
const standin = await load('/src/audio/standin.ts')
const settled = readJson(at('content', 'narration.json'))
const drafts = readJson(at('content', 'narration-drafts.json')).film ?? {}
const script = { ...settled, film: { ...settled.film, ...Object.fromEntries(Object.entries(drafts).filter(([beat, ls]) => ls.length && !(settled.film[beat]?.length))) } }
const fps = c.film.fps
const tl = copy.timedLines(c, script)
const lines = tl.map((l) => ({ id: cues.filmLineId(l.beat, l.index), frame: Math.round(l.start * fps) }))
for (const cap of standin.filmCaptions(lines, fps).filter((x) => x.step || x.key.startsWith('boss.press') || x.key.startsWith('decision.wait'))) console.log(cap.key, cap.phrase, cap.first, cap.last, cap.words)
console.log(JSON.stringify(tl.filter((l) => l.beat === 'boss.finish')))
await close()
