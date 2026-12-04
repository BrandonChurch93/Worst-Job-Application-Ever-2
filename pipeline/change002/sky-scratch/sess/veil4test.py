import sys
p=sys.argv[1]+'/tests/c8s-sky.test.ts'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a[:60],s.count(a))
    s=s.replace(a,b)
rep("    expect(BEYOND.veil.face).toEqual([0, 2, 1])\n","    expect(BEYOND.veil.face).toEqual([0, 2, 1, 4])\n")
rep("    expect(stuff).toMatch(/uFace: \\{ value: new THREE\\.Vector3\\(v\\.face\\[0\\], v\\.face\\[1\\], v\\.face\\[2\\]\\) \\}, \\.\\.\\.capUniforms\\(\\)/)\n","    expect(stuff).toMatch(/uFace: \\{ value: new THREE\\.Vector4\\(v\\.face\\[0\\], v\\.face\\[1\\], v\\.face\\[2\\], v\\.face\\[3\\]\\) \\}, uToClip: \\{ value: new THREE\\.Matrix4\\(\\) \\}, \\.\\.\\.capUniforms\\(\\)/)\n")
rep("    capSet(null, 1, 1, 1, 1)\n    expect(veilShare(new THREE.Vector3(0, 0, 1900), new THREE.Vector3(0, 0, 0))).toBe(1)\n  })\n",
"""    capSet(null, 1, 1, 1, 1)
    expect(veilShare(new THREE.Vector3(0, 0, 1900), new THREE.Vector3(0, 0, 0))).toBe(1)
  })

  it('whatever stands 4 px or more in front of the cap keeps the whole veil: the part left off the cap is drawn as a second piece that passes only where the picture is nearer the lens than a point 4 px in front of the cap\\'s top on the same sight line, and the two pieces together are the veil as it was', () => {
    const src = fs.readFileSync('src/arena/beyond.ts', 'utf8')
    const stuff = src.slice(src.indexOf('function veilStuff'), src.indexOf('function shadowStuff'))
    expect(stuff).toMatch(/depthTest: under !== null, depthFunc: under \\? THREE\\.GreaterDepth : THREE\\.LessEqualDepth,/)
    expect(stuff).toMatch(/uniforms: under \\? under\\.uniforms : \\{/)
    expect(stuff).toMatch(/float along = abs\\(den\\) > 1e-4 \\? dot\\(uCapAt - cameraPosition, capUp\\) \\/ den : 0\\.0;/)
    expect(stuff).toMatch(/if \\(face <= 0\\.0 \\|\\| along <= 0\\.0\\) discard;/)
    expect(stuff).toMatch(/vec4 clip = uToClip \\* vec4\\(cameraPosition \\+ ray \\* along - normalize\\(ray\\) \\* uFace\\.w, 1\\.0\\);/)
    expect(stuff).toMatch(/gl_FragDepth = clamp\\(clip\\.z \\/ clip\\.w \\* 0\\.5 \\+ 0\\.5, 0\\.0, 1\\.0\\);/)
    expect(stuff).toMatch(/gl_FragColor = vec4\\(mix\\(vec3\\(1\\.0\\), by, uSeen\\) \\/ max\\(mix\\(vec3\\(1\\.0\\), by, uSeen \\* mix\\(1\\.0, uFace\\.x, face\\)\\), vec3\\(1e-4\\)\\), 1\\.0\\);/)
    expect(src).toMatch(/const veilOverMat = veilStuff\\(tex, veilMat\\)/)
    expect(src).toMatch(/veilOver\\.onBeforeRender = \\(_renderer, _scene, camera\\): void => \\{ veilMat\\.uniforms\\.uToClip!\\.value\\.multiplyMatrices\\(camera\\.projectionMatrix, camera\\.matrixWorldInverse\\) \\}/)
    expect(src).toMatch(/veilOver\\.visible = veil\\.visible && capNow\\.on\\.value > 0/)
    const mix = (a: number, b: number, k: number): number => a + (b - a) * k
    for (const by of [0.05, 0.3, 0.8, 1, 1.6]) for (const seen of [0.2, 1]) for (const face of [0, 0.25, 0.5, 1]) {
      const first = mix(1, by, seen * mix(1, BEYOND.veil.face[0], face))
      const second = mix(1, by, seen) / Math.max(first, 1e-4)
      expect(first * second).toBeCloseTo(mix(1, by, seen), 9)
      if (face === 1) expect(first).toBe(1)
    }
  })
""")
open(p,'w').write(s)
print('veil4test applied')
