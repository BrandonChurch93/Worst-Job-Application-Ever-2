cd /tmp/int
set -o pipefail
npx vitest run > /tmp/r10/suite-int12.txt 2>&1
echo "EXIT suite-int12 $? $(date -u)" > /tmp/r10/suite-int12.exit
