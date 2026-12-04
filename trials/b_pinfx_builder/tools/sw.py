import sys, subprocess, shutil, os
R='/home/user/workspace/pin741/'
L='src/table/real/lights/pinfx.ts'; G='src/pages/step3/pinfx.ts'
SW={
 'gA': [(G, "  if (DARKS.some(([from, to]) => time >= from! && time < to! + BLACKOUT.wave + BLACKOUT.back)) {", "  if (false as boolean) {")],
 'gB': [(L, "    m.mesh.visible = list.length > 0\n", "    m.mesh.visible = false\n")],
 'gC': [(L, "  f.mesh.visible = n > 0\n", "  f.mesh.visible = false\n")],
 'f0': [(L, "  float pool = (vP.w > 0.5 && vP.w < 1.5) || (vP.w > 2.5 && vP.w < 3.5) ? 1.0 : 0.0;\n", "  if (vP.w > 0.0 - 0.5 && vP.w < 0.0 + 0.5) { rgb = vec3(0.0); a = 0.0; }\n  float pool = (vP.w > 0.5 && vP.w < 1.5) || (vP.w > 2.5 && vP.w < 3.5) ? 1.0 : 0.0;\n")],
 'f1': [(L, "  float pool = (vP.w > 0.5 && vP.w < 1.5) || (vP.w > 2.5 && vP.w < 3.5) ? 1.0 : 0.0;\n", "  if (vP.w > 1.0 - 0.5 && vP.w < 1.0 + 0.5) { rgb = vec3(0.0); a = 0.0; }\n  float pool = (vP.w > 0.5 && vP.w < 1.5) || (vP.w > 2.5 && vP.w < 3.5) ? 1.0 : 0.0;\n")],
 'f2': [(L, "  float pool = (vP.w > 0.5 && vP.w < 1.5) || (vP.w > 2.5 && vP.w < 3.5) ? 1.0 : 0.0;\n", "  if (vP.w > 2.0 - 0.5 && vP.w < 2.0 + 0.5) { rgb = vec3(0.0); a = 0.0; }\n  float pool = (vP.w > 0.5 && vP.w < 1.5) || (vP.w > 2.5 && vP.w < 3.5) ? 1.0 : 0.0;\n")],
 'f3': [(L, "  float pool = (vP.w > 0.5 && vP.w < 1.5) || (vP.w > 2.5 && vP.w < 3.5) ? 1.0 : 0.0;\n", "  if (vP.w > 3.0 - 0.5 && vP.w < 3.0 + 0.5) { rgb = vec3(0.0); a = 0.0; }\n  float pool = (vP.w > 0.5 && vP.w < 1.5) || (vP.w > 2.5 && vP.w < 3.5) ? 1.0 : 0.0;\n")],
 'gD': [(L, "        ctx.light({ x: h.x + ex * off", "        if (false as boolean) ctx.light({ x: h.x + ex * off"), (L, "    ctx.light({ x: v[5]!, y: v[6]!, z: v[7]! + FIRE.lightHigh * BALL", "    if (false as boolean) ctx.light({ x: v[5]!, y: v[6]!, z: v[7]! + FIRE.lightHigh * BALL")],
}
for name in sys.argv[2:]:
    keep={}
    for p,o,n in SW[name]:
        s=open(R+p).read()
        if p not in keep: keep[p]=s
        assert s.count(o)==1,(name,o[:50],s.count(o))
        open(R+p,'w').write(s.replace(o,n))
    shutil.rmtree(R+'out/work/pinfx/'+name, ignore_errors=True)
    subprocess.run(['node','pipeline/change002/pinfx-frames.mjs','--event','drain','--frames',sys.argv[1],'--format','hd','--columns','1','--keep','--name',name],cwd=R,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    for p,s in keep.items(): open(R+p,'w').write(s)
    print(name,'drawn and restored',os.path.exists(R+'out/work/pinfx/'+name+'/'+sys.argv[1].split(',')[0]+'.png'),flush=True)
