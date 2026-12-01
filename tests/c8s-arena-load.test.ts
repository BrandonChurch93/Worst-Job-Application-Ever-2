// The order in which the film's modules load. The arrow's path (src/boss/film/path) may reach the arena's slabs through its own
// imports; a call into the path made while the slabs' module loads would then meet the path half loaded and throw ("Cannot access
// ... before initialization"). So the slabs ask the path for nothing as they load: only at first use.
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it, vi } from 'vitest'

const read = (...p: string[]): string => readFileSync(path.join(process.cwd(), ...p), 'utf8')

describe('the arena loads after the arrow path without a throw', () => {
  it('the path first, then the slabs, then the lava: each loads and answers', async () => {
    vi.resetModules()
    const film = await import('../src/boss/film/path')
    const slabs = await import('../src/arena/lava/slabs')
    const lava = await import('../src/arena/lava')
    expect(typeof film.arrowAt).toBe('function')
    expect(typeof slabs.slabPose).toBe('function')
    expect(typeof lava.makeLava).toBe('function')
    // At first use the slabs take the arrow's place at the burst: a pose in the power-up is a pose, not a throw.
    const { POWER_BURST } = await import('../src/cursor/act/aura')
    for (let i = 0; i < 9; i++) expect(Number.isFinite(slabs.slabPose(i, POWER_BURST + 30).lift)).toBe(true)
  })
  it('the slabs first, then the path: the same', async () => {
    vi.resetModules()
    const slabs = await import('../src/arena/lava/slabs')
    const film = await import('../src/boss/film/path')
    expect(typeof film.arrowAt).toBe('function')
    expect(typeof slabs.slabPose).toBe('function')
  })
  it('no line at the top of an arena module of the lava calls into the arrow path as the module loads', () => {
    for (const file of ['slabs.ts', 'index.ts', 'fire.ts', 'bodies.ts', 'under.ts', 'bar.ts']) {
      const text = read('src', 'arena', 'lava', file)
      // A line that starts at the margin with a constant and calls arrowAt on that same line is a call at load.
      const atLoad = text.split('\n').filter((l) => /^(export )?(const|let) [A-Za-z_$][\w$]*(: [^=]+)? = (?!\(|function|async)[^\n]*\barrowAt\(/.test(l))
      expect(atLoad, file).toEqual([])
    }
  })
})
