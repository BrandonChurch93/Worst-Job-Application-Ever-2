import sys
p=sys.argv[1]+'/src/arena/beyond.ts'
s=open(p).read()
SC = sys.argv[2] if len(sys.argv)>2 else 'scratch'
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (s.count(a), a)
    s=s.replace(a,b)
rep("uFlared: { value: 0 },","uFlared: { value: 0 }, uSoftE: { value: new THREE.Vector2(-1, 0) },")
rep("uniform vec4 uLit; uniform float uFlared;","uniform vec4 uLit; uniform float uFlared; uniform vec2 uSoftE;")
rep("          col += patchLit * mix(min(1.0, max(0.0, ${BEYOND.deck.most.toFixed(2)} - max(col.r, max(col.g, col.b))) / max(patchLit.b, 0.001)), 1.0, uFlared);",
    "          col += patchLit * mix(min(1.0, max(0.0, ${BEYOND.deck.most.toFixed(2)} - max(col.r, max(col.g, col.b))) / max(patchLit.b, 0.001)) * smoothstep(uSoftE.x, uSoftE.y, pr), 1.0, uFlared);")
rep("    const lands = down && called.z === bo.under\n",
"""    const lands = down && called.z === bo.under
    { const g = globalThis as { __cone?: string; __said6?: number }; const w = (g.__cone ?? '').split('S:')[1]; const v = w ? w.split(':').map(Number) : [-1, 0]
      skyMat.uniforms.uSoftE!.value.set(v[0]!, v[1]!)
      const fl = frame === null ? -1 : Math.floor(frame)
      if (g.__said6 === undefined) console.log('DBG7 ' + strikes().map((q, i) => i + ':' + q.frame + (q.near ? 'N' : 'F')).join(' '))
      if (g.__said6 !== fl) { g.__said6 = fl; console.log('DBG6 ' + fl + ' n ' + called.n + ' live ' + called.live + ' down ' + down + ' lands ' + lands + ' glows ' + glows + ' patch ' + skyMat.uniforms.uBoltAt!.value.w.toFixed(3) + ' flashK ' + flash.k.toFixed(3)) } }
""")
open(p,'w').write(s)
