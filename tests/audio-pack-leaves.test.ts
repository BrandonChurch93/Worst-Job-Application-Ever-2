import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { changeCuesOf, cueFor } from '../src/audio/change'
import * as cues from '../src/audio/cues'
import * as dsp from '../src/audio/dsp'
import * as levels from '../src/audio/levels'
import { pack, places } from '../tools/sound.mjs'

// A cue that leaves the pack (note 012 update 13, point 2; the Builder's ruling of 03:15Z, 2 December): its kept sound is not shipped to the site,
// and its record, its file and its row of audio.sfx stay. No other event name may fall on it (the Builder's ruling of 04:17Z, 2 December). No sound is made or heard here.

const cfg: any = JSON.parse(readFileSync(path.join(process.cwd(), 'config', 'showcase.json'), 'utf8'))
const SR: number = cfg.audio.sampleRate
const hasFfmpeg = spawnSync('ffmpeg', ['-version']).status === 0
const sha = (b: Uint8Array): string => createHash('sha256').update(b).digest('hex')

describe('the list of cues that leave the pack', () => {
  it('names bolt-fire alone, a cue audio.sfx still holds and no page plays while the turret\'s shot is kept', () => {
    expect(cues.leavesPack).toEqual(['bolt-fire'])
    expect(cfg.audio.sfx.map((s: { id: string }) => s.id)).toContain('bolt-fire')
    expect(cues.eventCues['bolt-fire']).toBe('bolt-fire')
  })

  it('is played by no event name but its own: bullet-fire, the boss\'s guns, has no sound in the film or on the site', () => {
    const named = { ...cues.eventCues, ...cues.newEventCues, ...cues.cuesToCome }
    expect(Object.keys(named).filter((name) => cues.leavesPack.includes(named[name]))).toEqual(['bolt-fire'])
    expect(cues.extraCues.filter((x) => cues.leavesPack.includes(x.id))).toEqual([])
    expect(cues.newSilent).toContain('bullet-fire')
    expect(cues.cueOfEvent('bullet-fire')).toBeUndefined()
    expect(changeCuesOf('bullet-fire')).toEqual([])
    for (const page of ['step4', 'boss', undefined]) expect(cueFor('bullet-fire', page, () => true), String(page)).toBeUndefined()
  })

  it('leaves the records of its three kept sounds in audio/kept', () => {
    for (const v of [1, 2, 3]) {
      const record = JSON.parse(readFileSync(path.join(process.cwd(), 'audio', 'kept', `bolt-fire.${v}.json`), 'utf8'))
      expect(record).toMatchObject({ id: `bolt-fire.${v}`, kind: 'cue', cue: 'bolt-fire' })
    }
  })
})

describe.skipIf(!hasFfmpeg)('the pack', () => {
  const M: any = { dsp, levels, cues }
  let root = ''
  let P: any
  const keep = (cue: string, variant: number | null) => {
    const id = variant === null ? cue : `${cue}.${variant}`
    const x = Float32Array.from({ length: Math.round(0.2 * SR) }, (_, i) => 0.2 * Math.sin(i / 5) * Math.exp(-i / 2000))
    const bytes = dsp.encodeWav({ sampleRate: SR, channels: [x] }, 24)
    writeFileSync(path.join(P.kept, `${id}.wav`), bytes)
    writeFileSync(path.join(P.kept, `${id}.json`), JSON.stringify({ id, kind: 'cue', cue, variant, loop: false, file: `${id}.wav`, seconds: 0.2, sha256: sha(bytes), take: { number: 1, round: 'a test', file: 'take-1.mp3' }, settings: {} }))
  }
  const packed = (): string[] => JSON.parse(readFileSync(path.join(P.pub, 'index.json'), 'utf8')).sfx.map((s: { id: string }) => s.id)
  beforeEach(() => {
    root = mkdtempSync(path.join(tmpdir(), 'leaves-'))
    P = places(root)
    mkdirSync(P.kept, { recursive: true })
    keep('bolt-fire', 1)
    keep('bolt-fire', 2)
    keep('button-press', null)
  })
  afterEach(() => rmSync(root, { recursive: true, force: true }))

  it('holds no sound of a cue that leaves it, holds the rest, and deletes nothing of what is kept', () => {
    pack(P, cfg, M, true)
    expect(packed()).toEqual(['button-press'])
    for (const id of ['bolt-fire.1', 'bolt-fire.2']) {
      expect(existsSync(path.join(P.kept, `${id}.wav`)), id).toBe(true)
      expect(existsSync(path.join(P.kept, `${id}.json`)), id).toBe(true)
    }
  })

  it('holds it again once its name is out of the list', () => {
    const kept = cues.leavesPack.splice(0, cues.leavesPack.length)
    try {
      pack(P, cfg, M, true)
      expect(packed()).toEqual(['bolt-fire.1', 'bolt-fire.2', 'button-press'])
    } finally {
      cues.leavesPack.push(...kept)
    }
  })
})
