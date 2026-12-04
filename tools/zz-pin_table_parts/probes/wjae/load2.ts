// Scratch probe (never wired): every frame of the take that lies as take.json through the parts kit's whole table draw, and each cell's table layer.
import { at } from '../clock'
import { drawTable } from '../kit/table-parts'
const out = at('out')
let bad = 0
for (let n = 0; n <= out; n++) { try { drawTable(n, [] as never) } catch (e) { if (bad++ < 5) console.log('kit throws on', n, String(e).slice(0, 200)) } }
console.log('kit: frames 0 to', out, 'thrown', bad)
for (const c of ['s01', 's02', 's03', 's04', 's05']) {
  try {
    const m = await import(`../${c}/table.ts`)
    let t = 0, first = ''
    for (let n = at(c === 's01' ? 'launch' : c) ; n <= out; n += 3) { try { m.draw({ n } as never, [] as never) } catch (e) { if (!t++) first = `${n}: ${String(e).slice(0, 160)}` } }
    console.log(c, 'table layer thrown', t, first)
  } catch (e) { console.log(c, 'does not load:', String(e).slice(0, 200)) }
}
