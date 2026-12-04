cd /tmp/int
set -o pipefail
npx vitest run > /tmp/r10/suite-int3.txt 2>&1
echo "EXIT suite-int3 $? $(date -u)" > /tmp/r10/suite-int3.exit
