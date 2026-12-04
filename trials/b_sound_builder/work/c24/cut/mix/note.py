import json, sys, os, hashlib, subprocess
name, lst, flac, tipword = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
J=json.load(open('one-%s.json'%name)); L=json.load(open(lst)); R=json.load(open('LAY-RECORD_%s.json'%name))
sha=lambda f: hashlib.sha256(open(f,'rb').read()).hexdigest()
c=lambda n: format(n,',')
lf={l['id']:l['first'] for l in L['lines']}
ev={}
for e in L['events']: ev.setdefault(e['name'],[]).append(e['frame'])
ex=lambda f: open(f).read().strip().splitlines()[-1]
logs=['one-%s.log'%name,'proof-%s.log'%name,'levels-%s.log'%name,'voice-%s.log'%name]
cues=[p for p in J['placed'] if p['kind']=='cue']; lines=[p for p in J['placed'] if p['kind']=='line']
on=sum(1 for p in cues if p['frame'] in ev.get(p['event'],())); lon=sum(1 for p in lines if lf.get(p['id'])==p['frame'])
now=subprocess.run(['date','-u','+%H:%MZ, %-d %B (UTC)'],capture_output=True,text=True).stdout.strip()
l7=R['line7']; S=R['shoutS']; mc=R['musicCut']; mr=R['musicReturn']; cl=R['theClose']; vo=R['voiceOnly']; mo=R['musicOnly']
lev=open('levels-%s.log'%name).read().splitlines()
pick=lambda k: [x.strip() for x in lev if k in x][0]
rows=[
('1','line.marketing.stroll.0','line.marketing.stroll.0','7.802','Ahh. Here we have another job applicant. Desperately hoping to pay their rent. Poor fool. They must have forgotten it is 2026.','Ahh. Here we have another job applicant, desperately hoping to pay their rent. Poor fool. They must have forgotten it is 2026.','yes'),
('N1',None,'none, silent','','','The position is only entry level, but requires at least five years of experience.','silent'),
('2','line.step1.firstName.0','line.step1.firstName.0','4.457','The application has sensed a candidate. ATS turrets rise.','The application has sensed a candidate. ATS systems activate.','NO, older'),
('N3',None,'none, silent','','','Attention to detail was listed under required skills.','silent'),
('N4',None,'none, silent','','','The applicant is fighting for a document that no human will ever read.','silent'),
('3','line.step1.shredded.0','line.step1.shredded.0','5.925','The applicant need not worry about the shredded resume. They will have to type it all in by hand anyway.','No need to worry about the shredded resume. It will need to be completely retyped anyway.','NO, older'),
('5','line.pinball.seal.0','line.pinball.seal.0','4.047','The company gently collects the applicant for an unpaid assessment.','The applicant must perform an assessment before continuing.','NO, older'),
('6','line.boss.verify.0','line.boss.verify.0','4.270','They declare themselves human. The form takes that as a threat.','Still foggy from the assessment, the applicant carries on. They declare themselves human. Security flags this as unusual activity.','NO, older, and without the first sentence'),
('B1','line.boss.unfold.0','none, silent','','','Two-factor authentication engages.','silent'),
('7','line.boss.unfold.1','part of line.boss.unfold.1, in the fight working mix, heard from film frame %s to %s'%(l7['layFirstFrame'],l7['layLastFrame']),'1.79','But then they remember','The applicant has nothing left. They consider closing the Chrome tab. But then they remember their... STUDENT LOANS!','only these four words, on the first list frame of line 7; the rest silent'),
('(old line)','line.boss.unfold.2','none, silent','','','','silent'),
('shout S',None,'STAND-IN from the held draft line.boss.finish.0, first frame %s, end mark %s, on the frame before finish-fire %s'%(S['layFirstFrame'],S['endMarkFrame'],S['listFinishFireFrame']),'4.015','OLD WORDS (STATED by the Builder): five years where the approved text of version 20 has ten; the scream follows','I have ten years of experience','NO, OLD WORDS: five years where the approved text of version 20 has ten'),
('8','line.decision.letter.0','line.decision.letter.0','6.049','After careful consideration, the company has decided to move forward with other candidates.','the same','yes'),
('9','line.decision.reset.0','line.decision.reset.0','1.339','On to the next application.','the same','yes')]
o=[]
o.append('# The one mixed sound file: shout stand-in with the OLD WORDS; music cut before I HAVE and back on the blast, %s\n' % os.environ.get('LAYWORDS', 'a first lay no one has heard'))
o.append('Made %s. Every frame is from wiring\'s cut list %s (%s; %s bytes, sha256 %s). No sound was generated, nothing was spent, no sound service was called. A model cannot hear: nothing here says how anything sounds.\n'%(now,os.path.basename(lst),tipword,c(os.path.getsize(lst)),sha(lst)))
o.append('## The file (MEASURED)\n')
o.append('- %s'%flac)
o.append('- %s bytes, sha256 %s'%(c(os.path.getsize(flac)),sha(flac)))
o.append('- FLAC, 24 bits, 48 kHz, 2 channels; %s frames at 60 a second; %s samples; %.3f s. Sample 0 is film frame 0.'%(c(J['frames']),c(J['samples']),J['samples']/48000))
o.append('- It decodes to the same samples as the 24-bit wav it was made from (wav %s bytes, sha256 %s; too large for a mail).'%(c(J['bytes']),J['sha256']))
o.append('- %s LUFS, true peak %s dB, one master over the whole film, by the film\'s own measure.'%(J['lufs'],J['truePeakDb']))
o.append('- %d cues, %d of %d on the list frame of their event. %d narrator lines, %d of %d on the list\'s first frame. The fight working mix laid at film frame 7008.'%(len(cues),on,len(cues),len(lines),lon,len(lines)))
o.append('- Logs: '+', '.join('%s %s'%(f,ex(f)) for f in logs)+'.\n')
o.append('## With it (MEASURED)\n')
o.append('- LAY-RECORD_%s.json: samples and frames of line 7\'s words, of S, of music-cut, music-return and the close.'%name)
o.append('- %s: %s bytes, sha256 %s, %s samples. Holds %s.'%(vo['file'],c(vo['bytes']),vo['sha256'],c(vo['samples']),vo['holds']))
o.append('- %s: %s bytes, sha256 %s, %s samples. Holds %s.'%(mo['file'],c(mo['bytes']),mo['sha256'],c(mo['samples']),mo['holds']))
o.append('- Both hold their layer before the master; the one file is those layers and the rest, raised %s dB by the one master.\n'%J['gainDb'])
o.append('## The finish (MEASURED; %s)\n' % os.environ.get('LAYWORDS', 'a first lay no one has heard'))
o.append('- Line 7: the four heard words "But then they remember" begin on sample %s = film frame %s (the first list frame of line 7 is %s) and end on frame %s.'%(c(l7['layFirstSample']),l7['layFirstFrame'],l7['listFirstFrame'],l7['layLastFrame']))
o.append('- music-cut: track %s, film frame %s, sample %s. %s. No sample of the track from there to the return (%d with any sound).'%(mc['trackBarBeat'],mc['frame'],c(mc['sample']),mc['kind'].capitalize(),mc['samplesWithAnySoundFromTheCutToTheReturn']))
o.append('- The shout S: first sample %s = film frame %s; end mark on sample %s = frame %s; last sample over -60 dBFS at frame %s. The list\'s finish-fire frame is %s. Under S the track is silent.'%(c(S['layFirstSample']),S['layFirstFrame'],c(S['endMarkSample']),S['endMarkFrame'],S['lastOver60AsFrame'],S['listFinishFireFrame']))
o.append('- music-return: track %s on film frame %s (the list\'s finish-fire), sample %s, at %s.'%(mr['trackBarBeat'],mr['frame'],c(mr['sample']),mr['level']))
o.append('- The close, the only fade: from frame %s (the end of the last full beat, track %s) to nothing on frame %s (the list\'s finish-walk %s), %s ms. Largest sample of the track from the walk on: %s.'%(cl['fromFrame'],cl['trackBarBeatWhereItStarts'],cl['toFrame'],ev['finish-walk'][0],cl['milliseconds'],cl['largestSampleOfTheTrackFromTheWalkOn']))
o.append('- Levels before the master: '+pick('S over the rest of the mix')+'; line 7: '+pick('the words over the bed')+'.\n')
o.append('## The voice, line by line\n')
o.append('On Thursday the screen carries the approved words of version 20 by the piece of the sky helper: then on lines 2, 3, 5 and 6 the voice says OLDER words, so voice and caption differ there, and the shout is a stand-in that holds the OLD words (five years where the approved text of version 20 has ten). On the list of the rehearsal of Wednesday night (caption tree 89c9f672, STATED by the Builder and the assembler) the screen carried the OLD words, the shout with five years and lines 2, 3, 5 and 6 old, so voice and screen agreed there. Every take is a held take, a stand-in for timing; no final take has come. Which words a take holds is STATED by the stand-in table (written down by the listening model and the index); a model cannot hear.\n')
o.append('| line | list id | first frame | take laid | s | words in the take | approved words of version 20 (on the screen on Thursday) | same |'); o.append('|---|---|---|---|---|---|---|---|')
for r in rows: o.append('| %s | %s | %s | %s | %s | %s | %s | %s |'%(r[0],r[1] or '(not in the list)',lf.get(r[1],'') if r[1] else '',r[2],r[3],r[4],r[5],r[6]))
o.append('\nIn the boss scene the narrator\'s voice is the working mix\'s alone; unfold.0 and unfold.2 are silent.\n')
by={}
for r in J['leftOutByRule']: by[r.split('@')[0]]=by.get(r.split('@')[0],0)+1
kept=sorted((p['frame'],p['event']) for p in cues if 8477<=p['frame']<=12361)
o.append('## Left out, and why\n')
o.append('- %d cues of the old fight from film 42.1 (frame 8477) to the frame before FIRE (12361): the fight table\'s sounds stand there, inside the working mix. Kept from the list in that span: %s.'%(len(J['leftOutByRule']),', '.join('%s %s'%(e,f) for f,e in kept)))
o.append('- boss-music and hold-music (the track is in the working mix; hold-music is out of Thursday\'s film), step, the arrow\'s movement, pinball touch sounds and seen knocks (the list carries none).\n')
o.append('## Stand-in figures (STATED by wiring)\n')
o.append('Line 1\'s 7.80 s take is a stand-in for timing only. The power-up\'s 13 beats are a stand-in figure.')
t='\n'.join(o)+'\n'; assert '\u2014' not in t and '!' not in t.replace('LOANS!','LOANS')
open('NOTE_%s.md'%name,'w').write(t); print('NOTE_%s.md'%name,len(t.encode()),'bytes'); print(t)
