cd /tmp/int
set -o pipefail
npx vitest run > /tmp/r10/suite-int11.txt 2>&1
echo "EXIT suite-int11 $? $(date -u)" > /tmp/r10/suite-int11.exit
