import sys
p=sys.argv[1]+'/src/arena/beyond.ts'; s=open(p).read()
a="lit.geometry, footDab.geometry, smokeGlow.geometry, edge.geometry]) g.dispose()"; assert s.count(a)==1
s=s.replace(a,"splash.geometry, lit.geometry, footDab.geometry, smokeGlow.geometry, edge.geometry]) g.dispose()"); open(p,'w').write(s)
