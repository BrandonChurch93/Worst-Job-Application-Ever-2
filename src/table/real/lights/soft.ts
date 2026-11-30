import * as THREE from 'three'

// The ring a strike lays on the floor and the flash at the strike, both soft. `wide`: the ring's width as a share of its radius; `peak`: where across that width its light is strongest, from the inner edge; `steps`: the steps its light falls in to either edge; `round`: its corners round the turn; `waves`: the waves that make it uneven round its turn, each as how many times round and where it starts, in turns; `low`: its light at the weakest place of the turn; `turn`: how far one strike's ring is turned from the last one's; `most`: how many rings lie on a floor at once, the youngest; `core`: how fast the flash falls from its middle to its rim; `level`: the ring's light at its strongest place against the thin ring it replaces.
export const SOFT = { wide: 0.5, peak: 0.6, steps: 5, round: 64, waves: [[2, 0.3], [3, 0.8], [7, 0.15]], low: 0.25, turn: 2.4, most: 2, core: 1.5, level: 2 }

const eased = (u: number): number => u * u * (3 - 2 * u)

// How strong a floor ring is at one place of its turn, `low` to 1.
export function unevenAt(way: number): number {
  let sum = 0
  for (const [times, from] of SOFT.waves) sum += 0.5 + 0.5 * Math.sin(times! * way + from! * Math.PI * 2)
  const share = sum / SOFT.waves.length
  return SOFT.low + (1 - SOFT.low) * share * share
}

// How strong a floor ring is across its width, 0 at either edge and 1 at `peak`: `across` runs 0 to 1 from the inner edge.
export function acrossAt(across: number): number {
  const u = across <= SOFT.peak ? across / SOFT.peak : (1 - across) / (1 - SOFT.peak)
  return eased(Math.max(0, Math.min(1, u)))
}

// The floor ring of the radius 1, its light in its corners' colours.
export function floorRing(): THREE.BufferGeometry {
  const g = new THREE.RingGeometry(1 - SOFT.wide, 1, SOFT.round, SOFT.steps * 2)
  const p = g.getAttribute('position')
  const c = new Float32Array(p.count * 3)
  let most = 0
  for (let i = 0; i <= SOFT.round; i++) most = Math.max(most, unevenAt((i / SOFT.round) * Math.PI * 2))
  for (let i = 0; i < p.count; i++) {
    const r = Math.hypot(p.getX(i), p.getY(i))
    const lit = (acrossAt((r - 1 + SOFT.wide) / SOFT.wide) * unevenAt(Math.atan2(p.getY(i), p.getX(i)))) / most
    c.set([lit, lit, lit], i * 3)
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3))
  return g
}

// Which of the rings on a floor are drawn: the `most` youngest. `ages` are the ages of the strikes whose ring is alive, `serials` their serials; the answer is the serials kept.
export function youngest(ages: number[], serials: number[]): Set<number> {
  const order = ages.map((_, i) => i).sort((a, b) => ages[a]! - ages[b]! || serials[b]! - serials[a]!)
  return new Set(order.slice(0, SOFT.most).map((i) => serials[i]!))
}

// Makes a ball of added light fall off from its middle to its rim as it is seen.
export function softened(m: THREE.MeshBasicMaterial): THREE.MeshBasicMaterial {
  m.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vSoft;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvSoft = abs( dot( normalize( normalMatrix * normal ), normalize( mvPosition.xyz ) ) );')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vSoft;')
      .replace('#include <color_fragment>', `#include <color_fragment>\ndiffuseColor.rgb *= pow( vSoft, ${SOFT.core.toFixed(2)} );`)
  }
  m.customProgramCacheKey = () => 'fx-core-soft'
  return m
}
