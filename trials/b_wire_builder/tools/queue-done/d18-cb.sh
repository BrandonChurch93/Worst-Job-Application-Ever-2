L=/tmp/r10/j18.log
TAG=bc
F=12462,12560,12572,12580,12600,12608,12615,12617,12620,12623,12625,12630,12640,12760,12885,12908,12914,12920,12943,12961
X=12890,12895,12900,12950
S=12625,12631,12637
SH=2525
m() { echo $1 | tr ',' '\n' | awk -v s=$SH '{printf "%s%d", (NR>1?",":""), $1-s}'; }
avail=$(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9); [ "$avail" -lt 900 ] && { echo "STOP disk $avail $(date -u)" >> $L; exit 9; }
cd /tmp/wjae-j13 || exit 1
[ "$(git rev-parse --short=8 HEAD)" = cb4be3a6 ] && [ -z "$(git status --porcelain -- src tools content config)" ]; r=$?; echo "EXIT $TAG-tree-is-cb4be3a6-and-clean $r $(date -u)" >> $L; [ $r = 0 ] || exit 1
rm -rf /tmp/fl/$TAG-20 /tmp/fl/$TAG-X /tmp/fl/$TAG-S
node /tmp/fl/sf-cb.mjs --frames $(m $F) --out /tmp/fl/$TAG-20 --format preview --tier draft > /tmp/r10/$TAG-20.txt 2>&1; echo "EXIT $TAG-twenty(cb4be3a6,no-switch,file frames $(m $F) in that order,fresh session,draft) $? $(date -u)" >> $L
node /tmp/fl/sf-cb.mjs --frames $(m $X) --out /tmp/fl/$TAG-X --format preview --tier draft > /tmp/r10/$TAG-X.txt 2>&1; echo "EXIT $TAG-press(cb4be3a6,no-switch,file frames $(m $X) in that order,fresh session,draft) $? $(date -u)" >> $L
node /tmp/fl/sf-cb.mjs --frames $(m $S) --out /tmp/fl/$TAG-S --format preview --tier draft > /tmp/r10/$TAG-S.txt 2>&1; echo "EXIT $TAG-sparks(cb4be3a6,no-switch,file frames $(m $S) in that order,fresh session,draft) $? $(date -u)" >> $L
