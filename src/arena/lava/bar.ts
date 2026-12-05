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

// The button the beaten boss leaves on the floor: while it is kept, nothing of the lava that flies or stands (drops, embers,
// flames, smoke, ash) is drawn over it or over its word in the picture, whatever the lens. `room`: page px kept clear round
// it; `soft`: the page px outside that room over which what is drawn thins out to nothing toward it, so that no hole with a clean edge reads in what drifts round it.
export const BTN_KEEP = { room: 24, soft: 40 } as const
// The button as its owner draws it: its middle on the page, its size, its turn, and how high its face stands over the floor.
export interface Kept { x: number; y: number; w: number; h: number; rot: number; top: number }
// Where it stands in the picture now (x, y from -1 to 1; z: 1 while it is kept) and its two half axes there.
const keepAt = { value: new THREE.Vector3() }
const keepAxes = { value: new THREE.Vector4(1, 0, 0, 1) }
// Its half sizes with the room, page px: what one of those half axes measures on the floor.
const keepHalf = { value: new THREE.Vector2(1, 1) }
let keepFloor: THREE.Object3D | null = null
let keepIs: Kept | null = null
// The arena says each frame what is kept: the floor's own frame (page px about the page's middle, y up) and the button's
// place, size and turn on the page; null: nothing is kept.
export function keepButtonClear(floor: THREE.Object3D, button: Kept | null): void {
  keepFloor = floor
  keepIs = button
  if (!button) keepAt.value.z = 0
}
const keepM = new THREE.Matrix4(), keepV = new THREE.Vector4()
const seen = (x: number, y: number, z: number): { x: number; y: number; ok: boolean } => {
  keepV.set(x, y, z, 1).applyMatrix4(keepM)
  return { x: keepV.x / keepV.w, y: keepV.y / keepV.w, ok: keepV.w > 1e-6 }
}
function aimKeep(camera: THREE.Camera): void {
  const b = keepIs
  if (!b || !keepFloor) { keepAt.value.z = 0; return }
  keepM.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(keepFloor.matrixWorld)
  const cx = b.x - PAGE.w / 2, cy = PAGE.h / 2 - b.y
  // The page turns clockwise with y down; the floor's frame has y up.
  const ax = Math.cos(b.rot), ay = -Math.sin(b.rot)
  const u = b.w / 2 + BTN_KEEP.room, v = b.h / 2 + BTN_KEEP.room
  const c = seen(cx, cy, b.top), a = seen(cx + ax * u, cy + ay * u, b.top), d = seen(cx - ay * v, cy + ax * v, b.top)
  if (!c.ok || !a.ok || !d.ok) { keepAt.value.z = 0; return }
  keepAt.value.set(c.x, c.y, 1)
  keepAxes.value.set(a.x - c.x, a.y - c.y, d.x - c.x, d.y - c.y)
  keepHalf.value.set(u, v)
}

// What `make` makes while a holder is given reads that holder on every picture: at 1 the bar's rectangle is cut out of it as ever, at 0 it is not
// (for pictures in which no health bar is drawn); the button is kept clear as ever. With null, and in every making outside this call, a material is
// made as ever, with the very text it had. Nothing is kept after the call.
export interface BarSwitch { value: number }
let barSwitch: BarSwitch | null = null
export function madeWithBarSwitch<T>(holder: BarSwitch | null, make: () => T): T {
  const was = barSwitch
  barSwitch = holder
  try { return make() } finally { barSwitch = was }
}

// Makes a material keep clear of the bar, and of the button while it is kept. Only for what the film alone draws.
// `bar`: false for what is drawn only where no health bar is (the film, while its switch SCREEN.bar is off): the bar's rectangle is then
// not cut out of it; the button is kept clear as ever.
export function clearOfBar<T extends THREE.Material>(material: T, bar = true): T {
  const b = BAR_CLEAR
  const held = bar ? barSwitch : null
  const n = (v: number): string => v.toFixed(5)
  const lo = `vec2( ${n((b.x0 / b.w) * 2 - 1)}, ${n(1 - (b.y1 / b.h) * 2)} )`, hi = `vec2( ${n((b.x1 / b.w) * 2 - 1)}, ${n(1 - (b.y0 / b.h) * 2)} )`
  const before = material.onBeforeCompile
  const key = material.customProgramCacheKey
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer)
    shader.uniforms.uKeepAt = keepAt
    shader.uniforms.uKeepAxes = keepAxes
    shader.uniforms.uKeepHalf = keepHalf
    if (held) shader.uniforms.uBarCut = held
    const end = shader.vertexShader.lastIndexOf('}')
    shader.vertexShader = 'varying vec4 vBarClip;\n' + shader.vertexShader.slice(0, end) + '\tvBarClip = gl_Position;\n}' + shader.vertexShader.slice(end + 1)
    shader.fragmentShader =
      'varying vec4 vBarClip;\nuniform vec3 uKeepAt;\nuniform vec4 uKeepAxes;\nuniform vec2 uKeepHalf;\n' + (held ? 'uniform float uBarCut;\n' : '') +
      shader.fragmentShader.replace(
        /void\s+main\s*\(\s*\)\s*\{/,
        `void main() {
	{
		vec2 barAt = vBarClip.xy / vBarClip.w;
		vec2 barOut = max( ${lo} - barAt, barAt - ${hi} ) * vec2( ${n(b.w / 2)}, ${n(b.h / 2)} );
		float barFar = max( barOut.x, barOut.y );
		if ( ${held ? 'uBarCut > 0.5' : bar ? 'true' : 'false'} && barFar < ${n(b.soft)} && fract( sin( dot( gl_FragCoord.xy, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ) >= barFar / ${n(b.soft)} ) discard;
		if ( uKeepAt.z > 0.5 ) {
			vec2 keepOff = barAt - uKeepAt.xy;
			float keepDet = uKeepAxes.x * uKeepAxes.w - uKeepAxes.y * uKeepAxes.z;
			vec2 keepUv = abs( vec2( keepOff.x * uKeepAxes.w - keepOff.y * uKeepAxes.z, uKeepAxes.x * keepOff.y - uKeepAxes.y * keepOff.x ) ) / max( abs( keepDet ), 1e-9 );
			vec2 keepPx = ( keepUv - 1.0 ) * uKeepHalf;
			float keepOut = max( keepPx.x, keepPx.y );
			if ( keepOut < ${n(BTN_KEEP.soft)} && fract( sin( dot( gl_FragCoord.xy, vec2( 39.3461, 11.135 ) ) ) * 24634.6345 ) >= smoothstep( 0.0, 1.0, keepOut / ${n(BTN_KEEP.soft)} ) ) discard;
		}
	}`
      )
  }
  material.customProgramCacheKey = () => `${key.call(material)}-clear-of-bar${held ? '-bar-switch' : bar ? '' : '-no-bar'}`
  const drawn = material.onBeforeRender
  material.onBeforeRender = (renderer, scene, camera, geometry, object, group) => {
    drawn.call(material, renderer, scene, camera, geometry, object, group)
    aimKeep(camera)
  }
  return material
}
