set -e
cd /home/user/workspace/repo
OLD=ae31344c3b26b42c441b2e6dab83e521c989b048
test -z "$(git status --short | grep -v scratch-frames.mjs)" || { echo DIRTY; exit 1; }
git fetch -q origin "+refs/heads/wip/scene-pinball-2:refs/remotes/origin/wip/scene-pinball-2"
NEW=$(git rev-parse origin/wip/scene-pinball-2)
echo NEW $NEW
git diff --name-status $OLD origin/wip/scene-pinball-2 > /tmp/take.list
wc -l < /tmp/take.list
grep -v '^[AM]' /tmp/take.list || echo "only A and M"
# my own files: compare md5 with the base's
for f in src/scenes/pinball/s03/table.ts src/scenes/pinball/s03/ball.ts src/scenes/pinball/s03/hero.ts src/scenes/pinball/s03/effects.ts src/scenes/pinball/s03/cues.ts src/scenes/pinball/kit/s03-names.ts tests/scene-pinball-s03-calls.test.ts; do
  a=$(md5sum < $f | cut -c1-8); b=$(git show origin/wip/scene-pinball-2:$f 2>/dev/null | md5sum | cut -c1-8); echo "$f mine $a base $b"
done
grep -c film-order.json /tmp/take.list || true
