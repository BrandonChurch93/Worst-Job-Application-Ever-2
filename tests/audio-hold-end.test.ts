// @vitest-environment node
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { spoken } from '../src/audio/cues'
import * as dsp from '../src/audio/dsp'
import * as levels from '../src/audio/levels'
import { HOLD, db } from '../src/audio/levels'
import { decodeFile, lineVoice, pack, places } from '../tools/sound.mjs'
import { heldLines } from '../tools/mix.mjs'

// Where the hold-down of the effects under a line lets go (holdEnd of the line's row in the index), measured on the line's file by whose voice it is.

const read = (...p: string[]) => JSON.parse(readFileSync(path.join(process.cwd(), ...p), 'utf8'))
const cfg: any = read('config', 'showcase.json')
const shipped: any = read('public', 'audio', 'index.json')
const SR: number = cfg.audio.sampleRate
const hasFfmpeg = spawnSync('ffmpeg', ['-version']).status === 0
const sha = (b: Uint8Array) => createHash('sha256').update(b).digest('hex')

function noise(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 2147483648 - 1
  }
}
// A sound of parts, each a length and the level it goes to in a straight line of decibels from the level before it.
function shaped(parts: [number, number][], first: number, seed = 5): Float32Array {
  const n = Math.round(parts.reduce((s, p) => s + p[0], 0) * SR)
  const x = new Float32Array(n)
  const r = noise(seed)
  let at = 0
  let from = first
  for (const [seconds, to] of parts) {
    const len = Math.round(seconds * SR)
    for (let i = 0; i < len && at + i < n; i++) x[at + i] = db(from + ((to - from) * i) / len) * r()
    at += len
    from = to
  }
  return x
}
const SILENT = -200
// A spoken line as the chain keeps it: it ends with a short fade and nothing after it.
const spokenLine = () => shaped([[2.9, -12], [0.1, -62]], -12)
// A shout: a body, a tail that dies away under it, and nothing for a while.
const shout = () => shaped([[2, -10], [0.02, -25], [0.6, -55], [0.38, SILENT]], -10)

describe('the measure', () => {
  it('holds the numbers of the two rules', () => {
    expect(HOLD).toEqual({ underPeakDb: 40, stretchSeconds: 0.05, hopSeconds: 0.01, loudestShare: 0.1, underLoudDb: 12 })
  })

  it('lets go of a narrator line within 0.03 s of the end of its file', () => {
    const x = spokenLine()
    const mark = dsp.holdEnd(x, SR, 'narrator')
    expect(mark).toBeLessThanOrEqual(x.length / SR)
    expect(x.length / SR - mark).toBeLessThan(0.03)
  })

  it('lets go of the applicant line where its body ends, and of the same file as a narrator line where its tail falls 40 dB under its peak', () => {
    const x = shout()
    const body = dsp.holdEnd(x, SR, 'applicant')
    expect(body).toBeGreaterThan(1.97)
    expect(body).toBeLessThan(2.08)
    const tail = dsp.holdEnd(x, SR, 'narrator')
    expect(tail).toBeGreaterThan(2.2)
    expect(tail).toBeLessThan(2.62)
    expect(tail - body).toBeGreaterThan(0.15)
  })

  it('gives the whole length of a file with no sound in it, and of one shorter than a stretch', () => {
    expect(dsp.holdEnd(new Float32Array(SR), SR, 'narrator')).toBe(1)
    expect(dsp.holdEnd(new Float32Array(SR), SR, 'applicant')).toBe(1)
    expect(dsp.holdEnd(new Float32Array(100).fill(0.5), SR, 'applicant')).toBe(100 / SR)
  })
})

// The files the site of this tree plays, where they are on disk and are the files the index names.
const present = (id: string): { file: string; row: any } | null => {
  const row = shipped.lines.find((l: any) => l.id === id)
  const file = row ? path.join(process.cwd(), 'public', 'audio', row.file) : ''
  return row && hasFfmpeg && existsSync(file) && sha(readFileSync(file)) === row.sha256 ? { file, row } : null
}
const SHOUT_ID = 'line.boss.finish.0'
const MENDED = 'bbc4a3cadbadb66d110e0239981973b3267f4651c42a526adb1c0b6558a90720'

type Shipped = { id: string; row: any; record: any; seconds: number; mark: number; keptTake: boolean }
const SAME_TAKE = 0.1
// Every narrator line of an index whose file is on disk and is the file its row names, measured. A line is its kept take when its file is as long as the record of that take says.
// The row's own seconds are not asked: a row can name another length than its file.
function narratorLines(root: string, index: any, decode: (file: string) => dsp.Sound): Shipped[] {
  const out: Shipped[] = []
  for (const row of index.lines) {
    const file = path.join(root, 'public', 'audio', row.file)
    if (row.id === SHOUT_ID || !existsSync(file) || sha(readFileSync(file)) !== row.sha256) continue
    const at = path.join(root, 'audio', 'kept', `${row.id}.json`)
    const record = existsSync(at) ? JSON.parse(readFileSync(at, 'utf8')) : null
    const x = dsp.toMono(decode(file))
    const seconds = x.length / SR
    out.push({ id: row.id, row, record, seconds, mark: dsp.holdEnd(x, SR, 'narrator'), keptTake: record !== null && Math.abs(seconds - record.seconds) <= SAME_TAKE })
  }
  return out
}
function endsWithItsKeptTake(l: Shipped): void {
  expect(Math.abs(l.record.seconds - l.mark), l.id).toBeLessThan(0.03)
}
// The row is held to the measure within 0.03 s, not closer: a shipped mp3 decodes about 0.023 s later than the wav its row was measured on.
function endsWithItsOwnFile(l: Shipped): void {
  expect(l.mark, l.id).toBeLessThanOrEqual(l.seconds)
  expect(l.seconds - l.mark, l.id).toBeLessThanOrEqual(0.25)
  if (l.row.holdEnd !== undefined) expect(Math.abs(l.row.holdEnd - l.mark), l.id).toBeLessThanOrEqual(0.03)
}

describe('the measure on the files of public/audio', () => {
  const got = present(SHOUT_ID)
  it.skipIf(!got || got.row.sha256 !== MENDED || got.row.peak === undefined)('lets go of the mended shout between 1.2 and 1.6 s after the fire, which comes at the peak its row names', () => {
    const x = dsp.toMono(decodeFile(got!.file, SR))
    const mark = dsp.holdEnd(x, SR, 'applicant')
    console.log(`hold-end: ${SHOUT_ID}, ${(x.length / SR).toFixed(3)} s: applicant ${mark.toFixed(3)} s, ${(mark - got!.row.peak).toFixed(3)} s after the fire; as a narrator line ${dsp.holdEnd(x, SR, 'narrator').toFixed(3)} s`)
    expect(mark - got!.row.peak).toBeGreaterThan(1.2)
    expect(mark - got!.row.peak).toBeLessThan(1.6)
  })

  const whole = hasFfmpeg ? narratorLines(process.cwd(), shipped, (file) => decodeFile(file, SR)) : []
  const kept = whole.filter((l) => l.keptTake)
  const own = whole.filter((l) => !l.keptTake)
  it.skipIf(!kept.length)('lets go of each narrator line that is its kept take within 0.03 s of the end of that take', () => {
    for (const l of kept) {
      console.log(`hold-end: ${l.id}, kept take ${l.record.seconds} s: narrator ${l.mark.toFixed(3)} s`)
      endsWithItsKeptTake(l)
    }
  })

  it.skipIf(!own.length)('lets go of each narrator line that is not its kept take within 0.25 s of the end of its own file, and where its row says', () => {
    for (const l of own) {
      console.log(`hold-end: ${l.id}, its own file ${l.seconds.toFixed(3)} s${l.record ? `, not its kept take of ${l.record.seconds} s` : ', no kept take'}: narrator ${l.mark.toFixed(3)} s${l.row.holdEnd === undefined ? '' : `, row ${l.row.holdEnd} s`}`)
      endsWithItsOwnFile(l)
    }
  })
})

describe('which of the two rules a shipped narrator line is held to', () => {
  let root = ''
  const wav = (x: Float32Array) => dsp.encodeWav({ sampleRate: SR, channels: [x] }, 24)
  const lay = (id: string, x: Float32Array, recordSeconds: number | null, row: object = {}) => {
    const bytes = wav(x)
    writeFileSync(path.join(root, 'public', 'audio', `${id}.wav`), bytes)
    if (recordSeconds !== null) writeFileSync(path.join(root, 'audio', 'kept', `${id}.json`), JSON.stringify({ id, seconds: recordSeconds }))
    return { id, file: `${id}.wav`, seconds: Number((x.length / SR).toFixed(3)), sha256: sha(bytes), ...row }
  }
  const sorted = (rows: object[]) => narratorLines(root, { lines: rows }, (file) => dsp.decodeWav(new Uint8Array(readFileSync(file))))
  beforeEach(() => {
    root = mkdtempSync(path.join(tmpdir(), 'hold-which-'))
    mkdirSync(path.join(root, 'public', 'audio'), { recursive: true })
    mkdirSync(path.join(root, 'audio', 'kept'), { recursive: true })
  })
  afterEach(() => rmSync(root, { recursive: true, force: true }))

  it('takes a line whose file is as long as its kept take by the first rule and one whose file is not by the second, whatever the row says of its length', () => {
    const cut = shaped([[1.3, -12], [0.1, -62]], -12)
    const tailed = shaped([[1.2, -12], [0.02, -30], [0.1, -62], [0.08, SILENT]], -12)
    const lines = sorted([
      { ...lay('line.a.0', spokenLine(), 3), seconds: 1.4 },
      lay('line.b.0', cut, 3),
      lay('line.c.0', tailed, 3, { holdEnd: Number(dsp.holdEnd(tailed, SR, 'narrator').toFixed(3)) }),
      lay('line.d.0', cut, null),
      lay(SHOUT_ID, shout(), 3),
      { ...lay('line.e.0', cut, 3), sha256: 'another file' }
    ])
    expect(lines.map((l) => [l.id, l.keptTake])).toEqual([['line.a.0', true], ['line.b.0', false], ['line.c.0', false], ['line.d.0', false]])
    endsWithItsKeptTake(lines[0]!)
    for (const l of lines.slice(1)) {
      expect(() => endsWithItsKeptTake(l), l.id).toThrow()
      endsWithItsOwnFile(l)
    }
    expect(lines[2]!.seconds - lines[2]!.mark).toBeGreaterThan(0.05)
  })

  it('fails a line that is not its kept take when it goes on in silence for more than 0.25 s, and when its row names another holdEnd than the measure', () => {
    const silent = shaped([[1.3, -12], [0.1, -62], [0.4, SILENT]], -12)
    const tailed = shaped([[1.2, -12], [0.02, -30], [0.1, -62], [0.08, SILENT]], -12)
    const mark = Number(dsp.holdEnd(tailed, SR, 'narrator').toFixed(3))
    const [long, off, near] = sorted([lay('line.a.0', silent, 3), lay('line.b.0', tailed, 3, { holdEnd: mark - 0.05 }), lay('line.c.0', tailed, 3, { holdEnd: mark + 0.02 })])
    expect(long!.keptTake || off!.keptTake || near!.keptTake).toBe(false)
    expect(long!.seconds - long!.mark).toBeGreaterThan(0.25)
    expect(() => endsWithItsOwnFile(long!)).toThrow()
    expect(() => endsWithItsOwnFile(off!)).toThrow()
    endsWithItsOwnFile(near!)
  })
})

describe('whose voice a line is', () => {
  it('is read from the line\'s own entry in the script: the applicant where the entry says so, the narrator everywhere else', () => {
    const film = { 'a.b': [{ at: 0, text: 'x' }, { at: 0.5, text: 'y', voice: 'applicant' }] }
    const drafts = { 'c.d': [{ at: 0, text: 'z', voice: 'applicant' }], 'a.b': [{ at: 0, text: 'x', voice: 'applicant' }] }
    expect(lineVoice({ beat: 'a.b', index: 0 }, film, drafts)).toBe('narrator')
    expect(lineVoice({ beat: 'a.b', index: 1 }, film, drafts)).toBe('applicant')
    expect(lineVoice({ beat: 'c.d', index: 0 }, film, drafts)).toBe('applicant')
    expect(lineVoice({ beat: 'e.f', index: 0 }, film, drafts)).toBe('narrator')
    expect(lineVoice({ beat: 'a.b', index: 1 }, { 'a.b': [{}, { voice: 'someone' }] }, {})).toBe('narrator')
  })

  it('is the applicant\'s for the shout alone in the script as it stands, and the narrator\'s for every other line', () => {
    const keys = Object.keys(spoken)
    const by = keys.filter((key) => lineVoice({ beat: key.slice(0, key.lastIndexOf('.')), index: Number(key.slice(key.lastIndexOf('.') + 1)) }) === 'applicant')
    expect(keys.length).toBeGreaterThan(1)
    expect(by.map((key) => `line.${key}`)).toEqual([SHOUT_ID])
  })
})

describe.skipIf(!hasFfmpeg)('the row of a line in the index', () => {
  const M: any = { dsp, levels }
  let root = ''
  let P: any
  const keep = (key: string, x: Float32Array) => {
    const bytes = dsp.encodeWav({ sampleRate: SR, channels: [x] }, 24)
    writeFileSync(path.join(P.kept, `line.${key}.wav`), bytes)
    writeFileSync(path.join(P.kept, `line.${key}.json`), JSON.stringify({ id: `line.${key}`, kind: 'line', cue: null, loop: false, beat: key.slice(0, key.lastIndexOf('.')), index: 0, words: 'a b', text: 'a b', file: `line.${key}.wav`, seconds: x.length / SR, sha256: sha(bytes), take: { number: 1, round: 'a test', file: 'take-1.mp3' }, settings: {} }))
  }
  beforeEach(() => {
    root = mkdtempSync(path.join(tmpdir(), 'hold-'))
    P = places(root)
    mkdirSync(P.kept, { recursive: true })
  })
  afterEach(() => rmSync(root, { recursive: true, force: true }))

  it('gets its holdEnd when the pack is made, measured on the kept file, and none where the sound runs to the file\'s end', () => {
    const tailed = shout()
    keep('marketing.stroll.0', tailed)
    keep('step1.firstName.0', shaped([[2, -12]], -12))
    pack(P, cfg, M, true)
    const written = read(path.relative(process.cwd(), path.join(P.pub, 'index.json')))
    const by = Object.fromEntries(written.lines.map((l: any) => [l.id, l]))
    expect(by['line.marketing.stroll.0'].holdEnd).toBe(Number(dsp.holdEnd(tailed, SR, 'narrator').toFixed(3)))
    expect(by['line.marketing.stroll.0'].holdEnd).toBeLessThan(by['line.marketing.stroll.0'].seconds - 0.38)
    expect('holdEnd' in by['line.step1.firstName.0']).toBe(false)
  })

  it('is read by the film mix only when its seconds are those of the sound laid for the line', () => {
    mkdirSync(P.pub, { recursive: true })
    const rows = [{ id: 'line.a.0', seconds: 3, holdEnd: 2.2 }, { id: 'line.b.0', seconds: 3 }, { id: 'line.c.0', seconds: 1.5, holdEnd: 1.2 }]
    writeFileSync(path.join(P.pub, 'index.json'), JSON.stringify({ lines: rows }))
    const three = { sampleRate: SR, channels: [new Float32Array(3 * SR)] }
    const sounds = new Map([['line.a.0', three], ['line.b.0', three], ['line.c.0', three]])
    const lines = ['a', 'b', 'c', 'd'].map((k, i) => ({ id: `line.${k}.0`, beat: k, index: 0, frame: i * 300 }))
    expect(heldLines(P, lines, sounds)).toEqual([{ ...lines[0], holdEnd: 2.2 }, lines[1], lines[2], lines[3]])
    rmSync(path.join(P.pub, 'index.json'))
    expect(heldLines(P, lines, sounds)).toEqual(lines)
  })
})
