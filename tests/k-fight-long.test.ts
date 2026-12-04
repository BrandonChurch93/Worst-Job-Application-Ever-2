import { describe, expect, it, vi } from 'vitest'
await vi.hoisted(async () => (await import('./lib/film-lengths')).filmLengthsOn())
import { CUE } from '../src/boss/film/cues'
import { arrowAt, bossIn, fightAt, fightIn, lensOnFight } from '../src/boss/film/path'
import { FIGHT_LENS, ROWS, fightLong, fightRowIn, fightRows, fightShotIn, filmLens, horizonIn, sceneRow, sceneShot } from '../src/boss/film/shots'
import type { Lens } from '../src/boss/film/shots'
import type { Shot } from '../src/boss/finish/camera'
import '../src/film/fight'

type V3 = [number, number, number]
interface Contact { frame: number; x: number; y: number; z: number }
const mods = Object.values(import.meta.glob<{ fightPlaceAt?: (film: number) => V3 | null; fightContacts?: () => Contact[] }>('../src/boss/fight/choreo.ts', { eager: true }))
const place = mods.map((m) => m.fightPlaceAt).find((f) => !!f)
const contacts = mods.map((m) => m.fightContacts).find((f) => !!f)
const BOSS: V3 = [-131, -4, 0]
const HERE: V3 = [-600, 100, 0]
const THERE: V3 = [500, -300, 0]
const room = (x: number, y: number, z: number): V3 => [x - 960, 540 - y, z]

const seen = (frame: number, p: V3): [number, number] | null => seenIn(sceneShot(frame, frame, HERE, BOSS)!, p)
const bossRoom = (own: number): V3 => { const b = bossIn(own)!; return room(b[0], b[1], 0) }
const inFight = (own: number, p: V3): [number, number] | null => seenIn(fightShotIn(own, bossRoom(own))!, p)

function seenIn(s: Shot, p: V3): [number, number] | null {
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

describe('the film lens in round two with the film-only lengths on', () => {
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
    let f = r.from + 20
    if (fightLong()) {
      f = CUE.ROUND2
      while (f < CUE.ARMS && !(sceneRow(f)!.a!.on === 'arrow' && !sceneRow(f)!.a!.at)) f++
      expect(f).toBeLessThan(CUE.ARMS)
    }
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
    for (const c of contacts!()) {
      const p = fightIn(c.frame)!
      for (const q of [room(c.x, c.y, c.z), room(p[0], p[1], p[2])]) {
        const at = inFight(c.frame, q)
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
      const r = fightRowIn(c.frame)!
      expect(r.a?.at, `frame ${c.frame}`).toBeDefined()
      for (const f of [c.frame - 2, c.frame - 1, c.frame + 1]) expect(fightRowIn(f)!.name, `frame ${c.frame}`).toBe(r.name)
    }
  })

  it.skipIf(!place)('with the film-only lengths on every frame of the round is drawn by a row of the fight, named by its shot of the score', () => {
    expect(fightLong()).toBe(true)
    for (let f = CUE.ROUND2; f < CUE.ARMS; f++) expect(sceneRow(f)!.name, `frame ${f}`).toMatch(/^fight-[A-H]\d+$/)
    expect(sceneRow(CUE.ROUND2 - 1)!.name).not.toMatch(/^fight-/)
    expect(sceneRow(CUE.ARMS)?.name ?? '').not.toMatch(/^fight-/)
  })

  it.skipIf(!place)('every shot of the score has its own lens, and no two shots in a row are alike', () => {
    const rows = fightRows()
    expect(rows.length).toBeGreaterThan(50)
    const of = (name: string): Lens => FIGHT_LENS[name.slice(6)]![0]
    rows.forEach((r, i) => {
      expect(FIGHT_LENS[r.name.slice(6)], r.name).toBeDefined()
      expect(r.until, r.name).toBeGreaterThan(r.from)
      if (i === 0) return
      expect(r.from, r.name).toBe(rows[i - 1]!.until)
      const [a, b] = [of(rows[i - 1]!.name), of(r.name)]
      const alike = a.on === b.on && Math.abs(a.az - b.az) < 30 && Math.abs(a.el - b.el) < 20 && Math.max(a.tall / b.tall, b.tall / a.tall) < 1.5
      const meant = rows[i - 1]!.name === 'fight-B3' && r.name === 'fight-B4' ? 'by intent: both are held near on the place of his four stamps, as the sheet critic took them' : ''
      expect(alike, `${rows[i - 1]!.name} and ${r.name} ${meant}`).toBe(meant !== '')
    })
  })

  it.skipIf(!place)('the figure is inside the picture on every frame of the fight but in a row on the boss alone', () => {
    const rows = fightRows()
    const out: string[] = []
    for (let f = rows[0]!.from; f < rows[rows.length - 1]!.until; f++) {
      const p = fightIn(f)
      if (!p || fightRowIn(f)!.a!.on === 'boss') continue
      if (fightRowIn(f)!.name === 'fight-G8' && f >= 12031) continue // by intent: the lens goes over to the boss for its death and he leaves by the left edge
      const at = inFight(f, room(p[0], p[1], p[2]))
      if (!at || at[0] < 0 || at[0] > 1920 || at[1] < 0 || at[1] > 1080) out.push(`${fightRowIn(f)!.name} ${f}`)
    }
    expect(out).toEqual([])
  })

  it.skipIf(!place)('the row of the death holds to beat 70.2, own 12096, and the next row opens on own 12097 with 50 frames', () => {
    const rows = fightRows()
    const g8 = rows.find((r) => r.name === 'fight-G8')!
    const h1 = rows.find((r) => r.name === 'fight-H1')!
    expect([g8.from, g8.until, h1.from, h1.until]).toEqual([11991, 12097, 12097, 12147])
  })

  it.skipIf(!place)('at the sky\'s three cues of the round the lens is a row of the fight and the horizon is in the picture below the health bar', () => {
    for (const f of [CUE.STAGE2, CUE.BEAMS3, CUE.FALL]) {
      const l = filmLens(f)!
      expect(l.row, `frame ${f}`).toMatch(/^fight-[A-H]\d+$/)
      const h = horizonIn(l)
      expect(h, `frame ${f}`).not.toBeNull()
      expect(h!, `frame ${f}`).toBeGreaterThan(0.1)
      expect(h!, `frame ${f}`).toBeLessThan(0.9)
    }
  })
})
