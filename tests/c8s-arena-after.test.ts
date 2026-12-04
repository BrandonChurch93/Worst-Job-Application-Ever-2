// The smoke over the scorched ground after the finishing blast (change note 013, item 13), in the film only.
// Bound to the names of the cues, never to frame numbers; the picture is read through the camera of the tree this runs on.
import { describe, expect, it } from 'vitest'
import { CUE, SCENE } from '../src/boss/film/cues'
import { readFileSync } from 'node:fs'
import * as THREE from 'three'
import { AFTER, afterSmoke, columnAt, columnLife, columnRisen, columnWide, columnsOf, keepOff, lowAtCap, lowBeside, lowOn, offBox, placeOf, seenBy, smokeShare, wispsLeft, type Box } from '../src/arena/afterblast'
import { KEEP, offButton, offWords } from '../src/arena/clear'
import { EYE, PAGE } from '../src/arena/layout'
import { SIZE } from '../src/boss/look1/pose'
import { SCORCH, edgeAt, scorchFrom } from '../src/arena/scorch'

const from = CUE[AFTER.from]
const thinFrom = CUE.PRESS - AFTER.walk.from * SCENE.fps
const line = { x0: 440, y0: 650, x1: 960, y1: 650 }

describe('the smoke of the scorched ground after the blast (change note 013, item 13: "scorched and smoking")', () => {
  it('is there only in the film and only after the blast has ended', () => {
    expect(afterSmoke(null)).toBe(0)
    expect(afterSmoke(from - 1)).toBe(0)
    expect(afterSmoke(from)).toBe(0)
    for (let f = SCENE.first; f <= from; f += 7) expect(afterSmoke(f), `frame ${f}`).toBe(0)
    expect(afterSmoke(from + 1)).toBe(1)
  })
  it('is whole until the last of the walk, then thin and thinning through the walk, the landing and the press to the end of the scene', () => {
    let last = 1
    for (let f = from + 1; f <= SCENE.last; f++) {
      const k = afterSmoke(f)
      expect(last - k, `frame ${f}`).toBeGreaterThanOrEqual(0)
      expect(last - k, `frame ${f}`).toBeLessThan(0.02)
      if (f <= thinFrom) expect(k, `frame ${f}`).toBe(1)
      else expect(k, `frame ${f}`).toBeLessThan(1)
      last = k
    }
    expect(afterSmoke(CUE.PRESS)).toBeCloseTo(AFTER.walk.thin, 5)
    expect(afterSmoke(SCENE.last)).toBeCloseTo(AFTER.walk.last, 5)
    expect(AFTER.walk.thin).toBeLessThanOrEqual(0.5)
    expect(AFTER.walk.last).toBeLessThan(AFTER.walk.thin)
    expect(AFTER.walk.last).toBeGreaterThan(0)
  })
  it('draws none of it within 20 px of a box it keeps off, and all of it from 50 px', () => {
    const b: Box = [100, 100, 300, 200]
    expect(offBox(b, 200, 150, 0)).toBe(0)
    expect(smokeShare([b], 200, 150)).toBe(0)
    expect(smokeShare([b], 300 + AFTER.off - 0.5, 150)).toBe(0)
    expect(smokeShare([b], 300 + AFTER.off + AFTER.soft, 150)).toBe(1)
    const part = smokeShare([b], 300 + AFTER.off + AFTER.soft / 2, 150)
    expect(part).toBeGreaterThan(0)
    expect(part).toBeLessThan(1)
    expect(smokeShare([b, [0, 0, 50, 50]], 25, 25)).toBe(0)
    expect(AFTER.off).toBeGreaterThanOrEqual(20)
  })
  it('is three to five columns, unlike in height, thin at the foot and wide at the top, each leaning the same way', () => {
    const cols = columnsOf(scorchFrom(line), 7)
    expect(cols.length).toBeGreaterThanOrEqual(3)
    expect(cols.length).toBeLessThanOrEqual(5)
    const talls = cols.map((c) => c.tall).sort((a, b) => a - b)
    for (let i = 1; i < talls.length; i++) expect(talls[i]! - talls[i - 1]!).toBeGreaterThanOrEqual(40)
    expect(talls[0]!).toBeGreaterThanOrEqual(300)
    expect(AFTER.foot).toBeLessThan(14)
    // 75 px of the page are 150 px of the picture where the lens of the walk shows 2 px for each px of the page.
    expect(Math.max(...cols.map((c) => c.wide))).toBeGreaterThanOrEqual(100)
    for (const c of cols) {
      expect(columnWide(c, 0)).toBeCloseTo(AFTER.foot, 5)
      expect(columnWide(c, 1)).toBeCloseTo(c.wide, 5)
      expect(c.wide).toBeGreaterThanOrEqual(75)
      // It leans one way: the wind carries every top to the same side.
      expect(Math.sign(c.wind[0])).toBe(Math.sign(cols[0]!.wind[0]))
      const top = columnAt(c, 1), foot = columnAt(c, 0)
      expect(foot[0]).toBeCloseTo(c.x, 5)
      expect(foot[1]).toBeCloseTo(c.y, 5)
      // It winds: its middle line is no ruled line, and it moves with time.
      const moved = [0.3, 0.5, 0.7, 0.9].map((u) => { const now = columnAt(c, u), later = columnAt(c, u, 1.5); return Math.hypot(later[0] - now[0], later[1] - now[1]) })
      expect(Math.max(...moved)).toBeGreaterThan(1.5)
      expect(top[2] - foot[2]).toBeCloseTo(c.tall, 5)
      expect(Math.hypot(top[0] - foot[0], top[1] - foot[1])).toBeGreaterThan(60)
      // It rises by degrees and is whole well before the smoke must thin.
      expect(columnRisen(c, 0)).toBe(0)
      expect(columnRisen(c, 0.3)).toBeLessThan(1)
      expect(columnRisen(c, (thinFrom - from) / SCENE.fps)).toBe(1)
    }
  })
  it('has every foot off the button and off its words, beyond the button on the side away from the arrow', () => {
    const s = scorchFrom(line)
    const cols = columnsOf(s, 7)
    for (const c of cols) {
      expect(offButton(c.x, c.y)).toBeGreaterThanOrEqual(AFTER.footOff)
      expect(offWords(c.x, c.y)).toBeGreaterThanOrEqual(AFTER.footOff)
      // A column that stays stands beyond the button along the blast's line, which runs from him to it; one on his side of it is
      // brief, and stands on the channel between him and the button.
      const along = (c.x - KEEP.button.x) * s.ux + (c.y - KEEP.button.y) * s.uy, across = -(c.x - KEEP.button.x) * s.uy + (c.y - KEEP.button.y) * s.ux
      if (c.brief) {
        expect(along).toBeLessThan(-SIZE.button.w / 2 - AFTER.footOff)
        expect(Math.abs(across)).toBeLessThan(60)
      } else expect(along).toBeGreaterThan(SIZE.button.w / 2)
    }
    expect(cols.filter((c) => !c.brief).length).toBeGreaterThanOrEqual(3)
    // None beside the wreck helper's one column at the cap: each foot at least `clear` from its middle line.
    const C = AFTER.cap, L = Math.hypot(C.x1 - C.x0, C.y1 - C.y0)
    for (const c of cols) {
      const rx = c.x - KEEP.button.x - C.x0, ry = c.y - KEEP.button.y - C.y0
      const k = Math.min(1, Math.max(0, (rx * (C.x1 - C.x0) + ry * (C.y1 - C.y0)) / (L * L)))
      expect(Math.hypot(rx - k * (C.x1 - C.x0), ry - k * (C.y1 - C.y0))).toBeGreaterThanOrEqual(C.clear)
    }
    // Apart, so that they are columns and not one bank.
    for (let i = 0; i < cols.length; i++) for (let j = i + 1; j < cols.length; j++) expect(Math.hypot(cols[i]!.x - cols[j]!.x, cols[i]!.y - cols[j]!.y)).toBeGreaterThanOrEqual(100)
  })
  it('lets a brief column give way as the arrow walks up to it, and leaves the columns that stay alone', () => {
    const s = scorchFrom(line)
    const F = AFTER.figure
    for (const c of columnsOf(s, 7)) {
      expect(columnLife(c, null)).toBe(1)
      // Where he stands at the blast's end, at the hands: every column is whole.
      expect(columnLife(c, { x: KEEP.stand.x, y: KEEP.stand.y }), `foot (${c.x}, ${c.y})`).toBe(1)
      let last = 1
      for (let x = KEEP.stand.x; x <= KEEP.button.x; x += 4) {
        const fig = { x, y: KEEP.stand.y }, k = columnLife(c, fig)
        if (!c.brief) { expect(k).toBe(1); continue }
        const gap = offBox([x + F.x0, fig.y + F.y0, x + F.x1, fig.y + F.y1], c.x, c.y, c.wide / 2)
        if (gap <= AFTER.brief.near) expect(k).toBe(0)
        if (x + F.x1 < c.x) { expect(last - k).toBeGreaterThanOrEqual(0); expect(last - k).toBeLessThan(0.2) }
        last = k
      }
      if (c.brief) expect(columnLife(c, { x: c.x, y: c.y })).toBe(0)
    }
  })
  it('lets the film\'s older thin wisps give way once the blast has ended, and leaves the page\'s own as they are', () => {
    expect(wispsLeft(null)).toBe(1)
    expect(wispsLeft(from - 1)).toBe(1)
    expect(wispsLeft(from)).toBe(1)
    expect(wispsLeft(from + Math.ceil(AFTER.wisps * SCENE.fps))).toBe(0)
    expect(wispsLeft(SCENE.last)).toBe(0)
    let last = 1
    for (let f = from; f <= from + 40; f++) { const k = wispsLeft(f); expect(last - k).toBeGreaterThanOrEqual(0); expect(last - k).toBeLessThan(0.1); last = k }
  })
  // The lenses the rule is tried through: the page flat before the eye, and low lenses about the button from every side, near
  // and far. In the film the smoke's shader is fed with the lens of each draw; this is the same law, through lenses made here.
  const lenses = (): { m: THREE.Matrix4; p11: number; upright: number }[] => {
    const out: { m: THREE.Matrix4; p11: number; upright: number }[] = []
    const add = (eye: [number, number, number], at: [number, number, number], fov: number, upright: number, up: [number, number, number] = [0, 0, 1]): void => {
      const c = new THREE.PerspectiveCamera(fov, 16 / 9, 1, 20000)
      c.position.set(...eye)
      c.up.set(...up)
      c.lookAt(...at)
      c.updateMatrixWorld(true)
      out.push({ m: new THREE.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse), p11: c.projectionMatrix.elements[5]!, upright })
    }
    add([0, 0, EYE], [0, 0, 0], 20, 0, [0, 1, 0])
    const bx = KEEP.button.x - PAGE.w / 2, by = PAGE.h / 2 - KEEP.button.y
    for (const az of [-150, -110, -90, -60, -20, 40, 120]) for (const [far, el, fov] of [[420, 14, 46], [760, 30, 40], [1500, 55, 36]] as const) {
      const a = (az * Math.PI) / 180, e = (el * Math.PI) / 180
      add([bx + far * Math.cos(e) * Math.cos(a), by + far * Math.cos(e) * Math.sin(a), far * Math.sin(e)], [bx - 60, by + 40, 30], fov, 0.75)
    }
    return out
  }
  it('through every lens, no place of a column that is drawn lies within 20 px of the button, its words or the arrow in the picture, and smoke is still there', () => {
    const s = scorchFrom(line)
    const fig = { x: KEEP.stand.x, y: KEEP.stand.y }
    let drawn = 0, cutOff = 0, tried = 0
    for (const l of lenses()) {
      const k = keepOff(l.m, l.p11, fig, l.upright)
      if (k.cut) continue
      tried++
      expect(k.boxes.length).toBeGreaterThanOrEqual(1)
      for (const c of columnsOf(s, 7)) for (let r = 0; r <= 40; r++) for (const side of [-1, 0, 1]) {
        const at = columnAt(c, r / 40)
        const q = placeOf(at[0], at[1], at[2], l.upright), pic = seenBy(l.m, l.p11, q[0], q[1], q[2])
        if (!pic) continue
        const x = pic.x + side * 0.5 * columnWide(c, r / 40) * pic.per
        const share = smokeShare(k.boxes, x, pic.y)
        if (share > 0) { drawn++; for (const b of k.boxes) expect(offBox(b, x, pic.y, 0)).toBeGreaterThanOrEqual(AFTER.off) } else cutOff++
      }
    }
    expect(tried).toBeGreaterThan(8)
    expect(drawn).toBeGreaterThan(tried * 100)
    expect(cutOff).toBeGreaterThan(0)
  })
  it('the button on the flat page: its box in the picture holds its whole face and the rim about it', () => {
    const l = lenses()[0]!
    const k = keepOff(l.m, l.p11, null, 0)
    expect(k.cut).toBe(false)
    const b = k.boxes[0]!
    expect(b[0]).toBeLessThanOrEqual(KEEP.button.x - SIZE.button.w / 2 - 10)
    expect(b[2]).toBeGreaterThanOrEqual(KEEP.button.x + SIZE.button.w / 2 + 10)
    expect(b[1]).toBeLessThanOrEqual(KEEP.button.y - SIZE.button.h / 2 - 10)
    expect(b[3]).toBeGreaterThanOrEqual(KEEP.button.y + SIZE.button.h / 2 + 10)
  })
  it('a thing half behind the lens stops all of it', () => {
    const c = new THREE.PerspectiveCamera(46, 16 / 9, 1, 20000)
    c.position.set(KEEP.button.x - PAGE.w / 2, PAGE.h / 2 - KEEP.button.y, 8)
    c.up.set(0, 0, 1)
    c.lookAt(c.position.x + 100, c.position.y, 8)
    c.updateMatrixWorld(true)
    const k = keepOff(new THREE.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse), c.projectionMatrix.elements[5]!, null, 1)
    expect(k.cut).toBe(true)
  })
  it('lays thin low smoke on the scorched ground alone: on the black of the channel and the burn, none on the pale page', () => {
    const s = scorchFrom(line), L = AFTER.low
    // On the ground: a few px over the floor, drawn before the columns and under the arrow, and thin.
    expect(L.high).toBeLessThanOrEqual(4)
    expect(L.order).toBeLessThan(AFTER.order)
    expect(L.thick).toBeLessThanOrEqual(0.35)
    expect(L.thick).toBeGreaterThanOrEqual(0.2)
    let black = 0, whole = 0, pale = 0, rim = 0
    for (let y = 300; y <= 1000; y += 9) for (let x = 300; x <= 1900; x += 9) {
      const k = lowOn(s, x, y, 7), e = edgeAt(s, x, y, 7)
      expect(k).toBeGreaterThanOrEqual(0)
      expect(k).toBeLessThanOrEqual(1)
      // None on the pale page, on the rim of the black or within `edge[0]` px inside it (the sheet critic, Dec 2 07:23Z: "the crisp
      // black edge against the page becomes foggy. That edge stays crisp"); all of it `edge[1]` px inside.
      if (e.px >= 0) { pale++; expect(k, `pale page (${x}, ${y})`).toBe(0) } else black++
      if (e.px < 0 && e.px >= -L.edge[0]) { rim++; expect(k, `rim (${x}, ${y})`).toBe(0) }
      if (e.px <= -L.edge[1]) { whole++; expect(k, `black (${x}, ${y})`).toBe(1) }
    }
    expect(pale).toBeGreaterThan(1000)
    expect(black).toBeGreaterThan(1000)
    expect(rim).toBeGreaterThan(300)
    expect(whole).toBeGreaterThan(300)
    // The clear rim is 60 px of the film's picture or more where the button is 350 px wide (twice the page's px), and the channel's
    // own middle (SCORCH.half from its rim) is whole.
    expect(L.edge[0]).toBeGreaterThanOrEqual(30)
    expect(L.edge[1]).toBeLessThanOrEqual(SCORCH.half)
    expect(L.edge[1]).toBeGreaterThan(L.edge[0])
    // Thin strands with the black between them: a strand begins above the middle of its torn pattern (0.5), where draft 6 began below it.
    expect(L.body[0]).toBeGreaterThanOrEqual(0.58)
    expect(L.body[1]).toBeGreaterThan(L.body[0])
    expect(L.streak[1]).toBeLessThanOrEqual(15)
    expect(L.streak[0]).toBeGreaterThan(L.streak[1] * 10)
    // Off the button and its words by more than the columns are: the rings round the housing reach about 40 px of the picture from the
    // button's orange in the walk (the wreck helper's zones), and the critic asks 20 px beyond.
    expect(L.off).toBeGreaterThanOrEqual(60)
    expect(L.off).toBeGreaterThan(AFTER.off)
    expect(L.soft).toBeGreaterThanOrEqual(AFTER.soft)
    // Along the channel between the arrow and the button, and on the burn beside the button.
    const mid = (a: number): number => lowOn(s, s.sx + s.ux * a, s.sy + s.uy * a, 7)
    let onChannel = 0, asked = 0
    for (let a = s.at * 0.35; a <= s.at - SCORCH.burn * 0.5; a += 10) { asked++; if (mid(a) > 0.5) onChannel++ }
    expect(onChannel).toBeGreaterThan(asked * 0.7)
    // (Whole there while the rim it kept from was 30 px; with the wider clear rim of draft 7 it is all but whole.)
    expect(lowOn(s, s.bx, s.by + 80, 7)).toBeGreaterThan(0.95)
    expect(lowOn(s, s.bx, s.by - 80, 7)).toBeGreaterThan(0.95)
  })
  it('beside the arrow the low smoke thins to next to nothing with no edge, and lightens black ground by under 8 levels of the picture', () => {
    const L = AFTER.low
    expect(lowBeside(0)).toBeCloseTo(L.near, 6)
    expect(lowBeside(-5)).toBeCloseTo(L.near, 6)
    expect(lowBeside(L.nearSoft)).toBe(1)
    let last = lowBeside(0)
    for (let px = 1; px <= L.nearSoft + 10; px++) { const k = lowBeside(px); expect(k).toBeGreaterThanOrEqual(last); expect(k - last).toBeLessThan(0.03); last = k }
    expect(L.near).toBeGreaterThan(0)
    // The picture's levels are steep in the dark (the first reckoning here took them as even, and a draw proved it wrong: a cover of
    // 9 in 100 lightened black ground by up to 41 levels, film frame 10176). The lightest it is drawn (0.34 of white, before the
    // picture's curve) over ground of 0, 0.005 and 0.02 of white, at `near` of its thickest: under 8 levels of 255 each time.
    const level = (v: number): number => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)
    for (const ground of [0, 0.005, 0.02]) {
      const a = L.thick * L.near
      expect(level(ground * (1 - a) + 0.34 * a) - level(ground)).toBeLessThan(8)
    }
    // His own close box is far smaller than the columns' box about him, and holds the spot he stands on.
    const F = L.figure, C = AFTER.figure
    expect((F.x1 - F.x0) * (F.y1 - F.y0)).toBeLessThan((C.x1 - C.x0) * (C.y1 - C.y0))
    expect(F.x0).toBeLessThan(0); expect(F.y0).toBeLessThan(0); expect(F.x1).toBeGreaterThan(0); expect(F.y1).toBeGreaterThan(0)
    // At the foot of the wreck helper's column it is thin, so that the column's root reads against it.
    expect(lowAtCap(0)).toBeCloseTo(L.cap[1], 6)
    expect(lowAtCap(2 * L.cap[0])).toBe(1)
    expect(L.cap[1]).toBeLessThanOrEqual(0.3)
  })
  it('keeps the low smoke off the button and its words as the columns are, and knows the arrow\'s box from them', () => {
    const l = lenses()[0]!
    const k = keepOff(l.m, l.p11, { x: 700, y: 650 }, 0)
    expect(k.hero).not.toBeNull()
    expect(k.boxes).toContain(k.hero)
    expect(k.boxes.filter((b) => b !== k.hero).length).toBe(k.boxes.length - 1)
    expect(keepOff(l.m, l.p11, null, 0).hero).toBeNull()
  })
  it('names no value in its shaders by a word the shading language keeps for itself (seen on a draw: "float out" left the low smoke undrawn, with no error shown)', () => {
    const src = readFileSync(new URL('../src/arena/afterblast.ts', import.meta.url), 'utf8')
    const kept = ['in', 'out', 'inout', 'sample', 'smooth', 'flat', 'input', 'output', 'filter', 'common', 'active', 'partition', 'half', 'fixed', 'long', 'short', 'double', 'union', 'enum', 'class', 'struct', 'template', 'this', 'goto', 'inline', 'public', 'static', 'extern', 'interface', 'unsigned', 'volatile', 'cast', 'namespace', 'using', 'sizeof', 'patch', 'precise', 'layout', 'centroid', 'invariant', 'buffer', 'shared', 'texture', 'attribute', 'varying', 'uniform', 'discard', 'coherent', 'restrict', 'readonly', 'writeonly', 'resource', 'subroutine', 'superp', 'lowp', 'mediump', 'highp', 'precision', 'switch', 'default', 'case']
    const named = [...src.matchAll(/\b(?:float|int|bool|vec[234]|mat[234])\s+([A-Za-z_]\w*)\s*(?=[=;,()])/g)].map((m) => m[1]!)
    expect(named.length).toBeGreaterThan(40)
    expect(named.filter((n) => kept.includes(n))).toEqual([])
  })
  it('holds the wider ribbon to the Builder\'s bounds by named values, each read by the shader and none copied into it', () => {
    const src = readFileSync(new URL('../src/arena/afterblast.ts', import.meta.url), 'utf8')
    const R = AFTER.lie.ribbon, F = AFTER.lie.feet
    // The south east root is the wider of the two: hold, calm and cap act on it alone, by its width against the first root's.
    expect(F[1]!.wide).toBeGreaterThan(F[0]!.wide)
    expect(R.hold).toBeGreaterThan(1)
    expect(R.calm).toBeGreaterThan(1)
    // The soft end either side of the ribbon's middle line: it ends inside 25 px a side, so the widest part stays at 50 or under.
    expect(R.cap[0]).toBeLessThan(R.cap[1])
    expect(R.cap[1]).toBeLessThanOrEqual(25)
    // Over its first px the ribbon hides at most a third of the ground, so the crack's glow under its foot is kept.
    expect(R.lets[0]).toBeGreaterThan(0)
    expect(R.lets[0]).toBeLessThanOrEqual(0.34)
    expect(R.lets[1]).toBeLessThan(R.lets[2])
    // None of it in the dark room: it comes with the day, and faster than the light does.
    expect(R.out).toBeGreaterThanOrEqual(1)
    for (const name of ['hold', 'calm', 'out']) expect(src.includes('P.ribbon.' + name + '.toFixed'), name).toBe(true)
    for (const name of ['cap', 'lets']) expect(src.includes('P.ribbon.' + name + '[0].toFixed'), name).toBe(true)
  })
})
