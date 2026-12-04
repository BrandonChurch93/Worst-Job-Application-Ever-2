import subprocess,re
R='/home/user/workspace/wjae/'
def head(p): return subprocess.check_output(['git','show','HEAD:'+p],cwd=R).decode()
# storm.ts
p='src/pages/step3/storm.ts'; s=open(R+p).read()
a="pan: 0.8, truck: 0.8, lead: 1, front: 5.8, tilt: 0, mid: 5.7, dolly: 0.8, face: 30 }"
assert a in s; s=s.replace(a,"pan: 0.6, truck: 0.3, lead: 1, front: 5.8, tilt: 0.6, face: 30 }")
a="`kick`: the share of every jolt, a strike's and the others, the view takes in the storm, where strikes fall many to a second and the shutter must not smear what stands."
assert a in s; s=s.replace(a,"`kick`: the share of a strike's jolt the view takes in the storm, where strikes fall many to a second.")
a=" `dolly`: the share of the ball's way down the tier from the line `mid`, in balls, by which the eye and the look go down the tier with it, so that the ball and not the cups is what the shutter holds still."
assert a in s; s=s.replace(a,"")
open(R+p,'w').write(s)
# index.ts
p='src/pages/step3/index.ts'; s=open(R+p).read(); h=head(p)
def line(src,key):
    m=[l for l in src.split('\n') if key in l]; assert len(m)==1,(key,len(m)); return m[0]
d=line(s,"const d = (ball().y - Y1 - STORM.mid)"); s=s.replace(d+'\n','')
s=s.replace(line(s,"const at: [number, number, number] = [p.target[0] + x * STORM.pan"),line(h,"const at: [number, number, number] = [p.target[0] + x * STORM.pan"))
s=s.replace(line(s,"return { ...p, target: at, eye: [p.eye[0] + x * STORM.truck"),line(h,"return { ...p, target: at, eye: [p.eye[0] + x * STORM.truck"))
s=s.replace(line(s,"const j = { x: (a.x + k.x) * less"),line(h,"const j = { x: a.x + k.x * less"))
v=line(s,"const view = s.mode === 'film' ? cut(sceneOf(s.time)) : follow()"); f=line(s,"        const from = view.eye")
s=s.replace(v+'\n'+f,line(h,"const from = (s.mode === 'film' ? cut(sceneOf(s.time)) : follow()).eye"))
s=s.replace(line(s,"out.push({ id: 'fx.hero'"),line(h,"out.push({ id: 'fx.hero'"))
open(R+p,'w').write(s)
subprocess.check_call(['git','checkout','src/table/spark.ts','src/table/real/lights/fx.ts'],cwd=R)
