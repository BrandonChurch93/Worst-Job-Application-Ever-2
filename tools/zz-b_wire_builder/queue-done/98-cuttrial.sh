L=/tmp/r10/j18.log
T=/tmp/j16on
cd $T || exit 1
python3 - <<'PY'
p='/tmp/j16on/src/film/cut.ts'
s=open(p).read()
a="import { config, filmSeconds, filmStart, stepHz, unitStart, VACUUM_CUT } from '../config'"
b="import { config, filmSeconds, filmStart, sourceFrame, stepHz, unitStart, VACUUM_CUT } from '../config'"
c="import { CUE, type CueName } from '../boss/film/cues'"
d="import { CUE, setFilmFrame, type CueName } from '../boss/film/cues'"
e="    stage.advance(RETIMED ? Math.round(staged(f + 1) * stepsPerFrame) - stage.step : stepsPerFrame)\n  }\n"
g="    if (VACUUM_CUT.frames > 0) setFilmFrame(stage.page.id === cutPage ? sourceFrame(f + 1, true) : null)\n"+e+"  if (VACUUM_CUT.frames > 0) setFilmFrame(null)\n"
h="  const stage = new Stage({ mode: 'film', flow: wholeFilmFlow(), pages, driver: new ScriptDriver(), film: { arrive: false, leave: false } })\n  const cameras"
i="  const stage = new Stage({ mode: 'film', flow: wholeFilmFlow(), pages, driver: new ScriptDriver(), film: { arrive: false, leave: false } })\n  const cutPage = 'step3'\n  const cameras"
for x in (a,c,e,h): assert s.count(x)==1, x
open(p,'w').write(s.replace(a,b).replace(c,d).replace(e,g).replace(h,i))
PY
echo "EXIT cuttrial-edit-in $? $(date -u)" >> $L
npx tsc --noEmit -p . > /tmp/r10/tsc-cuttrial.txt 2>&1; echo "EXIT tsc-cuttrial $? $(date -u)" >> $L
node tools/cut.mjs > /tmp/r10/cuttrial-off.txt 2>&1; echo "EXIT cuttrial-off $? $(date -u)" >> $L
mkdir -p /tmp/r10/cuttrial-off /tmp/r10/cuttrial-on && cp cut/CUTLIST.json cut/CUES.md cut/SHOTS.md /tmp/r10/cuttrial-off/
cp /tmp/r10/sw/seven-and-wait-j23.json src/film-order.json
node tools/cut.mjs > /tmp/r10/cuttrial-on.txt 2>&1; echo "EXIT cuttrial-on $? $(date -u)" >> $L
cp cut/CUTLIST.json cut/CUES.md cut/SHOTS.md /tmp/r10/cuttrial-on/
cp /tmp/r10/sw/off-j23.json src/film-order.json
for f in src/film/cut.ts cut/CUTLIST.json cut/CUES.md cut/SHOTS.md; do git -C /tmp/dr show ccd38349:$f > $f.tmpx && mv $f.tmpx $f; done
ok=0; for f in src/film/cut.ts cut/CUTLIST.json cut/CUES.md cut/SHOTS.md src/film-order.json; do [ "$(git -C /tmp/dr rev-parse ccd38349:$f)" = "$(git hash-object $f)" ] || ok=1; done; echo "EXIT cuttrial-restored-ccd38349 $ok $(date -u)" >> $L
