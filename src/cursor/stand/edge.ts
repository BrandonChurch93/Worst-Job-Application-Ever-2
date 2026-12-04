import * as THREE from 'three'
import { CUE, filmFrameNow } from '../../boss/film/cues'
import { HAND } from '../act/arms'

// The film's light on the gloves and arms, in the rubber's own shading so that the rubber stays near black. `sky`, from the fight to the fire: the light of the sky lies on the upper side of each limb, strongest at its edge, so that a limb reads as round and an elbow can be seen. `k`: how strong; `band`: how near its own edge a limb has to be seen for it to begin and to be full (0 faces the lens, 1 is the edge); `soft`: the share of it the whole upper side keeps; `round`: the cosines to the sky between which it comes in; `eases`: the frames it takes to come and go. `ball`, while the film's ball is held and while its beam burns: its light on the palms and the inner sides of the fingers, strongest nearest the ball. `k`: how strong at the ball; `round`: the cosine to the ball at which it ends; `falls`: in how many radii it falls to a half; `soft`: the share of it a face turned to the lens keeps; `most`: the most it adds, so that a lit palm stays under the white of the arrow's face; `arm`: the share of it the hoses take, so that no wrist or forearm goes pale; `rim`: a thin cool line round each piece of a glove where it turns away from the lens, so that each finger and the back of the hand have an outline against the dark behind them: how strong, and the power of its fall from the edge inward. The light of the sky gives way as the ball comes: the ball is then the brightest light in the frame. `fist`, on a glove that is the film's fist: a soft grey sheen from the sky on the top of each finger roll and the thumb (`k`, `round`, `tint`; `lens`: how far it leans to the lens), the sky's edge line kept to the share `line`, and a warm line (`hot`, `warm`) only on the edge that faces the lava (`from`). `low`: how high a fist is over the ground under his feet, in the figure's plane, where that sheen begins and where it is whole: a fist set down on the floor keeps none of it, so that it stays as black as a shoe beside it and is not read as a pale foot.
export const LIMB_LIGHT = {
  sky: { k: 2.4, band: [0.72, 1] as const, soft: 0.03, round: [0, 0.7] as const, tint: [1, 0.93, 0.82] as const, eases: 12, plate: [1, 0.7, 0.98] as const },
  fist: { k: 0.11, round: [0.5, 1] as const, lens: 0.45, tint: [0.86, 0.88, 0.94] as const, line: 0.25, hot: 0.9, from: [0.35, 0, -0.94] as const, warm: [1, 0.66, 0.38] as const, low: [6, 11] as const },
  ball: { k: 2, most: 0.5, round: 0.2, falls: 1.6, soft: 0.85, arm: 0, rim: 0.8, edge: 2.5, flat: [0.3, 7] as const, cool: [0.5, 0.72, 1] as const, tint: [[0.1, 0.32, 1], [0.5, 0.75, 1]] as const }
} as const

export const PLATE_LIGHT: { k: number; way: [number, number]; tint: [number, number, number]; each: [number, number] } = { k: 0, way: [1, 0], tint: [1, 0.55, 0.2], each: [1, 1] }

export function edgeLight(frame: number | null): number {
  if (frame === null) return 0
  const e = LIMB_LIGHT.sky.eases
  return Math.min(1, Math.max(0, (frame - CUE.ROUND2) / e)) * Math.min(1, Math.max(0, (CUE.FIRE - frame) / e))
}

const n = (v: number): string => v.toFixed(3)
const up = (y: number): number => {
  const t = Math.min(1, Math.max(0, (y - LIMB_LIGHT.fist.low[0]) / (LIMB_LIGHT.fist.low[1] - LIMB_LIGHT.fist.low[0])))
  return t * t * (3 - 2 * t)
}
const v3 = (v: readonly [number, number, number]): string => `vec3(${n(v[0])}, ${n(v[1])}, ${n(v[2])})`

export interface LimbLight { lit(material: THREE.Material): void; on(shape: THREE.BufferGeometry, k: 0 | 1 | 2 | 3): void; apply(seen: number, ball: { at: THREE.Vector3; r: number; k: number } | null, shut?: number, high?: readonly [number, number]): void; edge(k?: number): void }

export function makeLimbLight(): LimbLight {
  const sky = { value: 0 }
  let given: number | undefined
  const ball = { value: new THREE.Vector4() }
  const ballK = { value: 0 }
  const fist = { value: 0 }
  const fistHigh = { value: new THREE.Vector2(1, 1) }
  const plate = { value: new THREE.Vector3() }
  const plateTint = { value: new THREE.Vector3() }
  const plateEach = { value: new THREE.Vector2() }
  const S = LIMB_LIGHT.sky
  const B = LIMB_LIGHT.ball
  const F = LIMB_LIGHT.fist
  return {
    lit(material) {
      const before = material.onBeforeCompile
      const key = material.customProgramCacheKey
      material.onBeforeCompile = (shader, renderer) => {
        before.call(material, shader, renderer)
        shader.uniforms.uLitSky = sky
        shader.uniforms.uLitBall = ball
        shader.uniforms.uLitBallK = ballK
        shader.uniforms.uLitFist = fist
        shader.uniforms.uLitFistHigh = fistHigh
        shader.uniforms.uLitPlate = plate
        shader.uniforms.uLitPlateTint = plateTint
        shader.uniforms.uLitPlateEach = plateEach
        shader.vertexShader = 'attribute float aLit;\nvarying float vLit;\nvarying float vLitSlot;\n' + shader.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>\nvLit = aLit;\nvLitSlot = float( gl_InstanceID ) >= ( aLit > 2.5 ? 1.0 : ${n(HAND.joints)} ) ? 1.0 : 0.0;`)
        shader.fragmentShader = 'uniform float uLitSky;\nuniform vec4 uLitBall;\nuniform float uLitBallK;\nuniform float uLitFist;\nuniform vec2 uLitFistHigh;\nuniform vec3 uLitPlate;\nuniform vec3 uLitPlateTint;\nuniform vec2 uLitPlateEach;\nvarying float vLit;\nvarying float vLitSlot;\n' + shader.fragmentShader.replace('#include <opaque_fragment>', `if ( vLit * ( uLitSky + uLitBallK + uLitPlate.z ) > 0.0 ) {
\tfloat litAny = min( vLit, 1.0 );
\tvec3 litN = normalize( vNormal );
\tfloat litGraze = 1.0 - clamp( dot( litN, normalize( vViewPosition ) ), 0.0, 1.0 );
\tfloat litUp = smoothstep( ${n(S.round[0])}, ${n(S.round[1])}, dot( litN, normalize( mat3( viewMatrix ) * vec3( 0.0, 0.0, 1.0 ) ) ) );
\tfloat litHand = step( 1.5, vLit );
\tfloat litShut = litHand * uLitFist;
\toutgoingLight += litAny * uLitSky * ${v3(S.tint)} * litUp * ( ${n(S.soft)} * ( 1.0 - litShut ) + smoothstep( ${n(S.band[0])}, ${n(S.band[1])}, litGraze ) * mix( 1.0, ${n(F.line)}, litShut ) );
\tfloat litEdge = min( 1.0, uLitSky );
\toutgoingLight += litShut * litEdge * mix( uLitFistHigh.x, uLitFistHigh.y, vLitSlot ) * ${n(F.k)} * ${v3(F.tint)} * pow( smoothstep( ${n(F.round[0])}, ${n(F.round[1])}, dot( litN, normalize( mat3( viewMatrix ) * vec3( 0.0, 0.0, 1.0 ) + ${n(F.lens)} * normalize( vViewPosition ) ) ) ), 2.0 );
\toutgoingLight += litShut * litEdge * ${n(F.hot)} * ${v3(F.warm)} * smoothstep( ${n(S.round[0])}, ${n(S.round[1])}, dot( litN, normalize( mat3( viewMatrix ) * ${v3(F.from)} ) ) ) * smoothstep( ${n(S.band[0])}, ${n(S.band[1])}, litGraze );
\toutgoingLight += litHand * uLitPlate.z * mix( uLitPlateEach.x, uLitPlateEach.y, vLitSlot ) * ${n(S.plate[0])} * smoothstep( ${n(S.plate[1])}, ${n(S.plate[2])}, dot( litN, normalize( mat3( viewMatrix ) * vec3( uLitPlate.x, -uLitPlate.y, 0.0 ) ) ) ) * uLitPlateTint;
\tvec3 litTo = ( viewMatrix * vec4( uLitBall.xyz, 1.0 ) ).xyz + vViewPosition;
\tfloat litFar = length( litTo ) / max( uLitBall.w, 1e-3 );
\tfloat litOn = min( ${n(B.most)}, uLitBallK * ${n(B.k)} * smoothstep( ${n(B.round)}, 1.0, dot( litN, litTo / max( length( litTo ), 1e-4 ) ) ) * ( ${n(B.soft)} + litGraze * litGraze ) / ( 1.0 + pow( max( 0.0, litFar - 1.0 ) / ${n(B.falls)}, 2.0 ) ) ) * mix( ${n(B.arm)}, 1.0, litHand );
\toutgoingLight += litOn * mix( ${v3(B.tint[0])}, ${v3(B.tint[1])}, min( 1.0, litOn ) );
\tfloat litPalm = step( 2.5, vLit );\n\toutgoingLight += litHand * uLitBallK * ${n(B.rim)} * mix( 1.0, ${n(B.flat[0])}, litPalm ) * pow( litGraze, mix( ${n(B.edge)}, ${n(B.flat[1])}, litPalm ) ) * ${v3(B.cool)};
}
#include <opaque_fragment>`)
      }
      material.customProgramCacheKey = () => key.call(material) + '-lit'
      material.needsUpdate = true
    },
    on(shape, k) {
      shape.setAttribute('aLit', new THREE.BufferAttribute(new Float32Array(shape.getAttribute('position').count).fill(k), 1))
    },
    edge(k) {
      given = k
    },
    apply(seen, held, shut = 0, high) {
      fist.value = Math.min(1, Math.max(0, shut))
      fistHigh.value.set(high ? up(high[0]) : 1, high ? up(high[1]) : 1)
      ballK.value = held ? Math.min(1, Math.max(0, held.k)) : 0
      sky.value = S.k * edgeLight(filmFrameNow()) * Math.min(1, Math.max(0, seen)) * (1 - ballK.value)
      if (given !== undefined) sky.value = S.k * Math.min(1, Math.max(0, given)) * Math.min(1, Math.max(0, seen)) * (1 - ballK.value)
      if (held) ball.value.set(held.at.x, held.at.y, held.at.z, held.r)
      plate.value.set(PLATE_LIGHT.way[0], PLATE_LIGHT.way[1], filmFrameNow() === null ? 0 : PLATE_LIGHT.k * Math.min(1, Math.max(0, seen)))
      plateTint.value.set(...PLATE_LIGHT.tint)
      plateEach.value.set(...PLATE_LIGHT.each)
    }
  }
}
