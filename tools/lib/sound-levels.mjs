// npm run sound -- --levels: the voice against the bed, by number, under seven lines of the script on five pages.
// The keen bot plays the whole live site through the stage. Every call of that visit is then sent, at its own time, to the site's own engine in a browser
// whose sound graph is rendered offline, with the voice, the bed (effects and room tone) and the output on tracks of their own.
// Each moment has a render of its own: the same visit, with a script that holds its line and the parts before it and no other line. The engine sets the line off
// by its own trigger, once; the loudness of the voice against the ducked bed is read over the span in which the line was heard.
// Then a render with an empty script gives the bed as it is over the same spans, and under each occurrence of each trigger.
// A moment that waits is read from a second keen visit, in which the visitor does nothing on the line's page until the line is said: the keen bot's own press cuts it.
// The last render is the visit as it is heard, with every line the narrator's rules let through, the cut line among them.
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { at, readJson, writeJson } from './paths.mjs'

// event: the event of the stage that sets the line off in the engine's own table, or, for a later part of a line, the one that sets off its first part.
// waits: the line is read from a visit that rests on its page until all of it is said.
export const MOMENTS = [
  { name: 'step 1 under fire', page: 'step1', line: 'line.step1.firstName.0', event: 'candidate-sensed' },
  { name: 'step 1 after the shredder', page: 'step1', line: 'line.step1.shredded.0', event: 'resume-received' },
  { name: 'step 2, the crank', page: 'step2', line: 'line.step2.crank.0', event: 'volume-sign' },
  { name: 'the vacuum', page: 'step3', line: 'line.pinball.seal.0', event: 'vacuum-on' },
  { name: 'the boss page as it forms', page: 'step4', line: 'line.boss.verify.0', event: 'checkbox' },
  { name: 'the power-up', page: 'step4', line: 'line.boss.unfold.2', event: 'boss-formed' },
  { name: 'Decision, the stamp', page: 'step5', line: 'line.decision.letter.0', event: 'stamp', waits: true }
]

// The rest of the visit that waits for a moment's line: on its page, nothing from the moment the line is booked until all of it is said.
export const restFor = (m, seconds) => ({ page: m.page, line: m.line, seconds })

// The script for a moment: the beat of its line, up to that line.
export function scriptFor(film, line) {
  const key = line.slice(5)
  const dot = key.lastIndexOf('.')
  const beat = key.slice(0, dot)
  return { film: { [beat]: (film[beat] ?? []).slice(0, Number(key.slice(dot + 1)) + 1) }, drafts: {} }
}

// The lines of a narrator's log as they were heard: where each began and ended once what was taken back, the cuts and the moves of a jump are counted.
// A line heard for less than its file. It is cut, unless no entry of the log cut it and what is missing is no more than the silence before its first word (`lead`, the start of its first phrase in the index):
// the engine leaves that silence out at the front of a line that starts with the press (the shout, `voiceShout`), and nothing of the voice is lost.
export function shortBy(heardSeconds, fileSeconds, lead, wasCut) {
  const missing = fileSeconds - heardSeconds
  if (missing <= 0.011) return { cut: false, skipsFrontMs: 0 }
  if (!wasCut && missing <= lead + 1e-6) return { cut: false, skipsFrontMs: Math.round(missing * 1000) }
  return { cut: true, skipsFrontMs: 0 }
}

export function heardSpans(log, spoken) {
  const out = []
  const last = (line) => out.filter((x) => x.line === line).pop()
  for (const e of log) {
    if (e.what === 'spoken') out.push({ line: e.line, at: e.at, trigger: e.trigger, start: e.start, end: e.start + e.seconds })
    else if (e.what === 'taken back') {
      const b = last(e.line)
      if (b) out.splice(out.indexOf(b), 1)
    } else if (e.what === 'cut') {
      const b = last(e.line)
      if (!b) continue
      const end = e.start + e.seconds
      const parts = []
      if (spoken[e.line.slice(5)]?.jump?.includes(e.trigger.replace(/^event /, ''))) for (let at = e.line.slice(5), next; (next = Object.keys(spoken).find((k) => spoken[k].after === at && last(`line.${k}`))) !== undefined; at = next) parts.push(last(`line.${next}`))
      const by = e.seconds <= 0 && parts.length ? parts[0].start - b.start : b.end - end
      b.end = end
      for (const f of parts) {
        f.start -= by
        f.end -= by
      }
    }
  }
  return out.filter((x) => x.end > x.start)
}

const PRE = 0.5

const html = `<!doctype html><meta charset="utf-8"><title>levels</title><body><script type="module">
const dsp = await import('./dsp.js')
const { makeSound } = await import('./engine.js')
window.render = async (index, calls, seconds, script) => {
  const rate = index.sampleRate
  const quantum = 128
  const ctx = new OfflineAudioContext({ numberOfChannels: 6, length: Math.ceil(seconds * rate), sampleRate: rate })
  const gains = []
  const createGain = ctx.createGain.bind(ctx)
  ctx.createGain = () => { const g = createGain(); gains.push(g); return g }
  const merger = ctx.createChannelMerger(6)
  const connect = AudioNode.prototype.connect
  const last = []
  AudioNode.prototype.connect = function (to, ...rest) {
    if (to !== ctx.destination || this === merger) return connect.call(this, to, ...rest)
    last.push(this)
    return to
  }
  merger.connect(ctx.destination)
  const resume = ctx.resume.bind(ctx)
  const suspend = ctx.suspend.bind(ctx)
  ctx.resume = () => Promise.resolve()
  ctx.suspend = () => Promise.resolve()
  ctx.close = () => Promise.resolve()
  window.AudioContext = function () { return ctx }
  const sound = makeSound(script ? { base: './audio/', index, script } : { base: './audio/', index })
  const unlocked = sound.unlock()
  ctx.createGain = createGain
  const [out, fx, voice, tone] = gains
  const track = (nodes, first) => {
    const sum = createGain()
    sum.channelCount = 2
    sum.channelCountMode = 'explicit'
    sum.channelInterpretation = 'speakers'
    for (const n of nodes) connect.call(n, sum)
    const split = ctx.createChannelSplitter(2)
    connect.call(sum, split)
    connect.call(split, merger, 0, first)
    connect.call(split, merger, 1, first + 1)
  }
  track([voice], 0)
  track([fx, tone], 2)
  track(last.length ? last : [out], 4)
  await unlocked
  const byQuantum = new Map()
  for (const c of calls) {
    const q = Math.ceil((c.at * rate) / quantum)
    if (!byQuantum.has(q)) byQuantum.set(q, [])
    byQuantum.get(q).push(c)
  }
  for (const [q, list] of byQuantum) {
    void suspend((q * quantum) / rate).then(() => {
      for (const c of list) {
        if (c.event) sound.event(c.event, 'live')
        else if (c.gag) sound.beat(c.gag, 'live')
        else if (c.volume !== undefined) sound.setVolume(c.volume)
        else if (c.quiet !== undefined) sound.quiet(c.quiet)
      }
      void resume()
    })
  }
  const buffer = await ctx.startRendering()
  const ch = Array.from({ length: 6 }, (_, i) => buffer.getChannelData(i))
  const cut = (first, from, to) => ({ sampleRate: rate, channels: [ch[first], ch[first + 1]].map((c) => c.subarray(Math.max(0, Math.round(from * rate)), Math.min(c.length, Math.round(to * rate)))) })
  const lufs = (first, from, to) => { const v = dsp.loudness(cut(first, from, to)); return Number.isFinite(v) ? Number(v.toFixed(2)) : null }
  const loudest = (first, from, to, block, hop) => {
    let best = null
    for (let t = from; t + block <= to + 1e-9; t += hop) {
      const v = lufs(first, t, t + block)
      if (v !== null && (best === null || v > best.lufs)) best = { at: Number(t.toFixed(2)), lufs: v }
    }
    return best
  }
  const peakDb = (first, from, to) => { const v = dsp.truePeakDb(cut(first, from, to)); return Number.isFinite(v) ? Number(v.toFixed(2)) : null }
  const sampleDb = (first, from, to) => { const v = Math.max(...cut(first, from, to).channels.map((c) => dsp.peak(c))); return v > 0 ? Number((20 * Math.log10(v)).toFixed(2)) : null }
  window.kept = { rate, left: ch[4], right: ch[5] }
  window.measure = (spans, windowSeconds) => spans.map((s) => ({
    ...s,
    voice: lufs(0, s.from, s.to), voiceTruePeakDb: peakDb(0, s.from, s.to), voiceSamplePeakDb: sampleDb(0, s.from, s.to), bed: lufs(2, s.from, s.to), output: lufs(4, s.from, s.to), outputTruePeakDb: peakDb(4, s.from, s.to),
    bedLoudestMoment: loudest(2, s.from, s.to, 0.4, 0.1), voiceLoudestMoment: loudest(0, s.from, s.to, 0.4, 0.1),
    bedLoudestWindow: windowSeconds && s.to - s.from > windowSeconds ? loudest(2, s.from, s.to, windowSeconds, 0.25) : null
  }))
  return { state: sound.state(), backend: sound.backend(), seconds: buffer.duration, log: sound.log(), whole: { lufs: lufs(4, 0, seconds), truePeakDb: peakDb(4, 0, seconds) } }
}
window.take = (from, frames) => {
  const k = window.kept
  const n = Math.max(0, Math.min(frames, k.left.length - from))
  const bytes = new Uint8Array(n * 4)
  const view = new DataView(bytes.buffer)
  const s16 = (v) => Math.max(-32768, Math.min(32767, Math.round(v * 32767)))
  for (let i = 0; i < n; i += 1) {
    view.setInt16(i * 4, s16(k.left[from + i]), true)
    view.setInt16(i * 4 + 2, s16(k.right[from + i]), true)
  }
  let text = ''
  for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode.apply(null, bytes.subarray(i, i + 32768))
  return { rate: k.rate, frames: n, total: k.left.length, data: btoa(text) }
}
window.ready = true
</script>`

const KEEP_KBPS = 192

async function keepRender(page, name, what, heard) {
  const dir = at('out', 'work', 'audio', 'heard')
  fs.mkdirSync(dir, { recursive: true })
  const parts = []
  let rate = 0
  let total = Infinity
  for (let from = 0; from < total; from += 480000) {
    const got = await page.evaluate(([f, n]) => window.take(f, n), [from, 480000])
    rate = got.rate
    total = got.total
    parts.push(Buffer.from(got.data, 'base64'))
  }
  const data = Buffer.concat(parts)
  const head = Buffer.alloc(44)
  head.write('RIFF', 0)
  head.writeUInt32LE(36 + data.length, 4)
  head.write('WAVEfmt ', 8)
  head.writeUInt32LE(16, 16)
  head.writeUInt16LE(1, 20)
  head.writeUInt16LE(2, 22)
  head.writeUInt32LE(rate, 24)
  head.writeUInt32LE(rate * 4, 28)
  head.writeUInt16LE(4, 32)
  head.writeUInt16LE(16, 34)
  head.write('data', 36)
  head.writeUInt32LE(data.length, 40)
  const wav = path.join(dir, `${name}.wav`)
  const file = path.join(dir, `${name}.mp3`)
  fs.writeFileSync(wav, Buffer.concat([head, data]))
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', wav, '-ac', '2', '-c:a', 'libmp3lame', '-b:a', `${KEEP_KBPS}k`, '-map_metadata', '-1', '-id3v2_version', '0', file])
  fs.rmSync(wav)
  const lines = heard.map((e) => ({ start: Number(e.start.toFixed(2)), seconds: Number((e.end - e.start).toFixed(3)), line: e.line }))
  return { what, file: path.relative(at(), file), seconds: Number((total / rate).toFixed(2)), bytes: fs.statSync(file).size, lines }
}

export async function levelsRun(load, c, pub, keep = false) {
  const { build } = await import('vite')
  const { serve } = await import('./serve.mjs')
  const { launch } = await import('./browser.mjs')
  const { visit } = await import('./sound-visit.mjs')
  const index = readJson(path.join(pub, 'index.json'))
  const { spoken } = await load('/src/audio/cues.ts')
  const { cueFor } = await load('/src/audio/change.ts')
  const { lateOf } = await load('/src/audio/late.ts')
  // The s an event's sound starts after the event: 0 but for a cue that is laid late (LATE of src/audio/late.ts).
  const packed = new Set([...index.sfx, ...index.loops].map((x) => x.id))
  const lateAt = (e) => lateOf(cueFor(e.name, e.page, (id) => packed.has(id)))
  const film = readJson(at('content', 'narration.json')).film
  const none = { film: {}, drafts: {} }
  const lengthOf = (id) => index.lines.find((l) => l.id === id)?.seconds ?? 0
  const calls = []
  const v = await visit(load, c, 'keen', c.seed, calls)
  const shifted = calls.map((x) => ({ ...x, at: x.at + PRE }))
  const seconds = v.seconds + PRE + 1
  const keen = { v, shifted, seconds, what: 'keen' }
  const waiting = new Map()
  for (const m of MOMENTS.filter((x) => x.waits)) {
    const list = []
    const w = await visit(load, c, 'keen', c.seed, list, false, restFor(m, lengthOf(m.line)))
    waiting.set(m.name, { v: w, shifted: list.map((x) => ({ ...x, at: x.at + PRE })), seconds: w.seconds + PRE + 1, what: 'keen, waiting' })
  }
  const runOf = (m) => waiting.get(m.name) ?? keen
  const turn = (run, page) => run.v.turns.find((t) => t.page === page)?.at ?? 0
  const pageEnd = (run, page) => { const i = run.v.turns.findIndex((t) => t.page === page); return run.v.turns[i + 1]?.at ?? run.v.seconds }
  const dir = at('out', 'work', 'audio', 'levels')
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  for (const [entry, name] of [['index.ts', 'engine.js'], ['dsp.ts', 'dsp.js']]) await build({ root: at(), configFile: false, logLevel: 'silent', publicDir: false, build: { outDir: dir, emptyOutDir: false, target: 'es2022', minify: false, lib: { entry: at('src', 'audio', entry), formats: ['es'], fileName: () => name } } })
  fs.writeFileSync(path.join(dir, 'index.html'), html)
  const site = await serve(dir, { mounts: { '/audio/': pub } })
  const { browser, version } = await launch()
  try {
    const page = await browser.newPage()
    const errors = []
    page.on('pageerror', (e) => errors.push(String(e.message)))
    page.on('console', (m) => { if (m.type() === 'error' && !String(m.location().url).endsWith('/favicon.ico')) errors.push(m.text()) })
    await page.goto(`${site.url}/index.html`)
    await page.waitForFunction('window.ready === true')
    const peaks = []
    const kept = []
    // script: the lines the engine may say; null is the site's own script. spansOf: the spans to read, from the render's own log.
    const render = async (what, list, script, spansOf, windowSeconds, length = seconds, keepAs = '') => {
      const r = await page.evaluate(([i, l, s, sc]) => window.render(i, l, s, sc), [index, list, length, script])
      r.spans = await page.evaluate(([sp, w]) => window.measure(sp, w), [spansOf(r), windowSeconds])
      peaks.push({ what, lufs: r.whole.lufs, truePeakDb: r.whole.truePeakDb })
      if (keep && keepAs) kept.push(await keepRender(page, keepAs, what, heardSpans(r.log, spoken)))
      await page.reload()
      await page.waitForFunction('window.ready === true')
      return r
    }
    const sec = (x) => Number((x - PRE).toFixed(2))
    const margin = (a, b) => (a !== null && a !== undefined && b !== null && b !== undefined ? Number((a - b).toFixed(2)) : null)
    // One render for each moment: the same visit, and a script of its one line and the parts before it.
    const lined = []
    for (const m of MOMENTS) lined.push(await render(`${runOf(m).what}, ${m.name}`, runOf(m).shifted, scriptFor(film, m.line), (r) => heardSpans(r.log, spoken).filter((x) => x.line === m.line).slice(0, 1).map((x) => ({ moment: m.name, line: m.line, at: x.at, trigger: x.trigger, from: x.start, to: x.end })), 0, runOf(m).seconds))
    // Then the bed with no line: under each line as it was heard, under every occurrence of each trigger, and each page whole.
    // A moment that waits has the bed of its own visit.
    const bareOf = async (run, list) => {
      const under = list.flatMap((m) => lined[MOMENTS.indexOf(m)].spans.map((s) => ({ moment: s.moment, under: true, from: s.from, to: s.to })))
      const tries = list.flatMap((m) => run.shifted.filter((x) => x.event && x.event.name === m.event && x.event.page === m.page).map((x) => ({ moment: m.name, tried: true, at: x.at, from: x.at, to: x.at + lengthOf(m.line) })))
      const pages = [...new Set(list.map((m) => m.page))].map((p) => ({ page: p, from: turn(run, p) + PRE, to: pageEnd(run, p) + PRE }))
      return render(`${run.what}, no line`, run.shifted, none, () => [...under, ...tries, ...pages], 3, run.seconds)
    }
    const bare = await bareOf(keen, MOMENTS.filter((m) => !m.waits))
    const bares = new Map()
    for (const m of MOMENTS.filter((x) => x.waits)) bares.set(m.name, await bareOf(runOf(m), [m]))
    const rows = MOMENTS.map((m, i) => {
      const s = lined[i].spans[0] ?? null
      const bed = bares.get(m.name) ?? bare
      const same = bed.spans.find((p) => p.under && p.moment === m.name) ?? null
      const mine = bed.spans.filter((p) => p.tried && p.moment === m.name)
      const loudest = mine.filter((p) => p.bed !== null).reduce((a, b) => (a === null || b.bed > a.bed ? b : a), null)
      const busiest = bed.spans.find((p) => p.page === m.page)?.bedLoudestWindow ?? null
      // An event is under the line when its sound starts under it: an event whose sound is laid late and starts after the line's end is named apart.
      const events = {}
      const after = {}
      if (s) for (const x of runOf(m).shifted) if (x.event && x.event.name !== 'step' && !x.event.name.startsWith('strike:')) {
        const starts = x.at + lateAt(x.event)
        if (starts >= s.from && starts < s.to) events[x.event.name] = (events[x.event.name] ?? 0) + 1
        else if (x.at >= s.from && x.at < s.to) after[x.event.name] = Number((starts - s.to).toFixed(3))
      }
      return {
        moment: m.name, page: m.page, line: m.line, visit: m.waits ? 'keen, waiting on the page until the line is said' : 'keen', trigger: `event ${m.event}${s && s.trigger !== `event ${m.event}` ? `, then ${s.trigger}` : ''}`, occurrences: mine.length,
        visitSeconds: s ? sec(s.at) : null, loudestOccurrenceSeconds: loudest ? sec(loudest.at) : null, atTheLoudest: s && loudest ? Math.abs(s.at - loudest.at) < 0.01 : null,
        fileSeconds: lengthOf(m.line), lineSeconds: s ? Number((s.to - s.from).toFixed(3)) : null,
        spokenAt: s ? sec(s.from) : null,
        voiceLufs: s?.voice ?? null, bedLufs: s?.bed ?? null, marginDb: margin(s?.voice, s?.bed),
        bedWithoutLineLufs: same?.bed ?? null, duckDb: margin(same?.bed, s?.bed),
        bedLoudestMomentLufs: s?.bedLoudestMoment?.lufs ?? null, marginAtLoudestMomentDb: margin(s?.voice, s?.bedLoudestMoment?.lufs),
        outputLufs: s?.output ?? null, outputTruePeakDb: s?.outputTruePeakDb ?? null, voiceTruePeakDb: s?.voiceTruePeakDb ?? null, voiceSamplePeakDb: s?.voiceSamplePeakDb ?? null,
        eventsUnderTheLine: events, soundsLaidAfterTheLine: after,
        pageBusiest3s: busiest ? { visitSeconds: sec(busiest.at), lufs: busiest.lufs, underTheLine: s ? busiest.at < s.to && busiest.at + 3 > s.from : false } : null
      }
    })
    // Last render: the visit as the visitor hears it, the narrator saying what its rules let it say. Each line is read where the browser's own log says it was heard.
    const asHeard = await render('keen, as heard', shifted, null, (r) => heardSpans(r.log, spoken).map((x) => ({ line: x.line, at: x.at, from: x.start, to: x.end })), 0, seconds, 'live-keen-as-heard')
    const heard = asHeard.spans.map((s) => ({
      line: s.line, page: v.turns.filter((t) => t.at <= s.from - PRE + 1e-9).pop()?.page ?? '', visitSeconds: sec(s.from), lineSeconds: Number((s.to - s.from).toFixed(3)), fileSeconds: lengthOf(s.line),
      ...shortBy(s.to - s.from, lengthOf(s.line), index.lines.find((l) => l.id === s.line)?.starts?.[0] ?? 0, asHeard.log.some((e) => e.what === 'cut' && e.line === s.line)),
      voiceLufs: s.voice, bedLufs: s.bed, marginDb: margin(s.voice, s.bed),
      bedLoudestMomentLufs: s.bedLoudestMoment?.lufs ?? null, marginAtLoudestMomentDb: margin(s.voice, s.bedLoudestMoment?.lufs),
      outputTruePeakDb: s.outputTruePeakDb, voiceTruePeakDb: s.voiceTruePeakDb, voiceSamplePeakDb: s.voiceSamplePeakDb
    }))
    // The keen bot's own reading of a line that the waiting visit read whole stays, as a row of the visit as heard.
    for (const r of rows) if (MOMENTS.find((m) => m.name === r.moment)?.waits) r.asTheKeenBotHearsIt = heard.find((h) => h.line === r.line) ?? null
    // The skipper's visit, without a line and as heard, for the peak alone.
    const skipCalls = []
    const sk = await visit(load, c, 'skipper', c.seed, skipCalls)
    const skipped = skipCalls.map((x) => ({ ...x, at: x.at + PRE }))
    await render('skipper, no line', skipped, none, () => [], 0, sk.seconds + PRE + 1)
    const skipHeard = await render('skipper, as heard', skipped, null, () => [], 0, sk.seconds + PRE + 1, 'live-skipper-as-heard')
    const want = c.audio.duckDb
    const ceiling = c.audio.truePeakDb
    const worst = peaks.reduce((a, b) => (b.truePeakDb > a.truePeakDb ? b : a))
    const peakHolds = worst.truePeakDb <= ceiling
    const { LIVE } = await load('/src/audio/levels.ts')
    const thin = [...rows.map((r) => ({ name: r.moment, line: r.line, db: r.marginAtLoudestMomentDb })), ...heard.map((r) => ({ name: 'as heard', line: r.line, db: r.marginAtLoudestMomentDb }))].filter((r) => r.db !== null).sort((x, y) => x.db - y.db)
    const record = {
      about: 'The keen visit, rendered offline through the engine of the site in a browser. Voice and bed are read before the master gain, in loudness units, over the span in which the line was heard. A row whose visit waits is read from a second keen visit that rests on the page until the line is said; what the keen bot hears of that line is the row under asTheKeenBotHearsIt.',
      browser: version, bot: 'keen', seed: c.seed, visitSeconds: v.seconds, waitingVisits: [...waiting].map(([moment, run]) => ({ moment, seconds: run.v.seconds, finished: run.v.finished })), events: shifted.filter((x) => x.event).length, backend: asHeard.backend, errors,
      wantedMarginDb: want, rows, holds: rows.every((r) => r.spokenAt !== null && r.marginDb !== null && r.marginDb >= want),
      headroomDb: LIVE.headroomDb, peakBoundDb: ceiling, peaks, largestTruePeakDb: worst.truePeakDb, largestIn: worst.what, peakHolds, skipperLinesHeard: heardSpans(skipHeard.log, spoken).map((e) => e.line),
      heard, heardHolds: heard.every((r) => r.marginDb !== null && r.marginDb >= want), linesSpokenInTheBrowser: asHeard.log.filter((e) => e.what === 'spoken').length, linesSpokenOnTheStageClock: v.log.filter((e) => e.what === 'spoken').length, linesHeardOnTheStageClock: heardSpans(v.log, spoken).map((e) => ({ line: e.line, start: Number(e.start.toFixed(2)), seconds: Number((e.end - e.start).toFixed(3)) })),
      wholeVisit: { withoutLines: bare.whole, asHeard: asHeard.whole, skipperAsHeard: skipHeard.whole },
      momentaryMargins: thin, keptForTheEar: kept,
      narratorLog: asHeard.log
    }
    writeJson(at('out', 'work', 'audio', 'levels.json'), record)
    console.log(`levels: the keen visit, ${record.events} events over ${v.seconds} s, rendered offline through the site's engine in ${version}, backend ${record.backend}${record.waitingVisits.map((w) => `; ${w.moment} from a keen visit that waits for its line, ${w.seconds} s`).join('')}. Voice against bed over each line, wanted ${want} dB or more`)
    for (const r of rows) console.log(`levels: ${r.moment}${r.visit === 'keen' ? '' : ` (${r.visit})`}: ${r.line} by ${r.trigger}, ${r.spokenAt === null ? `NOT SPOKEN (${r.occurrences} of its trigger in the visit)` : `set off at ${r.visitSeconds} s (${r.occurrences === 1 ? 'its one occurrence' : r.atTheLoudest ? `the loudest of ${r.occurrences}` : `one of ${r.occurrences}; the bed is loudest at ${r.loudestOccurrenceSeconds} s`}), heard from ${r.spokenAt} s for ${r.lineSeconds} s of its ${r.fileSeconds} s`}. Voice ${r.voiceLufs} LUFS, bed ${r.bedLufs} LUFS, margin ${r.marginDb} dB. Bed with no line there ${r.bedWithoutLineLufs} LUFS, so the duck took ${r.duckDb} dB. Loudest 0.4 s of the bed ${r.bedLoudestMomentLufs} LUFS, margin there ${r.marginAtLoudestMomentDb} dB. Output ${r.outputLufs} LUFS, true peak ${r.outputTruePeakDb} dB; the voice alone peaks at ${r.voiceTruePeakDb} dB, its largest sample at ${r.voiceSamplePeakDb} dB. The page's busiest 3 s: ${r.pageBusiest3s ? `at ${r.pageBusiest3s.visitSeconds} s, ${r.pageBusiest3s.lufs} LUFS, ${r.pageBusiest3s.underTheLine ? 'under the line' : 'not under the line'}` : 'unknown'}. Events under the line: ${Object.entries(r.eventsUnderTheLine).map(([n, k]) => `${n}${k > 1 ? ` x${k}` : ''}`).join(', ') || 'none'}${Object.entries(r.soundsLaidAfterTheLine).map(([n, k]) => `. The event ${n} comes under the line and its sound is laid late: it starts ${k} s after the line's end`).join('')}`)
    for (const r of heard) console.log(`levels: as heard, ${r.page}: ${r.line} at ${r.visitSeconds} s for ${r.lineSeconds} s${r.cut ? ` of its ${r.fileSeconds} s, cut` : r.skipsFrontMs ? ` of its ${r.fileSeconds} s, skips ${r.skipsFrontMs} ms of silence at the front` : ''}. Voice ${r.voiceLufs} LUFS, bed ${r.bedLufs} LUFS, margin ${r.marginDb} dB, at the bed's loudest 0.4 s ${r.marginAtLoudestMomentDb} dB. Output true peak ${r.outputTruePeakDb} dB, the voice alone ${r.voiceTruePeakDb} dB, its largest sample ${r.voiceSamplePeakDb} dB`)
    console.log(`levels: the whole visit at the output, after a headroom of ${LIVE.headroomDb} dB: keen ${bare.whole.lufs} LUFS with no line and ${asHeard.whole.lufs} LUFS as heard (${record.linesSpokenInTheBrowser} lines booked in the browser, ${record.linesSpokenOnTheStageClock} on the stage's clock), skipper ${skipHeard.whole.lufs} LUFS as heard with ${record.skipperLinesHeard.length} lines. ${errors.length ? `Page errors: ${errors.join('; ')}` : 'No page error'}`)
    console.log(`levels: information, not judged: the voice against the bed's loudest 0.4 s under each line, smallest first: ${thin.map((r) => `${r.db} dB (${r.name}, ${r.line})`).join('; ')}. ${thin.filter((r) => r.db < want).length} of ${thin.length} are under ${want} dB`)
    for (const k of kept) console.log(`levels: kept for the ear, ${k.what}: ${k.file}, ${k.seconds} s, ${k.bytes} bytes, stereo mp3 at ${KEEP_KBPS} kbit; the lines start at ${k.lines.map((l) => `${l.start} s ${l.line}`).join(', ')}`)
    console.log(`levels: true peak of the output in each render: ${peaks.map((p) => `${p.what} ${p.truePeakDb} dB`).join('; ')}`)
    console.log(`levels: peak ${peakHolds ? 'pass' : 'FAIL'}. The largest true peak of the live output is ${worst.truePeakDb} dB (${worst.what}); the bound is audio.truePeakDb, ${ceiling} dB. Written to out/work/audio/levels.json`)
    if (!peakHolds || !record.holds) process.exitCode = 1
    return record
  } finally {
    await browser.close()
    await site.close()
  }
}
