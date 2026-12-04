import soundfile as sf, numpy as np, json, hashlib, os, sys
n, lst, flacname = sys.argv[1], sys.argv[2], sys.argv[3]
B='/home/user/workspace/wjae/out/work/bs/'
W=B+'c23/'+json.load(open(B+'c23/working-mix.json'))['file']
w,_=sf.read(W); wm=w.mean(axis=1)
J=json.load(open(n+'.json')); L=json.load(open(lst))
a,sr=sf.read(n+'.wav'); info=sf.info(n+'.wav')
ev={}
for e in L['events']: ev.setdefault(e['name'],set()).add(e['frame'])
cues=[p for p in J['placed'] if p['kind']=='cue']
on=sum(1 for p in cues if p['frame'] in ev.get(p['event'],()))
lines=[p for p in J['placed'] if p['kind']=='line']
lf={l['id']:l['first'] for l in L['lines']}
lon=sum(1 for p in lines if lf.get(p['id'])==p['frame'])
print(n,'| list',os.path.basename(lst),'sha256',hashlib.sha256(open(lst,'rb').read()).hexdigest(),'the same in the json',J['cutSha256']==hashlib.sha256(open(lst,'rb').read()).hexdigest())
print(' frames',J['frames'],'list frames',L['frameCount'],'samples',a.shape[0],'= frames x 800',a.shape[0]==L['frameCount']*800,sr,info.subtype,'channels',a.shape[1],'seconds',round(a.shape[0]/sr,3))
print(' cues laid',len(cues),'on the list frame of their event',on,'| lines laid',len(lines),'on the list first frame',lon)
print(' lufs',J['lufs'],'true peak',J['truePeakDb'],'gain',J['gainDb'],'bytes',os.path.getsize(n+'.wav'),'sha256 as in the json',hashlib.sha256(open(n+'.wav','rb').read()).hexdigest()==J['sha256'],J['sha256'])
m=a.mean(axis=1)
for t0,name in ((8600,'fight'),(7200,'before HIT2')):
    seg=m[(t0-200)*800:(t0+800)*800]; ref=wm[(t0-7008)*800:(t0-7008+600)*800]
    F=np.fft.rfft(seg,n=2**21); G=np.fft.rfft(ref,n=2**21); x=np.fft.irfft(F*np.conj(G)); k=int(np.argmax(x))
    print(' working mix found in the file at sample',(t0-200)*800+k,'expected',t0*800,'(',name,') ratio of file to layer there',round(float(np.dot(seg[k:k+len(ref)],ref)/np.dot(ref,ref)),3),'gain as a ratio',round(10**(J['gainDb']/20),3))
for l in J['layers']: print(' layer',os.path.basename(l['file']),'sha256',l['sha256'],'frame',l['frame'],'sample',l['sample'],'samples',l['samples'],'laid',l['laid'])
by={}
for r in J['leftOutByRule']: by[r.split('@')[0]]=by.get(r.split('@')[0],0)+1
print(' left out by rule',len(J['leftOutByRule']),by)
print(' left out by standing rulings',J['leftOut'],'| lines skipped',J['linesSkipped'],'| touch events',J['touchEvents'],'| missing',J['missingCues'],J['missingLines'])
print(' cues in 3200..3420',[(p['event'],p['cue'],p['frame']) for p in cues if 3200<=p['frame']<=3420])
print(' cues in 8477..12361',[(p['event'],p['frame']) for p in cues if 8477<=p['frame']<=12361])
print(' lines',[(p['id'],p['frame']) for p in lines])
i=sf.read(n+'.wav',dtype='int32')[0]
sf.write(flacname,i,sr,subtype='PCM_24',format='FLAC')
print(' flac',flacname,sf.info(flacname).subtype,'bytes',os.path.getsize(flacname),'under 50 MiB',os.path.getsize(flacname)<50*2**20,'decodes to the same samples as the wav',bool(np.array_equal(i,sf.read(flacname,dtype='int32')[0])),'sha256',hashlib.sha256(open(flacname,'rb').read()).hexdigest())
