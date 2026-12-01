import { afterEach, describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { makeBoss } from '../src/boss/look1/index'
import { lookKit } from '../src/boss/look1/kit'
import { viewNow } from '../src/boss/viewof'
import { pages } from '../src/pages'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'
import { CUE, SCENE, setFilmFrame } from '../src/boss/film/cues'
import { CAP, capNow } from '../src/boss/film/cap'

type Hook = (shader: { uniforms: Record<string, unknown>; vertexShader: string; fragmentShader: string }, renderer: unknown) => void
const built = (m: THREE.Material): { uniforms: Record<string, unknown>; vertexShader: string; fragmentShader: string } => {
  const shader = { uniforms: {} as Record<string, unknown>, vertexShader: '#include <common>\n#include <begin_vertex>\n#include <project_vertex>', fragmentShader: '#include <common>\n#include <clipping_planes_fragment>\n#include <color_fragment>\n#include <emissivemap_fragment>' }
  ;(m.onBeforeCompile as unknown as Hook).call(m, shader, null)
  return shader
}
const ON = 'if (uCapOn > 0.0)'
const FX = 'if (uCapFx > 0.0)'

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
    expect(built(pools.get(40)!).fragmentShader).toContain(`${FX} {`)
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
})
