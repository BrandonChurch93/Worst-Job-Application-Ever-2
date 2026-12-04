# check_list.py : pass 3's list against pass 2's; copy beside the film; move line 5's phrase by 28. Scratch only.
import json, hashlib, os, shutil, sys
S='/tmp/dry/out/work/captions-thu3'; R='/tmp/thu/cap3'; D=R+'/out/work/captions-thu3'
if os.path.exists(R): shutil.rmtree(R)
shutil.copytree(S, D)
n=json.load(open(D+'/thu3.json')); o=json.load(open('/tmp/thu/cap2/out/work/captions-thu2/thu2.json'))
sha=lambda p: hashlib.sha256(open(p,'rb').read()).hexdigest()
ok={(c['key'],c['phrase']):c for c in o['captions']}
print('phrases', len(n['captions']), '(pass 2:', len(o['captions']), ') notShown', n['screen']['notShown'], '| marked', [(m['key'],m['shown']) for m in n['screen']['marked']])
new=[]; same=0
for c in n['captions']:
    k=(c['key'],c['phrase']); p=ok.get(k)
    if not p: new.append(c); continue
    d=[f for f in ('words','first','last','page','lowerEdgeY','draft','loud','voice') if c.get(f)!=p.get(f)]
    if c['panel']!=p['panel']: d.append('panel')
    if sha(D+'/'+os.path.basename(c['file']))!=sha('/tmp/thu/cap2/'+p['file']): d.append('picture')
    if d: print('  DIFFERS', k, d, c['first'], c['last'], c['panel'].get('box'))
    else: same+=1
print('rows same as pass 2 (words, frames, place, panel, picture bytes):', same, 'of', len(o['captions']))
for c in new: print('  NEW', c['key'], c['phrase'], c['first'], c['last'], c['page'], c['lowerEdgeY'], c['panel']['box'], repr(c['words']), c['file'])
print('holes:', n['holes']['looked']); 
for h in n['holes']['frames']: print('  hole', h['key'], h['phrase'], h['frame'], h['box'], h['pixels'])
for c in n['captions']:
    if c['key']=='pinball.seal.0':
        assert (c['first'],c['last'])==(3223,3464), (c['first'],c['last'])
        c['first']-=28; c['last']-=28; c['moved']='line 5 starts on film frame 3194, 28 earlier than the cut list has it; set by ASM in the film-side list on the Builder\'s word of December 3, 3:17 AM MT; sound moves the take by the same count in its last mix'
        print('line 5 row now', c['first'], c['last'])
n['amended']='film-side list for the review film of December 3 only: pass 3 = pass 2 plus three voiceless sentences (lines 6 and 7) and line 5 moved 28 frames earlier; the filter field is the tool\'s and is NOT used for the lay (ASM lays from captions and holes)'
json.dump(n, open(D+'/thu3-film.json','w'), indent=1)
print('LIST', D+'/thu3-film.json', 'md5', hashlib.md5(open(D+'/thu3-film.json','rb').read()).hexdigest(), '| tool list md5', hashlib.md5(open(D+'/thu3.json','rb').read()).hexdigest())
