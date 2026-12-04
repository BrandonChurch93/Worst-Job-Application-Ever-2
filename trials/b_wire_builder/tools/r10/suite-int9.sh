cd /tmp/int
set -o pipefail
npx vitest run > /tmp/r10/suite-int9.txt 2>&1
echo "EXIT suite-int9 $? $(date -u)" > /tmp/r10/suite-int9.exit
