import { afterEach, describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { makeBoss } from '../src/boss/look1/index'
import { lookKit } from '../src/boss/look1/kit'
import { viewNow } from '../src/boss/viewof'
import { pages } from '../src/pages'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'
import { CUE, SCENE, setFilmFrame } from '../src/boss/film/cues'
import { CAP, capNow } from '../src/boss/film/cap'
import { outOf, SOOTED } from '../src/boss/look1/fx'
import { SIZE, WORDS_FILM } from '../src/boss/look1/pose'

type Hook = (shader: { uniforms: Record<string, unknown>; vertexShader: string; fragmentShader: string }, renderer: unknown) => void
const built = (m: THREE.Material): { uniforms: Record<string, unknown>; vertexShader: string; fragmentShader: string } => {
  const shader = { uniforms: {} as Record<string, unknown>, vertexShader: '#include <common>\n#include <begin_vertex>\n#include <project_vertex>', fragmentShader: '#include <common>\n#include <clipping_planes_fragment>\n#include <color_fragment>\n#include <emissivemap_fragment>\n#include <opaque_fragment>' }
  ;(m.onBeforeCompile as unknown as Hook).call(m, shader, null)
  return shader
}
const ON = 'if (uCapOn > 0.0 &&'
const FX = 'if (uCapFx > 0.0 &&'

describe('nothing of the boss is drawn over the cap while the beam burns, in the film only', () => {
  afterEach(() => { setFilmFrame(null) })

  it('cuts the charred and torn metal and the dark twin where the lens looks through them onto the cap, and leaves the rim and the button alone', () => {
    const kit = lookKit()
    for (const m of [kit.scorched, kit.torn, kit.inBeam, kit.cold, ...kit.heated]) {
      const s = built(m)
      expect(s.fragmentShader).toContain(ON)
      expect(s.fragmentShader).toContain('discard')
      expect(s.fragmentShader).toContain(`< ${CAP.clear.toFixed(1)}`)
      expect(s.vertexShader).toContain('vCapW')
      expect(s.uniforms.uCapOn).toBe(capNow.on)
    }
    for (const m of [kit.rimChar, kit.button, kit.pin, kit.hull, kit.under]) expect(built(m).fragmentShader).not.toContain('uCapOn')
    expect(kit.through.fragmentShader).toContain(ON)
    expect(kit.through.uniforms.uCapOn).toBe(capNow.on)
    expect(kit.throughRim.fragmentShader).not.toContain('uCapOn')
    expect(kit.kept.fragmentShader).not.toContain('uCapOn')
    expect(new Set([built(kit.scorched), built(kit.rimChar)].map((s) => s.fragmentShader)).size).toBe(2)
    expect(kit.scorched.customProgramCacheKey()).not.toBe(kit.rimChar.customProgramCacheKey())
  })

  it('gives the rim its own metal and its own twin, and keeps the soot off the cap and the sparks from in front of it', () => {
    const boss = makeBoss()
    const kit = lookKit()
    let rims = 0
    const pools = new Map<number, THREE.Material>()
    boss.object.traverse((c) => {
      const me = c as THREE.Mesh
      if (!me.isMesh) return
      if (me.material === kit.rimChar) { rims++; expect(me.children.some((t) => (t as THREE.Mesh).material === kit.throughRim)).toBe(true) }
      if ((c as THREE.InstancedMesh).isInstancedMesh && [40, 50, 51, 52].includes(c.renderOrder)) pools.set(c.renderOrder, me.material as THREE.Material)
    })
    expect(rims).toBe(1)
    expect([...pools.keys()].sort()).toEqual([40, 50, 51, 52])
    expect(built(pools.get(40)!).fragmentShader).toContain(FX)
    expect(built(pools.get(40)!).fragmentShader).toContain('(true ||')
    for (const n of [50, 51, 52]) {
      const s = built(pools.get(n)!).fragmentShader
      expect(s).toContain(FX)
      expect(s).toContain('(false ||')
      expect(s).not.toContain('uCapOn >')
    }
  })

  it('switches the cut on in the film only, and the cut of soot and sparks only once the beam has reached the boss', () => {
    const want = [CUE.STAGE2, CUE.FIRE - 1, CUE.FIRE + 30, CUE.FIRE + 152, CUE.GONE + 60]
    const stage = new Stage({ mode: 'film', flow: filmFlow('boss'), pages, driver: new ScriptDriver(), film: filmOptions('boss') })
    const boss = makeBoss()
    const seen = new Set<number>()
    for (let step = 0; stage.page.id === 'step4' && seen.size < want.length; step++) {
      const fr = SCENE.first + Math.round(stage.time * SCENE.fps)
      setFilmFrame(fr)
      stage.advance(1 / SCENE.fps)
      if (!want.includes(fr) || seen.has(fr)) continue
      stage.frameAt(stage.time)
      boss.pose(viewNow()!, 0)
      seen.add(fr)
      expect(capNow.on.value, `frame ${fr}`).toBe(CAP.keep)
      expect(capNow.fx.value, `frame ${fr}`).toBe(fr >= CUE.FIRE + 30 ? 1 : 0)
      if (fr === CUE.FIRE + 152) {
        setFilmFrame(null)
        boss.pose(viewNow()!, 0)
        expect(capNow.on.value).toBe(0)
        expect(capNow.fx.value).toBe(0)
        setFilmFrame(fr)
      }
    }
    expect(seen.size).toBe(want.length)
  })

  it('cuts the shards of the shield over the cap and leaves the standing glass alone, and cuts sparks and tube over the side wall too', () => {
    const boss = makeBoss()
    const kit = lookKit()
    const s = built(kit.glassShard)
    expect(s.fragmentShader).toContain(FX)
    expect(s.fragmentShader).toContain('uCapDeep) <')
    expect(s.uniforms.uCapFx).toBe(capNow.fx)
    expect(s.uniforms.uCapDeep).toBe(capNow.deep)
    expect(built(kit.glassEdge).fragmentShader).not.toContain('uCapFx')
    expect(built(kit.scorched).fragmentShader).toContain('0.0) <')
    let shards = 0
    boss.object.traverse((c) => {
      const im = c as THREE.InstancedMesh
      if (!im.isInstancedMesh) return
      expect(im.material).not.toBe(kit.glassEdge)
      if (im.material === kit.glassShard) shards++
    })
    expect(shards).toBe(1)
  })

  it('shades the side wall of the button from its own light while the beam burns, and nowhere else', () => {
    const kit = lookKit()
    const s = built(kit.button)
    expect(s.uniforms.uCapWall).toBe(capNow.wall)
    expect(s.fragmentShader).toContain('uCapWall * (1.0 - smoothstep(')
    expect(s.fragmentShader).toContain(`* ${CAP.wall.toFixed(2)}`)
    expect(s.vertexShader).toContain('vCapTop = normal.z')
    expect(CAP.wall).toBeLessThan(1)
    expect(built(kit.rimChar).fragmentShader).not.toContain('uCapWall')
  })

  it('keeps the flat twin of the button out of the film, darkens the chips from the blast on, and keeps them off the words', () => {
    const want = [CUE.FIRE - 1, CUE.FIRE + 30, CUE.FIRE + 97, CUE.GONE, CUE.GONE + 60, 10166, 10250, 10310]
    const stage = new Stage({ mode: 'film', flow: filmFlow('boss'), pages, driver: new ScriptDriver(), film: filmOptions('boss') })
    const boss = makeBoss()
    const kit = lookKit()
    const seen = new Set<number>()
    const m4 = new THREE.Matrix4(), v = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), c = new THREE.Color()
    const [x0, x1, y0, y1] = WORDS_FILM.box
    let twins = 0, chips = 0
    for (let step = 0; stage.page.id === 'step4' && seen.size < want.length; step++) {
      const fr = SCENE.first + Math.round(stage.time * SCENE.fps)
      setFilmFrame(fr)
      stage.advance(1 / SCENE.fps)
      if (!want.includes(fr) || seen.has(fr)) continue
      stage.frameAt(stage.time)
      boss.pose(viewNow()!, 0)
      seen.add(fr)
      expect(capNow.wall.value, `frame ${fr}`).toBe(fr >= CUE.FIRE + 30 && fr <= CUE.GONE ? 1 : 0)
      boss.object.updateMatrixWorld(true)
      boss.object.traverse((o) => {
        const me = o as THREE.Mesh
        if (me.isMesh && me.material === kit.kept) { twins++; expect(me.visible, `frame ${fr}`).toBe(false) }
        const im = o as THREE.InstancedMesh
        if (!im.isInstancedMesh) return
        if (im.material === kit.ceramic) for (let i = 0; i < im.count; i++) {
          im.getColorAt(i, c)
          if (fr < CUE.FIRE) expect(c.r, `frame ${fr}`).toBe(1)
          if (fr >= CUE.FIRE + 97) expect(c.r, `frame ${fr}`).toBeCloseTo(SOOTED.chunks, 5)
          if (fr < 10166) continue
          chips++
          im.getMatrixAt(i, m4)
          m4.premultiply(im.matrixWorld).decompose(v, q, sc)
          const px = v.x + 960, py = 540 - v.y
          expect(px > x0 - WORDS_FILM.off && px < x1 + WORDS_FILM.off && py > y0 - WORDS_FILM.off && py < y1 + WORDS_FILM.off, `frame ${fr} chip at ${px.toFixed(0)}, ${py.toFixed(0)}`).toBe(false)
          expect(Math.abs(px - 960) < SIZE.button.w / 2 + CAP.clear && Math.abs(py - 650) < SIZE.button.h / 2 + CAP.clear, `frame ${fr} chip in the body of the button at ${px.toFixed(0)}, ${py.toFixed(0)}`).toBe(false)
        }
      })
    }
    expect(seen.size).toBe(want.length)
    expect(twins).toBeGreaterThan(0)
    expect(chips).toBeGreaterThan(0)
    expect(SOOTED.chunks).toBeLessThanOrEqual(0.15)
    expect(outOf(300, 0, 1, 0, 4, 0, -110)).toBe(0)
    expect(outOf(80, -110, 1, 0, 4, 0, -110)).toBeCloseTo(SIZE.button.w / 2 + 4 - 80, 6)
    expect(outOf(0, -100, 0, -1, 4, 0, -110)).toBeCloseTo(SIZE.button.h / 2 + 4 + 10, 6)
  })

  it('lets no solid piece of him lie in or on the outline of the fallen button on any frame from one after GONE to the end of the scene', () => {
    const stage = new Stage({ mode: 'film', flow: filmFlow('boss'), pages, driver: new ScriptDriver(), film: filmOptions('boss') })
    const boss = makeBoss()
    const kit = lookKit()
    const own = new Set<THREE.Material>([kit.button, kit.rimChar, kit.pin])
    const hw = SIZE.button.w / 2, hh = SIZE.button.h / 2, by = 540 - 650
    const seen = new Set<number>()
    const m4 = new THREE.Matrix4(), v = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), box = new THREE.Box3()
    let looked = 0, word = 0
    for (let step = 0; stage.page.id === 'step4'; step++) {
      const fr = SCENE.first + Math.round(stage.time * SCENE.fps)
      if (fr > SCENE.last) break
      setFilmFrame(fr)
      stage.advance(1 / SCENE.fps)
      if (fr <= CUE.GONE || seen.has(fr)) continue
      stage.frameAt(stage.time)
      boss.pose(viewNow()!, 0)
      seen.add(fr)
      boss.object.updateMatrixWorld(true)
      boss.object.traverse((o) => {
        for (let up: THREE.Object3D | null = o; up; up = up.parent) if (!up.visible) return
        const im = o as THREE.InstancedMesh, me = o as THREE.Mesh
        if (!me.isMesh || me.renderOrder >= 39) return
        if (im.isInstancedMesh) {
          for (let i = 0; i < im.count; i++) {
            im.getMatrixAt(i, m4)
            m4.premultiply(im.matrixWorld).decompose(v, q, sc)
            const r = 0.5 * Math.max(sc.x, sc.y)
            if (r < 1e-4) continue
            looked++
            expect(Math.abs(v.x) < hw + r && Math.abs(v.y - by) < hh + r, `frame ${fr} a bit of the pool of order ${im.renderOrder} at page ${(v.x + 960).toFixed(0)}, ${(540 - v.y).toFixed(0)}`).toBe(false)
          }
          return
        }
        if (!me.geometry.boundingBox) me.geometry.computeBoundingBox()
        box.copy(me.geometry.boundingBox!).applyMatrix4(me.matrixWorld)
        const on = box.min.x < hw && box.max.x > -hw && box.min.y < by + hh && box.max.y > by - hh
        if (own.has(me.material as THREE.Material)) return
        box.getCenter(v)
        if (on && Math.hypot(v.x, v.y - by) < 3 && box.max.x - box.min.x < SIZE.button.w) { word++; return }
        looked++
        expect(on, `frame ${fr} a part at page ${(v.x + 960).toFixed(0)}, ${(540 - v.y).toFixed(0)}`).toBe(false)
      })
    }
    expect(seen.size).toBe(SCENE.last - CUE.GONE)
    expect(word).toBe(seen.size)
    expect(looked).toBeGreaterThan(seen.size * 20)
  })
})
