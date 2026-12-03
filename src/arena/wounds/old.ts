// The join's ground, kept. The stuff the ground was drawn with on the join (cb4be3a6; these files at 86e743e9), frozen here line for line as the page built it there, so that under the
// button, under the words and along the figure's walk the ground of the film stays the one of the join, pixel for pixel (kept.ts says where and why). Nothing here is tuned but
// TWO lines, named here: a change to the new ground (stuff.ts) does not reach it. The only lines added are the ones that say where it is drawn (wKeptOld, wKeptPick), and:
// THE TWO LINES THAT ARE NOT THE JOIN'S, with ONE factor (the Builder, 11:44 AM, 12:09 PM and 1:55 PM MT, December 2; the sheet critic, 12:33 PM and 1:39 PM MT). In the
// mark's fragment two lines carry the join's breath, a slow wave that travels over the ground:
//   1. the long veins' light, the line that begins c += vec3( 0.52, 0.15, 0.025 ) * veins;
//   2. the glowing stretches of the tile joints, the line that begins c += ( vec3( 0.44, 0.125, 0.02 ) * ( 1.0 - smoothstep( 0.03, 0.075, jointD ) ).
// Each ended in breathe on the join and ends here in wVeinWalk( vP, uFrame, breathe ), from stuff.ts (veinCoolGlsl). Inside the button's box and its ring, and before the
// walk, that factor IS breathe and both lines are the join's. Outside the ring, through the walk: the breath is stilled (HEAT.light.breath of its swing; it hid the fall: by
// count a place stood dim on 10310 and bright on 10370, first by the veins, then, MEASURED 1:51 PM MT with the veins stilled, by the joints alone: 175 then 212 px) and
// the light cools on the one curve of the heat (0.469 on 10250, 0.25 at the press), eased in over 21 arena px from HEAT.light.veinRing[0] off the button's box. So the
// veins and joints round the button cool with the bed, and the button with its dark rim, its 10 px ring at 960 and the words' box stay the join's, px for px.
// A THIRD LINE, AS A TRIAL (the Builder, 4:46 PM MT, December 2: "Line 538 of the kept ground may go under the one factor, outside the button's ring only, so that the
// flecks beside the long cracks only fall"; MEASURED 4:44 PM MT on draws g8, g10, o1 and b14: in the cell film x 700 to 760, y 255 to 285 the 17 px that turned red from
// 10310 to 10370 were flecks of this line, equal with the heat on and off, dipping on 10310 in the join too):
//   3. the flecks beside the long cracks, the line that begins c += vec3( 0.5, 0.15, 0.025 ) * fleck: its wave 0.55 + 0.35 * sin( .. ) stands here inside
//      wFleckWalk( vP, uFrame, .. ), from stuff.ts (veinCoolGlsl). Inside the button's box and its ring, and before the walk, that IS the join's wave. Outside the ring,
//      through the walk, the wave is stilled at its own top and the fleck cools with the veins.
import * as THREE from 'three'
import { keptGlsl, keptNow } from './kept'
import { now, slabMapNow, veinCoolGlsl } from './stuff'

const OLD_HOLE_VERTEX = /* glsl */ `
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
const OLD_HOLE_FRAGMENT = (): string => /* glsl */ `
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
${keptGlsl()}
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
    embers += vec3( 0.62, 0.2, 0.035 ) * 0.5 * uDay.x * ( 1.0 - smoothstep( 2.0, 24.0, length( max( abs( vX - vec2( 0.0, -110.0 ) ) - vec2( 88.5, 28.7 ), 0.0 ) ) ) );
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
      vec2 wa = vec2( -451.1, -201.8 ), wb = vec2( -142.5, -119.0 );
      float wt = clamp( dot( vX - wa, wb - wa ) / dot( wb - wa, wb - wa ), 0.0, 1.0 );
      hair *= step( 190.0, distance( vX, wa + ( wb - wa ) * wt ) );
      hair *= step( 60.0, length( max( abs( vX - vec2( 0.0, 168.0 ) ) - vec2( 96.0, 16.0 ), 0.0 ) ) );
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
  // (kept.ts: this ground is drawn only where the join's ground is kept. The channel lies whole under the new one's soft edge; a crater or a crack is this ground or the new one, in grains.)
#ifdef FURROW
  if ( wKeptOld( vX ) <= 0.0 ) discard;
#else
  if ( wKeptPick( vX, 0.0 ) < 0.5 ) discard;
#endif
  gl_FragColor = vec4( col, 1.0 );
}
`
const OLD_MARK_VERTEX = /* glsl */ `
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
const OLD_MARK_FRAGMENT = (): string => /* glsl */ `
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
varying vec4 vCol;
varying vec4 vLife;
varying vec2 vP;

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

// (The Builder, 1:28 and 2:09 PM MT: ONE channel from the arrow's place through the button's place, the craters second to it, fewer glowing patches elsewhere.)
// How far the finishing blast has put out what glowed at a place before it fired: all of it near the beam's line, none beyond its reach.
uniform vec4 uBlast;
uniform vec3 uBlastK;
float wQuench( vec2 p, float born ) {
  vec2 v = uBlast.zw - uBlast.xy;
  float t = clamp( dot( p - uBlast.xy, v ) / max( 1.0, dot( v, v ) ), 0.0, 1.0 );
  return uBlastK.x * step( born, uBlastK.z - 0.5 ) * smoothstep( uBlastK.y, uBlastK.y * 0.45, distance( p, uBlast.xy + v * t ) );
}
${keptGlsl()}
${veinCoolGlsl()}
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
  gl_FragColor = vec4( light * heat * vCol.a * onSlab * min( 1.0, vLife.z ) * ( vLife.z > 1.5 ? 0.55 + 0.45 * uNight : 0.03 + 0.97 * uNight * uNight ) * wKeptOld( vP ), 1.0 );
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
    float along = dot( vP - vec2( 0.0, -110.0 ), normalize( dv ) );
    float taper = pow( max( 0.0, 1.0 - abs( along ) / ( along < 0.0 ? 340.0 : 640.0 ) ), 1.3 );
    float wide = uDay.y + 150.0 * taper;
    // (Inside the band the soot lies thick by day: one charcoal, not a thin grey.)
    float off = distance( vP, uBlast.xy + dv * dt );
    // (The Builder, 8:09 PM MT: the band's edge soft and smooth like an airbrushed stain; wanted: broken by slabs, ragged.) By day the band ends where the floor's blocks end: a stepped, broken edge,
    // each block of the floor either charred or not, the soot thick right up to it. Its farthest reach stays inside BAND.lip + BAND.more + BAND.ragged (a test holds that off the words).
    vec2 bn0 = normalize( dv );
    float acr0 = dot( vP - vec2( 0.0, -110.0 ), vec2( -bn0.y, bn0.x ) );
    // (The blocks are broken slabs, not a grid: each point belongs to the nearest of the floor's scattered break points, so the edge runs in uneven straight pieces at many angles.)
    vec2 bq = vec2( along / 64.0, acr0 / 46.0 ), bqi = floor( bq ), cell = bqi;
    float bestD = 9.0;
    for ( int j = -1; j <= 1; j++ ) for ( int i = -1; i <= 1; i++ ) {
      vec2 g = bqi + vec2( float( i ), float( j ) );
      float dd = distance( bq, g + vec2( wHash( g * 1.7 + 3.1 ), wHash( g * 2.3 + 17.3 ) ) );
      if ( dd < bestD ) { bestD = dd; cell = g; }
    }
    float broken = off + 56.0 * ( wHash( cell * 3.7 + 13.0 ) - 0.5 ) + 8.0 * ( wNoise( vP * 0.09 + 61.0 ) - 0.5 );
    float inside = 1.0 - smoothstep( wide * 0.86 - 3.0, wide * 0.86 + 3.0, broken );
    float a0 = a;
    if ( vLife.y < 0.0 && vLife.y > -1.5 ) a = mix( a, max( a, 0.92 ), uDay.x * inside * smoothstep( 0.02, 0.12, a ) );
    a *= 1.0 - uDay.z * uDay.x * ( 1.0 - inside );
    // (The approved picture: past the broken edge a spray of soot and crumbs of crust, thick at the edge and thinning out.) Grains of soot over BAND.spray px past the edge, by day, on the band only.
    if ( vLife.y < 0.0 && vLife.y > -1.5 ) {
      float past = clamp( ( broken - wide * 0.86 ) / 34.0, 0.0, 1.0 );
      // (Grit, not a mosaic: single crumbs of crust with straight broken sides, two to six px across, many at the edge and few farther out, in patches.)
      float patchy = 0.3 * ( wNoise( vP * 0.045 + 3.0 ) - 0.5 );
      float grain = 0.0;
      // (Two sizes: fine grit thick right at the edge over the first part of the spray, and larger chips that thin out over all of it.)
      for ( int layer = 0; layer < 2; layer++ ) {
        float fine = float( layer );
        vec2 gq = vP / ( 6.0 * ( 1.0 - 0.45 * fine ) ) + 37.0 * fine, gi = floor( gq );
        float thin = mix( 0.0, 0.9 + 0.2 * fine, pow( clamp( past * ( 1.0 + 1.2 * fine ), 0.0, 1.0 ), 0.8 ) ) + patchy;
        for ( int j = -1; j <= 1; j++ ) for ( int i = -1; i <= 1; i++ ) {
          vec2 g = gi + vec2( float( i ), float( j ) );
          vec2 dq = gq - ( g + vec2( wHash( g * 1.3 + 5.1 ), wHash( g * 2.9 + 23.7 ) ) );
          // (each crumb a chip with straight sides: a turned box, longer one way, one corner cut off)
          float ga = 6.283 * wHash( g * 7.7 + 1.0 ), rr = 0.22 + 0.3 * wHash( g * 5.3 + 2.0 );
          vec2 dr = vec2( dq.x * cos( ga ) + dq.y * sin( ga ), dq.y * cos( ga ) - dq.x * sin( ga ) );
          float chip = max( max( abs( dr.x ), abs( dr.y ) * ( 1.2 + 0.9 * wHash( g * 6.1 + 9.0 ) ) ), ( dr.x + dr.y ) * 0.95 );
          grain = max( grain, step( thin, wHash( g * 4.1 + 41.0 ) ) * ( 1.0 - smoothstep( rr - 0.07, rr + 0.07, chip ) ) );
        }
      }
      a = max( a, 0.92 * uDay.x * grain * ( 1.0 - inside ) * ( 1.0 - past * past ) * smoothstep( 0.02, 0.12, a0 ) );
    }
    if ( vLife.y < 0.0 && vLife.y > -1.5 ) {
      float fleck = smoothstep( 0.84, 0.92, wNoise( vP * 0.47 + 53.0 ) ) * smoothstep( 0.38, 0.66, wNoise( vP * 0.03 + 11.0 ) );
      c += vec3( 0.5, 0.15, 0.025 ) * fleck * uDay.x * wFleckWalk( vP, uFrame, 0.55 + 0.35 * sin( uFrame * 0.05 + vP.x * 0.19 + vP.y * 0.11 ) ) * ( 1.0 - smoothstep( wide * 0.5, wide * 0.95, off ) );
      // (The Builder, 7:38 PM MT: glowing cracks in long streaks along the line; cracks, not flecks.) The band's ground is broken in blocks longer along the beam than across; the joints glow in two long
      // streaks, one on each side of the cut, that close toward the band's two points, in stretches with dark between. Never brighter than the button.
      vec2 bn = normalize( dv );
      float acr = dot( vP - vec2( 0.0, -110.0 ), vec2( -bn.y, bn.x ) );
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
      c *= 1.0 - 0.4 * uDay.x * ( 1.0 - smoothstep( 0.02, 0.08, jointD ) ) * ( 1.0 - streak ) * smoothstep( 0.35, 0.6, wNoise( vP * 0.02 + 77.0 ) );
      // (ADDED, the second of the two lines of this file that are not the join's: its last factor was breathe. See the head of this file.)
      c += ( vec3( 0.44, 0.125, 0.02 ) * ( 1.0 - smoothstep( 0.03, 0.075, jointD ) ) + vec3( 0.12, 0.018, 0.004 ) * ( 1.0 - smoothstep( 0.05, 0.2, jointD ) ) ) * max( 0.50 * streak * uDay.x, hotStreak * hotK * ( 1.0 - uDay.x ) ) * wVeinWalk( vP, uFrame, breathe );
      // (The Builder, 8:09 PM MT: veins long, 150 to 400 px, running along the band and forking.) Three veins on each side of the cut, each a ragged line that wanders along the band and lies lit in long
      // stretches with dark between; where two wander together they fork. A thin bright core with a little glow round it; never brighter than the button.
      float veins = 0.0;
      for ( int i = 0; i < 3; i++ ) {
        float fi = float( i ), sd = sign( acr );
        float lineAt = wide * ( 0.2 + 0.17 * fi ) + 34.0 * ( wNoise( vec2( along * 0.011 + fi * 5.3, sd * 3.0 + fi ) ) - 0.5 ) + 7.0 * ( wNoise( vec2( along * 0.07, sd * 5.0 + fi * 2.0 ) ) - 0.5 );
        float lit = smoothstep( 0.44, 0.52, wNoise( vec2( along / 210.0 + fi * 3.1, sd * 2.0 + fi * 7.0 ) ) );
        float far = abs( abs( acr ) - lineAt );
        veins = max( veins, lit * ( ( 1.0 - smoothstep( 1.0, 2.8, far ) ) + 0.22 * ( 1.0 - smoothstep( 2.0, 10.0, far ) ) ) );
      }
      veins *= smoothstep( 26.0, 44.0, off ) * inside * ( 1.0 - smoothstep( wide * 0.66, wide * 0.8, off ) );
      // (ADDED, the first of the two lines of this file that are not the join's: its last factor was breathe. See the head of this file.)
      c += vec3( 0.52, 0.15, 0.025 ) * veins * max( uDay.x, smoothstep( 92.0, 114.0, off ) * hotK * ( 1.0 - uDay.x ) ) * wVeinWalk( vP, uFrame, breathe );
    }
  }
  gl_FragColor = vec4( c, a * onSlab * min( 1.0, 0.3 + age * 14.0 ) * wKeptOld( vP ) );
#endif
}
`

// The join's hole: a crater, a crack (trench) or the channel of the finishing blast (furrow). Hang it in a holeMesh, as the new one.
export function oldHoleStuff(trench: boolean, furrow = false): THREE.ShaderMaterial {
  const m = new THREE.ShaderMaterial({
    uniforms: { uEye: { value: new THREE.Vector3(0, 0, 3000) }, uLift: { value: furrow ? 2.5 : 1 }, uFront: now.front, uDay: now.day, uFrame: now.frame, uDim: now.dim, uNight: now.night, uBlast: now.blast, uBlastK: now.blastK, uBeam: now.beam, uFlat: now.flat, uCool: now.cool, uFill: now.fill, uLipFrom: now.lipFrom, uBeamAt: now.beamAt, uBeamWay: now.beamWay, uLipLong: now.lipLong, uKept: keptNow },
    vertexShader: OLD_HOLE_VERTEX, fragmentShader: OLD_HOLE_FRAGMENT(), side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -12
  })
  if (trench) m.defines = furrow ? { TRENCH: 1, FURROW: 1 } : { TRENCH: 1 }
  return m
}
// The join's flat marks on the floor and their added light.
export function oldMarkStuff(glow: boolean, slab: number): THREE.ShaderMaterial {
  const m = new THREE.ShaderMaterial({
    uniforms: { uFrame: now.frame, uDim: now.dim, uNight: now.night, uMap: slabMapNow, uSlab: { value: slab + 1 }, uBurnt: now.burnt, uBurntAt: now.burntAt, uBlast: now.blast, uBlastK: now.blastK, uCool: now.cool, uBeam: now.beam, uHot: now.hot, uLipFrom: now.lipFrom, uDay: now.day, uKept: keptNow }, vertexShader: OLD_MARK_VERTEX, fragmentShader: OLD_MARK_FRAGMENT(),
    transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8,
    blending: glow ? THREE.AdditiveBlending : THREE.NormalBlending
  })
  if (glow) m.defines = { GLOW: 1 }
  return m
}
