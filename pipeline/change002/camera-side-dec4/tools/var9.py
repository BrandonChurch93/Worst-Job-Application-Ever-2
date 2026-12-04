import sys,re
p='src/boss/film/shots.ts'; s=open(p).read().split('\n')
name,new=sys.argv[1],sys.argv[2]
ix=[i for i,l in enumerate(s) if l.startswith(f"  row('{name}',")]; assert len(ix)==1, ix
s[ix[0]]='  '+new+','; open(p,'w').write('\n'.join(s))
