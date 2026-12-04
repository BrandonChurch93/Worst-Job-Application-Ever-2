import { describe, expect, it } from 'vitest'
import './setup'
import order from '../src/film-order.json'
import { placing } from '../src/film/place'
import { PLACED, SCENES_ON, filmFrames, innerOf, outerOf, sceneAt } from '../src/film/scenes'
import { config, filmSeconds } from '../src/config'

// Where a scene that is a page of its own lies in the film (order 678): the arithmetic of src/film/place.ts, and the switch as it is committed.
describe('the placing of scenes in the film', () => {
  it('leaves every frame its own number where nothing is placed', () => {
    const p = placing([])
    for (const f of [0, 1, 7645, 13923]) {
      expect(p.at(f)).toBeNull()
      expect(p.inner(f)).toBe(f)
      expect(p.outer(f)).toBe(f)
    }
    expect(p.count(13924)).toBe(13924)
  })

  it('shows a longer scene in place of a stretch and plays every other frame by its own number', () => {
    const p = placing([{ id: 'a', from: 100, until: 150, frames: 80 }])
    expect(p.at(99)).toBeNull()
    expect(p.inner(99)).toBe(99)
    expect(p.at(100)).toEqual({ id: 'a', n: 0 })
    expect(p.at(179)).toEqual({ id: 'a', n: 79 })
    expect(p.at(180)).toBeNull()
    expect(p.inner(180)).toBe(150)
    expect(p.outer(150)).toBe(180)
    expect(p.outer(99)).toBe(99)
    // A frame the film no longer shows falls on the scene's first.
    expect(p.outer(120)).toBe(100)
    expect(p.count(1000)).toBe(1030)
    for (let f = 0; f < 1030; f++) if (!p.at(f)) expect(p.outer(p.inner(f))).toBe(f)
  })

  it('places two, each by the frames of the film without either, in any order given', () => {
    const one = { id: 'a', from: 100, until: 150, frames: 30 }, two = { id: 'b', from: 400, until: 500, frames: 160 }
    const p = placing([two, one])
    expect(p.stretches.map((s) => [s.id, s.first])).toEqual([['a', 100], ['b', 380]])
    expect(p.at(380)).toEqual({ id: 'b', n: 0 })
    expect(p.inner(540)).toBe(500)
    expect(p.inner(200)).toBe(220)
    expect(p.count(1000)).toBe(1040)
    // Each alone lies where it lies with the other on, counted in the film without either.
    expect(placing([two]).stretches[0]!.from).toBe(p.stretches[1]!.from)
  })

  it('takes a stretch of no frames as a cut', () => {
    const p = placing([{ id: 'cut', from: 10, until: 15, frames: 0 }])
    expect(p.at(10)).toBeNull()
    expect(p.inner(9)).toBe(9)
    expect(p.inner(10)).toBe(15)
    expect(p.outer(12)).toBe(10)
    expect(p.count(100)).toBe(95)
  })

  it('stops on stretches that lie over each other and on one that is no stretch', () => {
    expect(() => placing([{ id: 'a', from: 0, until: 10, frames: 1 }, { id: 'b', from: 9, until: 12, frames: 1 }])).toThrow()
    expect(() => placing([{ id: 'a', from: 10, until: 9, frames: 1 }])).toThrow()
    expect(() => placing([{ id: 'a', from: 0, until: 9, frames: -1 }])).toThrow()
  })
})

describe('the scenes as the switch file is committed', () => {
  it('has every scene off', () => {
    const scenes = (order as unknown as { scenes: Record<string, { on: boolean }> }).scenes
    expect(Object.keys(scenes).length).toBeGreaterThan(0)
    for (const s of Object.values(scenes)) expect(s.on).toBe(false)
    expect(SCENES_ON).toBe(false)
    expect(PLACED.stretches).toEqual([])
  })

  it('leaves the film its frames, each by its own number', () => {
    const frames = Math.round(filmSeconds() * config.film.fps)
    expect(filmFrames()).toBe(frames)
    for (let f = 0; f < frames; f += 97) {
      expect(sceneAt(f)).toBeNull()
      expect(innerOf(f)).toBe(f)
      expect(outerOf(f)).toBe(f)
    }
  })
})
