import json, sys, subprocess, numpy as np, soundfile as sf, hashlib
name, lst = sys.argv[1], sys.argv[2]
SR=48000; SPF=800; T='/home/user/workspace/wjae/out/work/bs/c14/takes-cb4/'
L=json.load(open(lst)); J=json.load(open('one-%s.json'%name)); R=json.load(open('LAY-RECORD_%s.json'%name))
tk={t['id']:t for t in J['takes']}
pre,_=sf.read('pre-film-layer-%s.wav'%name,dtype='float64'); prem=pre.mean(axis=1)
vo,_=sf.read(R['voiceOnly']['file'],dtype='float64'); vom=vo.mean(axis=1)
def env(y):
    w=480; c=np.concatenate([[0.0],np.cumsum(y**2)]); e=np.zeros(len(y)); h=w//2
    i=np.arange(len(y)); a=np.clip(i-h,0,len(y)); b=np.clip(i+h,0,len(y)); return np.sqrt((c[b]-c[a])/np.maximum(b-a,1))
def measure(y, s0, thdb):
    e=env(y); th=e.max()*10**(thdb/20); on=e>th; idx=np.nonzero(on)[0]; first=idx[0]; last=idx[-1]
    br=[]; sh=[]; d=np.diff(idx)
    for k in np.nonzero(d>=int(0.15*SR))[0]: br.append((int(idx[k]),int(idx[k+1])))
    for k in np.nonzero((d>=int(0.05*SR))&(d<int(0.15*SR)))[0]: sh.append((int(idx[k]),int(idx[k+1])))
    f=lambda s: float(round((s0+s)/SPF,1)); g=lambda L: [dict(voiceStopsFrame=f(a),voiceResumesFrame=f(b),seconds=round((b-a)/SR,2)) for a,b in L]
    return dict(firstHeardFrame=f(first),lastHeardFrame=f(last),breaks=g(br),shorterDips=g(sh))
rows=[]; IDX={l['id']:l for l in json.load(open('/tmp/wjae-snd/public/audio/index.json'))['lines']}; N=len(prem); narr=np.zeros(N)
def phrases(idd,s0,m,sd):
    I=IDX[idd]; ws=[w.strip() for w in I['words'].split('/')]; res=[m['firstHeardFrame']]+[b['voiceResumesFrame'] for b in m['breaks']+sd]; out=[]
    for w,t in zip(ws,I['starts']):
        f=round((s0+t*SR)/SPF,1); near=[r for r in res if abs(r-f)<=6]
        out.append(dict(words=w,startFrame=f,startSample=int(round(s0+t*SR)),known='STATED by public/audio/index.json starts (%.3f s into the take)'%t,measuredOnTheFile=('MEASURED: the sound starts or resumes on frame %s, %.1f frames from the stated start'%(near[0],near[0]-f)) if near else 'no gap of 0.05 s or more is measured within 6 frames of it: the words run on, so this start is STATED only'))
    return out
def add(line,idd,listFirst,y,s0,words,approved,same,check,ph=None):
    narr[s0:s0+len(y)]+=y; m=measure(y,s0,-40); m30=measure(y,s0,-30)
    sd=m.pop('shorterDips'); rows.append(dict(line=line,id=idd,listFirstFrame=listFirst,laidFirstSample=s0,**m,phrasesByTheBreaks=len(m['breaks'])+1,shorterDips0_05to0_15s=sd,at30dBUnderThePeak=dict(firstHeardFrame=m30['firstHeardFrame'],lastHeardFrame=m30['lastHeardFrame'],breaks=[(b['voiceStopsFrame'],b['voiceResumesFrame']) for b in m30['breaks']]),wordsInTheTakeSTATED=words,approvedWordsVersion20=approved,sameWords=same,checkOfThePlace=check,phrases=ph(m,sd) if callable(ph) else ph))
A={'line.marketing.stroll.0':('1','Ahh. Here we have another job applicant, desperately hoping to pay their rent. Poor fool. They must have forgotten it is 2026.','yes'),
'line.step1.firstName.0':('2','The application has sensed a candidate. ATS systems activate.','NO: the take says OLDER words'),
'line.step1.shredded.0':('3','No need to worry about the shredded resume. It will need to be completely retyped anyway.','NO: the take says OLDER words'),
'line.pinball.seal.0':('5','The applicant must perform an assessment before continuing.','NO: the take says OLDER words'),
'line.boss.verify.0':('6','Still foggy from the assessment, the applicant carries on. They declare themselves human. Security flags this as unusual activity.','NO: the take says OLDER words and lacks the first sentence'),
'line.decision.letter.0':('8','After careful consideration, the company has decided to move forward with other candidates.','yes'),
'line.decision.reset.0':('9','On to the next application.','yes')}
for p in [p for p in J['placed'] if p['kind']=='line']:
    raw=subprocess.run(['ffmpeg','-loglevel','error','-i',T+p['id']+'.mp3','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True); assert raw.returncode==0
    y=np.frombuffer(raw.stdout,dtype=np.float32).astype(np.float64)[:int(round(tk[p['id']]['seconds']*SR))]; s0=p['sample']
    seg=prem[s0:s0+len(y)]; ratio=float(np.dot(seg,y)/np.dot(y,y))
    pp=np.concatenate([np.zeros(4800),prem]); x=np.fft.irfft(np.fft.rfft(pp[s0:s0+len(y)+9600],n=2**20)*np.conj(np.fft.rfft(y,n=2**20))); k=int(np.argmax(x)); lag=(k if k<2**19 else k-2**20)-4800
    lf=[l['first'] for l in L['lines'] if l['id']==p['id']][0]; assert lf==p['frame']
    a=A[p['id']]; add(a[0],p['id'],lf,y,s0,tk[p['id']]['words'],a[1],a[2],'the take is found in the film layer %d samples from its laid sample, at %.3f of its own level'%(lag,ratio),ph=(lambda m,sd,i=p['id'],q=s0: phrases(i,q,m,sd)))
l7=R['line7']; s0=l7['layFirstSample']; y=vom[s0:l7['layLastSample']+1]
add('7','line.boss.unfold.1',l7['listFirstFrame'],y,s0,'But then / they remember (four words cut from the long held take; nothing else of line 7 is spoken)','The applicant has nothing left. They consider closing the Chrome tab. But then they remember their... STUDENT LOANS!','ONLY FOUR of the approved words are spoken; the rest of the line, STUDENT LOANS and the scream are silent','read from the voice-only file as laid',
 ph=lambda m,sd: [dict(words='But then',startFrame=m['firstHeardFrame'],startSample=int(round(m['firstHeardFrame']*SPF)),known='MEASURED on the file: the first sound over 40 dB under the loudest 10 ms (the laid piece itself starts on sample %d, with a 20 ms margin before the sound)'%l7['layFirstSample'],measuredOnTheFile='which word is which inside this piece: UNKNOWN; a shorter dip is measured at '+('; '.join('%s > %s'%(b['voiceStopsFrame'],b['voiceResumesFrame']) for b in sd if b['voiceStopsFrame']<m['breaks'][0]['voiceStopsFrame']) or 'none')+', which may or may not lie between But and then'),
  dict(words='they remember',startFrame=m['breaks'][0]['voiceResumesFrame'],startSample=int(round(m['breaks'][0]['voiceResumesFrame']*SPF)),known='MEASURED on the file: the sound resumes after the one break of %.2f s (the two pieces were laid 0.2 s apart)'%m['breaks'][0]['seconds'],measuredOnTheFile='the start of remember inside this piece: UNKNOWN, no gap is measured')])
S=R['shoutS']; s0=S['layFirstSample']; y=vom[s0:S['endMarkSample']]
add('the shout S','line.boss.finish.0 (held draft, a stand-in)',None,y,s0,tk['line.boss.finish.0']['words']+' (then the scream; marks STATED in the take: first word 0.1 s, the last scream from 1.85 s, end 4.015 s)','I have ten years of experience','NO: OLD WORDS, five years where the approved text has ten','read from the voice-only file as laid; its end mark is on the frame before the list finish-fire %d'%S['listFinishFireFrame'],
 ph=lambda m,sd: phrases('line.boss.finish.0',S['layFirstSample'],m,sd)+[dict(words='(the scream, its peak)',startFrame=round((S['layFirstSample']+IDX['line.boss.finish.0']['peak']*SR)/SPF,1),startSample=int(round(S['layFirstSample']+IDX['line.boss.finish.0']['peak']*SR)),known='STATED by public/audio/index.json peak (1.85 s into the take)',measuredOnTheFile='no gap is measured anywhere in the shout; where the scream starts is UNKNOWN to the measure')])
rows.sort(key=lambda r:r['laidFirstSample'])
import os
nn='NARRATOR-ONLY_all-voice-as-laid_OLD-WORDS-on-lines-2-3-5-6-and-the-shout_%s_%d-frames.flac'%(name,N//SPF); sf.write(nn,np.stack([narr,narr],axis=1),SR,subtype='PCM_24',format='FLAC'); z,_=sf.read(nn)
nfile=dict(file=nn,bytes=os.path.getsize(nn),sha256=hashlib.sha256(open(nn,'rb').read()).hexdigest(),samples=len(z),frames=len(z)/SPF,sampleRate=SR,bits=24,channels=2,holds='all the voice as laid, before the master: lines 1, 2, 3, 5, 6, the four words of line 7, the stand-in shout S, lines 8 and 9; silence elsewhere; the same in both channels',largestDifferenceToTheVoiceOnlyFileInLine7AndS=float(np.abs(z[R['line7']['layFirstSample']:R['line7']['layLastSample']+1]-vo[R['line7']['layFirstSample']:R['line7']['layLastSample']+1]).max()))
print(nfile)
out=dict(what='word times of the voice as the film lay places it, measured from the sound itself; frames are played frames of the film at 60 a second counted from 0, 800 samples a frame; no model, no paid call',
 method='each take decoded as the film mixer decodes it and placed on its laid sample; level by 10 ms; heard = over 40 dB under that line\'s loudest 10 ms; a break = 0.15 s or more under it; voiceResumesFrame is where the next phrase starts. Shorter dips of 0.05 to 0.15 s are listed apart as an extra, not asked for: they may be a stop inside a word as well as a gap between words. The same at 30 dB under is given beside it as a cross-check. A model cannot hear: which words fall in which stretch is not measured',
 narratorOnly=nfile,lay=name,list=lst.split('/')[-1],listSha256=hashlib.sha256(open(lst,'rb').read()).hexdigest(),
 linesWithNoVoiceAtAll='N1, N3, N4 and B1 (approved texts with no take laid); the old list lines line.boss.unfold.0 and line.boss.unfold.2 are not laid',lines=rows)
json.dump(out,open('WORD-TIMES_%s.json'%name,'w'),indent=1)
o=['# Word times of the voice as laid (%s)\n'%name,out['what']+'. Method: '+out['method']+'.\n','No voice at all: '+out['linesWithNoVoiceAtAll']+'.\n','| line | list first | first heard | last heard | breaks of 0.15 s or more: stops > resumes (s) | phrases | extra: shorter dips 0.05 to 0.15 s | words in the take (STATED by the index) | same words as version 20 |','|---|---|---|---|---|---|---|---|---|']
for r in rows: o.append('| %s | %s | %s | %s | %s | %d | %s | %s | %s |'%(r['line'],r['listFirstFrame'] if r['listFirstFrame'] is not None else '(not in the list)',r['firstHeardFrame'],r['lastHeardFrame'],'; '.join('%s > %s (%.2f)'%(b['voiceStopsFrame'],b['voiceResumesFrame'],b['seconds']) for b in r['breaks']) or 'none',r['phrasesByTheBreaks'],'; '.join('%s > %s (%.2f)'%(b['voiceStopsFrame'],b['voiceResumesFrame'],b['seconds']) for b in r['shorterDips0_05to0_15s']) or 'none',r['wordsInTheTakeSTATED'],r['sameWords']))
o+=['','## Where each phrase of the index starts, beside the measure','','The index gives a start in seconds for each phrase of a take (STATED, not checked by ear). Beside it: whether the sound is MEASURED to start or resume within 6 frames of that start (any gap of 0.05 s or more). Line 7 was cut from a longer take, so its two pieces are MEASURED only; inside them the words are UNKNOWN.','','| line | phrase | start frame | start sample | how it is known | the measure beside it |','|---|---|---|---|---|---|']
for r in rows:
    for p in r['phrases']: o.append('| %s | %s | %s | %d | %s | %s |'%(r['line'],p['words'],p['startFrame'],p['startSample'],p['known'],p['measuredOnTheFile']))
o+=['','Line 7: the laid piece runs from sample %d (frame %.3f) to frame %.3f; the first and last heard frames above lie inside it by the cut margins.'%(l7['layFirstSample'],l7['layFirstSample']/SPF,(l7['layLastSample']+1)/SPF)]
t='\n'.join(o)+'\n'; assert '\u2014' not in t and '!' not in t; open('WORD-TIMES_%s.md'%name,'w').write(t)
for r in rows: print(r['line'],r['firstHeardFrame'],r['lastHeardFrame'],len(r['breaks']),'| at -30:',r['at30dBUnderThePeak'],'|',r['checkOfThePlace']); print('   ',[(b['voiceStopsFrame'],b['voiceResumesFrame'],b['seconds']) for b in r['breaks']],'| shorter',[(b['voiceStopsFrame'],b['voiceResumesFrame'],b['seconds']) for b in r['shorterDips0_05to0_15s']]); print('   ',r['wordsInTheTakeSTATED'])
