import sys
p=sys.argv[1]+'/src/arena/beyond.ts'
s=open(p).read()
a="    const lands = down && called.z === bo.under\n"
assert s.count(a)==1
s=s.replace(a,a+"""    { const g = globalThis as { __cone?: string; __said2?: number }; const w = g.__cone ?? ''
      if (w.includes('nb')) { bolt.visible = false; flare.visible = false; boltMark.visible = boltDeep.visible = false }
      if (w.includes('nf')) flare.visible = false
      if (w.includes('np')) skyMat.uniforms.uBoltAt!.value.w = 0
      const L = frame !== null ? lensOf(frame, view) : null
      const fl = frame === null ? -1 : Math.floor(frame)
      if (L && called.live && g.__said2 !== fl) { g.__said2 = fl; const r = (q: readonly number[] | null): string => q ? '[' + q.slice(0, 2).map((v) => v.toFixed(3)).join(',') + ']' : 'null'
        console.log('DBG2 ' + fl + ' n ' + called.n + ' at ' + [called.x, called.y, called.z].map((v) => v.toFixed(0)).join(',') + ' high ' + (called.high ?? 0).toFixed(0) + ' foot ' + r(L(called.x, called.y, called.z)) + ' top ' + r(L(called.x, called.y, called.high ?? 0)) + ' down ' + down + ' lands ' + lands + ' glows ' + glows + ' cols ' + [[716, 142], [1214, 150], [1700, 376], [1700, 718], [900, 1050], [642, 942], [236, 710], [240, 371]].map((c) => r(L(c[0]!, c[1]!, 0)) + r(L(c[0]!, c[1]!, 600))).join(' ')) } }
""")
open(p,'w').write(s)
