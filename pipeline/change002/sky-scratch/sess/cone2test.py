import sys
p=sys.argv[1]+'/tests/c8s-sky.test.ts'; s=open(p).read()
anchor="    expect(src).toMatch(/uFace!\\.value\\.set\\(BEYOND\\.cone\\.face\\[0\\], BEYOND\\.cone\\.face\\[1\\]\\)/)\n  })\n"
assert s.count(anchor)==1
new=anchor+r"""
  it('the shaft of light after the blast lifts neither the rim of the Submit button nor the arrow: round the two it is drawn only on what lies under 3 px above the floor, by the depth of the picture, and not at all on the 16 px of floor the button stands in', () => {
    expect(BEYOND.cone.clear).toEqual([3, 24, 150])
    expect(BEYOND.cone.foot).toEqual([16, 3])
    const src = fs.readFileSync('src/arena/beyond.ts', 'utf8')
    const stuff = src.slice(src.indexOf('function shaftStuff'), src.indexOf('export function stormOf'))
    expect(stuff).toMatch(/depthWrite: false, depthTest: true,/)
    expect(stuff).toMatch(/float down = \(uClear\.x - uEye\.z\) \//)
    expect(stuff).toMatch(/float away = min\(edge - uClear\.y, length\(floorAt\.xy - uArrow\) - uClear\.z\);/)
    expect(stuff).toMatch(/gl_FragDepth = down > 0\.0 && away < 0\.0 && clip\.w > 0\.0 \? clamp\(clip\.z \/ clip\.w \* 0\.5 \+ 0\.5, 0\.0, 1\.0\) : 0\.0;/)
    expect(stuff).toMatch(/float foot = down > 0\.0 \? 1\.0 - smoothstep\(uFoot\.x, uFoot\.x \+ uFoot\.y, edge\) : 0\.0;/)
    expect(stuff).toMatch(/\* \(1\.0 - foot\);/)
    expect(src).toMatch(/const stands = view\.last \?\? view\.arrow/)
    expect(src).toMatch(/uToClip!\.value\.multiplyMatrices\(camera\.projectionMatrix, camera\.matrixWorldInverse\)\.multiply\(cone\.matrixWorld\)/)
  })
"""
open(p,'w').write(s.replace(anchor,new))
