import * as THREE from 'three'
import { ARENA, PAGE } from '../layout'

// The health bar is the only thing up top in the film, and it stays clear in every frame. The film fixes the bar and
// its word to the screen, so what must stay off it is a rectangle of the picture, whatever the lens: nothing of the
// lava that flies or stands (jets, drops, embers, flames, smoke, ash) is drawn inside it. What lies on the floor is
// not cut: the bar is drawn in front of the floor.
//
// The rectangle in pixels of the 1920 by 1080 picture: the bar's own place on the page (ARENA.bar, where the film
// fixes it on the screen) with room round it, and up to the top of the picture for the word above it; `soft`: over how
// many pixels outside it what is drawn thins out to nothing, so that smoke does not end at a ruled line.
// `room`: the pixels kept clear round the bar's frame on every side (the Builder's number: 40 at 1920 wide).
export const BAR_ROOM = 40
export const BAR_CLEAR = { x0: ARENA.bar.x0 - BAR_ROOM, y0: 0, x1: ARENA.bar.x1 + BAR_ROOM, y1: ARENA.bar.y1 + BAR_ROOM, soft: 30, w: PAGE.w, h: PAGE.h } as const

// A jet is not cut at that rectangle: it sinks before it reaches it. GLSL for a vertex shader: how much of a jet stands
// whose foot (in the room of what stands) and height are given, by how near its line comes to the rectangle in the
// picture; `wide`: half its width with its glow, px of the picture. Down within `soft` px of it, whole from `BAR_SINK` on.
export const BAR_SINK = 110
export const BAR_KEEP = /* glsl */ `
  float barKeep( vec2 footAt, float high, float wide ) {
    float least = 1e4;
    for ( int i = 0; i <= 8; i ++ ) {
      vec4 p = projectionMatrix * ( modelViewMatrix * vec4( footAt, high * float( i ) / 8.0, 1.0 ) );
      if ( p.w <= 0.0 ) continue;
      vec2 at = p.xy / p.w;
      vec2 off = max( vec2( ${((BAR_CLEAR.x0 / BAR_CLEAR.w) * 2 - 1).toFixed(5)}, ${(1 - (BAR_CLEAR.y1 / BAR_CLEAR.h) * 2).toFixed(5)} ) - at, at - vec2( ${((BAR_CLEAR.x1 / BAR_CLEAR.w) * 2 - 1).toFixed(5)}, ${(1 - (BAR_CLEAR.y0 / BAR_CLEAR.h) * 2).toFixed(5)} ) ) * vec2( ${(BAR_CLEAR.w / 2).toFixed(1)}, ${(BAR_CLEAR.h / 2).toFixed(1)} );
      least = min( least, max( off.x, off.y ) );
    }
    return smoothstep( ${BAR_CLEAR.soft.toFixed(1)}, ${BAR_SINK.toFixed(1)}, least - wide );
  }
`

// Whether a point of the picture (px, y down) lies where nothing of the lava may be drawn.
export const inBarClear = (x: number, y: number): boolean => x > BAR_CLEAR.x0 && x < BAR_CLEAR.x1 && y > BAR_CLEAR.y0 && y < BAR_CLEAR.y1

// Makes a material keep clear of the bar. Only for what the film alone draws.
export function clearOfBar<T extends THREE.Material>(material: T): T {
  const b = BAR_CLEAR
  const n = (v: number): string => v.toFixed(5)
  const lo = `vec2( ${n((b.x0 / b.w) * 2 - 1)}, ${n(1 - (b.y1 / b.h) * 2)} )`, hi = `vec2( ${n((b.x1 / b.w) * 2 - 1)}, ${n(1 - (b.y0 / b.h) * 2)} )`
  const before = material.onBeforeCompile
  const key = material.customProgramCacheKey
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer)
    const end = shader.vertexShader.lastIndexOf('}')
    shader.vertexShader = 'varying vec4 vBarClip;\n' + shader.vertexShader.slice(0, end) + '\tvBarClip = gl_Position;\n}' + shader.vertexShader.slice(end + 1)
    shader.fragmentShader =
      'varying vec4 vBarClip;\n' +
      shader.fragmentShader.replace(
        /void\s+main\s*\(\s*\)\s*\{/,
        `void main() {
	{
		vec2 barAt = vBarClip.xy / vBarClip.w;
		vec2 barOut = max( ${lo} - barAt, barAt - ${hi} ) * vec2( ${n(b.w / 2)}, ${n(b.h / 2)} );
		float barFar = max( barOut.x, barOut.y );
		if ( barFar < ${n(b.soft)} && fract( sin( dot( gl_FragCoord.xy, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ) >= barFar / ${n(b.soft)} ) discard;
	}`
      )
  }
  material.customProgramCacheKey = () => `${key.call(material)}-clear-of-bar`
  return material
}
