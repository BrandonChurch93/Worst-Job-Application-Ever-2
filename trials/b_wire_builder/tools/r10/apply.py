import json, re, sys
T='/tmp/r10tree/'
say=json.load(open('/tmp/r10/say.json'))
SI={r['key']:r for r in json.load(open('/home/user/.perplexity/attachments/6c165867f5a242a0afb4196117545d1c/STAND-INS.json'))['rows']}
def screen(n):
    s=re.sub(r'\[[^\]]*\]\s*','',say[str(n)]).strip()
    s=re.sub(r'\s+',' ',s)
    if n==99: s=s.replace('A-T-S','ATS')
    if n==106: s=s[:s.index('STUUUUUDENT')]+'STUDENT LOANS!'
    elif n==107: s='I have ten years of experience'
    elif s.endswith('!'): s=s[:-1]+'.'
    return s
ROW={'marketing.stroll.0':97,'marketing.apply.0':98,'step1.email.0':99,'step1.email.1':100,'step1.tug.0':101,'step1.shredded.0':102,'pinball.seal.0':103,'boss.verify.0':104,'boss.unfold.0':105,'boss.unfold.1':106,'boss.finish.0':107,'decision.letter.0':108,'decision.reset.0':109}
for k,n in ROW.items():
    assert screen(n)==SI[k]['text'], (k, screen(n), SI[k]['text'])
p=T+'content/narration.json'; N=json.load(open(p)); F=N['film']
D=json.load(open(T+'content/narration-drafts.json'))
old={k:[dict(e) for e in v] for k,v in F.items()}
variant=sys.argv[1] if len(sys.argv)>1 else 'ruled'
AT={'marketing.stroll.0':0,'marketing.apply.0':0.60784,'step1.email.0':0,'step1.email.1':0.78481,'step1.tug.0':0.00267,'step1.shredded.0':0.22581,'pinball.seal.0':0.09211,
    'boss.verify.0':0.76,'boss.unfold.0':0.05473,'boss.unfold.1':0.19985,'boss.finish.0':0.08728,'decision.letter.0':0.85833,'decision.reset.0':0.02735}
if variant=='fit': AT.update({'boss.verify.0':0,'boss.unfold.0':0.08458})
LIVE={'marketing.stroll.0':old['marketing.stroll'][0]['live'],
 'marketing.apply.0':'the visitor presses Apply for a Job; the line is kept over the turn',
 'step1.email.0':'the turrets rise at the Email field',
 'step1.email.1':'the INVALID EMAIL slab lands',
 'step1.tug.0':'the tug of war with the shredder begins',
 'step1.shredded.0':old['step1.shredded'][0]['live'],
 'pinball.seal.0':old['pinball.seal'][0]['live'],
 'boss.verify.0':old['boss.verify'][0]['live'],
 'boss.unfold.0':'the page breaks open, before the boss forms',
 'boss.unfold.1':'after round one, the applicant beaten on the floor; the boss music starts on the words STUDENT LOANS',
 'boss.finish.0':"the applicant's shout at the boss at the finishing blast, large and in capitals",
 'decision.letter.0':old['decision.letter'][0]['live'],
 'decision.reset.0':old['decision.reset'][0]['live']}
for b in ('marketing.stroll','marketing.apply','step1.firstName','step1.email','step1.tug','step1.shredded','pinball.seal','boss.verify','boss.unfold','boss.finish','decision.letter','decision.reset'): F[b]=[]
for k,n in ROW.items():
    b,i=k.rsplit('.',1)
    e={'at':AT[k],'text':screen(n),'say':say[str(n)],'live':LIVE[k]}
    if k=='boss.finish.0': e['loud']=True
    e['standIn']=SI[k]['standIn']
    assert len(F[b])==int(i); F[b].append(e)
add=' For the thirteen texts entered by note 012 update 10 (the text for the voice in \\"say\\", the words on screen in \\"text\\", every stand-in for timing only), rows 92 to 110 of the IN FORCE list stand over rule 1, rule 5 and direction.notWanted. Lines 4a and 4b (step2.crank) are unchanged.'.replace('\\"','"')
if 'rows 92 to 110' not in N['status']: N['status']+=add
open(p,'w').write(json.dumps(N,indent=2,ensure_ascii=False)+'\n')
# drafts
shout=D['film'].pop('boss.finish',None)
if shout:
    s=shout[0]; c=s.pop('candidates')
    R=D.setdefault('replaced',{})
    R['boss.unfold.2']={**old['boss.unfold'][2],'replacedBy':'Left out by note 012 update 10: line 7 is one entry, boss.unfold.1 of content/narration.json, and its words end on STUDENT LOANS.'}
    for a in ('A','B','C'):
        R['boss.finish.0.'+a]={**c[a],'replacedBy':'The approved shout, boss.finish.0 of content/narration.json: I have ten years of experience (note 012 update 5).'}
    R['boss.finish.0.draft']={**s,'replacedBy':'The approved shout, boss.finish.0 of content/narration.json: I have ten years of experience (note 012 update 5).'}
    D['status']+=' Since ruling 10 of December 1, 2026 the shout is approved and stands in content/narration.json; its draft, its candidates A, B and C and the old boss.unfold.2 are kept under "replaced", each with the line that replaced it. Nothing under "replaced" is read by the site.'
open(T+'content/narration-drafts.json','w').write(json.dumps(D,indent=2,ensure_ascii=False)+'\n')
# cues.ts
p=T+'src/audio/cues.ts'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a)); s=s.replace(a,b)
rep("  ...(OPENING_WAY === 'scroll' ? {} : { 'marketing.ticker.0': { event: null, until: ['button-press'] } }),\n  'step1.firstName.0': { event: 'candidate-sensed', until: ['field-done'] },\n",
    "  ...(OPENING_WAY === 'scroll' ? { 'marketing.apply.0': { event: 'button-press', until: [], keeps: true } } : { 'marketing.ticker.0': { event: null, until: ['button-press'] } }),\n  'step1.email.0': { event: 'candidate-sensed', until: ['field-done'] },\n  'step1.email.1': { event: 'slab-drop', until: [] },\n  'step1.tug.0': { event: 'arms-out', until: [] },\n")
B1EV='button-crack' if variant=='ruled' else 'unfold'
L6EV="'checkbox'" if variant=='ruled' else 'null'
rep("  'boss.verify.0': { event: 'checkbox', until: ['boss-formed'] },\n  'boss.unfold.0': { event: 'boss-formed', until: ['turret-rise', 'power-down'], jump: ['boss-turn'] },\n  'boss.unfold.1': { event: null, after: 'boss.unfold.0', until: ['turret-rise', 'power-down'], mark: { phrase: -1, event: 'music-in' } },\n  'boss.unfold.2': { event: null, after: 'boss.unfold.1', until: ['turret-rise', 'power-down'] },\n",
    f"  'boss.verify.0': {{ event: {L6EV}, until: ['boss-formed'] }},\n  'boss.unfold.0': {{ event: '{B1EV}', until: ['boss-formed'] }},\n  'boss.unfold.1': {{ event: 'boss-formed', until: ['turret-rise', 'power-down'], jump: ['boss-turn'], mark: {{ phrase: -1, event: 'music-in' }} }},\n")
open(p,'w').write(s)
# copy.ts
p=T+'src/copy.ts'; s=open(p).read()
rep("export interface FilmLine { at: number; text: string }","export interface FilmLine { at: number; text: string; say?: string }")
open(p,'w').write(s)
# standin.ts
p=T+'src/audio/standin.ts'; s=open(p).read()
rep("// The phrases of a line with the seconds, from the line's start, over which each is shown.\n",
    "// The parts of a line: at its pause marks, and where it has none at its sentence ends (a stand-in until takes with word times exist). Three dots end no sentence.\nexport const partsOf = (text: string, pauseMark: string): string[] => (text.includes(pauseMark) ? text.split(pauseMark) : text.split(/(?<=[^.][.!?])\\s+/))\n\n// The phrases of a line with the seconds, from the line's start, over which each is shown.\n")
rep("  for (const part of text.split(pauseMark)) {","  for (const part of partsOf(text, pauseMark)) {")
rep("  const words = text.split(pauseMark).map((part) =>","  const words = partsOf(text, pauseMark).map((part) =>")
open(p,'w').write(s)
print('applied', variant)
for k in ROW: print(k, len(SI[k]['text'].split()), 'words;', SI[k]['text'])
