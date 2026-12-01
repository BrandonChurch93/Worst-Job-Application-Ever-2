// What the slow front tears from the two edges of the finishing beam's light (src/arena/wounds/furrow.ts, FURROW.edge and FURROW.rip).
// The Builder, 2:55 AM MT, way (a): "dark broken floor edges 12 to 20 px high on both edges of the beam's light, the lens side too; they rise in order behind the 10 px front from 9866, never all at once;
// ragged and unequal, no row of like squares, no even sawtooth; the face toward the beam lit blue-white with a hot thread at its foot, the far face dark; never higher than a quarter of the beam's height
// where they stand; nothing in front of the arrow, the Submit button or the words Click to submit; 91 px kept from the button's outline."
// The Builder, 2:41 AM MT, order (2): "the pieces again, as pieces of THIS floor: broken plates and wedges in the dark material of the floor, no cubes; the rim that the beam cut hot orange to white for their
// first frames; a few large ones near the lens and many small; each one born at a lip of the channel on the frame the head of the beam passes it, thrown outward and down within about 40 frames, none hanging."
import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { finishBeamAt } from '../src/boss/film/beam'
import { BREAKS, CUE, SCENE } from '../src/boss/film/cues'
import { finishShot, marksOf } from '../src/boss/finish/camera'
import { TONGUE } from '../src/boss/finish/tube'
import { PAGE } from '../src/arena/layout'
import { LIP, offButton, offWalk } from '../src/arena/clear'
import { arrowPasses, byFinish, finishSightOver, hidesFinish, inFinishSight, offWords } from '../src/arena/wounds/arrow'
import { lumpAt } from '../src/arena/wounds/plan'
import { bandAt, pieceStuff } from '../src/arena/wounds/stuff'
import { OVER_BEAM, OVER_TOP } from '../src/arena/wounds'
import { EDGE_MARK, FURROW, beamEnd, behindWalk, clearedAt, furrowNotches, furrow, furrowEdge, furrowHot, furrowLifts, furrowPlates, furrowRip, furrowUnder, offBarrel, widensAt, type Rut } from '../src/arena/wounds/furrow'

describe('the edges of the finishing beam\'s light, torn by the slow front', () => {
  const all = [...furrow(), ...furrowUnder()].sort((p, q) => p.d - q.d)
  const beam = finishBeamAt(CUE.FIRE + 12)!
  const by = (x: number, y: number): Rut => all.reduce((best, s) => (Math.hypot(s.x - x, s.y - y) < Math.hypot(best.x - x, best.y - y) ? s : best), all[0]!)

  it('has one slow front: the frame the bank widens at a step is the frame its rim rises and its pieces are torn off', () => {
    for (const o of furrowHot(bandAt)) expect(widensAt(o.s)).toBe(o.widens)
    expect(FURROW.hot.second.at).toBe(9866)
    expect(FURROW.hot.second.speed).toBe(10)
  })

  it('raises a low dark rim on both edges of the light: 12 to 20 px high, in order behind the front, ragged, off the button, the walk, the words, the barrel and every line of sight', () => {
    const E = FURROW.edge, rim = furrowEdge()
    expect(rim.length).toBeGreaterThanOrEqual(36)
    let north = 0, south = 0
    const wides: number[] = [], highs: number[] = [], tips: number[] = [], turns: number[] = []
    const others = [...furrowPlates(), ...furrowLifts()]
    for (const w of rim) {
      const high = w.long * Math.sin(w.tip), flat = w.long * Math.cos(w.tip)
      expect(high).toBeGreaterThanOrEqual(12 - 1e-6)
      expect(high).toBeLessThanOrEqual(20 + 1e-6)
      // Never higher than a quarter of the beam's height.
      expect(high).toBeLessThanOrEqual(0.25 * 2 * beam.radius)
      wides.push(w.wide); highs.push(high); tips.push(w.tip); turns.push(w.turn)
      // The shader knows it by its mark: a dark piece of the floor, lit only on the faces that look at the beam, a hot thread at its foot.
      expect(w.life![2]).toBe(EDGE_MARK)
      expect(w.lip).toBe(true)
      const c = Math.cos(w.out), sn = Math.sin(w.out), c2 = Math.cos(w.out + w.turn), s2 = Math.sin(w.out + w.turn), cx = w.x - c * flat / 2, cy = w.y - sn * flat / 2
      const near = by(w.x - c * flat, w.y - sn * flat)
      if ((w.x - near.x) * near.nx + (w.y - near.y) * near.ny > 0 === near.ny > 0) north++; else south++
      // It rises the frame the slow front is there (up to `late` frames after), never before 9866, and stays to the end of the film unless it stands behind his walk.
      expect(w.from!).toBeGreaterThanOrEqual(FURROW.hot.second.at)
      expect(w.from! - widensAt(near)).toBeGreaterThanOrEqual(-3)
      expect(w.from! - widensAt(near)).toBeLessThanOrEqual(E.late + 3)
      expect(w.from!).toBeLessThan(beamEnd())
      const mx = cx + PAGE.w / 2, my = PAGE.h / 2 - cy, half = Math.hypot(flat, w.wide) / 2
      if (behindWalk(mx, my, half)) expect(w.gone).toBeLessThanOrEqual(CUE.GONE); else expect(w.gone).toBeUndefined()
      for (const u of [-0.5, 0, 0.5]) for (const v of [-0.5, 0, 0.5]) {
        const qx = cx + c2 * flat * u - s2 * w.wide * v, qy = cy + s2 * flat * u + c2 * w.wide * v, px = qx + PAGE.w / 2, py = PAGE.h / 2 - qy
        const where = `rim ${w.seed} at ${px.toFixed(0)},${py.toFixed(0)}`
        // Outside the light: on its edge, not in it.
        const s = by(qx, qy)
        expect(Math.abs((qx - s.x) * s.nx + (qy - s.y) * s.ny), where).toBeGreaterThanOrEqual(s.beam)
        expect(offButton(px, py), where).toBeGreaterThanOrEqual(91)
        expect(offWalk(px, py), where).toBeGreaterThanOrEqual(LIP.walk / 2)
        expect(offWords(px, py), where).toBeGreaterThanOrEqual(20)
        expect(offBarrel(px, py), where).toBeGreaterThanOrEqual(0)
        expect(byFinish(px, py), where).toBe(false)
        expect(arrowPasses(px, py, w.from!, 60), where).toBe(false)
        expect(high, where).toBeLessThanOrEqual(finishSightOver(px, py, 0, w.from!))
        // Nothing in front of the arrow, his hands, the Submit button or the words, from the finish's lens, on any frame it stands.
        for (let f = w.from!; f <= CUE.PRESS; f += 5) expect(hidesFinish(px, py, high * (0.5 - u), 3, f), `${where} at ${f}`).toBe(false)
        // It stands in no slab of the lips.
        for (const o of others) {
          const of = o.long * Math.cos(o.tip), ox = o.x - Math.cos(o.out) * of / 2, oy = o.y - Math.sin(o.out) * of / 2, oc = Math.cos(o.out + o.turn), os = Math.sin(o.out + o.turn)
          expect(Math.abs((qx - ox) * oc + (qy - oy) * os) < of / 2 && Math.abs(-(qx - ox) * os + (qy - oy) * oc) < o.wide / 2, where).toBe(false)
        }
      }
    }
    // Both edges, the lens side too.
    expect(north).toBeGreaterThanOrEqual(16)
    expect(south).toBeGreaterThanOrEqual(16)
    // In order, never all at once: the first stands by 9890, the last not before 9980, and no frame raises more than four.
    const froms = rim.map((w) => w.from!).sort((p, q) => p - q)
    expect(froms[0]!).toBeLessThanOrEqual(9890)
    expect(froms[froms.length - 1]!).toBeGreaterThanOrEqual(9980)
    for (const f of froms) expect(froms.filter((g) => g === f).length).toBeLessThanOrEqual(4)
    // Ragged and unequal: the widths spread three to one and more, the heights, tilts and turns differ.
    expect(Math.max(...wides) / Math.min(...wides)).toBeGreaterThanOrEqual(3)
    expect(Math.max(...highs) - Math.min(...highs)).toBeGreaterThanOrEqual(6)
    expect(Math.max(...tips) - Math.min(...tips)).toBeGreaterThanOrEqual(0.5)
    expect(Math.min(...turns)).toBeLessThan(-0.15)
    expect(Math.max(...turns)).toBeGreaterThan(0.15)
  })

  it('throws thin plates of the floor from both edges as the front passes: born on the edge, down within 40 frames, none left lying, a few large and many small, never in front of the button, the words, his hands or the arrow', () => {
    const R = FURROW.rip, rips = furrowRip()
    expect(rips.length).toBeGreaterThanOrEqual(50)
    let north = 0, south = 0, large = 0, small = 0, largeLens = 0
    for (const l of rips) {
      const s = by(l.x0, l.y0), off = (l.x0 - s.x) * s.nx + (l.y0 - s.y) * s.ny, land = l.born + Math.ceil(l.air * 60)
      const lens = off > 0 === s.ny > 0
      if (lens) north++; else south++
      if (l.size > R.mid[1]) { large++; if (lens) largeLens++ } else if (l.size <= R.small[1]) small++
      // A plate, not a cube: thin for its size, drawn with the floor's own piece.
      expect(l.plate).toBe(true)
      expect(l.torn).toBe(true)
      expect(l.flat).toBeLessThanOrEqual(0.3)
      // Born on the edge of the light the frame the slow front passes it.
      expect(Math.abs(off)).toBeGreaterThanOrEqual(s.beam)
      expect(Math.abs(off)).toBeLessThanOrEqual(s.beam + 12 + 0.35 * l.size)
      expect(l.born - widensAt(s)).toBeGreaterThanOrEqual(-2)
      expect(l.born - widensAt(s)).toBeLessThanOrEqual(R.late + 2)
      // Thrown outward, down within 40 frames, and gone where it lands: none hangs, none stays.
      const end = by(l.x, l.y)
      expect(Math.abs((l.x - end.x) * end.nx + (l.y - end.y) * end.ny)).toBeGreaterThan(Math.abs(off))
      expect(l.gone).toBeUndefined()
      expect(l.ends! - l.born).toBeLessThanOrEqual(40)
      expect(l.ends!).toBe(land + R.ends)
      expect(lumpAt(l, l.air).z).toBeLessThanOrEqual(l.size * l.flat * 0.5 + 1e-6)
      expect(l.ends!).toBeLessThanOrEqual(beamEnd() + 40)
      for (let f = l.born; f <= land + 1; f++) {
        const p = lumpAt(l, (f - l.born) / 60), px = p.x + PAGE.w / 2, py = PAGE.h / 2 - p.y, where = `piece born ${l.born} at ${f}: ${px.toFixed(0)},${py.toFixed(0)}`
        expect(offButton(px, py), where).toBeGreaterThanOrEqual(20 + l.size / 2)
        expect(hidesFinish(px, py, p.z, l.size / 2, f, 12), where).toBe(false)
        // (The Builder, 12:38 PM MT: nothing flying within 70 px of the ground line from the low lens to the arrow.)
        expect(inFinishSight(px, py, l.size / 2, f, f), where).toBe(false)
      }
    }
    expect(north).toBeGreaterThanOrEqual(15)
    expect(south).toBeGreaterThanOrEqual(25)
    // A few large ones, most of them on the lens's lip, and many small.
    expect(large).toBeGreaterThanOrEqual(3)
    expect(large).toBeLessThanOrEqual(12)
    expect(largeLens).toBeGreaterThanOrEqual(3)
    expect(small).toBeGreaterThanOrEqual(3 * large)
    // While the low side lens looks (9864 to 9928) pieces fly on every frame from 9892 on (the front leaves his hands at about 9884).
    for (let f = 9892; f <= 9926; f++) expect(rips.filter((l) => l.born <= f && l.ends! > f).length, `frame ${f}`).toBeGreaterThanOrEqual(6)
    expect(BREAKS.length).toBe(5)
  })
})

// The Builder, 5:30 AM MT: "Most wanted of all ...: the ground seen blasted away under the beam at 9884 to 9926. ... Three large opaque plates thrown with a side face, the torn place seen after."
// The sheet critic on sheet 49: "plates opaque, each with a side face of at least a tenth of its width, ... at least three plates over about 80 px on the 1920 frame so they are found in the small frame,
// and the place they leave seen torn open on a later frame."
describe('the large plates the finishing beam throws, and the places they leave', () => {
  const all = [...furrow(), ...furrowUnder()].sort((p, q) => p.d - q.d)
  const by = (x: number, y: number): Rut => all.reduce((best, s) => (Math.hypot(s.x - x, s.y - y) < Math.hypot(best.x - x, best.y - y) ? s : best), all[0]!)
  const R = FURROW.rip, large = furrowRip().filter((l) => l.size > R.mid[1])
  // Where a place stands on the 1920 by 1080 frame through the finish's own lens at a film frame, and how many px of that frame one px of the floor covers there.
  const cam = new THREE.PerspectiveCamera(40, 16 / 9, 1, 20000)
  const shown = (f: number, x: number, y: number, z: number): { sx: number; sy: number; per: number } => {
    const p = finishShot((f - CUE.ARMS) / SCENE.fps, marksOf(true, 0, -1, (CUE.FIRE - CUE.ARMS) / SCENE.fps))!.pose
    cam.fov = p.fov; cam.up.set(...(p.up ?? [0, 0, 1])); cam.position.set(...p.eye); cam.lookAt(...p.target); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true)
    const v = new THREE.Vector3(x, y, z).project(cam)
    return { sx: (v.x + 1) * 960, sy: (1 - v.y) * 540, per: 540 / Math.tan((p.fov * Math.PI) / 360) / Math.hypot(x - p.eye[0], y - p.eye[1], z - p.eye[2]) }
  }

  it('is drawn: no thrown plate comes down inside the round that is cleared with the boss\'s fall (such a plate was never seen)', () => {
    for (const l of furrowRip()) expect(clearedAt(l.x, l.y, l.size / 2), `plate born ${l.born}`).toBe(Infinity)
  })

  it('has a side face of a fifth of its width or more, and is drawn after the beam\'s sheet and before its tongues, so the light does not show through it', () => {
    expect(large.length).toBeGreaterThanOrEqual(6)
    for (const l of large) { expect(l.flat).toBeGreaterThanOrEqual(0.2); expect(l.flat).toBeLessThanOrEqual(0.3) }
    expect(OVER_BEAM).toBeGreaterThan(12)
    expect(OVER_BEAM).toBeLessThan(TONGUE.over)
  })

  it('is rough grey stone on its broken faces: no layers that read as the grain of wood, no orange from below', () => {
    const stuff = pieceStuff(new THREE.Vector3(0.3, 0.4, 0.86))
    try {
      expect(stuff.fragmentShader).toContain('float flung = tornPiece * ( 1.0 - rimPiece );')
      expect(stuff.fragmentShader).toContain('mix( 0.3, 0.08, max( floorPiece, flung ) )')
      expect(stuff.fragmentShader).toContain('* uLava * ( 1.0 - flung ) * mix(')
    } finally { stuff.dispose() }
  })

  it('shows three or more of them in the frame, each over 80 px wide on the 1920 frame, two or more of them risen over the beam\'s light, on every second frame from 9900 to 9926 of the low side lens', () => {
    for (let f = 9900; f <= 9926; f += 2) {
      let seen = 0, over = 0
      for (const l of large) {
        if (f < l.born || f >= l.ends!) continue
        const p = lumpAt(l, (f - l.born) / 60), at = shown(f, p.x, p.y, p.z)
        if (l.size * at.per < 80 || at.sx < 0 || at.sx > 1920 || at.sy < 0 || at.sy > 1080) continue
        seen++
        if (p.z >= OVER_TOP) over++
      }
      expect(seen, `frame ${f}`).toBeGreaterThanOrEqual(3)
      expect(over, `frame ${f}`).toBeGreaterThanOrEqual(2)
    }
  })

  it('leaves a bite in the lip where a large plate was thrown from: on the edge of the light, from the plate\'s own frame, 70 px or more off the button, off the words and the walk', () => {
    const N = R.notch, bites = furrowNotches()
    expect(bites.length).toBeGreaterThanOrEqual(6)
    let north = 0, south = 0
    for (const n of bites) {
      const s = by(n.x, n.y), off = (n.x - s.x) * s.nx + (n.y - s.y) * s.ny, where = `bite of ${n.born}`
      expect(large.some((l) => l.born === n.born && Math.hypot(l.x0 - n.x, l.y0 - n.y) < l.size), where).toBe(true)
      expect(Math.abs(Math.abs(off) - s.beam), where).toBeLessThanOrEqual(4)
      if (n.oy > 0) north++; else south++
      for (const u of [-0.5, 0, 0.5]) for (const v of [0, 0.5, 1]) {
        const px = n.x + n.tx * n.size * N.wide * u + n.ox * n.size * N.deep * v + PAGE.w / 2, py = PAGE.h / 2 - (n.y + n.ty * n.size * N.wide * u + n.oy * n.size * N.deep * v)
        expect(offButton(px, py), where).toBeGreaterThanOrEqual(70)
        expect(offWords(px, py), where).toBeGreaterThanOrEqual(FURROW.lift.words)
        expect(offWalk(px, py), where).toBeGreaterThanOrEqual(LIP.walk / 2)
        expect(byFinish(px, py), where).toBe(false)
      }
    }
    expect(north).toBeGreaterThanOrEqual(2)
    expect(south).toBeGreaterThanOrEqual(2)
  })
})
