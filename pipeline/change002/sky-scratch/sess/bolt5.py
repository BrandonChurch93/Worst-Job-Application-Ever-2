import sys
src=open('/tmp/sess/bolt4.py').read().rsplit("open(p,'w')",1)[0]
exec(src)
rep("  const way = (b.at[key] as { way?: { pieces: readonly number[]; bend: readonly number[] } } | undefined)?.way, pieces = way?.pieces ?? b.pieces, bends = way?.bend ?? b.bend\n",
    "  const way = (b.at[key] as { way?: { pieces: readonly number[]; bend: readonly number[]; kink?: readonly number[] } } | undefined)?.way, pieces = way?.pieces ?? b.pieces, bends = way?.bend ?? b.bend, kink = way?.kink ?? b.kink\n")
rep("/ (b.kink[0] * tall)))","/ (kink[0]! * tall)))")
rep("(0.35 + 0.65 * r(942 + i, j)) * b.kink[1] * tall : 0","(0.35 + 0.65 * r(942 + i, j)) * kink[1]! * tall : 0")
rep("        if (uThrown > 0.0) { ring = 0.0; ray *= step(uThrown * reach * ${BEYOND.bolt.thrown[0].toFixed(2)}, r) * step(r, uThrown * reach) * ${BEYOND.bolt.thrown[1].toFixed(2)}; }\n",
    "        if (uThrown > 0.0) { ring = 0.0; ray *= step(uThrown * reach * ${BEYOND.bolt.thrown[0].toFixed(2)} * (0.3 + off), r) * step(r, uThrown * reach) * ${BEYOND.bolt.thrown[1].toFixed(2)}; }\n")

rep("  object.add(footLight)\n", """  object.add(footLight)
  const edgeMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: true, toneMapped: false, fog: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4,
    uniforms: { uK: { value: 0 }, uAt: { value: new THREE.Vector3() }, uFar: { value: new THREE.Vector2(0, 1) }, uPower: { value: 2 }, uColour: { value: new THREE.Color(...ROOM.rim.colour) } },
    vertexShader: /* glsl */ `
      uniform vec3 uAt; varying vec3 vN; varying vec3 vV; varying vec3 vL; varying vec4 vClip; varying vec4 vAt; varying float vWide;
      void main() {
        mat4 m = modelMatrix;
        vWide = projectionMatrix[1][1] / projectionMatrix[0][0];
        #ifdef USE_INSTANCING
        m = modelMatrix * instanceMatrix;
        #endif
        vec4 w = m * vec4(position, 1.0);
        vN = mat3(m) * normal;
        vV = cameraPosition - w.xyz;
        vL = uAt - w.xyz;
        vAt = projectionMatrix * viewMatrix * vec4(uAt, 1.0);
        vClip = gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uK; uniform vec2 uFar; uniform float uPower; uniform vec3 uColour; varying vec3 vN; varying vec3 vV; varying vec3 vL; varying vec4 vClip; varying vec4 vAt; varying float vWide;
      void main() {
        vec3 n = normalize(vN), v = normalize(vV);
        float far = length((vClip.xy / vClip.w - vAt.xy / max(vAt.w, 0.001)) * vec2(vWide, 0.4) * ${(BEYOND.bolt.ref / 2).toFixed(1)});
        if (!gl_FrontFacing) n = -n;
        float turned = smoothstep(-0.2, 0.6, dot(n, normalize(vL)));
        float graze = pow(1.0 - abs(dot(n, v)), uPower);
        gl_FragColor = vec4(uColour * uK * turned * graze * (1.0 - smoothstep(uFar.x, uFar.y, far)) * step(0.0, vAt.w), 1.0);
      }`
  })
  const edged: THREE.Mesh[] = []
  const edges = (k: number, x: number, y: number, own: readonly number[] | undefined): void => {
    if (k > 0 && own && edged.length === 0) {
      let root: THREE.Object3D = object
      while (root.parent) root = root.parent
      const boss = root.getObjectByName('boss-look1'), face = boss?.getObjectByName('boss-button') ?? boss?.children[0]?.children[0]?.children[3]
      const take = (c: THREE.Object3D): void => {
        if (c === face) return
        const of = c as THREE.Mesh, many = c as THREE.InstancedMesh
        if (of.isMesh && !(of.material as THREE.Material).transparent && of.geometry.attributes.normal) {
          const m = many.isInstancedMesh ? new THREE.InstancedMesh(of.geometry, edgeMat, many.count) : new THREE.Mesh(of.geometry, edgeMat)
          if (many.isInstancedMesh) (m as THREE.InstancedMesh).instanceMatrix = many.instanceMatrix
          m.frustumCulled = false
          m.matrixAutoUpdate = m.matrixWorldAutoUpdate = false
          m.renderOrder = m.userData.order = BEYOND.bolt.edgeOrder
          m.onBeforeRender = (): void => {
            let seen = true
            for (let q: THREE.Object3D | null = of; q; q = q.parent) if (!q.visible) seen = false
            m.matrixWorld.copy(of.matrixWorld)
            if (!seen) m.matrixWorld.makeScale(0, 0, 0)
            if (many.isInstancedMesh) (m as THREE.InstancedMesh).count = many.count
          }
          object.add(m)
          edged.push(m)
        }
        for (const d of c.children) take(d)
      }
      if (boss) take(boss)
    }
    for (const m of edged) m.visible = k > 0
    if (k > 0 && own) {
      edgeMat.uniforms.uK!.value = k
      edgeMat.uniforms.uPower!.value = own[1]!
      edgeMat.uniforms.uFar!.value.set(own[2]!, own[3]!)
      object.localToWorld(edgeMat.uniforms.uAt!.value.set(x, y, own[4]!))
    }
  }
""")
rep("    rim.visible = rimK > 0 || lash > 0 || farLash > 0\n", "    const edge = (bo.at[called.n] as { edge?: readonly number[] } | undefined)?.edge\n    edges(edge && bolt.visible && down ? glows * edge[0]! : 0, fx, fy, edge)\n    rim.visible = rimK > 0 || lash > 0 || farLash > 0\n")
rep("    struck: [4, 0.22, 0.4, 13, 0.11, 0.35, 0.3], thrown: [0.55, 1.6],\n", "    struck: [4, 0.22, 0.4, 13, 0.11, 0.35, 0.3], thrown: [0.55, 1.6], edgeOrder: 30.5,\n")
open(p,'w').write(s); print('bolt5 applied')
