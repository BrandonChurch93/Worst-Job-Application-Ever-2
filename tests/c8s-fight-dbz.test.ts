// Change Note 013, items 11 and 12: the hand-to-hand fight is laid on the bars of the track, and no two blows of it are the same blow.
// What is held here is his half of the fight: the boss's answers are drawn by the boss helper to the calls of the cue sheet (score.ts), and are not in this file.
import { describe, expect, it } from 'vitest'
import { FIGHT, fightContacts, fightPlaceAt, fightPoseAt } from '../src/boss/fight/choreo'
import { CUES, frameAt } from '../src/boss/fight/score'

const hand = () => fightContacts().filter((c) => c.kind === 'punch' || c.kind === 'kick')
// A pose as numbers: the two hands, the two feet, the hip and the lean (40 px for a radian). Two poses nearer than `ALIKE` are the same pose to the eye.
const sig = (f: number): number[] => { const p = fightPoseAt(f)!; return [...p.hands.flat(), ...p.feet.flat(), ...p.hip, p.lean * 40] }
const far = (a: number, b: number): number => { const x = sig(a), y = sig(b); return Math.hypot(...x.map((v, k) => v - y[k]!)) }
const ALIKE = 40, IN_FLURRY = 28

describe('the fight of Change Note 013: on the music, and no blow twice', () => {
  it('every blow of his in the cue sheet that lands is thrown on its place in the track: a fist, a shoe, a blast or a thing struck is there on that very frame', () => {
    const all = fightContacts()
    const blows = CUES.filter((c) => c.blow && c.hit)
    expect(blows.length).toBeGreaterThanOrEqual(18)
    for (const c of blows) {
      // The lift and the slam of 58.1 is a hold of both hands and no blow of a limb: its pose is on the cue (below).
      if (c.blow === 'lift_and_slam') continue
      expect(all.some((k) => k.frame === frameAt(c.at)), `${c.at} ${c.blow}`).toBe(true)
    }
  })
  it('no contact stands off the grid of the track: each is on a sixteenth of a bar', () => {
    const grid = new Set<number>()
    for (let bar = 42; bar <= 71; bar++) for (let beat = 1; beat <= 4; beat++) for (const s of ['', 'e', '+', 'a']) grid.add(frameAt(`${bar}.${beat}${s}`))
    for (const c of fightContacts()) expect(grid.has(c.frame), `${c.kind} at ${c.frame}`).toBe(true)
  })
  it('no two blows of a fist or a shoe stand in the same pose: outside one flurry any two differ by 40 or more, inside the flurry of four by 28 or more', () => {
    const h = hand()
    expect(h.length).toBeGreaterThanOrEqual(20)
    const flurry = ['44.2', '44.2e', '44.2+', '44.2a'].map((at) => frameAt(at))
    for (let i = 0; i < h.length; i++) for (let j = i + 1; j < h.length; j++) {
      const a = h[i]!.frame, b = h[j]!.frame, both = flurry.includes(a) && flurry.includes(b)
      expect(far(a, b), `${a} and ${b}`).toBeGreaterThanOrEqual(both ? IN_FLURRY : ALIKE)
    }
  })
  it('each blow of the sheet is named once: no kind of blow comes twice', () => {
    const kinds = CUES.filter((c) => c.blow).map((c) => c.blow!)
    expect(new Set(kinds).size).toBe(kinds.length)
  })
  it('every blow of his has the boss\'s answer in the sheet, and every strike of the boss says what it does to him; he is hit, thrown and floored too', () => {
    for (const c of CUES) {
      if (c.blow) expect(['BLOCK', 'BACK', 'OVER', 'THROWN'], `${c.at} ${c.blow}`).toContain(c.answer)
      if (c.strike) expect(['BLOCK', 'BACK', 'FLY', 'DOWN', 'UP', 'DODGE'], `${c.at} ${c.strike}`).toContain(c.taken)
    }
    const answers = new Set(CUES.filter((c) => c.blow).map((c) => c.answer)), taken = new Set(CUES.filter((c) => c.strike).map((c) => c.taken))
    expect([...answers].sort()).toEqual(['BACK', 'BLOCK', 'OVER', 'THROWN'])
    expect([...taken].sort()).toEqual(['BACK', 'BLOCK', 'DODGE', 'DOWN', 'FLY', 'UP'])
  })
  it('a strike that knocks him BACK, DOWN, UP or flying moves him: 100 px or more over the page or 60 px or more up within a bar of it', () => {
    const hard = CUES.filter((c) => c.strike && c.hit && ['BACK', 'DOWN', 'UP', 'FLY'].includes(c.taken!))
    expect(hard.length).toBeGreaterThanOrEqual(5)
    for (const c of hard) {
      const f = frameAt(c.at), a = fightPlaceAt(f)!
      let most = 0, high = 0
      for (let g = f; g < Math.min(FIGHT.until, f + 114); g++) { const b = fightPlaceAt(g)!; most = Math.max(most, Math.hypot(b[0] - a[0], b[1] - a[1])); high = Math.max(high, b[2] - a[2]) }
      expect(most >= 100 || high >= 60, `${c.at} ${c.strike} ${c.taken}: ${most.toFixed(0)} px, ${high.toFixed(0)} up`).toBe(true)
    }
  })
  it('a heavy blow is wound up for three frames or more, and held at the contact for two: the limb that lands is where it landed on the next frame too', () => {
    for (const c of hand().filter((k) => k.force >= 0.6)) {
      const at = fightPoseAt(c.frame)!, next = fightPoseAt(c.frame + 1)!, before = fightPoseAt(c.frame - 3)!
      const limbs = (p: typeof at): number[] => (c.kind === 'kick' ? p.feet : p.hands).flat()
      const moved = (p: typeof at, q: typeof at): number => { const x = limbs(p), y = limbs(q); return Math.hypot(p.x - q.x + 0, p.y - q.y) + Math.hypot(...x.map((v, k) => v - y[k]!)) }
      // The limb that lands keeps its place on him (the other limb and the body may press in behind it: the sheet critic on 1g, "9039 and 9040 one picture"),
      // and he goes no more than 10 px on with the thing struck as it gives.
      const pair = (p: typeof at): number[][] => (c.kind === 'kick' ? p.feet : p.hands).map((v) => [...v])
      const stays = Math.min(...pair(at).map((v, i) => Math.hypot(...v.map((x, k) => x - pair(next)[i]![k]!))))
      expect(stays, `held at ${c.frame}`).toBeLessThanOrEqual(3)
      expect(Math.hypot(at.x - next.x, at.y - next.y), `held at ${c.frame}`).toBeLessThanOrEqual(10)
      expect(moved(at, before), `wound up before ${c.frame}`).toBeGreaterThanOrEqual(12)
    }
  })
})
