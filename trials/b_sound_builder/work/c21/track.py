import json, sys, hashlib, subprocess, os
import numpy as np, soundfile as sf
sys.path.insert(0,'../c18'); os.chdir('../c18'); exec(open('zj.py').read().split("R={}")[0]); os.chdir('../c21')
V=json.load(open('values.json')); FPS=60; SPF=SR//FPS
g=10**(V['trackGainDb']/20); ef=int(V['edgeFadeMs']*SR/1000)
def fr1(tt): return V['hit2Frame']+(tt-t(*V['hit2OnTrack']))*FPS
pieces=[]
# piece 1: introduction and round one
tF=t(*V['formedOnTrack']); t0=tF-V['introBeats']*BEAT; t1=t(*V['hit2OnTrack'])+V['stopBeatsAfterHit2']*BEAT
a,b=int(round(t0*SR)),int(round(t1*SR)); p1=y[a:b].copy(); n=len(p1); env=np.ones(n)
lo=10**(-V['introLowerDb']/20); rise=int(V['introRiseBeats']*BEAT*SR); iF=int(round((tF-t0)*SR)); up=int(V['introUpMs']*SR/1000)
env[:rise]=np.linspace(0,lo,rise); env[rise:iF-up]=lo; env[iF-up:iF]=np.linspace(lo,1,up)
iH=int(round((t(*V['hit2OnTrack'])-t0)*SR)); k=n-iH; env[iH:]*=np.linspace(1,0,k)**2
p1*=env[:,None]*g
f0_1=fr1(t0)
pieces.append(dict(name='introduction and round one',firstFrame=round(f0_1,2),lastFrame=round(fr1(t1),2),track='19.2 to 24.3 and %d beats'%V['stopBeatsAfterHit2'],marks={'fade in starts (track 19.2)':round(f0_1,2),'held %d dB under from'%V['introLowerDb']:round(fr1(t0+V['introRiseBeats']*BEAT),2),'FORMED, full level (track 20.4)':round(fr1(tF),2),'21.1':round(fr1(t(21)),2),'22.1a':round(fr1(t(22,1.75)),2),'23.4':round(fr1(t(23,4)),2),'24.2e':round(fr1(t(24,2.25)),2),'HIT2 (track 24.3), the stop begins':V['hit2Frame'],'silence from':round(fr1(t1),2)}))
# piece 2: the break to FIRE
J=V['join']; z,mk=join([(s(40),s(J['fromEndOfTrackBar']+1)),(s(J['toTrackBar']),s(82))],J['crossfadeSamples'],J['endsBeforeLineSamples'])
z=z.copy(); z[:ef]*=np.linspace(0,1,ef)[:,None]; z[-ef:]*=np.linspace(1,0,ef)[:,None]
B=BEAT*FPS; f40=V['frame42_1']-V['breakBeats']*B
fj=V['frame42_1']+(J['fromEndOfTrackBar']+1-42)*4*B
f79=fj+(79-J['toTrackBar'])*4*B; fArms=f79+10*B; f82rec=f79+12*B; fFire=f82rec+V['silentBeatsAddedBefore82_1']*B
b77=mk[0]+(s(77)-s(J['toTrackBar'])); b79=mk[0]+(s(79)-s(J['toTrackBar'])); e2=np.ones(len(z))
if V['breathLowerDb']:
    l2=10**(-V['breathLowerDb']/20); bt=int(BEAT*SR); r=int(0.010*SR)
    e2[b77-bt:b77]=np.linspace(1,l2,bt); e2[b77:b79]=l2; e2[b79-r:b79]=np.linspace(l2,1,r)
z*=e2[:,None]*g
pieces.append(dict(name='the break and the fight to FIRE',firstFrame=round(f40,2),lastFrame=round(fFire,2),track='40.1 to the end of 68.4, join, 76.1 to 82.1, then %d beats of silence'%V['silentBeatsAddedBefore82_1'],marks={'the break enters (track 40.1)':round(f40,2),'film 42.1':V['frame42_1'],'JOIN (film 69.1, track 76.1)':round(fj,2),'the Breath (film 70.1, track 77.1)':round(fj+4*B,2),'79.1':round(f79,2),'80.1':round(f79+4*B,2),'81.2':round(f79+9*B,2),'ARMS (81.3)':round(fArms,2),'the recording ends here, silence added':round(f82rec,2),'FIRE (82.1), the layer ends':round(fFire,2)}))
FIN=V.get('finish'); p3=None; fEnd=fFire
if FIN:
    cb,cbt=FIN['cutOnTrack']; fCut=f79+((cb-79)*4+(cbt-1))*B
    iz=int(round((fCut-f40)*SPF)); fd=int(FIN['cutFadeMs']*SR/1000); z[iz-fd:iz]*=np.linspace(1,0,fd)[:,None]; z[iz:]=0
    fRet=FIN['returnFrame']; rb=FIN['returnTrackBar']; p3=y[s(rb):].copy()*g
    last=int(np.nonzero(np.abs(y).max(axis=1)>10**(-60/20))[0][-1]); ia=s(rb+2)-s(rb); CL=FIN.get('closeTailOnFrame')
    if CL is not None:
        ib=int(round((CL-fRet)*SPF)); tailPeak=float(np.abs(p3[ia:ib]).max()); p3[ia:ib]*=np.linspace(1,0,ib-ia)[:,None]; p3=p3[:ib]
    fEnd=fRet+len(p3)/SPF
    pieces[-1]['marks']['music-cut (track %d.%d): the track is silent from here to the fire'%(cb,cbt)]=round(fCut,2)
    pieces.append(dict(name='the return on the fire',firstFrame=fRet,lastFrame=round(fEnd,2),track='%d.1 to the end of the recording'%rb,marks={'music-return (track %d.1) on the fire'%rb:fRet,'%d.1'%(rb+1):round(fRet+4*B,2),'the last full bar ends (track %d.1)'%(rb+2):round(fRet+(s(rb+2)-s(rb))/SPF,2),**({'the close: one fade from the end of the last full beat to nothing on the first frame of the walk; the layer ends':CL} if CL is not None else {'last sample over -60 dBFS as recorded':round(fRet+(last-s(rb))/SPF,2),'the recording ends, the layer ends':round(fEnd,2)})}))
F0=int(np.floor(f0_1)); N=int(round((fEnd-F0)*SPF)); out=np.zeros((N,2))
def at(f): return int(round((f-F0)*SPF))
i=at(f0_1); out[i:i+len(p1)]+=p1
i2=at(f40); m=min(len(z),N-i2); out[i2:i2+m]+=z[:m]
if FIN: i3=at(fRet); m3=min(len(p3),N-i3); out[i3:i3+m3]+=p3[:m3]
name=('WORKING-TRACK_Z2c_from-film-frame-%d_music-cut-and-return'%F0) if FIN else ('WORKING-TRACK_Z2c_from-film-frame-%d_to-FIRE'%F0)
sf.write(name+'.wav',out,SR,subtype='PCM_24')
mono=out.mean(axis=1)
def lv(f,ms=100): i=at(f); return round(db(mono[i:i+int(ms*SR/1000)]),1)
chk={}
def same(f,ts,label):
    i=at(f); best=None
    for lag in range(-3,4):
        d=float(np.abs(out[i+lag:i+lag+SR]-y[ts:ts+SR]*g).max())
        if best is None or d<best[1]: best=(lag,d)
    chk[label+': lag in samples, largest difference over 1 s']=list(best)
same(V['frame42_1'],s(42),'at film 42.1 the layer equals the track at 42.1')
same(fj+B,s(76,2),'one beat after the join the layer equals the track at 76.2')
same(f79,s(79),'at 79.1 the layer equals the track at 79.1')
i=at(V['hit2Frame']-60); chk['one second before HIT2 the layer equals the track before 24.3']=float(np.abs(out[i:i+SR-480]-y[s(24,3)-SR:s(24,3)-480]*g).max())
chk['level 100 ms after: FORMED / 21.1 / 23.4 / HIT2']=[lv(fr1(tF)),lv(fr1(t(21))),lv(fr1(t(23,4))),lv(V['hit2Frame'])]
chk['level of the 6 beats before FORMED (held under), dBFS']=round(db(mono[at(f0_1):at(fr1(tF))]),1)
chk['silence between the pieces: frames, seconds, largest sample']=[round(f40-fr1(t1),2),round((f40-fr1(t1))/FPS,3),float(np.abs(out[at(fr1(t1))+1:at(f40)-1]).max())]
chk['ARMS to FIRE: frames, level of the recording 81.3 to 82.1 as laid (dBFS), largest sample of the added silence']=[round(fFire-fArms,2),round(db(mono[at(fArms):at(f82rec)]),1),float(np.abs(out[at(f82rec)+1:at(min(fFire,fRet) if FIN else fFire)-1]).max())]
chk['level by film bar 68 / 69 / 70 / 71 / 79 (dBFS)']=[round(db(mono[at(fj+k*4*B):at(fj+(k+1)*4*B)]),1) for k in (-1,0,1,2,3)]
if FIN:
    chk['music-cut: frame, largest sample from the cut to the return']=[round(fCut,2),float(np.abs(out[at(fCut):at(fRet)]).max())]
    chk['music-return: frame, sample of the layer, the layer equals the track from %d.1 less the lay gain: largest difference to the end of the last full beat'%rb]=[fRet,at(fRet),float(np.abs(out[at(fRet):at(fRet)+ia]-y[s(rb):s(rb)+ia]*g).max())]
    chk['music-return: first sample value left / right, largest step between samples in the first 5 ms']=[float(out[at(fRet),0]),float(out[at(fRet),1]),float(np.abs(np.diff(out[at(fRet)-1:at(fRet)+240],axis=0)).max())]
    chk['level of the return by bar as laid (dBFS): %d / %d / the tail'%(rb,rb+1)]=[round(db(mono[at(fRet):at(fRet+4*B)]),1),round(db(mono[at(fRet+4*B):at(fRet+8*B)]),1),round(db(mono[at(fRet+8*B):]),1)]
    if CL is not None: chk['the close: from frame, to frame, milliseconds, largest sample of the tail under it before the fade (dBFS), largest sample after it']=[round(fRet+ia/SPF,2),CL,round((ib-ia)/SR*1000,1),round(20*np.log10(max(tailPeak,1e-9)),1),float(np.abs(out[at(CL):]).max()) if at(CL)<N else 0.0]
    chk['level of the fight as laid, film 42.1 to the join (dBFS)']=round(db(mono[at(V['frame42_1']):at(fj)]),1)
chk['peak of the layer']=round(float(np.abs(out).max()),3)
e=subprocess.run(['ffmpeg','-nostats','-i',name+'.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
import re; chk['integrated loudness of the layer, LUFS']=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',e)[-1])
p=subprocess.run(['ffmpeg','-loglevel','error','-y','-i',name+'.wav','-codec:a','libmp3lame','-b:a','160k',name+'.mp3'])
R=dict(file=name+'.wav',firstFilmFrame=F0,frames=round(N/SPF,2),seconds=round(N/SR,3),samples=N,sampleRate=SR,bytes=os.path.getsize(name+'.wav'),sha256=hashlib.sha256(open(name+'.wav','rb').read()).hexdigest(),mp3=dict(file=name+'.mp3',ffmpeg=p.returncode,bytes=os.path.getsize(name+'.mp3'),sha256=hashlib.sha256(open(name+'.mp3','rb').read()).hexdigest()),values=V,pieces=pieces,checks=chk)
json.dump(R,open('working-track.json','w'),indent=1)
print(json.dumps({k:v for k,v in R.items() if k!='values'},indent=1))
