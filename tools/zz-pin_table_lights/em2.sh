# em.sh KIT SWITCHES OUTDIR FRAMES : as dr2.sh, with the page's list of lights and the pool's pick written to the log (two local lines, taken back after)
cd /home/user/workspace/wjae
cp /tmp/kit-$1.ts src/scenes/pinball/kit/table-lights.ts; cp /tmp/switches-$2.ts src/scenes/pinball/switches.ts
python3 - <<'PY'
p='src/core/renderer.ts'; s=open(p).read()
a="    const lamps = chooseEmitters(this.emitters, this.pool, this.shadows)\n"
assert a in s
s=s.replace(a,a+"    ;((globalThis as any).__em ??= []).push({ pool: this.pool, shadows: this.shadows, all: this.emitters.map((e: any) => [Math.round(e.x), Math.round(e.y), Math.round(e.z), e.power, e.reach, e.colour.map((c: number) => +c.toFixed(4)).join('/'), e.shadow ? 1 : 0]), lamps: lamps.map((l) => [+l.x.toFixed(2), +l.y.toFixed(2), +l.z.toFixed(2), +l.power.toFixed(4), +l.reach.toFixed(1), l.colour.map((c) => +(c * l.power).toFixed(4)).join('/'), l.shadow ? 1 : 0]) })\n")
open(p,'w').write(s)
p='tools/scene-frames.mjs'; s=open(p).read()
a="      fs.writeFileSync(path.join(out, `f${String(f).padStart(6, '0')}.png`), await readCanvas(session.page))\n"
assert a in s
s=s.replace(a,a+"      console.log('EM', f, JSON.stringify(await session.page.evaluate(() => { const e = globalThis.__em; globalThis.__em = []; return e })))\n")
open(p,'w').write(s)
PY
f=$(free -m | sed -n 2p | awk '{print $4}'); echo free $f
if [ $f -ge 850 ]; then rm -rf /tmp/$3; node tools/scene-frames.mjs --scene pinball --film-frames $4 --out /tmp/$3 > /tmp/$3.log 2>&1; fi
git checkout HEAD -- src/scenes/pinball src/core/renderer.ts tools/scene-frames.mjs; git status --short; echo DONE
