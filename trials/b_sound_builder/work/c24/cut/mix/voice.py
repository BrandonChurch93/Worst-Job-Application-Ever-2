import soundfile as sf, numpy as np, json, hashlib, os, sys
frames, f1, fire, l7, shout, name = int(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), sys.argv[5], sys.argv[6]
B='/home/user/workspace/wjae/out/work/bs/'
WM=json.load(open(B+'c23/working-mix.json')); WT=json.load(open(B+'c21/working-track.json')); F0=WM['firstFilmFrame']
vo,sr=sf.read(B+'c23/STEM_voice-only.wav'); tk,_=sf.read(B+'c23/STEM_track-only.wav'); s,_=sf.read(shout); assert s.ndim==1
N=frames*800; a=F0*800; b=f1*800
y=np.zeros((N,2)); y[a:a+len(vo)]+=vo; y[b:b+len(s)]+=s[:,None]
m=np.zeros((N,2)); n=min(len(tk),N-a); m[a:a+n]+=tk[:n]
vn='VOICE-ONLY_line7-words-and-shout-S-OLD-WORDS_%s_%d-frames.flac'%(name,frames); mn='MUSIC-ONLY_track-as-laid_%s_%d-frames.flac'%(name,frames)
sf.write(vn,y,sr,subtype='PCM_24',format='FLAC'); sf.write(mn,m,sr,subtype='PCM_24',format='FLAC')
z,_=sf.read(vn); q,_=sf.read(mn)
def info(f,x): return dict(file=f,bytes=os.path.getsize(f),sha256=hashlib.sha256(open(f,'rb').read()).hexdigest(),samples=len(x),frames=len(x)/800,sampleRate=sr,bits=24,channels=2)
th=10**(-60/20); half=12000*800
nzv=np.nonzero(np.abs(z[:half]).sum(axis=1)>0)[0]; nzs=np.nonzero(np.abs(z[half:]).sum(axis=1)>0)[0]+half
e7=np.nonzero(np.abs(z[:half]).max(axis=1)>th)[0]; es=np.nonzero(np.abs(z[half:]).max(axis=1)>th)[0]+half
marks={}
for p in WT['pieces']: marks.update(p['marks'])
cut=[v for k,v in marks.items() if k.startswith('music-cut')]; ret=[v for k,v in marks.items() if k.startswith('music-return')]
rec=dict(what='lay record of the one mixed sound file; frames are film frames at 60 a second, 800 samples a frame, sample 0 is frame 0; both files hold the layers before the master',
 voiceOnly=dict(info(vn,z),holds='the four heard words of line 7 and the stand-in shout S (OLD words, five years where the approved text of version 20 has ten), as laid; silence elsewhere; the seven other narrator lines are not in it'),
 musicOnly=dict(info(mn,q),holds='the track as laid (with its holds under the narrator), silence elsewhere'),
 line7=dict(listFirstFrame=l7,layFirstSample=int(nzv[0]),layFirstFrame=round(nzv[0]/800,3),layLastSample=int(nzv[-1]),layLastFrame=round(nzv[-1]/800,3),firstSampleOver60dBUnderFullScale=int(e7[0]),thatAsFrame=round(e7[0]/800,3)),
 shoutS=dict(heldFile='line.boss.finish.0.mp3',seconds=round(len(s)/sr,4),listFinishFireFrame=fire,layFirstSample=b,layFirstFrame=f1,endMarkSample=b+len(s),endMarkFrame=round((b+len(s))/800,3),lastSampleWithSound=int(nzs[-1]),thatAsFrame=round(nzs[-1]/800,3),firstSampleOver60dBUnderFullScale=int(es[0]),lastSampleOver60dBUnderFullScale=int(es[-1]),lastOver60AsFrame=round(es[-1]/800,3),marksInTheTakeSecondsSTATED=dict(firstWord=0.1,ten=0.66,lastScream=1.85,end=4.015)))
if cut and ret:
    c=int(round(cut[0]*800)); r=int(round(ret[0]*800)); qa=np.abs(q).max(axis=1)
    before=np.nonzero(qa[:c+800]>th)[0]; gap=np.nonzero(qa[c:r]>0)[0]; after=np.nonzero(qa[r:]>th)[0]+r; anyafter=np.nonzero(qa[r:]>0)[0]+r
    rec['musicCut']=dict(frame=cut[0],sample=c,lastSampleOver60dBUnderFullScaleBeforeIt=int(before[-1]),thatAsFrame=round(before[-1]/800,3),samplesWithAnySoundFromTheCutToTheReturn=int(len(gap)))
    rec['musicReturn']=dict(frame=ret[0],sample=r,firstSampleWithAnySound=int(anyafter[0]),firstSampleOver60dBUnderFullScale=int(after[0]),thatAsFrame=round(after[0]/800,3),lastSampleOver60dBUnderFullScale=int(after[-1]),lastOver60AsFrame=round(after[-1]/800,3),lastSampleWithAnySound=int(anyafter[-1]),lastAnyAsFrame=round(anyafter[-1]/800,3))
    FIN=WT['values']['finish']; SPB=1.904995/4*60
    rec['musicCut'].update(trackBarBeat='%d.%d'%tuple(FIN['cutOnTrack']),fadeMs=FIN['cutFadeMs'],kind='a cut with a fade of %d ms ended on the beat line, not a fade-out'%FIN['cutFadeMs'],framesBeforeTheFirstFrameOfS=round(f1-cut[0],2),beatsBeforeTheFirstFrameOfS=round((f1-cut[0])/SPB,2))
    rec['musicReturn'].update(trackBarBeat='%d.1'%FIN['returnTrackBar'],onTheListEvent='finish-fire',level='the full laid level, lay gain %s dB, no ramp, no loop, no stretch'%WT['values']['trackGainDb'])
    cl=[(k,v) for k,v in WT['checks'].items() if k.startswith('the close')]
    if cl:
        v=cl[0][1]; rec['theClose']=dict(what='the only fade: one linear fade of the track from the end of its last full beat to nothing on the first frame of the walk (the list event finish-walk); nothing of the track lies under the walk or the press',fromFrame=v[0],toFrame=v[1],fromSample=int(round(v[0]*800)),toSample=int(round(v[1]*800)),milliseconds=v[2],trackBarBeatWhereItStarts='%d.1'%(FIN['returnTrackBar']+2),largestSampleOfTheTrackFromTheWalkOn=float(np.abs(q[int(round(v[1]*800)):]).max()))
    rec['trackMarks']={k:v for k,v in marks.items() if v>11500}
json.dump(rec,open('LAY-RECORD_%s.json'%name,'w'),indent=1); print(json.dumps(rec,indent=1))
