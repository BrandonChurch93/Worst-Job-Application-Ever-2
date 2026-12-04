exec(open('/tmp/k1/tr.py').read())
import sys,re
at=[int(sys.argv[1]),int(sys.argv[2])]; az,el,lift,tall,fov=[float(x) for x in sys.argv[3:8]]
p=P+'s8-bars-046-055/lens.ts'; s=open(p).read()
pat=re.compile(r"(id: 'FI-(?:09|10)'[^\n]*?from: '(?:54\.2|55\.4\+)'[^\n]*? a: \{ on: 'arena', )at: \[[^\]]*\], az: [-0-9.]+, el: [-0-9.]+, lift: [-0-9.]+, tall: [-0-9.]+, fov: [-0-9.]+")
new=f"at: [{at[0]}, {at[1]}], az: {az:g}, el: {el:g}, lift: {lift:g}, tall: {tall:g}, fov: {fov:g}"
s2,n=pat.subn(lambda m:m.group(1)+new,s); assert n==2,n; open(p,'w').write(s2)
dump("12640,12662,12691,12719,12748,12776,12805,12819")
