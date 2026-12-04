// node pipeline/change002/step-grid.mjs --out /tmp/grid.json [--against /tmp/other.json] [--rows 738,963]
// The film of step 1 (frames 1140 to 3263) and of step 2 (frames 3264 to 4757) stepped in Node, no browser. At every step of the stage: a hash of the arrow's pose, of the page's draw list and of the events so far,
// and how far every drawn part and the arrow's tip reach on the 1920 by 1080 page. The header, the heading and Continue with its rule are left out of the reach: they are the page, not a stage.
// Told for every stage (the page's states, in the order the film shows them): its box, its lowest part, and whether it comes into either action row (`--rows`, the upper edges of two sockets 82 px tall), across the page and in Continue's own box.
// With `--against` the film frames whose steps differ from another tree's file are told, as runs of frames: all of them, those that differ by more than the action row's rule, and those on which the arrow's pose differs; and the events that differ.
import crypto from 'node:crypto'
import fs from 'node:fs'
import { args } from '../../tools/lib/paths.mjs'
import { logic } from '../../tools/lib/logic.mjs'

const a = args()
const UNITS = [['step1', 1140, 3263, 35.4], ['step2', 3264, 4757, 24.9]]
const ROWS = String(a.rows ?? '738,963').split(',').map(Number)
const ROW_H = 82
const GO = [1580, 1797]
const PAGE = /^(header-|progress-|heading$|subline$|continue|action-rule)/
const { load, close } = await logic()
const { Stage, filmFlow, filmOptions, ScriptDriver } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { stepHz } = await load('/src/config.ts')
const per = stepHz / 60

function box(q) {
  if (!q.rot) return [q.x, q.y, q.x + q.w, q.y + q.h]
  const cx = q.x + q.w / 2
  const cy = q.y + q.h / 2
  const c = Math.abs(Math.cos(q.rot))
  const s = Math.abs(Math.sin(q.rot))
  const w = (q.w * c + q.h * s) / 2
  const h = (q.w * s + q.h * c) / 2
  return [cx - w, cy - h, cx + w, cy + h]
}

const out = { stepHz, units: {} }
for (const [unit, first, last, long] of UNITS) {
  const s = new Stage({ mode: 'film', flow: filmFlow(unit).map((f) => (f.closes !== undefined ? { ...f, closes: long } : f)), pages, driver: new ScriptDriver(), film: filmOptions(unit) })
  const steps = []
  const bare = []
  const arrow = []
  const stages = []
  const end = (last + 1 - first) * per
  for (let i = 0; i < end; i++) {
    if (i > 0) s.advance(1)
    const list = []
    s.page.draw(list)
    const pose = s.cursor.pose()
    const sha = (v) => crypto.createHash('sha1').update(JSON.stringify(v)).digest('hex').slice(0, 12)
    steps.push(sha({ pose, list, events: s.events.length, last: s.events.at(-1) ?? null }))
    bare.push(sha({ pose, list: list.filter((q) => q.id !== 'action-rule'), events: s.events.length, last: s.events.at(-1) ?? null }))
    arrow.push(sha(pose))
    const frame = first + Math.floor(i / per)
    const key = s.page.states().filter((n) => n !== 'rest').join(' ')
    let st = stages.at(-1)
    if (!st || st.key !== key) {
      st = { key, from: frame, to: frame, box: [1e9, 1e9, -1e9, -1e9], low: null, lowFrame: frame, arrow: [1e9, 1e9, -1e9, -1e9], rows: ROWS.map(() => ({ band: {}, go: {} })), goShown: false }
      stages.push(st)
    }
    st.to = frame
    for (const q of list) {
      if (q.id.startsWith('continue')) st.goShown = true
      if (PAGE.test(q.id)) continue
      const b = box(q)
      if (b[3] > st.box[3]) {
        st.low = q.id
        st.lowFrame = frame
      }
      st.box = [Math.min(st.box[0], b[0]), Math.min(st.box[1], b[1]), Math.max(st.box[2], b[2]), Math.max(st.box[3], b[3])]
      ROWS.forEach((y, r) => {
        if (b[3] <= y || b[1] >= y + ROW_H) return
        const name = q.id.replace(/[-.]?\d+$/, '')
        st.rows[r].band[name] = Math.max(st.rows[r].band[name] ?? 0, Math.min(b[3], y + ROW_H) - Math.max(b[1], y))
        if (b[2] > GO[0] && b[0] < GO[1]) st.rows[r].go[name] = frame
      })
    }
    st.arrow = [Math.min(st.arrow[0], pose.x), Math.min(st.arrow[1], pose.y), Math.max(st.arrow[2], pose.x), Math.max(st.arrow[3], pose.y)]
  }
  out.units[unit] = { first, last, steps, bare, arrow, stages, events: s.events.map((e) => [e.name ?? e.id ?? e.kind, e.step ?? e.at ?? null, Math.round(e.x ?? 0), Math.round(e.y ?? 0)]) }
  console.log(`${unit}: ${steps.length} steps, ${stages.length} stages, ${s.events.length} events`)
  const r1 = (v) => Math.round(v)
  for (const st of stages) {
    const rows = st.rows.map((r, k) => `row ${ROWS[k]}: ${Object.keys(r.band).length ? `band ${Object.entries(r.band).map(([n, v]) => `${n} ${r1(v)}`).join(', ').slice(0, 150)}` : 'band clear'}; ${Object.keys(r.go).length ? `Continue's box ${Object.keys(r.go).join(', ').slice(0, 100)}` : "Continue's box clear"}`)
    console.log(`  ${st.from} to ${st.to} [${st.key}] Continue ${st.goShown ? 'shown' : 'away'}; parts x ${r1(st.box[0])} to ${r1(st.box[2])}, y ${r1(st.box[1])} to ${r1(st.box[3])} (lowest ${st.low} at ${st.lowFrame}); arrow x ${r1(st.arrow[0])} to ${r1(st.arrow[2])}, y ${r1(st.arrow[1])} to ${r1(st.arrow[3])}\n    ${rows.join('\n    ')}`)
  }
}
await close()
if (a.out) fs.writeFileSync(String(a.out), JSON.stringify(out))
if (a.against) {
  const other = JSON.parse(fs.readFileSync(String(a.against), 'utf8'))
  for (const [unit, first, last] of UNITS) {
    const mine = out.units[unit]
    const theirs = other.units[unit]
    const told = (what) => {
      const runs = []
      let count = 0
      for (let f = first; f <= last; f++) {
        let same = true
        for (let j = 0; j < per; j++) if (mine[what][(f - first) * per + j] !== theirs[what][(f - first) * per + j]) same = false
        if (same) continue
        count += 1
        const r = runs.at(-1)
        if (r && r[1] === f - 1) r[1] = f
        else runs.push([f, f])
      }
      return `${count} of ${last - first + 1}; runs ${runs.map((r) => (r[0] === r[1] ? r[0] : `${r[0]} to ${r[1]}`)).join(', ') || 'none'}`
    }
    const ev = (u) => u.events.map((e) => `${e[0]}@${e[1]}`)
    const mineEv = ev(mine)
    const theirEv = ev(theirs)
    const gone = theirEv.filter((e) => !mineEv.includes(e))
    const come = mineEv.filter((e) => !theirEv.includes(e))
    console.log(`${unit}: frames that differ ${told('steps')}`)
    console.log(`${unit}: frames that differ by more than the action row's rule ${told('bare')}`)
    console.log(`${unit}: frames on which the arrow's pose differs ${told('arrow')}`)
    console.log(`${unit}: events ${theirEv.length} before, ${mineEv.length} now; gone ${gone.length ? gone.join(' ').slice(0, 600) : 'none'}; new ${come.length ? come.join(' ').slice(0, 600) : 'none'}`)
  }
}
process.exit(0)
