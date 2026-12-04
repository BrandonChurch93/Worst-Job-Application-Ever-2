import sys
R='/home/user/workspace/wjae/'
F='/tmp/full/'
def line(src,key):
    m=[l for l in src.split('\n') if key in l]; assert len(m)==1,(key,len(m)); return m[0]
p='src/pages/step3/storm.ts'; s=open(R+p).read(); f=open(F+p).read()
s=s.replace(line(s,"export const STORM = {"),line(f,"export const STORM = {"))
s=s.replace(line(s,"// The storm of four on the Office tier"),line(f,"// The storm of four on the Office tier"))
open(R+p,'w').write(s)
p='src/pages/step3/index.ts'; s=open(R+p).read(); f=open(F+p).read()
a=line(s,"const at: [number, number, number] = [p.target[0] + x * STORM.pan")
s=s.replace(a,line(f,"const d = (ball().y - Y1 - STORM.mid)")+'\n'+line(f,"const at: [number, number, number] = [p.target[0] + x * STORM.pan"))
s=s.replace(line(s,"return { ...p, target: at, eye: [p.eye[0] + x * STORM.truck"),line(f,"return { ...p, target: at, eye: [p.eye[0] + x * STORM.truck"))
s=s.replace(line(s,"const j = { x: a.x + k.x * less"),line(f,"const j = { x: (a.x + k.x) * less"))
open(R+p,'w').write(s)
