cd /tmp/int
set -o pipefail
npx vitest run > /tmp/r10/suite-int10.txt 2>&1
echo "EXIT suite-int10 $? $(date -u)" > /tmp/r10/suite-int10.exit
