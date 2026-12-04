L=/tmp/r10/j18.log; T=r2
P=/home/user/.perplexity/attachments/d1a6d96d003742e784ff53f27b6472fa/sky-rider2-line3-aside.diff
OV=/tmp/r10/sw/seven-wait-email-tempo.json
ASM=/tmp/r10/asm-960.json
J1=pipeline/change002/shell-film-captions.json
J2=pipeline/change002/shell-film-captions-960x540.json
TOOL=pipeline/change002/shell-film-captions.mjs
TEN="tests/b-shell-boss-low-caption.test.ts tests/b-shell-caption-hole.test.ts tests/b-shell-captions-size.test.ts tests/b-shell-keys-caption.test.ts tests/b-shell-row-lane.test.ts tests/b-shell-screen-words.test.ts tests/b-shell-shout-row.test.ts tests/film-captions-place.test.ts tests/g13-caption-place.test.ts tests/g13-site-film-caption.test.ts"
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 950 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
cd /tmp/dr || exit 1
[ "$(git rev-parse --short=8 HEAD)" = beaea0be ] && [ -z "$(git status --porcelain)" ]; r=$?; echo "EXIT $T-tree-is-beaea0be-and-clean $r $(date -u)" >> $L; [ $r = 0 ] || exit 1
ln -s /home/user/workspace/wjae/node_modules node_modules
while read f; do mkdir -p "$(dirname "$f")"; git show "HEAD:$f" > "$f"; done < /tmp/r10/r2-mat.txt
tests() { npx vitest run $TEN > /tmp/r10/suite-sum-$T-$1.txt 2>&1; echo "EXIT part-$T-$1($2; the ten caption files) $? $(date -u)" >> $L; bash /tmp/fl/reds.sh /tmp/r10/suite-sum-$T-$1.txt /tmp/r10/red-sum-$T-$1.txt > /dev/null; }
lists_back() { git show HEAD:$J1 > $J1; git show HEAD:$J2 > $J2; }
on() { cp $OV src/film-order.json; node tools/cut.mjs > /tmp/r10/$T-cut-$1.txt 2>&1; echo "EXIT $T-cut-$1(npm run cut with the overlay $(md5sum < src/film-order.json | cut -c1-8), cut list md5 $(md5sum < cut/CUTLIST.json | cut -c1-8)) $? $(date -u)" >> $L; }
off() { git show HEAD:src/film-order.json > src/film-order.json; for f in $(git ls-files cut); do git show HEAD:$f > $f; done; }
keep() { mkdir -p /tmp/r10/cap-lists-$T-$1; cp $J1 $J2 /tmp/r10/cap-lists-$T-$1/; }

on A
tests A-kept "beaea0be WITHOUT the rider, overlay 8c0d9379 on, npm run cut done, the two kept lists as committed"
node $TOOL --no-holes --size 960x540 --name probe > /tmp/r10/$T-A-probe.txt 2>&1; ra=$?; cp out/work/captions-probe/probe.json /tmp/r10/own-960-norider-probe.json
python3 /tmp/r10/listcmp.py /tmp/r10/own-960-norider-probe.json $ASM "made here without the rider" "the assembler's" > /tmp/r10/$T-A-cmp-960.txt 2>&1; ca=$?
echo "EXIT $T-A-probe(beaea0be WITHOUT the rider, overlay on after npm run cut, the assembler's own command: node $TOOL --no-holes --size 960x540 --name probe; against the assembler's file md5 $(md5sum < $ASM | cut -c1-8): $(grep 'rows that differ' /tmp/r10/$T-A-cmp-960.txt)) $((ra+ca)) $(date -u)" >> $L
node $TOOL --tier draft --assets web --no-holes > /tmp/r10/$T-A-run1.txt 2>&1; r1=$?
node $TOOL --size 960x540 --tier draft --assets web --no-holes > /tmp/r10/$T-A-run2.txt 2>&1; r2=$?
echo "EXIT $T-A-lists-film-in-place(beaea0be without the rider, overlay on: both sizes made over the kept files with --tier draft --assets web --no-holes, for the test run only, in no commit) $((r1+r2)) $(date -u)" >> $L
keep A-on
tests A-film "beaea0be WITHOUT the rider, overlay 8c0d9379 on, npm run cut done, film-side lists of both sizes in place, made here with --no-holes"
lists_back; off
git status --porcelain > /tmp/r10/$T-status-A.txt; echo "EXIT $T-tree-clean-after-A(changed: $(tr '\n' ';' < /tmp/r10/$T-status-A.txt)) $([ -s /tmp/r10/$T-status-A.txt ] && echo 1 || echo 0) $(date -u)" >> $L

git apply $P; echo "EXIT $T-rider-on-work-tree(md5 $(md5sum < $P | cut -c1-8); changed: $(git status --porcelain | tr '\n' ';')) $? $(date -u)" >> $L

node $TOOL --tier draft --assets web --no-holes > /tmp/r10/$T-C-run1.txt 2>&1; r1=$?
echo "EXIT $T-C-list-1920(beaea0be + rider 2, every switch off: node $TOOL --tier draft --assets web --no-holes) $r1 $(date -u)" >> $L
node $TOOL --size 960x540 --tier draft --assets web --holes 8516-8810 > /tmp/r10/$T-C-run2.txt 2>&1; r2=$?
echo "EXIT $T-C-list-960(beaea0be + rider 2, every switch off: node $TOOL --size 960x540 --tier draft --assets web --holes 8516-8810) $r2 $(date -u)" >> $L
keep C-off
python3 /tmp/r10/listcmp.py $J1 <(git show HEAD:$J1) "with rider 2" "committed in beaea0be" > /tmp/r10/$T-C-cmp-1920.txt 2>&1; c1=$?
python3 /tmp/r10/listcmp.py $J2 <(git show HEAD:$J2) "with rider 2" "committed in beaea0be" > /tmp/r10/$T-C-cmp-960.txt 2>&1; c2=$?
echo "EXIT gate-c-lists(every switch off, the two kept lists made again with rider 2 against the ones committed in beaea0be: 1920 $(grep 'rows that differ' /tmp/r10/$T-C-cmp-1920.txt), $(grep 'other top' /tmp/r10/$T-C-cmp-1920.txt); 960 $(grep 'rows that differ' /tmp/r10/$T-C-cmp-960.txt), $(grep 'other top' /tmp/r10/$T-C-cmp-960.txt)) $((r1+r2+c1+c2)) $(date -u)" >> $L
lists_back
tests C-off "beaea0be + rider 2, every switch off, the two kept lists as committed"

on D
tests D-kept "beaea0be + rider 2, overlay 8c0d9379 on, npm run cut done, the two kept lists as committed"
node $TOOL --no-holes --size 960x540 --name probe > /tmp/r10/$T-D-probe.txt 2>&1; rd=$?; cp out/work/captions-probe/probe.json /tmp/r10/own-960-rider2-probe.json
python3 /tmp/r10/listcmp.py /tmp/r10/own-960-rider2-probe.json $ASM "with rider 2" "the assembler's without" > /tmp/r10/$T-D-cmp-960.txt 2>&1
python3 /tmp/r10/listcmp.py /tmp/r10/own-960-rider2-probe.json /tmp/r10/own-960-norider-probe.json "with rider 2" "made here without" > /tmp/r10/$T-D-cmp-960-own.txt 2>&1
echo "EXIT gate-d-list(beaea0be + rider 2, overlay on after npm run cut, the assembler's own command: node $TOOL --no-holes --size 960x540 --name probe; against the assembler's file md5 $(md5sum < $ASM | cut -c1-8) without the rider: $(grep 'rows that differ' /tmp/r10/$T-D-cmp-960.txt); against my own list without the rider: $(grep 'rows that differ' /tmp/r10/$T-D-cmp-960-own.txt)) $rd $(date -u)" >> $L
node $TOOL --tier draft --assets web --no-holes > /tmp/r10/$T-D-run1.txt 2>&1; r1=$?
node $TOOL --size 960x540 --tier draft --assets web --no-holes > /tmp/r10/$T-D-run2.txt 2>&1; r2=$?
echo "EXIT $T-D-lists-film-in-place(beaea0be + rider 2, overlay on: both sizes made over the kept files with --tier draft --assets web --no-holes, for the test run only, in no commit) $((r1+r2)) $(date -u)" >> $L
keep D-on
tests D-film "beaea0be + rider 2, overlay 8c0d9379 on, npm run cut done, film-side lists of both sizes in place, made here with --no-holes"
lists_back; off
while read f; do rm -f "$f"; done < /tmp/r10/r2-mat.txt
rm -f node_modules
git status --porcelain > /tmp/r10/$T-status-after.txt
echo "EXIT $T-tree-after(changed: $(tr '\n' ';' < /tmp/r10/$T-status-after.txt)) 0 $(date -u)" >> $L
