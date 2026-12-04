// The clock's generator. Reads the director's cue sheet (sheet.json) and map of the cut (map.json), the cut's few choices (cut.json) and the borders
// (borders.json), and writes table.ts: every bar's place in the track, every cue, caption, sequence and border with its scene frame.
// Nobody types a frame: change a JSON file and run `node src/scenes/fight/clock/generate.mjs`. `--check` writes nothing and exits 1 if table.ts is stale.
// Plain Node, no package. Scene frame 0 is the origin of cut.json (running 5.1, where the page breaks); bars 1 to 4 come out negative, for sound only.
// `--plan <folder>` reads and writes in that folder of the clock instead (plan53: the second clock, the cut of 53 bars). Without it nothing here differs.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const base = dirname(fileURLToPath(import.meta.url))
const planAt = process.argv.indexOf('--plan')
const plan = planAt > 0 ? process.argv[planAt + 1] : null
if (planAt > 0 && !/^[a-z0-9]+$/.test(plan ?? '')) throw new Error('--plan wants the name of a folder of the clock')
const here = plan ? join(base, plan) : base
const read = (n, dir = here) => JSON.parse(readFileSync(join(dir, n), 'utf8'))
// A map is the analyzer's (with meter and tempo) or the short one the sound helper gives for a cut (bpm, bar_s and the bars): the short one is read as it is.
const shape = (m, c) => (m.meter ? m : { fps: c.fps, tempo: { bpm: m.bpm }, meter: { beats_per_bar: 4, beat_s: m.bar_s / 4, bar_s: m.bar_s }, source: { file: m.file, sha256: m.sha256 }, bars: m.bars, walk_begins_s: m.walk_begins_s })
const cut = read('cut.json'), mapName = cut.map ?? 'map.json'
const sheet = read('sheet.json'), map = shape(read(mapName), cut), borders = read('borders.json')

const fps = map.fps
const beatS = map.meter.beat_s, barS = map.meter.bar_s, perBar = map.meter.beats_per_bar
if (fps !== 60 || sheet.fps !== fps) throw new Error(`fps: map ${map.fps}, sheet ${sheet.fps}`)
if (perBar !== 4) throw new Error('the clock counts four beats to a bar')
const dropped = new Set(cut.dropped)
const first = map.bars[0].bar, last = map.bars[map.bars.length - 1].bar
map.bars.forEach((b, i) => {
  if (b.bar !== first + i) throw new Error(`map: bar ${b.bar} out of order`)
  if (Math.abs(b.t - (map.bars[0].t + i * barS)) > 0.0005) throw new Error(`map: bar ${b.bar} is not on the grid`)
})
// Seconds of the track as it is cut with the dropped bars out: a dropped bar keeps its number and takes no time.
const barT = new Map()
{ let t = map.bars[0].t; for (let r = first; r <= last + 1; r++) { barT.set(r, t); if (!dropped.has(r)) t += barS } }
const SUB = { '': 0, e: 0.25, '+': 0.5, a: 0.75 }
const parse = (name) => {
  const m = /^(\d+)\.([1-4])([e+a]?)$/.exec(name)
  if (!m) throw new Error(`not a bar and beat: "${name}"`)
  const bar = +m[1], beat = +m[2] - 1 + SUB[m[3]]
  if (bar < first || bar > last + 1 || (bar === last + 1 && beat > 0)) throw new Error(`outside the cut: "${name}"`)
  return { bar, beat }
}
const seconds = (name) => { const { bar, beat } = parse(name); return barT.get(bar) + (dropped.has(bar) ? 0 : beat * beatS) }
const t0 = seconds(cut.origin)
const exact = (name) => (seconds(name) - t0) * fps
const frame = (name) => Math.round(exact(name))
const gone = (name) => dropped.has(parse(name).bar)

// The lint of the sheet against the map's eighths, as the director's script counts it: any = a hit stands there, quiet = nothing new, none = not checked.
let mismatches = 0, checked = 0
const cellOf = (name) => { const { bar, beat } = parse(name); const c = map.bars[bar - first]?.cells; return Number.isInteger(beat * 2) && c ? c[beat * 2] : null }
const seqOfScene = new Map(cut.sequences.map((s) => [s.scene, s]))
const cues = []
for (const sc of sheet.scenes) {
  const s = seqOfScene.get(sc.id)
  if (!s) throw new Error(`sheet: scene ${sc.id} has no sequence in cut.json`)
  for (const c of sc.cues) {
    const f = frame(c.at)
    if (f < frame(s.from) || f >= frame(s.until)) { if (!gone(c.at)) throw new Error(`cue ${c.at} lies outside ${s.id} (${s.from} to ${s.until})`) }
    const cell = cellOf(c.at)
    if (cell !== null && c.expect !== 'none') { checked++; if ((c.expect === 'any') === (cell === '.')) { mismatches++; console.error(`MISMATCH ${c.at}: expects ${c.expect}, the map has "${cell}"`) } }
    cues.push({ seq: s.id, at: c.at, frame: f, expect: c.expect, ...(gone(c.at) ? { dropped: true } : {}), what: c.do })
  }
}
for (let i = 1; i < cues.length; i++) if (cues[i].frame < cues[i - 1].frame) throw new Error(`cues out of order at ${cues[i].at}`)
const captions = sheet.scenes.flatMap((sc) => sc.captions.map((c) => ({ seq: seqOfScene.get(sc.id).id, in: c.in, out: c.out, frameIn: frame(c.in), frameOut: frame(c.out), text: c.text })))
for (const c of captions) if (c.frameOut <= c.frameIn && !gone(c.in)) throw new Error(`caption ${c.in}: out is not after in`)
const sequences = cut.sequences.map((s) => ({ id: s.id, name: s.name, from: s.from, until: s.until, frame: frame(s.from), frames: frame(s.until) - frame(s.from) }))
for (let i = 1; i < sequences.length; i++) if (sequences[i].from !== sequences[i - 1].until) throw new Error(`sequences do not meet at ${sequences[i].from}`)
const stops = cut.stops.map((s) => { const a = frame(s.at), u = frame(s.until); if (!(s.frames > 0 && a + s.frames < u)) throw new Error(`stop ${s.at}: no room to catch up`); return { at: s.at, until: s.until, frame: a, hold: s.frames, caught: u } })
const bord = borders.borders.map((b) => {
  const s = cut.sequences.find((q) => q.from === b.at), p = cut.sequences.find((q) => q.until === b.at)
  if (!s && !p) throw new Error(`border ${b.at} is on no sequence line`)
  return { at: b.at, frame: frame(b.at), out: p ? p.id : null, in: s ? s.id : null, he: b.he, machine: b.machine, damage: b.damage, bare: b.bare, lens: b.lens, ruled: b.ruled ?? [] }
})
if (!(cut.pending ?? []).includes('borders')) for (const s of cut.sequences.slice(1)) if (!bord.some((b) => b.at === s.from)) throw new Error(`no border at ${s.from}`)
if (map.walk_begins_s !== undefined && Math.abs(seconds(cut.end) - map.walk_begins_s) > 0.0005) throw new Error(`the end ${cut.end} is not where the map says the walk begins`)

// A plan that names the bars of the track it plays (cut.json: track, today): which bar of the track as it came each of its bars is, which bar of the 55-bar
// cut that is, and the runs of bars the two cuts have in common, each with the whole frames one lies after the other.
const more = []
if (cut.track) {
  const trackOf = new Map()
  for (const r of cut.track) for (let b = r.bars[0]; b <= r.bars[1]; b++) trackOf.set(b, r.track === null ? null : r.track + b - r.bars[0])
  for (const b of map.bars) if (!trackOf.has(b.bar) || (b.source_bar ?? null) !== trackOf.get(b.bar)) throw new Error(`bar ${b.bar}: the map says bar ${b.source_bar} of the track, cut.json ${trackOf.get(b.bar)}`)
  if (trackOf.size !== map.bars.length) throw new Error('cut.json names a bar the map has not')
  const tCut = read('cut.json', base), tMap = shape(read(tCut.map ?? 'map.json', base), tCut)
  if (tCut.dropped.length) throw new Error('the 55-bar cut drops bars: the runs are not reckoned for that')
  const tExact = (bar) => (tMap.bars[0].t + (bar - tMap.bars[0].bar) * tMap.meter.bar_s - (tMap.bars[0].t + (+tCut.origin.split('.')[0] - tMap.bars[0].bar) * tMap.meter.bar_s)) * tMap.fps
  const todayOf = (track) => { if (track === null) return cut.todaySilent ?? null; const r = (cut.today ?? []).find((q) => track >= q.track[0] && track <= q.track[1]); return r ? r.bar + track - r.track[0] : null }
  const rows = map.bars.map((b) => { const track = trackOf.get(b.bar), today = todayOf(track), there = today === null ? null : tMap.bars.find((q) => q.bar === today); return { bar: b.bar, track, today, same: there ? there.cells === b.cells : null } })
  const runs = []
  for (let i = 0; i < rows.length; i++) {
    if (rows[i].today === null) continue
    let k = i
    while (k + 1 < rows.length && rows[k + 1].today === rows[k].today + 1) k++
    const from = `${rows[i].bar}.1`, until = `${rows[k].bar + 1}.1`, gap = exact(from) - tExact(rows[i].today), shift = Math.round(gap)
    runs.push({ from, until, today: `${rows[i].today}.1`, frame: frame(from), frames: frame(until) - frame(from), shift, off: +(gap - shift).toFixed(3) })
    i = k
  }
  const shared = rows.filter((r) => r.same !== null)
  more.push(
    '// Each bar of this cut: which bar of the track as it came it is (null: the added silent bar), which bar of the 55-bar cut that is (null: not in it),',
    `// and whether the two maps read the same eighths there (${shared.filter((r) => r.same).length} of ${shared.length} do).`,
    'export const TRACK: readonly { bar: number; track: number | null; today: number | null; same: boolean | null }[] = [',
    ...rows.map((o) => '  { ' + Object.entries(o).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join(', ') + ' },'),
    ']',
    '',
    '// The runs of bars this cut and the 55-bar cut have in common. A scene frame of this cut less `shift` is the scene frame of the 55-bar cut on the same',
    '// place of the music; `off` is the part of a frame by which the whole shift misses the track (under half a frame). One shift for a whole run: no frame twice, none left out.',
    'export const RUNS: readonly { from: string; until: string; today: string; frame: number; frames: number; shift: number; off: number }[] = [',
    ...runs.map((o) => '  { ' + Object.entries(o).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join(', ') + ' },'),
    ']',
    '',
  )
}

const j = (v) => JSON.stringify(v)
const row = (o) => '  { ' + Object.entries(o).map(([k, v]) => `${k}: ${j(v)}`).join(', ') + ' },'
const out = [
  '// GENERATED by generate.mjs from sheet.json (the director\'s cue sheet), ' + mapName + ' (the map of the cut), cut.json and borders.json. Do not edit by hand:',
  '// change the JSON and run `node src/scenes/fight/clock/generate.mjs' + (plan ? ' --plan ' + plan : '') + '`. Frames are scene frames at 60 a second, counted from running ' + cut.origin + ' (the page breaks);',
  '// bars before it are negative, for sound only. Plain numbers and words: no file of sound is read here.',
  `// Sheet: ${cues.length} cues, ${captions.length} captions; ${checked} checked against the map's eighths, ${mismatches} mismatches. Track: ${map.source.file}, sha256 ${map.source.sha256.slice(0, 12)}.`,
  '',
  `export const GRID = { fps: ${fps}, bpm: ${map.tempo.bpm}, beatSeconds: ${beatS}, barSeconds: ${barS}, beatsPerBar: ${perBar}, firstBar: ${first}, lastBar: ${last}, origin: ${j(cut.origin)}, end: ${j(cut.end)}, trackSecondsAtOrigin: ${+t0.toFixed(6)}, frames: ${frame(cut.end)} } as const`,
  '',
  '// Each bar of the cut: its running number, the second of the cut track on which it begins, whether it plays (a dropped bar keeps its number and takes no time),',
  '// and its eighths as the map reads them (K kick, S snare, X both, h light hit, k soft low, . nothing new).',
  'export const BARS: readonly { bar: number; t: number; plays: boolean; cells: string }[] = [',
  ...map.bars.map((b) => row({ bar: b.bar, t: +barT.get(b.bar).toFixed(6), plays: !dropped.has(b.bar), cells: b.cells })),
  ']',
  '',
  '// The one stop of the fight: the acted frame holds for `hold` frames from `frame` and has caught up by `caught`; the track runs on.',
  'export const STOPS: readonly { at: string; until: string; frame: number; hold: number; caught: number }[] = [',
  ...stops.map(row),
  ']',
  '',
  'export type SeqId = ' + sequences.map((s) => j(s.id)).join(' | '),
  'export const SEQUENCES: readonly { id: SeqId; name: string; from: string; until: string; frame: number; frames: number }[] = [',
  ...sequences.map(row),
  ']',
  '',
  "export type Expect = 'any' | 'quiet' | 'none'",
  'export const CUES: readonly { seq: SeqId; at: string; frame: number; expect: Expect; dropped?: boolean; what: string }[] = [',
  ...cues.map(row),
  ']',
  '',
  'export const CAPTIONS: readonly { seq: SeqId; in: string; out: string; frameIn: number; frameOut: number; text: string }[] = [',
  ...captions.map(row),
  ']',
  '',
  '// The borders, typed from the BORDER OUT block of each sequence page: a sequence ends on `out` and the next begins on `in`, exactly in this state.',
  '// Where `ruled` holds a late ruling of the director, the ruling wins over the other words.',
  'export const BORDERS: readonly { at: string; frame: number; out: SeqId | null; in: SeqId | null; he: string; machine: string; damage: string; bare: string; lens: string; ruled: readonly string[] }[] = [',
  ...bord.map(row),
  ']',
  '',
  ...more,
].join('\n')
const file = join(here, 'table.ts')
const line = `clock: ${cues.length} cues, ${captions.length} captions, ${sequences.length} sequences, ${bord.length} borders, ${checked} checked, ${mismatches} mismatches; frames ${frame('1.1')} to ${frame(cut.end)}`
if (process.argv.includes('--check')) {
  const same = existsSync(file) && readFileSync(file, 'utf8') === out
  console.log(line + (same ? '; table.ts is up to date' : '; table.ts is STALE'))
  process.exit(same && mismatches === 0 ? 0 : 1)
}
writeFileSync(file, out)
console.log(line + '; table.ts written')
process.exit(mismatches === 0 ? 0 : 1)
