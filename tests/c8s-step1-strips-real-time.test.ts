import { beforeAll, describe, expect, it } from 'vitest'
import type * as THREE from 'three'
import { setFilmFrame } from '../src/boss/film/cues'
import { stepHz, unitStart } from '../src/config'
import { restPose } from '../src/cursor/body'
import type { StripPose } from '../src/cursor/contract'
import { lookOf } from '../src/cursor/look'
import { makeBody } from '../src/cursor/model/body'
import { pages } from '../src/pages'
import { FEED, makeTwin, poseTwin, shredStrips } from '../src/pages/step1/real/shreds'
import { mouthFor, REAL } from '../src/pages/step1/resume/script'
import type { RealContext } from '../src/real/types'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'
import type { DrawList, Shape } from '../src/stage/types'

// Change note 012, item 16, in the film: the arrow is seen going through the cutters as it happens and its strips come out below in the same frames, with no wait.
// Stands in for the film's case of the two tests of tests/polish-tug-strips.test.ts, "they show only once the arrow is shredded, and lie low under the hood on their first frame" and "each is fed down from the mouth's lower lip at an even pace, a fifth of it or less at first, and no strip is hurried to its fall". The cases of the live site stay where they are.
interface Cut { root: THREE.Object3D; apply(look: unknown): void; cut: THREE.Mesh; set: { strip: ArrayLike<number> } }

// One row for each film frame of step 1: the frame, the beat, the arrow of the page, the arrow in the cutters and its strips as the machine draws them.
interface Row { frame: number; gag: string; onPage: boolean; damage: string[]; carried: boolean; arrow: Shape | null; shreds: Shape | null }

// For each frame the strips are drawn: the share of each strip's own length that is drawn, how far the highest drawn point stands over the lip of the cover, how many strips still name the lip, the highest strip that names it, the names every strip carries and the middle of each strip on the page.
interface Out { frame: number; share: number[]; over: number; lip: number; high: number; keys: string; mid: [number, number][] }

// Kept from tests/polish-tug-strips.test.ts as they are: the most of a strip drawn on its first frame, the most a drawn point may stand over the lip, the most a share may fall from one frame to the next, and the most page pixels the middle of a strip may go in one film frame.
const KEPT = { first: 0.2, over: 0.001, back: 0.02, middle: 8 }

// Restated for note 012. The kept test let a strip take 8 frames to be whole and named the lip for 8.25 frames, the strips being spat out after the arrow had gone. In real time a strip cannot be whole before the arrow that makes it is in.
// The frames the arrow is drawn in the cutters and the frames its strips are drawn before the page has the arrow back; the frames from the first to the last strip whole and to no lip named; the most of a strip's length the strips may be behind the arrow, drawn share against share gone in; and how high a hanging strip may stand, which is under the film's hood.
const REALTIME = { arrow: 32, strips: 58, whole: 26, free: 33, behind: 0.001, under: mouthFor(true).HOOD.z }

const FIRST = Math.round(unitStart('step1') * 60)

function film(): Row[] {
  setFilmFrame(FIRST)
  const s = new Stage({ mode: 'film', flow: filmFlow('step1'), pages, driver: new ScriptDriver(), film: filmOptions('step1') })
  const rows: Row[] = []
  try {
    while (s.time < 32) {
      for (let k = 0; k < stepHz / 60; k++) {
        setFilmFrame(FIRST + ((s.step + 1) * 60) / stepHz)
        s.advance(1)
      }
      const list: DrawList = []
      s.page.draw(list)
      const c = s.cursor.pose()
      rows.push({ frame: FIRST + Math.round(s.time * 60), gag: s.page.gag() ?? '', onPage: c.onPage, damage: [...c.damage], carried: c.strips !== null, arrow: list.find((x) => x.id === 'shredder-arrow') ?? null, shreds: list.find((x) => x.id === 'shredder-shreds') ?? null })
    }
  } finally {
    setFilmFrame(null)
  }
  return rows
}

function measure(rows: Row[]): Out[] {
  const twin = makeTwin(true)
  const drawn = (twin.userData.twin as { body: Cut }).body
  const whole = makeBody!() as unknown as Cut
  const span = (body: Cut, turn: number): { ends: [number, number][]; mid: [number, number][] } => {
    const a = body.cut.geometry.getAttribute('position').array as Float32Array
    const ends: [number, number][] = []
    const sum: [number, number, number][] = []
    for (let i = 0; i < a.length / 3; i++) {
      const k = body.set.strip[i]!
      const h = a[i * 3]! * Math.sin(turn) + a[i * 3 + 1]! * Math.cos(turn)
      const e = ends[k] ?? (ends[k] = [Infinity, -Infinity])
      e[0] = Math.min(e[0], h)
      e[1] = Math.max(e[1], h)
      const m = sum[k] ?? (sum[k] = [0, 0, 0])
      m[0] += a[i * 3]! * Math.cos(turn) - a[i * 3 + 1]! * Math.sin(turn)
      m[1] += h
      m[2]++
    }
    return { ends, mid: sum.map((m) => [m[0] / m[2], m[1] / m[2]]) }
  }
  const out: Out[] = []
  for (const r of rows) {
    if (!r.shreds) continue
    const v = r.shreds.v!
    const poses: StripPose[] = shredStrips(v)
    poseTwin(twin, r.shreds, { time: 0 } as RealContext)
    const turn = drawn.root.rotation.z
    whole.root.rotation.set(0, 0, turn)
    whole.apply({ ...lookOf(restPose(v[0]!, v[1]!, { acting: 'nervous', damage: ['shredded'], strips: poses.map((p) => ({ x: p.x, y: p.y, z: p.z, rot: p.rot, tilt: p.tilt })) }), 0).body })
    const d = span(drawn, turn)
    const w = span(whole, turn).ends
    const named = poses.filter((p) => p.below !== undefined)
    out.push({
      frame: r.frame,
      share: d.ends.map((e, k) => (e[1] - e[0]) / (w[k]![1] - w[k]![0])),
      over: Math.max(...d.ends.map((e, k) => (poses[k]!.below === undefined ? -Infinity : e[1] - poses[k]!.below!))),
      lip: named.length,
      high: Math.max(-Infinity, ...named.map((p) => p.z)),
      keys: [...new Set(poses.flatMap((p) => Object.keys(p)))].sort().join(' '),
      mid: d.mid
    })
  }
  return out
}

const inOf = (r: Row): number => {
  const v = r.arrow!.v!
  return Math.pow(Math.min(1, Math.max(0, (v[6]! - FEED.from) / (v[7]! - FEED.from))), 1.25)
}
const mean = (v: number[]): number => v.reduce((a, b) => a + b, 0) / v.length

let rows: Row[] = []
let outs: Out[] = []

beforeAll(() => {
  rows = film()
  outs = measure(rows)
})

describe('change note 012, item 16: the strips of the shredded arrow in the film', () => {
  it('show on the very frame the arrow is in the cutters, under the hood and behind the lip, and the page carries none until they gather', () => {
    const arrow = rows.filter((r) => r.arrow)
    const shreds = rows.filter((r) => r.shreds)
    expect(arrow.length).toBe(REALTIME.arrow)
    expect(shreds.length).toBe(REALTIME.strips)
    expect(shreds[0]!.frame).toBe(arrow[0]!.frame)
    const gone = rows.find((r) => !r.onPage)!
    expect(arrow[0]!.frame).toBe(gone.frame)
    for (const r of arrow) {
      expect(r.onPage, `frame ${r.frame}`).toBe(false)
      expect(r.carried, `frame ${r.frame}`).toBe(false)
      expect(r.shreds, `frame ${r.frame}`).not.toBeNull()
    }
    expect((arrow[0]!.arrow!.v![7] as number)).toBe(REAL.through)
    for (const r of rows) expect(r.damage.includes('shredded'), `frame ${r.frame}`).toBe(false)
    const carried = rows.filter((r) => r.carried)
    expect(carried.length).toBeGreaterThan(0)
    for (const r of carried) {
      expect(r.gag, `frame ${r.frame}`).toBe('step1.shredded')
      expect(r.damage, `frame ${r.frame}`).toEqual(['reassembled'])
      expect(r.frame, `frame ${r.frame}`).toBeGreaterThan(arrow[arrow.length - 1]!.frame)
    }
    const back = rows.find((r) => r.frame > gone.frame && r.onPage)!
    expect(back.frame).toBe(shreds[shreds.length - 1]!.frame + 1)
    expect(outs[0]!.lip).toBe(outs[0]!.share.length)
    for (const o of outs.filter((x) => x.lip > 0)) expect(o.high, `frame ${o.frame}`).toBeLessThan(REALTIME.under)
  })

  it('come out from the lip of the cover as the arrow goes in, a fifth of each or less at first, never behind the arrow and whole by the frame it is in', () => {
    const count = outs[0]!.share.length
    console.log(`the film of step 1: strips first on frame ${outs[0]!.frame}; shares drawn on the first frame ${outs[0]!.share.map((v) => v.toFixed(2)).join(' ')}; ten frames on ${outs[10]!.share.map((v) => v.toFixed(2)).join(' ')}`)
    expect(Math.max(...outs[0]!.share)).toBeLessThanOrEqual(KEPT.first)
    expect(Math.max(...outs.map((o) => o.over))).toBeLessThan(KEPT.over)
    for (let n = 1; n < outs.length; n++) for (let k = 0; k < count; k++) expect(outs[n]!.share[k]!, `frame ${outs[n]!.frame}, strip ${k}`).toBeGreaterThan(outs[n - 1]!.share[k]! - KEPT.back)
    const middle = outs.slice(1).map((o, n) => Math.max(...o.mid.map((m, k) => Math.hypot(m[0] - outs[n]!.mid[k]![0], m[1] - outs[n]!.mid[k]![1]))))
    console.log(`the film of step 1: STRIDE middle ${middle.map((v) => v.toFixed(1)).join(' ')}`)
    expect(Math.max(...middle)).toBeLessThanOrEqual(KEPT.middle)
    const whole = Array.from({ length: count }, (_, k) => outs.findIndex((o) => o.share[k]! > 0.999))
    console.log(`the film of step 1: whole after ${whole.join(' ')} frames; no lip named after ${outs.findIndex((o) => o.lip === 0)} frames`)
    expect(Math.max(...whole)).toBe(REALTIME.whole)
    expect(outs.findIndex((o) => o.lip === 0)).toBe(REALTIME.free)
    const arrow = rows.filter((r) => r.arrow)
    const through = arrow.findIndex((r) => inOf(r) >= 1)
    expect(through).toBe(Math.round(REAL.through * 60))
    expect(Math.max(...whole)).toBeLessThanOrEqual(through)
    arrow.forEach((r, n) => expect(inOf(r) - mean(outs[n]!.share), `frame ${r.frame}`).toBeLessThan(REALTIME.behind))
    expect(outs[outs.length - 1]!.keys).toBe('rot tilt x y z')
  })
})
