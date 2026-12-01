// What the wounds are drawn with: the hole (a body below the floor, seen through its mouth), the flat marks on the floor (soot, cracks, molten edges) and their added light.
import * as THREE from 'three'
import { ARENA, PAGE, SLABS, inset } from '../layout'
import { KEEP, walkLine } from '../clear'
import { SIZE } from '../../boss/look1/pose'
import { WORDS } from './arrow'

// How far from the arrow's last walk and from the words over the button a crack's dark hairline stays by day, px.
export const HAIR_OFF = { walk: 190, words: 60 } as const
const glf = (v: number): string => v.toFixed(1)
// (The Builder, 6:45 PM MT.) The scorched band round the channel by day: `more` px wider than the soot lip at the button, running out to nothing `reach` px before the button and after it.
// (The Builder, 7:38 PM MT: about twice as wide at the button.) `lip`: the soot lip's own half width by day; `ragged`: px the edge wanders either way; `edge`: the share of the width from which it thins out.
// `spray`: px past the broken edge over which crumbs of soot lie; `grit`: the size of the ground's cell that holds one crumb, px.
// (The band stays off the words over the button: lip + more + ragged is less than their distance from the beam's line; held by a test.)
export const BAND = { taken: 30, lip: 62, more: 150, ragged: 13, edge: 0.86, reach: [340, 640], power: 1.3, block: [64, 46], step: 56, joints: 0.5, vein: { wander: 34, jag: 7, long: 210 }, spray: 60, grit: 6,
  // (The Builder, 12:32 AM MT, December 1, on the soot at 10250.) chip: the larger chips past the band's edge: px to a cell, the least and most of a chip's half size in cells, the share of the spray they reach
  // (the fine grit goes on to its end, the smallest specks outermost), how far their shadow falls, px. clear: px the grit and the chips keep from the box of the words Click to submit.
  // ember: by day the band's embers are a few single dots and three short veins on its own joints near its rim: each vein's place along the beam from the button (px), its side of the cut, and its half length and half width, px.
  chip: { cell: 13, size: [0.12, 0.46], share: 0.6, shadow: 4 }, clear: 14,
  ember: { veins: [[-170, 1], [120, -1], [330, 1]], long: 34, wide: 15, rim: 0.7 } } as const
// How the day's scorch takes the wreck by the cut: full within `near` px of the blast's line, none from `far`; `dark`: the share of its light a piece loses at the lip.
export const SCORCHED = { near: 45, far: 150, dark: 0.72, lip: 170 } as const
export const bandAt = (along: number): number => Math.max(0, 1 - Math.abs(along) / (along < 0 ? BAND.reach[0] : BAND.reach[1])) ** BAND.power

// What every wound reads for the picture now drawn: the film frame, what is left of the room's light for things that give no light of their own, and how dark the room is (0 day to 1 storm dusk).
// burntAt: the film frame the boss came down at: what is made hot after it (the finishing blast's furrow) is not burnt out.
// blast: the finishing beam's line on the floor (arena frame: where it begins, where it ends). blastK: how far it has put out what glowed near it before (0 to 1), how far that reaches, px, and the film frame it fires at.
// burnt: where the boss came down (arena x, y), how far the burnt ground reaches, px, and how far it has cooled what glowed there (0 to 1).
// cool: the arena helper's cooling number (lavaAt(frame).cool, 0 to 1): what glows of the wounds dies with the lava field, by the factor the two of us agreed, 1 - 0.9 * cool (the Builder, 3:21 PM MT).
// Frames over which the finishing beam's own dust thins out at the beam's end.
export const DUST_OUT = 12
export const now = { dust: { value: new THREE.Vector2(1e9, 1e9) }, hot: { value: 0 }, front: { value: 1e9 }, day: { value: new THREE.Vector3(0, BAND.lip, 0.97) }, cool: { value: 0 }, fill: { value: new THREE.Vector2(0, 0) }, lipFrom: { value: 1e9 }, lipLong: { value: 200 }, flat: { value: new THREE.Vector4(0, 0, 0, 1e9) }, frame: { value: 0 }, dim: { value: 1 }, night: { value: 0 }, lava: { value: 0 }, burnt: { value: new THREE.Vector4(0, 0, 1, 0) }, burntAt: { value: 1e9 }, beam: { value: 0 }, beamAt: { value: new THREE.Vector4(0, 0, 0, 0) }, beamWay: { value: new THREE.Vector4(1, 0, 100, 0) }, blast: { value: new THREE.Vector4(0, 0, 1, 0) }, blastK: { value: new THREE.Vector3(0, 1, 1e9) } }

// Molten ground by its heat, 0 to 1: a dark crust, dull red, orange, yellow. White is kept for the arrow's beam and the boss's core.
const LAVA = /* glsl */ `
vec3 wLava( float t ) {
  vec3 c = mix( vec3( 0.03, 0.016, 0.012 ), vec3( 0.62, 0.07, 0.012 ), smoothstep( 0.06, 0.3, t ) );
  c = mix( c, vec3( 1.9, 0.56, 0.05 ), smoothstep( 0.28, 0.62, t ) );
  return mix( c, vec3( 2.3, 1.05, 0.16 ), smoothstep( 0.62, 1.0, t ) );
}
float wHash( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
float wNoise( vec2 p ) {
  vec2 i = floor( p ), f = fract( p );
  f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( wHash( i ), wHash( i + vec2( 1.0, 0.0 ) ), f.x ), mix( wHash( i + vec2( 0.0, 1.0 ) ), wHash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );
}
// Broken ground: how far a place is from the nearest joint between two blocks, in blocks (0 on the joint). Straight joints that meet at angles: cracks, not worms.
float wCrack( vec2 p ) {
  vec2 i = floor( p ), f = fract( p );
  float a = 8.0, b = 8.0;
  for ( int y = -1; y <= 1; y++ ) for ( int x = -1; x <= 1; x++ ) {
    vec2 g = vec2( float( x ), float( y ) );
    float dd = length( g + vec2( wHash( i + g ), wHash( i + g + 17.3 ) ) - f );
    if ( dd < a ) { b = a; a = dd; } else if ( dd < b ) b = dd;
  }
  return b - a;
}
`

// The hole. Its body lies below the floor; each corner is drawn where the eye's ray through it crosses the floor (the same place in the picture, the floor's own depth),
// so the floor does not hide it and whatever stands in front still does. A pixel whose ray does not pass through the mouth is thrown away: only what the mouth lets be seen is seen.
// aC: the mouth's middle (x, y), its radius or half width, the film frame it is made. aD: for a hole its heading, its stretch, cooling seconds, what stays lit; for the trench the unit across it, cooling seconds, what stays lit.
// aAmp, aPh: a hole's own outline. aS: how deep the corner lies (0 rim to 1 bed) and how the room's light falls on it.
const HOLE_VERTEX = /* glsl */ `
uniform vec3 uEye;
uniform float uLift;
uniform float uFrame;
attribute vec4 aC;
attribute vec4 aD;
attribute vec4 aAmp;
attribute vec4 aPh;
attribute vec2 aS;
varying vec2 vX;
varying vec2 vP;
varying vec4 vC;
varying vec4 vD;
varying vec4 vAmp;
varying vec4 vPh;
varying vec2 vS;
varying float vFlat;
uniform vec4 uFlat;
uniform vec4 uBlast;
uniform vec2 uFill;
void main() {
  vec3 at = position;
  vFlat = 0.0;
#ifndef TRENCH
  // (The Builder and the boss helper, 2:56 PM MT: from the fire the ground he walks and kneels on is flat. uFlat: the kneel spot, the radius round it, the film frame of the fire.)
  // A crater that reaches into that round is laid flat by the blast: no hollow, its cracks and scorch stay.
  vFlat = step( distance( aC.xy, uFlat.xy ), uFlat.z + aC.z ) * smoothstep( 0.0, 14.0, uFrame - uFlat.w );
  // (The Builder, 3:21 and 3:46 PM MT: the round disc with a ring above the button goes.) A crater within uFill.x px of the blast's line is laid flat by it too, uFill.y frames after the fire.
  vec2 way = uBlast.zw - uBlast.xy;
  float on = clamp( dot( aC.xy - uBlast.xy, way ) / max( 1.0, dot( way, way ) ), 0.0, 1.0 );
  vFlat = max( vFlat, step( distance( aC.xy, uBlast.xy + way * on ), uFill.x ) * smoothstep( 0.0, 14.0, uFrame - uFlat.w - uFill.y ) );
  at.z *= 1.0 - vFlat;
#endif
#ifdef FURROW
  // (The Builder, 1:17 PM MT: the bed deepening for as long as the beam burns.) aD.z, aD.w are the bed's cooling numbers; aAmp.z: the share of its depth the cut has when the head passes.
  at.z *= mix( aAmp.z, 1.0, smoothstep( 0.0, 1.0, ( uFrame - aC.w ) / max( 1.0, aAmp.x - aC.w ) ) );
#endif
  float t = ( uEye.z - uLift ) / max( 1e-3, uEye.z - at.z );
  vec3 x = uEye + ( at - uEye ) * t;
  vX = x.xy;
  vP = position.xy;
  vC = aC; vD = aD; vAmp = aAmp; vPh = aPh; vS = aS;
  gl_Position = projectionMatrix * modelViewMatrix * vec4( x, 1.0 );
}
`
const HOLE_FRAGMENT = /* glsl */ `
uniform float uFrame;
uniform float uDim;
uniform float uNight;
uniform vec3 uDay;
varying vec2 vX;
varying vec2 vP;
varying vec4 vC;
varying vec4 vD;
varying vec4 vAmp;
varying vec4 vPh;
varying vec2 vS;
varying float vFlat;
uniform float uCool;
${LAVA}
// (The Builder, 1:28 and 2:09 PM MT: ONE channel from the arrow's place through the button's place, the craters second to it, fewer glowing patches elsewhere.)
// How far the finishing blast has put out what glowed at a place before it fired: all of it near the beam's line, none beyond its reach.
uniform float uBeam;
uniform vec4 uBlast;
uniform vec3 uBlastK;
uniform vec4 uBeamAt;
uniform vec4 uBeamWay;
uniform float uLipFrom;
uniform float uLipLong;
uniform float uFront;
float wQuench( vec2 p, float born ) {
  vec2 v = uBlast.zw - uBlast.xy;
  float t = clamp( dot( p - uBlast.xy, v ) / max( 1.0, dot( v, v ) ), 0.0, 1.0 );
  return uBlastK.x * step( born, uBlastK.z - 0.5 ) * smoothstep( uBlastK.y, uBlastK.y * 0.45, distance( p, uBlast.xy + v * t ) );
}
void main() {
  float age = ( uFrame - vC.w ) / 60.0;
  if ( age < 0.0 ) discard;
  vec2 d = vX - vC.xy;
  float grain = 0.75 + 0.5 * wNoise( vP * 0.7 );
#ifdef TRENCH
#ifdef FURROW
  // The furrow's mouth: its two wandering lips (vPh.x, vPh.y: px from its middle on either side).
  float across = dot( d, normalize( vD.xy ) );
  if ( across > vPh.y || across < -vPh.x ) discard;
#else
  if ( abs( dot( d, normalize( vD.xy ) ) ) > vC.z ) discard;
#endif
#ifdef FURROW
  float bed = smoothstep( 0.86, 0.94, vS.x );
#else
  float bed = smoothstep( 0.5, 0.95, vS.x );
#endif
  float crust = wNoise( vP * 0.13 );
  // White and yellow only at the head, a third of a second behind the beam; then orange; then a dull red under a black crust, for good.
  float head = exp( -age / 0.2 );
  float warm = exp( -age / 1.3 );
  float tBed = max( head, max( 0.6 * warm * ( 0.5 + 0.5 * crust ), vD.w * 0.42 * smoothstep( 0.35, 0.8, crust ) ) );
  float tWall = max( 0.9 * head, 0.52 * warm + 0.2 * vD.w );
  float wallLight = 1.0;
#ifndef FURROW
  // The swept beam's old trench near the finishing beam's line is blown out by it as the craters are.
  { float quench = wQuench( vX, vC.w ); tBed *= 1.0 - 0.86 * quench; tWall *= 1.0 - 0.8 * quench; }
#endif
#ifdef FURROW
  // The finishing blast's furrow. vAmp.x: the film frame the beam goes out; vAmp.y: the seconds the bed cools in after it.
  // While the beam burns the bed is white-hot; then orange, cooling to a dull red under a broken black crust.
  float since = ( uFrame - vAmp.x ) / 60.0;
  // (The Builder, 11:26 AM MT: depth before glow. Brightest in the 30 frames after the beam, a dull red crust with thin glowing veins by two and a half seconds; never a flat orange fill.)
  float left = since < 0.0 ? 1.0 : vD.w + ( 1.0 - vD.w ) * exp( -max( 0.0, since - 0.2 ) / vAmp.y );
  float plates = 0.6 * wNoise( vP * 0.045 ) + 0.4 * wNoise( vP * 0.13 + 7.0 );
  // Rubble on the bed: broken pieces of the floor that fell in, in heaps; no vein runs over a piece.
  float rub = smoothstep( 0.6, 0.66, wNoise( vP * 0.05 + 9.0 ) ) * smoothstep( 0.3, 0.5, wNoise( vP * 0.017 + 2.0 ) );
  // The veins: thin, in patches, orange while the bed is hot, a dull red by two and a half seconds.
  float joint = ( 1.0 - smoothstep( 0.0, 0.025 + 0.3 * left * left, abs( plates - 0.5 ) ) ) * ( 0.2 + 0.8 * smoothstep( 0.3, 0.62, wNoise( vP * 0.011 + 5.0 ) ) ) * ( 1.0 - rub );
  tBed = since < 0.0 ? 1.0 : left * left * ( 0.1 + 0.6 * smoothstep( 0.35, 0.8, crust ) ) * ( 1.0 - 0.7 * rub ) + ( 0.2 + 0.7 * left ) * joint;
  tWall = since < 0.0 ? 0.95 : 0.8 * left * left;
  // (The Builder, 3:08 PM MT: where he walks and kneels a scorched, cracked trough with low torn lips, not a pit. vAmp.w: the share of the full depth the cut has here.)
  // The shallow trough has no molten bed and no lit walls once the beam is gone: a black scorched bed, its cracks glowing and then dull red, the rubble on it.
  float trough = 1.0 - smoothstep( 0.1, 0.45, vAmp.w );
  if ( since >= 0.0 ) { tBed = mix( tBed, ( 0.16 + 0.6 * left ) * joint, trough ); tWall *= 1.0 - trough; }
  wallLight = since < 0.0 ? 1.0 : smoothstep( 0.1, 0.6, left );
#endif
#else
  float c = cos( vD.x ), s = sin( vD.x );
  vec2 q = vec2( ( d.x * c + d.y * s ) / vD.y, d.y * c - d.x * s );
  float th = atan( q.y, q.x );
  float edge = vC.z * ( 1.0 + vAmp.x * cos( th - vPh.x ) + vAmp.y * cos( 2.0 * th - vPh.y ) + vAmp.z * cos( 3.0 * th - vPh.z ) + vAmp.w * cos( 5.0 * th - vPh.w ) );
  if ( length( q ) > edge * min( 1.0, 0.4 + age * 10.0 ) ) discard;
  float bed = smoothstep( 0.6, 0.82, vS.x );
  vec2 rp = vP + vec2( 0.0, fract( vC.w * 0.013 ) * 400.0 );
  // Broken rock: lumps of two sizes, darker where a lump stands up; the glow lies between them and falls off toward the rim.
  float rock = 0.6 * wNoise( rp * 0.21 ) + 0.4 * wNoise( rp * 0.57 );
  float fall = 1.0 - smoothstep( 0.15, 0.95, length( q ) / max( 1.0, edge ) );
  float core = smoothstep( 0.86, 1.0, vS.x );
  float heat = vD.w + ( 1.0 - vD.w ) * exp( -age / vD.z );
  float flash = exp( -age / ( 0.3 * vD.z ) );
  // A dark crust with veins that stay lit and a core that is the last to cool; by day nothing of it burns brighter than orange.
  float tBed = min( 0.75 + 0.25 * uNight, ( 0.2 + 0.8 * heat ) * fall * ( 0.25 + 0.75 * smoothstep( 0.3, 0.75, rock ) ) + 0.5 * heat * core * fall + flash * ( 0.35 + 0.65 * core ) );
  float tWall = 0.34 + 0.3 * heat;
  float wallLight = 0.3 + 0.7 * heat;
  // An older crater near the finishing beam's line is blown out by it: a dark bowl with a few dull veins.
  float quench = wQuench( vC.xy, vC.w );
  grain *= 1.0 - 0.8 * quench;
  tBed *= 1.0 - 0.86 * quench;
  tWall *= 1.0 - 0.8 * quench;
  wallLight *= 1.0 - 0.8 * quench;
#endif
  // (The Builder, 3:21 PM MT: after the cooling these places are dark crust with a few embers, not fields of light; from 10069 the Submit button is the brightest warm thing.)
  float alive = 1.0 - uCool;
  tBed *= alive; tWall *= alive; wallLight *= alive;
  // The wall: a thin pale lip where the page's ceramic broke, then the dark under it, lit by the room on one side and, low down, by its own bed.
#ifdef FURROW
  // (From above the cut is drawn by its two lips: the pale broken edge of the floor on both sides of a dark channel.)
  // (The Builder, 2:09 PM MT: a bright torn edge on the lips.) While the beam burns the broken edge of the floor takes its light: blue-white, on both lips.
  // (The Builder, 6:45 PM MT: the pale lips go; the lips are broken slab edges, scorched dark toward the cut.) Pale only in the beam's own light; once it is out, a scorched broken edge.
  vec3 lipCol = mix( vec3( 0.1, 0.088, 0.078 ) * ( 0.65 + 0.7 * wNoise( vP * 0.3 + 2.0 ) ), vec3( 0.52, 0.5, 0.47 ), uBeam ) + vec3( 0.5, 0.68, 1.05 ) * uBeam;
#elif defined( TRENCH )
  vec3 lipCol = vec3( 0.2, 0.175, 0.155 );
#else
  vec3 lipCol = vec3( 0.56, 0.55, 0.53 );
#endif
#ifdef FURROW
  // Two walls of broken ceramic: the one that faces the room's light pale, the other in shade, both darker toward the bed, with the layers of the floor showing.
  // (The Builder, 11:50 AM MT: a dark, deep channel; its walls in shade on one side and lit from the glow at the bottom on the other.)
  float layer = 0.84 + 0.16 * step( 0.5, fract( vS.x * 3.0 + 1.1 * wNoise( vP * 0.05 ) ) );
  float block = 0.65 + 0.7 * wNoise( vP * 0.045 + 3.0 );
  // (The Builder, 2:56 PM MT: a dark bed, torn pale lips. From above the walls stood paler than the scorched ground round them and the cut read as a grey lump: MEASURED 93, 77, 68 of 255 against 17, 13, 12. The walls are dark now, darker toward the bed.)
  // (The trough's low lips are torn and pale over half their slope, in pieces: the broken edge of the page's ceramic, seen from above.)
  float tear = wNoise( vP * 0.21 + 4.0 );
  float lipTo = mix( 0.09 + 0.16 * tear, 0.3 + 0.5 * tear, trough );
  vec3 wall = mix( lipCol * mix( 1.0, 0.75 + 0.5 * wNoise( vP * 0.5 ), trough ), vec3( 0.034, 0.03, 0.027 ) * ( 1.0 + 1.5 * uDay.x ) * layer * block * ( 1.0 - 0.85 * smoothstep( 0.05, 0.7, vS.x ) * ( 1.0 - 0.5 * uDay.x ) ), smoothstep( lipTo * 0.6, lipTo, vS.x ) ) * mix( vS.y, 0.6 + 0.4 * vS.y, trough ) * ( 0.35 + 0.65 * uDim );
  // (The Builder, 12:38 PM MT: two walls lit from below by the furrow's glow.) Both walls take the bed's light, strongest at their foot; the wall in shade has nothing else.
  // (Not a flat orange face: the light climbs the wall from its foot and dies within the lower half, broken by the wall's own blocks and layers.)
  // (The Builder, 7:38 PM MT: the bed right of the button as rock, not an orange-brown strip; the trough left of the button without its dark outline, widening into the band.)
  // By day the cut's ground is charred rock in blocks, bed and trough alike; the trough's low walls are that rock too, so it has no outline and lies in the band as its cracked middle.
  vec3 rockDay = vec3( 0.062, 0.056, 0.051 ) * ( 0.5 + 0.85 * ( 0.55 * wNoise( vP * 0.16 + 3.0 ) + 0.45 * wNoise( vP * 0.47 + 11.0 ) ) ) * ( 0.42 + 0.58 * smoothstep( 0.03, 0.2, wCrack( vP * 0.045 + 3.0 ) ) );
  wall = mix( wall, rockDay * ( 0.8 + 0.2 * vS.y ), trough * uDay.x * ( 1.0 - uBeam ) );
  wall += vec3( 0.95, 0.27, 0.04 ) * ( 1.0 - 0.92 * uDay.x ) * alive * ( 1.0 - trough ) * ( since < 0.0 ? 0.0 : 0.05 + 0.95 * left ) * pow( smoothstep( 0.22, 0.98, vS.x ), 1.7 ) * ( 0.7 + 0.3 * smoothstep( 0.1, 0.8, vS.y ) ) * layer * clamp( block * block, 0.25, 1.4 );
#else
  vec3 wall = mix( lipCol, vec3( 0.15, 0.13, 0.12 ) * 0.6, smoothstep( 0.0, 0.16, vS.x ) ) * vS.y * grain * uDim;
#endif
  wall += wLava( tWall ) * wallLight * smoothstep( 0.12, 0.9, vS.x ) * ( 0.5 + 0.5 * uNight );
  vec3 floorCol = wLava( tBed ) * ( 1.0 + 0.5 * uNight );
#ifdef FURROW
  // (The Builder, 2:56 and 3:21 PM MT: a dark bed; ONE dark channel. MEASURED from above at 10106: the cold bed stood brown, 75, 58, 51 of 255, on scorched ground of 17, 13, 12. A cold bed has no warm base colour now: black crust, its veins, the rubble.)
  floorCol *= smoothstep( 0.02, 0.12, tBed );
  // The crust itself: dark broken plates, in the shade of the near wall on that side.
  floorCol += ( vec3( 0.0045, 0.004, 0.0036 ) * ( 0.3 + 1.4 * plates ) + vec3( 0.075, 0.068, 0.062 ) * rub * ( 0.45 + 0.55 * wNoise( vP * 0.4 ) ) ) * clamp( vS.y * 1.3, 0.1, 1.0 ) * ( 0.35 + 0.65 * uDim ) * ( 1.0 - smoothstep( 0.12, 0.45, tBed ) );
  // (The Builder, 6:45 PM MT: the bed is charred rock one can see by day: dark grey, rough, with embers glowing in its cracks. Not flat black: a bed, not a hole.)
  float bedCrack = 1.0 - smoothstep( 0.005, 0.024, abs( plates - 0.5 ) );
  {
    float rock = 0.55 * wNoise( vP * 0.16 + 3.0 ) + 0.45 * wNoise( vP * 0.47 + 11.0 );
    floorCol += rockDay * ( 0.75 + 0.5 * rock ) * ( 1.0 - 0.85 * bedCrack ) * uDay.x * clamp( vS.y * 1.3, 0.6, 1.0 ) * ( 1.0 - smoothstep( 0.12, 0.45, tBed ) );
  }
#endif
#ifdef FURROW
  // (The Builder, 5:16 PM MT: ONE channel through the button by day too, with embers in it.) A few small embers in the cold bed, dull and slowly breathing, in drifts with dark between:
  // far below the Submit button's own light, which stays the brightest warm thing.
  vec3 embers;
  {
    float drift = smoothstep( 0.36, 0.62, wNoise( vX * 0.035 + 9.0 ) );
    float ember = smoothstep( 0.8, 0.9, wNoise( vX * 0.42 + 41.0 ) ) * drift;
    embers = vec3( 0.78, 0.24, 0.04 ) * ember * ( 0.6 + 0.4 * sin( uFrame * 0.06 + vX.x * 0.21 + vX.y * 0.13 ) ) * ( 1.0 - smoothstep( 0.12, 0.45, tBed ) );
    // (in the cracks of the bed: thin glowing lines in stretches, dark between)
    embers += vec3( 0.8, 0.23, 0.035 ) * bedCrack * smoothstep( 0.42, 0.7, wNoise( vX * 0.02 + 27.0 ) ) * ( 0.55 + 0.3 * sin( uFrame * 0.045 + vX.x * 0.08 ) ) * uDay.x * ( 1.0 - smoothstep( 0.12, 0.45, tBed ) );
    // (The Builder, 6:45 PM MT: the button sits in it with its glow under it.) The fallen button's own light on the bed round it.
    embers += vec3( 0.62, 0.2, 0.035 ) * 0.5 * uDay.x * ( 1.0 - smoothstep( 2.0, 24.0, length( max( abs( vX - vec2( ${glf(KEEP.button.x - PAGE.w / 2)}, ${glf(PAGE.h / 2 - KEEP.button.y)} ) ) - vec2( ${glf(SIZE.button.w / 2)}, ${glf(SIZE.button.h / 2)} ), 0.0 ) ) ) );
  }
#endif
#ifndef FURROW
  // (The Builder, 4:05 PM MT: the ground follows the day.) By day the cold bed of a crater or a pit is grey rubble in shade, not a black blot on the pale floor.
  floorCol += vec3( 0.2, 0.19, 0.18 ) * ( 0.35 + 0.9 * wNoise( vP * 0.4 ) ) * ( 0.5 + 0.5 * wNoise( vP * 1.3 + 7.0 ) ) * uDay.x * clamp( vS.y * 1.3, 0.35, 1.0 ) * ( 1.0 - smoothstep( 0.12, 0.45, tBed ) );
#endif
  vec3 col = mix( wall, floorCol, bed );
#ifdef FURROW
  // (on the bed and low on the walls, wherever the eye looks down into the cut)
  col += embers * max( bed, smoothstep( 0.4, 0.75, vS.x ) );
#endif
#ifdef FURROW
  // (The Builder, 2:56 and 3:46 PM MT: the lip glows white-blue at the head of the beam as it travels, and runs ahead of it.) From the tear in front of the head back to uLipLong px behind it, on the torn lip only,
  // in pieces as the lip is torn; never one flat white (no white-outs).
  // (uFront: how far along the beam the ground has torn open: the head itself at first, then the slower tearing front behind it.)
  float behind = uFront - dot( vX - uBeamAt.xy, uBeamWay.xy );
  float headK = uBeam * step( uLipFrom, uFrame ) * ( 1.0 - smoothstep( 0.0, uLipLong, behind ) );
  col += vec3( 0.5, 0.78, 1.3 ) * headK * ( 1.0 - smoothstep( lipTo, lipTo * 2.2 + 0.12, vS.x ) ) * ( 0.45 + 0.9 * tear );
#endif
#ifdef FURROW
  // White-hot, but not one flat white: the melt shows its grain (no white-outs).
  // (The Builder, 3:46 PM MT: white-blue at the beam, not orange.)
  col = mix( col, vec3( 1.5, 1.95, 2.5 ) * ( 0.62 + 0.38 * smoothstep( 0.25, 0.75, crust ) ), bed * ( 1.0 - smoothstep( -0.05, 0.3, since ) ) );
#endif
#ifndef FURROW
  // (The Builder, 4:05 and 4:44 PM MT: a pale floor all over with ONE dark channel.) As the day comes back every hole but the channel reads as a shallow dent in the pale floor: its walls and its bed
  // the floor's own grey, a little darker toward the bed and on the side away from the light, with its grain. The channel alone stays black.
  col = mix( col, vec3( 0.66, 0.645, 0.62 ) * max( uDim, 0.3 ) * ( 0.5 + 0.45 * vS.y ) * ( 1.0 - 0.3 * smoothstep( 0.15, 0.9, vS.x ) ) * ( 0.85 + 0.3 * wNoise( vP * 0.4 ) ), uDay.x * 0.82
#ifdef TRENCH
    // (A crack or the swept beam's trench keeps a thin dark line down its middle: a crack in a pale floor, not a pale ribbon.)
    * ( 1.0 - 0.9 * smoothstep( 0.45, 0.8, vS.x ) )
#endif
  );
#ifdef TRENCH
  // (The Builder, 5:16 PM MT: no pale forked lines, nothing drawn across the pale slab; a few thin dark hairlines that leave the cut.)
  // As the day returns a crack or the swept beam's old trench gives the floor back, in grains. What stays is a hairline down its middle, broken, and only near the finishing beam's cut.
  {
    vec2 bv = uBlast.zw - uBlast.xy;
    float bt = clamp( dot( vX - uBlast.xy, bv ) / max( 1.0, dot( bv, bv ) ), 0.0, 1.0 );
    float nearCut = 1.0 - smoothstep( 80.0, 210.0, distance( vX, uBlast.xy + bv * bt ) );
    float hair = step( abs( dot( d, normalize( vD.xy ) ) ), 1.3 ) * step( 0.5, nearCut * ( 0.55 + 0.9 * wNoise( vP * 0.04 + 3.0 ) ) );
    // (The Builder, 5:51 PM MT: nothing lies across the arrow or the words, dark or pale.) No hairline within HAIR_OFF.walk px of the line the arrow walks to the button, none within HAIR_OFF.words px of the words.
    {
      vec2 wa = vec2( ${glf(walkLine().from.x - PAGE.w / 2)}, ${glf(PAGE.h / 2 - walkLine().from.y)} ), wb = vec2( ${glf(walkLine().to.x - PAGE.w / 2)}, ${glf(PAGE.h / 2 - walkLine().to.y)} );
      float wt = clamp( dot( vX - wa, wb - wa ) / dot( wb - wa, wb - wa ), 0.0, 1.0 );
      hair *= step( ${glf(HAIR_OFF.walk)}, distance( vX, wa + ( wb - wa ) * wt ) );
      hair *= step( ${glf(HAIR_OFF.words)}, length( max( abs( vX - vec2( ${glf(WORDS.x - PAGE.w / 2)}, ${glf(PAGE.h / 2 - WORDS.y)} ) ) - vec2( ${glf(WORDS.half[0])}, ${glf(WORDS.half[1])} ), 0.0 ) ) );
    }
    if ( hair < 0.5 && wNoise( vP * 0.7 + 5.0 ) < uDay.x * 1.3 - 0.15 ) discard;
    col = mix( col, vec3( 0.035, 0.03, 0.028 ), hair * uDay.x );
  }
#endif
#endif
  // Laid flat by the finishing blast: scorched ground with its cracks, nothing pale, nothing lit.
  col = mix( col, ( vec3( 0.012, 0.01, 0.009 ) + 0.05 * wall ) * ( 0.6 + 0.8 * grain ), vFlat );
  // (The Builder, 4:05 PM MT: the ground outside the channel goes pale as the day comes back.) A crater the blast laid flat is then broken pale floor with dark joints, not a black disc.
  // Mottled and grainy, a few dark pits in it: no rings, no flat fill.
  float mendPit = smoothstep( 0.7, 0.86, wNoise( vP * 0.5 + 31.0 ) );
  vec3 mend = vec3( 0.6, 0.585, 0.56 ) * max( uDim, 0.3 ) * ( 0.62 + 0.3 * wNoise( vP * 0.045 + 11.0 ) + 0.22 * wNoise( vP * 0.9 ) ) * ( 1.0 - 0.55 * mendPit );
  col = mix( col, mend, vFlat * uDay.x * 0.9 );
  // And the mend gives way to the floor itself, in patches, so that by full day the floor there (and any word on it) is the room's own: a pale floor with one dark channel.
  if ( vFlat > 0.5 && wNoise( vP * 0.09 + 19.0 ) * 0.8 + wNoise( vP * 0.6 + 3.0 ) * 0.2 < uDay.x * 1.25 - 0.2 ) discard;
  gl_FragColor = vec4( col, 1.0 );
}
`

export function holeStuff(trench: boolean, furrow = false): THREE.ShaderMaterial {
  const m = new THREE.ShaderMaterial({
    uniforms: { uEye: { value: new THREE.Vector3(0, 0, 3000) }, uLift: { value: furrow ? 2.5 : 1 }, uFront: now.front, uDay: now.day, uFrame: now.frame, uDim: now.dim, uNight: now.night, uBlast: now.blast, uBlastK: now.blastK, uBeam: now.beam, uFlat: now.flat, uCool: now.cool, uFill: now.fill, uLipFrom: now.lipFrom, uBeamAt: now.beamAt, uBeamWay: now.beamWay, uLipLong: now.lipLong },
    vertexShader: HOLE_VERTEX, fragmentShader: HOLE_FRAGMENT, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -12
  })
  if (trench) m.defines = furrow ? { TRENCH: 1, FURROW: 1 } : { TRENCH: 1 }
  return m
}

// A hole's mesh reads where the eye is in its own frame before each drawing of it: every lens, every sample, every slab's tilt.
const inv = new THREE.Matrix4(), eye = new THREE.Vector3()
export function holeMesh(g: THREE.BufferGeometry, m: THREE.ShaderMaterial): THREE.Mesh {
  const mesh = new THREE.Mesh(g, m)
  mesh.frustumCulled = false
  mesh.onBeforeRender = (_r, _s, camera): void => {
    eye.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(inv.copy(mesh.matrixWorld).invert())
    ;(m.uniforms.uEye!.value as THREE.Vector3).copy(eye)
    m.uniformsNeedUpdate = true
  }
  return mesh
}

// A flat mark on the floor. aCol: its colour without heat and how thick it lies. aLife: the film frame it is made, cooling seconds, how much of it glows (0 to 1), what stays lit for good.
const MARK_VERTEX = /* glsl */ `
attribute vec4 aCol;
attribute vec4 aLife;
varying vec4 vCol;
varying vec4 vLife;
varying vec2 vP;
void main() {
  vCol = aCol; vLife = aLife; vP = position.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}
`
const MARK_FRAGMENT = /* glsl */ `
uniform float uFrame;
uniform float uDim;
uniform float uNight;
uniform vec3 uDay;
uniform sampler2D uMap;
uniform float uSlab;
uniform vec4 uBurnt;
uniform float uBurntAt;
uniform float uCool;
uniform float uBeam;
uniform float uHot;
uniform float uLipFrom;
uniform float uFront;
uniform vec4 uBeamAt;
uniform vec4 uBeamWay;
varying vec4 vCol;
varying vec4 vLife;
varying vec2 vP;
${LAVA}
// (The Builder, 1:28 and 2:09 PM MT: ONE channel from the arrow's place through the button's place, the craters second to it, fewer glowing patches elsewhere.)
// How far the finishing blast has put out what glowed at a place before it fired: all of it near the beam's line, none beyond its reach.
uniform vec4 uBlast;
uniform vec3 uBlastK;
float wQuench( vec2 p, float born ) {
  vec2 v = uBlast.zw - uBlast.xy;
  float t = clamp( dot( p - uBlast.xy, v ) / max( 1.0, dot( v, v ) ), 0.0, 1.0 );
  return uBlastK.x * step( born, uBlastK.z - 0.5 ) * smoothstep( uBlastK.y, uBlastK.y * 0.45, distance( p, uBlast.xy + v * t ) );
}
void main() {
  float age = ( uFrame - vLife.x ) / 60.0;
  if ( age < 0.0 ) discard;
  // Only the part that lies on this slab's own top: the same drawing hangs on every slab, and each carries its share.
  // Its edge at the slab's edge is soft over a few px, not a stair of whole px: how many of five places round this one lie on the slab.
  float onSlab = 0.0;
  for ( int tap = 0; tap < 5; tap++ ) {
    vec2 off = tap == 0 ? vec2( 0.0 ) : tap == 1 ? vec2( 2.2, 0.7 ) : tap == 2 ? vec2( -2.2, -0.7 ) : tap == 3 ? vec2( -0.7, 2.2 ) : vec2( 0.7, -2.2 );
    onSlab += step( abs( texture2D( uMap, ( vP + off + vec2( 960.0, 540.0 ) ) / vec2( 1920.0, 1080.0 ) ).r * 255.0 - uSlab ), 0.5 );
  }
  if ( onSlab < 0.5 ) discard;
  onSlab *= 0.2;
  // A cooling time below nothing marks a stain: it has no heat and ends in flecks.
  float heat = vLife.w + ( 1.0 - vLife.w ) * exp( -age / max( 1e-3, vLife.y ) );
  // Where the boss came down the ground is burnt out: what glowed there has cooled to a crust.
  heat *= 1.0 - 0.88 * uBurnt.w * smoothstep( uBurnt.z, uBurnt.z * 0.6, distance( vP, uBurnt.xy ) ) * step( vLife.x, uBurntAt + 0.5 );
  // And where the finishing beam passed, what glowed before it is put out.
  heat *= 1.0 - 0.9 * wQuench( vP, vLife.x );
  // And all of it dies with the lava field (the arena helper's cooling number).
  heat *= 1.0 - uCool;
#ifdef GLOW
  // Added light: next to nothing by day, where the pale floor would hide it, the wound's own light in the dark room.
  // A mark whose third number is 2 is the flash of the blow itself: seen by day as well, gone in a few frames.
  // (A glow whose blue is over 1.5 is the finishing beam's own light on the torn lip: white-blue, while the beam burns, not before uLipFrom.)
  vec3 light = vCol.b > 1.5 ? vec3( 0.5, 0.78, 1.3 ) * uBeam * step( uLipFrom, uFrame ) : wLava( 0.3 + 0.5 * heat );
  gl_FragColor = vec4( light * heat * vCol.a * onSlab * min( 1.0, vLife.z ) * ( vLife.z > 1.5 ? 0.55 + 0.45 * uNight : 0.03 + 0.97 * uNight * uNight ), 1.0 );
#else
  // What stays molten is not one flat colour: a dark crust in pieces with the bright melt between them.
  float crust = wNoise( vP * 0.17 ) * 0.7 + wNoise( vP * 0.47 ) * 0.3;
  float melt = heat * smoothstep( 0.32, 0.5, crust ) * ( 0.75 + 0.9 * crust );
  float a = vCol.a;
  float dayCap = 0.54;
  if ( vLife.z > 2.5 ) {
    // A molten patch: a ragged outline, red at its edge, yellow at its heart, by day as well.
    // It is a cluster of lumps, not one streak: fine noise breaks it up from within.
    float k = vCol.a + 0.5 * ( crust - 0.5 ) + 0.8 * ( wNoise( vP * 0.31 + 3.0 ) - 0.5 ) + 0.45 * ( wNoise( vP * 0.9 ) - 0.5 );
    a = smoothstep( 0.2, 0.36, k );
    // (The Builder, 9:56 AM MT: the glow deep orange to red inside the cracks, yellow only at a few hot spots, a dark red edge to every glowing line.)
    // Hot spots lie in a few places along the run, not all through it.
    float spot = smoothstep( 0.6, 0.78, wNoise( vP * 0.045 + 9.0 ) );
    // A fork (its first colour number is over a half) is a knot that stays yellow-white.
    float fork = step( 0.5, vCol.r );
    melt = heat * ( 0.2 + 0.2 * smoothstep( 0.42, 0.75, k ) + 0.12 * smoothstep( 0.85, 1.15, k ) + 0.15 * spot * smoothstep( 0.9, 1.2, k ) ) + fork * smoothstep( 0.5, 0.85, vCol.a ) * ( 0.3 + 0.35 * heat );
    dayCap = 0.95;
    if ( vLife.z > 3.5 ) {
      // (The Builder, 12:47 AM MT: ONE channel under the beam that opens behind the head of the beam, near end first, hot inside.)
      // The molten shoulder: the floor on both sides of the beam, from under its light out past it, melts open behind the tearing front: yellow next to the beam, orange and then red toward its ragged outer edge,
      // plates of dark crust riding on it there. It is as hot as the beam is strong (uHot) and goes out with it in a few frames; under it lies the soot of the band, which stays.
      float opened = smoothstep( 0.0, 0.2, age );
      // (It opens twice: the narrow bank behind the tearing front, the wide one behind the second front. See FURROW.hot.)
      float widened = smoothstep( 0.0, max( 1.0, vLife.w ), uFrame - vLife.y );
      float kk = mix( vCol.a, vCol.r, widened ) * ( 0.35 + 0.65 * opened ) + 0.4 * ( crust - 0.5 ) + 0.5 * ( wNoise( vP * 0.21 + 3.0 ) - 0.5 ) + 0.25 * ( wNoise( vP * 0.9 ) - 0.5 );
      a = smoothstep( 0.2, 0.3, kk ) * smoothstep( 0.0, 0.12, uHot );
      // (The Builder, 1:49 AM MT: crust plates larger and fewer.) Plates of 50 px and more, in patches, with bare melt between the patches.
      float jd = wCrack( vP / 50.0 + 5.0 + 0.3 * vec2( wNoise( vP * 0.05 + 3.0 ), wNoise( vP * 0.05 + 19.0 ) ) );
      float plate = smoothstep( 0.04, 0.12, jd ) * ( 1.0 - smoothstep( 0.6, 1.0, kk ) ) * smoothstep( 0.4, 0.55, wNoise( vP / 85.0 + 11.0 ) );
      // (The same ruling: deep orange to red, a thin bright thread only at the edge that touches the beam. Yellow and white are the beam's.)
      // Red at its outer edge, a deep orange toward the beam; the thread lies where the bank meets the beam's light, a few px wide, and wanders.
      float edge = mix( vCol.a, vCol.r, widened ) + 0.05 * ( wNoise( vP * 0.11 + 9.0 ) - 0.5 );
      float thread = smoothstep( 1.075, 1.09, edge ) * ( 1.0 - smoothstep( 1.1, 1.115, edge ) );
      melt = uHot * max( ( 0.23 + 0.13 * smoothstep( 0.3, 1.0, kk ) ) * ( 1.0 - 0.78 * plate ), 0.66 * thread * opened );
      dayCap = 1.0;
    }
  }
  vec3 c = mix( ( vLife.z > 2.5 ? vec3( 0.05, 0.03, 0.025 ) : vCol.rgb ) * uDim, wLava( min( melt, dayCap + 0.4 * uNight ) ) * ( 1.0 + 0.6 * uNight ), min( 1.0, vLife.z ) * smoothstep( 0.05, 0.22, melt ) );
  // Soot does not end on a line: it breaks up into flecks where it thins.
  float ragged = smoothstep( 0.2, 0.5, a + 0.8 * ( wNoise( vP * 0.07 ) - 0.5 ) + 0.5 * ( wNoise( vP * 0.42 ) - 0.5 ) );
  if ( vLife.y < 0.0 ) {
    // Thin soot is a warm brown, thick soot a grainy char.
    // Thick char is rough: coarse lumps and fine grain, with paler ash lying in its heart.
    float lump = 0.65 * wNoise( vP * 0.075 ) + 0.35 * wNoise( vP * 0.19 + 5.0 ), fine = wNoise( vP * 0.9 );
    // (The Builder, 7:38 PM MT: a deeper, smoother charcoal.)
    vec3 thick = vCol.rgb * mix( 0.45 + 0.8 * fine + 0.7 * lump, 0.78 + 0.22 * lump + 0.1 * fine, 0.85 * uDay.x );
    // Gravel: pale grit and dark pits in the char, at two sizes.
    float grit = smoothstep( 0.6, 0.82, wNoise( vP * 0.55 + 7.0 ) ) + 0.6 * smoothstep( 0.66, 0.85, wNoise( vP * 0.24 + 13.0 ) );
    float isChar = step( 0.012, vCol.r ) * step( vCol.r, 0.2 );
    // (By day the band is the approved picture's charred ground: one dark charcoal, not salt and pepper; the grit and the pits are calmed as the day comes back.)
    float calm = 1.0 - 0.85 * uDay.x;
    thick += vec3( 0.12, 0.11, 0.1 ) * grit * isChar * smoothstep( 0.6, 0.9, a ) * calm;
    thick *= 1.0 - 0.6 * calm * smoothstep( 0.7, 0.9, wNoise( vP * 0.5 + 31.0 ) );
    // A grain of a few px all through it: no flat fill.
    thick *= mix( 0.92, 0.62 + 0.76 * wNoise( vP * 0.34 + 41.0 ), calm );
    // A broken crust: the char lies in plates, darker than ash, with black joints between them.
    float joint = abs( fract( ( wNoise( vP * 0.06 + 23.0 ) + 0.35 * wNoise( vP * 0.17 + 5.0 ) ) * 5.0 ) - 0.5 );
    thick *= mix( 1.0, 0.9 - 0.6 * ( 1.0 - smoothstep( 0.03, 0.1, joint ) ), isChar * smoothstep( 0.55, 0.85, a ) );
    // Pale ash lies down the middle of the beam's path, in drifts.
    float ash = smoothstep( 0.928, 0.955, a ) * smoothstep( 0.28, 0.62, lump ) * isChar;
    thick = mix( thick, vec3( 0.4, 0.35, 0.285 ) * ( 0.62 + 0.5 * fine + 0.3 * grit ), 0.42 * ash );
    c = mix( vec3( 0.3, 0.235, 0.18 ), thick, smoothstep( 0.3, 0.8, a ) ) * uDim;
    // No outline, and no soft fog either: the edge is powder, broken up finely where the soot thins.
    float powder = smoothstep( 0.25, 0.55, a + 0.5 * ( fine - 0.5 ) + 0.5 * ( wNoise( vP * 0.31 ) - 0.5 ) );
    a = a * mix( ( 0.25 + 0.75 * ragged ) * ( 0.35 + 0.65 * powder ), 1.0, smoothstep( 0.6, 0.92, a ) );
  }
  if ( vLife.y < -1.5 ) {
    // Pale ash: a soft cream drift that thins in clouds, not on a line.
    float drift = 0.6 * wNoise( vP * 0.03 + 17.0 ) + 0.4 * wNoise( vP * 0.11 + 3.0 );
    c = vCol.rgb * ( 0.9 + 0.16 * wNoise( vP * 0.3 ) ) * ( 0.25 + 0.75 * uDim );
    a = vCol.a * smoothstep( 0.12, 0.62, vCol.a + 0.7 * ( drift - 0.5 ) );
    a *= smoothstep( 0.0, 1.6, age );
  }
  // (The Builder, 4:05 PM MT: the bed follows the day.) As the day comes back after the blast (uDay.x, the sky helper's roomDay, 0 to 1) the soot, the char and the cold crust
  // outside the channel thin away and the floor reads pale; the dark stays in the channel and on its soot lips (within uDay.y px of the blast's line).
  // (The Builder, 7:49 PM MT: a dark bed is left behind the head and glows in cracks, while the beam burns.) The finishing blast's own soot is hot from the frame the head passes: its joints glow beside the beam,
  // brightest in the first second and a half, and go on into the day's dull cracks.
  float hotK = step( uBlastK.z - 0.5, vLife.x ) * smoothstep( 0.0, 0.2, age ) * ( 0.5 + 1.0 * exp( -age / 1.4 ) );
  if ( uDay.x > 0.0 || hotK > 0.0 ) {
    vec2 dv = uBlast.zw - uBlast.xy;
    float dt = clamp( dot( vP - uBlast.xy, dv ) / max( 1.0, dot( dv, dv ) ), 0.0, 1.0 );
    // (The Builder, 6:45 PM MT: the scorched band of the approved picture round the channel: widest at the button, running out to a point at each end along the beam's line, with ember flecks.)
    float along = dot( vP - vec2( ${glf(KEEP.button.x - PAGE.w / 2)}, ${glf(PAGE.h / 2 - KEEP.button.y)} ), normalize( dv ) );
    float taper = pow( max( 0.0, 1.0 - abs( along ) / ( along < 0.0 ? ${glf(BAND.reach[0])} : ${glf(BAND.reach[1])} ) ), ${glf(BAND.power)} );
    float wide = uDay.y + ${glf(BAND.more)} * taper;
    // (Inside the band the soot lies thick by day: one charcoal, not a thin grey.)
    float off = distance( vP, uBlast.xy + dv * dt );
    // (The Builder, 8:09 PM MT: the band's edge soft and smooth like an airbrushed stain; wanted: broken by slabs, ragged.) By day the band ends where the floor's blocks end: a stepped, broken edge,
    // each block of the floor either charred or not, the soot thick right up to it. Its farthest reach stays inside BAND.lip + BAND.more + BAND.ragged (a test holds that off the words).
    vec2 bn0 = normalize( dv );
    float acr0 = dot( vP - vec2( ${glf(KEEP.button.x - PAGE.w / 2)}, ${glf(PAGE.h / 2 - KEEP.button.y)} ), vec2( -bn0.y, bn0.x ) );
    // (The blocks are broken slabs, not a grid: each point belongs to the nearest of the floor's scattered break points, so the edge runs in uneven straight pieces at many angles.)
    vec2 bq = vec2( along / ${glf(BAND.block[0])}, acr0 / ${glf(BAND.block[1])} ), bqi = floor( bq ), cell = bqi;
    float bestD = 9.0;
    for ( int j = -1; j <= 1; j++ ) for ( int i = -1; i <= 1; i++ ) {
      vec2 g = bqi + vec2( float( i ), float( j ) );
      float dd = distance( bq, g + vec2( wHash( g * 1.7 + 3.1 ), wHash( g * 2.3 + 17.3 ) ) );
      if ( dd < bestD ) { bestD = dd; cell = g; }
    }
    float broken = off + ${glf(BAND.step)} * ( wHash( cell * 3.7 + 13.0 ) - 0.5 ) + 8.0 * ( wNoise( vP * 0.09 + 61.0 ) - 0.5 );
    float inside = 1.0 - smoothstep( wide * ${BAND.edge.toFixed(2)} - 3.0, wide * ${BAND.edge.toFixed(2)} + 3.0, broken );
    float a0 = a;
    if ( vLife.y < 0.0 && vLife.y > -1.5 ) a = mix( a, max( a, 0.92 ), uDay.x * inside * smoothstep( 0.02, 0.12, a ) );
    // (The Builder, 12:32 AM MT, December 1: soot a warm dark brown and grey.) Toward its edge the band's soot is thinner and warmer by day, block by block of the broken floor, not in soft clouds: a dark brown, the charcoal kept round the cut,
    // so that the ground stays darkest at the button.
    if ( vLife.y < 0.0 && vLife.y > -1.5 ) c = mix( c, vec3( 0.105, 0.07, 0.048 ) * ( 0.75 + 0.5 * wNoise( vP * 0.34 + 41.0 ) ) * uDim, 0.85 * uDay.x * inside * smoothstep( wide * 0.42, wide * 0.8, broken ) * step( 0.45, wHash( cell * 5.1 + 7.0 ) ) );
    a *= 1.0 - uDay.z * uDay.x * ( 1.0 - inside );
    // (The approved picture: past the broken edge a spray of soot and crumbs of crust, thick at the edge and thinning out.) Grains of soot over BAND.spray px past the edge, by day, on the band's ground:
    // wherever the band's own mesh lies (its life's fourth number 1), on both sides of the cut and along all of it, not only where its soot is thick.
    if ( vLife.y < 0.0 && vLife.y > -1.5 ) {
      // (Measured at 10250 by a colour trial: along parts of the lower edge the band's soot ends before the stepped edge does, where its own mesh thins out. The grit follows the soot that is seen:
      // past the stepped edge, or past the last row that carries soot, whichever is farther. That row's fourth life number is 1, the outer row's 2.)
      float pastRaw = max( ( broken - wide * ${BAND.edge.toFixed(2)} ) / ${glf(BAND.spray)}, ( vLife.w - 1.0 ) * ${glf((BAND.spray + BAND.step / 2 + 8) / BAND.spray)} );
      float past = clamp( pastRaw, 0.0, 1.0 );
      float ground = step( 0.5, vLife.w ) * ( 1.0 - inside * smoothstep( 0.02, 0.12, a0 ) ) * step( pastRaw, 1.0 );
      // (Nothing of it on the words Click to submit or within BAND.clear px of their box.)
      ground *= step( ${glf(BAND.clear)}, length( max( abs( vP - vec2( ${glf(WORDS.x - PAGE.w / 2)}, ${glf(PAGE.h / 2 - WORDS.y)} ) ) - vec2( ${glf(WORDS.half[0])}, ${glf(WORDS.half[1])} ), 0.0 ) ) );
      // (Grit, not a mosaic: single crumbs of crust with straight broken sides, in patches.)
      float patchy = 0.3 * ( wNoise( vP * 0.045 + 3.0 ) - 0.5 );
      // (The Builder, 12:32 AM MT, December 1: the grit along the whole of both edges, thinning out over about twice the distance, the smallest specks outermost; soot, grit and chips a warm dark brown and grey.)
      // The fine grit: thick right at the edge, thinning over all of the spray, each speck smaller the farther out it lies.
      float grain = 0.0, grainTone = 0.0;
      {
        vec2 gq = vP / ${glf(BAND.grit * 0.55)} + 37.0, gi = floor( gq );
        float thin = mix( 0.02, 1.08, pow( past, 0.6 ) ) + patchy;
        for ( int j = -1; j <= 1; j++ ) for ( int i = -1; i <= 1; i++ ) {
          vec2 g = gi + vec2( float( i ), float( j ) );
          vec2 dq = gq - ( g + vec2( wHash( g * 1.3 + 5.1 ), wHash( g * 2.9 + 23.7 ) ) );
          // (each crumb a chip with straight sides: a turned box, longer one way, one corner cut off)
          float ga = 6.283 * wHash( g * 7.7 + 1.0 ), rr = ( 0.22 + 0.3 * wHash( g * 5.3 + 2.0 ) ) * ( 1.0 - 0.5 * past );
          vec2 dr = vec2( dq.x * cos( ga ) + dq.y * sin( ga ), dq.y * cos( ga ) - dq.x * sin( ga ) );
          float chip = max( max( abs( dr.x ), abs( dr.y ) * ( 1.2 + 0.9 * wHash( g * 6.1 + 9.0 ) ) ), ( dr.x + dr.y ) * 0.95 );
          float on = step( thin, wHash( g * 4.1 + 41.0 ) ) * ( 1.0 - smoothstep( rr - 0.07, rr + 0.07, chip ) );
          if ( on > grain ) { grain = on; grainTone = wHash( g * 9.3 + 77.0 ); }
        }
      }
      // A speck is warm dark brown or dark grey, its own; paler the farther out it lies, where the soot is thin.
      vec3 grainCol = mix( vec3( 0.15, 0.1, 0.07 ), vec3( 0.105, 0.1, 0.095 ), step( 0.55, grainTone ) ) * ( 0.8 + 0.4 * grainTone ) * ( 1.0 + 0.9 * past ) * uDim;
      float grainA = 0.92 * uDay.x * grain * ground * ( 1.0 - 0.5 * past * past );
      c = mix( c, grainCol, step( a, grainA ) * step( 0.01, grainA ) );
      a = max( a, grainA );
      // (The same ruling: the chips farther out lay flat like holes in the floor. Each a lit top edge and a short shadow; their size varied more; fewer.) The larger chips, over the nearer part
      // of the spray: a chip of crust seen from above, its top a warm grey, the edge toward the room's light pale, a short dark shadow on the side away from it.
      {
        vec2 gq = vP / ${glf(BAND.chip.cell)} + 71.0, gi = floor( gq );
        float reach = clamp( past / ${BAND.chip.share.toFixed(2)}, 0.0, 1.0 );
        float thin = mix( 0.3, 1.02, pow( reach, 0.8 ) ) + patchy;
        vec2 toLight = vec2( -0.735, 0.678 );
        float topM = 0.0, edgeM = 0.0, shadeM = 0.0, tone = 0.0;
        for ( int j = -1; j <= 1; j++ ) for ( int i = -1; i <= 1; i++ ) {
          vec2 g = gi + vec2( float( i ), float( j ) );
          vec2 dq = gq - ( g + vec2( wHash( g * 1.9 + 3.3 ), wHash( g * 3.1 + 13.7 ) ) );
          float ga = 6.283 * wHash( g * 7.1 + 4.0 ), sz = wHash( g * 5.9 + 8.0 ), rr = ${BAND.chip.size[0].toFixed(2)} + ${(BAND.chip.size[1] - BAND.chip.size[0]).toFixed(2)} * sz * sz;
          float keepIt = step( thin, wHash( g * 4.7 + 29.0 ) ), longer = 1.2 + 0.9 * wHash( g * 6.7 + 5.0 );
          float m[3];
          for ( int k = 0; k < 3; k++ ) {
            // (0: the place itself; 1: a step toward the light, as far as the lit edge is wide; 2: a step toward the light as long as the shadow)
            vec2 d2 = dq + toLight * ( k == 0 ? 0.0 : k == 1 ? 1.7 / ${glf(BAND.chip.cell)} : ${glf(BAND.chip.shadow)} * ( 0.5 + rr * 2.0 ) / ${glf(BAND.chip.cell)} );
            vec2 dr = vec2( d2.x * cos( ga ) + d2.y * sin( ga ), d2.y * cos( ga ) - d2.x * sin( ga ) );
            float chip = max( max( abs( dr.x ), abs( dr.y ) * longer ), ( dr.x + dr.y ) * 0.95 );
            m[k] = keepIt * ( 1.0 - smoothstep( rr - 0.5 / ${glf(BAND.chip.cell)}, rr + 0.5 / ${glf(BAND.chip.cell)}, chip ) );
          }
          if ( m[0] > topM ) { topM = m[0]; tone = wHash( g * 8.3 + 61.0 ); }
          edgeM = max( edgeM, m[0] * ( 1.0 - m[1] ) );
          shadeM = max( shadeM, m[2] );
        }
        float chipOn = uDay.x * ground * step( past, ${BAND.chip.share.toFixed(2)} );
        // The shadow first, then the chip on it.
        float shadeA = 0.72 * shadeM * ( 1.0 - topM ) * chipOn;
        c = mix( c, vec3( 0.045, 0.035, 0.03 ) * uDim, step( a, shadeA ) * step( 0.01, shadeA ) );
        a = max( a, shadeA );
        vec3 chipCol = mix( mix( vec3( 0.27, 0.21, 0.165 ), vec3( 0.25, 0.24, 0.225 ), step( 0.5, tone ) ) * ( 0.85 + 0.3 * tone ), vec3( 1.0, 0.96, 0.88 ), edgeM ) * uDim;
        float chipA = 0.96 * topM * chipOn;
        c = mix( c, chipCol, step( 0.5, topM ) * chipOn );
        a = max( a, chipA );
      }
    }
    if ( vLife.y < 0.0 && vLife.y > -1.5 ) {
      // (The Builder, 12:32 AM MT, December 1: embers by day as a few single dots and two or three short veins on cracks that are already there, near the rim; no rows and no long veins.)
      // The dots: single, far apart, in the outer part of the band.
      float fleck = smoothstep( 0.9, 0.95, wNoise( vP * 0.47 + 53.0 ) ) * smoothstep( 0.56, 0.74, wNoise( vP * 0.03 + 11.0 ) );
      c += vec3( 0.5, 0.15, 0.025 ) * fleck * uDay.x * ( 0.55 + 0.35 * sin( uFrame * 0.05 + vP.x * 0.19 + vP.y * 0.11 ) ) * smoothstep( wide * 0.3, wide * 0.5, off ) * ( 1.0 - smoothstep( wide * 0.72, wide * 0.84, off ) ) * inside;
      // (The Builder, 7:38 PM MT: glowing cracks in long streaks along the line; cracks, not flecks.) The band's ground is broken in blocks longer along the beam than across; the joints glow in two long
      // streaks, one on each side of the cut, that close toward the band's two points, in stretches with dark between. Never brighter than the button.
      vec2 bn = normalize( dv );
      float acr = dot( vP - vec2( ${glf(KEEP.button.x - PAGE.w / 2)}, ${glf(PAGE.h / 2 - KEEP.button.y)} ), vec2( -bn.y, bn.x ) );
      float jointD = wCrack( vec2( along / 38.0, acr / 17.0 ) + 9.0 + 0.35 * vec2( wNoise( vP * 0.05 + 3.0 ), wNoise( vP * 0.05 + 19.0 ) ) );
      // (Only stretches of a joint glow: short broken lines in clusters, not a net.)
      float pieceN = 0.6 * wNoise( vec2( along * 0.03, acr * 0.085 ) + 3.0 ) + 0.4 * wNoise( vec2( along * 0.08, acr * 0.2 ) + 41.0 );
      float piece = smoothstep( 0.44, 0.58, pieceN );
      // (While it is hot: the joints of the whole band outside the beam's own width.)
      float hotStreak = smoothstep( 0.36, 0.52, pieceN ) * smoothstep( 92.0, 114.0, off ) * ( 1.0 - smoothstep( wide * 0.7, wide * 0.92, off ) );
      float mid = wide * 0.46 + 20.0 * ( wNoise( vec2( along * 0.011, sign( acr ) * 3.0 ) + 5.0 ) - 0.5 );
      float streak = ( 1.0 - smoothstep( 9.0, 30.0 + 0.1 * wide, abs( abs( acr ) - mid ) ) ) * smoothstep( 0.3, 0.55, wNoise( vec2( along * 0.009, sign( acr ) * 7.0 ) + 23.0 ) );
      streak = piece * max( streak, 0.3 * smoothstep( 0.66, 0.82, wNoise( vec2( along * 0.014, acr * 0.03 ) + 37.0 ) ) ) * smoothstep( 14.0, 36.0, off ) * ( 1.0 - smoothstep( wide * 0.62, wide * 0.8, off ) );
      float breathe = 0.7 + 0.3 * sin( uFrame * 0.04 + along * 0.05 + acr * 0.03 );
      // (By day: three short stretches of the band's own joints near its rim, and no more. The long streaks are the hot band's, while the beam burns.)
      float shortVein = 0.0;
${BAND.ember.veins.map(([at, sd]) => `      shortVein = max( shortVein, 1.0 - smoothstep( 0.55, 1.0, length( vec2( ( along - ${glf(at!)} ) / ${glf(BAND.ember.long)}, ( acr * ${glf(sd!)} - wide * ${BAND.ember.rim.toFixed(2)} * ${BAND.edge.toFixed(2)} ) / ${glf(BAND.ember.wide)} ) ) ) );`).join('\n')}
      shortVein *= inside;
      c *= 1.0 - 0.4 * uDay.x * ( 1.0 - smoothstep( 0.02, 0.08, jointD ) ) * ( 1.0 - shortVein ) * smoothstep( 0.35, 0.6, wNoise( vP * 0.02 + 77.0 ) );
      c += ( vec3( 0.44, 0.125, 0.02 ) * ( 1.0 - smoothstep( 0.03, 0.075, jointD ) ) + vec3( 0.12, 0.018, 0.004 ) * ( 1.0 - smoothstep( 0.05, 0.2, jointD ) ) ) * max( ${BAND.joints.toFixed(2)} * shortVein * uDay.x, hotStreak * hotK * ( 1.0 - uDay.x ) ) * breathe;
      // (The Builder, 8:09 PM MT: veins long, 150 to 400 px, running along the band and forking.) Three veins on each side of the cut, each a ragged line that wanders along the band and lies lit in long
      // stretches with dark between; where two wander together they fork. A thin bright core with a little glow round it; never brighter than the button.
      float veins = 0.0;
      for ( int i = 0; i < 3; i++ ) {
        float fi = float( i ), sd = sign( acr );
        float lineAt = wide * ( 0.2 + 0.17 * fi ) + ${glf(BAND.vein.wander)} * ( wNoise( vec2( along * 0.011 + fi * 5.3, sd * 3.0 + fi ) ) - 0.5 ) + ${glf(BAND.vein.jag)} * ( wNoise( vec2( along * 0.07, sd * 5.0 + fi * 2.0 ) ) - 0.5 );
        float lit = smoothstep( 0.44, 0.52, wNoise( vec2( along / ${glf(BAND.vein.long)} + fi * 3.1, sd * 2.0 + fi * 7.0 ) ) );
        float far = abs( abs( acr ) - lineAt );
        veins = max( veins, lit * ( ( 1.0 - smoothstep( 1.0, 2.8, far ) ) + 0.22 * ( 1.0 - smoothstep( 2.0, 10.0, far ) ) ) );
      }
      veins *= smoothstep( 26.0, 44.0, off ) * inside * ( 1.0 - smoothstep( wide * 0.66, wide * 0.8, off ) );
      // (No long vein by day: the same ruling.)
      c += vec3( 0.52, 0.15, 0.025 ) * veins * smoothstep( 92.0, 114.0, off ) * hotK * ( 1.0 - uDay.x ) * breathe;
    }
  }
  // (The sheet critic and the Builder on sheet 54: the thin end of one of the slam's long cracks lay across the scorched band, its pale lip a white wire on the dark ground.) What was marked
  // into this ground before the beam fired goes with the ground: inside the scorched band an older mark is gone once the head of the beam has passed it, not a frame before.
  if ( vLife.x < uBlastK.z - 0.5 && uFrame >= uBlastK.z ) {
    vec2 tv = uBlast.zw - uBlast.xy;
    float tt = clamp( dot( vP - uBlast.xy, tv ) / max( 1.0, dot( tv, tv ) ), 0.0, 1.0 );
    float tAlong = dot( vP - vec2( ${glf(KEEP.button.x - PAGE.w / 2)}, ${glf(PAGE.h / 2 - KEEP.button.y)} ), normalize( tv ) );
    float tWide = ( ${glf(BAND.lip)} + ${glf(BAND.more)} * pow( max( 0.0, 1.0 - abs( tAlong ) / ( tAlong < 0.0 ? ${glf(BAND.reach[0])} : ${glf(BAND.reach[1])} ) ), ${glf(BAND.power)} ) ) * ${BAND.edge.toFixed(2)};
    float tPast = uFront - dot( vP - uBeamAt.xy, uBeamWay.xy );
    a *= 1.0 - smoothstep( 0.0, ${glf(BAND.taken)}, tPast ) * ( 1.0 - smoothstep( tWide - 6.0, tWide + ${glf(BAND.step / 2 + 4)}, distance( vP, uBlast.xy + tv * tt ) ) );
  }
  gl_FragColor = vec4( c, a * onSlab * min( 1.0, 0.3 + age * 14.0 ) );
#endif
}
`
// Which slab's top lies under each px of the page (0: none, a seam), for what is drawn across the seams. Made at the first film frame, never on the live site.
const slabMap: { value: THREE.DataTexture | null } = { value: null }
export function needSlabMap(): void {
  if (slabMap.value) return
  const w = PAGE.w, tall = PAGE.h
  const data = new Uint8Array(w * tall)
  SLABS.forEach((slab, n) => {
    const o = inset(slab, ARENA.seamHalf + 1)
    for (let j = 0; j < tall; j++) {
      const y = j + 0.5
      const xs: number[] = []
      for (let i = 0; i < o.length; i++) { const a = o[i]!, b = o[(i + 1) % o.length]!; if ((a.y > y) !== (b.y > y)) xs.push(a.x + ((y - a.y) / (b.y - a.y)) * (b.x - a.x)) }
      xs.sort((p, q) => p - q)
      // The arena's y runs up: the texture's first row is the page's last.
      const row = (tall - 1 - j) * w
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(0, Math.ceil(xs[k]! - 0.5)); x <= Math.min(w - 1, Math.floor(xs[k + 1]! - 0.5)); x++) data[row + x] = n + 1
    }
  })
  const t = new THREE.DataTexture(data, w, tall, THREE.RedFormat, THREE.UnsignedByteType)
  t.magFilter = THREE.NearestFilter
  t.minFilter = THREE.NearestFilter
  t.generateMipmaps = false
  t.needsUpdate = true
  slabMap.value = t
}
export function markStuff(glow: boolean, slab: number): THREE.ShaderMaterial {
  const m = new THREE.ShaderMaterial({
    uniforms: { uFrame: now.frame, uDim: now.dim, uNight: now.night, uMap: slabMap, uSlab: { value: slab + 1 }, uBurnt: now.burnt, uBurntAt: now.burntAt, uBlast: now.blast, uBlastK: now.blastK, uCool: now.cool, uBeam: now.beam, uHot: now.hot, uLipFrom: now.lipFrom, uDay: now.day, uFront: now.front, uBeamAt: now.beamAt, uBeamWay: now.beamWay }, vertexShader: MARK_VERTEX, fragmentShader: MARK_FRAGMENT,
    transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8,
    blending: glow ? THREE.AdditiveBlending : THREE.NormalBlending
  })
  if (glow) m.defines = { GLOW: 1 }
  return m
}

// A lifted piece of floor: lit by the room's one soft light on its faces and by the hole it stands at on the faces that look into it. aLife as for a mark. Its own colour comes with each piece.
const PIECE_VERTEX = /* glsl */ `
attribute vec4 aLife;
attribute vec3 aShape;
attribute vec4 aSeam;
varying vec3 vN;
varying vec3 vOwn;
varying vec3 vAt;
varying vec3 vTint;
varying vec4 vLife;
varying vec4 vSeam;
varying vec3 vW;
void main() {
  vN = normalize( mat3( instanceMatrix ) * normal );
  vOwn = normal;
  // Each piece has an outline of its own: narrowed toward one end, sheared, its broken end drawn to a point.
  vec3 at = position;
  at.y *= 1.0 + 1.1 * aShape.x * at.x;
  at.x += 0.6 * aShape.y * at.y;
  at.x *= 1.0 - aShape.z * step( at.x, 0.0 ) * abs( at.y );
  // A block of the floor (aSeam: the way to the nearest seam between two slabs, the share of its light that reaches the piece, and 1 for such a block plus its taper):
  // a wedge, as thick as the floor's plate at one end and thinner at the other, its underside flat.
  at.z = -0.5 + ( at.z + 0.5 ) * ( 1.0 - max( 0.0, aSeam.w - 1.0 ) * clamp( 0.5 + at.x, 0.0, 1.0 ) );
  vAt = at;
  vLife = aLife;
  vSeam = aSeam;
#ifdef USE_INSTANCING_COLOR
  vTint = instanceColor;
#else
  vTint = vec3( 1.0 );
#endif
  vW = ( instanceMatrix * vec4( at, 1.0 ) ).xyz;
  // (The room's own two lines for the place on the screen, so that the boss helper's cut over the Submit button finds them: see capped in src/boss/film/cap.ts.)
  vec3 transformed = at;
  #include <project_vertex>
}
`
const PIECE_FRAGMENT = /* glsl */ `
uniform float uFrame;
uniform float uDim;
uniform float uNight;
uniform vec3 uDay;
uniform vec3 uKey;
uniform float uLava;
uniform float uCool;
uniform float uBeam;
uniform vec4 uBeamAt;
uniform vec4 uBeamWay;
uniform vec4 uBlast;
varying vec3 vW;
varying vec3 vN;
varying vec3 vOwn;
varying vec3 vAt;
varying vec3 vTint;
varying vec4 vLife;
varying vec4 vSeam;
${LAVA}
void main() {
  #include <clipping_planes_fragment>
  float age = ( uFrame - vLife.x ) / 60.0;
  float heat = vLife.w + ( 1.0 - vLife.w ) * exp( -max( 0.0, age ) / vLife.y );
  vec3 n = normalize( vN );
  // The piece's own faces: its top is the floor's grey glaze, its sides and underside the dark rough body the floor breaks to.
  float top = step( 0.5, vOwn.z ), under = step( 0.5, -vOwn.z ), side = 1.0 - top - under;
  float grain = 0.82 + 0.36 * wNoise( vAt.xy * 9.0 + vAt.z * 5.0 );
  float rough = wNoise( vAt.xy * 23.0 + vAt.z * 17.0 );
  // How deep under the top a point of a side lies, 0 to 1.
  float deep = clamp( 0.5 - vAt.z, 0.0, 1.0 );
  // A block or slab of cold floor (vSeam.w, see the vertex stage). Its broken sides are rough, not banded: seen close through a low lens the layers read as the grain of wood.
  float floorPiece = step( 0.5, vSeam.w );
  // A piece the finishing beam tears from the floor's edge (its life's third number below 0: -1 thrown, -2 standing as the low rim).
  float tornPiece = step( vLife.z, -0.5 ), rimPiece = step( vLife.z, -1.5 );
  // (The sheet critic on sheets 49 and 50: a brown face with fine upright streaks reads as sawn timber. A thrown plate's broken faces are rough grey stone, not layered, and take no orange from below.)
  float flung = tornPiece * ( 1.0 - rimPiece );
  // The body: the arena helper's clay (pale at the top edge, dark within the first third), in layers, with dark splits.
  vec3 clay = mix( vec3( 0.2, 0.185, 0.17 ), vec3( 0.075, 0.066, 0.06 ), smoothstep( 0.0, 0.33, deep ) ) * ( 0.8 + mix( 0.3, 0.08, max( floorPiece, flung ) ) * step( 0.5, fract( deep * 4.0 + 0.3 * rough ) ) ) * ( 0.55 + 0.9 * rough );
  // The top: glaze, a little charred toward the broken end, chipped dark along its broken edges.
  float char = smoothstep( 0.1, -0.5, vAt.x );
  float rim = max( smoothstep( 0.36, 0.5, abs( vAt.y ) + 0.1 * rough ), smoothstep( -0.3, -0.5, vAt.x - 0.12 * rough ) );
  // (The Builder, 1:02 AM MT, December 1: a block is a piece of that floor, the pale floor surface on top.) A block or slab of cold floor (vSeam.w) is not charred: its top is as pale as the floor it broke from.
  vec3 glaze = mix( vTint * mix( mix( 1.0, 0.6, char ), 1.3, floorPiece ) * grain, clay * 1.4, rim * step( 0.35, rough + 0.5 * rim ) );
  vec3 base = top * glaze + ( 1.0 - top ) * clay;
  // (The Builder, 2:41 and 2:55 AM MT: pieces of THIS floor, dark; the side toward the beam lit blue-white, the far side dark.) A piece the finishing beam tears from the floor's edge
  // (its life's third number below 0: -1 thrown, -2 standing as the low rim): by night its body is the dark floor's.
  // (the top of a block of cold floor takes the room's light as the floor does: it is never much darker than the floor beside it, however it is tipped)
  vec3 col = base * mix( 0.3 + 0.85 * max( 0.0, dot( n, uKey ) ), 0.62 + 0.55 * max( 0.0, dot( n, uKey ) ), floorPiece * top ) * uDim;
  // (The Builder, 5:16 PM MT: broken pieces pale out with the day.) By day a piece's top is the floor's own pale, its broken sides a light grey.
  col = mix( col, ( top * vec3( 0.86, 0.85, 0.83 ) * grain + ( 1.0 - top ) * ( clay * 2.2 + 0.2 ) ) * ( 0.62 + 0.4 * max( 0.0, dot( n, uKey ) ) ) * uDim, uDay.x * ( 1.0 - 0.6 * under ) );
  col *= 1.0 - ( 0.72 + 0.16 * step( vLife.z, -0.5 ) * ( 1.0 - step( vLife.z, -1.5 ) ) ) * tornPiece * ( 1.0 - uDay.x );
  // (The Builder, 6:45 PM MT: the lips are broken slab edges, scorched dark toward the cut, with rubble on them.) By day whatever of the wreck stands or lies by the finishing blast's cut is scorched:
  // dark at the lip, the floor's pale from SCORCHED.far px off its line.
  {
    vec2 bv = uBlast.zw - uBlast.xy;
    float bt = clamp( dot( vW.xy - uBlast.xy, bv ) / max( 1.0, dot( bv, bv ) ), 0.0, 1.0 );
    // (The torn-up slabs of the lips stood in the blast: they are scorched SCORCHED.lip px farther out than loose pieces, in patches, darkest at their raised edges.)
    float lipPiece = max( rimPiece, step( 0.25, vLife.w ) * ( 1.0 - step( 0.5, vLife.z ) ) );
    float nearCut = 1.0 - smoothstep( ${glf(SCORCHED.near)}, ${glf(SCORCHED.far)} + ${glf(SCORCHED.lip)} * lipPiece, distance( vW.xy, uBlast.xy + bv * bt ) + ( 18.0 + 50.0 * lipPiece ) * ( rough - 0.5 ) );
    col *= 1.0 - ${SCORCHED.dark.toFixed(2)} * nearCut * uDay.x;
  }
  // The hole's light: on the underside and low on the broken faces that look into it; none on the top.
  float inward = ( under + side * smoothstep( -0.1, -0.5, vAt.x ) * deep ) * 0.8;
  col += wLava( 0.3 + 0.45 * heat ) * heat * inward * max( 0.0, vLife.z ) * ( 0.3 + 0.7 * uNight ) * ( 1.0 - uCool );
  // The lava's light from below, as on the arena helper's slabs: it rises with the depth of a side and is strongest on the underside. The room's dark does not take it away.
  // (a piece that stands at no hot hole, its third number 0, lies on cold floor: next to no lava light under it)
  // (The Builder, 1:02 AM MT, December 1: the orange at a block's foot is light from the trench, strongest on faces that look at it, falling off with distance, none on faces turned away.)
  // On a block or slab of cold floor it comes from the nearest seam between two slabs, where the lava lies open: on the broken faces that look at the seam, more toward their foot; none on its top.
  float fromSeam = max( 0.0, dot( n.xy, vSeam.xy ) ) * vSeam.z * ( side * ( 0.25 + 0.75 * deep ) * ( 0.45 + 1.1 * rough ) + 0.4 * under );
  col += vec3( 1.5, 0.42, 0.05 ) * uLava * ( 1.0 - flung ) * mix( ( 0.5 * under + side * pow( deep, 3.2 ) ) * ( 0.3 + 0.7 * max( 0.0, -n.z + 0.4 ) ) * mix( 0.12, 1.0, step( 0.5, vLife.z ) ), 0.07 * fromSeam, floorPiece );
  // The finishing beam's light while it burns: blue-white on every broken piece, so that what it throws up is seen as slabs and not as black shapes in the dark room.
  // (The Builder, 1:17 PM MT: lit from below by the beam, not by one flat light.) The light comes from the nearest place on the beam's axis (uBeamAt: where it leaves the hands, arena frame, and its length; uBeamWay: its heading and its radius):
  // strong on the faces that look at the beam, next to none on the faces that look away, falling off with the distance from the beam's skin.
  vec3 toAxis = vec3( uBeamAt.xy + uBeamWay.xy * clamp( dot( vW.xy - uBeamAt.xy, uBeamWay.xy ), 0.0, uBeamAt.w ), uBeamAt.z ) - vW;
  float off = length( toAxis );
  float facing = max( 0.0, dot( n, toAxis / max( 1.0, off ) ) );
  float reach = 1.0 / ( 1.0 + pow( max( 0.0, off - uBeamWay.z ) / 400.0, 2.0 ) );
  // (The Builder, 7:49 PM MT: each a readable shape with a dark underside against the beam.) A large slab of the cut's lips (its life's fourth number is the lip's mark, its third 0) keeps its broken underside and sides dark
  // in that light: charred body, only its torn edges lit.
  float lipSlab = step( 0.25, vLife.w ) * ( 1.0 - step( 0.5, vLife.z ) ) * ( 1.0 - top );
  // (A torn piece of the floor's edge takes none of that light on the faces that look away: its far side stays dark.)
  // (Seen at 9908 to 9926 through the low side lens: at full strength a thrown plate's lit side burnt out to a pale pane of glass, and drawn black it read at once as a piece against the glare.
  // The low rim keeps the light whole.)
  float thrown = tornPiece * ( 1.0 - rimPiece );
  vec3 beamOn = ( base * vec3( 0.75, 0.95, 1.4 ) * ( 0.55 * ( 1.0 - tornPiece ) + 2.4 * facing ) + vec3( 0.42, 0.58, 0.95 ) * facing * ( 1.0 + 0.8 * tornPiece ) ) * reach * ( 1.0 - 0.9 * lipSlab );
  // (Measured at 9918 by a colour trial: the large plates that read as pale panes are the far bank's, seen over the beam with their lit side toward the lens. So the light on a thrown piece is the
  // stone's own colour times the beam's blue, no flat pale layer over it: the dark body of the floor with its layers and splits, on the top face too, and it falls off within the piece's own flight
  // from the beam's skin, so a plate is brightest at the edge nearest the beam.)
  vec3 stone = mix( base, clay * 1.5 + 0.03 * grain, top );
  float reachT = 1.0 / ( 1.0 + pow( max( 0.0, off - uBeamWay.z ) / 140.0, 2.0 ) );
  // (Lit as grey as the room behind it a plate reads as a pane one looks through; it must stay darker than the room, so the light is only a hint of the stone on its lit side.)
  col += mix( beamOn, stone * vec3( 0.75, 0.95, 1.4 ) * 1.2 * facing * reachT, thrown ) * uBeam;
  // (The Builder, 2:09 PM MT: a bright torn edge.) The beam's light runs along every broken edge of a piece, on the faces that look away from it too: a thin bright line where two faces meet.
  vec3 a3 = abs( vAt );
  float mid3 = a3.x + a3.y + a3.z - max( a3.x, max( a3.y, a3.z ) ) - min( a3.x, min( a3.y, a3.z ) );
  // (On a thrown piece the edge is a thin line, not a band: at 9918 a band a sixth of the plate wide, blue light and hot orange added to pale peach, read as the frame of a pane of glass.
  // While its cut rim is hot the blue edge light stays off it.)
  // (Measured at 9918 by a colour trial: on a plate's skewed top and underside that band spreads to a wide triangle at the corner. A thrown piece carries it on its broken sides only.)
  float torn = mix( smoothstep( 0.41, 0.49, mid3 ), smoothstep( 0.462, 0.496, mid3 ) * side, thrown );
  float hotRim = exp( -max( 0.0, age ) / max( 0.02, vLife.y ) ) * thrown * step( 0.0, age );
  col += vec3( 0.6, 0.78, 1.2 ) * torn * mix( 0.4 + 0.6 * facing, facing, tornPiece ) * mix( reach, 0.7 * reachT * ( 1.0 - hotRim ), thrown ) * uBeam;
  // The rim the beam cut: on a thrown piece its broken edges and its broken end are hot, white on the frame it is torn off, orange within a few frames, out in half a second.
  {
    float e = hotRim;
    // (the rim is the plate's broken sides, its thickness; it glows in its cracks and splits, not as one flat pale face)
    // (in long unequal stretches along the edge: at the fine grain of the stone it read as a row of orange dots)
    // (The sheet critic on sheet 49: the rim was a band of short even orange strokes, like stitched tape; wanted: an uneven glow, bright at one or two corners, dark elsewhere.)
    // Slow swells round the piece, its own for each piece: about a third of the rim glows, strongest in the middle of each stretch, the rest of the rim is dark.
    // (Seen at 9908: with one swell to a piece a whole side glowed from end to end, a straight orange bar. Two or three to a side: a stretch of it is bright, most toward a corner, the rest dark.)
    float where = wNoise( vAt.xy * 2.4 + vAt.z * 0.9 + vec2( vLife.x * 0.37, vLife.x * 0.11 ) ) * ( 0.8 + 0.4 * smoothstep( 0.2, 0.5, min( abs( vAt.x ), abs( vAt.y ) ) ) );
    float cut = side * smoothstep( 0.52, 0.8, where ) * ( 0.75 + 0.25 * wNoise( vAt.xy * 3.1 + vAt.z * 2.3 + vLife.x * 0.37 ) );
    col += mix( vec3( 1.6, 0.4, 0.04 ), vec3( 2.3, 1.8, 1.2 ), smoothstep( 0.6, 0.98, e ) ) * cut * e * 1.5 * ( 1.0 - uDay.x );
    // The low rim: a hot thread at its foot on the faces that look at the beam, for as long as the beam burns.
    float foot = rimPiece * ( 1.0 - top ) * ( 1.0 - smoothstep( 2.0, 5.5, vW.z ) ) * step( 0.0, dot( n.xy, toAxis.xy ) );
    col += vec3( 1.9, 0.62, 0.1 ) * foot * uBeam;
  }
  gl_FragColor = vec4( col, 1.0 );
}
`
// The finishing beam's light on a thrown lump of the floor (a standard material of the room, lit by the room's lights and the lava): while the beam burns, blue-white
// on the faces that look at it and a little on the rest, falling off with the distance from the beam's skin, so that what it throws up is seen as pale plates
// and not as dark shapes in the dark room. Nothing of it when no film frame is drawn (now.beam is 0 then).
export function beamLit<T extends THREE.MeshStandardMaterial>(material: T): T {
  const before = material.onBeforeCompile
  const key = material.customProgramCacheKey
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer)
    shader.uniforms.woundBeam = now.beam
    shader.uniforms.woundBeamAt = now.beamAt
    shader.uniforms.woundBeamWay = now.beamWay
    shader.fragmentShader = 'uniform float woundBeam;\nuniform vec4 woundBeamAt;\nuniform vec4 woundBeamWay;\n' + shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
	if ( woundBeam > 0.0 ) {
		vec3 wbN = normalize( mat3( wjaViewInverse ) * normal );
		vec3 wbP = ( wjaViewInverse * vec4( - vViewPosition, 1.0 ) ).xyz;
		vec3 wbTo = vec3( woundBeamAt.xy + woundBeamWay.xy * clamp( dot( wbP.xy - woundBeamAt.xy, woundBeamWay.xy ), 0.0, woundBeamAt.w ), woundBeamAt.z ) - wbP;
		float wbOff = length( wbTo );
		// (The Builder, 7:49 PM MT: each a readable shape with a dark underside against the beam, not a cloud of chips.) The faces that look away from the beam get next to none of its light:
		// seen against the beam a thrown slab is a dark shape with a lit edge, seen from the beam's side a pale plate.
		float wbFace = max( 0.0, 0.08 + 0.92 * dot( wbN, wbTo / max( 1.0, wbOff ) ) );
		float wbReach = 1.0 / ( 1.0 + pow( max( 0.0, wbOff - woundBeamWay.z ) / 420.0, 2.0 ) );
		totalEmissiveRadiance += ( diffuseColor.rgb * vec3( 0.8, 0.98, 1.35 ) * ( 0.06 + 1.8 * wbFace ) + vec3( 0.1, 0.15, 0.26 ) * wbFace ) * woundBeam * wbReach;
	}`
    )
  }
  material.customProgramCacheKey = () => `${key.call(material)}-wound-beam`
  return material
}
// The face a beam leaves on what it cuts, and the collar under it: white-hot only for a moment, orange, then a dull red that fades into scorched metal.
// aK: 1 on the face, falling to 0 down the collar. uLife: the film frame of the cut, the seconds it cools in, the heat it keeps.
export function faceStuff(born: number, cool: number, kept: number, half = 20): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { uFrame: now.frame, uDim: now.dim, uNight: now.night, uLife: { value: new THREE.Vector3(born, cool, kept) }, uHalf: { value: half } },
    vertexShader: /* glsl */ `
attribute float aK;
varying float vK;
varying vec3 vAt;
void main() {
  vK = aK;
  vAt = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}
`,
    fragmentShader: /* glsl */ `
uniform float uFrame;
uniform float uDim;
uniform float uNight;
uniform vec3 uDay;
uniform vec3 uLife;
uniform float uHalf;
varying float vK;
varying vec3 vAt;
${LAVA}
void main() {
  float age = max( 0.0, ( uFrame - uLife.x ) / 60.0 );
  float grain = 0.5 * wNoise( vAt.xy * 0.9 + vAt.z * 0.4 ) + 0.5 * wNoise( vAt.xy * 2.3 + 7.0 );
  // A dark face: the heat stays in its cracks and along its rim, where it meets what still burns. No lit field.
  float ridge = 1.0 - abs( 2.0 * wNoise( vAt.xy * 0.2 + 3.0 ) - 1.0 );
  float ridge2 = 1.0 - abs( 2.0 * wNoise( vAt.yx * 0.33 + 11.0 ) - 1.0 );
  float crack = max( smoothstep( 0.86, 0.97, ridge ), 0.7 * smoothstep( 0.9, 0.98, ridge2 ) );
  float out2 = max( abs( vAt.x ), abs( vAt.y ) ) / uHalf;
  float rim = smoothstep( 0.82, 1.0, out2 ) * ( 0.5 + 0.5 * grain );
  float left = uLife.z + ( 1.0 - uLife.z ) * exp( -age / uLife.y );
  // For the first moments after the cut the whole face still glows dully, hottest in the middle.
  float fresh = exp( -age / ( 0.35 * uLife.y ) ) * ( 1.0 - smoothstep( 0.1, 1.0, out2 ) ) * 0.45;
  float heat = left * smoothstep( 0.0, 0.75, vK ) * ( crack * ( 0.75 + 0.5 * grain ) + 0.55 * rim + fresh );
  // By day nothing of it burns brighter than orange.
  vec3 hot = wLava( min( heat, 0.4 + 0.5 * uNight ) ) * ( 0.8 + 0.6 * uNight );
  vec3 metal = mix( vec3( 0.035, 0.03, 0.03 ), vec3( 0.16, 0.155, 0.155 ), grain * vK ) * uDim;
  gl_FragColor = vec4( mix( metal, hot, smoothstep( 0.1, 0.4, heat ) ), 1.0 );
}
`,
    side: THREE.DoubleSide
  })
}

export function pieceStuff(key: THREE.Vector3): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({ uniforms: { uFrame: now.frame, uDim: now.dim, uNight: now.night, uLava: now.lava, uCool: now.cool, uBeam: now.beam, uBeamAt: now.beamAt, uBeamWay: now.beamWay, uBlast: now.blast, uDay: now.day, uKey: { value: key } }, vertexShader: PIECE_VERTEX, fragmentShader: PIECE_FRAGMENT, side: THREE.DoubleSide })
}

// A piece of floor as it breaks off: a slab with five uneven corners, one unit long (x, the low hinge at +0.5, the broken end at -0.5), wide and thick.
export function pieceGeometry(): THREE.BufferGeometry {
  const rim: [number, number][] = [[0.5, -0.5], [0.5, 0.5], [-0.22, 0.4], [-0.5, 0.04], [-0.3, -0.42]]
  const at: number[] = [], nor: number[] = []
  const tri = (a: number[], b: number[], c: number[], n: number[]): void => { at.push(...a, ...b, ...c); nor.push(...n, ...n, ...n) }
  for (let i = 1; i + 1 < rim.length; i++) {
    tri([...rim[0]!, 0.5], [...rim[i]!, 0.5], [...rim[i + 1]!, 0.5], [0, 0, 1])
    tri([...rim[0]!, -0.5], [...rim[i + 1]!, -0.5], [...rim[i]!, -0.5], [0, 0, -1])
  }
  for (let i = 0; i < rim.length; i++) {
    const a = rim[i]!, b = rim[(i + 1) % rim.length]!
    const l = Math.hypot(b[0] - a[0], b[1] - a[1])
    const n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0]
    tri([...a, -0.5], [...b, -0.5], [...b, 0.5], n)
    tri([...a, -0.5], [...b, 0.5], [...a, 0.5], n)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  return g
}

// Dust and smoke: soft puffs that face the eye. aAt: where a puff starts and its size. aLife: the film frame it starts, what it is (0 dust thrown out once, 1 smoke that keeps rising), its own number, how far it goes (dust: out; smoke: up). aWay: the way it drifts on the floor.
const PUFF_VERTEX = /* glsl */ `
uniform float uFrame;
uniform float uDim;
uniform float uNight;
uniform vec3 uDay;
uniform float uBeam;
uniform vec2 uDust;
attribute vec4 aAt;
attribute vec4 aLife;
attribute vec2 aWay;
varying vec2 vUv;
varying vec4 vCol;
varying float vSeed;
void main() {
  float age = ( uFrame - aLife.x ) / 60.0;
  vec3 c = aAt.xyz;
  float size = aAt.w;
  float a = 0.0;
  vec3 col = vec3( 0.0 );
  if ( age >= 0.0 && aLife.y < 0.5 ) {
    float k = 1.0 - exp( -3.2 * age );
    c.xy += aWay * aLife.w * k;
    c.z += 8.0 + 30.0 * k;
    size *= 0.4 + 1.2 * k;
    a = 0.55 * pow( max( 0.0, 1.0 - age / 1.6 ), 1.6 );
    // (The Builder, 2:41 and 3:30 AM MT: never a pale haze. The dust the finishing beam throws, born from uDust.x on, thins out over the beam's last frames and is gone on the frame after it, uDust.y,
    // so none of it hangs on into the returning day.)
    if ( aLife.x >= uDust.x ) a *= clamp( ( uDust.y + 1.0 - uFrame ) / ${glf(DUST_OUT)}, 0.0, 1.0 );
    // (The Builder, 1:28 PM MT: dust thrown up pale against the dark.) While the finishing beam burns its light lies on the dust.
    col = vec3( 0.6, 0.585, 0.56 ) * max( uDim, 0.2 ) + vec3( 0.4, 0.5, 0.74 ) * uBeam;
  } else if ( age >= 0.0 ) {
    float period = 2.6 + 1.8 * aLife.z;
    float ph = fract( age / period + aLife.z * 7.31 );
    float live = step( ph * period, age );
    c.xy += aWay * ph * aLife.w * 0.3 + vec2( sin( aLife.z * 40.0 + ph * 5.0 ), cos( aLife.z * 23.0 + ph * 4.0 ) ) * 7.0 * ph;
    c.z += 6.0 + aLife.w * ph;
    size *= 0.45 + 1.35 * ph;
    // Thick while the wound is new, a thin thread for the rest of the film.
    a = live * ( 0.16 + 0.6 * exp( -age / 2.5 ) ) * smoothstep( 0.1, 0.4, ph ) * pow( 1.0 - ph, 0.9 ) * ( 1.0 - 0.45 * uNight );
    col = mix( vec3( 0.07, 0.065, 0.065 ), vec3( 0.2, 0.195, 0.19 ), ph ) * max( uDim, 0.28 ) + vec3( 0.55, 0.13, 0.02 ) * pow( 1.0 - ph, 4.0 ) * ( 0.3 + 0.7 * uNight );
  }
  vUv = position.xy;
  vCol = vec4( col, a );
  vSeed = aLife.z;
  vec4 mv = modelViewMatrix * vec4( c, 1.0 );
  mv.xy += position.xy * size * mv.w;
  gl_Position = projectionMatrix * mv;
}
`
const PUFF_FRAGMENT = /* glsl */ `
varying vec2 vUv;
varying vec4 vCol;
varying float vSeed;
${LAVA}
void main() {
  if ( vCol.a <= 0.002 ) discard;
  float d = length( vUv );
  float soft = smoothstep( 1.0, 0.3, d ) * ( 0.68 + 0.32 * wNoise( vUv * 2.4 + vSeed * 31.0 ) );
  gl_FragColor = vec4( vCol.rgb, vCol.a * soft );
}
`
export function puffStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({ uniforms: { uFrame: now.frame, uDim: now.dim, uNight: now.night, uBeam: now.beam, uDust: now.dust }, vertexShader: PUFF_VERTEX, fragmentShader: PUFF_FRAGMENT, transparent: true, depthWrite: false })
}
export interface Puff { x: number; y: number; z: number; size: number; born: number; smoke: boolean; seed: number; far: number; wx: number; wy: number }
export function puffGeometry(list: readonly Puff[]): THREE.InstancedBufferGeometry {
  const g = new THREE.InstancedBufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3))
  g.setIndex([0, 1, 2, 0, 2, 3])
  const at = new Float32Array(list.length * 4), life = new Float32Array(list.length * 4), way = new Float32Array(list.length * 2)
  list.forEach((p, i) => { at.set([p.x, p.y, p.z, p.size], i * 4); life.set([p.born, p.smoke ? 1 : 0, p.seed, p.far], i * 4); way.set([p.wx, p.wy], i * 2) })
  g.setAttribute('aAt', new THREE.InstancedBufferAttribute(at, 4))
  g.setAttribute('aLife', new THREE.InstancedBufferAttribute(life, 4))
  g.setAttribute('aWay', new THREE.InstancedBufferAttribute(way, 2))
  g.instanceCount = list.length
  return g
}

// A growing list of corners for one mesh, each with its own numbers.
export class Corners {
  private at: number[] = []
  private more = new Map<string, { size: number; v: number[] }>()
  private ix: number[] = []
  count = 0
  add(x: number, y: number, z: number, more: Record<string, readonly number[]>): number {
    this.at.push(x, y, z)
    for (const k of Object.keys(more)) {
      let a = this.more.get(k)
      if (!a) this.more.set(k, (a = { size: more[k]!.length, v: [] }))
      a.v.push(...more[k]!)
    }
    return this.count++
  }
  tri(a: number, b: number, c: number): void { this.ix.push(a, b, c) }
  quad(a: number, b: number, c: number, d: number): void { this.ix.push(a, b, c, c, b, d) }
  place(i: number): [number, number, number] { return [this.at[i * 3]!, this.at[i * 3 + 1]!, this.at[i * 3 + 2]!] }
  set(name: string, i: number, at: number, v: number): void { this.more.get(name)!.v[i * this.more.get(name)!.size + at] = v }
  get empty(): boolean { return this.ix.length === 0 }
  geometry(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.at, 3))
    this.more.forEach((a, k) => g.setAttribute(k, new THREE.Float32BufferAttribute(a.v, a.size)))
    g.setIndex(this.ix)
    return g
  }
}
