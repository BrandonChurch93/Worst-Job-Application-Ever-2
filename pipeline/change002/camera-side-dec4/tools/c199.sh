set -u
cd /tmp/k1
A=$(for f in 9278 9696 9753 10030 10843 10975 11194 11450 11858 12107 9453 9549 9996 10275 10340 10620 10698 11589 11747 10424; do echo -n "$((f+566)),"; done | sed 's/,$//')
T=c199a OUT=/tmp/k1/sd1065 SHOTS=/tmp/k1/shots-m2.ts FR=$A bash /tmp/k1/c193.sh
T=c199b OUT=/tmp/k1/sd1066 SHOTS=/tmp/k1/shots-m2.ts FR=$((10182+566)) bash /tmp/k1/c188.sh
T=c199c OUT=/tmp/k1/sd1067 SHOTS=/tmp/k1/shots-c8.ts FR=$((10182+566)) bash /tmp/k1/c188.sh
echo "c199 ALL DONE $(date -u)"
