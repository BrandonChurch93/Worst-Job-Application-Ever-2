import sys
p=sys.argv[1]+'/src/arena/beyond.ts'
s=open(p).read()
a="        gl_FragColor = vec4((mix(col, uHaze, max(far * uFar.y, band)) + uVein * line) * uK, 1.0);\n"
assert s.count(a)==1
s=s.replace(a,"        gl_FragColor = vec4(warm, far, band, 1.0);\n")
open(p,'w').write(s)
