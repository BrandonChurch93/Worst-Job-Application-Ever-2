import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
const TREE = process.argv[2]
const OUT = process.argv[3]
const ONLY = process.argv[4] ?? ''
const WAVS = '/tmp/wjae-m55/audio/kept'
const TAKES = '/home/user/workspace/wjae/out/work/bs/c14/takes-cb4'
const SWAP = process.env.SWAP ? JSON.parse(fs.readFileSync(process.env.SWAP, 'utf8')) : {}
let swaps = 0
const BED = { 'floor': 'floor', 'tube (chute)': 'floor', 'rail (plunger lane)': 'along' }
const ROLLS = process.env.ROLL ? fs.readFileSync(process.env.ROLL, 'utf8').split('\n').filter((l) => l && !l.startsWith('#')).slice(1).map((l) => l.split(',')).map((c) => ({ frame: Number(c[6]), endFrame: Number(c[7]), bed: BED[c[12]] ?? (c[12].startsWith('along ') ? 'along' : 'none'), ball: c[11] === 'clear' ? 0 : Number(c[11].split('.')[1]), speed: Number(c[16]), x: 960, speeds: c[20].split(' ').map((v) => (v === '-' ? 0 : Number(v))) })) : []
const TOUCH = process.env.TOUCH ? fs.readFileSync(process.env.TOUCH, 'utf8').split('\n').filter((l) => l && !l.startsWith('#')).slice(1).map((l) => l.split(',')).map((c) => ({ name: c[5], frame: Number(c[1]), x: Number(c[10]) })) : []
const sha = (b) => createHash('sha256').update(b).digest('hex')
const { config, readJson } = await import(`${TREE}/tools/lib/paths.mjs`)
const { logic } = await import(`${TREE}/tools/lib/logic.mjs`)
const { keptRecords, modulesFrom, places } = await import(`${TREE}/tools/sound.mjs`)
const { filmPlan, heldLines } = await import(`${TREE}/tools/mix.mjs`)
const c = config()
const P = places()
const { load, close } = await logic()
try {
  const M = await modulesFrom(load)
  const CUT = process.env.CUT
  let plan
  if (CUT) {
    const raw = fs.readFileSync(CUT)
    const cutIn = JSON.parse(raw.toString('utf8'))
    plan = { source: CUT, cutSha256: sha(raw), fps: cutIn.fps, seconds: cutIn.frameCount / cutIn.fps, events: cutIn.events.map((e) => ({ name: e.name, frame: e.frame, x: Number.isFinite(e.x) ? e.x : 960, ...(typeof e.page === 'string' ? { page: e.page } : {}) })), lines: cutIn.lines.map((l) => ({ id: l.id, beat: l.beat, index: l.index ?? 0, frame: l.first })) }
  } else plan = await filmPlan(c, M)
  const sr = c.audio.sampleRate
  const sounds = new Map()
  let cues = 0
  for (const r of keptRecords(P).filter((x) => x.kind === 'cue')) {
    const swapped = SWAP[r.id]
    const bytes = fs.readFileSync(swapped ?? path.join(WAVS, r.file))
    if (!swapped && sha(bytes) !== r.sha256) throw new Error(`other bytes: ${r.id}`)
    if (swapped) swaps++
    sounds.set(r.id, M.dsp.decodeWav(bytes))
    cues++
  }
  const index = readJson(path.join(P.pub, 'index.json'))
  const takes = []
  for (const l of index.lines) {
    const f = path.join(TAKES, l.file)
    const bytes = fs.readFileSync(f)
    if (sha(bytes) !== l.sha256) throw new Error(`other bytes: ${l.id}`)
    const raw = spawnSync('ffmpeg', ['-loglevel', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', String(sr), '-'], { maxBuffer: 1 << 28 })
    if (raw.status !== 0) throw new Error(`ffmpeg: ${l.id}`)
    const all = new Float32Array(raw.stdout.buffer.slice(raw.stdout.byteOffset, raw.stdout.byteOffset + raw.stdout.byteLength))
    const n = Math.min(all.length, Math.round(l.seconds * sr))
    sounds.set(l.id, { sampleRate: sr, channels: [ONLY === 'novoice' ? new Float32Array(n) : all.slice(0, n)] })
    takes.push({ id: l.id, seconds: l.seconds, words: l.words, decoded: all.length / sr })
  }
  const result = M.mix.mixFilm({
    sampleRate: sr, fps: plan.fps, seconds: plan.seconds, events: ONLY === 'voice' ? [] : [...plan.events, ...TOUCH], touches: TOUCH.length > 0, seen: process.env.SEEN === '1', lines: heldLines(P, plan.lines, sounds), sounds, sfx: c.audio.sfx,
    duckDb: process.env.DUCK !== undefined ? Number(process.env.DUCK) : c.audio.duckDb, holdMusicSeconds: c.audio.holdMusicSeconds, targetLufs: process.env.TARGET ? Number(process.env.TARGET) : c.audio.filmLoudnessLufs, truePeakDb: c.audio.truePeakDb, toneFromFrame: plan.toneFromFrame ?? 0,
    standIns: M.mix.scriptStandIns(takes.map((t) => ({ id: t.id, seconds: t.seconds, words: t.words })))
  })
  if (process.env.TOUCHDUMP) { const T = await load('/src/audio/touch.ts'); for (const [id, x] of T.touchSounds(sounds, sr)) fs.writeFileSync(`${process.env.TOUCHDUMP}/${id}.wav`, M.dsp.encodeWav({ sampleRate: sr, channels: [x] }, 24)) }
  const bytes = M.dsp.encodeWav(result.sound, M.levels.MIX.bitsPerSample)
  fs.writeFileSync(`${OUT}.wav`, bytes)
  const fix = (v) => (Number.isFinite(v) ? Number(v.toFixed(2)) : null)
  const cut = readJson(CUT ?? `${TREE}/cut/CUTLIST.json`)
  fs.writeFileSync(`${OUT}.json`, JSON.stringify({
    tree: TREE, cutSha256: plan.cutSha256 ?? null, seconds: plan.seconds, fps: plan.fps, frames: Math.round(plan.seconds * plan.fps), sampleRate: sr, channels: result.sound.channels.length,
    samples: result.sound.channels[0].length, bytes: bytes.length, sha256: sha(bytes), lufs: fix(result.mastered.lufs), truePeakDb: fix(result.mastered.truePeakDb), gainDb: fix(result.mastered.gainDb),
    cueSoundsRead: cues, takes, events: plan.events.length, cuesLaid: result.placed.filter((p) => p.kind === 'cue').length, linesLaid: result.placed.filter((p) => p.kind === 'line').length, standInsLaid: result.placed.filter((p) => p.kind === 'stand-in').length,
    missingCues: result.missingCues, missingLines: result.missingLines, hushed: result.hushed.length, touchEvents: TOUCH.length, touchSilent: result.touchSilent, leftOut: result.leftOut, quiet: result.quiet, units: cut.units ?? null,
    placed: result.placed.map((p) => ({ kind: p.kind, event: p.event, cue: p.cue, id: p.id, frame: p.frame, sample: p.sample, seconds: Number(p.seconds.toFixed(4)), cents: p.cents, pan: Number(p.pan.toFixed(3)), ...(p.gainDb !== undefined ? { gainDb: Number(p.gainDb.toFixed(2)) } : {}) }))
  }) + '\n')
  console.log('swapped', swaps, 'mixed', result.sound.channels[0].length, 'samples', 'cues laid', result.placed.filter((p) => p.kind === 'cue').length, 'lines', result.placed.filter((p) => p.kind === 'line').length, 'missing', JSON.stringify(result.missingCues), JSON.stringify(result.missingLines))
} finally {
  await close()
}
