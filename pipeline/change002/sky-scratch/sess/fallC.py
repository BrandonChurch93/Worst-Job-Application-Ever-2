import sys
r=sys.argv[1]
p=r+'/src/arena/beyond.ts'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (s.count(a), a)
    s=s.replace(a,b)
rep("      { cue: 'FALL', after: 0, big: true, to: ['pillar.1', [1140, 300], [770, 285], [1215, 825]] },\n",
"""      // The strike of FALL lands behind a near column of smoke. taper: its width at the cloud and at its end, as shares of the bolt's width; forks: its branches' width, the same way; through: it is drawn once more over the smoke's thin top, whole above the second of these shares of its height and gone below the first.
      { cue: 'FALL', after: 0, big: true, to: ['pillar.1', [1140, 300], [770, 285], [1215, 825]], taper: [2.25, 0.75], forks: 1.5, through: [0.33, 0.65] },
""")
rep("uSharp: { value: new THREE.Vector2(b.sharp[0], 1) } }","uSharp: { value: new THREE.Vector2(b.sharp[0], 1) }, uThrough: { value: new THREE.Vector2(1, 0) } }")
rep("uniform vec2 uSpan; uniform vec2 uSharp; varying float vU; varying float vT; varying float vW; varying float vDeep;\n      void main() {\n",
    "uniform vec2 uSpan; uniform vec2 uSharp; uniform vec2 uThrough; varying float vU; varying float vT; varying float vW; varying float vDeep;\n      void main() {\n")
rep("        vU = aSide.x; vT = aSide.w; vW = aSide.y;\n        vDeep","        vU = aSide.x; vT = aSide.w * (uThrough.y > uThrough.x ? smoothstep(uThrough.x, uThrough.y, position.z) : 1.0); vW = aSide.y;\n        vDeep")
rep("  bolt.visible = cone.visible = boltMark.visible = boltDeep.visible = false\n",
"""  bolt.visible = cone.visible = boltMark.visible = boltDeep.visible = false
  const boltThrough = new THREE.Mesh(boltLine.geo, boltMat)
  boltThrough.frustumCulled = false
  boltThrough.renderOrder = boltThrough.userData.order = BEYOND.bolt.behind[2]
  boltThrough.visible = false
  const throughAt = new THREE.Vector2(1, 0)
  boltThrough.onBeforeRender = (): void => { boltMat.uniforms.uThrough!.value.copy(throughAt); boltMat.uniformsNeedUpdate = true }
  boltThrough.onAfterRender = (): void => { boltMat.uniforms.uThrough!.value.set(1, 0); boltMat.uniformsNeedUpdate = true }
""")
rep("cone, lit, splash, bolt, answer, flare, boltMark, boltDeep)","cone, lit, splash, bolt, boltThrough, answer, flare, boltMark, boltDeep)")
rep("    flare.renderOrder = flare.userData.order = bo.behind[behind ? 1 : 3]\n",
"""    flare.renderOrder = flare.userData.order = bo.behind[behind ? 1 : 3]
    const twice = bo.at[called.n], through = twice && 'through' in twice ? twice.through : null
    boltThrough.visible = behind && bolt.visible && through !== null
    if (through !== null) throughAt.set(called.z + (called.high - called.z) * through[0], called.z + (called.high - called.z) * through[1])
""")
rep("    const tail = own && 'tail' in own ? own.tail : 1\n","    const tail = own && 'tail' in own ? own.tail : 1, fat = own && 'forks' in own ? own.forks : 1\n")
rep("boltLine.put(n++, fork[i - 1]!, fork[i]!, b.wide * (b.forkThin[0] + (b.forkThin[1] - b.forkThin[0]) * ((i - 1) / steps)), b.wide * (","boltLine.put(n++, fork[i - 1]!, fork[i]!, fat * b.wide * (b.forkThin[0] + (b.forkThin[1] - b.forkThin[0]) * ((i - 1) / steps)), fat * b.wide * (")
open(p,'w').write(s)
p=r+'/tests/c8s-sky.test.ts'
s=open(p).read()
a="    expect(BEYOND.bolt.at.filter((s) => 'taper' in s || 'tail' in s)).toHaveLength(1)\n"
assert s.count(a)==1
s=s.replace(a,"    expect(BEYOND.bolt.at.filter((s) => 'tail' in s)).toHaveLength(1)\n    expect(BEYOND.bolt.at.filter((s) => 'taper' in s).map((s) => s.cue)).toEqual(['FALL', 'POWERUP'])\n")
a="""    expect(src).toMatch(/flare\\.renderOrder = flare\\.userData\\.order = bo\\.behind\\[behind \\? 1 : 3\\]/)
  })
"""
assert s.count(a)==1
s=s.replace(a,a+"""
  it('the strike of FALL, which lands behind a near column of smoke, is thick at the cloud and thins to its end, and is drawn once more over the smoke\\'s thin top, fading out downward to the column\\'s waist; no other strike is drawn twice', () => {
    const own = BEYOND.bolt.at.find((s) => s.cue === 'FALL')!
    expect('taper' in own && own.taper).toEqual([2.25, 0.75])
    expect('forks' in own && own.forks).toBe(1.5)
    expect('through' in own && own.through).toEqual([0.33, 0.65])
    expect(BEYOND.bolt.at.filter((s) => 'through' in s || 'forks' in s)).toHaveLength(1)
    const src = fs.readFileSync('src/arena/beyond.ts', 'utf8')
    expect(src).toMatch(/boltThrough\\.renderOrder = boltThrough\\.userData\\.order = BEYOND\\.bolt\\.behind\\[2\\]/)
    expect(src).toMatch(/boltThrough\\.visible = behind && bolt\\.visible && through !== null/)
    expect(src).toMatch(/vT = aSide\\.w \\* \\(uThrough\\.y > uThrough\\.x \\? smoothstep\\(uThrough\\.x, uThrough\\.y, position\\.z\\) : 1\\.0\\)/)
    expect(src).toMatch(/boltThrough\\.onAfterRender = \\(\\): void => \\{ boltMat\\.uniforms\\.uThrough!\\.value\\.set\\(1, 0\\)/)
  })
""")
open(p,'w').write(s)
