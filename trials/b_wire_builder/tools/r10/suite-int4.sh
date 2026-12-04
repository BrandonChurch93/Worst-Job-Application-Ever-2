cd /tmp/int
set -o pipefail
npx vitest run > /tmp/r10/suite-int4.txt 2>&1
echo "EXIT suite-int4 $? $(date -u)" > /tmp/r10/suite-int4.exit
