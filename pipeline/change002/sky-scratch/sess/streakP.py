import sys
p=sys.argv[1]+'/src/arena/beyond.ts'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (s.count(a), a)
    s=s.replace(a,b)
rep("for (const r of b.rings) for (let i = 0; i < b.round; i++) {\n      const a = (i / b.round) * Math.PI * 2, at = { x: PAGE.w / 2 + Math.cos(a) * r, y: PAGE.h / 2 - Math.sin(a) * r, z: b.under, half: 0 }",
    "for (const r of (n === 10 && wayPart('U').length > 1 ? [wayPart('U')[1]!] : b.rings)) for (let i = 0; i < b.round; i++) {\n      const a = (i / b.round) * Math.PI * 2, at = { x: PAGE.w / 2 + Math.cos(a) * r, y: PAGE.h / 2 - Math.sin(a) * r, z: n === 10 && wayPart('U').length > 0 ? wayPart('U')[0]! : b.under, half: 0 }")
rep("const lands = down && called.z === bo.under","const lands = down && called.z < 0")
rep("uColour: { value: v3(BEYOND.bolt.colour) }, uSoft: { value: 0 } },","uColour: { value: v3(BEYOND.bolt.colour) }, uSoft: { value: 0 }, uFlat: { value: 1 } },")
rep("uniform float uK; uniform vec3 uColour; uniform float uSoft;\n","uniform float uK; uniform vec3 uColour; uniform float uSoft; uniform float uFlat;\n")
rep("uSoft > 0.0 ? ${BEYOND.bolt.landed[3].toFixed(2)} : 1.0","uSoft > 0.0 ? uFlat : 1.0")
rep("    if (lands) flare.position.set(fx, fy, called.z * (1 - bo.landed[4]))\n",
"    const sB = called.n === 10 ? wayPart('B') : [], sS = called.n === 10 ? wayPart('BS') : []\n    if (lands) flare.position.set(fx, fy, called.z * (1 - (sS[3] ?? bo.landed[4])))\n")
rep("flareMat.uniforms.uSoft!.value = lands ? bo.landed[2] : 0","flareMat.uniforms.uSoft!.value = lands ? (sS[2] ?? bo.landed[2]) : 0\n    flareMat.uniforms.uFlat!.value = sS[1] ?? bo.landed[3]")
rep("flareMat.uniforms.uWide!.value = lands ? bo.landed[0] :","flareMat.uniforms.uWide!.value = lands ? (sS[0] ?? bo.landed[0]) :")
rep("lands ? bo.landed[1] * glows :","lands ? bo.landed[1] * (sB.length > 0 ? (sB[age] ?? 0) : glows) :")
t=sys.argv[2] if len(sys.argv)>2 else None
open(p,'w').write(s)
