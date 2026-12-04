# usage: plume1.py FILE : smoke draft 8 (the patches that lie before the eye from above) laid into an afterblast.ts of draft 8a.
import sys
p=sys.argv[1]; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (s.count(a), a[:70])
    s=s.replace(a,b)
rep("""  above: { wide: 1.9, drift: 1.8, bend: 1.2, thin: 1.4, soft: 0.8, button: 130 },
""","""  above: { wide: 1.9, drift: 1.8, bend: 1.2, thin: 1.4, soft: 0.8, button: 130 },
  // The smoke as it lies before the eye from above (the sheet critic, 3:34 AM MT Dec 2, on draft 7: \"each smoke a soft patch with a
  // seen FOOT on a seam or crack (small, dense, darker), spreading and thinning as it drifts, all one way; no rope, no knot, no
  // upright feather, never one width\"; \"darker than what it lies over on the pale floor and rubble (charcoal, 20 to 40 levels
  // under), paler over the black bed; never the rubble's own grey\"; \"three to five feet on the black bed and its edges where the
  // seams run, left of, above and below the button's zone as well as east\"; \"a faint soft shadow on the floor under each drifting
  // patch, offset the way the chips' shadows fall\"). From above nothing of the smoke stands: the columns and the low sheet give way
  // to these patches between the two values of `from` (how flat the page lies before the eye, 0 to 1).
  // `feet`: each patch by its foot (page px from the middle of the Submit button; below 0 is left and up the page), how far it
  // drifts (`long`, page px) and how wide it is at its far end (`wide`). Movable here, in one place. None lies on the line he walks,
  // none within `button` px of the picture of the button's housing (the Builder, 3:18 AM MT: 120 px is the least), none on the
  // words. `wind`: the one way they all drift on the page (a unit of page px): along the bed, away from the line he walks.
  // `foot`: the half width at the foot, px. `root`: the radius of the small dense foot, px. `speed`: px a second its front first
  // drifts out. `drift`: px a second its torn pattern drifts after that. `thick`: how much of the ground a patch hides near its
  // foot; `thins`: what is left of that at its far end before it is torn away; `dense`: how much the foot itself hides.
  // `tint`: its grey in the body and at the foot (the room's own measure of light: about levels 90 and 60 of the picture) where it
  // lies over pale ground; `onBlack`: its grey where it lies over the black bed, paler, so that it is seen there too. `lump`: how
  // much of it its billows take away between them. `net`: how many pieces each patch is cut into along it and across it (each
  // corner knows how black the ground under it is).
  // `high`: how far over the floor the patch has risen (px) once it has drifted the share `rise` of its length: over the rubble.
  // `edge`: how far out from its middle a puff is whole (a share of its radius): beyond it the puff ends within the rest, a seen edge.
  // `puffs`: how many puffs are on their way down each patch at once. `thickOn`: how much of the black bed a patch hides (more than of the
  // pale floor, so that it is seen there). `lump`: how much lighter a puff is on the side the light comes from and darker on the other.
  // `shade`: its shadow on the floor: the px it is thrown to the right and down the page, how much of the ground's light it takes,
  // and how many times wider than the patch it is.
  lie: {
    from: [0.6, 0.95] as readonly [number, number], wind: [0.12, -0.993] as readonly [number, number],
    feet: [
      { dx: -172, dy: -122, long: 165, wide: 110 },
      { dx: 195, dy: -116, long: 190, wide: 120 },
      { dx: 195, dy: 60, long: 250, wide: 150 },
      { dx: 285, dy: -70, long: 230, wide: 140 },
      { dx: 222, dy: 150, long: 150, wide: 110 }
    ] as readonly { dx: number; dy: number; long: number; wide: number }[],
    foot: 7, root: 9, speed: 120, drift: 30, puffs: 9, edge: 0.78, thick: 0.6, thickOn: 0.8, thins: 0.5, dense: 0.95, tint: [0.2, 0.03] as readonly [number, number], onBlack: 0.3, lump: 0.55, net: [14, 6] as readonly [number, number],
    shade: { off: [14, 11] as readonly [number, number], thick: 0.22, wide: 1.15 }, high: 150, rise: 0.45, button: 110
  },
""")
# how much of the smoke lies, how much stands
rep("""// A column of the smoke on a scorch: its foot (page px)""","""// How much of the smoke lies before the eye as patches on the ground (1) and how much of it stands as columns (0), by how far the
// page lies flat before the eye (`upright`: 0 from above, 1 for a low lens).
export const smokeLies = (upright: number): number => smooth((1 - clamp01(upright) - AFTER.lie.from[0]) / (AFTER.lie.from[1] - AFTER.lie.from[0]))
// How black the ground is at a place of the page (page px): 0 the pale page, 1 well inside the black of the scorch.
export function blackAt(s: Scorch, x: number, y: number, seed: number): number {
  if (clearOf(s, x, y, 0)) return 0
  return smooth(-edgeAt(s, x, y, seed).px / 18)
}
// The patches of smoke that lie before the eye from above: each by its foot and its far end (page px), its length and its width there.
export interface Plume { x: number; y: number; ex: number; ey: number; long: number; wide: number; seed: number }
export function plumesOf(seed: number): Plume[] {
  const P = AFTER.lie, wl = Math.hypot(P.wind[0], P.wind[1]) || 1
  return P.feet.map((f, i) => {
    const x = KEEP.button.x + f.dx, y = KEEP.button.y + f.dy
    return { x, y, ex: x + (P.wind[0] / wl) * f.long, ey: y + (P.wind[1] / wl) * f.long, long: f.long, wide: f.wide, seed: rnd(seed, 471, i) }
  })
}

// A column of the smoke on a scorch: its foot (page px)""")
# a brief column is gone by his first step
rep("""export function columnLife(c: Column, fig: { x: number; y: number } | null): number {
  if (!c.brief || !fig) return 1
""","""export function columnLife(c: Column, fig: { x: number; y: number } | null, frame: number | null = null): number {
  if (!c.brief) return 1
  // Nothing stands in his path from his first step (the sheet critic, 3:34 AM MT Dec 2): a brief column is gone by then.
  const walk = frame === null ? 1 : 1 - smooth((frame - (CUE.WALK - AFTER.brief.gone * SCENE.fps)) / (AFTER.brief.gone * SCENE.fps))
  if (!fig) return walk
""")
rep("""  return smooth((gap - AFTER.brief.near) / AFTER.brief.soft)
}""","""  return walk * smooth((gap - AFTER.brief.near) / AFTER.brief.soft)
}""")
rep("brief: { near: 10, soft: 70 },","brief: { near: 10, soft: 70, gone: 0.3 },")
rep("uAll: { value: 0 }, uFlat: { value: 0 },","uAll: { value: 0 }, uFlat: { value: 0 }, uLie: { value: 0 },")
# columns and low sheet give way from above
rep("""      uniform float uTime, uRoom, uAll, uFlat;
      varying vec3 vRib;""","""      uniform float uTime, uRoom, uAll, uFlat, uLie;
      varying vec3 vRib;""")
rep("* top * step( up, on ) * uAll * vLook.w * aShare( vAt );","* top * step( up, on ) * uAll * vLook.w * aShare( vAt ) * ( 1.0 - uLie );")
rep("""      uniform float uTime, uRoom, uAll;
      uniform vec4 uFig;""","""      uniform float uTime, uRoom, uAll, uLie;
      uniform vec4 uFig;""")
rep("* uAll * aShare( vAt ) * beside * cap;","* uAll * aShare( vAt ) * beside * cap * ( 1.0 - uLie );")
# the mesh of the patches
rep("""  const group = new THREE.Group()
  group.name = 'arena-after-smoke'
  group.visible = false
  group.add(low, columns)
""","""  // The patches that lie before the eye from above: for each its shadow first, then the smoke itself, each one flat piece along the wind.
  const P = AFTER.lie
  // Where the room's light comes from, in a patch's own measure (along the wind, across it): against the way its shadow is thrown.
  const lieLight = ((): [number, number] => {
    const wl = Math.hypot(P.wind[0], P.wind[1]) || 1, ax = P.wind[0] / wl, ay = P.wind[1] / wl, ol = Math.hypot(P.shade.off[0], P.shade.off[1]) || 1
    const lx = -P.shade.off[0] / ol, ly = -P.shade.off[1] / ol
    return [lx * ax + ly * ay, -lx * ay + ly * ax]
  })()
  const lieBox = [new THREE.Vector4(FAR, FAR, FAR + 1, FAR + 1), new THREE.Vector4(FAR, FAR, FAR + 1, FAR + 1), new THREE.Vector4(FAR, FAR, FAR + 1, FAR + 1)]
  const lieUniforms = { ...shared, uBox: { value: lieBox } }
  const lieStuff = new THREE.ShaderMaterial({
    uniforms: lieUniforms,
    vertexShader: /* glsl */ `
      attribute vec2 aUv;
      attribute vec4 aPl;
      attribute float aOn;
      varying vec2 vUv;
      varying vec4 vPl;
      varying vec4 vAt;
      varying float vOn;
      void main() {
        vUv = aUv;
        vPl = aPl;
        vOn = aOn;
        gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        vAt = gl_Position;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uRoom, uAll, uLie;
      varying vec2 vUv;
      varying vec4 vPl;
      varying vec4 vAt;
      varying float vOn;
      ${NOISE}
      // A train of puffs leaves the foot and drifts down the wind: each grows as it goes, wanders aside, thins and is gone. x: how much of
      // the ground they hide together here; y: how high the top of the highest of them stands here (each a dome, with creases where two meet).
      vec2 lieAt( vec2 p, float len, float halfW, float seed ) {
        // It has drifted as far as it has had time to.
        float reach = clamp( uTime * ${P.speed.toFixed(1)} / len, 0.0, 1.0 );
        float got = 0.0, top = 0.0;
        for ( int k = 0; k < ${P.puffs}; k++ ) {
          float fk = float( k );
          float ph = ( fk + aHash( vec2( fk, seed * 17.0 ) ) ) / ${P.puffs.toFixed(1)} + uTime * ${P.drift.toFixed(1)} / len;
          float s = fract( ph ), turn = floor( ph );
          float h1 = aHash( vec2( fk * 3.1 + turn, seed * 41.0 ) ), h2 = aHash( vec2( turn * 1.7 + 5.0, fk + seed * 23.0 ) );
          float r = ( ${P.foot.toFixed(1)} + ( 0.62 * halfW - ${P.foot.toFixed(1)} ) * pow( s, 0.7 ) ) * ( 0.8 + 0.4 * h2 );
          vec2 c = vec2( s * len * reach, ( h1 - 0.5 ) * 1.1 * halfW * s );
          vec2 d = ( p - c ) / r;
          // Its edge is torn, more the further it has drifted; the tears are never finer than the picture can show.
          float tear = aNoise( p / ( 0.42 * r + 11.0 ) + vec2( fk * 7.0, seed * 3.0 + turn ) ) - 0.5;
          float e = length( d ) + tear * mix( 0.3, 1.2, s );
          float life = smoothstep( 0.0, 0.05, s ) * ( 1.0 - smoothstep( 0.5, 1.0, s ) );
          float dens = ( 1.0 - smoothstep( ${P.edge.toFixed(2)}, 1.0, e ) ) * life * mix( 1.0, ${P.thins.toFixed(2)}, s );
          got = 1.0 - ( 1.0 - got ) * ( 1.0 - dens );
          top = max( top, sqrt( max( 1.0 - e * e, 0.0 ) ) * r * life );
        }
        return vec2( got, top );
      }
      void main() {
        float u = vUv.x, v = vUv.y, len = vPl.x, halfW = vPl.y, seed = vPl.z, shade = vPl.w;
        // Px along it and across it.
        vec2 p = vec2( u * len, v * halfW );
        // How thick it is here, and how high its top stands here and a step along and across: its billows are lit by the slope of their tops.
        vec2 at0 = lieAt( p, len, halfW, seed ), at1 = lieAt( p + vec2( 2.5, 0.0 ), len, halfW, seed ), at2 = lieAt( p + vec2( 0.0, 2.5 ), len, halfW, seed );
        vec2 slope = vec2( at1.y - at0.y, at2.y - at0.y ) / 2.5;
        float side = clamp( - dot( slope, vec2( ${lieLight[0].toFixed(3)}, ${lieLight[1].toFixed(3)} ) ) * halfW * 0.5, -1.0, 1.0 );
        float lobes = 1.0 + ${P.lump.toFixed(2)} * side * ( 1.0 - shade );
        float body = at0.x * mix( 1.0, 0.75, shade );
        // The foot: small, dense, darker, on the seam it rises from.
        float fr = length( p ) / ${P.root.toFixed(1)};
        float foot = exp( - fr * fr ) * ( 1.0 - shade );
        float a = mix( clamp( mix( ${P.thick.toFixed(3)}, ${P.thickOn.toFixed(3)}, vOn ) * body + ${P.dense.toFixed(3)} * foot, 0.0, ${P.dense.toFixed(3)} ), ${P.shade.thick.toFixed(3)} * body, shade );
        a *= uAll * uLie * aShare( vAt ) * smoothstep( 0.0, 0.3, uTime );
        if ( a < 0.003 ) discard;
        // Charcoal with no pink in it: darker than the pale floor and the rubble, paler than the black bed; darker in the dusk.
        vec3 c = mix( vec3( mix( ${P.tint[0].toFixed(3)}, ${P.onBlack.toFixed(3)}, vOn ) ), vec3( mix( ${P.tint[1].toFixed(3)}, ${(0.5).toFixed(2)} * ${P.onBlack.toFixed(3)}, vOn ) ), foot ) * vec3( 0.98, 0.99, 1.03 ) * lobes * mix( 1.0, 0.6, uRoom );
        gl_FragColor = vec4( c * ( 1.0 - shade ), a );
      }`,
    transparent: true,
    depthWrite: false,
    // It has risen over the rubble and lies before it: nothing of the ground cuts it. (The button, its words and the arrow are kept
    // clear of it by their boxes, see aShare.)
    depthTest: false,
    toneMapped: false,
    fog: false,
    side: THREE.DoubleSide
  })
  const lieGeo = new THREE.BufferGeometry()
  const lie = new THREE.Mesh(lieGeo, lieStuff)
  lie.name = 'arena-after-smoke'
  lie.frustumCulled = false
  lie.renderOrder = L.order + 0.001
  lie.userData.order = L.order + 0.001
  let lieKey = ''
  const lieFor = (s: Scorch, seed: number): void => {
    const key = `${s.sx},${s.sy},${s.bx},${s.by},${s.tag},${seed}`
    if (key === lieKey) return
    lieKey = key
    const all = plumesOf(seed), at: number[] = [], uv: number[] = [], pl: number[] = [], on: number[] = [], idx: number[] = []
    const nu = P.net[0], nv = P.net[1]
    const wl = Math.hypot(P.wind[0], P.wind[1]) || 1, ax = P.wind[0] / wl, ay = P.wind[1] / wl
    for (const p of all) for (const shade of [1, 0]) {
      // The piece is wider than the patch, for its winding; the shadow's is wider again and thrown aside.
      const half = p.wide * 0.68 * (shade ? P.shade.wide : 1), ox = shade ? P.shade.off[0] : 0, oy = shade ? P.shade.off[1] : 0
      const o = at.length / 3
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
        const u = -0.1 + (1.1 * i) / nu, v = -1 + (2 * j) / nv
        const x = p.x + ax * u * p.long - ay * v * half, y = p.y + ay * u * p.long + ax * v * half
        // The smoke leaves the ground at its foot and rises as it drifts, over the rubble; its shadow stays on the floor.
        at.push(wx(x + ox), wy(y + oy), shade ? 3 : 3 + (P.high - 3) * smooth((u - 0.02) / P.rise))
        uv.push(u, v)
        pl.push(p.long, half, p.seed, shade)
        on.push(blackAt(s, x, y, seed))
      }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
        const k = o + j * (nu + 1) + i
        idx.push(k, k + 1, k + nu + 2, k, k + nu + 2, k + nu + 1)
      }
    }
    lieGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(at), 3))
    lieGeo.setAttribute('aUv', new THREE.BufferAttribute(new Float32Array(uv), 2))
    lieGeo.setAttribute('aPl', new THREE.BufferAttribute(new Float32Array(pl), 4))
    lieGeo.setAttribute('aOn', new THREE.BufferAttribute(new Float32Array(on), 1))
    lieGeo.setIndex(idx)
  }

  const group = new THREE.Group()
  group.name = 'arena-after-smoke'
  group.visible = false
  group.add(low, lie, columns)
""")
rep("""    put(lowUniforms.uFig.value, k.heroLow)
    colStuff.uniformsNeedUpdate = true
    lowStuff.uniformsNeedUpdate = true
  }
  columns.onBeforeRender = before
  low.onBeforeRender = before
""","""    put(lowUniforms.uFig.value, k.heroLow)
    // The patches keep off the button's housing by more, off its words, and off the arrow's own close box.
    const far = AFTER.lie.button
    put(lieBox[0]!, k.button ? [k.button[0] - far, k.button[1] - far, k.button[2] + far, k.button[3] + far] : null)
    put(lieBox[1]!, k.boxes.find((b) => b !== k.button && b !== k.hero) ?? null)
    put(lieBox[2]!, k.heroLow)
    colStuff.uniformsNeedUpdate = true
    lowStuff.uniformsNeedUpdate = true
    lieStuff.uniformsNeedUpdate = true
  }
  columns.onBeforeRender = before
  low.onBeforeRender = before
  lie.onBeforeRender = before
""")
rep("""      shared.uFlat.value = flat
""","""      shared.uFlat.value = flat
      shared.uLie.value = smokeLies(upright)
""")
rep("const risen = columnRisen(c, t), life = columnLife(c, fig)","const risen = columnRisen(c, t), life = columnLife(c, fig, frame)")
rep("""      lowFor(s, seed)
    },""","""      lowFor(s, seed)
      lieFor(s, seed)
    },""")
rep("""      lowGeo.dispose()
      colStuff.dispose()""","""      lowGeo.dispose()
      lieGeo.dispose()
      lieStuff.dispose()
      colStuff.dispose()""")
open(p,'w').write(s)
print('plumes laid in', p)
