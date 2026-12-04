def sub(s, a, b, n=1):
    assert s.count(a) == n, (a[:70], s.count(a))
    return s.replace(a, b)
I='src/arena/lava/index.ts'
x=open(I).read()
# LAVA.river reads the shared numbers and gets its band
x = sub(x, "  // so that none of it goes toward white.\n  river: { from: [0.5, 0.76] as readonly [number, number], speed: 64, threads: 1.7,",
 "  // so that none of it goes toward white. `band`: its light on the floor along each bank (the Builder, 1:27 AM MT Dec 1: a band along\n  // the bank, strongest beside the bright thread and dimmer beside the rafts, moving with them; not one soft round patch): how strong\n  // and over how many px it falls to about a third, close under the lip (where single rafts tell: `raft` is how much of it a raft that\n  // rides along that bank takes away), a little way out, and far out.\n  river: { from: [0.5, 0.76] as readonly [number, number], speed: LAVA_RIVER.speed, threads: 1.7, band: { lip: [0.36, 12], mid: [0.2, 44], out: [0.075, 125], raft: 0.62 },")
x = sub(x, "rafts: 0.42, bits: [3.2, 7.5, 0.2] as readonly [number, number, number], shelf: [0.14, 0.42] as readonly [number, number], thread: 0.42,", "rafts: 0.42, bits: [3.2, 7.5, 0.2] as readonly [number, number, number], shelf: [0.14, 0.42] as readonly [number, number], thread: LAVA_RIVER.thread,")
# lamp under the floor's face
x = sub(x, "  bounce: { power: 0.21, reach: 300, within: 320, z: 9,", "  bounce: { power: 0.21, reach: 300, within: 320, z: -4,")
# lying fragment: include river glsl
a = "      varying float vRaised;\n      ${NOISE}\n      ${FLARE_GLSL}\n      void main() {\n        float d = abs( vLava.x );\n        float half_ = vLava.z;\n"
x = sub(x, a, a.replace("${NOISE}\n", "${NOISE}\n      ${LAVA_RIVER_GLSL}\n"))
# river block: same numbers through the shared functions
x = sub(x, "float thread = ${LAVA.river.thread.toFixed(2)} * ( 2.0 * lavaNoise( vec2( way * 0.007, vLava.z * 3.1 + 2.0 ) ) - 1.0 );", "float thread = ${LAVA.river.thread.toFixed(2)} * lavaRiverThread( way );")
x = sub(x, "float crowd = lavaNoise( vec2( go * 0.0065, 4.0 ) );", "float crowd = lavaRiverCrowd( go );")
x = sub(x, "float swell = lavaNoise( vec2( way * 0.009 - uTime * 0.27, 7.0 ) );", "float swell = lavaRiverSwell( way, uTime );")
# floor band
a = "          // The day back: the lava throws no light on the floor beside it.\n          glow *= ( 1.0 - vRaised ) * keep * ( 1.0 - uDay );\n"
b = '''          // The river's own light on the floor along its bank: a band, not a round patch. Strongest beside the open melt and the bright
          // thread, dim beside a crowd of rafts; close under the lip the single rafts that ride along this bank tell, and the still shelf
          // of crust there, where it is wide, keeps the light off the lip. It drifts down the bank with the rafts.
          float riverF = smoothstep( ${LAVA.river.from[0].toFixed(2)}, ${LAVA.river.from[1].toFixed(2)}, vFill ) * ( 1.0 - smoothstep( 0.84, 0.96, uFill ) ) * ( 1.0 - uRound ) * ( 1.0 - step( 0.5, uSunk ) ) * ( 1.0 - vSunk ) * uLava;
          if ( riverF > 0.0 ) {
            float sideF = vLava.x < 0.0 ? -1.0 : 1.0;
            float goF = vLava.y - ${LAVA.river.speed.toFixed(1)} * uTime;
            float wideF = lavaRiverLight( vLava.y, sideF, uTime );
            float crowdF = lavaRiverCrowd( goF );
            float idF, idG;
            lavaPlates( vec2( sideF * 0.55 * half_ / ${LAVA.river.raft[0].toFixed(1)}, ( goF - 4.5 ) / ${LAVA.river.raft[1].toFixed(1)} ), idF );
            lavaPlates( vec2( sideF * 0.55 * half_ / ${LAVA.river.raft[0].toFixed(1)}, ( goF + 4.5 ) / ${LAVA.river.raft[1].toFixed(1)} ), idG );
            float cut = 1.0 - ${LAVA.river.rafts.toFixed(2)} - 0.6 * ( crowdF - 0.5 );
            float raftF = 0.5 * ( step( cut, idF ) + step( cut, idG ) );
            float shelfF = lavaFbm( vec2( vLava.y * 0.028, 3.0 + 9.0 * step( 0.0, vLava.x ) ) );
            float closeF = ( 1.0 - ${LAVA.river.band.raft.toFixed(2)} * raftF ) * ( 1.3 - 0.75 * shelfF );
            glow += riverF * wideF * lit * ( 1.0 - 0.7 * uCool ) * ( ${LAVA.river.band.lip[0].toFixed(3)} * closeF * exp( -away / ${LAVA.river.band.lip[1].toFixed(1)} ) + ( 0.4 + 0.6 * vEnd ) * ( ${LAVA.river.band.mid[0].toFixed(3)} * exp( -away / ${LAVA.river.band.mid[1].toFixed(1)} ) + ${LAVA.river.band.out[0].toFixed(3)} * far * exp( -away / ${LAVA.river.band.out[1].toFixed(1)} ) ) );
          }
'''
x = sub(x, a, b + a)
# pose: where the stretch lies along its seam, and the lava's time
a = "        lavaBounceLine.value.set(wx(from.x), wy(from.y), wx(to.x), wy(to.y))\n"
b = a + "        const long = SEAMS[near.seam]!.length\n        lavaRiverWay.value.set(Math.min(long, Math.max(0, mid - LAVA_BOUNCE.stretch / 2)), Math.min(long, Math.max(0, mid + LAVA_BOUNCE.stretch / 2)), time)\n"
x = sub(x, a, b)
open(I,'w').write(x)
