import sys
r=sys.argv[1]
p=r+'/src/arena/beyond.ts'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (s.count(a), a)
    s=s.replace(a,b)
rep("    blind: ['SLAM', 'HIT2', 'ROUND2'], rings:","    // behind: from STAGE2 on the smoke columns stand between the lens and a bolt that lands beyond the arena: the draw order of such a bolt and of its foot, just under the columns' own, then the two orders at all other times.\n    blind: ['SLAM', 'HIT2', 'ROUND2'], rings:")
rep("landed: [200, 0.5, 6, 1, 0.3],\n","landed: [200, 0.5, 6, 1, 0.3], behind: [11.3, 11.35, 32, 33],\n")
rep("    const lands = down && called.z === bo.under\n",
"    const lands = down && called.z === bo.under\n    const behind = lands && frame !== null && frame >= CUE.STAGE2\n    bolt.renderOrder = bolt.userData.order = bo.behind[behind ? 0 : 2]\n    flare.renderOrder = flare.userData.order = bo.behind[behind ? 1 : 3]\n")
rep("  bolt.renderOrder = bolt.userData.order = 32\n","  bolt.renderOrder = bolt.userData.order = BEYOND.bolt.behind[2]\n")
rep("  flare.renderOrder = flare.userData.order = 33\n","  flare.renderOrder = flare.userData.order = BEYOND.bolt.behind[3]\n")
open(p,'w').write(s)
p=r+'/tests/c8s-sky.test.ts'
s=open(p).read()
a="""    expect(src).toMatch(/uWide!\\.value = lands \\? bo\\.landed\\[0\\] : BEYOND\\.land\\.flare \\* \\(down \\? bo\\.foot\\[0\\] : 1\\)/)
  })
"""
assert s.count(a)==1, s.count(a)
s=s.replace(a,a+"""
  it('a bolt that lands beyond the arena is drawn behind the near smoke from STAGE2 on: it and its foot just under the columns\\' draw order, and at their old orders before STAGE2 and for every other bolt', () => {
    const b = BEYOND.bolt
    expect(b.behind).toEqual([11.3, 11.35, 32, 33])
    const fire = fs.readFileSync('src/arena/lava/fire.ts', 'utf8')
    const columns = Number(/columns\\.renderOrder = ([\\d.]+)/.exec(fire)![1])
    expect(columns).toBe(11.4)
    expect(b.behind[0]).toBeLessThan(b.behind[1])
    expect(b.behind[1]).toBeLessThan(columns)
    expect(columns - b.behind[0]).toBeLessThan(0.2)
    const src = fs.readFileSync('src/arena/beyond.ts', 'utf8')
    expect(src).toMatch(/const behind = lands && frame !== null && frame >= CUE\\.STAGE2/)
    expect(src).toMatch(/bolt\\.renderOrder = bolt\\.userData\\.order = bo\\.behind\\[behind \\? 0 : 2\\]/)
    expect(src).toMatch(/flare\\.renderOrder = flare\\.userData\\.order = bo\\.behind\\[behind \\? 1 : 3\\]/)
  })
""")
open(p,'w').write(s)
