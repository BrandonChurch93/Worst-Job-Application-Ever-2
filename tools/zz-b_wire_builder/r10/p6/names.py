import re,sys
src=open('/tmp/jn/src/scenes/fight/clock/table.ts').read()
B=[(int(a),float(t),p=='true') for a,t,p in re.findall(r'\{ bar: (\d+), t: ([0-9.]+), plays: (true|false)',src)]
bs=0.476249
def name(film):
    t=7.875008+(film-7004)/60; bar=1
    for b,bt,p in B:
        if p and bt<=t+1e-9: bar=b
    beat=(t-B[bar-1][1])/bs; q=round(beat*4); b=bar
    if q>=16:
        q-=16; b+=1
        while b<=55 and not B[b-1][2]: b+=1
    return '%d.%d%s'%(b,1+q//4,['','e','+','a'][q%4])
if __name__=='__main__':
    for f in sys.argv[1:]: print(f,name(int(f)))
