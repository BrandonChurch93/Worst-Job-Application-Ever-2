cd /tmp/jn && [ -z "$(git status --short)" ] && git checkout -q p6-t3 || { echo "EXIT p6w-stop(could not check the join out) 1 $(date -u)" >> /tmp/r10/j18.log; exit 1; }
L=/tmp/r10/j18.log; R=/tmp/r10/p6; T=p6w
rm -rf /tmp/fl/$T-g /tmp/fl/$T-s
cd /tmp/jn || exit 1
[ -z "$(git status --short)" ] || { echo "EXIT $T-stop(the join's tree is not clean) 1 $(date -u)" >> $L; exit 1; }
BR=$(git rev-parse --abbrev-ref HEAD)
H=$(git rev-parse --short=8 HEAD); W=$(md5sum < src/film-order.json | cut -c1-8)
for f in 12833 12834 13133 12832; do
s=$(date +%s); timeout 900 node tools/scene-frames.mjs --scene fight --film-frames $f --out /tmp/fl/$T-g/$f > $R/$T-gate-$f.txt 2>&1; r=$?
echo "EXIT $T-gate-$f(join $H, the fight scene on: the film's $f alone and first on a fresh page; sha256 $(sha256sum < /tmp/fl/$T-g/$f/f0$f.png | cut -c1-16)) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
echo "EXIT $T-status(join $(git rev-parse --short=8 HEAD) on $BR, tree status lines $(git -C /tmp/jn status --short | wc -l), switch file there $(md5sum < /tmp/jn/src/film-order.json | cut -c1-8) want $W) 0 $(date -u)" >> $L
