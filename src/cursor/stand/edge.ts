import * as THREE from 'three'
import { CUE, filmFrameNow } from '../../boss/film/cues'

// The film's thin rim of light on the gloves and arms, from the fight to the fire: the light of the sky lies on the upper side of each limb, strongest at its edge, so that a limb reads as round and an elbow can be seen. The rubber stays near black. `k`: how strong; `thin`: how fast it falls from the edge inward (higher is thinner); `soft`: the share of it the whole upper side keeps; `round`: the cosines to the sky between which it comes in; `tint`: its colour; `eases`: the frames it takes to come and go.
export const EDGE_LIGHT = { k: 1, thin: 5, soft: 0.015, round: [0, 0.7] as const, tint: [1, 0.93, 0.82] as const, eases: 12 } as const

export function edgeLight(frame: number | null): number {
  if (frame === null) return 0
  const e = EDGE_LIGHT.eases
  return Math.min(1, Math.max(0, (frame - CUE.ROUND2) / e)) * Math.min(1, Math.max(0, (CUE.FIRE - frame) / e))
}

function edgeStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, fog: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
    uniforms: { uK: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vAt; varying vec3 vUp;
      void main() {
        vec4 at = vec4(position, 1.0);
        vec3 n = normal;
        #ifdef USE_INSTANCING
        at = instanceMatrix * at;
        n = mat3(instanceMatrix) * n;
        #endif
        vN = normalMatrix * n;
        vUp = mat3(viewMatrix) * vec3(0.0, 0.0, 1.0);
        vec4 mv = modelViewMatrix * at;
        vAt = mv.xyz;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uK;
      varying vec3 vN; varying vec3 vAt; varying vec3 vUp;
      void main() {
        vec3 n = normalize(vN);
        float graze = 1.0 - clamp(dot(n, normalize(-vAt)), 0.0, 1.0);
        float lit = smoothstep(${EDGE_LIGHT.round[0].toFixed(2)}, ${EDGE_LIGHT.round[1].toFixed(2)}, dot(n, normalize(vUp)));
        float a = uK * lit * (${EDGE_LIGHT.soft.toFixed(2)} + pow(graze, ${EDGE_LIGHT.thin.toFixed(2)}));
        if (a < 0.004) discard;
        gl_FragColor = vec4(${EDGE_LIGHT.tint[0].toFixed(2)}, ${EDGE_LIGHT.tint[1].toFixed(2)}, ${EDGE_LIGHT.tint[2].toFixed(2)}, min(1.0, a));
      }`
  })
}

export interface Edge { shine(on: THREE.Mesh[]): void; apply(seen: number): void; dispose(): void }

export function makeEdge(): Edge {
  const stuff = edgeStuff()
  const twins: THREE.Mesh[] = []
  return {
    shine(on) {
      for (const of of on) {
        if (!of.isMesh) continue
        const inst = of as unknown as THREE.InstancedMesh
        const twin = inst.isInstancedMesh ? new THREE.InstancedMesh(of.geometry, stuff, inst.count) : new THREE.Mesh(of.geometry, stuff)
        if (inst.isInstancedMesh) (twin as THREE.InstancedMesh).instanceMatrix = inst.instanceMatrix
        twin.frustumCulled = false
        twin.visible = false
        twin.renderOrder = 7.25
        of.add(twin)
        twins.push(twin)
      }
    },
    apply(seen) {
      const k = EDGE_LIGHT.k * edgeLight(filmFrameNow()) * Math.min(1, Math.max(0, seen))
      stuff.uniforms.uK!.value = k
      for (const t of twins) t.visible = k > 0.004
    },
    dispose() {
      stuff.dispose()
    }
  }
}
