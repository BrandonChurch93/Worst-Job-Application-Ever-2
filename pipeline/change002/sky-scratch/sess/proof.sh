set -e
cd /tmp/cc_s95
export GIT_DIR=/tmp/sess/wj.git GIT_WORK_TREE=/tmp/cc_s95 GIT_INDEX_FILE=/tmp/sess/f.idx
OFF=100,2000,5000,7700,8200,8774,8810,8846,9300,9301,9302,9303,9304,9700,10250
ON=12833,12834,12900,12960
node /tmp/sess/proof.mjs --frames $OFF --out /tmp/sess/pf/mine-off
node tools/scene-frames.mjs --scene fight --film-frames $ON --out /tmp/sess/pf/mine-on
for f in $(git diff --name-only scene-fight -- src); do
  mkdir -p /tmp/sess/keepmine/$(dirname $f); cp $f /tmp/sess/keepmine/$f; cmp $f /tmp/sess/keepmine/$f
  if git cat-file -e scene-fight:$f 2>/dev/null; then git show scene-fight:$f > $f; else mv $f /tmp/sess/keepmine/$f; fi
done
echo "base tree differs from scene-fight under src in: $(git diff --name-only scene-fight -- src | wc -l) files"
node /tmp/sess/proof.mjs --frames $OFF --out /tmp/sess/pf/base-off || echo "BASE OFF FAILED"
node tools/scene-frames.mjs --scene fight --film-frames $ON --out /tmp/sess/pf/base-on || echo "BASE ON FAILED"
(cd /tmp/sess/keepmine && find src -type f) | while read f; do cp /tmp/sess/keepmine/$f $f; done
echo "restored; differs from wip/b_shell_builder in:"; git diff --name-status wip/b_shell_builder -- src tests tools
md5sum src/film-order.json
