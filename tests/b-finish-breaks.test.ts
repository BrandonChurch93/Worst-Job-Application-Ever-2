import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { changeCue, changeCuesOf } from '../src/audio/change'
import { cueOfEvent } from '../src/audio/cues'
import { FIRE } from '../src/boss/finish/acting'
import { BREAKS } from '../src/boss/look1/pose'
import { SHOUT } from '../src/boss/tune'

// The blast takes the boss apart in five breaks (Brandon, November 27: "absolutely destroying the boss piece by piece").
// Each break has a sound of its own, the fire roars for as long as the blast holds, and the boss gone has no sound of its own.
// No sound is made or heard here: every claim is a row of the list, a name in a file, or a length in a record.

const root = process.cwd()
const text = (...p: string[]): string => readFileSync(path.join(root, ...p), 'utf8')
const BLAST = SHOUT.gone - SHOUT.fire
const IDS = BREAKS.map((_, n) => `finish-break-${n + 1}`)

describe('the fire and the five breaks of the finish', () => {
  it('gives each of the five breaks a row and an event of its own, with no variants, so that no part is played another part\'s sound at another pitch', () => {
    expect(BREAKS.length).toBe(5)
    for (const id of IDS) {
      const r = changeCue(id)
      expect(r, id).toBeDefined()
      expect(r!.events, id).toEqual([id])
      expect(r!.variants, id).toBeUndefined()
      expect(r!.class, id).toBe('hit')
      expect(changeCuesOf(id, 'step4').map((c) => c.id), id).toEqual([id])
    }
    expect(changeCue('finish-break')).toBeUndefined()
    expect(changeCuesOf('finish-break', 'step4')).toEqual([])
  })

  it('sends each break from the page under its own name', () => {
    const page = text('src', 'pages', 'step4', 'index.ts')
    expect(page).toContain('io.emit(`finish-break-${n + 1}`')
    expect(page).not.toContain("io.emit('finish-break'")
  })

  it('holds the five breaks in the cut list in their order, after the fire and before the boss is gone', () => {
    const events: { name: string; frame: number }[] = JSON.parse(text('cut', 'CUTLIST.json')).events
    const at = (name: string): number[] => events.filter((e) => e.name === name).map((e) => e.frame)
    expect(at('finish-fire').length).toBe(1)
    expect(at('boss-gone').length).toBe(1)
    expect(at('finish-break')).toEqual([])
    const frames = IDS.map((id) => at(id))
    for (const [n, f] of frames.entries()) expect(f.length, IDS[n]).toBe(1)
    const flat = frames.map((f) => f[0]!)
    expect([...flat].sort((a, b) => a - b)).toEqual(flat)
    expect(new Set(flat).size).toBe(flat.length)
    expect(flat[0]!).toBeGreaterThan(at('finish-fire')[0]!)
    expect(flat[flat.length - 1]!).toBeLessThan(at('boss-gone')[0]!)
  })

  it('lets nothing sound on the boss gone, and keeps the old sound in the list with the edit that brings it back', () => {
    expect(changeCuesOf('boss-gone', 'step4')).toEqual([])
    expect(cueOfEvent('boss-gone')).toBeUndefined()
    const r = changeCue('boss-gone')!
    expect(r.events).toEqual([])
    expect(r.silenced!.events).toEqual(['boss-gone'])
    expect(r.silenced!.undo.length).toBeGreaterThan(8)
  })

  it('asks for a fire that roars for as long as the blast holds, and keeps one that ends with the beam on the screen', () => {
    // The beam on the screen ends BLAST after the fire and takes FIRE.close to die. A shout of another length moves BLAST: the fire is then laid again.
    expect(changeCue('finish-fire')!.seconds).toBeGreaterThanOrEqual(BLAST)
    const record = path.join(root, 'audio', 'kept', 'finish-fire.json')
    if (!existsSync(record)) return
    const kept = JSON.parse(readFileSync(record, 'utf8')) as { seconds: number }
    expect(kept.seconds).toBeGreaterThanOrEqual(BLAST)
    expect(Math.abs(kept.seconds - (BLAST + FIRE.close))).toBeLessThanOrEqual(0.15)
  })
})
