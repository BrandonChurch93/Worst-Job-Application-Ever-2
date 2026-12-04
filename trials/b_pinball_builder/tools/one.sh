cd /home/user/workspace/wjae
for f in "$@"; do
  a=$(python3 -c "print(($f-4758)/60+0.0001)"); b=$(python3 -c "print(($f-4758+1)/60+0.0001)")
  rm -rf /tmp/one-$f
  node pipeline/change002/pinball-clip.mjs --from $a --to $b --dir /tmp/one-$f --format preview --tier draft | tail -1
done
echo "exit $?"
