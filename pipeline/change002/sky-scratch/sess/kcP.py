import sys
p=sys.argv[1]+'/src/cursor/model/effects.ts'
s=open(p).read()
a="    this.sweat(look, surface)\n    this.cloud(look, surface)\n"
assert s.count(a)==1
s=s.replace(a,a+"""    { const g = globalThis as { __cone?: string; __kcSaid?: string }; const u = (this.puffs.material as THREE.ShaderMaterial).uniforms.uKeyColour!.value as THREE.Vector3
      if (g.__cone === 'live') u.set(picture.key.colour[0], picture.key.colour[1], picture.key.colour[2])
      if (g.__cone === 'day') u.set(KEY_DAY[0]!, KEY_DAY[1]!, KEY_DAY[2]!)
      const sig = String(g.__cone) + ' uKeyColour ' + [u.x, u.y, u.z].map((v) => v.toFixed(4)).join(',') + ' look.key.colour now ' + picture.key.colour.map((v) => v.toFixed(4)).join(',') + ' day ' + KEY_DAY.map((v) => v.toFixed(4)).join(',')
      if (sig !== g.__kcSaid) { g.__kcSaid = sig; console.log('DBG KC ' + sig) } }
""")
a="const DROPS = 26\n"
assert s.count(a)==1
s=s.replace(a,"const KEY_DAY = [...picture.key.colour]\n"+a)
open(p,'w').write(s)
