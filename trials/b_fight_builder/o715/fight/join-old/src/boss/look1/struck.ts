import * as THREE from 'three'

export const struckNow = { at: { value: new THREE.Vector3() }, lit: { value: new THREE.Vector4(0, 0, 0, 0) } }

export function struckSet(x: number, y: number, z: number, tone: readonly number[], k: number, reach: number): void {
  struckNow.at.value.set(x, y, z)
  struckNow.lit.value.set(tone[0]! * k, tone[1]! * k, tone[2]! * k, k > 0 ? reach : 0)
}

export function struckLit<T extends THREE.MeshStandardMaterial>(m: T): T {
  const before = m.onBeforeCompile
  const key = m.customProgramCacheKey
  m.onBeforeCompile = (shader, renderer) => {
    before.call(m, shader, renderer)
    shader.uniforms.uStruckAt = struckNow.at
    shader.uniforms.uStruckLit = struckNow.lit
    shader.vertexShader = 'varying vec3 vStruckW;\n' + shader.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n\tvStruckW = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;')
    shader.fragmentShader = 'uniform vec3 uStruckAt;\nuniform vec4 uStruckLit;\nvarying vec3 vStruckW;\n' + shader.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
	if ( uStruckLit.w > 0.0 ) {
		vec3 struckWay = uStruckAt - vStruckW;
		float struckNear = max( 0.0, 1.0 - length( struckWay ) / uStruckLit.w );
		vec3 struckN = inverseTransformDirection( normalize( normal ), viewMatrix );
		totalEmissiveRadiance += uStruckLit.rgb * struckNear * struckNear * ( 0.12 + 0.88 * max( dot( struckN, normalize( struckWay ) ), 0.0 ) );
	}`)
  }
  m.customProgramCacheKey = () => `${key.call(m)}-struck`
  return m
}
