// The events of step 1 as the film gives them, with the film's one-field step 1 (change note 012) or as it stands.
// node pipeline/c8s/email-events.mjs [one|was] [blast=520] [letter=burned]   Writes nothing into cut/. No browser. The two last put a draft of December 2 back as it was (SOLO.drafts).
import { logic } from '../../tools/lib/logic.mjs'
import { cutOfBuild } from '../../tools/lib/cut-build.mjs'

const which = process.argv[2] === 'was' ? 'was' : 'one'
const { load, close } = await logic()
const { soloForce, soloDraftForce } = await load('/src/pages/step1/solo.ts')
soloForce(which)
const back = {}
if (process.argv.includes('blast=520')) back.blast = 520
if (process.argv.includes('letter=burned')) back.letter = 'burned'
soloDraftForce(Object.keys(back).length ? back : null)
const { list, problems } = await cutOfBuild(load)
soloForce(null)
soloDraftForce(null)
const unit = list.units.find((u) => u.id === 'step1')
const quiet = new Set(['step', 'key-press'])
const seen = list.events.filter((e) => e.frame >= unit.first && e.frame <= unit.last)
const count = {}
for (const e of seen) count[e.name] = (count[e.name] ?? 0) + 1
for (const e of seen) if (!quiet.has(e.name) || process.argv.includes('--all')) console.log(`${String(e.frame).padStart(5)}  ${((e.frame - unit.first) / 60).toFixed(3).padStart(7)} s  ${e.name}${e.hit ? '  (hit)' : ''}${process.argv.includes('--at') && e.x !== undefined ? `  at ${Math.round(e.x)}, ${Math.round(e.y)}` : ''}`)
console.log(`email-events: step 1 "${which}" is frames ${unit.first} to ${unit.last}; ${seen.length} events, ${count['key-press'] ?? 0} key presses, ${count.step ?? 0} steps; the film is ${list.frameCount} frames`)
// The written fire of the one-field step 1: how many blasts are in the air at once, and for every key a blast burns, that it is not pressed again afterwards.
if (which === 'one') {
  const { seats } = await load('/src/pages/step1/keyboard.ts')
  const keyOf = (x, y) => seats.find((k) => x >= k.x && x <= k.x + k.w && y >= k.y && y <= k.y + k.h)?.name ?? 'the deck'
  const fires = seen.filter((e) => e.name === 'bolt-fire').map((e) => e.frame)
  const bursts = seen.filter((e) => e.name === 'bolt-hit')
  const presses = seen.filter((e) => e.name === 'key-press').map((e) => ({ frame: e.frame, key: keyOf(e.x, e.y) }))
  const last = Math.max(...seen.filter((e) => e.name === 'slab-drop').map((e) => e.frame), 0)
  let most = 0
  let mostAt = 0
  for (let f = unit.first; f <= last; f++) {
    // A blast that never bursts (the slab comes down on it) is in the air until the slab lands
    const air = fires.filter((x) => x <= f).length - bursts.filter((x) => x.frame <= f).length
    if (air > most) { most = air; mostAt = f }
  }
  console.log(`email-events: ${fires.length} blasts fired, ${bursts.length} bursts, at most ${most} in the air (first on frame ${mostAt})${most > 3 ? '  FAULT: over three' : ''}`)
  let faults = 0
  for (const b of bursts) {
    const key = keyOf(b.x, b.y)
    const again = presses.filter((q) => q.key === key && q.frame > b.frame && key !== 'space' && key !== 'the deck')
    if (again.length) faults++
    console.log(`  burst ${b.frame} on ${key}${b.hit ? ' (the hit)' : ''}: ${key === 'space' || key === 'the deck' ? 'no letter key' : again.length ? `FAULT: pressed again on ${again.map((q) => q.frame).join(', ')}` : 'not pressed again'}`)
  }
  const kept = bursts.filter((b) => ['m', 'enter', 'backspace'].includes(keyOf(b.x, b.y)))
  console.log(`email-events: ${faults} burned key${faults === 1 ? '' : 's'} pressed again; ${kept.length} burst${kept.length === 1 ? '' : 's'} on M, Enter or Backspace`)
}
for (const p of problems) console.log(`PROBLEM  ${p}`)
console.log(`email-events: ${problems.length} problem${problems.length === 1 ? '' : 's'} of the cut`)
await close()
process.exit(0)
