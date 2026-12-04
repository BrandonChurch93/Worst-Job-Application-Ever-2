import json, re, shutil, subprocess
R='/tmp/r10tree/'; P='/tmp/piece/'
for f in ('content/narration.json','content/narration-drafts.json','src/audio/cues.ts','src/audio/standin.ts','src/copy.ts'):
    shutil.copy(R+f, P+f)
head=lambda f: subprocess.run(['git','-C',P,'show','HEAD:'+f],capture_output=True,text=True,check=True).stdout
# narration.json
p=P+'content/narration.json'; N=json.load(open(p)); H=json.loads(head('content/narration.json'))
assert N['direction']==H['direction'] and N['rules']==H['rules'] and N['about']==H['about'] and N['film']['step2.crank']==H['film']['step2.crank']
F=N['film']
F['boss.unfold'][0]['standIn']={'seconds':2.2,'starts':[0.0]}
F['step1.email'][1]['standIn']={'seconds':4.1,'starts':[0.7]}
N['status']=H['status']+' The thirteen approved texts were entered on December 1, 2026, as rows 97 to 109 of the IN FORCE list have them: the text for the voice in \"say\", the words on screen in \"text\", every \"standIn\" for timing only. See \"replaced\". Lines 4a and 4b (step2.crank) are unchanged.'
out={}
for k,v in N.items():
    out[k]=v
    if k=='rules':
        out['replaced']={
          'on':'December 1, 2026','by':'his words',
          'hisWords':['The narrator really is a big part of this piece.','It has to feel animated and fun'],
          'theApprovedTexts':'The direction for the thirteen approved texts is the square-bracket tags inside each \"say\" and his two sentences in \"hisWords\".',
          'history':'\"direction\" and \"rules\" are kept letter for letter as history.',
          'replaced':['rules, the fifth: It never laughs and never raises its voice.','direction.notWanted'],
          'noLongerAppliesToTheApprovedTexts':['rules, the first: the pause mark'],
          'untouched':['step2.crank.0 (line 4a)','step2.crank.1 (line 4b)']}
assert out['rules'][4]=='It never laughs and never raises its voice.'
open(p,'w').write(json.dumps(out,indent=2,ensure_ascii=False)+'\n')
# drafts: the opening draft row was never in a commit; it goes
p=P+'content/narration-drafts.json'; D=json.load(open(p)); D.pop('openingDrafts',None)
open(p,'w').write(json.dumps(D,indent=2,ensure_ascii=False)+'\n')
def rep(s,a,b):
    assert s.count(a)==1,(a[:60],s.count(a)); return s.replace(a,b)
p=P+'src/audio/cues.ts'; s=open(p).read()
s=rep(s,"  ...(OPENING_WAY === 'scroll' ? { 'marketing.apply.0': { event: 'button-press', until: [], keeps: true } } : { 'marketing.ticker.0': { event: null, until: ['button-press'] } }),\n",
        "  'marketing.apply.0': OPENING_WAY === 'scroll' ? { event: 'button-press', until: [], keeps: true } : { event: null, beat: 'marketing.ticker', until: [], keeps: true },\n")
s=rep(s,"keeps?: boolean; loud?: boolean;","keeps?: boolean; beat?: string; loud?: boolean;")
s=rep(s,"// keeps: the line is not taken back when its page is left; it is set off by the turn away from that page.\n","// keeps: the line is not taken back when its page is left; it is set off by the turn away from that page.\n// beat: a line with no event is set off at the start of this beat in place of its own.\n")
open(p,'w').write(s)
p=P+'src/audio/standin.ts'; s=open(p).read()
s=rep(s,"import { config, OPENING_WAY } from '../config'","import { config } from '../config'")
s=rep(s,"{ default?: { film?: Film; openingDrafts?: Film }; film?: Film; openingDrafts?: Film }>","{ default?: { film?: Film }; film?: Film }>")
s=rep(s,"// Its \"openingDrafts\" are read only when src/film-order.json names a draft opening (change note 013).\n","")
s=rep(s,"return { ...((m.default?.film ?? m.film ?? {}) as Film), ...(OPENING_WAY === 'scroll' ? {} : ((m.default?.openingDrafts ?? m.openingDrafts ?? {}) as Film)) }","return (m.default?.film ?? m.film ?? {}) as Film")
open(p,'w').write(s)
p=P+'src/audio/index.ts'; s=open(p).read()
s=rep(s,"if (row.event !== null || row.after !== undefined || lines.get(key)?.beat !== id) continue","if (row.event !== null || row.after !== undefined || (row.beat ?? lines.get(key)?.beat) !== id) continue")
open(p,'w').write(s)
p=P+'src/film/retime.ts'; s=open(p).read()
s=rep(s,"const beat = c.film.beats.find((b) => b.id === keyBeat(key))","const beat = c.film.beats.find((b) => b.id === (row.beat ?? keyBeat(key)))")
open(p,'w').write(s)
print('applied')
# second part: old film entries kept, drafts status
p=P+'content/narration.json'; N=json.load(open(p)); H=json.loads(head('content/narration.json'))
r=N['replaced']; r['theTwoReplaced']=r.pop('replaced')
old={}
for b,ls in H['film'].items():
    for i,l in enumerate(ls):
        n=N['film'].get(b,[])
        if not (i<len(n) and n[i]==l): old[f'{b}.{i}']=l
r['film']=old
r['history']='\"direction\" and \"rules\" are kept letter for letter as history. Under \"film\" here: every entry of \"film\" as it stood before, letter for letter, by its old key. Nothing under \"replaced\" is read by the site.'
open(p,'w').write(json.dumps(N,indent=2,ensure_ascii=False)+'\n')
p=P+'content/narration-drafts.json'; D=json.load(open(p)); HD=json.loads(head('content/narration-drafts.json'))
tail=D['status'][D['status'].index(' Since ruling 10'):]
D['status']=HD['status']+tail
open(p,'w').write(json.dumps(D,indent=2,ensure_ascii=False)+'\n')
print('part 2', list(old.keys()))
# third part: the shout keeps the film's marks (three parts on the page's marks; starts of the held take's marks firstWord, ten, lastScream)
p=P+'content/narration.json'; N=json.load(open(p))
e=N['film']['boss.finish'][0]
e2={}
for k,v in e.items():
    e2[k]=v
    if k=='text': e2['parts']=['I have','ten years','of experience']
N['film']['boss.finish'][0]=e2; e=e2
e['standIn']={'seconds':4.015,'starts':[0.1,0.66,1.85]}
open(p,'w').write(json.dumps(N,indent=2,ensure_ascii=False)+'\n')
print('part 3')
p=P+'src/audio/standin.ts'; s=open(p).read()
a="type Film = Record<string, { at: number; text: string; loud?: boolean;"
assert s.count(a)==1; s=s.replace(a,"type Film = Record<string, { at: number; text: string; parts?: string[]; loud?: boolean;")
a="    const phrases = kept ? (take.starts ? phrasesAt(line.text, pauseMark, take.starts, take.seconds) : phrasesOver(line.text, pauseMark, take.seconds)) : line.standIn ? phrasesAt(line.text, pauseMark, line.standIn.starts, line.standIn.seconds) : phrasesOf(line.text, pauseMark, wordsPerSecond)"
assert s.count(a)==1
s=s.replace(a,"    const marked = line.parts ? line.parts.join(` ${pauseMark} `) : line.text\n"+a.replace('line.text, pauseMark','marked, pauseMark')); open(p,'w').write(s)
print('part 4')
