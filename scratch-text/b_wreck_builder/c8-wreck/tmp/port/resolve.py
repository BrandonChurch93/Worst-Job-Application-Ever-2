import re,sys
def fix(name, rules):
    s=open('out/'+name).read()
    pat=re.compile(r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n', re.S)
    n=[0]
    def rep(m):
        r=rules[n[0]]; n[0]+=1
        return r(m.group(1), m.group(2))
    s=pat.sub(rep,s); assert n[0]==len(rules), (name,n[0])
    open('out/'+name,'w').write(s)
fix('furrow.ts',[lambda a,b:a])
def imp1(a,b):
    return "import { KEEP, offButton } from '../clear'\nimport { pieceKeeps, pieceTrod, plateSink, plateTrod, playedNow, standsAt } from './feet'\n"
def imp2(a,b):
    la=a.split('\n'); return la[0]+'\n'+la[1]+'\n'
def hop(a,b):
    return a.replace("standsAt(raft.trodW![n]!, f)","standsAt(raft.trodW![n]!, playedNow(f))")
fix('index.ts',[imp1,imp2,hop])
