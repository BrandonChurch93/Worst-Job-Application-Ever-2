import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { makeBoss } from '../src/boss/look1/index'
import { viewNow } from '../src/boss/viewof'
import { pages } from '../src/pages'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'
import { BLOWS } from '../src/cursor/film/blows'
import { PLACE2, STATE, bossPlaceAt, stateAt } from '../src/boss/film/act'
import { ANSWER, blowSparks, dentsAt, staggerAt, staggerOf, tornAt, blowFile, blowsLast } from '../src/boss/film/blows-answer'
import { CUE, SCENE, setFilmFrame } from '../src/boss/film/cues'
import { FELL, FILM_BREAKS } from '../src/boss/film/breaks'
import { LEFT } from '../src/boss/look1/pose'
import { FALLEN } from '../src/boss/plan'
import { KEEP } from '../src/arena/clear'
import { BODY, bladesAt, feetAt, hullPointAt, hullTopAt, leanAt, reachAt } from '../src/boss/film/top'
import { TALL } from '../src/boss/look1/dread'
import { SPARKS } from '../src/boss/look1/blows'

const mean = (from: number, to: number, of: (f: number) => number): number => { let s = 0; for (let f = from; f < to; f++) s += of(f); return s / (to - from) }

describe('the boss answers the blows of the list and nothing else', () => {
  const first = BLOWS[0]!, last = BLOWS[BLOWS.length - 1]!

  it('the list is in order of its frames and lies inside round two', () => {
    for (let i = 1; i < BLOWS.length; i++) expect(BLOWS[i]!.frame).toBeGreaterThanOrEqual(BLOWS[i - 1]!.frame)
    expect(first.frame).toBeGreaterThanOrEqual(CUE.ROUND2)
    expect(last.frame).toBeLessThan(CUE.FALL)
  })

  it('stands still before the first blow and again once the last has rung out', () => {
    for (const f of [first.frame - 1, last.frame + ANSWER.stagger.rest]) expect(staggerAt(f)).toEqual({ x: 0, y: 0, pitch: 0, roll: 0, helm: 0, dip: 0 })
  })

  it('stands as it stood on the frame a blow lands, is knocked the way the blow travels from the next frame, the forebody thrown up, and is at rest again after', () => {
    BLOWS.forEach((b, i) => {
      for (const v of Object.values(staggerOf(b, i, 0)!)) expect(Math.abs(v)).toBe(0)
      const at = staggerOf(b, i, 1)!
      if ((b.down ?? 0) < 1) expect(at.x * b.from[0] + at.y * b.from[1]).toBeGreaterThan(0)
      if ((b.down ?? 0) > 0) expect(at.dip).toBeGreaterThan(0); else expect(at.pitch).toBeGreaterThan(0)
      expect(staggerOf(b, i, ANSWER.stagger.rest)).toBeNull()
      expect(staggerOf(b, i, -1)).toBeNull()
      for (let age = 0; age < ANSWER.stagger.rest; age++) expect(staggerOf(b, i, age)!.dip).toBeGreaterThanOrEqual(0)
    })
  })

  it('keeps every dent: one more with each blow, none ever gone, none ever cold', () => {
    let had = 0
    for (let f = first.frame - 2; f <= CUE.ARMS; f += 3) {
      const d = dentsAt(f)
      expect(d.length).toBe(BLOWS.filter((b) => b.frame <= f).length)
      expect(d.length).toBeGreaterThanOrEqual(had)
      had = d.length
      for (const w of d) { expect(w.heat).toBeGreaterThanOrEqual(ANSWER.dent.keep); expect(w.heat).toBeLessThanOrEqual(1) }
    }
    expect(had).toBe(BLOWS.length)
  })

  it('flashes for at most three frames and no wider than 40 px, and the sparks are out after their life', () => {
    for (const b of BLOWS.filter((x) => x.frame <= blowsLast())) {
      for (let age = 0; age <= ANSWER.sparks.life + 2; age++) {
        const s = blowSparks(blowFile(b.frame) + age).find((x) => x.index === BLOWS.indexOf(b))
        if (age > ANSWER.sparks.life) { expect(s).toBeUndefined(); continue }
        expect(s).toBeDefined()
        expect(s!.flash).toBeLessThanOrEqual(40)
        if (age >= 3) expect(s!.flash).toBe(0)
        if (b.kind !== 'blast') { expect(s!.flash).toBe(0); if (age < ANSWER.sparks.late) expect(s!.count).toBe(0) }
      }
    }
  })

  it('tears a plate only under the heaviest blows', () => {
    expect(tornAt(CUE.ARMS).length).toBe(BLOWS.filter((b) => b.force >= ANSWER.torn.force).length)
    expect(tornAt(first.frame - 1).length).toBe(0)
  })
})

describe('the body shows how the fight stands', () => {
  it('is full and steady until the third hit', () => {
    for (let f = CUE.FORMED; f < CUE.HIT3; f++) expect(stateAt(f)).toEqual({ lit: 1, sputter: 0, eye: 1, sag: 0 })
  })

  it('flickers after it: mostly lit, dropping out for a few frames at a time', () => {
    let low = 0
    for (let f = CUE.HIT3; f < CUE.VOLLEY; f++) { const s = stateAt(f); expect(s.lit).toBeGreaterThan(0.4); if (s.lit < 0.7) low++ }
    expect(low).toBeGreaterThan(20)
    expect(low).toBeLessThan((CUE.VOLLEY - CUE.HIT3) / 2)
  })

  it('gutters before the fall: darker than the flicker, darker still at the end, the vents coughing', () => {
    const flicker = mean(CUE.HIT3, CUE.VOLLEY, (f) => stateAt(f).lit)
    const early = mean(CUE.VOLLEY, CUE.VOLLEY + 40, (f) => stateAt(f).lit)
    const late = mean(CUE.FALL - 40, CUE.FALL, (f) => stateAt(f).lit)
    expect(early).toBeLessThan(flicker)
    expect(late).toBeLessThan(early)
    expect(mean(CUE.VOLLEY, CUE.FALL, (f) => (stateAt(f).sputter > 0 ? 1 : 0))).toBeGreaterThan(0.08)
  })

  it('dies as a machine: every dark run before the fall lasts four frames or more and is led by a flicker, the last frames stutter, the fall is dark but for two weak strikes', () => {
    const G = STATE.gutter, D = STATE.dead, dark = (f: number): boolean => stateAt(f).lit <= G.low[0]
    let runs = 0
    for (let f = CUE.VOLLEY; f < CUE.FALL - D.lead; f++) {
      if (!dark(f) || dark(f - 1)) continue
      runs++
      let long = 0
      while (dark(f + long)) long++
      expect(long, `run at ${f}`).toBeGreaterThanOrEqual(G.out[0])
      expect(stateAt(f - 1).lit, `led at ${f}`).toBeLessThan(stateAt(f - G.lead - 1).lit)
      if (f + long < CUE.FALL - D.lead) expect(stateAt(f + long).sputter, `cough at ${f + long}`).toBeGreaterThan(0)
    }
    expect(runs).toBeGreaterThanOrEqual(5)
    for (let f = CUE.FALL - D.lead; f < CUE.FALL; f++) { const n = f - CUE.FALL + D.lead; if (n < D.stutter && n % 2 === 0) expect(stateAt(f).lit).toBeGreaterThan(D.low); else expect(stateAt(f).lit).toBe(D.low) }
    let lit = 0
    for (let f = CUE.FALL; f < CUE.DOWN; f++) { const s = stateAt(f).lit; expect(s).toBeLessThanOrEqual(0.5); if (s > D.low) lit++ }
    expect(lit).toBe(D.strikes.reduce((n, k) => n + k[1], 0))
  })

  it('shows it without colour: the eye outlives every lamp and dies before the fall, the body sags a hand and stays down', () => {
    const G = STATE.gutter, D = STATE.dead
    for (let f = CUE.HIT3; f < CUE.FALL - D.eye.length; f++) expect(stateAt(f).eye, `eye at ${f}`).toBeGreaterThanOrEqual(G.eye)
    for (let f = CUE.VOLLEY; f < CUE.FALL; f++) if (stateAt(f).lit <= G.low[0]) { expect(stateAt(f).sag, `sag at ${f}`).toBeGreaterThan(0); if (f < CUE.FALL - 1) expect(stateAt(f).eye).toBeGreaterThan(stateAt(f).lit) }
    let alone = 0
    for (let f = CUE.FALL - D.lead; f < CUE.FALL; f++) if (stateAt(f).lit === D.low && stateAt(f).eye >= G.eye) alone++
    expect(alone).toBeGreaterThanOrEqual(4)
    expect(stateAt(CUE.FALL - 1).eye).toBe(0)
    for (let f = CUE.FALL; f < CUE.ARMS; f++) expect(stateAt(f).eye).toBe(0)
    expect(stateAt(CUE.FALL - 1).sag).toBe(D.sag)
    expect(D.sag).toBeGreaterThanOrEqual(12)
    expect(D.sag).toBeLessThanOrEqual(24)
    for (let f = CUE.FALL - D.lead + 1; f < CUE.FALL; f++) expect(stateAt(f).sag).toBeGreaterThanOrEqual(stateAt(f - 1).sag)
    for (let f = CUE.FORMED; f < CUE.VOLLEY; f++) expect(stateAt(f).sag).toBe(0)
  })
})

describe('where the boss stands in round two', () => {
  it('is the table at its own frames and moves evenly between them', () => {
    for (const [frame, x, y] of PLACE2) { const at = bossPlaceAt(frame); expect([at.x, at.y]).toEqual([x, y]) }
    const a = bossPlaceAt(8899)
    expect(a.x).toBeCloseTo(921, 0)
  })

  it('is thrown in the fall to the place of the press, and the crater of the fall is left clear of the button', () => {
    const fell = bossPlaceAt(CUE.FALL), down = bossPlaceAt(CUE.DOWN), late = bossPlaceAt(CUE.PRESS)
    expect([fell.x, fell.y]).toEqual([FELL.x, FELL.y])
    expect([down.x, down.y]).toEqual([LEFT.x, LEFT.y])
    expect([late.x, late.y]).toEqual([FALLEN.x, FALLEN.y])
    const crater = FILM_BREAKS.find((b) => b.arena === 'fall.0')!
    expect(Math.hypot(crater.x - LEFT.x, crater.y - LEFT.y)).toBeGreaterThan(KEEP.clear)
  })

  it('has a back to stand on and blades that reach, told as they are drawn: the deck beside the long barrel, the barrel along the middle, the helm ahead, standing and knocked', () => {
    expect(BODY.risen).toBe(TALL.rise - TALL.drop)
    expect(BODY.spread).toBe(TALL.spread)
    expect(BODY.legs).toBe(TALL.legs)
    expect(BODY.pitch).toBe(TALL.pitch)
    const heel = BLOWS.findIndex((b) => b.down === 1 && b.frame > CUE.STAGE2)
    const want = [BLOWS[heel]!.frame, BLOWS[heel]!.frame + ANSWER.stagger.peak]
    expect(leanAt(want[0]!).pitch).toBeCloseTo(TALL.pitch, 2)
    expect(leanAt(want[1]!).pitch).toBeGreaterThan(TALL.pitch + 0.2)
    const stage = new Stage({ mode: 'film', flow: filmFlow('boss'), pages, driver: new ScriptDriver(), film: filmOptions('boss') })
    const boss = makeBoss(), ray = new THREE.Raycaster(), read = new Set<number>()
    let seen = 0
    for (let step = 0; stage.page.id === 'step4' && seen < want.length; step++) {
      const fr = SCENE.first + Math.round(stage.time * SCENE.fps)
      setFilmFrame(fr)
      stage.advance(1 / SCENE.fps)
      if (!want.includes(fr) || read.has(fr)) continue
      read.add(fr)
      stage.frameAt(stage.time)
      boss.pose(viewNow()!, 0)
      boss.object.updateMatrixWorld(true)
      const solid: THREE.Object3D[] = []
      boss.object.traverseVisible((o) => {
        const m = o as THREE.Mesh
        if (!m.isMesh || m.name === SPARKS) return
        const mat = m.material as THREE.Material
        if (mat.blending === THREE.AdditiveBlending || (mat.transparent && mat.opacity < 0.9)) return
        mat.side = THREE.DoubleSide
        solid.push(o)
      })
      const drawn = (x: number, y: number): number => { ray.set(new THREE.Vector3(x - 960, 540 - y, 3000), new THREE.Vector3(0, 0, -1)); return ray.intersectObjects(solid, false)[0]?.point.z ?? -1 }
      for (const [fwd, left, up, tol] of [[-90, 0, 189, 12], [-40, 0, 186, 12], [0, 0, 186, 12], [30, 0, 186, 12], [-40, 41, 121, 12], [0, 41, 121, 12], [40, 41, 121, 12], [0, -41, 121, 12], [105, 0, 237, 8], [135, 0, 237, 8], [120, 30, 229, 8], [120, -30, 229, 8]] as const) {
        const q = hullPointAt(fr, fwd, left, up), told = hullTopAt(fr, q[0], q[1]), is = drawn(q[0], q[1])
        expect(told, `frame ${fr} forward ${fwd} left ${left}`).not.toBeNull()
        expect(Math.abs(told! - is), `frame ${fr} forward ${fwd} left ${left}: told ${told}, drawn ${is}`).toBeLessThanOrEqual(tol)
        expect(Math.abs(q[2] - is), `frame ${fr} forward ${fwd} left ${left}: point ${q[2]}, drawn ${is}`).toBeLessThanOrEqual(tol + 4)
      }
      if (seen === 0) {
        const p = new THREE.Vector3(), at = bossPlaceAt(fr)
        let far = 0, high = 0
        for (const o of solid) {
          const pos = (o as THREE.Mesh).geometry.getAttribute('position')
          for (let i = 0; i < pos.count; i++) {
            p.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld)
            high = Math.max(high, p.z)
            if (p.z > 200) far = Math.max(far, Math.hypot(p.x + 960 - at.x, 540 - p.y - at.y))
          }
        }
        const told = reachAt(fr)
        const over = Math.max(...bladesAt(fr).filter((b) => b.tip[2] > 200).map((b) => Math.hypot(b.tip[0] - at.x, b.tip[1] - at.y)))
        expect(Math.abs(over - far), `blades above 200 px reach ${over}, drawn ${far}`).toBeLessThanOrEqual(10)
        expect(told.blades).toBeGreaterThanOrEqual(over)
        expect(Math.abs(told.bladeHigh - high), `blades stand ${told.bladeHigh}, drawn ${high}`).toBeLessThanOrEqual(10)
        expect(bladesAt(fr).length).toBe(17)
      }
      seen++
    }
    setFilmFrame(null)
    expect(seen).toBe(want.length)
    expect([...read]).toEqual(want)
    const f = 9200, at = bossPlaceAt(f), c = Math.cos(at.heading), s = Math.sin(at.heading)
    const to = (fwd: number, left: number): [number, number] => [at.x + fwd * c + left * s, at.y + fwd * s - left * c]
    expect(hullTopAt(f, ...to(0, 80))).toBeNull()
    expect(hullTopAt(f, ...to(-200, 0))).toBeNull()
    for (const foot of feetAt(8900)) { const r = Math.hypot(foot.x - bossPlaceAt(8900).x, foot.y - bossPlaceAt(8900).y); expect(r).toBeGreaterThan(245); expect(r).toBeLessThan(260) }
  }, 240000)
})
