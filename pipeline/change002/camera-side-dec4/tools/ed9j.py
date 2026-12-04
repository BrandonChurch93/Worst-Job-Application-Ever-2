exec(open('/tmp/k1/tr.py').read())
import subprocess
def sub(folder, old, new, n=1):
    p=P+folder+'/lens.ts'; s=open(p).read(); assert s.count(old)==n,(old,s.count(old)); open(p,'w').write(s.replace(old,new))
subprocess.run('cd /tmp/k1/fs && cp src/scenes/fight/s3-bars-017-024/lens.ts /tmp/k1/s3-trial-wu01.ts && git checkout -q -- src/scenes/fight/s3-bars-017-024/lens.ts',shell=True,check=True)
S8='s8-bars-046-055'
sub(S8,"at: [1755, 490], az: -90, el: 82, lift: 157, tall: 340, fov: 45","at: [900, 600], az: -145, el: 30, lift: 120, tall: 720, fov: 22")
sub(S8,"at: [1740, 440], az: -35, el: 20, lift: 130, tall: 380, fov: 55","at: [1000, 600], az: -138, el: 12, lift: 120, tall: 600, fov: 20")
dump("12490,12494,12518,12548,12552,12565,12604,12612,12620,12632")
