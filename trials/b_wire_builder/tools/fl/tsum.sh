# usage: tsum.sh TAG ; writes the end tree of index copy idx-TAG (src, tests, content, config, kit, tools, cut, root files) to /tmp/ts-TAG and runs tsc there
cd /tmp/dr; L=/tmp/r10/j18.log; T=$1; I=/tmp/r10/idx-$T.tmp; D=/tmp/ts-$T
rm -rf $D; mkdir -p $D
tree=$(GIT_INDEX_FILE=$I git write-tree | cut -c1-8)
{ GIT_INDEX_FILE=$I git ls-files -z -- src tests content config kit tools cut parts 'audio/*.json' public/audio/index.json pipeline/change002/fast-takes.json; GIT_INDEX_FILE=$I git ls-files -z | tr '\0' '\n' | grep -v / | tr '\n' '\0'; } | GIT_INDEX_FILE=$I git checkout-index --ignore-skip-worktree-bits --prefix=$D/ -z --stdin
ln -s /home/user/workspace/wjae/node_modules $D/node_modules
cd $D; npx tsc --noEmit -p . > /tmp/r10/tsum-$T.txt 2>&1; r=$?
echo "EXIT tsc-on-sum-$T(end tree $tree of the index copy, files $(find $D -type f | wc -l), $(du -sm $D | cut -f1) MB) $r $(date -u)" >> $L
