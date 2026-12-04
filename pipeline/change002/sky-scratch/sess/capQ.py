import sys
p=sys.argv[1]+'/src/boss/look1/dread.ts'
s=open(p).read()
a="    for (const s of seams) s.visible = live\n"
assert s.count(a)==1
s=s.replace(a,"    { const w = (globalThis as { __cone?: string }).__cone; if (w === 'q') { kit.button.clearcoat = 0; kit.button.specularIntensity = 0; kit.button.envMapIntensity = 0 } if (w === 'r') kit.button.envMapIntensity = 0; if (w === 's') kit.button.clearcoat = 0; if (w === 'u') kit.button.emissive.setRGB(0, 0, 0); if (w && w !== 'old') console.log('DBG cap ' + f + ' tall ' + tall.toFixed(3) + ' em ' + kit.button.emissive.r.toFixed(3) + ' cc ' + buttonCoat + ' env ' + buttonEnv + ' rough ' + buttonRough + ' shine ' + buttonShine) }\n"+a)
open(p,'w').write(s)
