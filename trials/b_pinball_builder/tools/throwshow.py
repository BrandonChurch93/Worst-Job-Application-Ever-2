import sys; sys.path.insert(0,'/tmp')
from throwsearch2 import *
def show(law,lo=6910,hi=6926):
    r=judge(law); re,sw,em,who=classify(r['A'])
    print('reappear',re,'swallowed',sw,'emerge',em,'west',r['nW'],'east',r['nE'],'common',len(r['S']),'diag',r['diag'],'grow %.2f'%r['grow'],'least %.0f'%r['least'],'near',r['near'])
    for w in who: print('   ',w)
    for k,d in sorted(r['A'].items()):
        row=[(F,p) for F,p in sorted(d.items()) if lo<=F<=hi and -20<=p['x']<=980 and -20<=p['y']<=560 and p['px']>0]
        if not row: continue
        print(k[0][-3:],k[1],'S' if k in r['S'] else ' ','life %.1f'%row[0][1]['lf'],' '.join('%d:%.0f,%.0f/%.0f%s'%(F%100,p['x'],p['y'],p['px'],'' if p['keep']>=0.999 else 'h') for F,p in row))
    return r
if __name__=='__main__':
    al=pickle.load(open(sys.argv[1],'rb')); show(al[int(sys.argv[2])][2]); print(al[int(sys.argv[2])][2])
