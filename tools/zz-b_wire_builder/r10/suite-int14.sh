cd /tmp/int
set -o pipefail
npx vitest run > /tmp/r10/suite-int14.txt 2>&1
echo "EXIT suite-int14 $? $(date -u)" > /tmp/r10/suite-int14.exit
