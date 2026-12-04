import sys
p=sys.argv[1]+'/src/pages/step2/real/dial.ts'
s=open(p).read()
a="    const glint = mesh(g.glint, glintMaterial, false)\n"
assert s.count(a)==1
s=s.replace(a,a+"    console.log('DBG GLINT ' + glintMaterial.color.toArray().map((v) => v.toFixed(4)).join(',') + ' look ' + look.key.colour.map((v) => v.toFixed(4)).join(','))\n")
open(p,'w').write(s)
