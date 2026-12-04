import json,sys
b=json.load(open('/home/user/workspace/wjae/src/pages/step3/film-events.json'))['events']
g=lambda k:[e['second'] for e in b if e['kind']==k]
st=[e for e in b if e['kind']=='strike' and 32<=e['second']<35.8 and 'burst' not in e['id']]
cl=[e for e in st if e['ball']==0]
cuts=[33.24,34.3,35.23,35.63]
bad=[(c,e['second']) for c in cuts for e in b if e['kind']=='strike' and e['ball']==0 and e['hard']>=2 and 0<=e['second']-c<0.1]
print(sys.argv[1],'save',g('flipper-save'),'last',g('last-shot'),'drain',g('drain'),'riot strikes',len(st),'clear',len(cl),'cut-bad',bad)
