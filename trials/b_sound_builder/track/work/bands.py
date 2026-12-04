import numpy as np, soundfile as sf, scipy.signal as ss, json, copy
m=json.load(open('../map/map.json'))
x,sr=sf.read('../map/decoded.wav'); x=x.mean(1) if x.ndim>1 else x
bar1=m['grid']['bar1_s']; bar=m['meter']['bar_s']; nb=len(m['bars'])
hop=110; n=2048
f,t,Z=ss.stft(x,sr,nperseg=n,noverlap=n-hop,boundary=None,padded=False)
A=np.abs(Z); M=np.log1p(100*A)
def flux(lo,hi):
    b=(f>=lo)&(f<hi); d=np.diff(M[b],axis=1); d[d<0]=0
    e=np.concatenate([[0],d.sum(0)]); return e/np.percentile(e,99.5)
E3={'L':flux(30,110),'M':flux(160,2500),'H':flux(6000,16000)}
dt=hop/sr
def cellval(e,tc):
    i0=int(round((tc-0.030-t[0])/dt)); i1=int(round((tc+0.030-t[0])/dt)); i0=max(i0,0)
    if i1<=i0: return 0.0,0.0
    k=i0+int(np.argmax(e[i0:i1])); v=float(e[k])
    # must be a local peak over +-60 ms
    j0=max(0,k-int(0.06/dt)); j1=min(len(e),k+int(0.06/dt))
    if v<e[j0:j1].max()-1e-12: v=0.0
    return v,(t[k]-tc)*1000
TH={'K':0.50,'k':0.30,'S':0.55,'h':0.50}
rows=[]; offs=[]
for b in range(nb):
    t0=bar1+b*bar; cells=''; vals=[]
    for c in range(16):
        tc=t0+c*bar/16
        (l,ol),(mm,om),(h,oh)=cellval(E3['L'],tc),cellval(E3['M'],tc),cellval(E3['H'],tc)
        vals.append([round(l,2),round(mm,2),round(h,2)])
        if l>=TH['K'] and mm>=TH['S']: ch='X'; offs.append(ol)
        elif l>=TH['K']: ch='K'; offs.append(ol)
        elif mm>=TH['S']: ch='S'; offs.append(om)
        elif l>=TH['k']: ch='k'
        elif h>=TH['h']: ch='h'
        else: ch='.'
        cells+=ch
    rows.append(dict(bar=b+1,t=round(t0,6),cells=cells,vals=vals))
offs=np.array(offs)
print('MEASURED %d strong onsets on the sixteenth grid; offset from the grid: median %+.1f ms, RMS about the median %.1f ms'%(len(offs),np.median(offs),np.sqrt(np.mean((offs-np.median(offs))**2))))
on=sum(1 for r in rows for i,c in enumerate(r['cells']) if c in 'KXS' and i%2==0); off=sum(1 for r in rows for i,c in enumerate(r['cells']) if c in 'KXS' and i%2==1)
print('MEASURED strong onsets on eighth positions %d, on the sixteenths between %d'%(on,off))
for r in rows: print('%2d %8.3f  %s %s %s %s'%(r['bar'],r['t'],r['cells'][:4],r['cells'][4:8],r['cells'][8:12],r['cells'][12:]))
# fold mid band by beat per section
secs=[('1-8',1,8),('9-16',9,16),('17-24',17,24),('25-32',25,32),('33-39',33,39),('40-41',40,41),('42-45',42,45),('46-53',46,53),('54-61',54,61),('62-69',62,69),('70-71',70,71),('72-78',72,78),('79-81',79,81),('82-91',82,91)]
print('mean onset strength by beat (1 2 3 4), low band | mid band | share of strong onsets that sit between the eighths')
for name,a,b in secs:
    rr=rows[a-1:b]
    L=[np.mean([r['vals'][k*4][0] for r in rr]) for k in range(4)]
    Mi=[np.mean([r['vals'][k*4][1] for r in rr]) for k in range(4)]
    s_on=sum(1 for r in rr for i,c in enumerate(r['cells']) if c in 'KXS'); s_off=sum(1 for r in rr for i,c in enumerate(r['cells']) if c in 'KXS' and i%2==1)
    kk=sum(1 for r in rr for i,c in enumerate(r['cells']) if c in 'KX')
    print('%-6s low %s | mid %s | strong %3d, between eighths %3d, low onsets per bar %.1f'%(name,' '.join('%.2f'%v for v in L),' '.join('%.2f'%v for v in Mi),s_on,s_off,kk/len(rr)))
# line hits
ref=None
w=int(sr*0.01); nn=len(x)//w; r10=10*np.log10((x[:nn*w].reshape(nn,w)**2).mean(1)+1e-12)
sosl=ss.butter(4,110,btype='low',fs=sr,output='sos'); xl=ss.sosfilt(sosl,x)
def db(sig,a,b): s=sig[int(a*sr):int(b*sr)]; return 10*np.log10((s**2).mean()+1e-12)
refA=db(x,bar1+71*bar,bar1+78*bar)
print('bar line | first beat level | jump over the last beat before | low band first beat | onset L M H at the line')
lines=[]
for b in [9,17,25,33,40,42,46,48,50,52,54,56,58,60,62,64,66,68,70,72,74,76,79,80,82,84,86,88,90]:
    t0=bar1+(b-1)*bar; q=bar/4
    a=db(x,t0,t0+q)-refA; j=db(x,t0,t0+q)-db(x,t0-q,t0); lo=db(xl,t0,t0+q)-db(xl,bar1+71*bar,bar1+78*bar)
    v=rows[b-1]['vals'][0]
    lines.append((b,round(a,1),round(j,1),round(lo,1),v))
    print('%2d.1 %8.3f s | %5.1f dB | %+5.1f dB | %5.1f dB | %s'%(b,t0,a,j,lo,v))
json.dump(dict(rows=rows,lines=lines,th=TH),open('bands.json','w'))
# write map.bands.json in the skill's schema with 16 cells per bar
mb=copy.deepcopy(m)
mb['meter']['cells_per_bar']=16
for i,bb in enumerate(mb['bars']): bb['cells']=rows[i]['cells']
mb['detect']={'by':'b_sound_builder band reading (work/bands.py), not analyze.py','cells_per_bar':16,'K':'onset in 30 to 110 Hz at 0.50 or more of that band\'s 99.5th percentile','k':'the same, 0.30 to 0.50','S':'onset in 160 to 2500 Hz at 0.55 or more, no K','X':'K and S together','h':'onset in 6 to 16 kHz at 0.50 or more, nothing else','window':'local peak within 30 ms of the sixteenth'}
mb['sections']=[{'name':'intro stops','bars':[1,8]},{'name':'riff 1','bars':[9,16]},{'name':'riff 2','bars':[17,24]},{'name':'half time 1','bars':[25,32]},{'name':'four on the beat 1','bars':[33,39]},{'name':'break','bars':[40,41]},{'name':'intro figure again','bars':[42,45]},{'name':'riff 2 again','bars':[46,53]},{'name':'breakdown','bars':[54,61]},{'name':'half time 2','bars':[62,69]},{'name':'held chord','bars':[70,71]},{'name':'four on the beat 2','bars':[72,78]},{'name':'hold and silence','bars':[79,81]},{'name':'last section','bars':[82,91]},{'name':'tail','from_s':173.61,'to_s':174.552}]
mb['events']=[{'type':'gap','at':'24.3','from_s':45.24,'to_s':45.97},{'type':'gap','at':'53.3','from_s':100.44,'to_s':101.21},{'type':'break','at':'40.1'},{'type':'break','at':'70.1'},{'type':'return','at':'72.1'},{'type':'gap','at':'81.3','from_s':153.62,'to_s':154.56,'digital_silence':True},{'type':'return','at':'82.1','strongest':True,'level_jump_db':19.9},{'type':'last_hit','at':'91.3','t':172.657}]
json.dump(mb,open('../map/map.bands.json','w'),indent=1)
print('wrote map.bands.json')
