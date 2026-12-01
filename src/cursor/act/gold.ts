import * as THREE from 'three'
import { roomDimNow, roomLightNow } from '../../arena/roomlight'
import type { CursorPose } from '../body'
import { OUTLINE, OUTLINE_BOX, UNIT } from '../contract'
import { CENTRE } from './pain'

// The gold the arrow carries after the power-up: a rim round its outline and a streak behind it when it dashes. Before it, in the film's dark room, the rim is pale. Made only when a pose asks for it.
export const GOLD = { wide: 1.5, soft: 1.7, reach: 14, fly: [0.7, 1.6] as const, halo: [0.6, 0.95] as const, under: 1.5, streak: 22, colour: [1.0, 0.56, 0.1] as const, hot: [1.0, 0.82, 0.45] as const, add: 0.8, pale: [0.8, 0.9, 1.0] as const, dusk: 1, shadeless: 0.5, dash: 0.85 } as const

const SPANS = OUTLINE.map((a, i) => { const b = OUTLINE[(i + 1) % OUTLINE.length]!; return '        d = min(d, span(vIn, vec2(' + a[0].toFixed(2) + ', ' + a[1].toFixed(2) + '), vec2(' + b[0].toFixed(2) + ', ' + b[1].toFixed(2) + ')));' }).join('\n')

function rimStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, fog: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: { uK: { value: 0 }, uAdd: { value: 0 }, uHalo: { value: GOLD.halo[0] }, uWide: { value: GOLD.wide }, uSoft: { value: GOLD.soft }, uA: { value: new THREE.Color(GOLD.colour[0], GOLD.colour[1], GOLD.colour[2]) }, uB: { value: new THREE.Color(GOLD.hot[0], GOLD.hot[1], GOLD.hot[2]) } },
    vertexShader: /* glsl */ `
      varying vec2 vIn;
      void main() { vIn = vec2(position.x, -position.y) / ${UNIT.toFixed(5)}; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uK; uniform float uAdd; uniform float uHalo; uniform float uWide; uniform float uSoft; uniform vec3 uA; uniform vec3 uB;
      varying vec2 vIn;
      float span(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a; vec2 ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)); }
      void main() {
        float d = 1000.0;
${SPANS}
        float core = 1.0 - smoothstep(uWide * 0.55, uWide, d);
        float glow = exp(-max(0.0, d - uWide * 0.5) / uSoft);
        float a = uK * max(core, glow * uHalo);
        gl_FragColor = vec4(mix(uA, uB, core * 0.55) * a, a * (1.0 - uAdd));
      }`
  })
}

export interface Gold { root: THREE.Group; apply(c: CursorPose, turn: number): void; dispose(): void }

export function makeGold(): Gold {
  const root = new THREE.Group()
  const turned = new THREE.Group()
  const reach = GOLD.reach * UNIT
  const sheet = new THREE.PlaneGeometry(OUTLINE_BOX.w * UNIT + 2 * reach, OUTLINE_BOX.h * UNIT + 2 * reach)
  sheet.translate((OUTLINE_BOX.w * UNIT) / 2, (-OUTLINE_BOX.h * UNIT) / 2, 0)
  const rimMade = rimStuff()
  const rim = new THREE.Mesh(sheet, rimMade)
  rim.position.z = -GOLD.under
  turned.add(rim)
  const tail = new THREE.BufferGeometry()
  const cuts = 8
  const pos: number[] = []
  const col: number[] = []
  const idx: number[] = []
  for (let i = 0; i <= cuts; i++) {
    const u = i / cuts
    const w = 0.5 * (1 - u) ** 0.7
    pos.push(u, w, 0, u, -w, 0)
    const a = (1 - u) ** 1.6
    col.push(a, a, a, 1, a, a, a, 1)
    if (i < cuts) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
  }
  tail.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  tail.setAttribute('color', new THREE.Float32BufferAttribute(col, 4))
  tail.setIndex(idx)
  const streakStuff = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, fog: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: { uK: { value: 0 }, uAdd: { value: 0 }, uA: { value: new THREE.Color(GOLD.colour[0], GOLD.colour[1], GOLD.colour[2]) }, uB: { value: new THREE.Color(GOLD.hot[0], GOLD.hot[1], GOLD.hot[2]) } },
    vertexShader: /* glsl */ `
      attribute vec4 color; varying float vA; varying float vS;
      void main() { vA = color.r; vS = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uK; uniform float uAdd; uniform vec3 uA; uniform vec3 uB; varying float vA; varying float vS;
      void main() { float a = uK * vA * (1.0 - smoothstep(0.08, 0.5, abs(vS))); gl_FragColor = vec4(mix(uA, uB, vA * (1.0 - smoothstep(0.0, 0.2, abs(vS)))) * a, a * (1.0 - uAdd)); }`
  })
  const streak = new THREE.Mesh(tail, streakStuff)
  streak.frustumCulled = false
  streak.position.z = -GOLD.under - 0.4
  root.add(streak, turned)
  root.visible = false
  return {
    root,
    apply(c, turn) {
      const n = c.pain
      const gold = n ? n.gold : 0
      const k = n ? Math.max(gold, GOLD.dusk * (1 - roomDimNow())) : 0
      root.visible = k > 0.004
      if (!n || !root.visible) return
      turned.rotation.set(0, 0, turn)
      const g = gold / k
      const dash = n.streak ? Math.min(1, Math.hypot(n.streak[0], n.streak[1]) / 40) : 0
      rimMade.uniforms.uK!.value = k * (1 - GOLD.dash * dash * (1 - g))
      rimMade.uniforms.uAdd!.value = GOLD.add * g
      rimMade.uniforms.uA!.value.setRGB(GOLD.pale[0] + (GOLD.colour[0] - GOLD.pale[0]) * g, GOLD.pale[1] + (GOLD.colour[1] - GOLD.pale[1]) * g, GOLD.pale[2] + (GOLD.colour[2] - GOLD.pale[2]) * g)
      rimMade.uniforms.uB!.value.setRGB(1 + (GOLD.hot[0] - 1) * g, 1 + (GOLD.hot[1] - 1) * g, 1 + (GOLD.hot[2] - 1) * g)
      rimMade.uniforms.uHalo!.value = GOLD.halo[0] + (GOLD.halo[1] - GOLD.halo[0]) * roomLightNow()
      rimMade.uniforms.uWide!.value = GOLD.wide * (1 + GOLD.fly[0] * g)
      rimMade.uniforms.uSoft!.value = GOLD.soft * (1 + GOLD.fly[1] * g)
      const s = n.streak
      streak.visible = s !== null
      if (!s) return
      const long = Math.hypot(s[0], s[1])
      const a = c.lean + c.spin
      streak.position.x = CENTRE[0] * Math.cos(a) - CENTRE[1] * Math.sin(a)
      streak.position.y = -(CENTRE[0] * Math.sin(a) + CENTRE[1] * Math.cos(a))
      streak.rotation.set(0, 0, Math.atan2(-s[1], s[0]))
      streak.scale.set(long, GOLD.streak, 1)
      streakStuff.uniforms.uK!.value = Math.min(1, long / 60) * k
      streakStuff.uniforms.uAdd!.value = GOLD.add * g
      streakStuff.uniforms.uA!.value.copy(rimMade.uniforms.uA!.value)
      streakStuff.uniforms.uB!.value.copy(rimMade.uniforms.uB!.value)
    },
    dispose() {
      sheet.dispose()
      rimMade.dispose()
      tail.dispose()
      streakStuff.dispose()
    }
  }
}
