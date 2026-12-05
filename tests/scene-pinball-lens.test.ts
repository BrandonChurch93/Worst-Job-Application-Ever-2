import fs from 'node:fs'
import path from 'node:path'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { SHOTS, cutAt, lensAt, shotAt, take, viewAt } from '../src/scenes/pinball/kit/lens'
import { BACK_TO_START, NAMES, lives } from '../src/scenes/pinball/kit/lens/take'
import { seen, type V3 } from '../src/scenes/pinball/kit/lens/math'
import { lens as cell1 } from '../src/scenes/pinball/s01/lens'
import { atOf } from '../src/scenes/pinball/contract'
import { APRON_Y, TIER_Y, floorZ } from '../src/table/layout'

// The lens of the pinball scene (pin_lens): a plain function of n on the take's names.
const first = take.frameOf(NAMES.in)
const out = take.frameOf(NAMES.out)
const middle = (n: number): V3 => {
  const b = take.ballAt(n)
  return [b.x, b.y, b.z + 0.5]
}
const where = (n: number) => seen(viewAt(take, n)!, middle(n))

describe('the lens of the pinball scene', () => {
  it('asks the take for a name before it reads it: a name the take has lost stops nothing (order 698)', () => {
    expect(take.frameOf('no.such.name|out')).toBe(out)
    expect(take.frameOf('no.such.name|s01')).toBe(first)
    expect(() => take.frameOf('no.such.name')).not.toThrow()
    for (const name of Object.values(NAMES)) expect(name.includes('|'), name).toBe(false)
  })
  it('has the shots end to end on the names of the take, from the first frame to the cut to the white page', () => {
    expect(take.frameOf(NAMES[SHOTS[0]!.from])).toBe(first)
    expect(take.frameOf(NAMES[SHOTS[SHOTS.length - 1]!.to])).toBe(out)
    for (let i = 0; i < SHOTS.length; i++) {
      const s = SHOTS[i]!
      // each view ends on or after the frame it begins on, read where its two cuts FALL
      expect(cutAt(take, s.to), s.view).toBeGreaterThanOrEqual(cutAt(take, s.from))
      // and by the names alone the same, but for a late cut the take names before the border the late views begin on: that one falls on the border
      if (take.frameOf(NAMES[s.to]) < take.frameOf(NAMES[s.from])) expect(cutAt(take, s.to), s.view).toBe(take.frameOf(NAMES.lateIn))
      if (i > 0) expect(s.from, s.view).toBe(SHOTS[i - 1]!.to)
    }
  })
  it('gives a whole view for every frame of the scene, and none from the cut to the white page on', () => {
    for (let n = first; n < out; n++) {
      const p = lensAt(n)!
      expect(p, `n ${n}`).not.toBeNull()
      for (const v of [...p.eye, ...p.target, p.fov]) expect(Number.isFinite(v), `n ${n}`).toBe(true)
      expect(Math.hypot(p.eye[0] - p.target[0], p.eye[1] - p.target[1], p.eye[2] - p.target[2]), `n ${n}`).toBeGreaterThan(1)
      expect(p.fov).toBeGreaterThan(15)
      expect(p.fov).toBeLessThan(70)
    }
    expect(lensAt(out)).toBeNull()
  })
  it('keeps no memory: a frame asked again, after others and between two frames, is the same', () => {
    const asked = [0, 150, 239.5, 243, 288, 700.25, 1100, out - 1]
    const was = asked.map((n) => JSON.stringify(lensAt(n)))
    for (let n = out - 1; n >= first; n -= 7) lensAt(n)
    expect(asked.map((n) => JSON.stringify(lensAt(n)))).toEqual(was)
  })
  it('is the same lens in a cell as in the kit', () => {
    expect(cell1(atOf(200))).toEqual(lensAt(200))
  })
  // to the wire only: sequences 4 and 5 are drawn through pin_pose_1's views (kit/lens/late.ts) on their own takes, not through this kit's
  it('has the ball before the lens on every frame from the launch to the wire, but where he is thrown out past the lens at the door', () => {
    for (let n = take.frameOf(NAMES.launch); n < take.frameOf(NAMES.wire); n++) {
      if (n > take.frameOf(NAMES.tipTouch) && n < take.frameOf(NAMES.office)) continue
      expect(where(n).ahead, `n ${n} (${shotAt(take, n)!.view})`).toBe(true)
    }
  })
  // back to start (ruling T130 bd 1): only a take that names the two leaps has the three views; on any other they hold no frame
  it('reads back to start off the take\'s names alone: no frame of it on a take without them, whole views and even cuts on one with them', () => {
    const cuts = (['leap1', 'leap2', 'door2'] as const).map((name) => cutAt(take, name))
    if (!BACK_TO_START) {
      for (const c of cuts) expect(c).toBe(cutAt(take, 'office'))
      return
    }
    expect(cuts[0]! < cuts[1]! && cuts[1]! < cuts[2]! && cuts[2]! < cutAt(take, 'office')).toBe(true)
    for (const c of cuts) expect(c % 2, `the cut on ${c} is a film picture`).toBe(0)
    for (let n = cutAt(take, 'door'); n < cutAt(take, 'office'); n++) {
      if (n > take.frameOf(NAMES.tipTouch)) continue
      const w = where(n)
      expect(w.ahead && w.x > 0 && w.x < 1 && w.y > 0 && w.y < 1, `n ${n} (${shotAt(take, n)!.shots}): he in the picture`).toBe(true)
    }
  })
})

// A KIT READ ANEW: the lens kit's files read fresh on another take's file, or with words of the scene's switches set, or both. Nothing of the
// scene's own files is changed by it, and the kit read at the head of this file stays as it was read.
const KEPT_TAKE = path.join(process.cwd(), 'tests', 'takes', 'take-eleventh-pipe.e34e0f1f.json')
const anew = async (o: { takeFile?: string; words?: Record<string, unknown> }) => {
  vi.resetModules()
  if (o.takeFile) {
    const data = JSON.parse(fs.readFileSync(o.takeFile, 'utf8')) as Record<string, unknown>
    vi.doMock('../src/scenes/pinball/take.json', () => ({ ...data, default: data }))
  }
  if (o.words) {
    const real = await vi.importActual<Record<string, unknown>>('../src/scenes/pinball/switches')
    // (a word the switches do not carry reads as not set, as it does of the file itself)
    vi.doMock('../src/scenes/pinball/switches', () => new Proxy({ ...real, ...o.words }, { has: () => true }))
  }
  const kit = await import('../src/scenes/pinball/kit/lens')
  const names = await import('../src/scenes/pinball/kit/lens/take')
  const views = await import('../src/scenes/pinball/kit/lens/views')
  const path = await import('../src/scenes/pinball/kit/path')
  vi.doUnmock('../src/scenes/pinball/take.json')
  vi.doUnmock('../src/scenes/pinball/switches')
  vi.resetModules()
  const mid = (n: number): V3 => {
    const b = kit.take.ballAt(n)
    return [b.x, b.y, b.z + 0.5]
  }
  return { ...kit, ...names, ...views, path, mid, at: (n: number) => seen(kit.viewAt(kit.take, n)!, mid(n)) }
}
type Kit = Awaited<ReturnType<typeof anew>>

// THE FIREHOUSE. Its tests run on a take that HAS the firehouse: the scene's own take while it has it; where the scene's take has retired it,
// the older take kept beside the tests, read into a kit of its own. Each asks the take in hand, and a row that has fallen to another name
// than its own is no blow.
describe('the lens at the firehouse, on a take that has it', () => {
  let K: Kit
  beforeAll(async () => {
    K = await anew(lives('houseMouth') && lives('houseSlam') && lives('houseKick') ? {} : { takeFile: KEPT_TAKE })
  })
  it('is read on a take that has the firehouse', () => {
    for (const name of ['houseMouth', 'houseSlam', 'houseKick']) expect(K.lives(name), name).toBe(true)
    expect(K.KICK_NAMED).toBe(true)
  })
  it('throws the firehouse view by the whole frame: a frame of a blow is one picture, never two laid over each other', () => {
    const far = (a: number, b: number) => {
      const u = K.viewAt(K.take, a)!, v = K.viewAt(K.take, b)!
      return Math.hypot(u.eye[0] - v.eye[0], u.eye[1] - v.eye[1], u.eye[2] - v.eye[2])
    }
    const blows: [string, string][] = [[K.NAMES.slam, 'houseSlam'], [K.NAMES.leaf, 'houseLeaf'], [K.NAMES.thump1, 'houseThump.1'], [K.NAMES.thump2, 'houseThump.2']]
    let asked = 0
    for (const [blow, own] of blows) {
      if (blow !== own) continue
      asked++
      const n = K.take.frameOf(blow)
      // the throw comes on the blow's own frame, whole
      expect(far(n - 0.01, n), blow).toBeGreaterThan(0.05)
      // and while the frame's shutter is open the lens does not go on with it
      for (let i = 0; i < 4; i++) expect(far(n + i, n + i + 0.5), `${blow} + ${i}`).toBeLessThan(0.02)
    }
    expect(asked).toBeGreaterThan(0)
  })
  it('presses in on him through the firehouse hold, by the lens alone, and never past the bound', () => {
    if (!K.HOLD_PRESS) return
    const slam = K.take.frameOf(K.NAMES.slam), last = K.take.frameOf(K.NAMES.blow3), kick = K.take.frameOf(K.NAMES.kick)
    const rest = K.mid(slam)
    const off = (n: number) => {
      const e = K.viewAt(K.take, n)!.eye
      return Math.hypot(e[0] - rest[0], e[1] - rest[1], e[2] - rest[2])
    }
    // one even move in from the slam to the last blow (read two frames before each blow, where no throw lies on the lens)
    const quiet = [K.NAMES.thump1, K.NAMES.thump2, K.NAMES.blow3].filter((name) => K.lives(name)).map((name) => K.take.frameOf(name) - 2)
    for (const n of quiet) expect((off(n) - off(n + 1)) / ((off(slam) - off(last)) / (last - slam)), `the pace on ${n}`).toBeCloseTo(1, 1)
    expect(off(last)).toBeLessThan(off(slam) * 0.95)
    // after the last blow the pace dies: each frame's way is less than the one before
    for (let n = last + 1; n < kick - 1; n++) expect(off(n) - off(n + 1), `the pace on ${n}`).toBeLessThan(off(n - 1) - off(n))
    // he is never over 41.5 in 100 of the height, his own step on the last blow counted, and he never steps by more than 2
    for (let n = slam; n < kick; n++) {
      expect(K.at(n).ball, `his size on ${n}`).toBeLessThanOrEqual(0.415)
      if (n > slam) expect(Math.abs(K.at(n).ball - K.at(n - 1).ball), `his step on ${n}`).toBeLessThanOrEqual(0.02)
    }
  })
  // view 6 where the firehouse has its own view: close on him, with him at his own pace
  it('goes with him from the triple kick to the firehouse\'s mouth: he a fifth of the height and over, the lens never thrown', () => {
    expect(K.lives('streetLand')).toBe(true)
    // (the view's own frames: each of its two cuts may stand off its name behind a switch. With the sign's switch on the lens draws back and
    // stands for the firehouse's sign: he is then an eighth of the height and over, and anywhere inside the picture)
    const from = K.cutAt(K.take, 'triple'), to = K.cutAt(K.take, 'house')
    const least = K.VIEW06_SIGN ? 0.125 : 0.2, edge = K.VIEW06_SIGN ? 0.05 : 0.3
    let before: V3 | null = null
    for (let n = from; n < to; n++) {
      const v = K.viewAt(K.take, n)!, m = K.mid(n), w = K.at(n)
      const tall = 1 / (2 * Math.hypot(m[0] - v.eye[0], m[1] - v.eye[1], m[2] - v.eye[2]) * Math.tan((v.fov * Math.PI) / 360))
      expect(tall, `n ${n}: his height in the picture`).toBeGreaterThanOrEqual(least)
      expect(w.ahead && w.x > edge && w.x < 1 - edge && w.y > edge && w.y < 1 - edge, `n ${n}: he in the middle of the picture`).toBe(true)
      if (before) expect(Math.hypot(v.eye[0] - before[0], v.eye[1] - before[1], v.eye[2] - before[2]), `n ${n}: the lens's way in one frame, balls`).toBeLessThan(K.VIEW06_SIGN ? 2 : 1.2)
      before = v.eye
    }
  })
  // the kick's cut: on the kick's name, or behind its switches on a film picture after the blow's stand
  it('lets the kick\'s cut fall on the kick\'s name, or on a film picture after its stand, never on the blow', () => {
    const kick = K.take.frameOf(K.NAMES.kick), cut = K.kickCut(K.take)
    expect(K.cutAt(K.take, 'kick')).toBe(cut)
    if (!K.KICK_CUT_AFTER_STAND) expect(cut).toBe(kick)
    else {
      expect(cut).toBe(K.afterBlow(K.take, kick) + (K.KICK_CUT_LATER ? 2 : 0))
      expect(cut % 2).toBe(0)
      expect(cut).toBeGreaterThan(kick)
      // the firehouse's view holds him in the picture up to the cut
      for (let n = kick; n < cut; n++) expect(K.at(n).ahead && K.at(n).x > 0 && K.at(n).x < 1, `n ${n}`).toBe(true)
    }
  })
})

// THE STREET IN PICTURES, on the scene's own take with its words set on in a kit read anew (the scene's switches are not touched).
describe('the lens on the Street in pictures, on the scene\'s take with its words on', () => {
  let K: Kit, OFF: Kit
  beforeAll(async () => {
    OFF = await anew({ words: { view06Sign: true, view06Both: true, view06Unseen: false } })
    K = await anew({ words: { view06Sign: true, view06Both: true, view06Unseen: true } })
  })
  it('gives the kick\'s row no stand on a take without the kick: the cut falls on the border the row fell to', () => {
    if (K.KICK_NAMED) return
    expect(K.kickCut(K.take)).toBe(K.take.frameOf(K.NAMES.kick))
  })
  it('does nothing on a take without the Street\'s names; on one with them no cut inside the view falls on a blow\'s film picture or the two after', () => {
    const from = K.cutAt(K.take, 'triple'), to = K.cutAt(K.take, 'house')
    const cuts = K.streetCuts(K.take)
    if (!K.STREET_POST) {
      // the nearer picture's word changes no frame of the view
      expect(cuts).toEqual(OFF.streetCuts(OFF.take))
      for (let n = from; n < to; n++) expect(JSON.stringify(K.viewAt(K.take, n)), `n ${n}`).toBe(JSON.stringify(OFF.viewAt(OFF.take, n)))
      return
    }
    expect(cuts.length).toBe(3)
    const blows = K.path.namesOf('blow').filter((x) => K.lives(x.name)).map((x) => K.take.frameOf(x.name)).filter((n) => n >= from && n < to)
    expect(blows.length).toBeGreaterThan(0)
    for (const c of cuts) {
      expect(c % 2, `the cut on ${c} is a film picture`).toBe(0)
      expect(c > from && c < to, `the cut on ${c} lies inside the view`).toBe(true)
      for (const b of blows) {
        const shown = b % 2 === 0 ? b : b + 1
        expect(c === shown || c === shown + 2 || c === shown + 4, `the cut on ${c} against the blow on ${b}`).toBe(false)
      }
    }
  })
  it('has him whole on every film picture of the Street, and the steel ball whole or not seen at all, never half', () => {
    if (!K.STREET_POST) return
    const from = K.cutAt(K.take, 'triple'), to = K.cutAt(K.take, 'house')
    const steel = (K.path as unknown as { steelAt?: (id: string, n: number) => { x: number; y: number; z?: number } | null }).steelAt
    for (let n = from % 2 === 0 ? from : from + 1; n < to; n += 2) {
      const v = K.viewAt(K.take, n)!
      const w = K.at(n), ry = w.ball / 2, rx = ry * (9 / 16)
      expect(w.ahead && w.x - rx >= 0 && w.x + rx <= 1 && w.y - ry >= 0 && w.y + ry <= 1, `n ${n}: he whole in the picture`).toBe(true)
      const s = steel?.('steel.1', n)
      if (!s) continue
      const q = seen(v, [s.x, s.y, (s.z ?? floorZ(2)) + 0.5]), qy = q.ball / 2, qx = qy * (9 / 16)
      const whole = q.ahead && q.x - qx >= 0 && q.x + qx <= 1 && q.y - qy >= 0 && q.y + qy <= 1
      const unseen = !q.ahead || q.x + qx < 0 || q.x - qx > 1 || q.y + qy < 0 || q.y - qy > 1
      expect(whole || unseen, `n ${n}: the steel ball whole or unseen`).toBe(true)
    }
  })
})

// The sheet of cut pairs as numbers (lens notes 2, point 12), written when asked: PIN_LENS_SHEET=/path npx vitest run tests/scene-pinball-lens.test.ts
const file = process.env.PIN_LENS_SHEET
describe.runIf(!!file)('the sheet of cut pairs', () => {
  it('is written', () => {
    const pc = (v: number): string => `${Math.round(v * 100)}`
    const way = (n: number): string => {
      const a = where(n)
      const v = viewAt(take, n)!
      const b = seen(v, middle(n + 1))
      const dx = b.x - a.x
      const dy = b.y - a.y
      const d = Math.hypot(dx * 16, dy * 9)
      if (d < 0.02) return 'still'
      const parts = [Math.abs(dx * 16) > 0.35 * d ? (dx > 0 ? 'right' : 'left') : '', Math.abs(dy * 9) > 0.35 * d ? (dy > 0 ? 'down' : 'up') : ''].filter(Boolean)
      return `${parts.join(' and ')}${b.ball > a.ball * 1.03 ? ', nearing' : b.ball < a.ball * 0.97 ? ', leaving' : ''}`
    }
    const line = (n: number): string => {
      const s = where(n)
      return `n ${n}: at ${pc(s.x)} across, ${pc(s.y)} down, ball ${pc(s.ball)} of 100 of the height, going ${way(n)}${s.x < 0 || s.x > 1 || s.y < 0 || s.y > 1 ? '  OUT OF FRAME' : ''}`
    }
    const rows: string[] = []
    const data: Record<string, unknown>[] = []
    for (const s of SHOTS) {
      const a = take.frameOf(NAMES[s.from])
      const b = take.frameOf(NAMES[s.to])
      let lo = 9
      let hi = 0
      let outOf = 0
      for (let n = a; n < b; n++) {
        const w = where(n)
        lo = Math.min(lo, w.ball)
        hi = Math.max(hi, w.ball)
        if (w.x < 0 || w.x > 1 || w.y < 0 || w.y > 1) outOf++
      }
      rows.push(`VIEW ${s.view} (shots ${s.shots}), ${NAMES[s.from]} ${a} to ${NAMES[s.to]} ${b}, ${b - a} frames; ball ${pc(lo)} to ${pc(hi)} of 100 of the height; frames with his middle out of frame: ${outOf}`)
      rows.push(`   first  ${line(a)}`)
      rows.push(`   last   ${line(b - 1)}`)
      data.push({ view: s.view, from: a, to: b })
    }
    const frames: Record<number, unknown> = {}
    for (let n = first; n < out; n++) {
      const w = where(n)
      frames[n] = [Math.round(w.x * 960), Math.round(w.y * 540), Math.round(w.ball * 540), shotAt(take, n)!.view]
    }
    const spot = (label: string, n: number, p: V3): string => {
      const w = seen(viewAt(take, n)!, p)
      return `   ${label}, n ${n}: ${pc(w.x)} across, ${pc(w.y)} down${w.ahead && w.x >= 0 && w.x <= 1 && w.y >= 0 && w.y <= 1 ? '' : '  OUT OF FRAME'}`
    }
    const f = (name: keyof typeof NAMES): number => take.frameOf(NAMES[name])
    const Y = TIER_Y as number[]
    rows.push('PLACES OF THE TABLE IN THE VIEWS')
    for (const n of [f('lampPlate'), f('lampStreet'), f('cupCatch') + 58]) {
      rows.push(line(n).replace('n ', '   view 01, he, n '))
      rows.push(spot('view 01, the right Street flipper, its tip', n, [10.75, Y[2]! + 10.22, floorZ(2) + 0.3]))
      rows.push(spot('view 01, the right Street flipper, its pivot', n, [13.47, Y[2]! + 8.95, floorZ(2) + 0.3]))
      rows.push(spot('view 01, the plate Unemployment Office', n, [10, APRON_Y + 0.5, floorZ(2)]))
    }
    rows.push(spot('view 01, HQ\'s door as the gold lights', f('lampCorporate'), [10, Y[0]! + 5.02, floorZ(0) + 0.9]))
    for (const n of [f('doorStrike') + 6, f('doorThrow')]) {
      rows.push(spot('view 02 at rest, the left Corporate flipper, its tip', n, [9.25, Y[0]! + 10.22, floorZ(0) + 0.3]))
      rows.push(spot('view 02 at rest, the right Corporate flipper, its tip', n, [10.75, Y[0]! + 10.22, floorZ(0) + 0.3]))
      rows.push(spot('view 02 at rest, the door\'s circle, left', n, [8.25, Y[0]! + 6.1, floorZ(0) + 0.5]))
      rows.push(spot('view 02 at rest, the door\'s circle, right', n, [10.75, Y[0]! + 6.1, floorZ(0) + 0.5]))
    }
    for (const n of [f('street'), f('signHit')]) rows.push(spot('view 13, the sign You\'re Fired', n, [4.5, Y[2]! + 3.8, floorZ(2) + 1.6]))
    for (const n of [f('flight'), f('dive'), f('carpet') - 1, f('carpet')]) rows.push(spot('views 16 and 18, HQ\'s door', n, [10, Y[0]! + 5.02, floorZ(0) + 0.9]))
    fs.writeFileSync(file!, rows.join('\n') + '\n')
    fs.writeFileSync(file! + '.json', JSON.stringify({ shots: data, frames }))
    expect(rows.length).toBeGreaterThan(0)
  })
})
