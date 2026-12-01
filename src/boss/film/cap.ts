import * as THREE from 'three'

export const CAP = { keep: 1, soft: 9, grow: 5, lip: 0.3, lit: 0.8, fade: 0.5, clear: 3, under: 12 } as const
const ease = (t: number): number => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k) }
export const capLit = (gone: number, after: number, from: number, to: number): number => 1 + CAP.lit * ease((gone - from) / (to - from)) * (1 - ease(after / CAP.fade))
export const capNow = { on: { value: 0 }, fx: { value: 0 }, at: new THREE.Vector3(), long: new THREE.Vector3(1, 0, 0), wide: new THREE.Vector3(0, 1, 0), half: new THREE.Vector3(1, 1, 1) }

const up = new THREE.Vector3()
export function capSet(button: THREE.Object3D | null, w: number, h: number, r: number, tall: number, fx = false): void {
  capNow.fx.value = button && fx ? 1 : 0
  if (!button) { capNow.on.value = 0; return }
  button.updateWorldMatrix(true, false)
  button.matrixWorld.extractBasis(capNow.long, capNow.wide, up)
  const sx = capNow.long.length(), sy = capNow.wide.length()
  capNow.at.setFromMatrixPosition(button.matrixWorld).addScaledVector(up, tall)
  capNow.long.divideScalar(sx)
  capNow.wide.divideScalar(sy)
  capNow.half.set((w / 2) * sx, (h / 2) * sy, r * Math.min(sx, sy))
  capNow.on.value = CAP.keep
}

const UNI = /* glsl */ `uniform float uCapOn; uniform float uCapFx; uniform vec3 uCapAt; uniform vec3 uCapLong; uniform vec3 uCapWide; uniform vec3 uCapHalf;`
export const CAP_GLSL = {
  uni: UNI,
  pars: /* glsl */ `${UNI} varying vec3 vW;`,
  hide: (w: string, fx = false, any = false): string => /* glsl */ `
  if (${fx ? 'uCapFx' : 'uCapOn'} > 0.0) {
    vec3 capRay = ${w} - cameraPosition;
    vec3 capUp = cross(uCapLong, uCapWide);
    float capDen = dot(capRay, capUp);
    float capT = abs(capDen) > 1e-4 ? dot(uCapAt - cameraPosition, capUp) / capDen : 0.0;
    if (capT > 0.0 && (${any ? 'true' : 'false'} || dot(${w} - uCapAt, capUp) * sign(dot(cameraPosition - uCapAt, capUp)) > -${CAP.under.toFixed(1)})) {
      vec3 capHit = cameraPosition + capRay * capT - uCapAt;
      vec2 capQ = abs(vec2(dot(capHit, uCapLong), dot(capHit, uCapWide))) - uCapHalf.xy + uCapHalf.z;
      if (length(max(capQ, 0.0)) + min(max(capQ.x, capQ.y), 0.0) - uCapHalf.z < ${CAP.clear.toFixed(1)}) discard;
    }
  }`,
  cut: /* glsl */ `
  if (uCapOn > 0.0) {
    vec3 capRay = vW - cameraPosition;
    float capDen = dot(capRay, cross(uCapLong, uCapWide));
    float capT = abs(capDen) > 1e-4 ? dot(uCapAt - cameraPosition, cross(uCapLong, uCapWide)) / capDen : 0.0;
    if (capT > 1.0) {
      vec3 capHit = cameraPosition + capRay * capT - uCapAt;
      vec2 capQ = abs(vec2(dot(capHit, uCapLong), dot(capHit, uCapWide))) - uCapHalf.xy + uCapHalf.z;
      float capSd = length(max(capQ, 0.0)) + min(max(capQ.x, capQ.y), 0.0) - uCapHalf.z - ${CAP.grow.toFixed(1)};
      col = mix(col, vec3(1.7), exp(-max(capSd, 0.0) / ${CAP.soft.toFixed(1)}) * ${CAP.lip.toFixed(2)} * step(0.0, capSd));
      alpha *= 1.0 - uCapOn * smoothstep(${CAP.soft.toFixed(1)}, 0.0, capSd);
    }
  }`
} as const
export const capUniforms = (): Record<string, THREE.IUniform> => ({ uCapOn: capNow.on, uCapFx: capNow.fx, uCapAt: { value: capNow.at }, uCapLong: { value: capNow.long }, uCapWide: { value: capNow.wide }, uCapHalf: { value: capNow.half } })
