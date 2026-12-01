import { afterEach, describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { makeTube, TONGUE, TONGUE_FILM } from '../src/boss/finish/tube'
import { CUE, setFilmFrame } from '../src/boss/film/cues'

describe('the tongues of the blast by the fallen button, in the film only', () => {
  afterEach(() => { setFilmFrame(null) })

  it('are thinner, white only at the root and weaker where the beam meets him and the lens looks down on them, and as they were on the live site', () => {
    const tube = makeTube()
    const lick = tube.meshes[tube.meshes.length - 1]!.material as THREE.ShaderMaterial
    const beam = { x: 622, y: 707, z: 60, aim: 0.18, open: 1, power: 1, age: 1.2, keep: { x: 960, y: 650 } }
    expect(lick.uniforms.uCalm!.value).toBe(0)
    tube.pose(beam, 1, 1, 340)
    expect(lick.uniforms.uCalm!.value).toBe(0)
    setFilmFrame(CUE.FIRE + 160)
    tube.pose(beam, 1, 1, 340)
    expect(lick.uniforms.uCalm!.value).toBe(1)
    setFilmFrame(null)
    tube.pose(beam, 1, 1, 340)
    expect(lick.uniforms.uCalm!.value).toBe(0)
    expect(lick.vertexShader).toContain(`vNear = uCalm * smoothstep(${TONGUE_FILM.down[0].toFixed(2)}, ${TONGUE_FILM.down[1].toFixed(2)}, viewMatrix[2][2]) * (kind > 1.5 ? 1.0 : kind > 0.5 || uWall <= 0.0 ? 0.0 : 1.0 - smoothstep(uR * ${TONGUE_FILM.near[0].toFixed(1)}, uR * ${TONGUE_FILM.near[1].toFixed(1)}, abs(d0 - uWall)))`)
    expect(lick.vertexShader).toContain(`* mix(1.0, ${TONGUE_FILM.thin.toFixed(2)}, vNear)`)
    expect(lick.fragmentShader).toContain(`max(smoothstep(0.25, 0.42, u), vNear * smoothstep(${TONGUE_FILM.white[0].toFixed(2)}, ${TONGUE_FILM.white[1].toFixed(2)}, u))`)
    expect(lick.fragmentShader).toContain(`* mix(1.0, ${TONGUE_FILM.dim.toFixed(2)}, vNear)`)
    expect(TONGUE_FILM.thin).toBeLessThan(1)
    expect(TONGUE_FILM.dim).toBeLessThan(1)
    expect(TONGUE_FILM.white[1]).toBeLessThan(0.25)
    expect(TONGUE_FILM.near[0]).toBeLessThan(TONGUE_FILM.near[1])
    expect(TONGUE.breaks).toBe(2)
    tube.dispose()
  })
})
