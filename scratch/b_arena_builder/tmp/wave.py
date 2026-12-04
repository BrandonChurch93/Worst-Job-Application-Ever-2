p='/home/user/workspace/wjae/src/arena/lava/index.ts'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)>=1, a[:70]
    s=s.replace(a,b,n)
rep("import { POWER_BURST, POWER_PULSES, powerPulse } from '../../cursor/act/aura'","import { POWER_AURA, POWER_BURST, POWER_PULSES, powerPulse } from '../../cursor/act/aura'")
rep("    // tail: the most a thrown drop is drawn out","""    // wave: on the burst and on each pulse a low ring of dust and sparks runs out along the floor from his feet. It leaves with the
    // acting helper's ring and at its speed, and runs on to `out` times as far; how tall its wall of dust stands as it leaves and at its
    // end (px); how far behind its front its skirt of dust trails on the floor, as a share of its radius; how dense its dust is, of 1;
    // the width of the front that bends the flames it passes (px); the share of its run after which it thins away.
    wave: { out: 2.7, tall: [30, 120] as readonly [number, number], skirt: 0.34, dust: 0.62, band: 130, thins: 0.4 },
    // tail: the most a thrown drop is drawn out""")
rep("// What the room throws in answer to the arrow: every drop's film frame","""// The rings of dust and sparks that run out from the arrow's feet, at a film frame: for each that is under way where it began (page px),
// how far it has run (px) and how strong it still is (1 as it leaves, 0 at its end). From the acting helper's names: none of the times
// and none of the speed are mine.
export interface Wave { n: number; x: number; y: number; r: number; k: number; run: number }
export function wavesAt(frame: number): Wave[] {
  const W = LAVA.answer.wave, out: Wave[] = []
  const speed = POWER_AURA.reach / POWER_AURA.ring, lasts = W.out * POWER_AURA.ring
  ;[POWER_BURST, ...POWER_PULSES].forEach((p, n) => {
    const age = frame - p
    if (age < 0 || age > lasts) return
    const a = arrowAt(p)
    if (!a) return
    const run = age / lasts
    out.push({ n, x: a.x, y: a.y, r: age * speed, k: 1 - smooth((run - W.thins) / (1 - W.thins)), run })
  })
  return out
}
// What the room throws in answer to the arrow: every drop's film frame""")
# the stuff
rep("export interface Lava {","""// A ring of dust and sparks that runs out along the floor: a low wall of dust that curls back over its own front, sparks at its foot,
// and a skirt of dust it trails on the floor behind a hot line. One draw for the wall and the skirt.
function waveStuff(seed: number): THREE.ShaderMaterial {
  const W = LAVA.answer.wave
  return new THREE.ShaderMaterial({
    uniforms: { uRing: { value: new THREE.Vector4(0, 0, 1, 0) }, uTall: { value: W.tall[0] }, uTime: { value: 0 }, uSeed: { value: seed }, uDim: { value: 1 } },
    vertexShader: /* glsl */ `
      attribute vec3 aRim;
      uniform vec4 uRing;
      uniform float uTall, uSeed;
      varying vec3 vRim;
      void main() {
        float ang = aRim.x, up = aRim.y;
        vec2 dir = vec2( cos( ang ), sin( ang ) );
        float wob = 1.0 + 0.05 * sin( ang * 5.0 + uSeed ) + 0.035 * sin( ang * 11.0 - uSeed * 2.3 ) + 0.02 * sin( ang * 23.0 + uSeed * 5.1 );
        float r = uRing.z * wob;
        vec3 p;
        if ( aRim.z < 0.5 ) {
          // The wall: its top lags behind its front and swells.
          float h = uTall * up * ( 0.75 + 0.25 * sin( ang * 7.0 + uSeed * 3.0 ) );
          p = vec3( uRing.xy + dir * max( r - 0.55 * h * up, 0.0 ), h + 1.0 );
        } else {
          p = vec3( uRing.xy + dir * r * mix( 1.0 - ${W.skirt.toFixed(3)}, 1.02, up ), 1.2 );
        }
        // What stands leans as the pillars do.
        p.xy += ( vec2( ${ARENA.leanX.toFixed(5)}, ${ARENA.lean.toFixed(5)} ) - p.xy / ${EYE.toFixed(1)} ) * p.z;
        vRim = aRim;
        gl_Position = projectionMatrix * modelViewMatrix * vec4( p, 1.0 );
      }`,
    fragmentShader: /* glsl */ `
      uniform vec4 uRing;
      uniform float uTall, uTime, uSeed, uDim;
      varying vec3 vRim;
      ${NOISE}
      void main() {
        float arc = vRim.x * max( uRing.z, 60.0 );
        float up = vRim.y;
        vec3 c;
        float a;
        vec3 hot = vec3( 0.0 );
        if ( vRim.z < 0.5 ) {
          float h = up * uTall;
          float n = lavaFbm( vec2( arc / 80.0 + uSeed, h / 46.0 - uTime * 1.4 ) );
          float lump = lavaFbm( vec2( arc / 210.0 - uSeed, uTime * 0.6 ) );
          // A ragged, billowed top: never a ruled edge.
          float body = 1.0 - smoothstep( 0.25, 1.0, up + ( n - 0.5 ) * 0.9 + ( 0.5 - lump ) * 0.5 );
          a = body * ${W.dust.toFixed(3)} * ( 0.5 + 0.5 * n ) * uRing.w * smoothstep( 0.0, 0.06, up );
          c = mix( vec3( 0.2, 0.17, 0.145 ), vec3( 0.56, 0.5, 0.43 ), smoothstep( 0.25, 0.8, n ) ) * ( 0.35 + 0.65 * uDim );
          // Lit warm from its foot.
          float foot = 1.0 - smoothstep( 0.0, 0.6, up );
          c += vec3( 1.25, 0.46, 0.08 ) * foot * foot * 0.55;
          // Sparks carried in it: small, orange to yellow, thick at its foot.
          vec2 cell = vec2( arc / 20.0, h / 20.0 - uTime * 6.0 );
          vec2 id = floor( cell );
          vec2 mid = ( vec2( lavaHash( id + 3.1 + uSeed ), lavaHash( id + 7.7 - uSeed ) ) - 0.5 ) * 0.5;
          float dot1 = 1.0 - smoothstep( 0.05, 0.22, length( fract( cell ) - 0.5 - mid ) );
          hot = vec3( 2.4, 1.15 + 0.6 * lavaHash( id + 1.3 ), 0.25 ) * dot1 * step( 0.8, lavaHash( id + uSeed * 0.37 ) ) * ( 1.0 - smoothstep( 0.2, 0.95, up ) ) * uRing.w;
        } else {
          float front = smoothstep( 0.8, 0.97, up ) * ( 1.0 - smoothstep( 0.985, 1.0, up ) );
          float n = lavaFbm( vec2( arc / 70.0 + uSeed * 2.0, up * 5.0 - uTime * 0.8 ) );
          a = uRing.w * ${W.dust.toFixed(3)} * 0.7 * smoothstep( 0.0, 0.5, up ) * ( 1.0 - smoothstep( 0.93, 1.0, up ) ) * smoothstep( 0.3, 0.7, n );
          c = mix( vec3( 0.24, 0.2, 0.17 ), vec3( 0.5, 0.44, 0.38 ), n ) * ( 0.35 + 0.65 * uDim );
          hot = vec3( 2.2, 0.85, 0.14 ) * front * ( 0.45 + 0.55 * lavaFbm( vec2( arc / 26.0, uTime * 3.0 ) ) ) * uRing.w;
        }
        if ( a < 0.003 && hot.r < 0.01 ) discard;
        gl_FragColor = vec4( c * a + hot, a );
      }`,
    transparent: true,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    depthWrite: false,
    toneMapped: false,
    fog: false,
    side: THREE.DoubleSide
  })
}

export interface Lava {""")
rep("  const blast = blastLine()\n","""  const blast = blastLine()
  // The rings of dust and sparks from his feet: the burst's and one a pulse.
  const waveGeo = new THREE.BufferGeometry()
  {
    const SEG = 200, RUNG = 6
    const rim: number[] = [], index: number[] = []
    for (let i = 0; i <= SEG; i++) for (let r = 0; r <= RUNG; r++) rim.push((i / SEG) * Math.PI * 2, r / RUNG, 0)
    for (let i = 0; i < SEG; i++) for (let r = 0; r < RUNG; r++) { const a = i * (RUNG + 1) + r, b = a + RUNG + 1; index.push(a, b, b + 1, a, b + 1, a + 1) }
    const from = rim.length / 3
    for (let i = 0; i <= SEG; i++) for (let r = 0; r <= 3; r++) rim.push((i / SEG) * Math.PI * 2, r / 3, 1)
    for (let i = 0; i < SEG; i++) for (let r = 0; r < 3; r++) { const a = from + i * 4 + r, b = a + 4; index.push(a, b, b + 1, a, b + 1, a + 1) }
    waveGeo.setAttribute('aRim', new THREE.Float32BufferAttribute(rim, 3))
    waveGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(rim.length), 3))
    waveGeo.setIndex(index)
  }
  const waves = [POWER_BURST, ...POWER_PULSES].map((_, n) => {
    const m = new THREE.Mesh(waveGeo, waveStuff(hash(seed, n, 231) * 40))
    m.name = `arena-lava-wave-${n}`
    m.frustumCulled = false
    m.renderOrder = 11
    m.userData.order = 11
    m.visible = false
    standing.add(m)
    return m
  })
""")
rep("    // What it throws.\n","""    // The rings that run out from his feet.
    {
      const W = LAVA.answer.wave, now = wavesAt(frame)
      waves.forEach((m) => (m.visible = false))
      for (const w of now) {
        const m = waves[w.n]!, u = (m.material as THREE.ShaderMaterial).uniforms
        m.visible = w.k > 0.01
        u.uRing!.value.set(wx(w.x), wy(w.y), w.r, w.k)
        u.uTall!.value = W.tall[0] + (W.tall[1] - W.tall[0]) * smooth(w.run / 0.6)
        u.uTime!.value = (frame - POWER_BURST) / SCENE.fps
        u.uDim!.value = roomDimNow()
      }
      setWaves(now.map((w) => ({ x: wx(w.x), y: wy(w.y), r: w.r, k: w.k })), W.band)
    }
    // What it throws.\n""")
rep("lavaShockBand, lavaSoot, lavaSurge, lavaUnder, woundLamps } from './under'","lavaShockBand, lavaSoot, lavaSurge, lavaUnder, setWaves, woundLamps } from './under'")
open(p,'w').write(s)

p='/home/user/workspace/wjae/src/arena/lava/under.ts'; s=open(p).read()
rep("// How far the lava flares at a place of the floor now","""// The rings of dust that run out from the arrow's feet now (the room's own measure): what they pass bends away from him.
let waveList: { x: number; y: number; r: number; k: number }[] = []
let waveBand = 1
export const setWaves = (list: { x: number; y: number; r: number; k: number }[], band: number): void => { waveList = list; waveBand = Math.max(1, band) }
// How far the lava flares at a place of the floor now""")
rep("""  return { ring, surge, beam, awayX, awayY }""","""  // A ring of dust that passes: for the frames its front is here it blows what stands here away from him, over all else.
  let wave = 0
  for (const w of waveList) {
    const dx = x - w.x, dy = y - w.y, d = Math.hypot(dx, dy)
    const gone = w.r - d
    const here = gone < 0 ? Math.max(0, 1 + gone / (0.35 * waveBand)) : Math.exp(-gone / waveBand)
    if (w.k * here > wave && d > 1) { wave = w.k * here; if (wave > Math.max(surge, beam)) { awayX = dx / d; awayY = dy / d } }
  }
  return { ring, surge, beam, wave, awayX, awayY }""")
rep("export function flareAtPlace(x: number, y: number): { ring: number; surge: number; beam: number; awayX: number; awayY: number } {","export function flareAtPlace(x: number, y: number): { ring: number; surge: number; beam: number; wave: number; awayX: number; awayY: number } {")
open(p,'w').write(s)

p='/home/user/workspace/wjae/src/arena/lava/fire.ts'; s=open(p).read()
rep("          const blownBy = Math.max(g.seam ? fl.surge : 0, fl.beam)\n","          const blownBy = Math.max(g.seam ? fl.surge : 0, fl.beam, fl.wave)\n")
open(p,'w').write(s)
