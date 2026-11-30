import * as THREE from 'three'

// The light the lava throws from below on what stands in the room. Metal takes no light from a sky or a ground, only from
// lamps and from what it mirrors, and the lamps are six for the whole scene; so what should glow from underneath says so
// itself: `underlit(material)` adds the lava's orange to every face that looks toward the middle of the floor or down, strongest at the floor
// and fading with the height. It is for the studio's materials (it reads the studio's own view of the world).
//
// `lavaUnder.value` is set by the lava at every film frame: 0 outside the film and before the seams glow, about 1 when
// the lava stands to the brim in a dark room. At 0 nothing is added, so a picture outside the film is the same to the
// pixel.
export const lavaUnder = { value: 0 }
// How far a body that asks for it is dulled: 0 by day and outside the film, 1 once the room is dark and the lava glows.
export const lavaDull = { value: 0 }

export const UNDER = {
  colour: [1, 0.34, 0.05] as const,
  // Up to what height above the floor the glow falls to about a third, in page pixels.
  reach: 80,
  strength: 0.85,
  // How dull the pillars' metal goes once the lava is up (1 would leave it as bright as by day).
  pillarDark: 0.46,
  // How far the brushing of a dulled body is smoothed away (under the lava's orange the grain reads as wood).
  smooth: 0.85
} as const

// `dark` below 1 also dulls the body as the lava rises (1 leaves it alone): bright brushed metal beside fire takes the
// fire's yellow over its whole face and reads as wood; a darker body keeps the glow to the side that faces the lava.
export function underlit<T extends THREE.MeshStandardMaterial>(material: T, reach: number = UNDER.reach, strength: number = UNDER.strength, dark: number = 1): T {
  const before = material.onBeforeCompile
  const key = material.customProgramCacheKey
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer)
    shader.uniforms.lavaUnder = lavaUnder
    shader.uniforms.lavaDull = lavaDull
    const c = UNDER.colour.map((v) => (v * strength).toFixed(4)).join(', ')
    shader.fragmentShader =
      'uniform float lavaUnder;\nuniform float lavaDull;\n' +
      (dark < 1 ? shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n\tif ( lavaDull > 0.0 ) diffuseColor.rgb *= mix( 1.0, ${dark.toFixed(3)}, lavaDull );`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n\tif ( lavaDull > 0.0 ) normal = normalize( mix( normal, nonPerturbedNormal, ${UNDER.smooth.toFixed(3)} * lavaDull ) );`) : shader.fragmentShader).replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
	if ( lavaUnder > 0.0 ) {
		vec3 lavaN = normalize( mat3( wjaViewInverse ) * normal );
		float lavaZ = max( 0.0, ( wjaViewInverse * vec4( - vViewPosition, 1.0 ) ).z );
		vec3 lavaP = ( wjaViewInverse * vec4( - vViewPosition, 1.0 ) ).xyz;
		// Only the side that faces the lava takes its light: the side that looks toward the middle of the floor, where the seams, the lake and the fire are; and whatever looks down.
		float lavaSide = max( 0.0, dot( normalize( lavaN.xy + vec2( 1e-4 ) ), normalize( - lavaP.xy + vec2( 1e-4 ) ) ) ) * ( 1.0 - abs( lavaN.z ) );
		float lavaDown = max( - lavaN.z, 0.0 );
		totalEmissiveRadiance += vec3( ${c} ) * lavaUnder * ( 0.06 * ( 1.0 - max( lavaN.z, 0.0 ) ) + 0.94 * max( lavaSide * lavaSide, lavaDown ) ) * exp( - lavaZ / ${reach.toFixed(1)} );
	}`
      )
  }
  material.customProgramCacheKey = () => `${key.call(material)}-lava-under-${reach}-${strength}-${dark}`
  return material
}
