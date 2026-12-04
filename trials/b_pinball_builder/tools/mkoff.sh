# mkoff.sh TAG "OFF list as ts" NOPTR NOTIME : two frozen copies of the switch tree, straight at 7132 and near at 7600, one frame each
t=$1
for st in s n; do
  d=/tmp/s-o$t$st; rm -rf $d; cp -r /tmp/s-off $d
  printf "export const OFF: string[] = %s\nexport const NOPTR = %s\nexport const NOTIME = %s\nexport const ROUND = %s\n" "$2" "$3" "$4" "${6:-false}" > $d/src/off.ts
  if [ $st = s ]; then sed -i 's/"view": "near"/"view": "straight"/' $d/src/film-order.json; f=7132; else f=7600; fi
  at=$(python3 -c "print('%.4f'%(($f-4758)/60+0.0001))")
  echo "cd $d && node pipeline/change002/pinball-frames.mjs --at $at --format preview --tier draft --name ab --tiles /tmp/o$t$st" > /tmp/q/todo/0272h7b016$5-o$t$st-p.sh
done
