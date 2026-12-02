// The feet of round two with the film's lengths ON (the Builder, 11:05 AM MT Dec 2: "date each foot and ask by the played count ... Prove it by the same
// calculation: every true foot has its mark within 1 px on its played frame, and no mark stands before its foot").
// The true foot is asked the way the film asks it: the played frame is set as src/app.ts sets it, and the fight helper's fightPoseAt gets the file's frame.
import { describe, expect, it, vi } from 'vitest'
await vi.hoisted(async () => (await import('./lib/film-lengths')).filmLengthsOn())
import { FIGHT, fightPoseAt } from '../src/boss/fight/choreo'
import { FIGHT_BEFORE, FIGHT_ON, fileFilm, setPlayedFrame } from '../src/film/fight'
import { HOLES, rubbleOf, wedgesOf, type Lump, type Wedge } from '../src/arena/wounds/plan'
import { TROD, footfalls, pieceTrod, plateTrod, playedFrom, playedNow, standsAt } from '../src/arena/wounds/feet'
import { PAGE } from '../src/arena/layout'

interface True { own: number; file: number; x: number; y: number; high: number }
const truth = (): True[] => {
  const out: True[] = []
  try {
    for (let o = FIGHT.from; o < FIGHT.until; o++) {
      const file = fileFilm(o + FIGHT_BEFORE)
      setPlayedFrame(o + FIGHT_BEFORE, o + FIGHT_BEFORE)
      const p = fightPoseAt(file)
      if (!p) continue
      const k = p.scale ?? FIGHT.scale
      for (const ft of p.feet) out.push({ own: o, file, x: p.x + ft[0] * k, y: p.y, high: ft[1] * k + (p.ground ?? 0) })
    }
  } finally { setPlayedFrame(null) }
  return out
}

describe('the feet with the fight\'s length on', () => {
  it('the length is on, and the fight is played on more frames than the file has for it', () => {
    expect(FIGHT_ON).toBe(true)
    expect(FIGHT.until - FIGHT.from).toBeGreaterThan(fileFilm(FIGHT.until - 1 + FIGHT_BEFORE) - FIGHT.from + 1)
  })

  it('every true foot has its mark within 1 px on its played frame, and every mark is a true foot of that played frame', () => {
    const T = truth(), M = footfalls()
    expect(T.length).toBeGreaterThan(3000)
    const marks = new Map<number, typeof M[number][]>()
    for (const m of M) { if (!marks.has(m.frame)) marks.set(m.frame, []); marks.get(m.frame)!.push(m) }
    const feet = new Map<number, True[]>()
    for (const t of T) { if (!feet.has(t.own)) feet.set(t.own, []); feet.get(t.own)!.push(t) }
    let noMark = 0, noFoot = 0, wrongFile = 0
    for (const t of T) if (!(marks.get(t.own) ?? []).some((m) => Math.hypot(m.x - t.x, m.y - t.y) <= 1 && Math.abs(m.high - t.high) <= 1)) noMark++
    for (const m of M) {
      if (!(feet.get(m.frame) ?? []).some((t) => Math.hypot(m.x - t.x, m.y - t.y) <= 1 && Math.abs(m.high - t.high) <= 1)) noFoot++
      if (m.file !== fileFilm(m.frame + FIGHT_BEFORE)) wrongFile++
    }
    expect(noMark).toBe(0)
    expect(noFoot).toBe(0)
    expect(wrongFile).toBe(0)
    expect(M.length).toBe(T.length)
  })

  it('the count of a frame of the file: the first played frame it is on the screen; the file\'s own frame before the fight; on after it', () => {
    expect(playedFrom(FIGHT.from - 500)).toBe(FIGHT.from - 500)
    expect(playedFrom(FIGHT.from)).toBe(FIGHT.from)
    let was = -Infinity
    const lastFile = fileFilm(FIGHT.until - 1 + FIGHT_BEFORE)
    for (let file = FIGHT.from; file <= lastFile + 40; file++) {
      const o = playedFrom(file)
      expect(o, `file ${file}`).toBeGreaterThan(was)
      was = o
      if (file <= lastFile) {
        // On that count the file's frame is on the screen (or, where the film skips it, the first one after it), and on the count before an earlier one.
        expect(fileFilm(o + FIGHT_BEFORE)).toBeGreaterThanOrEqual(file)
        if (o > FIGHT.from) expect(fileFilm(o - 1 + FIGHT_BEFORE)).toBeLessThan(file)
      }
    }
    expect(playedFrom(lastFile + 1)).toBe(FIGHT.until)
    // The reader for the frame on the screen: with the played frame set as the film sets it, it is the fight's own count.
    try {
      const o = FIGHT.from + Math.floor((FIGHT.until - FIGHT.from) / 2)
      setPlayedFrame(o + FIGHT_BEFORE, o + FIGHT_BEFORE)
      expect(playedNow(fileFilm(o + FIGHT_BEFORE))).toBe(o)
    } finally { setPlayedFrame(null) }
  })

  it('no mark stands before its foot: a trodden plate or piece is whole until TROD.down counts before a true foot is on it, and flat from that count on', () => {
    const T = truth()
    const at = new Map<number, True[]>()
    for (const t of T) { if (!at.has(t.own)) at.set(t.own, []); at.get(t.own)!.push(t) }
    const plates: { w: Wedge; born: number }[] = [], pieces: Lump[] = []
    HOLES.forEach((o, n) => { for (const w of wedgesOf(o, n)) plates.push({ w, born: w.from ?? o.born }); pieces.push(...rubbleOf(o, n)) })
    const things: { x: number; y: number; r: number; trod: number; from: number }[] = []
    for (const { w, born } of plates) {
      const trod = plateTrod(w, born), run = w.long * Math.cos(w.tip)
      if (trod === Infinity) continue
      for (const k of [0, 0.5, 1]) things.push({ x: w.x - Math.cos(w.out) * run * k, y: w.y - Math.sin(w.out) * run * k, r: w.wide / 2, trod, from: playedFrom(born) })
    }
    const plateSpots = things.length
    for (const l of pieces) { if (l.gone !== undefined) continue; const trod = pieceTrod(l); if (trod !== Infinity) things.push({ x: l.x, y: l.y, r: l.size / 2, trod, from: playedFrom(Math.ceil(l.born + l.air * 60)) }) }
    expect(things.length).toBeGreaterThan(0)
    const near = (g: { x: number; y: number; r: number }, own: number): boolean => (at.get(own) ?? []).some((t) => Math.hypot(t.x - (g.x + PAGE.w / 2), t.y - (PAGE.h / 2 - g.y)) - g.r < TROD.near)
    let early = 0, noFoot = 0, late = 0
    // A plate is asked at three spots and trodden at the first of them: on the count it goes flat a true foot is at one of its spots.
    const seen = new Map<number, boolean>()
    things.forEach((g, i) => {
      const key = i < plateSpots ? Math.floor(i / 3) : i
      seen.set(key, (seen.get(key) ?? false) || near(g, g.trod))
      // It never goes down before its wound is on the screen, and it is whole until TROD.down counts before the foot.
      if (g.trod < g.from) early++
      if (standsAt(g.trod, g.trod - TROD.down) !== 1) early++
      if (standsAt(g.trod, g.trod) !== 0) late++
    })
    for (const ok of seen.values()) if (!ok) noFoot++
    expect(noFoot).toBe(0)
    expect(early).toBe(0)
    expect(late).toBe(0)
  })
})
