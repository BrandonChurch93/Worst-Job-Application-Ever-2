import sys
p=sys.argv[1]+'/src/core/renderer.ts'
s=open(p).read()
a="""      lamp.intensity = 0
      lamp.shadow.autoUpdate = false
    }
"""
assert s.count(a)==1
s=s.replace(a,a+"""    { const g = globalThis as { __cone?: string; __lampSaid?: string }; const w = g.__cone ?? ''
      this.lamps.forEach((lamp, i) => { lamp.castShadow = w === 'lampoff' ? false : i < this.shadows; if (w === 'lampfresh') lamp.shadow.needsUpdate = true })
      const sig = this.lamps.map((l, i) => i + (l.castShadow ? 'C' : '-') + (l.shadow.autoUpdate ? 'A' : '-') + (l.shadow.needsUpdate ? 'N' : '-') + (l.shadow.map ? 'M' : '-') + ' si' + l.shadow.intensity + ' I' + l.intensity.toFixed(0) + ' @' + [l.position.x, l.position.y, l.position.z].map((v) => Math.round(v)).join(',')).join(' | ')
      if (sig !== g.__lampSaid) { g.__lampSaid = sig; console.log('DBG LAMPS ' + w + ': ' + sig) } }
""")
open(p,'w').write(s)
