import sys
p=sys.argv[1]+'/src/cursor/act/trail.ts'
s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, a
    s=s.replace(a,b)
W="((globalThis as { __cone?: string }).__cone ?? '')"
rep("uniforms: { uNow: { value: 0 },","uniforms: { uG: { value: 1 }, uNow: { value: 0 },")
rep("uniform float uNow; uniform float uK;","uniform float uG; uniform float uNow; uniform float uK;")
rep("float grit = 0.55 + 0.45 * sin(vM.y * (0.5 + lane) + lane * 40.0);","float grit = mix(1.0, 0.55 + 0.45 * sin(vM.y * (0.5 + lane) + lane * 40.0), uG);")
rep("      root.visible = k > 0.004\n","      root.visible = k > 0.004 && !"+W+".includes('tr0')\n      stuff.uniforms.uG!.value = "+W+".includes('g1') ? 0 : 1\n")
open(p,'w').write(s)
