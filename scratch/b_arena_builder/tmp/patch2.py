p='src/arena/afterblast.ts'; s=open(p).read()
i=s.index("  // The thin smoke low over the trench: one sheet lying just over the floor along the blast's line.")
tail = r'''  // The thin smoke low on the scorched ground: one sheet lying just over the floor, cut to the black of the scorch, under the arrow.
  const L = AFTER.low
  const lowBox = [new THREE.Vector4(FAR, FAR, FAR + 1, FAR + 1), new THREE.Vector4(FAR, FAR, FAR + 1, FAR + 1), new THREE.Vector4(FAR, FAR, FAR + 1, FAR + 1)]
  const lowUniforms = { ...shared, uBox: { value: lowBox }, uFig: { value: new THREE.Vector4(FAR, FAR, FAR + 1, FAR + 1) }, uCap: { value: new THREE.Vector2(FAR, FAR) } }
  const lowStuff = new THREE.ShaderMaterial({
    uniforms: lowUniforms,
    vertexShader: /* glsl */ `
      attribute float aOn;
      varying float vOn;
      varying vec2 vPage;
      varying vec4 vAt;
      void main() {
        vOn = aOn;
        vPage = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        vAt = gl_Position;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uRoom, uAll;
      uniform vec4 uFig;
      uniform vec2 uCap;
      varying float vOn;
      varying vec2 vPage;
      varying vec4 vAt;
      ${NOISE}
      void main() {
        // Px along the wind and across it: long streaks that drift with it, torn at three sizes; no round thing in it.
        vec2 w = vec2( ${AFTER.wind[0].toFixed(3)}, ${(-AFTER.wind[1]).toFixed(3)} );
        vec2 q = vec2( dot( vPage, w ), dot( vPage, vec2( - w.y, w.x ) ) );
        q.x -= uTime * ${L.drift.toFixed(1)};
        vec2 size = vec2( ${L.streak[0].toFixed(1)}, ${L.streak[1].toFixed(1)} );
        float big = aNoise( q / size + vec2( 3.7, 1.1 ) );
        float mid = aNoise( q / ( size * 0.43 ) + vec2( uTime * 0.05, 9.1 ) );
        float fine = aNoise( q / ( size * 0.17 ) + vec2( 5.3, uTime * 0.08 ) );
        float n = 0.5 * big + 0.33 * mid + 0.17 * fine;
        float body = smoothstep( 0.36, 0.7, n );
        // Beside the arrow it is thinner and never gone (lowBeside); at the foot of the wreck helper's column thin (lowAtCap).
        vec2 px = vAt.xy / vAt.w * vec2( 960.0, 540.0 );
        float out = length( max( max( uFig.xy - px, px - uFig.zw ), 0.0 ) );
        float beside = ${L.near.toFixed(3)} + ${(1 - L.near).toFixed(3)} * smoothstep( 0.0, ${L.nearSoft.toFixed(1)}, out );
        float cap = ${L.cap[1].toFixed(3)} + ${(1 - L.cap[1]).toFixed(3)} * smoothstep( ${L.cap[0].toFixed(1)}, ${(2 * L.cap[0]).toFixed(1)}, length( vPage - uCap ) );
        float a = ${L.thick.toFixed(3)} * body * vOn * smoothstep( 0.0, ${L.rise.toFixed(2)}, uTime ) * uAll * aShare( vAt ) * beside * cap;
        if ( a < 0.003 ) discard;
        // A cool grey with no pink in it, darker in the dusk, a little lighter where it is thickest.
        vec3 c = mix( vec3( 0.33, 0.335, 0.34 ), vec3( 0.185, 0.187, 0.195 ), uRoom ) * ( 0.85 + 0.3 * mid );
        gl_FragColor = vec4( c, a );
      }`,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    fog: false,
    side: THREE.DoubleSide
  })
  let lowGeo = new THREE.BufferGeometry()
  const low = new THREE.Mesh(lowGeo, lowStuff)
  low.name = 'arena-after-smoke'
  low.frustumCulled = false
  low.renderOrder = L.order
  low.userData.order = L.order
  let lowKey = ''
  // The sheet of a scorch: a net of `cell` px over all its black, each knot with how much of the smoke lies there (lowOn).
  const lowFor = (s: Scorch, seed: number): void => {
    const key = `${s.sx},${s.sy},${s.bx},${s.by},${s.tag},${seed}`
    if (key === lowKey) return
    lowKey = key
    const half = SCORCH_HALF, a0 = -2 * L.cell, a1 = s.end, nu = Math.max(1, Math.ceil((a1 - a0) / L.cell)), nv = Math.max(1, Math.ceil((2 * half) / L.cell))
    const at = new Float32Array((nu + 1) * (nv + 1) * 3), on = new Float32Array((nu + 1) * (nv + 1))
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const a = a0 + ((a1 - a0) * i) / nu, c = -half + (2 * half * j) / nv, k = j * (nu + 1) + i
      const x = s.sx + s.ux * a - s.uy * c, y = s.sy + s.uy * a + s.ux * c
      at[k * 3] = wx(x); at[k * 3 + 1] = wy(y); at[k * 3 + 2] = L.high
      on[k] = lowOn(s, x, y, seed)
    }
    const idx: number[] = []
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const o = j * (nu + 1) + i
      if (on[o]! + on[o + 1]! + on[o + nu + 1]! + on[o + nu + 2]! <= 0) continue
      idx.push(o, o + 1, o + nu + 2, o, o + nu + 2, o + nu + 1)
    }
    lowGeo.dispose()
    lowGeo = new THREE.BufferGeometry()
    lowGeo.setAttribute('position', new THREE.BufferAttribute(at, 3))
    lowGeo.setAttribute('aOn', new THREE.BufferAttribute(on, 1))
    lowGeo.setIndex(idx)
    low.geometry = lowGeo
    lowUniforms.uCap.value.set(wx(s.bx + s.ux * AFTER.cap.x0 - s.uy * AFTER.cap.y0), wy(s.by + s.uy * AFTER.cap.x0 + s.ux * AFTER.cap.y0))
  }

  const group = new THREE.Group()
  group.name = 'arena-after-smoke'
  group.visible = false
  group.add(low, columns)
  const m4 = new THREE.Matrix4()
  let figure: { x: number; y: number } | null = null, tip = 0
  // The columns of the scorch last asked for: they do not change while it is the same one.
  let held: { key: string; cols: Column[] } | null = null
  const colsFor = (s: Scorch, seed: number): Column[] => {
    const key = `${s.sx},${s.sy},${s.bx},${s.by},${s.tag},${seed}`
    if (held?.key !== key) held = { key, cols: columnsOf(s, seed) }
    return held.cols
  }
  // The boxes it keeps off, by the lens this very draw is made through. The columns keep off the button, its words and the arrow;
  // the low sheet keeps off the button and its words, and is thinner under and beside the arrow.
  const put = (v: THREE.Vector4, b: Box | null | undefined): void => {
    if (b) v.set(b[0] - 960, 540 - b[3], b[2] - 960, 540 - b[1])
    else v.set(FAR, FAR, FAR + 1, FAR + 1)
  }
  const before = (_r: unknown, _s: unknown, camera: THREE.Camera): void => {
    m4.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(group.matrixWorld)
    const k = keepOff(m4, camera.projectionMatrix.elements[5]!, figure, tip)
    shared.uCut.value = k.cut ? 1 : 0
    shared.uBox.value.forEach((v, i) => put(v, k.boxes[i]))
    const ground = k.boxes.filter((b) => b !== k.hero)
    lowBox.forEach((v, i) => put(v, ground[i]))
    put(lowUniforms.uFig.value, k.hero)
    colStuff.uniformsNeedUpdate = true
    lowStuff.uniformsNeedUpdate = true
  }
  columns.onBeforeRender = before
  low.onBeforeRender = before
  return {
    object: group,
    pose(s: Scorch | null, seed: number, fig: { x: number; y: number } | null, upright: number): void {
      const frame = filmFrameNow()
      const strong = afterSmoke(frame)
      const on = !!s && frame !== null && strong > 0
      group.visible = on
      if (!on || !s || frame === null) return
      const t = (frame - CUE[AFTER.from]) / SCENE.fps
      figure = fig
      tip = clamp01(upright)
      shared.uTime.value = t
      shared.uRoom.value = roomLightNow()
      shared.uAll.value = strong
      let v = 0
      for (const c of colsFor(s, seed)) {
        const risen = columnRisen(c, t), life = columnLife(c, fig)
        for (let r = 0; r <= RUNGS; r++) {
          const up = r / RUNGS
          const a = columnAt(c, up, t), b = columnAt(c, up + 0.5 / RUNGS, t)
          const p = placeOf(a[0], a[1], a[2], tip), q = placeOf(b[0], b[1], b[2], tip)
          for (const side of [-1, 1]) {
            pos.setXYZ(v, p[0], p[1], p[2])
            next.setXYZ(v, q[0], q[1], q[2])
            rib.setXYZ(v, side, up, c.seed)
            look.setXYZW(v, columnWide(c, up), risen, c.tall, life)
            v++
          }
        }
      }
      pos.needsUpdate = next.needsUpdate = rib.needsUpdate = look.needsUpdate = true
      lowFor(s, seed)
    },
    dispose(): void {
      geo.dispose()
      lowGeo.dispose()
      colStuff.dispose()
      lowStuff.dispose()
    }
  }
}
'''
s=s[:i]+tail
# how far the black of a scorch reaches to either side of its line at the most (the burn's rim, its noise and a cell)
s=s.replace("const RUNGS = 28\n","const RUNGS = 28\n// Px to either side of the blast's line that the black of a scorch reaches at the most (the burn's rim with its noise), and a little more.\nconst SCORCH_HALF = SCORCH.burn * 1.11 + 17 + 13 + 16\n")
s=s.replace("import { clearOf, edgeAt, veinOf, type Scorch } from './scorch'","import { SCORCH, clearOf, edgeAt, veinOf, type Scorch } from './scorch'")
open(p,'w').write(s)
