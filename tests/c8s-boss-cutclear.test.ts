import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { makeBoss } from '../src/boss/look1/index'
import { viewNow } from '../src/boss/viewof'
import { pages } from '../src/pages'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'
import { CUE, SCENE, setFilmFrame } from '../src/boss/film/cues'
import { finishBeamAt } from '../src/boss/film/beam'
import { barrelAt } from '../src/boss/film/barrel'
import { BARREL } from '../src/boss/film/breaks'
import { LEFT, LEFT_FILM, PIECES, STAYS_FILM, WORDS_FILM, leftLie, leftPlates, staysAt } from '../src/boss/look1/pose'

const beam = finishBeamAt(CUE.GONE - 60)!
const off = (x: number, y: number): { along: number; across: number } => {
  const dx = x - beam.x, dy = y - beam.y
  return { along: dx * Math.cos(beam.aim) + dy * Math.sin(beam.aim), across: -dx * Math.sin(beam.aim) + dy * Math.cos(beam.aim) }
}
const ends = (frame: number): { along: number; across: number }[] => {
  const p = barrelAt(frame)!
  return [-1, 0, 1].map((k) => off(p.x + Math.cos(p.yaw) * BARREL.half * k, p.y + Math.sin(p.yaw) * BARREL.half * k))
}

describe('nothing of the boss lies on the cut the beam leaves', () => {
  it('the beam runs through the button and is no wider than the film keeps clear', () => {
    expect(Math.abs(off(LEFT.x, LEFT.y).across)).toBeLessThan(10)
    for (let f = CUE.FIRE; f <= CUE.GONE; f++) expect(finishBeamAt(f)!.radius, `frame ${f}`).toBeLessThanOrEqual(LEFT_FILM.clear + 0.5)
  })

  it('the torn gun lies outside the beam until the blast throws it clear, and is gone before the beam ends', () => {
    const W = BARREL.blown
    expect(W.at).toBeGreaterThan(CUE.FIRE)
    expect(W.at + W.frames).toBeLessThan(CUE.GONE - 60)
    for (let f = CUE.DOWN; f < W.at; f++) {
      expect(barrelAt(f)!.gone).toBe(false)
      for (const e of ends(f)) expect(Math.abs(e.across) - BARREL.wide, `frame ${f}`).toBeGreaterThan(LEFT_FILM.clear)
    }
    let last = Math.abs(off(barrelAt(W.at)!.x, barrelAt(W.at)!.y).across)
    for (let f = W.at + 1; f <= W.at + W.frames; f++) {
      const p = barrelAt(f)!, now = Math.abs(off(p.x, p.y).across)
      expect(now, `frame ${f}: it flies away from the beam's line`).toBeGreaterThan(last)
      expect(p.gone).toBe(f === W.at + W.frames)
      last = now
    }
    const end = barrelAt(W.at + W.frames)!
    expect(end.x > 1920 || end.y < 0, 'it ends off the page').toBe(true)
    expect(end.z).toBeLessThan(0)
    for (let f = W.at + W.frames; f <= CUE.PRESS; f += 7) expect(barrelAt(f)!.gone).toBe(true)
  })

  it('what is left in the film lies outside the beam on both sides, the live site keeps its own places', () => {
    const sizes = [46, 35, 15, 15]
    leftLie(true).forEach((l, i) => { expect(l[0]).toBeGreaterThan(0); expect(Math.abs(l[1]), `piece ${i}`).toBeGreaterThanOrEqual(LEFT_FILM.clear + sizes[i]!) })
    leftPlates(true).forEach((l, i) => { expect(l[1]).toBeGreaterThan(0); expect(Math.abs(l[2]) + 0.5, `plate ${i}`).toBeGreaterThanOrEqual(LEFT_FILM.clear + 120 * l[4]) })
    expect(leftLie(true).some((l) => l[1] > 0) && leftLie(true).some((l) => l[1] < 0)).toBe(true)
    expect(leftLie(false)).toBe(LEFT.lie)
    expect(leftPlates(false)).toBe(LEFT.plates)
    leftPlates(true).forEach((l, i) => { expect(l[0]).toBe(LEFT.plates[i]![0]); expect(l[4]).toBe(LEFT.plates[i]![4]) })
  })
  it('the thrown pieces that stay keep their live places on the live site', () => {
    expect(staysAt(PIECES.guns[0], false, STAYS_FILM.gun)).toBe(PIECES.guns[0])
    expect(staysAt(PIECES.guns[0], true, STAYS_FILM.gun).to).toBe(STAYS_FILM.gun)
    expect(staysAt(PIECES.bay, true, STAYS_FILM.gun)).toBe(PIECES.bay)
  })

  it('as drawn at 10106: no point of the boss but the button and its rim lies inside the beam, none within 34 px of the box of the words over the button, and nothing lies on the button', () => {
    const stage = new Stage({ mode: 'film', flow: filmFlow('boss'), pages, driver: new ScriptDriver(), film: filmOptions('boss') })
    const boss = makeBoss()
    const v = new THREE.Vector3()
    let done = false, seen = 0, onButton = 0
    const [wx0, wx1, wy0, wy1] = WORDS_FILM.box, W = WORDS_FILM.off
    expect(W).toBeGreaterThanOrEqual(34)
    for (let step = 0; stage.page.id === 'step4' && !done; step++) {
      const fr = SCENE.first + Math.round(stage.time * SCENE.fps)
      setFilmFrame(fr)
      stage.advance(1 / SCENE.fps)
      if (fr !== 10106) continue
      stage.frameAt(stage.time)
      boss.pose(viewNow()!, 0)
      done = true
      boss.object.updateMatrixWorld(true)
      const button = off(LEFT.x, LEFT.y)
      boss.object.traverseVisible((c) => {
        const me = c as THREE.Mesh
        const pos = me.isMesh && !(me as unknown as { isInstancedMesh?: boolean }).isInstancedMesh ? me.geometry.getAttribute('position') : null
        if (!pos) return
        let lo = Infinity, hi = -Infinity, a0 = Infinity, a1 = -Infinity
        let top = -Infinity, x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity
        for (let i = 0; i < pos.count; i++) {
          v.fromBufferAttribute(pos as THREE.BufferAttribute, i).applyMatrix4(me.matrixWorld)
          const at = off(v.x + 960, 540 - v.y)
          lo = Math.min(lo, at.across); hi = Math.max(hi, at.across); a0 = Math.min(a0, at.along); a1 = Math.max(a1, at.along)
          top = Math.max(top, v.z)
          x0 = Math.min(x0, v.x + 960); x1 = Math.max(x1, v.x + 960); y0 = Math.min(y0, 540 - v.y); y1 = Math.max(y1, 540 - v.y)
        }
        if (!isFinite(lo) || hi - lo > 700 || a1 - a0 > 900) return
        seen++
        expect(x1 <= wx0 - W || x0 >= wx1 + W || y1 <= wy0 - W || y0 >= wy1 + W, `a piece on the page from x ${x0.toFixed(0)} to ${x1.toFixed(0)}, y ${y0.toFixed(0)} to ${y1.toFixed(0)} is nearer the words than ${W} px`).toBe(true)
        if (a0 > button.along - 110 && a1 < button.along + 110 && lo > -70 && hi < 70) { onButton++; expect(top, 'no higher than the button itself').toBeLessThanOrEqual(LEFT_FILM.top); return }
        expect(hi < -LEFT_FILM.clear || lo > LEFT_FILM.clear, `a piece from ${a0.toFixed(0)} to ${a1.toFixed(0)} along the beam reaches from ${lo.toFixed(0)} to ${hi.toFixed(0)} across it`).toBe(true)
      })
    }
    expect(done).toBe(true)
    expect(seen).toBeGreaterThan(8)
    expect(onButton).toBeGreaterThan(0)
  })
})
