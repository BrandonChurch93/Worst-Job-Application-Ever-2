cd /tmp/wtTHU
FR=11610,11612,11770,12363,12371,12420,12500,12700,12894
draw() { rm -f out/work/build-info.json; (FRAMES=$FR node /tmp/k2/r296/slice5.mjs /tmp/k2/r296/$1 0 0 1 0 11224; echo "exit $?") > /tmp/k2/r296/$1.log 2>&1; echo "$1 $(tail -1 /tmp/k2/r296/$1.log) $(ls /tmp/k2/r296/$1 | wc -l) $(date -u +%H:%M:%SZ)"; }
draw pA
git checkout -- src/boss && git apply /tmp/k2/r296/L2-laid.patch && echo "B tree: $(git status --short | grep -v '^??' | tr '\n' ';')"
draw pB
draw pC
git checkout -- src/arena tests/c8s-arena-slabs.test.ts && echo "D tree: $(git status --short | grep -v '^??' | tr '\n' ';')"
draw pD
git checkout -- src/boss && git apply /tmp/k2/r296/wip17r.patch && git apply /tmp/k2/r296/L2-laid.patch && git apply /tmp/k2/r296/ground-v9-laid.patch
echo "restored: boss $(git diff -- src/boss ':!src/boss/film/shots.ts' | md5sum | cut -c1-8) ground $(git diff -- src/arena tests/c8s-arena-slabs.test.ts | md5sum | cut -c1-8) L2 $(git diff -- src/boss/film/shots.ts | md5sum | cut -c1-8) files $(git status --short | grep -v '^??' | wc -l)"
