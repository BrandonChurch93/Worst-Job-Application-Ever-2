L=/tmp/r10/j18.log; R=/tmp/r10/pf; O=/tmp/fl/pf
rm -rf $O; mkdir -p $O
cd /tmp/pbc || exit 1
[ -z "$(git status --short)" ] || { echo "EXIT pf-stop(the tree is not clean) 1 $(date -u)" >> $L; exit 1; }
git checkout -q --detach 45f8ade0644182dfa8289c70ea882c9c8f4f2726 || { echo "EXIT pf-stop(no checkout) 1 $(date -u)" >> $L; exit 1; }
H=$(git rev-parse --short=8 HEAD)
s=$(date +%s); timeout 600 node tools/scene-frames.mjs --scene pinball --list > $R/list.txt 2>&1; r=$?
echo "EXIT pf-list(pin_s05's head $H: $(grep 'lies on' $R/list.txt | sed 's/scene-frames: //'); $(grep -v 'lies on' $R/list.txt | sed 's/scene-frames: *//' | tr '\n' ';' | cut -c1-500)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
E=$(grep 'lies on' $R/list.txt | sed 's/.* to \([0-9]*\) of the film.*/\1/')
for q in "5334 4452b4b37fcbe232" "5340 f2462f455e9c0d3a" "5400 1a5e61ceda63ec7c"; do set -- $q
N=$((E+1+$1-5334))
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene pinball --film-frames $N --out $O/on$1 > $R/on-$1.txt 2>&1; r=$?
echo "EXIT pf-on-$1(pin_s05's head $H, pinball on, switch pageField on as committed: the film's $N, which is Thursday's $1, alone on a fresh page; sha256 $(sha256sum < $(ls $O/on$1/*.png | head -1) | cut -c1-16), Thursday's own $2) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene pinball --from 1057 --to 1078 --step 1 --out $O/fon > $R/fon.txt 2>&1; r=$?
echo "EXIT pf-span-on(head $H as committed, switch on: the scene's own frames 1057 to 1078, $(ls $O/fon/*.png | wc -l) pictures) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
sed -i 's/^export const pageField = true$/export const pageField = false/' src/scenes/pinball/switches.ts
D1=$(git diff --stat | tail -1 | tr -s ' ')
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene pinball --from 1057 --to 1078 --step 1 --out $O/foff > $R/foff.txt 2>&1; r=$?
git checkout -q -- src/scenes/pinball/switches.ts
echo "EXIT pf-span-off(head $H with the switch pageField set off in the tree alone,$D1: frames 1057 to 1078, $(ls $O/foff/*.png | wc -l) pictures) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
sed -i -e "/^import { pageField } from '..\/kit\/page-field'$/d" -e '/^  pageField(out, at.n)$/d' src/scenes/pinball/s05/table.ts
D2=$(git diff --stat | tail -1 | tr -s ' ')
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene pinball --from 1057 --to 1078 --step 1 --out $O/fnone > $R/fnone.txt 2>&1; r=$?
git checkout -q -- src/scenes/pinball/s05/table.ts
echo "EXIT pf-span-none(head $H with the field's call and its import struck from s05/table.ts in the tree alone,$D2: frames 1057 to 1078, $(ls $O/fnone/*.png | wc -l) pictures) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
python3 - >> $L <<'PY'
import hashlib,glob,os,datetime
def hs(d): return {os.path.basename(p):hashlib.sha256(open(p,'rb').read()).hexdigest() for p in sorted(glob.glob(d+'/*.png'))}
on,off,none=hs('/tmp/fl/pf/fon'),hs('/tmp/fl/pf/foff'),hs('/tmp/fl/pf/fnone')
eq=[k for k in off if none.get(k)==off[k]]; ne=[k for k in off if none.get(k)!=off[k]]
dif=[k for k in on if off.get(k)!=on[k]]
al=hashlib.sha256(''.join(off[k] for k in sorted(off)).encode()).hexdigest()[:16]
print(f"EXIT pf-compare(switch off against the call struck: {len(eq)} of {len(off)} pictures equal by sha256, unequal: {' '.join(ne) or 'none'}; one sha256 over the off list {al}; switch on against off: {len(dif)} of {len(on)} differ, first {dif[0] if dif else 'none'}) {0 if off and not ne and len(off)==len(none) else 1} {datetime.datetime.utcnow().strftime('%a %b %d %H:%M:%S UTC %Y')}")
PY
git checkout -q pin-base-2
echo "EXIT pf-status(tree back on $(git rev-parse --short=8 HEAD), status lines $(git status --short | wc -l), switch file $(md5sum < src/film-order.json | cut -c1-8) want ebb1e54f) 0 $(date -u)" >> $L
