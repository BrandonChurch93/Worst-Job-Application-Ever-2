cd /tmp/int
set -o pipefail
npx vitest run > /tmp/r10/suite-int6.txt 2>&1
echo "EXIT suite-int6 $? $(date -u)" > /tmp/r10/suite-int6.exit
