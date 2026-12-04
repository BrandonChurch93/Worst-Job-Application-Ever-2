cd /home/user/workspace/wjae
for r in "5531 5546" "5735 5755" "5879 5902" "6191 6212" "5673 5686" "7073 7084" "5172 5213"; do
  set -- $r
  a=$(python3 -c "print(($1-4758)/60+0.0001)"); b=$(python3 -c "print(($2-4758+1)/60+0.0001)")
  rm -rf /tmp/st-$1
  node pipeline/change002/pinball-clip.mjs --from $a --to $b --dir /tmp/st-$1 --format preview --tier draft | tail -1
done
echo "exit $?"
