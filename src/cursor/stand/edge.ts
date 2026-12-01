import * as THREE from 'three'
import { CUE, filmFrameNow } from '../../boss/film/cues'

// The film's light on the gloves and arms, in the rubber's own shading so that the rubber stays near black. `sky`, from the fight to the fire: the light of the sky lies on the upper side of each limb, strongest at its edge, so that a limb reads as round and an elbow can be seen. `k`: how strong; `band`: how near its own edge a limb has to be seen for it to begin and to be full (0 faces the lens, 1 is the edge); `soft`: the share of it the whole upper side keeps; `round`: the cosines to the sky between which it comes in; `eases`: the frames it takes to come and go. `ball`, while the film's ball is held: its light on the sides that face it. `k`: how strong at the ball; `round`: the cosine to the ball at which it ends; `falls`: in how many radii it falls to a half; `soft`: the share of it a face turned to the lens keeps. `most`: the most it adds, so that a lit palm stays under the white of the arrow's face. The light of the sky gives way as the ball comes: the ball is then the brightest light in the frame.
export const LIMB_LIGHT = {
  sky: { k: 2.4, band: [0.72, 1] as const, soft: 0.03, round: [0, 0.7] as const, tint: [1, 0.93, 0.82] as const, eases: 12 },
  ball: { k: 3.2, most: 0.9, round: -0.1, falls: 2, soft: 0.4, tint: [[0.45, 0.72, 1], [0.92, 0.97, 1]] as const }
} as const

export function edgeLight(frame: number | null): number {
  if (frame === null) return 0
  const e = LIMB_LIGHT.sky.eases
  return Math.min(1, Math.max(0, (frame - CUE.ROUND2) / e)) * Math.min(1, Math.max(0, (CUE.FIRE - frame) / e))
}

const n = (v: number): string => v.toFixed(3)
const v3 = (v: readonly [number, number, number]): string => `vec3(${n(v[0])}, ${n(v[1])}, ${n(v[2])})`

export interface LimbLight { lit(material: THREE.Material): void; on(shape: THREE.BufferGeometry, k: 0 | 1): void; apply(seen: number, ball: { at: THREE.Vector3; r: number; k: number } | null): void }

export function makeLimbLight(): LimbLight {
  const sky = { value: 0 }
  const ball = { value: new THREE.Vector4() }
  const ballK = { value: 0 }
  const S = LIMB_LIGHT.sky
  const B = LIMB_LIGHT.ball
  return {
    lit(material) {
      const before = material.onBeforeCompile
      const key = material.customProgramCacheKey
      material.onBeforeCompile = (shader, renderer) => {
        before.call(material, shader, renderer)
        shader.uniforms.uLitSky = sky
        shader.uniforms.uLitBall = ball
        shader.uniforms.uLitBallK = ballK
        shader.vertexShader = 'attribute float aLit;\nvarying float vLit;\n' + shader.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvLit = aLit;')
        shader.fragmentShader = 'uniform float uLitSky;\nuniform vec4 uLitBall;\nuniform float uLitBallK;\nvarying float vLit;\n' + shader.fragmentShader.replace('#include <opaque_fragment>', `if ( vLit * ( uLitSky + uLitBallK ) > 0.0 ) {
\tvec3 litN = normalize( vNormal );
\tfloat litGraze = 1.0 - clamp( dot( litN, normalize( vViewPosition ) ), 0.0, 1.0 );
\tfloat litUp = smoothstep( ${n(S.round[0])}, ${n(S.round[1])}, dot( litN, normalize( mat3( viewMatrix ) * vec3( 0.0, 0.0, 1.0 ) ) ) );
\toutgoingLight += vLit * uLitSky * ${v3(S.tint)} * litUp * ( ${n(S.soft)} + smoothstep( ${n(S.band[0])}, ${n(S.band[1])}, litGraze ) );
\tvec3 litTo = ( viewMatrix * vec4( uLitBall.xyz, 1.0 ) ).xyz + vViewPosition;
\tfloat litFar = length( litTo ) / max( uLitBall.w, 1e-3 );
\tfloat litOn = min( ${n(B.most)}, uLitBallK * ${n(B.k)} * smoothstep( ${n(B.round)}, 1.0, dot( litN, litTo / max( length( litTo ), 1e-4 ) ) ) * ( ${n(B.soft)} + litGraze * litGraze ) / ( 1.0 + pow( max( 0.0, litFar - 1.0 ) / ${n(B.falls)}, 2.0 ) ) );
\toutgoingLight += vLit * litOn * mix( ${v3(B.tint[0])}, ${v3(B.tint[1])}, min( 1.0, litOn ) );
}
#include <opaque_fragment>`)
      }
      material.customProgramCacheKey = () => key.call(material) + '-lit'
      material.needsUpdate = true
    },
    on(shape, k) {
      shape.setAttribute('aLit', new THREE.BufferAttribute(new Float32Array(shape.getAttribute('position').count).fill(k), 1))
    },
    apply(seen, held) {
      ballK.value = held ? Math.min(1, Math.max(0, held.k)) : 0
      sky.value = S.k * edgeLight(filmFrameNow()) * Math.min(1, Math.max(0, seen)) * (1 - ballK.value)
      if (held) ball.value.set(held.at.x, held.at.y, held.at.z, held.r)
    }
  }
}
