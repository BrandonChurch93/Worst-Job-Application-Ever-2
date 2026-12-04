cd /tmp/int
set -o pipefail
npx vitest run > /tmp/r10/suite-int5.txt 2>&1
echo "EXIT suite-int5 $? $(date -u)" > /tmp/r10/suite-int5.exit
