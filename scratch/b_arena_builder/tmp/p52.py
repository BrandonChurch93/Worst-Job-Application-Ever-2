import re
def sub(s, a, b, n=1):
    assert s.count(a) == n, (a[:60], s.count(a))
    return s.replace(a, b)
U='src/arena/lava/under.ts'; I='src/arena/lava/index.ts'
u=open(U).read(); x=open(I).read()
# --- under.ts: the river's own light
a = "// How much of it falls on a point `at` of a face that looks along `nrm` (both in the room's own measure): 0 to about 1.\n"
b = '''// The river's own light (the Builder, 1:27 AM MT Dec 1: "light that belongs to the river: a band along the near bank that is strongest
// beside the bright thread and dimmer beside the rafts, and that moves with them; and it must land on the things that stand there").
// What the river itself is drawn from, kept in one place so that its light is read off the same numbers: `speed`, px a second its rafts
// drift; `thread`, how far from the middle its fastest thread wanders (share of the half width); `wander`, `crowd`, `swell`: how quickly
// along the channel the thread wanders, the rafts crowd and thin, and the melt swells (per px; the swell also per second); `row`: the
// thread's own row of the noise. `light`: the least of the light beside a crowd of rafts, how much more the open melt gives, the least
// at the bank the thread is farthest from, how much more at the bank it runs along; `even`: what the light comes to on the average, so
// that a body takes as much of it as before, more here and less there.
export const LAVA_RIVER = { speed: 64, thread: 0.42, wander: 0.007, crowd: 0.0065, swell: [0.009, 0.27] as readonly [number, number], row: 29.9, light: [0.22, 0.78, 0.45, 0.9] as readonly number[], even: 0.55 } as const
// Where along its channel the stretch that lights a body begins and ends (px along the seam) and the lava's own time, s. Set by the lava.
export const lavaRiverWay = { value: new THREE.Vector3(0, 1, 0) }
// The same noise the lava is drawn with, under its own names (a material of the studio has none).
export const LAVA_RIVER_GLSL = /* glsl */ `
float lavaRvHash( vec2 p ) { p = fract( p * vec2( 123.34, 456.21 ) ); p += dot( p, p + 45.32 ); return fract( p.x * p.y ); }
float lavaRvNoise( vec2 p ) {
  vec2 i = floor( p ), f = fract( p );
  f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( lavaRvHash( i ), lavaRvHash( i + vec2( 1.0, 0.0 ) ), f.x ), mix( lavaRvHash( i + vec2( 0.0, 1.0 ) ), lavaRvHash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );
}
// Where the fastest thread runs so far along the channel: -1 at one bank, 1 at the other.
float lavaRiverThread( float way ) { return 2.0 * lavaRvNoise( vec2( way * ${LAVA_RIVER.wander.toFixed(4)}, ${LAVA_RIVER.row.toFixed(1)} ) ) - 1.0; }
// How crowded the rafts are at a place that drifts with them (go: px along the channel less what they have drifted): 0 few, 1 many.
float lavaRiverCrowd( float go ) { return lavaRvNoise( vec2( go * ${LAVA_RIVER.crowd.toFixed(4)}, 4.0 ) ); }
float lavaRiverSwell( float way, float time ) { return lavaRvNoise( vec2( way * ${LAVA_RIVER.swell[0].toFixed(4)} - time * ${LAVA_RIVER.swell[1].toFixed(2)}, 7.0 ) ); }
// How much light the river gives off toward the bank on \\`side\\` (1 or -1) so far along it: most beside open melt with the thread at
// that bank, least beside a crowd of rafts with the thread at the other. It drifts down the channel with the rafts.
float lavaRiverLight( float way, float side, float time ) {
  float melt = 1.0 - smoothstep( 0.3, 0.7, lavaRiverCrowd( way - ${LAVA_RIVER.speed.toFixed(1)} * time ) );
  float beside = 0.5 + 0.5 * side * lavaRiverThread( way );
  return ( ${LAVA_RIVER.light[0].toFixed(2)} + ${LAVA_RIVER.light[1].toFixed(2)} * melt ) * ( ${LAVA_RIVER.light[2].toFixed(2)} + ${LAVA_RIVER.light[3].toFixed(2)} * beside ) * ( 0.85 + 0.3 * lavaRiverSwell( way, time ) );
}
`
'''
u = sub(u, a, b + a)
u = sub(u, "export const LAVA_BOUNCE_GLSL = /* glsl */ `\nuniform vec4 lavaBounceLine;\nuniform vec2 lavaBounceK;\n", "export const LAVA_BOUNCE_GLSL = LAVA_RIVER_GLSL + /* glsl */ `\nuniform vec4 lavaBounceLine;\nuniform vec2 lavaBounceK;\nuniform vec3 lavaRiverWay;\n")
a = "  return lavaBounceK.x * ends * max("
b = '''  // It is the river's light: more of it beside the open melt and the thread, less beside the rafts, and it drifts with them.
  float side = e.x * ( at.y - lavaBounceLine.y ) - e.y * ( at.x - lavaBounceLine.x ) < 0.0 ? -1.0 : 1.0;
  float river = lavaRiverLight( mix( lavaRiverWay.x, lavaRiverWay.y, u ), side, lavaRiverWay.z ) / ${LAVA_RIVER.even.toFixed(2)};
  return lavaBounceK.x * river * ends * max('''
u = sub(u, a, b)
u = sub(u, "    shader.uniforms.lavaBounceK = lavaBounceK\n", "    shader.uniforms.lavaBounceK = lavaBounceK\n    shader.uniforms.lavaRiverWay = lavaRiverWay\n", 2)
open(U,'w').write(u)
# --- index.ts
x = sub(x, "LAVA_BOUNCE, fillNear, lavaBounceK, lavaBounceLine,", "LAVA_BOUNCE, LAVA_RIVER, LAVA_RIVER_GLSL, fillNear, lavaBounceK, lavaBounceLine, lavaRiverWay,")
open(I,'w').write(x)
