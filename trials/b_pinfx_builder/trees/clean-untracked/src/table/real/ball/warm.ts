import type { Shape } from '../../../stage/types'

// The light the ball's own fire throws on it, in the film. The effects write one shape, `id`; its `v` is the strength (0 to 1), the way from the ball's middle to the fire on the page (x right, y down the page, z up from the floor) and the light's colour. Without the shape, or at strength 0, the ball is drawn as it always is.
// `most`: the strength is never taken higher than this, whatever is written. `edge`: how much of the rim's own picture the light takes at the point nearest the fire, at full strength. `px`: how wide the lit edge is at that point, from where it begins to rise to the outline, in pixels of a picture `high` pixels high, whatever the ball's size; it thins with the angle to nothing, and is never taken wider than `widest` of the ball's radius. `soft`: the share of that width over which it rises on the inside. `side`: the cosine of the angle from the nearest point at which the edge is nothing and at which it is full, so that it is a crescent and gone by a sixth of a turn either side. `flat`: the edge is gone when the fire stands in line with the view (sine of the angle between them, gone and full), so it is never a ring. `lip`: where it thins to the outline, in shares of the radius.
export const WARM = { id: 'pinfx.warm', most: 1, edge: 1, px: 10, high: 1080, widest: 0.25, soft: 0.7, side: [0.5, 1], flat: [0.2, 0.6], lip: [0.985, 1] }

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
// The edge's width in shares of the radius, for a ball of radius `r` seen from `far` away (both in page pixels) through a lens whose picture is `lens` times as high as it is far, halved (the second number of the diagonal of the camera's projection).
export const warmWide = (r: number, far: number, lens: number): number => Math.min(WARM.widest, (WARM.px * 2 * Math.max(far, 1e-6)) / (WARM.high * Math.max(r, 1e-6) * Math.max(lens, 1e-6)))
export const warmEdge = /* glsl */ `
	if ( uWarm.w > 0.0 ) {
		vec3 wFlat = uWarm.xyz - V * dot( uWarm.xyz, V );
		float wAcross = length( wFlat );
		float wSide = smoothstep( ${n(WARM.side[0]!)}, ${n(WARM.side[1]!)}, dot( Np, wFlat / max( wAcross, 1e-4 ) ) ) * smoothstep( ${n(WARM.flat[0]!)}, ${n(WARM.flat[1]!)}, wAcross );
		float wDeep = max( uWarmWide * wSide, 1e-3 );
		float wBand = smoothstep( 1.0 - wDeep, 1.0 - wDeep * ${n(1 - WARM.soft)}, rho );
		float wLit = min( 1.0, uWarm.w * ${n(WARM.edge)} * wSide * wBand * ( 1.0 - 0.5 * smoothstep( ${n(WARM.lip[0]!)}, ${n(WARM.lip[1]!)}, rho ) ) );
		col = mix( col, uWarmCol, wLit );
		alpha = mix( alpha, 1.0, wLit );
	}
`
