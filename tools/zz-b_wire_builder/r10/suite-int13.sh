cd /tmp/int
set -o pipefail
npx vitest run > /tmp/r10/suite-int13.txt 2>&1
echo "EXIT suite-int13 $? $(date -u)" > /tmp/r10/suite-int13.exit
