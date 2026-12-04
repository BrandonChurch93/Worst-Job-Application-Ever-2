import sys
p=sys.argv[1]+'/src/arena/beyond.ts'
s=open(p).read()
a="  ring.holes.push(new THREE.Path([new THREE.Vector2(-inner, -innerY), new THREE.Vector2(-inner, innerY), new THREE.Vector2(inner, innerY), new THREE.Vector2(inner, -innerY)]))\n"
assert s.count(a)==1
s=s.replace(a,"  void inner; void innerY\n")
open(p,'w').write(s)
