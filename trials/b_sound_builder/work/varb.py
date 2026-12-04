import soundfile as sf, numpy as np, glob, sys, json, hashlib, os
N=sys.argv[1]; SPF=800
Af=glob.glob('ONE-SOUND-FILE_'+N+'_*.flac')[0]
Bf='ONE-SOUND-FILE_VARIANT-B_music-cut-in-the-tracks-own-gap_made-from-LAST-MIX-3ac5528f_13924-frames_shout-stand-in-OLD-WORDS_variant-not-ruled_no-one-has-heard-it.flac'
mus=glob.glob('MUSIC-ONLY_track-as-laid_'+N+'*.flac')[0]; pre='pre-film-layer-'+N+'.wav'
def seg(p,a,b):
    with sf.SoundFile(p) as f: f.seek(a); return f.read(b-a, always_2d=True, dtype='float64')
A,sr=sf.read(Af,dtype='int32',always_2d=True); assert sr==48000 and A.shape==(11139200,2)
assert int((A&255).any())==0
a24=(A>>8).astype(np.int64); Q=2.0**23; R={}
# the master as a plain gain: fit where only the film layer sounds
a,b=12107*SPF,12121*SPF; P=seg(pre,a,b); X=a24[a:b]/Q
G=float((X*P).sum()/(P*P).sum()); R['gain fitted on 12107 to 12120 (film layer only), dB']=round(20*np.log10(G),4)
R['largest difference there, final mix against gain times film layer, in steps of 24 bits']=round(float(np.abs(X-G*P).max()*Q),2)
a,b=12060*SPF,12097*SPF; P2=seg(pre,a,b)+seg(mus,a,b); X2=a24[a:b]/Q
G2=float((X2*P2).sum()/(P2*P2).sum()); R['gain fitted on 12060 to 12096 (film layer plus track), dB']=round(20*np.log10(G2),4)
R['largest difference there, final mix against gain times (film layer plus track), in steps of 24 bits']=round(float(np.abs(X2-G*P2).max()*Q),2)
# the lowest place of the recording in its gap
a,b=12091*SPF,12099*SPF; m=seg(mus,a,b); e=(m**2).sum(axis=1); w=48; c=np.convolve(e,np.ones(w)/w,mode='valid'); k=int(np.argmin(c)); nlow=a+k+w//2
R['lowest 1 ms of the track in its gap: centre sample, played frame, level dBFS of the layer']=[int(nlow),round(nlow/SPF,3),round(float(10*np.log10(c[k]/2+1e-20)),1)]
R['track layer under -60 dBFS (1 ms windows) from frame to frame']=[round((a+int(np.flatnonzero(c<2e-6)[0]))/SPF,3),round((a+int(np.flatnonzero(c<2e-6)[-1])+w)/SPF,3)]
fd=480; s0=nlow-fd; s1=12110*SPF; M=seg(mus,s0,s1); env=np.zeros(s1-s0); env[:fd]=np.linspace(1,0,fd)
D=M*(1-env)[:,None]
b24=a24.copy(); b24[s0:s1]=a24[s0:s1]-np.rint(G*D*Q).astype(np.int64)
assert np.abs(b24).max()<2**23
Bo=(b24<<8).astype(np.int32); sf.write(Bf,Bo,48000,subtype='PCM_24',format='FLAC')
Bb,_=sf.read(Bf,dtype='int32',always_2d=True); assert np.array_equal(Bb,Bo)
d=(Bb.astype(np.int64)-A.astype(np.int64))>>8; nz=np.flatnonzero(np.abs(d).max(axis=1)>0)
R['samples that differ']=int(len(nz)); R['first differing sample, played frame']=[int(nz[0]),round(nz[0]/SPF,3)]; R['last differing sample, played frame']=[int(nz[-1]),round(nz[-1]/SPF,3)]
out=np.r_[np.abs(d[:12091*SPF]).max(), np.abs(d[12107*SPF:]).max()]
R['largest difference outside played 12091 to 12106, in steps of 24 bits (before, after)']=[int(out[0]),int(out[1])]
R['largest difference inside, of full scale']=round(float(np.abs(d).max()/Q),5)
P3=seg(pre,nlow,12107*SPF); R['B from the cut to 12106 against gain times film layer alone: largest difference in steps of 24 bits']=round(float(np.abs(b24[nlow:12107*SPF]/Q-G*P3).max()*Q),2)
R['fade']='10 ms, linear, ended on the centre sample; the track is 0 from that sample to the fire'
R['cut sample of variant B']=int(nlow); R['cut frame of variant B']=round(nlow/SPF,3)
R['frames of silence of the track before the first frame of S (12121), beats of 28.575']=[round(12121-nlow/SPF,2),round((12121-nlow/SPF)/28.575,2)]
for k2,p in (('A',Af),('B',Bf)):
    h=hashlib.sha256(open(p,'rb').read()).hexdigest(); R[k2]={'file':p,'bytes':os.path.getsize(p),'sha256':h,'md5':hashlib.md5(open(p,'rb').read()).hexdigest()}
i=sf.info(Bf); R['B format']=[i.format,i.subtype,i.samplerate,i.channels,i.frames]
json.dump(R,open('PROOF_VARIANT-B_against_LAST-MIX-3ac5528f.json','w'),indent=1)
for k2,v in R.items(): print(k2,':',v)
