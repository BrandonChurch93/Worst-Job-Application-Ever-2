import json,subprocess,sys
take=json.loads(subprocess.check_output(['git','-C','/tmp/pbc','show','origin/wip/b_pinball_builder-pinball:src/scenes/pinball/take.json']))
old=take['frames']
S2=286
s02={'officeLand':0,'shot2.1':0,'s02':0,'cupsFast':60,'smokeFirst':75,'stormStart':90,'gapTry':120,'gapBatted':126,'tripleAir':131,'tripleKick':137,'shot2.4':137,'try2Pass':143,'edge2':145,'houseSlam':170,'s03':170}
cups="1:0:2 2:7:1 3:18:1 4:28:3 5:35:3 6:42:3 7:50:2 8:58:2 9:61:2 10:66:1 11:73:1 12:80:3 13:86:3 14:91:3 15:95:3 16:96:2 17:98:3 18:100:2 19:102:3 20:103:2 21:105:3 22:107:2 23:109:3 24:110:2 25:112:3 26:114:2 27:115:3 28:117:2 29:119:3 30:121:2 31:122:3 32:124:2 33:126:3 34:128:2 35:129:3 36:131:2"
cupid={}
for c in cups.split():
    n,f,k=c.split(':'); s02['cupHit.'+n]=int(f); cupid['cupHit.'+n]='office.bumper.'+k
s02new={'streetLand':151,'slingCrack':157}
s02none={'shot2.5':145,'shot3.1':157,'houseMouth':169,'chuteRail.1':None}
L2=170
s03={'s03':0,'houseSlam':0,'houseThump.1':10,'houseThump.2':20,'houseKick':30,'shot3.2':30,'slingHazard':35,'loansBlow':40,'shot3.3':40,'slowBegin':40,'slowFull':72,'try3Land':78,'slowEnd':125,'click1':126,'shot4.1':136,'s04':136}
L3=136
s04=dict(zip("s04 shot4.1 wireOn coilIn shot4.2 coilOut shot4.3 bank.1 bank.2 signHit kickBack houseDoors steelOut.1 steelOut.2 steelOut.3 steelHit.1 steelHit.2 shot4.4 steelHit.3 heRolls lampsOut steelDrain.1 steelDrain.2 steelDrain.3 flipperOn click2 catchHeld shot4.5 doorLit click3 s05 wireOn2".split(),[0,0,7,24,24,49,49,65,77,95,119,119,123,126,130,131,141,144,151,157,163,167,175,183,194,208,216,218,238,268,280,280]))
L4=280
s05=json.load(open('/tmp/r10/oc/s05.json')) if len(sys.argv)>1 else None
out={}; notes=[]
def lay(d,base,who):
    for k,v in d.items():
        if v is None: continue
        f=base+v
        if k in out and out[k][0]!=f: notes.append(f'{k}: {out[k][1]} says {out[k][0]}, {who} says {f}')
        out.setdefault(k,(f,who))
S3=S2+L2; S4=S3+L3; S5=S4+L4
lay(s02,S2,'pin_s02'); lay(s02new,S2,'pin_s02 NEW'); lay({k:v for k,v in s02none.items()},S2,'pin_s02, marks nothing')
lay(s03,S3,'pin_s03'); lay(s04,S4,'pin_s04')
if s05: lay(s05['frames'],S5,'pin_s05'); lay(s05.get('new',{}),S5,'pin_s05 NEW')
print('starts',S2,S3,S4,S5, 'out', (S5+s05['length']) if s05 else '?')
missing=[k for k,v in old.items() if v>=286 and k not in out]
print('take names from s02 on with no frame in the lists:',missing)
print('names in the lists the take does not have:',[k for k in out if k not in old])
print('clashes:',notes)
rows=sorted(out.items(), key=lambda kv:(kv[1][0], kv[0]))
json.dump({'starts':{'s02':S2,'s03':S3,'s04':S4,'s05':S5},'rows':[[k,f,w,old.get(k)] for k,(f,w) in rows],'cupid':cupid},open('/tmp/r10/oc/one-clock.json','w'),indent=1)
for k,(f,w) in rows: print(f, k, w, 'take had', old.get(k))
