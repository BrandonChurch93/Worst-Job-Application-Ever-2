cd /home/user/workspace/wja-scratch/c8/wreck/boss-7b4
for pair in "10000 9567" "9567 9000" "8300 8100" "10436 9567" "9100 8987"; do set -- $pair
  ZP=$1 ZB=$2 npx vitest run tests/zz-same.test.ts > /tmp/wreck-same-$1-$2.log 2>&1; rc=$?
  echo "PAIR $1 after $2: EXIT $rc"; sed 's/\x1b\[[0-9;]*m//g' /tmp/wreck-same-$1-$2.log | grep -E "DIFFER|TOTAL|MISSING|#[0-9]+ alone|Error" | cut -c1-250 | head -8
done
echo "ALL DONE"
