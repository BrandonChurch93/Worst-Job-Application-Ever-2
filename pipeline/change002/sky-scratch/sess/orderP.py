import sys
p=sys.argv[1]+'/src/arena/beyond.ts'
s=open(p).read()
SC = sys.argv[2] if len(sys.argv)>2 else 'scratch'
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (s.count(a), a)
    s=s.replace(a,b)
rep("landed: [200, 0.5, 6, 1, 0.3],\n","landed: [200, 0.5, 6, 1, 0.3], behind: [11.3, 11.35, 32, 33],\n")
gate = " && ((globalThis as { __cone?: string }).__cone ?? '').includes('B')" if SC=='scratch' else ''
rep("    const lands = down && called.z === bo.under\n",
"    const lands = down && called.z === bo.under\n    const behind = lands && frame !== null && frame >= CUE.STAGE2"+gate+"\n    bolt.renderOrder = bolt.userData.order = bo.behind[behind ? 0 : 2]\n    flare.renderOrder = flare.userData.order = bo.behind[behind ? 1 : 3]\n")
open(p,'w').write(s)
