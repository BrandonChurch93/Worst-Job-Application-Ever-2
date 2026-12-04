import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { filmFrameNow } from '../src/boss/film/cues'
import { makeLimbLight } from '../src/cursor/stand/edge'
import { makeStand } from '../src/cursor/stand/figure'
import { POSES, at, type StandPose } from '../src/cursor/stand/rig'
import { driveHero, heroPose, plainArrow } from '../src/cursor/stand/state'

const shape = (o: THREE.Object3D): string => {
  const out: string[] = []
  o.traverse((x) => {
    const m = x as THREE.Mesh
    if (!m.isMesh || !m.visible) return
    let seen = true
    for (let q: THREE.Object3D | null = m; q; q = q.parent) seen = seen && q.visible
    if (!seen) return
    const p = m.geometry.getAttribute('position')
    let sum = 0
    for (let i = 0; i < p.count; i++) sum += p.getX(i) * 1.1 + p.getY(i) * 1.3 + p.getZ(i) * 1.7 + i * 1e-3 * p.getX(i)
    out.push(`${p.count}:${sum.toFixed(3)}`)
  })
  return out.join('|')
}

const drawn = (p: StandPose): string => {
  const s = makeStand()
  s.apply(p, 1)
  const v = shape(s.object)
  s.dispose()
  return v
}

const seenMeshes = (o: THREE.Object3D): number => {
  let n = 0
  o.traverse((x) => {
    const m = x as THREE.Mesh
    if (!m.isMesh) return
    let seen = true
    for (let q: THREE.Object3D | null = m; q; q = q.parent) seen = seen && q.visible
    if (seen) n++
  })
  return n
}

const grip: StandPose = { ...at(POSES.ready, 400, 500), grip: [1, 1] }

describe('his body driven from a state', () => {
  it('no film frame is set here', () => {
    expect(filmFrameNow()).toBeNull()
  })

  it('the fist left out draws the open grip outside the film, as before', () => {
    expect(drawn(grip)).toBe(drawn({ ...grip, fist: 0 }))
  })

  it('the fist given as 1 closes the hands with no film frame', () => {
    expect(drawn({ ...grip, fist: 1 })).not.toBe(drawn({ ...grip, fist: 0 }))
  })

  it('the state hands its fist and its light to the pose and changes nothing else', () => {
    const p = heroPose({ pose: grip, fist: 1, edge: 0.5 })
    expect(p.fist).toBe(1)
    expect(p.edge).toBe(0.5)
    expect({ ...p, fist: undefined, edge: undefined }).toEqual({ ...grip, fist: undefined, edge: undefined })
    const a = makeStand()
    driveHero(a, { pose: grip, fist: 1, edge: 0 }, 1)
    expect(shape(a.object)).toBe(drawn({ ...grip, fist: 1 }))
    a.dispose()
  })

  it('the same state draws the same body whatever was drawn before it', () => {
    const a = makeStand()
    driveHero(a, { pose: at(POSES.lying, 100, 100), fist: 0, edge: 0 }, 1)
    driveHero(a, { pose: grip, fist: 1, edge: 1 }, 2)
    const b = makeStand()
    driveHero(b, { pose: grip, fist: 1, edge: 1 }, 2)
    expect(shape(a.object)).toBe(shape(b.object))
    a.dispose()
    b.dispose()
  })

  it('the plain arrow shows no hose, shoe or glove, and fewer pieces than the standing figure', () => {
    const a = makeStand()
    driveHero(a, plainArrow(300, 400, 20, 0.6), 1)
    const plain = seenMeshes(a.object)
    driveHero(a, { pose: grip, fist: 0, edge: 0 }, 2)
    const whole = seenMeshes(a.object)
    expect(plain).toBeGreaterThan(0)
    expect(plain).toBeLessThan(whole)
    a.dispose()
  })

  it('the plain arrow is placed and turned by its state', () => {
    const s = plainArrow(300, 400, 20, 0.6)
    expect([s.pose.x, s.pose.y, s.pose.ground, s.pose.lean, s.pose.legs, s.pose.arms, s.pose.rise]).toEqual([300, 400, 20, 0.6, 0, 0, 0])
    expect(drawn(heroPose(s))).not.toBe(drawn(heroPose(plainArrow(300, 400, 20, 0))))
  })

  it('one arm can be out while the other is held at its least share', () => {
    const one = drawn({ ...grip, each: [1, 0] })
    expect(one).not.toBe(drawn(grip))
    expect(one).not.toBe(drawn({ ...grip, each: [0, 1] }))
  })

  it('the light of the sky on his limbs is the state when given and none outside the film when left out', () => {
    const light = makeLimbLight()
    const m = new THREE.MeshStandardMaterial()
    light.lit(m)
    const shader = { uniforms: {} as Record<string, { value: number }>, vertexShader: '#include <common>\n#include <begin_vertex>', fragmentShader: '#include <common>\n#include <opaque_fragment>' }
    m.onBeforeCompile(shader as unknown as THREE.WebGLProgramParametersWithUniforms, null as unknown as THREE.WebGLRenderer)
    const sky = shader.uniforms.uLitSky!
    light.apply(1, null, 0, [20, 20])
    expect(sky.value).toBe(0)
    light.edge(1)
    light.apply(1, null, 0, [20, 20])
    const full = sky.value
    expect(full).toBeGreaterThan(0)
    light.edge(0.5)
    light.apply(1, null, 0, [20, 20])
    expect(sky.value).toBeCloseTo(full / 2, 6)
    light.edge(0)
    light.apply(1, null, 0, [20, 20])
    expect(sky.value).toBe(0)
    light.edge(1)
    light.edge(undefined)
    light.apply(1, null, 0, [20, 20])
    expect(sky.value).toBe(0)
  })
})
