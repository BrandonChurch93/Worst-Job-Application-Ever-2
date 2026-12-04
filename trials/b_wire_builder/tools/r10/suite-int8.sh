cd /tmp/int
set -o pipefail
npx vitest run > /tmp/r10/suite-int8.txt 2>&1
echo "EXIT suite-int8 $? $(date -u)" > /tmp/r10/suite-int8.exit
