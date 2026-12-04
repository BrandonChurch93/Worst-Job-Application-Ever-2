import { describe, expect, it } from 'vitest'
import { CUE } from '../src/boss/film/cues'
import { arrowAt, fightAt, lensOnFight } from '../src/boss/film/path'
import { ROWS, filmLens, sceneRow, sceneShot } from '../src/boss/film/shots'

type V3 = [number, number, number]
interface Contact { frame: number; x: number; y: number; z: number }
const mods = Object.values(import.meta.glob<{ fightPlaceAt?: (film: number) => V3 | null; fightContacts?: () => Contact[] }>('../src/boss/fight/choreo.ts', { eager: true }))
const place = mods.map((m) => m.fightPlaceAt).find((f) => !!f)
const contacts = mods.map((m) => m.fightContacts).find((f) => !!f)
const BOSS: V3 = [-131, -4, 0]
const HERE: V3 = [-600, 100, 0]
const THERE: V3 = [500, -300, 0]
const room = (x: number, y: number, z: number): V3 => [x - 960, 540 - y, z]

function seen(frame: number, p: V3): [number, number] | null {
  const s = sceneShot(frame, frame, HERE, BOSS)!
  const { eye, target, fov } = s.pose
  const up = s.pose.up ?? [0, 0, 1]
  const d = [target[0] - eye[0], target[1] - eye[1], target[2] - eye[2]]
  const n = Math.hypot(d[0]!, d[1]!, d[2]!)
  const f = [d[0]! / n, d[1]! / n, d[2]! / n]
  const c = [f[1]! * up[2] - f[2]! * up[1], f[2]! * up[0] - f[0]! * up[2], f[0]! * up[1] - f[1]! * up[0]]
  const m = Math.hypot(c[0]!, c[1]!, c[2]!)
  const side = [c[0]! / m, c[1]! / m, c[2]! / m]
  const top = [side[1]! * f[2]! - side[2]! * f[1]!, side[2]! * f[0]! - side[0]! * f[2]!, side[0]! * f[1]! - side[1]! * f[0]!]
  const q = [p[0] - eye[0], p[1] - eye[1], p[2] - eye[2]]
  const deep = q[0]! * f[0]! + q[1]! * f[1]! + q[2]! * f[2]!
  if (deep <= 0) return null
  const t = Math.tan((fov * Math.PI) / 360)
  return [960 + ((q[0]! * side[0]! + q[1]! * side[1]! + q[2]! * side[2]!) / (deep * t * (16 / 9))) * 960, 540 - ((q[0]! * top[0]! + q[1]! * top[1]! + q[2]! * top[2]!) / (deep * t)) * 540]
}

describe('the film lens in round two', () => {
  it('says whether the fight is in the build, and with it the arrow is the fighting figure at every frame of the round', () => {
    expect(lensOnFight()).toBe(!!place)
    for (let f = CUE.ROUND2; f < CUE.ARMS; f++) {
      const p = place ? place(f) : null
      expect(fightAt(f), `frame ${f}`).toEqual(p)
      if (p) expect(arrowAt(f), `frame ${f}`).toEqual({ x: p[0], y: p[1], z: p[2] })
      else expect(arrowAt(f)!.z, `frame ${f}`).toBeUndefined()
    }
    expect(fightAt(CUE.ROUND2 - 1)).toBeNull()
    expect(fightAt(CUE.ARMS)).toBeNull()
  })

  it('with the fight a row on the arrow aims at the figure with its height, whatever pointer the page gives; before the round it aims at the pointer', () => {
    const before = ROWS.find((r) => r.name === 'hit2')!.from + 2
    expect(sceneShot(before, before, HERE, BOSS)!.pose.target).not.toEqual(sceneShot(before, before, THERE, BOSS)!.pose.target)
    const r = ROWS.find((x) => x.name === 'hit3')!
    expect(r.a!.on).toBe('arrow')
    expect(r.a!.at).toBeUndefined()
    const f = r.from + 20
    const [a, b] = [sceneShot(f, f, HERE, BOSS)!.pose, sceneShot(f, f, THERE, BOSS)!.pose]
    if (!place) {
      expect(a.target).not.toEqual(b.target)
      return
    }
    expect(a).toEqual(b)
    const p = place(f)!
    const l = filmLens(f, BOSS)!
    expect(l.eye).toEqual(a.eye)
    const at = seen(f, room(p[0], p[1], p[2]))!
    expect(Math.abs(at[0] - 960)).toBeLessThan(200)
    expect(Math.abs(at[1] - 540)).toBeLessThan(300)
  })

  it.skipIf(!place || !contacts)('every blow and parry of the fight lands inside the picture, with the figure in it', () => {
    const all = contacts!()
    expect(all.length).toBeGreaterThan(40)
    for (const c of all) {
      const p = place!(c.frame)!
      for (const q of [room(c.x, c.y, c.z), room(p[0], p[1], p[2])]) {
        const at = seen(c.frame, q)
        expect(at, `frame ${c.frame}`).not.toBeNull()
        expect(at![0], `frame ${c.frame}`).toBeGreaterThan(0)
        expect(at![0], `frame ${c.frame}`).toBeLessThan(1920)
        expect(at![1], `frame ${c.frame}`).toBeGreaterThan(0)
        expect(at![1], `frame ${c.frame}`).toBeLessThan(1080)
      }
    }
  })

  it.skipIf(!contacts)('no cut from two frames before a blow or parry to the frame after it', () => {
    for (const c of contacts!()) {
      const r = sceneRow(c.frame)!
      expect(r.a?.at, `frame ${c.frame}`).toBeDefined()
      for (const f of [c.frame - 2, c.frame - 1, c.frame + 1]) expect(sceneRow(f)!.name, `frame ${c.frame}`).toBe(r.name)
    }
  })
})
