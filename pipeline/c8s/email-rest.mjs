// Where the thrown caps and shards of the one-field step 1 lie at a film frame, against the places they may not lie. No browser.
// node pipeline/c8s/email-rest.mjs [frame ...]
import { logic } from '../../tools/lib/logic.mjs'

const frames = process.argv.slice(2).map(Number).filter((n) => n > 0)
if (!frames.length) frames.push(1980, 2030, 2213)
const { load, close } = await logic()
const { soloForce } = await load('/src/pages/step1/solo.ts')
soloForce('one')
const { Stage, ScriptDriver, wholeFilmFlow } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { stepHz } = await load('/src/config.ts')
const stage = new Stage({ mode: 'film', flow: wholeFilmFlow(), pages, driver: new ScriptDriver(), film: { arrive: false, leave: false } })
const per = stepHz / 60
let bad = 0
for (const f of frames.sort((a, b) => a - b)) {
  stage.advance(f * per - stage.step)
  const list = []
  stage.page.draw(list)
  const bits = list.filter((s) => /^slab-bit-\d+-[01]$/.test(s.id))
  const box = (id) => list.find((s) => s.id === id)
  const named = (s) => ({ x: s.x, y: s.y, w: s.w, h: s.h })
  const keep = ['key-backspace', 'key-m', 'key-enter'].map(box).filter(Boolean).map(named)
  const value = box('email-value') ?? box('email-pocket')
  const note = box('keyboard-note')
  const slab = box('email-slab')
  const words = box('email-slab-label')
  const legends = list.filter((s) => /^key-.*-legend$/.test(s.id) && s.part !== 'slabs')
  if (process.argv.includes('--ids')) console.log([...new Set(list.map((s) => s.id.replace(/\d+/g, 'N')))].join(' '))
  const hits = (b, r, pad = 0) => b.x < r.x + r.w + pad && b.x + b.w > r.x - pad && b.y < r.y + r.h + pad && b.y + b.h > r.y - pad
  console.log(`frame ${f}: ${bits.length} caps and shards; keep keys found ${keep.length}; field ${value ? 'found' : 'NOT FOUND'}; note ${note ? 'found' : 'NOT FOUND'}; slab ${slab ? `${slab.id} ${Math.round(slab.x)},${Math.round(slab.y)} ${slab.w}x${slab.h}` : 'NOT FOUND'}; ${legends.length} legends of standing keys`)
  for (const b of bits) {
    const why = []
    // A bit that lies wholly outside the frame is not seen
    const seen = b.x < 1920 && b.x + b.w > 0 && b.y < 1080 && b.y + b.h > 0
    if (value && hits(b, { x: 128, y: 414, w: 1664, h: 64 })) why.push('on the field')
    if (note && hits(b, named(note))) why.push('on the note line')
    if (keep.some((k) => hits(b, k))) why.push('on Backspace, M or Enter')
    // The slab: nothing over its words, and no cap or half whose middle is on its face (the crushed pieces lie at its edge)
    if (words && hits(b, named(words), 6)) why.push('over the words of the slab')
    else if (slab && b.x + b.w / 2 > slab.x + 4 && b.x + b.w / 2 < slab.x + slab.w - 4 && b.y + b.h / 2 > slab.y + 4 && b.y + b.h / 2 < slab.y + slab.h - 4) why.push('on the face of the slab')
    if (b.x + b.w / 2 < 128 + 212 && b.y + b.h > 728 && b.x + b.w > 128) why.push('on the left turret plate')
    if (b.x + b.w / 2 > 1792 - 212 && b.y + b.h > 728 && b.x < 1792) why.push('on the right turret plate')
    const on = legends.filter((l) => hits(b, named(l), -2)).map((l) => l.id.replace(/^key-|-legend$/g, ''))
    if (on.length) why.push(`over the legend of ${on.join(', ')}`)
    if (!seen) why.length = 0
    if (why.length) bad++
    console.log(`  ${b.id.padEnd(16)} centre ${Math.round(b.x + b.w / 2)}, ${Math.round(b.y + b.h / 2)}  z ${b.z0.toFixed(1)}  ${why.length ? 'FAULT: ' + why.join('; ') : seen ? 'clear' : 'outside the frame'}`)
  }
}
soloForce(null)
console.log(`email-rest: ${bad} fault${bad === 1 ? '' : 's'}`)
await close()
process.exit(0)
