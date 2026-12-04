# usage: strikerim.py TREE : SCRATCH TRIAL, not for commit. The one smoke column nearest the far lightning stroke in the picture takes its cold light on the
# flank toward it (the Builder, 4:46 AM MT Dec 2). Needs the sky helper's farStrikeNow in src/arena/roomlight.ts (its scratch patch).
import sys
p=sys.argv[1]+'/src/arena/lava/fire.ts'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]); s=s.replace(a,b)
rep("import { roomDimNow, roomLightNow } from '../roomlight'","import { farStrikeNow, roomDimNow, roomLightNow } from '../roomlight'")
rep("    boss: 300, bossHigh: 230, bossBehind: 220,","""    boss: 300, bossHigh: 230, bossBehind: 220,
    // The far lightning (the sky's farStrikeNow): the ONE column that stands nearest the stroke in the picture takes its cold light on the flank
    // toward it, and only there: `cold` its colour, `power` how strong the band behind the outline is at strength 1, `across` how far across the
    // column from that outline the band reaches (a share of its whole width; the rest stays as it is), `rim` the bright edge on the outline itself:
    // its width in px of the picture as drawn and how strong it is over the band, `lumps` how much of the light the creases between the billows
    // keep in shade (they also break the rim), `large` the size of the large billows the light picks out against the column's own (so that the lit
    // flank is one large and some small, not a stack of one size) and how much of the light their creases keep, `below` how far under the height
    // where the stroke ends the light is gone (a share of the picture's half height; under it the fire owns the flank), `near` how far from the
    // stroke in the picture (the same measure) a column may stand and still be the one.
    strike: { cold: [0.5, 0.68, 1.0] as readonly [number, number, number], power: 0.8, across: 0.333, rim: [3, 0.42] as readonly [number, number], lumps: 0.6, large: [0.4, 0.4] as readonly [number, number], below: 0.11, near: 0.6 },""")
rep("""      uBlow: lavaBeamLine, uBlowK: { value: 0 }
    },""","""      uBlow: lavaBeamLine, uBlowK: { value: 0 },
      // The far stroke's foot where it stands in the columns' own room, and its strength; the column that takes its light (by its own number).
      uStrike: { value: new THREE.Vector4() }, uStrikeCol: { value: -1 }
    },""")
rep("""      uniform vec4 uBlow;
      uniform float uBlowK;
      varying vec3 vRib;""","""      uniform vec4 uBlow;
      uniform float uBlowK;
      uniform vec4 uStrike;
      uniform float uStrikeCol;
      varying float vStrike;
      varying float vUnder;
      varying vec3 vRib;""")
rep("""        c += side * ( aRib.x * reachOut + sway );
        vRib = aRib;""","""        // The far stroke: on which of its two flanks it stands in the picture (the sign), and how strong its light is here.
        vStrike = 0.0;
        vUnder = 0.0;
        if ( uStrike.w > 0.0 && abs( aRib.z - uStrikeCol ) < 1e-5 ) {
          vec4 s4 = modelViewMatrix * vec4( uStrike.xyz, 1.0 );
          vec3 sv = s4.xyz / s4.w;
          vec2 sp = deep ? sv.xy / max( - sv.z, 1e-3 ) : sv.xy;
          vec2 cp = deep ? c.xy / max( - c.z, 1e-3 ) : c.xy;
          vStrike = ( dot( side.xy, sp - cp ) >= 0.0 ? 1.0 : - 1.0 ) * uStrike.w;
          // How far under the stroke's end this height of the column stands in the picture (shares of its half height).
          vUnder = ( sp.y - cp.y ) * ( deep ? projectionMatrix[ 1 ][ 1 ] : 1.0 );
        }
        c += side * ( aRib.x * reachOut + sway );
        vRib = aRib;""")
rep("""      uniform vec4 uLook;
      varying vec3 vRib;
      varying float vNear;
      varying vec3 vBoss;""","""      uniform vec4 uLook;
      varying float vStrike;
      varying float vUnder;
      varying vec3 vRib;
      varying float vNear;
      varying vec3 vBoss;""")
rep("""        // The day back: the columns thin out and are gone when the room has cleared.
        a *= 1.0 - uDay;
        gl_FragColor = vec4( c * a, a );""","""        // The far stroke lights the flank that faces it, cold. A band behind the outline that is gone by a third of the column's width, and on
        // the outline itself a bright rim a few px wide; the creases between the billows stay in shade and break the rim, and large billows
        // are picked out beside the small ones. The light is gone a little under the height where the stroke ends: there the fire owns it.
        if ( vStrike != 0.0 ) {
          float flank = clamp( vRib.x * sign( vStrike ) / edge, 0.0, 1.0 );
          float band = smoothstep( 1.0 - ${(C.strike.across * 2).toFixed(3)}, 1.0, flank );
          float inPx = ( edge - ${C.soft.toFixed(2)} - across ) / max( fwidth( across ), 1e-5 );
          float rimK = step( 0.0, vRib.x * sign( vStrike ) ) * smoothstep( - ${(C.strike.rim[0] * 0.5).toFixed(2)}, 0.0, inPx ) * ( 1.0 - smoothstep( ${(C.strike.rim[0] * 0.5).toFixed(2)}, ${C.strike.rim[0].toFixed(2)}, inPx ) );
          float shadeIn = 1.0 - ${C.strike.lumps.toFixed(3)} * ( 1.0 - crease ) * 2.0;
          float largeK = smoothstep( 0.04, 0.34, colLobes( q * ${C.strike.large[0].toFixed(3)} + vec2( 5.3, 2.9 ) ) );
          float lit = ( ${C.strike.power.toFixed(3)} * band * ( 1.0 - ${C.strike.large[1].toFixed(3)} * ( 1.0 - largeK ) ) + ${C.strike.rim[1].toFixed(3)} * rimK * smoothstep( 0.62, 0.9, crease ) ) * shadeIn;
          c += vec3( ${C.strike.cold[0].toFixed(3)}, ${C.strike.cold[1].toFixed(3)}, ${C.strike.cold[2].toFixed(3)} ) * lit * abs( vStrike ) * ( 1.0 - smoothstep( 0.0, ${C.strike.below.toFixed(3)}, vUnder ) );
        }
        // The day back: the columns thin out and are gone when the room has cleared.
        a *= 1.0 - uDay;
        gl_FragColor = vec4( c * a, a );""")
rep("""    const pos: number[] = [], next: number[] = [], rib: number[] = [], foot: number[] = [], index: number[] = []""","""    const pos: number[] = [], next: number[] = [], rib: number[] = [], foot: number[] = [], index: number[] = []""")
rep("""    C.at.forEach((p, c) => {
      const from = pos.length / 3""","""    C.at.forEach((p, c) => {
      colAxis.push([0.02, 0.05, 0.09, 0.14, 0.2, 0.28, 0.38, 0.5].map((up) => line(p, up, new THREE.Vector3()).clone()))
      colNumber.push(hash(seed, c, 76))
      const from = pos.length / 3""")
rep("""  const colGeo = new THREE.BufferGeometry()
  {
    const rungs = RUNGS""","""  const colGeo = new THREE.BufferGeometry()
  // Each column's own line at a few heights and its own number (aRib.z), for choosing the one the far stroke lights.
  const colAxis: THREE.Vector3[][] = [], colNumber: number[] = []
  {
    const rungs = RUNGS""")
rep("""  columns.name = 'arena-fire-smoke-columns'
""","""  columns.name = 'arena-fire-smoke-columns'
  // The far stroke: which column stands nearest it in this very picture. One column only, and none when the stroke stands far from them all.
  // The sky places the stroke's foot in its own room (the object named 'beyond'), unleant, in the low lens: its place is taken from there into the
  // picture, and from there into the columns' own room for their shader.
  const toClip = new THREE.Matrix4(), toOwn = new THREE.Matrix4(), strikeAt = new THREE.Vector3(), pt = new THREE.Vector3()
  let sky: THREE.Object3D | null | undefined
  columns.onBeforeRender = (_r, scene, camera): void => {
    const u = colStuff.uniforms.uStrike!.value as THREE.Vector4, f = farStrikeNow()
    colStuff.uniforms.uStrikeCol!.value = -1
    u.w = 0
    if (!f || f.k <= 0) { colStuff.uniformsNeedUpdate = true; return }
    if (sky === undefined) sky = scene.getObjectByName('beyond') ?? null
    strikeAt.set(wx(f.x), wy(f.y), f.z)
    if (sky) strikeAt.applyMatrix4(sky.matrixWorld)
    toClip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    const wide = camera.projectionMatrix.elements[5]! / camera.projectionMatrix.elements[0]!
    pt.copy(strikeAt).applyMatrix4(toClip)
    const sx = pt.x * wide, sy = pt.y
    strikeAt.applyMatrix4(toOwn.copy(columns.matrixWorld).invert())
    toClip.multiply(columns.matrixWorld)
    let best = -1, least: number = C.strike.near
    colAxis.forEach((line, c) => {
      for (const q of line) {
        pt.copy(q).applyMatrix4(toClip)
        if (pt.z < -1 || pt.z > 1) continue
        const far = Math.hypot(pt.x * wide - sx, pt.y - sy)
        if (far < least) { least = far; best = c }
      }
    })
    if (best >= 0) {
      u.set(strikeAt.x, strikeAt.y, strikeAt.z, f.k)
      colStuff.uniforms.uStrikeCol!.value = colNumber[best]!
    }
    colStuff.uniformsNeedUpdate = true
  }
""")
open(p,'w').write(s); print('strike rim laid in',sys.argv[1])
