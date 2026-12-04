exec(open('/tmp/k1/tr.py').read())
import sys
folder,rid,frm,frames=sys.argv[1:5]
kw={}
for a in sys.argv[5:]:
    k,v=a.split('=')
    kw[k]=[int(x) for x in v.split(',')] if k=='at' else float(v) if '.' in v else int(v)
glass(folder,rid,frm,'a',**kw)
dump(frames,(folder,))
