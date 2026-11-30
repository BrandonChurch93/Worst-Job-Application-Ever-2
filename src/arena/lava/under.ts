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
// The film's fill on a body of bright metal: 0 outside the film; in it, the room's own light on the sides of the
// pillars (a low lens sees their sides, which mirror only the studio's dim surroundings and go black).
export const lavaFill = { value: 0 }
// Where the fire's front has passed: the middle it ran from (x, y in the room's own measure) and how far out it has come, 0 before it.
export const lavaSoot = { value: new THREE.Vector3(0, 0, 0) }
// The flare of the lava as the roar's shock runs over it: the middle it runs from (x, y in the room's own measure), how far its
// ring has run (px; it runs on past the floor, so what it has passed dies down in its own time) and how strong it is, 0 outside the flare.
export const lavaShock = { value: new THREE.Vector4(0, 0, 0, 0) }
// How wide the bright front of the flare is, and how far behind the front its glow has died to about a third (px).
export const lavaShockBand = { value: new THREE.Vector2(1, 1) }
// For a stuff of lava: how far it flares at a place of the floor, 0 to 1. Nothing where the ring has not come yet.
export const FLARE_GLSL = /* glsl */ `
uniform vec4 uShock;
uniform vec2 uShockBand;
float lavaFlare( vec2 at ) {
  float gone = uShock.z - length( at - uShock.xy );
  if ( gone < 0.0 ) return 0.0;
  return uShock.w * ( 0.5 * exp( - gone / uShockBand.x ) + 0.5 * exp( - gone / uShockBand.y ) );
}
`

// The film's wound lights (the wreck helper's `woundLights(frame)`: the hot cores of holes, the trench, the slam's cracks), for a body
// that asks for them: where each stands (x, y in the room's own measure, z above the floor, and its reach) and its light. `n` is 0
// outside the film, and then nothing is added.
export const WOUND_LAMPS = 6
export const woundLamps = {
  n: { value: 0 },
  at: { value: Array.from({ length: WOUND_LAMPS }, () => new THREE.Vector4(0, 0, 0, 1)) },
  rgb: { value: Array.from({ length: WOUND_LAMPS }, () => new THREE.Vector3(0, 0, 0)) }
}

export const UNDER = {
  colour: [1, 0.34, 0.05] as const,
  // Up to what height above the floor the glow falls to about a third, in page pixels.
  reach: 80,
  strength: 0.85,
  // How dull the pillars' metal goes once the lava is up (1 would leave it as bright as by day).
  pillarDark: 0.8,
  // How far the brushing of a dulled body is calmed.
  smooth: 0.3,
  // How far what lights a dulled body is pulled to grey (it is metal: the fire may not turn it brown).
  grey: 0.86,
  // Soot at the foot where the fire has passed: how dark, and up to what height, px.
  soot: 0.72, sootHigh: 52,
  // The colour of the room's light on the sides of a body of bright metal by day; and the share of it left at dusk.
  fill: [0.5, 0.52, 0.55] as readonly number[], fillAtDusk: 0.1,
  // What is left of the room's light on a dulled body once the room is dark: on its top, and on its sides. The lava and the boss's core stay brighter than any pillar.
  topAtDusk: 0.3, sideAtDusk: 0.62,
  // How much of the film's wound lights the standing pillars take.
  wounds: 0.9
} as const

// `dark` below 1 also dulls the body as the lava rises (1 leaves it alone): bright brushed metal beside fire takes the
// fire's yellow over its whole face and reads as wood; a darker body keeps the glow to the side that faces the lava.
// `wounds` above 0: the body also takes the film's wound lights, times that much.
export function underlit<T extends THREE.MeshStandardMaterial>(material: T, reach: number = UNDER.reach, strength: number = UNDER.strength, dark: number = 1, wounds: number = 0): T {
  const before = material.onBeforeCompile
  const key = material.customProgramCacheKey
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer)
    shader.uniforms.lavaUnder = lavaUnder
    shader.uniforms.lavaDull = lavaDull
    shader.uniforms.lavaSoot = lavaSoot
    shader.uniforms.lavaFill = lavaFill
    const c = UNDER.colour.map((v) => (v * strength).toFixed(4)).join(', ')
    if (wounds > 0) { shader.uniforms.woundN = woundLamps.n; shader.uniforms.woundAt = woundLamps.at; shader.uniforms.woundRgb = woundLamps.rgb }
    const woundTerm = wounds > 0 ? `
	if ( woundN > 0 ) {
		vec3 woundNrm = normalize( mat3( wjaViewInverse ) * normal );
		vec3 woundP = ( wjaViewInverse * vec4( - vViewPosition, 1.0 ) ).xyz;
		vec3 woundSum = vec3( 0.0 );
		for ( int i = 0; i < ${WOUND_LAMPS}; i ++ ) {
			if ( i >= woundN ) break;
			vec3 woundTo = woundAt[ i ].xyz - woundP;
			float woundFar = length( woundTo );
			float woundFall = max( 0.0, 1.0 - woundFar / woundAt[ i ].w );
			// A face takes it by how squarely it looks at the wound; a little wraps round, as light off a bright floor does.
			float woundFace = max( 0.0, 0.25 + 0.75 * dot( woundNrm, woundTo / max( woundFar, 1e-3 ) ) );
			woundSum += woundRgb[ i ] * woundFall * woundFall * woundFace;
		}
		lavaGlowV += woundSum * ${wounds.toFixed(3)};
		totalEmissiveRadiance += woundSum * ${wounds.toFixed(3)};
	}` : ''
    let frag = shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>${woundTerm}
	if ( lavaUnder > 0.0 ) {
		vec3 lavaN = normalize( mat3( wjaViewInverse ) * normal );
		vec3 lavaP = ( wjaViewInverse * vec4( - vViewPosition, 1.0 ) ).xyz;
		float lavaZ = max( 0.0, lavaP.z );
		// Only the side that faces the lava takes its light: the side that looks toward the middle of the floor, where the seams, the lake and the fire are; and whatever looks down.
		float lavaSide = max( 0.0, dot( normalize( lavaN.xy + vec2( 1e-4 ) ), normalize( - lavaP.xy + vec2( 1e-4 ) ) ) ) * ( 1.0 - abs( lavaN.z ) );
		float lavaDown = max( - lavaN.z, 0.0 );
		vec3 lavaOwn = vec3( ${c} ) * lavaUnder * ( 0.06 * ( 1.0 - max( lavaN.z, 0.0 ) ) + 0.94 * max( lavaSide * lavaSide, lavaDown ) ) * exp( - lavaZ / ${reach.toFixed(1)} );
		lavaGlowV += lavaOwn;
		totalEmissiveRadiance += lavaOwn;
		// Soot at the foot where the fire's front has passed.
		if ( lavaSoot.z > 0.0 && distance( lavaP.xy, lavaSoot.xy ) < lavaSoot.z ) lavaSootV = ${UNDER.soot.toFixed(3)} * ( 1.0 - smoothstep( 0.0, ${UNDER.sootHigh.toFixed(1)}, lavaZ ) ) * ( 1.0 - abs( lavaN.z ) );
	}`
    )
    if (dark < 1) {
      // A body of bright metal: darker as the room darkens, its brushing a little calmer, and it stays metal: what lights
      // it (the fire, the jets' lamps) may not turn it brown, so everything but the lava's own glow is pulled to grey.
      frag = frag
        .replace('#include <color_fragment>', `#include <color_fragment>\n\tif ( lavaDull > 0.0 ) diffuseColor.rgb *= mix( 1.0, ${dark.toFixed(3)}, lavaDull );`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n\tif ( lavaDull > 0.0 ) normal = normalize( mix( normal, nonPerturbedNormal, ${UNDER.smooth.toFixed(3)} * lavaDull ) );`)
        .replace(
          '#include <opaque_fragment>',
          `	if ( lavaUnder > 0.0 || lavaFill > 0.0 ${wounds > 0 ? '|| woundN > 0 ' : ''}) {
		vec3 lavaLit = max( outgoingLight - lavaGlowV, vec3( 0.0 ) );
		if ( lavaUnder > 0.0 ) lavaLit = mix( lavaLit, vec3( dot( lavaLit, vec3( 0.2126, 0.7152, 0.0722 ) ) ), ${UNDER.grey.toFixed(3)} );
		if ( lavaDull > 0.0 ) lavaLit *= mix( 1.0, mix( ${UNDER.sideAtDusk.toFixed(3)}, ${UNDER.topAtDusk.toFixed(3)}, max( normalize( mat3( wjaViewInverse ) * normal ).z, 0.0 ) ), lavaDull );
		// The room's light on its sides: brushed metal, brightest toward the key at the upper left, with one narrow highlight.
		vec3 fillN = normalize( mat3( wjaViewInverse ) * normal );
		float fillKey = 0.5 + 0.5 * dot( fillN, vec3( -0.552, 0.451, 0.702 ) );
		vec3 fillV = vec3( ${UNDER.fill.map((v) => v.toFixed(3)).join(', ')} ) * lavaFill * ( 1.0 - abs( fillN.z ) ) * ( 0.3 + 0.7 * fillKey * fillKey + 0.55 * pow( fillKey, 14.0 ) );
		outgoingLight = ( lavaLit + fillV ) * ( 1.0 - lavaSootV ) + lavaGlowV;
	}
#include <opaque_fragment>`
        )
    }
    if (wounds > 0) frag = `uniform int woundN;\nuniform vec4 woundAt[ ${WOUND_LAMPS} ];\nuniform vec3 woundRgb[ ${WOUND_LAMPS} ];\n` + frag
    shader.fragmentShader = 'uniform float lavaUnder;\nuniform float lavaDull;\nuniform vec3 lavaSoot;\nuniform float lavaFill;\nvec3 lavaGlowV = vec3( 0.0 );\nfloat lavaSootV = 0.0;\n' + frag
  }
  material.customProgramCacheKey = () => `${key.call(material)}-lava-under-${reach}-${strength}-${dark}-${wounds}`
  return material
}
