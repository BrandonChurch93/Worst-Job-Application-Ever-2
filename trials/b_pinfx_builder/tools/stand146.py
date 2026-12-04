R='/home/user/workspace/pin741/'
def sub(path, old, new, n=1):
    s=open(R+path).read(); assert s.count(old)==n, (path, old[:70], s.count(old))
    open(R+path,'w').write(s.replace(old,new))
C='src/table/pinfx.ts'; L='src/table/real/lights/pinfx.ts'
sub(C, "crownSmoke: [0.028, 1.8, 0.8, 0.2], steelSmoke: 0,", "crownSmoke: [0.028, 1.8, 0.85, 0.11], steelSmoke: 0, burnt: 0,")
sub(C, "The smoke of the steel balls is thinned", "The scorch at a hit is laid at `burnt` of itself there, for the hits lie side by side and their burns run into one dark band beside the ball. The smoke of the steel balls is thinned")
sub(L, "(fbm(vec2(h * 1.7 - uTime * 1.3 + id * 7.0, id * 3.0)) - 0.5) * 0.55 * smoothstep(0.0, 0.7, h);", "(fbm(vec2(h * 2.6 - uTime * 1.3 + id * 7.0, id * 3.0)) - 0.5) * 0.9 * smoothstep(0.0, 0.6, h);")
sub(L, "    rgb = hot * crack * cool * soot * (0.6 + 0.4 * sin(uTime * 9.0 + seed * 40.0 + grain * 12.0)) * 1.4 * mix(1.0, ${CALM.lace.toFixed(2)}, uStand);\n",
       "    rgb = hot * crack * cool * soot * (0.6 + 0.4 * sin(uTime * 9.0 + seed * 40.0 + grain * 12.0)) * 1.4 * mix(1.0, ${CALM.lace.toFixed(2)}, uStand);\n    a *= mix(1.0, ${CALM.burnt.toFixed(2)}, uStand);\n")
