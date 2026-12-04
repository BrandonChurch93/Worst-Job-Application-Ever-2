import sys,subprocess,shutil,os
p='src/scenes/pinball/kit/table-lights.ts'
base=open('/tmp/kit-hold.ts').read()
name,his,power,lift,reach,dy,frames=sys.argv[1:8]
s=base
if float(power)>0:
    a="function tubeLight(out: DrawList, n: number, dark: number): void {\n"
    fn=f"""function himLight(out: DrawList, n: number): void {{
  if (n < f('burstStreet')) return
  const b = heAt(out, n)
  light(out, 'him', b.x, b.y + {dy}, px(b.z + 0.5 + {lift}), {power}, [1, 1, 1], {reach})
}}
"""
    assert s.count(a)==1
    s=s.replace(a,a.replace('function tubeLight','function tubeLight')).replace(a,a)
    # heAt is declared after tubeLight: put the function before `export function all(`
    e="export function all(out: DrawList, n: number): void {\n"
    i=s.index(e); k=s.rfind("\n/**",0,i); k = k if k>0 and i-k<600 else i
    s=s[:k+1]+fn+s[k+1:]
    b="  holdLight(out, n, l.dark)\n"; assert s.count(b)==1
    s=s.replace(b,b+"  himLight(out, n)\n")
h="n >= f('hqStrike') ? HIS_ROOM : n >= f('lampsOut') ? Math.min(l.room, LIGHT.room.lit) : l.room)"
assert s.count(h)==1
s=s.replace(h,f"n >= f('burstStreet') ? {his} : n >= f('lampsOut') ? Math.min(l.room, LIGHT.room.lit) : l.room)")
open(p,'w').write(s)
shutil.rmtree('/tmp/'+name,ignore_errors=True)
r=subprocess.run(['node','tools/scene-frames.mjs','--scene','pinball','--film-frames',frames,'--out','/tmp/'+name],capture_output=True,text=True)
open(p,'w').write(base)
print(name, r.stdout.strip().splitlines()[-1][:80] if r.returncode==0 else (r.stdout[-300:]+r.stderr[-1200:]))
