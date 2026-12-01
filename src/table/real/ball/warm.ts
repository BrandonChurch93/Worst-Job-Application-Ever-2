import type { Shape } from '../../../stage/types'

// The light the ball's own fire throws on it, in the film. The effects write one shape, `id`; its `v` is the strength (0 to 1), the way from the ball's middle to the fire on the page (x right, y down the page, z up from the floor) and the light's colour. Without the shape, or at strength 0, the ball is drawn as it always is.
// `most`: the strength is never taken higher than this, whatever is written. `edge`: the strength of the warm edge on the glass. `cover`: how much the edge hides of what lies behind the glass, as a share of its own brightness. `band`: where on the ball's disc the edge lies, in shares of its radius (it starts, is full, thins from, to the outline). `side`: how far round toward the fire the edge starts and is full (cosine). `flat`: the edge is gone when the fire stands in line with the view (sine of the angle between them, gone and full), so it is never a ring. `torn`: the least of the edge where it is thin, and how many times round the ball it swells.
export const WARM = { id: 'pinfx.warm', most: 1, edge: 0.9, cover: 1.2, band: [0.9, 0.96, 0.985, 1], side: [0.2, 0.8], flat: [0.2, 0.6], torn: [0.35, 5] }

// The shape as the ball's shaders take it: the strength, the way to the fire with y up the page, the colour. Null when there is nothing to draw.
export const warmOf = (s: Shape | undefined): number[] | null => {
  const v = s?.v
  if (!v) return null
  const k = Math.min(WARM.most, Math.max(0, v[0] ?? 0))
  const far = Math.hypot(v[1] ?? 0, v[2] ?? 0, v[3] ?? 0)
  if (!(k > 0) || !(far > 1e-6)) return null
  return [k, v[1]! / far, -v[2]! / far, v[3]! / far, Math.max(0, v[4] ?? 0), Math.max(0, v[5] ?? 0), Math.max(0, v[6] ?? 0)]
}

const n = (v: number): string => v.toFixed(3)
export const warmEdge = /* glsl */ `
	if ( uWarm.w > 0.0 ) {
		vec3 wFlat = uWarm.xyz - V * dot( uWarm.xyz, V );
		float wAcross = length( wFlat );
		float wSide = smoothstep( ${n(WARM.side[0]!)}, ${n(WARM.side[1]!)}, dot( Np, wFlat / max( wAcross, 1e-4 ) ) ) * smoothstep( ${n(WARM.flat[0]!)}, ${n(WARM.flat[1]!)}, wAcross );
		float wBand = smoothstep( ${n(WARM.band[0]!)}, ${n(WARM.band[1]!)}, rho ) * ( 1.0 - 0.5 * smoothstep( ${n(WARM.band[2]!)}, ${n(WARM.band[3]!)}, rho ) );
		float wTorn = mix( ${n(WARM.torn[0]!)}, 1.0, pow( 0.5 + 0.5 * sin( th * ${n(WARM.torn[1]!)} + ph ), 2.0 ) );
		vec3 wGlow = uWarmCol * ( uWarm.w * ${n(WARM.edge)} * wSide * wBand * wTorn );
		col += wGlow;
		alpha = max( alpha, min( 1.0, dot( wGlow, vec3( 0.2126, 0.7152, 0.0722 ) ) * ${n(WARM.cover)} ) );
	}
`
