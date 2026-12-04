import sys
p=sys.argv[1]+'/src/core/renderer.ts'
s=open(p).read()
a="    const lamps = chooseEmitters(this.emitters, this.pool, this.shadows)\n"
assert s.count(a)==1
s=s.replace(a,a+"    { const g = globalThis as { __lampSig?: string }; const sig = this.emitters.map((e) => [e.x, e.y, e.z].map((v) => Math.round(v)).join(',') + ' c' + e.colour.map((v) => v.toFixed(2)).join(',') + ' p' + e.power.toFixed(3) + ' r' + Math.round(e.reach) + (e.shadow ? ' sh' : '')).join(' | '); if (sig !== g.__lampSig) { g.__lampSig = sig; console.log('DBG EMIT ' + this.emitters.length + ': ' + sig) } }\n")
open(p,'w').write(s)
