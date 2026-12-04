import * as THREE from 'three'
import { CUE } from './cues'

export const CAP = { keep: 1, soft: 9, grow: 5, lip: 0.3, lit: 0.8, fade: 0.5, clear: 3, under: 12, from: [0, 0.06], wall: 0.5, edge: [0.3, 0.75] } as const
const ease = (t: number): number => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k) }
export const capLit = (gone: number, after: number, from: number, to: number): number => 1 + CAP.lit * ease((gone - from) / (to - from)) * (1 - ease(after / CAP.fade))
export const CAP_HOLD = { day: 0.81, rise: 0.72, bend: 1.3, from: 44, to: 56 } as const
export function capHeld(frame: number, light: number, own: number): { own: number; mirror: number } {
  const back = ease((frame - CUE.ARRIVAL - CAP_HOLD.from) / (CAP_HOLD.to - CAP_HOLD.from))
  return { own: own + (CAP_HOLD.day + CAP_HOLD.rise * Math.pow(light, CAP_HOLD.bend) - own) * (1 - back), mirror: back }
}
export const CAP_WORD = { up: 20, soft: 0.2 } as const
const wordFoot = new THREE.Vector3(), wordHead = new THREE.Vector3()
export function wordReads(world: THREE.Matrix4, camera: THREE.Camera): number {
  wordFoot.setFromMatrixPosition(world).project(camera)
  wordHead.set(0, CAP_WORD.up, 0).applyMatrix4(world).project(camera)
  const e = camera.projectionMatrix.elements, dx = ((wordHead.x - wordFoot.x) * e[5]!) / e[0]!, dy = wordHead.y - wordFoot.y
  return dy / (Math.hypot(dx, dy) || 1)
}
export const wordShown = (frame: number | null, reads: number): number => (frame === null || frame < CUE.FALL ? 1 : Math.min(1, Math.max(0, (reads + CAP_WORD.soft) / (2 * CAP_WORD.soft))))
export const capNow = { on: { value: 0 }, fx: { value: 0 }, wall: { value: 0 }, deep: { value: 0 }, at: new THREE.Vector3(), long: new THREE.Vector3(1, 0, 0), wide: new THREE.Vector3(0, 1, 0), half: new THREE.Vector3(1, 1, 1) }

const up = new THREE.Vector3()
export function capSet(button: THREE.Object3D | null, w: number, h: number, r: number, tall: number, fx = false, after = 0): void {
  capNow.fx.value = button && fx ? 1 : 0
  capNow.wall.value = button && fx ? 1 - ease(after / CAP.fade) : 0
  if (!button) { capNow.on.value = 0; return }
  button.updateWorldMatrix(true, false)
  button.matrixWorld.extractBasis(capNow.long, capNow.wide, up)
  const sx = capNow.long.length(), sy = capNow.wide.length()
  capNow.at.setFromMatrixPosition(button.matrixWorld).addScaledVector(up, tall)
  capNow.deep.value = tall * up.length()
  capNow.long.divideScalar(sx)
  capNow.wide.divideScalar(sy)
  capNow.half.set((w / 2) * sx, (h / 2) * sy, r * Math.min(sx, sy))
  capNow.on.value = CAP.keep
}

const UNI = /* glsl */ `uniform float uCapOn; uniform float uCapFx; uniform float uCapDeep; uniform vec3 uCapAt; uniform vec3 uCapLong; uniform vec3 uCapWide; uniform vec3 uCapHalf;
float capSdAt(vec3 ray, vec3 up, float down, float least) {
  float den = dot(ray, up);
  vec3 o = uCapAt - up * down;
  float t = abs(den) > 1e-4 ? dot(o - cameraPosition, up) / den : 0.0;
  if (t <= least) return 1e6;
  vec3 hit = cameraPosition + ray * t - o;
  vec2 q = abs(vec2(dot(hit, uCapLong), dot(hit, uCapWide))) - uCapHalf.xy + uCapHalf.z;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uCapHalf.z;
}
float capSd(vec3 w, float least, float deep) {
  vec3 ray = w - cameraPosition;
  vec3 up = cross(uCapLong, uCapWide);
  float d = capSdAt(ray, up, 0.0, least);
  if (deep > 0.0) d = min(d, min(capSdAt(ray, up, deep * 0.5, least), capSdAt(ray, up, deep, least)));
  return d;
}`
export const CAP_GLSL = {
  uni: UNI,
  pars: /* glsl */ `${UNI} varying vec3 vW;`,
  hide: (w: string, fx = false, any = false): string => /* glsl */ `
  if (${fx ? 'uCapFx' : 'uCapOn'} > 0.0 && (${any ? 'true' : 'false'} || dot(${w} - uCapAt, cross(uCapLong, uCapWide)) * sign(dot(cameraPosition - uCapAt, cross(uCapLong, uCapWide))) > -${CAP.under.toFixed(1)})) {
    if (capSd(${w}, 0.0, ${fx ? 'uCapDeep' : '0.0'}) < ${CAP.clear.toFixed(1)}) discard;
  }`,
  cut: /* glsl */ `
  if (uCapOn > 0.0) {
    float capSdV = capSd(vW, 1.0, uCapDeep) - ${CAP.grow.toFixed(1)};
    col = mix(col, vec3(1.7), exp(-max(capSdV, 0.0) / ${CAP.soft.toFixed(1)}) * ${CAP.lip.toFixed(2)} * step(0.0, capSdV));
    alpha *= 1.0 - uCapOn * smoothstep(${CAP.soft.toFixed(1)}, 0.0, capSdV);
  }`
} as const
export const capUniforms = (): Record<string, THREE.IUniform> => ({ uCapOn: capNow.on, uCapFx: capNow.fx, uCapDeep: capNow.deep, uCapAt: { value: capNow.at }, uCapLong: { value: capNow.long }, uCapWide: { value: capNow.wide }, uCapHalf: { value: capNow.half } })

export function capped<T extends THREE.Material>(m: T, fx = false, any = false): T {
  const before = m.onBeforeCompile
  const key = m.customProgramCacheKey
  m.onBeforeCompile = (shader, renderer) => {
    before.call(m, shader, renderer)
    Object.assign(shader.uniforms, capUniforms())
    shader.vertexShader = 'varying vec3 vCapW;\n' + shader.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n\tvec4 capW = vec4( transformed, 1.0 );\n\t#ifdef USE_INSTANCING\n\t\tcapW = instanceMatrix * capW;\n\t#endif\n\tvCapW = ( modelMatrix * capW ).xyz;')
    shader.fragmentShader = `${CAP_GLSL.uni}\nvarying vec3 vCapW;\n` + shader.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>${CAP_GLSL.hide('vCapW', fx, any)}`)
  }
  m.customProgramCacheKey = () => `${key.call(m)}-cap${fx ? 1 : 0}${any ? 1 : 0}`
  return m
}

export function walled<T extends THREE.Material>(m: T): T {
  const before = m.onBeforeCompile
  const key = m.customProgramCacheKey
  m.onBeforeCompile = (shader, renderer) => {
    before.call(m, shader, renderer)
    shader.uniforms.uCapWall = capNow.wall
    shader.vertexShader = 'varying float vCapTop;\n' + shader.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n\tvCapTop = normal.z;')
    shader.fragmentShader = 'uniform float uCapWall;\nvarying float vCapTop;\n' + shader.fragmentShader.replace('#include <opaque_fragment>', `outgoingLight = mix(outgoingLight, (min(totalDiffuse, totalEmissiveRadiance) + totalEmissiveRadiance) * ${CAP.wall.toFixed(2)}, uCapWall * (1.0 - smoothstep(${CAP.edge[0].toFixed(2)}, ${CAP.edge[1].toFixed(2)}, vCapTop)));\n#include <opaque_fragment>`)
  }
  m.customProgramCacheKey = () => `${key.call(m)}-wall`
  return m
}
